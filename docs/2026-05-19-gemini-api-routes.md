# 2026-05-19 — Gemini-backed nutrition API routes

Added two server-side routes that estimate nutrition from a meal description
or a meal photo using Gemini. The frontend is unchanged in this step — these
routes exist so the UI can be wired up in a follow-up.

## What was added

```
app/api/nutrition/text/route.ts    POST: { description } -> NutritionEstimate
app/api/nutrition/image/route.ts   POST: multipart image (+ optional note)
lib/gemini.ts                      Server-only Gemini REST client + schema
```

Plus two new types in `lib/types.ts`:

```ts
type EstimatedFood = {
  name; calories; protein; carbs; fat; servingSize; confidence
};
type NutritionEstimate = { items: EstimatedFood[]; totals: DailyTotals; notes? };
```

`CLAUDE.md` was updated with the new folder layout, a "Nutrition API"
section, and a refreshed "What's coming next" entry pointing at the UI wiring.

## Endpoints

### `POST /api/nutrition/text`

Body:
```json
{ "description": "grilled chicken with rice and a side salad" }
```

Response (`200`):
```json
{
  "items": [
    { "name": "Grilled chicken breast", "calories": 240, "protein": 45,
      "carbs": 0, "fat": 5, "servingSize": "1 breast (~170g)",
      "confidence": "high" },
    { "name": "White rice", "calories": 205, "protein": 4.3, "carbs": 45,
      "fat": 0.4, "servingSize": "1 cup cooked (158g)", "confidence": "medium" },
    { "name": "Side salad with light dressing", "calories": 80,
      "protein": 2, "carbs": 8, "fat": 5,
      "servingSize": "1 small bowl", "confidence": "low" }
  ],
  "totals": { "calories": 525, "protein": 51.3, "carbs": 53, "fat": 10.4 }
}
```

Errors:
- `400` — body not JSON / `description` missing / empty / over 2000 chars.
- `502` — Gemini failed, was blocked, returned non-JSON, or the API key isn't
  set. The message in `{ "error": ... }` is safe to surface.
- `500` — anything else.

### `POST /api/nutrition/image`

Body: `multipart/form-data` with:
- `image` — required. JPEG / PNG / WebP / HEIC / HEIF, ≤ 8 MB.
- `note` — optional. ≤ 500 chars. Free-text extra context ("portion was
  smaller than it looks", "the sauce is BBQ").

Response shape identical to the text route.

Errors include `400` (no file), `413` (too large), `415` (wrong MIME), `502`
(Gemini), and `500` (unexpected).

## Key decisions

### Direct REST, no SDK

Gemini's official SDK (`@google/genai`) is one option; using `fetch` against
`https://generativelanguage.googleapis.com/v1beta/models/...:generateContent`
is another. I picked direct `fetch`:

- One fewer dependency. The project so far has six runtime deps; the SDK
  ships a transitive tree and a streaming layer we don't need.
- The call site is ~30 lines of obvious code — nothing the SDK would
  abstract is load-bearing here (no streaming, no tools, no chat history).
- API-key handling is trivial without an SDK helper (one header).

If we later need streaming, function calling, or batched requests, switching
to the SDK is straightforward.

### Model: `gemini-2.5-flash-lite`

The user specified `gemini-2.5-flash-lite`. It supports structured output
(`responseSchema`) and multimodal input, which is exactly what these routes
need. Flash Lite is the cheapest 2.5 model — appropriate for an interactive
"estimate this meal" call that runs once per user action.

### Structured output via `responseSchema`

Rather than asking the model for JSON in a prompt and parsing freeform text,
the request sets:

```
generationConfig.responseMimeType = "application/json"
generationConfig.responseSchema   = { type: "object", properties: { items: [...], notes }, required: ["items"] }
```

The model is forced to emit JSON matching the schema. This eliminates a
class of bugs (missing fields, stray prose, markdown fences) and is the
documented Gemini path for typed output.

### Per-item items, totals summed server-side

The response shape is `{ items: EstimatedFood[], totals, notes? }`.

- "grilled chicken with rice and salad" is *three* things — surfacing them
  individually lets the UI let the user adjust/remove anything the model got
  wrong before committing it to the log.
- `totals` is computed in `lib/gemini.ts` from `items`, not asked for from
  the model. Models are bad at arithmetic; the sum is free for us.
- Each item carries a `confidence` so the UI can dim or flag "low" entries
  without rerunning the call.

### Snapshot pattern still applies later

These routes return `EstimatedFood`, not `Food`. They deliberately don't
include `id` or `category` — the UI layer will mint a `Food` (with a fresh
`id`, e.g. `ai:<uuid>`, and a category like "AI"/`Snacks`) and pass it
through the existing `addFood` mutation. That keeps the snapshot-on-log
behaviour from `2026-05-18-initial-build.md` intact: an AI-suggested entry
is frozen at log time exactly like a seed-list entry.

### Server-side only, no key leakage

The key lives in `process.env.GEMINI_API_KEY`. Both routes set
`export const runtime = "nodejs"` and read the env var inside the handler.
The key is never serialized to a response and never sent to the client. This
is the reason the original build deliberately had no API routes — we now
have a reason to add them, and the constraint (no key in the browser) is
preserved.

### Input limits

- Text: 2000-character cap. Generous for a meal description and well under
  Gemini's token limit, so we never need to chunk.
- Image: 8 MB cap, JPEG/PNG/WebP/HEIC/HEIF only. Gemini accepts inline
  base64 up to ~20 MB per request — 8 MB leaves headroom for the base64
  expansion (~33% overhead) without bumping into platform body-size limits.
- Image `note` field: 500 chars. Lets the user say "this is a half portion"
  without turning the route into a second freeform text endpoint.

### Output sanitization

`estimateNutrition` clamps each item's numeric fields to `>= 0` and rounds
to one decimal place. The schema already constrains types, but a model
occasionally returns `-0.1` or `12.3499999`. Clamping/rounding once at the
boundary means callers don't have to.

### Error mapping

- Validation failures → `400 / 413 / 415` with a human-readable `error`.
- Gemini failures (HTTP non-2xx, safety block, non-JSON body, missing key)
  → `502` with the upstream message. `502` is the right code: we're an
  intermediary and the upstream failed.
- Anything else → `500`.

This keeps client logic simple: a non-2xx response always has
`{ error: string }`.

## Files added / changed

```
A app/api/nutrition/text/route.ts
A app/api/nutrition/image/route.ts
A lib/gemini.ts
M lib/types.ts          (+ EstimatedFood, NutritionEstimate, EstimateConfidence)
M CLAUDE.md             (folder map, "Nutrition API" section, next-steps)
A docs/2026-05-19-gemini-api-routes.md   (this file)
```

No new npm dependencies. No frontend files were touched. `.env` was not
changed; the key it already holds is what these routes read.

## Verified

- `npx tsc --noEmit` — clean.
- Code review against the Gemini REST docs for the request shape, header,
  and response path (`candidates[0].content.parts[0].text`).
- End-to-end calls against the live API are deferred to the UI-wiring step
  so we can drive them through the actual product flow.

## Not done (deliberately)

- No frontend changes. The user explicitly scoped this step to the backend.
- No rate limiting / auth on the routes. The app has no auth model and runs
  locally; adding either now would be premature. If the app is ever
  deployed publicly, both routes should be put behind something
  (IP-based limiter at minimum) — the key is currently the only thing
  between the open internet and Gemini billing.
- No retry / backoff on Gemini errors. One call, surface the failure.
- No caching. The same description should arguably hit a cache, but with no
  server-side store today and the model being cheap, the simplest thing is
  to call it every time.
