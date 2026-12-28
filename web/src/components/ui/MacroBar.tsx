import { useTranslation } from 'react-i18next';
import { fmt } from '../../utils/format';

interface Props {
  label: string;
  value: number;
  goal?: number | null;
  color?: string;
  /** hairline + spacing below the row (all rows except the last) */
  divider?: boolean;
}

const NUM = { fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"' } as const;

export default function MacroBar({ label, value, goal, divider }: Props) {
  const { t } = useTranslation();
  const over = goal ? value > goal : false;
  // no goal: bar is full at any value, empty at zero (per design mock)
  const pct = Math.min(1, value / (goal || value || 1));

  return (
    <div style={{
      paddingBottom: divider ? 20 : 0, marginBottom: divider ? 20 : 0,
      borderBottom: divider ? '1px solid var(--line, var(--border))' : 'none',
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 11 }}>
        <div style={{
          fontSize: 11, fontWeight: 600, letterSpacing: 1.6, textTransform: 'uppercase' as const,
          color: 'var(--ink2, var(--text-sec))',
        }}>{label}</div>
        <span style={NUM}>
          <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5, color: 'var(--ink, var(--text))' }}>
            {fmt(value)}
          </span>
          <span style={{ fontSize: 13, color: 'var(--ink3, var(--text-ter))' }}>
            {' '}{goal ? `/ ${fmt(goal)} ` : ''}{t('common.grams')}
          </span>
        </span>
      </div>
      <div style={{ height: 3, background: 'var(--line2, var(--border-strong))', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: `${pct * 100}%`,
          background: over ? 'var(--danger)' : 'var(--accent)',
          transition: 'width 450ms cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
    </div>
  );
}
