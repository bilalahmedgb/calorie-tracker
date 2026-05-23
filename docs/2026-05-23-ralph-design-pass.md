# Ralph design pass — 2026-05-23

A three-round iterative design pass to take the working tracker from "useful
hackathon prototype" to "looks like a real product." Run as the Ralph
technique — same target (the running app), each round seeing the previous
round's work in the files, with a `frontend-design` skill review between
rounds.

## What Ralph found in Round 0 (pre-pass state)

A working app: sticky calorie summary, three add-food tabs, food grid, log
list. Stock Tailwind aesthetic — slate + emerald, system fonts, evenly
spaced cards. Functional but generic. Missing features the user asked for:

- No daily calorie goal — no concept of "target" or progress
- No macro visual — only text totals in a header strip
- No meal grouping — log was a flat reversed list
- No app header beyond a small `<h1>`
- Log rows weren't really card-style — single-line rows

## Round 1 — Foundation and features

**Aesthetic direction committed**: refined editorial wellness. Warm cream
canvas instead of slate, deep forest primary, terracotta accent. Fraunces
(variable serif) for headers and hero numerals; DM Sans for body. The
`frontend-design` skill is explicit about avoiding Inter and purple
gradients — neither appears.

**Foundation:**
- `app/globals.css` — Tailwind v4 `@theme` tokens for the palette, fonts,
  shadows. `.numeric-display` utility for tabular Fraunces numerals.
  Canvas-grain dot pattern overlay.
- `app/layout.tsx` — `next/font/google` loads Fraunces (opsz + SOFT axes)
  and DM Sans, exposed as CSS variables.
- `lib/types.ts` — added `MealCategory` and `DailyGoal`. `LogEntry.mealCategory`
  is optional so legacy rows keep working.
- `lib/meal.ts` — `MEAL_CATEGORIES`, `inferMealCategory(date)` (Breakfast 4-10,
  Lunch 11-14, Dinner 17-21, else Snack), `MEAL_META` icons + taglines.
- `lib/preferences.ts` — `useDailyGoal()` hook backed by localStorage with
  SSR-safe hydration and cross-tab `storage` listener. `macroTargets()`
  computes per-macro gram targets from kcal goal + split.

**New components:**
- `AppHeader` — wordmark + date.
- `DailySummary` — hero card replacing the old sticky `CalorieSummary`.
- `CalorieRing` — SVG ring, green/amber/rose by ratio to goal, overshoot pip.
- `MacroBars` — three thin bars with targets and progress fill.
- `GoalEditor` — popover with stepper + presets, focus-trapped and
  click-away-dismissable.
- `MealSection` — header with icon + meal name + subtotal.
- `LogEntryRow` rewritten — card-style with stepper, kcal, "move to meal"
  menu, remove.
- `FoodLog` rewritten — buckets entries by meal, falls back to time-of-day
  inference for entries without a `mealCategory`.

**Restyled to new palette:** `FoodCard`, `FoodGrid`, `FoodSearch`,
`AddFood`, `QuickAddPanel`, `TextLookupPanel`, `PhotoLookupPanel`,
`EstimateResults`, `ErrorMessage`, `Spinner`. The old `CalorieSummary`
was deleted.

**`page.tsx`** composes the page top-down: header → daily summary → add food
→ log → footer.

## Round 1 design review (against `frontend-design` skill)

| Lens | Score | Note |
|---|---|---|
| Typography | 4/5 | Fraunces hero, DM Sans body, uppercase micro-labels |
| Color & theme | 4/5 | Cohesive cream + forest, terracotta under-used |
| **Motion** | **2/5** | Only the ring arc animates; everything else static |
| **Spatial composition** | **3/5** | Grid is predictable, no flourish |
| **Atmosphere** | **3/5** | Dot grain present but no "wow" moment |

Single biggest finding: the page reads professional but not yet *memorable*.
Filled black "+ Add" buttons across 27 cards were too heavy and shouted
where they should support.

## Round 2 — Polish and editorial flourish

- `.reveal` animation now keys off a `--reveal-delay` CSS var; the page
  staggers in 60ms → 180ms → 300ms. `prefers-reduced-motion` is respected.
- `.press` utility on every button gives a tactile `translateY(1px)
  scale(0.99)` on `:active`.
- Hero rewritten: "1,720" at `112px` Fraunces with italic "kcal" beside it,
  hand-drawn rule underneath, "№ 01 · today" italic corner mark, soft
  radial glow behind the ring (`hero-glow` class + an inner `radial-gradient`
  bloom in the ring component itself).
- `CalorieRing` got quarter tick marks at 12/3/6/9 — small editorial
  detail you only notice on a second look.
- Macro bars thickened (1.5px → 8px), gained an over-target rose tail when
  a macro is exceeded, full ARIA `progressbar` semantics.
- Section labels (`ADD FOOD`, `TODAY'S LOG`) now flanked by a `.serif-rule`
  ornament with an italic "three ways to log" / "grouped by meal" hint
  opposite.
- Food cards switched to a ghost-outlined "+ Add to log" button that fills
  with forest on hover — much lighter across the grid.
- `AppHeader` got an italic Fraunces date and a `.serif-rule` between
  wordmark and tagline.
- `MealSection` headers now use Fraunces 2xl with italic taglines
  (`morning`, `midday`, `evening`, `anytime`).

## Round 2 design review

| Lens | R1 | R2 |
|---|---|---|
| Typography | 4/5 | **5/5** |
| Color & theme | 4/5 | **4.5/5** |
| Motion | 2/5 | **4/5** |
| Spatial composition | 3/5 | **4/5** |
| Atmosphere | 3/5 | **4/5** |

One real defect surfaced at 390px (iPhone 13/14 width): the log row's
right-side controls took ~190px of a 390px screen, truncating "Chapati" to
"Chap…" and wrapping serving info onto 3-4 lines. This is the dominant
mobile screen size — broken.

## Round 3 — Mobile polish

- `LogEntryRow` got a responsive layout: on `<sm`, the row stacks — name +
  kcal on the top line, serving meta on the next line, controls below; on
  `≥sm` it stays as a single row. No more truncation.
- Footer rewritten with `flex-wrap` so the "STORED LOCALLY · NO ACCOUNT, NO
  SYNC" line wraps gracefully when there's no room.

## How the design skill verified quality

After each round, the running dev server was screenshotted at 1280×900 and
390×844 via Playwright MCP. Each capture was scored against the five
`frontend-design` lenses (typography, colour, motion, spatial composition,
atmosphere). Concrete defects fed the next round's edit list. Round 2 fixed
the things Round 1's review flagged; Round 3 fixed the thing Round 2's
review flagged. Final verification confirmed:

- Hero reads as a deliberate piece of editorial design (Fraunces numeral,
  italic kcal, hand-drawn rule, corner mark, ring with quarter ticks and
  glow).
- Status colour zones work — at 1,720 / 2,000 the ring renders amber and
  the status reads "Closing in · 280 left".
- All six user-requested features ship: daily goal with progress ring,
  macro visualisation, meal categories with grouped entries, app header
  with date, card-style log entries — and they fit the aesthetic, not bolted
  on.
- Mobile log rows render cleanly at 390px without truncation.
- Empty states ("A clean plate."), loading spinners, error messages, and
  AI-confidence badges are all in the same visual language as the rest of
  the app.

`npm run typecheck` is clean after each round.
