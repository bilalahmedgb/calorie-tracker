# Larder

A local-first calorie and macro journal. No login, no backend, no sync — just a
fast, quiet way to log what you ate from a curated pantry, by describing a
meal, or by snapping a photo. Today's log persists across refreshes via
IndexedDB.

## What it does

- **Hero summary** — today's total calories rendered in a large Fraunces
  numeral, a circular goal ring (green / amber / rose by % of goal), and
  three macro bars (protein / carbs / fat) versus per-macro targets.
- **Daily calorie goal** — editable from a popover in the hero. Goal +
  macro-split percentages persist in localStorage and sync across tabs.
- **Three ways to log a food:**
  - **Quick add** — search a curated grid of 25+ common foods; one tap to
    log.
  - **Describe** — type a plain-English meal description; Gemini estimates
    nutrition for each food it finds.
  - **Photo** — upload or take a photo; Gemini identifies the foods in the
    image and estimates nutrition.
- **AI confirmation** — Gemini results show as a checklist with confidence
  badges. Pick which items to keep and which meal (Breakfast / Lunch /
  Dinner / Snack) to add them to before they hit your log.
- **Meal-grouped log** — entries are bucketed by meal, with per-meal kcal
  subtotals. Each entry is a card with a ± stepper, a "move to meal" menu,
  and a remove button.
- Refreshing the page doesn't lose the log — entries live in IndexedDB.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:
- `npm run build` — production build
- `npm run start` — serve a built app
- `npm run typecheck` — `tsc --noEmit`

The two AI routes require a `GEMINI_API_KEY` in `.env`.

## Tech stack

- **Next.js 15** (App Router) + **React 19**
- **TypeScript** strict
- **Tailwind CSS v4** via `@tailwindcss/postcss`, design tokens declared in
  `app/globals.css` with `@theme`
- **next/font/google** loading **Fraunces** (display + numerics) and
  **DM Sans** (body)
- **Dexie.js** + `dexie-react-hooks` for IndexedDB
- **uuid** for entry IDs

Two server-side route handlers proxy Gemini for AI-assisted entry; everything
else runs in the browser.

## Folder structure

```
app/
  layout.tsx              Root layout, font setup, metadata
  page.tsx                Today — composes header, summary, add-food, log
  history/page.tsx        Past days — month calendar + selected-day view
  globals.css             Tailwind entry + @theme tokens + grain + reveal anim
  api/nutrition/
    text/route.ts         POST: { description } -> NutritionEstimate
    image/route.ts        POST: multipart image (+ optional note) -> NutritionEstimate
components/
  AppHeader.tsx           Wordmark + Today/History nav + wall-clock date
  Nav.tsx                 Two-link nav (Today · History) with active underline
  MonthCalendar.tsx       Month grid with per-day kcal totals + zone tints
  DailySummary.tsx        Hero card: kcal, ring, status, macro bars, goal editor
  CalorieRing.tsx         SVG ring with quarter ticks, glow, overshoot pip
  MacroBars.tsx           Three macro bars w/ targets, animates fill, overshoot tail
  GoalEditor.tsx          Inline popover to edit daily kcal goal (presets + stepper)
  AddFood.tsx             Tab container: Quick add / Describe / Photo
  QuickAddPanel.tsx       Search input + food grid
  FoodSearch.tsx          Search input with clear button
  FoodGrid.tsx            Filtered grid of food cards
  FoodCard.tsx            One food card with ghost-style "+ Add to log"
  TextLookupPanel.tsx     Describe-a-meal textarea + example chips -> AI lookup
  PhotoLookupPanel.tsx    Photo upload + preview -> AI lookup
  EstimateResults.tsx     AI checklist + meal picker + confirm-and-add
  FoodLog.tsx             Buckets entries by meal, renders MealSections
  MealSection.tsx         Per-meal header (icon, name, italic tagline, subtotal)
  LogEntryRow.tsx         One row — stepper, kcal, move-to-meal menu, remove
  Spinner.tsx             Inline loading spinner
  ErrorMessage.tsx        Friendly error block with retry
lib/
  types.ts                Food, LogEntry, DailyTotals, DailyGoal, MealCategory…
  foods.ts                Seed list of 27 common foods
  meal.ts                 Meal categories + time-of-day inference + meal metadata
  preferences.ts          useDailyGoal() — localStorage-backed goal + macroTargets()
  db.ts                   Dexie database singleton
  date.ts                 getTodayKey() + formatLongDate()
  gemini.ts               Server-only Gemini REST client + structured-output schema
  nutritionClient.ts      Browser fetch helpers for the two nutrition routes
  hooks/
    useFoodLog.ts         useLogForDate / useTodayLog / useEntriesInRange + mutations
    useTodayTotals.ts     computeTotals() pure reducer
    useTargetDate.ts      Context for which date the add-food flow writes to
docs/                     Dated decision logs, including the Ralph design pass
.agents/skills/
  frontend-design/        Design-quality skill applied during the design pass
```

## How it fits together

1. `app/page.tsx` is one client component. It reads today's entries with
   `useTodayLog()`, computes totals via `computeTotals()`, and renders
   `<AppHeader />`, `<DailySummary />`, `<AddFood />`, `<FoodLog />`.
2. `useTodayLog()` wraps Dexie's `useLiveQuery` — when IndexedDB changes,
   the page re-renders automatically.
3. `addFood`, `updateServings`, `updateMealCategory`, and `removeEntry` are
   async mutations that write directly to Dexie.
4. Each log entry stores a **snapshot** of the food at the time it was
   logged. If the seed list changes later, prior entries keep their original
   nutrition values.
5. The daily goal lives in `localStorage` behind `useDailyGoal()`. The
   first render uses `DEFAULT_GOAL` (2,000 kcal · 30/45/25 split) so SSR
   stays deterministic; the persisted value lands in a `useEffect`. A
   `storage` listener keeps tabs in sync.
6. Meal categories are inferred from `entry.timestamp` when the entry has
   none — so logs written before the field existed still group correctly.
7. AI lookup is server-side. `nutritionClient.ts` POSTs to
   `/api/nutrition/text` or `/api/nutrition/image`; the route handler calls
   Gemini with `process.env.GEMINI_API_KEY` and returns a
   `NutritionEstimate`. Totals are summed server-side from `items`, never
   trusted from the model.
8. `EstimateResults` lets the user pick which items to keep and which meal
   to add them to. Confirmed items become `Food` objects (category `"AI"`,
   id `ai-<uuid>`) added via the same `addFood` path — so AI entries get
   the same snapshot treatment as seed foods.

## Design system

- **Palette**: warm cream canvas (`#f7f4ed`), forest primary (`#0e5a45`),
  terracotta accent (`#c2553e`), amber and rose for warning / over-goal.
  Macros: terracotta protein, gold carbs, teal fat. All tokens declared
  with `@theme` in `globals.css`, so utilities like `bg-canvas`,
  `text-ink-muted`, `border-line-strong` resolve via Tailwind v4.
- **Type**: Fraunces (variable serif, opsz + SOFT axes) for headers and
  numerics; DM Sans for body. Hero numbers use the `.numeric-display`
  utility for tabular figures and tighter tracking.
- **Motion**: `.reveal` animations stagger sections in on first paint via a
  `--reveal-delay` CSS var; `.press` gives buttons a subtle pressed-state
  transform. Both respect `prefers-reduced-motion`.
- **Atmosphere**: a `canvas-grain` dot pattern overlays the body; the hero
  card has a soft radial glow behind the ring; quarter ticks on the ring
  and serif rules flanking section labels are small editorial flourishes.

## Data model

```ts
type Food = { id, name, calories, protein, carbs, fat, servingSize, category };
type LogEntry = {
  id, foodId, foodSnapshot, servings,
  date,              // YYYY-MM-DD
  timestamp,
  mealCategory?,     // Breakfast | Lunch | Dinner | Snack — optional for legacy rows
};
type DailyGoal = {
  calories,
  macroSplit: { protein, carbs, fat },  // percentages of total kcal
};
```

Dexie v1 schema: `logEntries: "id, date, timestamp, foodId"` —
`mealCategory` is an unindexed object field (additive, no migration needed).

## Next steps

- **Deploy to Vercel** — add a project, set `GEMINI_API_KEY`, push.
- **History trends** — the `/history` page browses any past day. Adding
  7- / 30-day trend lines (kcal over time, macro mix) drops in on top of
  `useEntriesInRange()` with no schema change.
- **User preferences** — surface the macro-split editor in `GoalEditor`,
  add weight, units (kcal/kJ), and theme.
- **Barcode scanning** — wire a barcode scanner (`@zxing/browser` or a PWA
  camera API) into the Quick add tab, with OpenFoodFacts as the lookup.
