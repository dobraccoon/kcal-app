interface Props {
  name: string;
  size?: number;
  dish?: boolean;
}

export default function ProdIcon({ name, size = 36, dish }: Props) {
  const initial = (name || '?').slice(0, 1).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: 7,
      background: 'var(--paper, var(--card))',
      border: dish ? '1px solid var(--accent)' : '1px solid var(--line2, var(--border))',
      color: dish ? 'var(--accent)' : 'var(--ink2, var(--text-sec))',
      fontSize: size * 0.4, fontWeight: 600,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      {initial}
    </div>
  );
}
