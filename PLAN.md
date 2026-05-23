# Plan

A summary of what shipped, what got polished, and where this goes next.

## What We Built

A local-first calorie & macro journal called **Larder**. One Next.js page,
no login, no backend for the user's data — entries live in IndexedDB and
survive refreshes. Two server-side route handlers proxy Google's Gemini API
so AI nutrition lookup works without exposing the key.

**Core flows:**
- A **hero summary** showing today's total kcal in a Fraunces serif numeral,
  a circular ring tracking progress to a user-set daily goal (green / amber
  / rose by zone), and three macro bars with per-macro gram targets.
- A **daily goal editor** — popover with a stepper and presets (1500, 1800,
  2000, 2200, 2500). Goal + macro split persist in localStorage and sync
  across tabs.
- **Three ways to log a food**, switched via tabs:
  - *Quick add* — search a curated grid of 27 common foods; one-tap log.
  - *Describe* — type a plain-English meal; Gemini estimates each food's
    nutrition.
  - *Photo* — upload or take a picture; Gemini reads it and lists what it
    sees.
- **AI confirmation checklist** — every Gemini result is shown as a
  pickable list with confidence badges (high / medium / low). The user
  picks which items to keep and which meal (Breakfast / Lunch / Dinner /
  Snack) to add them to before anything is written.
- **Meal-grouped log** — entries are bucketed by meal with per-meal kcal
  subtotals. Each entry is a card with a ± serving stepper, a "move to
  meal" menu, and a remove button. Legacy entries without a `mealCategory`
  field fall back to a time-of-day inference, so nothing gets lost.
- **History view** — `/history` opens a month calendar (per-day kcal totals
  tinted by zone — under / close / over the goal) with a side pane that
  shows the selected day's summary and meal-grouped entries. Date is
  reflected in the URL so days are linkable. Today and History are linked
  via a small nav in the wordmark.
- **Backfill missed days** — Add-food on `/history` writes to the
  *selected* date, not today. The card retitles to "Log to Friday, May 15"
  in backfill mode and the Quick-add tab shows a meal-chip toggle so
  one-tap adds land in the right meal section. Timestamps are anchored on
  the target date at the meal's natural hour with current `mm:ss` as a
  tiebreak so successive backfills sort correctly.

**Technical:** Next.js 15 + React 19, TypeScript strict, Tailwind CSS v4
with design tokens declared via `@theme`, Dexie for IndexedDB,
`next/font/google` for Fraunces (display + numerics) and DM Sans (body).

## What We Improved

Three iterative Ralph rounds plus a design-skill review between each. Full
audit in `docs/2026-05-23-ralph-design-pass.md`. The condensed view:

**Round 1 — foundation & features.** Took the app from a stock
Tailwind / slate-emerald look to a committed editorial aesthetic. Built the
design system (warm cream + forest + terracotta tokens, Fraunces + DM Sans
fonts), shipped the user-requested features (calorie goal, macro bars, meal
categories, app header, card-style entries), restyled every component to
the new palette. Result: professional but a touch quiet — motion 2/5,
spatial composition 3/5.

**Round 2 — polish & flourish.** Added staggered `--reveal-delay`
animations, `.press` button feedback, `prefers-reduced-motion` respect.
Rebuilt the hero with a 112px Fraunces numeral, italic "kcal", a hand-drawn
rule underneath, an "№ 01 · today" corner mark, and a soft radial glow
behind the goal ring. Gave the ring quarter ticks. Thickened macro bars and
added an over-target rose tail. Switched the food-card "+ Add" from filled
black to a ghost outline that fills with forest on hover (huge perceived
lightening across 27 cards). Result: 5/5 typography, ~4/5 everywhere else.
One mobile defect surfaced.

**Round 3 — mobile.** On 390px screens the log row was being squeezed by
its right-side controls — "Chapati" truncated to "Chap…". Rewrote
`LogEntryRow` with a responsive layout that stacks on `<sm` (name + kcal
on the top line, meta below, controls below that) and stays single-row
on `≥sm`. Fixed the footer so it wraps gracefully when narrow.

## Future Roadmap

Sorted roughly by ROI. Today's data model already supports most of these
without migrations.

- **Deploy to Vercel.** Create the project, set `GEMINI_API_KEY`, push. The
  app is fully ready — no Node-only deps, no edge-incompatible work.
- **History trend lines.** The `/history` page is live for day-by-day
  browsing; the next layer is 7- and 30-day trends (kcal over time, macro
  mix) on top of `useEntriesInRange()`. No schema change needed.
- **User preferences.** Surface the macro-split editor inside `GoalEditor`,
  let the user pick weight units (kg / lb), kcal / kJ, and a light / dark
  theme. (Dark theme is one `@media (prefers-color-scheme)` block away
  given that everything already runs off design tokens.)
- **Barcode scanning.** Add a scanner tab to `AddFood` using
  `@zxing/browser` or the native `BarcodeDetector` where available,
  resolving against the OpenFoodFacts public API. The result lands as a
  `Food` snapshot the same way Gemini's `EstimatedFood` items do — the
  add-path is already polymorphic.

Stretch beyond that: PWA manifest + service worker for full offline; JSON
export / import; per-food custom items beyond the seed list; multi-day
history with weekly summaries.
