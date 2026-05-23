# 2026-05-22 — AI food-entry UI

Wired the two Gemini routes from `2026-05-19-gemini-api-routes.md` into the
frontend. The app now has three ways to add food, switched with tabs:
**Quick add** (the original food grid), **Describe** (plain-English text),
and **Photo** (image upload). All three end at the same place — entries
written to IndexedDB via the existing `addFood` path.

## What was built

```
components/AddFood.tsx           Tab container (Quick add / Describe / Photo)
components/QuickAddPanel.tsx     Extracted search + grid (was inline in page.tsx)
components/TextLookupPanel.tsx   Text box -> /api/nutrition/text
components/PhotoLookupPanel.tsx  Photo upload + preview -> /api/nutrition/image
components/EstimateResults.tsx   Shared AI-result checklist + confirm-and-add
components/Spinner.tsx           Inline loading spinner
components/ErrorMessage.tsx      Friendly error block with retry
lib/nutritionClient.ts           Browser fetch helpers for both routes
```

Changed:

```
lib/types.ts            + "AI" to FoodCategory
lib/hooks/useFoodLog.ts + addEstimatedFood()
app/page.tsx            search/grid sections replaced with <AddFood />
CLAUDE.md               folder map, "What it does", "How it fits together"
```

No new npm dependencies.

## Key decisions

### Tabs, not three stacked sections

Quick add, Describe, and Photo are mutually exclusive ways to do one thing.
Stacking all three would make a long, busy page. A three-tab switcher keeps
one input visible at a time and makes "there are three ways to do this"
obvious at a glance. `AddFood` owns the active-tab state; switching tabs
unmounts the inactive panels, which also discards any half-finished AI
result — acceptable, and simpler than persisting per-tab state.

### One shared confirm-before-add checklist for both AI flows

The brief only required a confirm step for photos, but a text description
like "chicken with rice and salad" also returns multiple items. Rather than
build confirm UI twice, `EstimateResults` is shared by both panels: it lists
every returned item with a checkbox (all checked by default), a confidence
badge, and per-item macros. Nothing is written to the log until the user
presses **Add N items to log**. This means the AI never silently mutates the
user's data — a wrong guess is one uncheck away from being dropped.

### AI items reuse the existing `addFood` path

`addEstimatedFood()` converts an `EstimatedFood` (no `id`, no `category`)
into a `Food` and calls the existing `addFood` mutation. Consequences:

- AI entries get the same **snapshot** treatment as seed foods (see
  `2026-05-18-initial-build.md`) — the log row is frozen at add time.
- `updateServings` / `removeEntry` and totals all work unchanged.
- No new Dexie table, no schema bump.

### New `"AI"` food category

`Food.category` is a strict union and a snapshot needs *some* category.
Added `"AI"` to `FoodCategory` as a source marker. It is never used by a
seed food, the grid filter ignores it harmlessly, and it honestly labels
where an entry came from. The alternative (making `category` optional, or
adding a separate `source` field) would have rippled through more code for
no real gain at this size.

### Photo upload uses a `<label>`, not a button + `input.click()`

**This was a bug fix during the build.** The first version used a styled
`<button>` whose `onClick` called `inputRef.current.click()` on a
`display:none` file input. It worked under Playwright's Chromium but did
**nothing** in a normal browser — programmatic `.click()` on a
`display:none` input is not reliably honoured (Safari in particular).

The fix is the web-standard pattern: a `<label htmlFor>` tied to the input.
Activating a label natively opens the file dialog in every browser,
regardless of how the input is hidden — no JavaScript involved. Both the
big drop-zone and the "Change photo" control are now labels. Each label's
`onClick` also blanks `input.value` first, so re-picking the *same* file
still fires `onChange`.

### Photo preview degrades gracefully for HEIC

The image route accepts HEIC/HEIF, but Chrome and Firefox cannot render
HEIC in an `<img>`. The preview `<img>` has an `onError` handler that swaps
a broken-image icon for a "Photo ready to analyze — your browser can't
preview this type, but AI can still read it" placeholder. The Analyze
button still works, so an iPhone HEIC photo is fully usable even when it
can't be previewed.

### Loading and error states

- Every AI call shows a `Spinner` with a context label while in flight, and
  the submit button is disabled so a request can't be fired twice.
- Failures (network, Gemini error, 4xx/5xx from our routes) surface through
  `ErrorMessage`, which shows the message and a **Try again** button.
  `nutritionClient.ts` normalizes all of these into a thrown `Error` whose
  message is the route's `{ error }` text when present.
- A too-large image (> 8 MB) is caught client-side before any upload.

### `page.tsx` no longer owns search state

The `query` state moved from `page.tsx` into `QuickAddPanel`, since search
is now one tab's concern rather than the whole page's. `page.tsx` is back to
just composing sections.

## Verified

- `npx tsc --noEmit` — clean.
- Browser (Playwright, dev server):
  - Quick add — grid renders, search filters.
  - Photo — label opens the file chooser (the original bug), preview
    renders, **Analyze** calls `/api/nutrition/image` (`200`), empty result
    shows the "no foods identified" message.
  - Describe — "two scrambled eggs and a slice of buttered toast" returned
    2 items; **Add 2 items to log** wrote both to the log and the sticky
    header totals went 280 → 560 kcal.
- Persistence confirmed — entries from a prior session were still in the
  log after reload (IndexedDB).

## Not done (deliberately)

- AI estimate numbers are not editable in the checklist — the user can only
  include or exclude an item. Listed in "What's coming next".
- Switching tabs discards an unconfirmed AI result. Persisting it wasn't
  worth the extra state.
- No keyboard-only path to the file dialog (the hidden input isn't
  focusable). Tap/click works everywhere; revisit if a11y is prioritized.
- The image route still accepts an optional `note` field; the UI doesn't
  expose one yet.
