"use client";

import { useMemo } from "react";
import { FOODS } from "@/lib/foods";
import { FoodCard } from "./FoodCard";

export function FoodGrid({ query }: { query: string }) {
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

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filtered.map((f) => (
        <FoodCard key={f.id} food={f} />
      ))}
    </div>
  );
}
