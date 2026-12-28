interface Props {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  color?: string;
  bg?: string;
  over?: boolean;
  label: string;
  sublabel?: string;
}

export default function ProgressRing({ value, max, size = 120, stroke = 6, color = 'var(--accent)', bg = 'var(--line2, var(--border))', over, label, sublabel }: Props) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / (max || 1), 1);
  const offset = over ? 0 : circ * (1 - pct);

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={over ? 'var(--danger)' : color}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="butt"
          style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          fontSize: 40, fontWeight: 600, letterSpacing: -1.2, lineHeight: 1,
          color: 'var(--ink, var(--text))',
          fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"',
        }}>{label}</div>
        {sublabel && <div style={{ fontSize: 12, color: 'var(--ink3, var(--text-sec))', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{sublabel}</div>}
      </div>
    </div>
  );
}
