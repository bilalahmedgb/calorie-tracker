import type { MealCategory } from "./types";

export const MEAL_CATEGORIES: MealCategory[] = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snack",
];

/** Hour-of-day defaults so a quick add lands in the right meal. */
const MEAL_HOURS: Record<MealCategory, [number, number]> = {
  Breakfast: [4, 10],
  Lunch: [11, 14],
  Dinner: [17, 21],
  Snack: [0, 24],
};

/** Pick a sensible meal for `now` based on the wall clock. */
export function inferMealCategory(d: Date = new Date()): MealCategory {
  const h = d.getHours();
  if (h >= MEAL_HOURS.Breakfast[0] && h < MEAL_HOURS.Breakfast[1])
    return "Breakfast";
  if (h >= MEAL_HOURS.Lunch[0] && h < MEAL_HOURS.Lunch[1]) return "Lunch";
  if (h >= MEAL_HOURS.Dinner[0] && h < MEAL_HOURS.Dinner[1]) return "Dinner";
  return "Snack";
}

/** Glyph + tagline per meal, used by the log section headers. */
export const MEAL_META: Record<
  MealCategory,
  { icon: string; tagline: string }
> = {
  Breakfast: { icon: "☀", tagline: "morning" },
  Lunch: { icon: "◐", tagline: "midday" },
  Dinner: { icon: "☾", tagline: "evening" },
  Snack: { icon: "✦", tagline: "anytime" },
};
