import i18n from '../i18n';

export const fmt = (n: number | null | undefined, decimals = 0) => {
  if (n == null || isNaN(n)) return '0';
  return Number(n).toFixed(decimals).replace(/\.0+$/, '');
};

export const fmt1 = (n: number | null | undefined) => fmt(n, 1);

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
