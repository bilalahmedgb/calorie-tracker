"use client";

import { MEAL_CATEGORIES, inferMealCategory } from "@/lib/meal";
import type { LogEntry, MealCategory } from "@/lib/types";
import { MealSection } from "./MealSection";

/** Bucket entries by meal, falling back to time-of-day default for old rows. */
function groupByMeal(
  entries: LogEntry[],
): Record<MealCategory, LogEntry[]> {
  const buckets: Record<MealCategory, LogEntry[]> = {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snack: [],
  };
  for (const e of entries) {
    const meal: MealCategory =
      e.mealCategory ?? inferMealCategory(new Date(e.timestamp));
    buckets[meal].push(e);
  }
  return buckets;
}

const DEFAULT_EMPTY = {
  title: "A clean plate.",
  subtitle:
    "Nothing logged yet today. Quick-add a food, describe a meal in words, or snap a photo above to start your day.",
};

export function FoodLog({
  entries,
  emptyState = DEFAULT_EMPTY,
}: {
  entries: LogEntry[] | undefined;
  emptyState?: { title: string; subtitle: string };
}) {
  if (entries === undefined) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center text-sm text-ink-soft">
        Loading log…
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
        <p className="font-display text-2xl text-ink">{emptyState.title}</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">
          {emptyState.subtitle}
        </p>
      </div>
    );
  }

  const grouped = groupByMeal(entries);

  return (
    <div className="space-y-8">
      {MEAL_CATEGORIES.map((meal) => (
        <MealSection key={meal} meal={meal} entries={grouped[meal]} />
      ))}
    </div>
  );
}
