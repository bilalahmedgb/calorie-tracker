export type FoodCategory =
  | "Protein"
  | "Grains"
  | "Fruit"
  | "Vegetables"
  | "Dairy"
  | "Snacks"
  | "AI";

export type MealCategory = "Breakfast" | "Lunch" | "Dinner" | "Snack";

export type Food = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  category: FoodCategory;
};

export type LogEntry = {
  id: string;
  foodId: string;
  foodSnapshot: Food;
  servings: number;
  date: string;
  timestamp: number;
  /** Optional — entries written before meals shipped won't have this. */
  mealCategory?: MealCategory;
};

export type DailyTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type EstimateConfidence = "low" | "medium" | "high";

export type EstimatedFood = {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
  confidence: EstimateConfidence;
};

export type NutritionEstimate = {
  items: EstimatedFood[];
  totals: DailyTotals;
  notes?: string;
};

/** Stored daily target, lives in localStorage. */
export type DailyGoal = {
  calories: number;
  /** Macro split as percentages of total calories. Must sum to 100. */
  macroSplit: {
    protein: number;
    carbs: number;
    fat: number;
  };
};
