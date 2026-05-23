"use client";

import { MEAL_META } from "@/lib/meal";
import type { LogEntry, MealCategory } from "@/lib/types";
import { LogEntryRow } from "./LogEntryRow";

export function MealSection({
  meal,
  entries,
}: {
  meal: MealCategory;
  entries: LogEntry[];
}) {
  if (entries.length === 0) return null;

  const kcal = Math.round(
    entries.reduce(
      (acc, e) => acc + e.foodSnapshot.calories * e.servings,
      0,
    ),
  );
  const { icon, tagline } = MEAL_META[meal];

  return (
    <section>
      <header className="flex items-end justify-between gap-3 border-b border-line pb-2.5">
        <div className="flex items-baseline gap-3">
          <span
            aria-hidden="true"
            className="font-display text-lg leading-none text-forest"
          >
            {icon}
          </span>
          <h3 className="font-display text-2xl leading-none text-ink">
            {meal}
          </h3>
          <span className="font-display text-xs italic text-ink-soft">
            {tagline}
          </span>
        </div>
        <p className="text-xs tabular-nums text-ink-muted">
          <span className="numeric-display text-base text-ink">
            {kcal.toLocaleString()}
          </span>
          <span className="ml-1 text-[10px] uppercase tracking-wider text-ink-soft">
            kcal
          </span>
          <span className="mx-1.5 text-ink-soft">·</span>
          {entries.length} item{entries.length === 1 ? "" : "s"}
        </p>
      </header>

      <ul className="mt-3 space-y-2">
        {entries.map((e) => (
          <LogEntryRow key={e.id} entry={e} />
        ))}
      </ul>
    </section>
  );
}
