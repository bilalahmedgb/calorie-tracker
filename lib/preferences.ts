"use client";

import { useCallback, useEffect, useState } from "react";
import type { DailyGoal } from "./types";

const STORAGE_KEY = "calorie-tracker.preferences.v1";

export const DEFAULT_GOAL: DailyGoal = {
  calories: 2000,
  macroSplit: { protein: 30, carbs: 45, fat: 25 },
};

function readGoal(): DailyGoal {
  if (typeof window === "undefined") return DEFAULT_GOAL;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GOAL;
    const parsed = JSON.parse(raw) as Partial<DailyGoal>;
    return {
      calories:
        typeof parsed.calories === "number" && parsed.calories > 0
          ? Math.round(parsed.calories)
          : DEFAULT_GOAL.calories,
      macroSplit: {
        protein: parsed.macroSplit?.protein ?? DEFAULT_GOAL.macroSplit.protein,
        carbs: parsed.macroSplit?.carbs ?? DEFAULT_GOAL.macroSplit.carbs,
        fat: parsed.macroSplit?.fat ?? DEFAULT_GOAL.macroSplit.fat,
      },
    };
  } catch {
    return DEFAULT_GOAL;
  }
}

/**
 * Single-source-of-truth goal hook. The component renders DEFAULT_GOAL on
 * the server and the first client render to avoid hydration flicker; then
 * the persisted value lands in a useEffect.
 */
export function useDailyGoal(): {
  goal: DailyGoal;
  hydrated: boolean;
  setCalories: (cal: number) => void;
} {
  const [goal, setGoal] = useState<DailyGoal>(DEFAULT_GOAL);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setGoal(readGoal());
    setHydrated(true);
  }, []);

  // Cross-tab sync: another tab editing the goal updates this one too.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setGoal(readGoal());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setCalories = useCallback((cal: number) => {
    const next = {
      ...readGoal(),
      calories: Math.max(800, Math.min(8000, Math.round(cal))),
    };
    setGoal(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota / SSR */
    }
  }, []);

  return { goal, hydrated, setCalories };
}

/** Derived macro gram targets from kcal goal + split. 4/4/9 kcal/g. */
export function macroTargets(goal: DailyGoal) {
  return {
    protein: Math.round((goal.calories * goal.macroSplit.protein) / 100 / 4),
    carbs: Math.round((goal.calories * goal.macroSplit.carbs) / 100 / 4),
    fat: Math.round((goal.calories * goal.macroSplit.fat) / 100 / 9),
  };
}
