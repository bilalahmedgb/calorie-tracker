"use client";

import { useState } from "react";
import { FOODS } from "@/lib/foods";
import { useTargetDate } from "@/lib/hooks/useTargetDate";
import { MEAL_CATEGORIES } from "@/lib/meal";
import type { MealCategory } from "@/lib/types";
import { FoodGrid } from "./FoodGrid";
import { FoodSearch } from "./FoodSearch";

export function QuickAddPanel() {
  const [query, setQuery] = useState("");
  const targetDate = useTargetDate();
  // Local meal selection, only consulted when backfilling. For today's log
  // the meal is inferred from the clock at write-time (existing behaviour).
  const [meal, setMeal] = useState<MealCategory>("Snack");

  return (
    <div>
      <FoodSearch value={query} onChange={setQuery} />

      {targetDate ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-[0.16em] text-ink-soft">
            Add to
          </span>
          {MEAL_CATEGORIES.map((m) => {
            const selected = meal === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMeal(m)}
                className={`press rounded-full border px-2.5 py-1 text-xs transition ${
                  selected
                    ? "border-forest bg-forest-tint text-forest"
                    : "border-line text-ink-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-2 text-xs text-ink-soft">
          {FOODS.length} foods in the pantry · tap{" "}
          <span className="font-medium text-ink-muted">+ Add</span> to log one.
        </p>
      )}

      <div className="mt-4">
        <FoodGrid query={query} meal={targetDate ? meal : undefined} />
      </div>
    </div>
  );
}
