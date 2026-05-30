import { fmt } from '../../utils/format';

interface Props {
  label: string;
  value: number;
  goal?: number | null;
  color: string;
}

export default function MacroBar({ label, value, goal, color }: Props) {
  const pct = goal ? Math.min(value / goal, 1) : 1;
  const over = goal ? value > goal : false;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 64, fontSize: 12, color: 'var(--text-sec)', flexShrink: 0 }}>{label}</div>
      <div style={{ flex: 1, height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{
          width: `${pct * 100}%`, height: '100%',
          background: over ? 'var(--danger)' : color,
          borderRadius: 3,
          transition: 'width 400ms ease',
        }} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', minWidth: 80, textAlign: 'right' }}>
        {fmt(value)}{goal ? ` / ${fmt(goal)}` : ''} g
      </div>
    </div>
  );
}
