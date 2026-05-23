import type { Food } from "./types";

export const FOODS: Food[] = [
  // Protein
  { id: "chicken-breast", name: "Chicken Breast", calories: 165, protein: 31, carbs: 0, fat: 3.6, servingSize: "100 g", category: "Protein" },
  { id: "ground-beef", name: "Ground Beef (85% lean)", calories: 250, protein: 26, carbs: 0, fat: 17, servingSize: "100 g", category: "Protein" },
  { id: "salmon", name: "Salmon", calories: 208, protein: 20, carbs: 0, fat: 13, servingSize: "100 g", category: "Protein" },
  { id: "eggs", name: "Egg", calories: 72, protein: 6, carbs: 0.4, fat: 5, servingSize: "1 large", category: "Protein" },
  { id: "tofu", name: "Tofu, Firm", calories: 144, protein: 17, carbs: 3, fat: 9, servingSize: "100 g", category: "Protein" },
  { id: "shrimp", name: "Shrimp", calories: 99, protein: 24, carbs: 0.2, fat: 0.3, servingSize: "100 g", category: "Protein" },

  // Grains
  { id: "white-rice", name: "White Rice, Cooked", calories: 206, protein: 4.3, carbs: 45, fat: 0.4, servingSize: "1 cup", category: "Grains" },
  { id: "brown-rice", name: "Brown Rice, Cooked", calories: 216, protein: 5, carbs: 45, fat: 1.8, servingSize: "1 cup", category: "Grains" },
  { id: "oatmeal", name: "Oatmeal, Cooked", calories: 158, protein: 6, carbs: 27, fat: 3.2, servingSize: "1 cup", category: "Grains" },
  { id: "whole-wheat-bread", name: "Whole Wheat Bread", calories: 82, protein: 4, carbs: 14, fat: 1.1, servingSize: "1 slice", category: "Grains" },
  { id: "pasta", name: "Pasta, Cooked", calories: 220, protein: 8, carbs: 43, fat: 1.3, servingSize: "1 cup", category: "Grains" },

  // Fruit
  { id: "banana", name: "Banana", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, servingSize: "1 medium", category: "Fruit" },
  { id: "apple", name: "Apple", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, servingSize: "1 medium", category: "Fruit" },
  { id: "blueberries", name: "Blueberries", calories: 84, protein: 1.1, carbs: 21, fat: 0.5, servingSize: "1 cup", category: "Fruit" },
  { id: "orange", name: "Orange", calories: 62, protein: 1.2, carbs: 15, fat: 0.2, servingSize: "1 medium", category: "Fruit" },
  { id: "strawberries", name: "Strawberries", calories: 49, protein: 1, carbs: 12, fat: 0.5, servingSize: "1 cup", category: "Fruit" },

  // Vegetables
  { id: "broccoli", name: "Broccoli, Steamed", calories: 55, protein: 3.7, carbs: 11, fat: 0.6, servingSize: "1 cup", category: "Vegetables" },
  { id: "spinach", name: "Spinach, Raw", calories: 7, protein: 0.9, carbs: 1.1, fat: 0.1, servingSize: "1 cup", category: "Vegetables" },
  { id: "sweet-potato", name: "Sweet Potato, Baked", calories: 103, protein: 2.3, carbs: 24, fat: 0.2, servingSize: "1 medium", category: "Vegetables" },
  { id: "avocado", name: "Avocado", calories: 234, protein: 2.9, carbs: 12, fat: 21, servingSize: "1 medium", category: "Vegetables" },

  // Dairy
  { id: "milk-2-percent", name: "Milk, 2%", calories: 122, protein: 8, carbs: 12, fat: 4.8, servingSize: "1 cup", category: "Dairy" },
  { id: "greek-yogurt", name: "Greek Yogurt, Plain", calories: 100, protein: 17, carbs: 6, fat: 0.7, servingSize: "170 g", category: "Dairy" },
  { id: "cheddar", name: "Cheddar Cheese", calories: 113, protein: 7, carbs: 0.4, fat: 9, servingSize: "28 g", category: "Dairy" },

  // Snacks
  { id: "almonds", name: "Almonds", calories: 164, protein: 6, carbs: 6, fat: 14, servingSize: "28 g", category: "Snacks" },
  { id: "peanut-butter", name: "Peanut Butter", calories: 188, protein: 8, carbs: 6, fat: 16, servingSize: "2 tbsp", category: "Snacks" },
  { id: "dark-chocolate", name: "Dark Chocolate (70%)", calories: 170, protein: 2, carbs: 13, fat: 12, servingSize: "28 g", category: "Snacks" },
  { id: "protein-bar", name: "Protein Bar", calories: 200, protein: 20, carbs: 22, fat: 7, servingSize: "1 bar", category: "Snacks" },
];

export const FOOD_CATEGORIES = [
  "Protein",
  "Grains",
  "Fruit",
  "Vegetables",
  "Dairy",
  "Snacks",
] as const;
