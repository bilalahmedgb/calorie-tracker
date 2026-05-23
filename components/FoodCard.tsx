"use client";

import { useState } from "react";
import { addFood } from "@/lib/hooks/useFoodLog";
import { useTargetDate } from "@/lib/hooks/useTargetDate";
import type { Food, MealCategory } from "@/lib/types";

export function FoodCard({
  food,
  meal,
}: {
  food: Food;
  /** Override meal when in backfill mode (set by QuickAddPanel selector). */
  meal?: MealCategory;
}) {
  const targetDate = useTargetDate();
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    await addFood(food, 1, meal, targetDate);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  };

  return (
    <div className="group relative flex flex-col rounded-2xl border border-line bg-surface p-4 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-medium text-ink">{food.name}</h3>
          <p className="text-xs text-ink-muted">{food.servingSize}</p>
        </div>
        <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
          {food.category}
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1">
        <span className="numeric-display text-3xl text-ink">
          {food.calories}
        </span>
        <span className="text-[10px] uppercase tracking-[0.16em] text-ink-soft">
          kcal
        </span>
      </div>

      <div className="mt-1 flex gap-3 text-xs text-ink-muted">
        <span>
          <span className="font-medium tabular-nums text-ink">
            {food.protein}g
          </span>{" "}
          <span className="text-ink-soft">P</span>
        </span>
        <span>
          <span className="font-medium tabular-nums text-ink">
            {food.carbs}g
          </span>{" "}
          <span className="text-ink-soft">C</span>
        </span>
        <span>
          <span className="font-medium tabular-nums text-ink">
            {food.fat}g
          </span>{" "}
          <span className="text-ink-soft">F</span>
        </span>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        aria-label={`Add ${food.name} to log`}
        className={`press mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium ${
          added
            ? "border-forest bg-forest-tint text-forest"
            : "border-line text-ink hover:border-forest hover:bg-forest hover:text-white"
        }`}
      >
        {added ? (
          <>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              fill="currentColor"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.5 7.5a.75.75 0 0 1-1.06 0l-3-3a.75.75 0 1 1 1.06-1.06L5.75 11.19l6.97-6.97a.75.75 0 0 1 1.06 0Z" />
            </svg>
            Added
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className="text-ink-soft group-hover:text-white"
            >
              +
            </span>
            Add to log
          </>
        )}
      </button>
    </div>
  );
}
