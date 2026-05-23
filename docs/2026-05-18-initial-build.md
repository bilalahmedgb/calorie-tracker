# 2026-05-18 — Initial build

First-pass build of the Calorie Tracker single-page app from an empty folder.

## What was built

A working Next.js 15 + React 19 + TypeScript + Tailwind v4 app at
`http://localhost:3000` with:

- A sticky `CalorieSummary` header (today's kcal + protein / carbs / fat).
- A `FoodSearch` input that filters the food grid live.
- A `FoodGrid` of 27 seed foods across six categories (Protein, Grains,
  Fruit, Vegetables, Dairy, Snacks). Each `FoodCard` exposes a one-tap
  `+ Add` button.
- A `FoodLog` showing the day's entries newest-first, each row with a
  servings stepper (`−` / `+`, 0.5 step) and an `×` remove button.
- IndexedDB persistence via Dexie — refreshing the page preserves the log.
- `CLAUDE.md` describing the project end-to-end.

## Key decisions

### Dexie (IndexedDB) over `localStorage`

The user asked for a "local database." `localStorage` would technically work
for a single-day log, but:

- It only stores strings — every read/write would need JSON parsing.
- No indexing, so multi-day queries later would mean scanning everything.
- 5–10 MB limit is fine now but cuts off future features (history, photos).

Dexie wraps IndexedDB in a tiny ergonomic API and pairs with
`dexie-react-hooks` (`useLiveQuery`) for automatic re-renders when data
changes. That gives us a real DB with one tiny dependency.

### Foods live in code (`lib/foods.ts`), not the DB

The seed food list is fixed for v1. Putting it in code means:

- No seeding logic on first load, no migrations.
- The list is type-checked.
- The bundle ships the data, so the grid renders instantly on first paint.

When users can add custom foods (a planned next step), those will go into a
second Dexie table and be merged with the seed list at read time.

### Snapshot pattern on log entries

Each `LogEntry` stores a full `foodSnapshot: Food`, not just `foodId`. This
costs a few extra bytes per row but means:

- If we ever correct a seed food's calories (e.g. fix a typo), older entries
  keep the values the user originally logged against.
- If a food is removed from the seed list, the log row still renders.
- Reads don't need to join against anything.

For a multi-MB-at-most local dataset, the storage cost is irrelevant.

### Single client page, no server state

`app/page.tsx` is `"use client"` because the entire DB layer is browser-only
(IndexedDB). There are no API routes, no server actions, no
`generateStaticParams` — just a thin Next.js shell so the user gets Tailwind,
fast refresh, and `npm run dev` out of the box.

If we add a Gemini-powered "describe your meal" feature later, that call will
go through a Next.js route handler so the API key stays server-side.

### Tailwind v4 via PostCSS

Tailwind v4 dropped `tailwind.config.js` in favor of CSS-first config
(`@import "tailwindcss"`). One `globals.css` line is all the setup. The
`@tailwindcss/postcss` plugin is the only PostCSS entry.

### Date keying is local-time, not UTC

`getTodayKey()` uses `getFullYear/Month/Date`, not `toISOString`. A user
logging dinner at 11 PM in their local timezone should see it on "today" —
not get shoved into tomorrow because of UTC. The trade-off is that crossing
timezones would re-bucket entries, which is acceptable for v1.

### Servings step of 0.5, floor of 0.25

The `−` / `+` buttons step by 0.5. `updateServings` clamps to a 0.25 floor
and snaps to the nearest 0.25 — this matches real-world cooking ("half a
serving", "quarter cup") without letting users zero out an entry by
accident (delete handles removal explicitly).

### Gemini key is parked, not wired

The user's `.env` already contains `GEMINI_API_KEY`. v1 doesn't call it —
the key is reserved for the planned "natural-language meal entry" feature.
Not building it now keeps the v1 surface small and avoids server-side code.

## Files added

```
package.json, tsconfig.json, next.config.ts, postcss.config.mjs, next-env.d.ts
app/{layout,page}.tsx, app/globals.css
components/{CalorieSummary,FoodSearch,FoodGrid,FoodCard,FoodLog,LogEntryRow}.tsx
lib/{types,foods,db,date}.ts
lib/hooks/{useFoodLog,useTodayTotals}.ts
CLAUDE.md
docs/2026-05-18-initial-build.md
```

`.gitignore` was extended with `.next/`, `next-env.d.ts`, `*.tsbuildinfo`.
`.env` was left as-is.

## Verified

- `npx tsc --noEmit` — clean
- `npm run dev` — boots on port 3000
- Manual flow: search filters grid → add foods → totals update → adjust
  servings → remove entries → refresh → log persists

## Not done (deliberately)

No tests, no lint config beyond TypeScript's strict mode, no PWA manifest,
no custom-foods UI, no multi-day view, no Gemini call. All are listed in
the "What's coming next" section of `CLAUDE.md`.
