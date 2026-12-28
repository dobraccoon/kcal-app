export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'kcal_theme';
const mq = window.matchMedia('(prefers-color-scheme: dark)');

let _mode: ThemeMode = (localStorage.getItem(STORAGE_KEY) as ThemeMode) || 'system';
const _listeners = new Set<() => void>();

function applyTheme() {
  const resolved = _mode === 'system' ? (mq.matches ? 'dark' : 'light') : _mode;
  document.documentElement.setAttribute('data-theme', resolved);
  // keep the browser/PWA chrome color in sync with the actual theme
  const color = resolved === 'dark' ? '#1A1A17' : '#FAFAF8';
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', color));
}

// React to OS theme changes when in system mode
mq.addEventListener('change', () => {
  if (_mode === 'system') {
    applyTheme();
    _listeners.forEach(fn => fn());
  }
});

// Apply on load
applyTheme();

export const themeStore = {
  get: () => _mode,
  setTheme: (mode: ThemeMode) => {
    _mode = mode;
    localStorage.setItem(STORAGE_KEY, mode);
    applyTheme();
    _listeners.forEach(fn => fn());
  },
  subscribe: (fn: () => void) => { _listeners.add(fn); return () => _listeners.delete(fn); },
};
