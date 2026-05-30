import { useSyncExternalStore } from 'react';
import { themeStore, type ThemeMode } from '../store/theme';

export function useTheme() {
  const mode = useSyncExternalStore(themeStore.subscribe, themeStore.get);
  return { mode, setTheme: themeStore.setTheme } as { mode: ThemeMode; setTheme: (m: ThemeMode) => void };
}
