import { api } from './client';
import type { AuthResponse, Product, Dish, Meal, Profile, ImportResult } from '../types';

// Auth
export const register = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/register', { email, password }).then(r => r.data);

export const login = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/login', { email, password }).then(r => r.data);

export const getMe = () =>
  api.get('/auth/me').then(r => r.data);

// Products
export const getProducts = (search?: string, source?: string) =>
  api.get<Product[]>('/products', { params: { search, source } }).then(r => r.data);

export const createProduct = (data: { name: string; kcal: number; protein: number; fat: number; carbs: number }) =>
  api.post<Product>('/products', data).then(r => r.data);

export const updateProduct = (id: number, data: { name: string; kcal: number; protein: number; fat: number; carbs: number }) =>
  api.put<Product>(`/products/${id}`, data).then(r => r.data);

export const deleteProduct = (id: number) =>
  api.delete(`/products/${id}`);

// LABEL — данные с упаковки, ESTIMATED — оценка, UNKNOWN — не распознано,
// CATALOG — подтверждённая запись из справочника (без вызова LLM)
export type NutritionSource = 'LABEL' | 'ESTIMATED' | 'UNKNOWN' | 'CATALOG';

export interface NutritionAiResponse {
  kcal: number | null;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  name: string;
  source: NutritionSource;
  requiresClarification: boolean;
  clarificationQuestion: string | null;
}

export const lookupNutrition = (name: string) =>
  api.post<NutritionAiResponse>('/products/ai-nutrition', { name }).then(r => r.data);

export interface ProductVisionResponse {
  name: string;
  kcal: number | null;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  nutritionFound: boolean;
  source: NutritionSource;
  requiresClarification: boolean;
  clarificationQuestion: string | null;
}

export const identifyProduct = (files: File[], note?: string) => {
  const form = new FormData();
  files.forEach(f => form.append('images', f));
  if (note?.trim()) form.append('note', note.trim());
  return api.post<ProductVisionResponse>('/products/identify', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};

// Dishes
export const getDishes = (search?: string) =>
  api.get<Dish[]>('/dishes', { params: { search } }).then(r => r.data);

export const getDish = (id: number) =>
  api.get<Dish>(`/dishes/${id}`).then(r => r.data);

export const createDish = (data: { name: string; ingredients: { productId: number; grams: number }[] }) =>
  api.post<Dish>('/dishes', data).then(r => r.data);

export const updateDish = (id: number, data: { name: string; ingredients: { productId: number; grams: number }[] }) =>
  api.put<Dish>(`/dishes/${id}`, data).then(r => r.data);

export const deleteDish = (id: number) =>
  api.delete(`/dishes/${id}`);

// Meals
export const getMeals = (date?: string) =>
  api.get<Meal[]>('/meals', { params: { date } }).then(r => r.data);

export const createMeal = (data: {
  date: string;
  type: string;
  items: { kind: string; referenceId: number; grams: number }[];
}) => api.post<Meal>('/meals', data).then(r => r.data);

export const updateMeal = (id: number, data: {
  date: string;
  type: string;
  items: { kind: string; referenceId: number; grams: number }[];
}) => api.put<Meal>(`/meals/${id}`, data).then(r => r.data);

export const deleteMeal = (id: number) =>
  api.delete(`/meals/${id}`);

// Profile
export const getProfile = () =>
  api.get<Profile>('/profile').then(r => r.data);

export const updateProfile = (data: {
  calorieLimit?: number | null;
  leanBodyMass?: number | null;
  proteinPerKg?: number | null;
  fatPerKg?: number | null;
  carbsPerKg?: number | null;
  language?: string;
}) => api.put<Profile>('/profile', data).then(r => r.data);

// Export/Import
export const exportCsv = (from?: string, to?: string) =>
  api.get('/export/csv', { params: { from, to }, responseType: 'blob' }).then(r => r.data);

export const importCsv = (file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<ImportResult>('/import/csv', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};
