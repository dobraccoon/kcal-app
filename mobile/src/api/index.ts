import { api } from './client';
import type { AuthResponse, Product, Dish, Meal, Profile, ImportResult } from '../types';

export const register = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/register', { email, password }).then(r => r.data);
export const login = (email: string, password: string) =>
  api.post<AuthResponse>('/auth/login', { email, password }).then(r => r.data);

export const getProducts = (search?: string, source?: string) =>
  api.get<Product[]>('/products', { params: { search, source } }).then(r => r.data);
export const createProduct = (data: Omit<Product, 'id' | 'catalog' | 'mine'>) =>
  api.post<Product>('/products', data).then(r => r.data);
export const updateProduct = (id: number, data: Omit<Product, 'id' | 'catalog' | 'mine'>) =>
  api.put<Product>(`/products/${id}`, data).then(r => r.data);
export const deleteProduct = (id: number) => api.delete(`/products/${id}`);

export const getDishes = (search?: string) =>
  api.get<Dish[]>('/dishes', { params: { search } }).then(r => r.data);
export const createDish = (data: { name: string; ingredients: { productId: number; grams: number }[] }) =>
  api.post<Dish>('/dishes', data).then(r => r.data);
export const updateDish = (id: number, data: { name: string; ingredients: { productId: number; grams: number }[] }) =>
  api.put<Dish>(`/dishes/${id}`, data).then(r => r.data);
export const deleteDish = (id: number) => api.delete(`/dishes/${id}`);

export const getMeals = (date?: string) =>
  api.get<Meal[]>('/meals', { params: { date } }).then(r => r.data);
export const createMeal = (data: { date: string; type: string; items: { kind: string; referenceId: number; grams: number }[] }) =>
  api.post<Meal>('/meals', data).then(r => r.data);
export const updateMeal = (id: number, data: { date: string; type: string; items: { kind: string; referenceId: number; grams: number }[] }) =>
  api.put<Meal>(`/meals/${id}`, data).then(r => r.data);
export const deleteMeal = (id: number) => api.delete(`/meals/${id}`);

export const getProfile = () => api.get<Profile>('/profile').then(r => r.data);
export const updateProfile = (data: Partial<Profile>) => api.put<Profile>('/profile', data).then(r => r.data);

export const getExportUrl = (from?: string, to?: string) => {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return `${api.defaults.baseURL}/export/csv?${params}`;
};
