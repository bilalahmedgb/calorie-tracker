"use client";

import { macroTargets } from "@/lib/preferences";
import type { DailyGoal, DailyTotals } from "@/lib/types";

type Macro = {
  key: "protein" | "carbs" | "fat";
  label: string;
  short: "P" | "C" | "F";
  color: string;
};

const MACROS: Macro[] = [
  { key: "protein", label: "Protein", short: "P", color: "var(--color-protein)" },
  { key: "carbs", label: "Carbs", short: "C", color: "var(--color-carbs)" },
  { key: "fat", label: "Fat", short: "F", color: "var(--color-fat)" },
];

export function MacroBars({
  totals,
  goal,
}: {
  totals: DailyTotals;
  goal: DailyGoal;
}) {
  const targets = macroTargets(goal);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-8">
      {MACROS.map((m) => {
        const actual = Math.round(totals[m.key]);
        const target = targets[m.key];
        const pct = target > 0 ? Math.min(1, actual / target) : 0;
        const over = target > 0 && actual > target;
        return (
          <div key={m.key} className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: m.color }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
                  {m.label}
                </span>
              </div>
              <div className="text-xs tabular-nums">
                <span className="numeric-display text-base text-ink">
                  {actual}
                </span>
                <span className="text-ink-soft">g / {target}g</span>
              </div>
            </div>
            {/* Track + arc. The track is the sunken canvas; the fill uses the
                macro hue. Overshoot draws an extra rose-tinted segment. */}
            <div
              className="relative h-2 w-full overflow-hidden rounded-full bg-surface-sunk"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={target}
              aria-valuenow={actual}
              aria-label={`${m.label}: ${actual} of ${target} grams`}
            >
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out"
                style={{ width: `${pct * 100}%`, backgroundColor: m.color }}
              />
              {over && (
                <div
                  className="absolute inset-y-0 right-0 w-1.5 rounded-r-full"
                  style={{ backgroundColor: "var(--color-rose)" }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
