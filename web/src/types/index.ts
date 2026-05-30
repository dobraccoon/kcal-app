export interface User {
  id: number;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Product {
  id: number;
  name: string;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  catalog: boolean;
  mine: boolean;
}

export interface Ingredient {
  productId: number;
  productName: string;
  grams: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface Dish {
  id: number;
  name: string;
  ingredients: Ingredient[];
  kcalPer100: number;
  proteinPer100: number;
  fatPer100: number;
  carbsPer100: number;
  totalGrams: number;
}

export interface MealItem {
  id: number;
  kind: 'product' | 'dish';
  referenceId: number;
  name: string;
  grams: number;
  kcalPer100: number;
  proteinPer100: number;
  fatPer100: number;
  carbsPer100: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: number;
  date: string;
  type: MealType;
  items: MealItem[];
  totalKcal: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
}

export interface Profile {
  id: number;
  email: string;
  calorieLimit: number | null;
  leanBodyMass: number | null;
  proteinPerKg: number | null;
  fatPerKg: number | null;
  carbsPerKg: number | null;
  proteinGoal: number | null;
  fatGoal: number | null;
  carbsGoal: number | null;
  language: string;
}

export interface ImportResult {
  rowsProcessed: number;
  imported: number;
  skipped: number;
  errors: string[];
}

// Searchable item for meal add dialog (product or dish)
export interface SearchItem {
  id: number;
  kind: 'product' | 'dish';
  name: string;
  kcalPer100: number;
  proteinPer100: number;
  fatPer100: number;
  carbsPer100: number;
  catalog?: boolean;
  mine?: boolean;
}
