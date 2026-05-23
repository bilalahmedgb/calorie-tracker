"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { v4 as uuidv4 } from "uuid";
import { db } from "../db";
import { getTodayKey } from "../date";
import { inferMealCategory } from "../meal";
import type { EstimatedFood, Food, LogEntry, MealCategory } from "../types";

export function useTodayLog(): LogEntry[] | undefined {
  const today = getTodayKey();
  return useLiveQuery(
    () => db.logEntries.where("date").equals(today).sortBy("timestamp"),
    [today],
  );
}

export async function addFood(
  food: Food,
  servings = 1,
  mealCategory?: MealCategory,
): Promise<void> {
  const entry: LogEntry = {
    id: uuidv4(),
    foodId: food.id,
    foodSnapshot: food,
    servings,
    date: getTodayKey(),
    timestamp: Date.now(),
    mealCategory: mealCategory ?? inferMealCategory(),
  };
  await db.logEntries.add(entry);
}

export async function addEstimatedFood(
  item: EstimatedFood,
  mealCategory?: MealCategory,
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
  await addFood(food, 1, mealCategory);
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
