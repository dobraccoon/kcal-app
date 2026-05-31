import { fmt } from '../../utils/format';

interface Props {
  label: string;
  value: number;
  goal?: number | null;
  color: string;
}

export default function MacroBar({ label, value, goal }: Props) {
  const pct = goal ? Math.min(value / goal, 1) : 1;
  const over = goal ? value > goal : false;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{
        width: 64, fontSize: 11, fontWeight: 600, letterSpacing: 0.8,
        textTransform: 'uppercase' as const,
        color: 'var(--ink3, var(--text-ter))', flexShrink: 0,
      }}>{label}</div>
      <div style={{ flex: 1, height: 3, background: 'var(--line2, var(--border))', overflow: 'hidden' }}>
        <div style={{
          width: `${pct * 100}%`, height: '100%',
          background: over ? 'var(--danger)' : 'var(--accent)',
          transition: 'width 450ms cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
      <div style={{
        fontSize: 12, fontWeight: 600,
        color: over ? 'var(--danger)' : 'var(--ink, var(--text))',
        minWidth: 80, textAlign: 'right',
        fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"',
      }}>
        {fmt(value)}{goal ? ` / ${fmt(goal)}` : ''} g
      </div>
    </div>
  );
}
