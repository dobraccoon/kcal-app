import i18n from '../i18n';

export const fmt = (n: number | null | undefined, decimals = 0) => {
  if (n == null || isNaN(n)) return '0';
  return Number(n).toFixed(decimals).replace(/\.0+$/, '');
};

export const today = () => new Date().toISOString().slice(0, 10);

export const shiftDate = (iso: string, delta: number) => {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
};

export const dateLabel = (iso: string) => {
  const todayIso = today();
  if (iso === todayIso) return i18n.t('common.today');
  const yesterday = shiftDate(todayIso, -1);
  if (iso === yesterday) return i18n.t('common.yesterday');
  const locale = i18n.language === 'ru' ? 'ru-RU' : 'en-US';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' });
};

export const COLORS = {
  brand: '#2F7D5C',
  brandDark: '#235F46',
  brandLight: '#E8F2ED',
  accent: '#E08A3C',
  bg: '#FAFAF7',
  card: '#FFFFFF',
  border: '#E8E6E0',
  borderStrong: '#D8D4CC',
  text: '#1A1A17',
  textSec: '#6B6862',
  textTer: '#9A968D',
  danger: '#C54A3E',
  protein: '#D96248',
  fat: '#E8B23A',
  carbs: '#4A90C7',
};

export const DARK_COLORS: typeof COLORS = {
  brand: '#3DA87A',
  brandDark: '#2F7D5C',
  brandLight: '#1A2F25',
  accent: '#E8A04C',
  bg: '#121212',
  card: '#1E1E1E',
  border: '#2E2E2E',
  borderStrong: '#3A3A3A',
  text: '#E8E6E0',
  textSec: '#9A968D',
  textTer: '#6B6862',
  danger: '#E05A4E',
  protein: '#E07A64',
  fat: '#F0C44A',
  carbs: '#5AA0D7',
};

export type Colors = typeof COLORS;
