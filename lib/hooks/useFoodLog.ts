"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { v4 as uuidv4 } from "uuid";
import { db } from "../db";
import { getTodayKey } from "../date";
import { inferMealCategory } from "../meal";
import type { EstimatedFood, Food, LogEntry, MealCategory } from "../types";

/** Live entries for a specific YYYY-MM-DD. Used by today + history. */
export function useLogForDate(dateKey: string): LogEntry[] | undefined {
  return useLiveQuery(
    () => db.logEntries.where("date").equals(dateKey).sortBy("timestamp"),
    [dateKey],
  );
}

export function useTodayLog(): LogEntry[] | undefined {
  return useLogForDate(getTodayKey());
}

/**
 * All entries between two date keys (inclusive). Used by the history
 * calendar to compute per-day totals for a visible month.
 */
export function useEntriesInRange(
  startKey: string,
  endKey: string,
): LogEntry[] | undefined {
  return useLiveQuery(
    () =>
      db.logEntries
        .where("date")
        .between(startKey, endKey, true, true)
        .toArray(),
    [startKey, endKey],
  );
}

/** Hour-of-day to anchor a backfilled entry on, by meal. Keeps ordering sane. */
const HOUR_FOR_MEAL: Record<MealCategory, number> = {
  Breakfast: 8,
  Lunch: 12,
  Dinner: 19,
  Snack: 15,
};

function timestampFor(
  targetDate: string | undefined,
  meal: MealCategory,
): number {
  if (!targetDate) return Date.now();
  const [y, m, d] = targetDate.split("-").map(Number);
  const hour = HOUR_FOR_MEAL[meal];
  // Use current m:s as tiebreak so successive backfills on one meal sort in
  // the order they were entered, without all sharing a single timestamp.
  const now = new Date();
  return new Date(
    y,
    m - 1,
    d,
    hour,
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds(),
  ).getTime();
}

export async function addFood(
  food: Food,
  servings = 1,
  mealCategory?: MealCategory,
  targetDate?: string,
): Promise<void> {
  // Backfilling? Pick Snack as a neutral default; the user can re-bucket
  // with the row's "move to meal" menu. For today's flow, infer from clock.
  const meal: MealCategory =
    mealCategory ?? (targetDate ? "Snack" : inferMealCategory());

  const entry: LogEntry = {
    id: uuidv4(),
    foodId: food.id,
    foodSnapshot: food,
    servings,
    date: targetDate ?? getTodayKey(),
    timestamp: timestampFor(targetDate, meal),
    mealCategory: meal,
  };
  await db.logEntries.add(entry);
}

export async function addEstimatedFood(
  item: EstimatedFood,
  mealCategory?: MealCategory,
  targetDate?: string,
): Promise<void> {
  const food: Food = {
    id: `ai-${uuidv4()}`,
    name: item.name,
    calories: item.calories,
    protein: item.protein,
    carbs: item.carbs,
    fat: item.fat,
    servingSize: item.servingSize,
    category: "AI",
  };
  await addFood(food, 1, mealCategory, targetDate);
}

export async function updateServings(
  id: string,
  servings: number,
): Promise<void> {
  const next = Math.max(0.25, Math.round(servings * 4) / 4);
  await db.logEntries.update(id, { servings: next });
}

export async function updateMealCategory(
  id: string,
  mealCategory: MealCategory,
): Promise<void> {
  await db.logEntries.update(id, { mealCategory });
}

export async function removeEntry(id: string): Promise<void> {
  await db.logEntries.delete(id);
}
