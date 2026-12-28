import { useSyncExternalStore } from 'react';
import { authStore, SINGLE_USER } from '../store/auth';

export function useAuth() {
  const state = useSyncExternalStore(authStore.subscribe, authStore.get);
  return {
    ...state,
    isAuthenticated: SINGLE_USER || !!state.token,
    singleUser: SINGLE_USER,
    setAuth: authStore.setAuth,
    clearAuth: authStore.clearAuth,
  };
}
