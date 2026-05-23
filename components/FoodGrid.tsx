"use client";

import { useMemo } from "react";
import { FOODS } from "@/lib/foods";
import type { MealCategory } from "@/lib/types";
import { FoodCard } from "./FoodCard";

export function FoodGrid({
  query,
  meal,
}: {
  query: string;
  /** Forwarded to each card so backfill adds go into the selected meal. */
  meal?: MealCategory;
}) {
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FOODS;
    return FOODS.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q),
    );
  }, [query]);

  if (filtered.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center">
        <p className="font-display text-lg text-ink">
          Nothing matches “{query}”.
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Try the <span className="font-medium">Describe</span> tab — AI can
          look up foods that aren&rsquo;t in our seed list.
        </p>
      </div>
    );
  }

  // Container queries (not viewport breakpoints) so the grid adapts whether
  // it's full-width on /today or pinned to the right pane on /history.
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @xl:grid-cols-3 @4xl:grid-cols-4">
        {filtered.map((f) => (
          <FoodCard key={f.id} food={f} meal={meal} />
        ))}
      </div>
    </div>
  );
}
