import * as SecureStore from 'expo-secure-store';
import type { User } from '../types';

export const TOKEN_KEY = 'kcal_token';
export const USER_KEY = 'kcal_user';

export async function saveAuth(token: string, user: User) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
}

export async function clearAuth() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

export async function getStoredAuth(): Promise<{ token: string | null; user: User | null }> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const userStr = await SecureStore.getItemAsync(USER_KEY);
  const user = userStr ? JSON.parse(userStr) : null;
  return { token, user };
}
