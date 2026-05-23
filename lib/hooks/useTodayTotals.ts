"use client";

import type { DailyTotals, LogEntry } from "../types";

export function computeTotals(entries: LogEntry[] | undefined): DailyTotals {
  if (!entries || entries.length === 0) {
    return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  }
  return entries.reduce<DailyTotals>(
    (acc, e) => {
      const f = e.foodSnapshot;
      const s = e.servings;
      acc.calories += f.calories * s;
      acc.protein += f.protein * s;
      acc.carbs += f.carbs * s;
      acc.fat += f.fat * s;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}
