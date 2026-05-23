# Larder

  > A quiet, local-first calorie & macro journal. No login, no backend, no
  > sync — just a fast way to log what you ate.

  ![Larder](docs/screenshot.png)

  ## Features

  - **Daily kcal goal** with a green / amber / rose progress ring and macro
    bars (protein / carbs / fat) versus per-macro targets.
  - **Three ways to log a food:**
    - *Quick add* — search a curated grid of 27 common foods.
    - *Describe* — type a plain-English meal; Gemini estimates the nutrition.
    - *Photo* — upload or snap a meal; Gemini reads what's on the plate.
  - **AI confirmation checklist** — every Gemini result comes with a
    confidence badge; you pick which items to keep and which meal to add
    them to.
  - **Meal-grouped log** — entries are bucketed by Breakfast / Lunch /
    Dinner / Snack, with per-meal subtotals and editable servings.
  - **Local-first** — every entry lives in your browser's IndexedDB.
    Refresh the page, close the tab, come back tomorrow — your day is still
    there. No account, nothing to sign up for.

  ## Quickstart

  ```bash
  git clone https://github.com/bilalahmedgb/calorie-tracker.git
  cd calorie-tracker
  npm install
  echo "GEMINI_API_KEY=your-key-here" > .env
  npm run dev
  ```

  Open <http://localhost:3000>.

  You can get a free Gemini API key at
  [Google AI Studio](https://aistudio.google.com/apikey). The Quick-add tab
  works without one — only the Describe and Photo tabs need it.

  Other scripts: `npm run build`, `npm run start`, `npm run typecheck`.

  ## Stack

  Next.js 15 (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 ·
  Dexie (IndexedDB) · Gemini 2.5 Flash Lite · `next/font` loading Fraunces
  and DM Sans.

  ## Deploy

  One-click on Vercel: import the repo, set `GEMINI_API_KEY` in the project
  env vars, deploy. No other configuration needed.

  ## More

  - [`CLAUDE.md`](./CLAUDE.md) — full developer reference: architecture,
    data model, design tokens, AI route contracts.
  - [`PLAN.md`](./PLAN.md) — what we built, what we improved, the roadmap.
  - [`docs/`](./docs) — dated decision logs.

  ## License

  MIT — see [LICENSE](./LICENSE).
