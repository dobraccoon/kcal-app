import { useSyncExternalStore } from 'react';
import { authStore } from '../store/auth';

export function useAuth() {
  const state = useSyncExternalStore(authStore.subscribe, authStore.get);
  return {
    ...state,
    isAuthenticated: !!state.token,
    setAuth: authStore.setAuth,
    clearAuth: authStore.clearAuth,
  };
}
