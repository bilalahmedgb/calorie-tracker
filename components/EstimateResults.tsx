"use client";

import { useState } from "react";
import { addEstimatedFood } from "@/lib/hooks/useFoodLog";
import { useTargetDate } from "@/lib/hooks/useTargetDate";
import { MEAL_CATEGORIES, inferMealCategory } from "@/lib/meal";
import type {
  EstimateConfidence,
  MealCategory,
  NutritionEstimate,
} from "@/lib/types";

const CONFIDENCE_STYLE: Record<EstimateConfidence, string> = {
  high: "border-forest-tint bg-forest-tint text-forest",
  medium: "border-amber-tint bg-amber-tint text-amber",
  low: "border-rose-tint bg-rose-tint text-rose",
};

export function EstimateResults({
  estimate,
  onAdded,
}: {
  estimate: NutritionEstimate;
  onAdded: (count: number) => void;
}) {
  const targetDate = useTargetDate();
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set(estimate.items.map((_, i) => i)),
  );
  // Backfilling defaults to Snack (neutral); today's flow defaults to the
  // meal inferred from the current clock.
  const [meal, setMeal] = useState<MealCategory>(() =>
    targetDate ? "Snack" : inferMealCategory(),
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  if (estimate.items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-canvas px-6 py-8 text-center text-sm text-ink-muted">
        No foods could be identified. Try a clearer description or a sharper
        photo.
      </div>
    );
  }

  const toggle = (i: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const handleAdd = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const items = estimate.items.filter((_, i) => selected.has(i));
      for (const item of items) {
        await addEstimatedFood(item, meal, targetDate);
      }
      onAdded(items.length);
    } catch {
      setSaveError("Could not save to your log. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const subtotalKcal = Math.round(
    estimate.items.reduce(
      (acc, item, i) => (selected.has(i) ? acc + item.calories : acc),
      0,
    ),
  );

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-canvas p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">
          AI found {estimate.items.length}{" "}
          item{estimate.items.length === 1 ? "" : "s"}
        </p>
        <p className="text-xs text-ink-muted">
          Uncheck anything that looks wrong.
        </p>
      </div>

      <ul className="space-y-2">
        {estimate.items.map((item, i) => {
          const isChecked = selected.has(i);
          return (
            <li
              key={i}
              className={`rounded-xl border bg-surface p-3 transition ${
                isChecked ? "border-line" : "border-dashed border-line opacity-60"
              }`}
            >
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(i)}
                  aria-label={`Include ${item.name}`}
                  className="mt-1 h-4 w-4 accent-[var(--color-forest)]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink">{item.name}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${CONFIDENCE_STYLE[item.confidence]}`}
                    >
                      {item.confidence}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-ink-muted">
                    {item.servingSize}
                  </div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 text-xs text-ink-muted">
                    <span>
                      <span className="numeric-display text-base text-ink">
                        {Math.round(item.calories)}
                      </span>{" "}
                      kcal
                    </span>
                    <span className="text-ink-soft">·</span>
                    <span className="tabular-nums">
                      {item.protein}P / {item.carbs}C / {item.fat}F
                    </span>
                  </div>
                </div>
              </label>
            </li>
          );
        })}
      </ul>

      <div>
        <p className="mb-1.5 text-[11px] uppercase tracking-[0.16em] text-ink-soft">
          Add to
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MEAL_CATEGORIES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMeal(m)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                meal === m
                  ? "border-forest bg-forest-tint text-forest"
                  : "border-line text-ink-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {estimate.notes && (
        <p className="text-xs italic text-ink-muted">Note: {estimate.notes}</p>
      )}

      {saveError && <p className="text-sm text-rose">{saveError}</p>}

      <button
        type="button"
        onClick={handleAdd}
        disabled={saving || selected.size === 0}
        className="w-full rounded-lg bg-forest px-3 py-2.5 text-sm font-medium text-white transition hover:bg-forest-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-line-strong disabled:text-ink-soft"
      >
        {saving
          ? "Adding…"
          : selected.size === 0
            ? "Select at least one item"
            : `Add ${selected.size} to ${meal} · ${subtotalKcal} kcal`}
      </button>
    </div>
  );
}
