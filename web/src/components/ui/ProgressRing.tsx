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

export default function ProgressRing({ value, max, size = 120, stroke = 10, color = 'var(--brand)', bg = 'var(--border)', over, label, sublabel }: Props) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / (max || 1), 1);
  const dash = pct * circ;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={over ? 'var(--danger)' : color}
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 500ms ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ fontSize: size > 100 ? 22 : 16, fontWeight: 700, color: over ? 'var(--danger)' : 'var(--text)', lineHeight: 1 }}>{label}</div>
        {sublabel && <div style={{ fontSize: 11, color: 'var(--text-sec)', marginTop: 2 }}>{sublabel}</div>}
      </div>
    </div>
  );
}
