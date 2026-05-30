import type { User } from '../types';

// Minimal reactive store using module-level state + useSyncExternalStore
let _state: { token: string | null; user: User | null } = {
  token: localStorage.getItem('kcal_token'),
  user: (() => { try { return JSON.parse(localStorage.getItem('kcal_user') || 'null'); } catch { return null; } })(),
};
const _listeners = new Set<() => void>();

export const authStore = {
  get: () => _state,
  setAuth: (token: string, user: User) => {
    localStorage.setItem('kcal_token', token);
    localStorage.setItem('kcal_user', JSON.stringify(user));
    _state = { token, user };
    _listeners.forEach(fn => fn());
  },
  clearAuth: () => {
    localStorage.removeItem('kcal_token');
    localStorage.removeItem('kcal_user');
    _state = { token: null, user: null };
    _listeners.forEach(fn => fn());
  },
  subscribe: (fn: () => void) => { _listeners.add(fn); return () => _listeners.delete(fn); },
};
