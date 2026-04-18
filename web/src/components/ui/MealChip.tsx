const MEAL_COLORS: Record<string, string> = {
  breakfast: '#F0B87A',
  lunch: '#7AB87F',
  dinner: '#7A9BB8',
  snack: '#B88AC4',
};

const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

interface Props {
  type: string;
  size?: 'sm' | 'md';
}

export default function MealChip({ type, size = 'md' }: Props) {
  const c = MEAL_COLORS[type] ?? '#9A968D';
  const sm = size === 'sm';
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: sm ? '2px 8px' : '4px 10px',
      background: c + '22', borderRadius: 999,
      fontSize: sm ? 11 : 12, fontWeight: 600,
      color: 'var(--text)', letterSpacing: 0.2,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: c, flexShrink: 0 }} />
      {MEAL_LABELS[type] ?? type}
    </div>
  );
}
