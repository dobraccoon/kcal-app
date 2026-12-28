import { ButtonHTMLAttributes, ReactNode, useState } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'solid' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variants: Record<string, React.CSSProperties> = {
  solid:     { background: 'var(--accent)', color: '#fff',           borderColor: 'var(--accent)' },
  primary:   { background: 'var(--accent)', color: '#fff',           borderColor: 'var(--accent)' },
  outline:   { background: 'transparent',   color: 'var(--ink, var(--text))', borderColor: 'var(--ink, var(--text))' },
  secondary: { background: 'transparent',   color: 'var(--ink, var(--text))', borderColor: 'var(--ink, var(--text))' },
  ghost:     { background: 'transparent',   color: 'var(--ink2, var(--text-sec))', borderColor: 'transparent' },
  danger:    { background: 'transparent',   color: 'var(--danger)',  borderColor: 'transparent' },
};

/* 44px minimum touch target per Apple HIG (sm is for dense desktop rows) */
const sizes: Record<string, React.CSSProperties> = {
  sm: { padding: '8px 14px', fontSize: 13, minHeight: 40 },
  md: { padding: '11px 18px', fontSize: 13.5, minHeight: 44 },
  lg: { padding: '14px 22px', fontSize: 13.5, minHeight: 52 },
};

export default function Button({ variant = 'primary', size = 'md', children, style, disabled, ...rest }: Props) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        borderRadius: 8, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
        border: '1px solid transparent', fontFamily: 'inherit', letterSpacing: 0.1,
        transition: 'background 120ms, border-color 120ms, opacity 120ms, transform 100ms',
        transform: pressed && !disabled ? 'scale(0.97)' : 'none',
        WebkitTapHighlightColor: 'transparent',
        opacity: disabled ? 0.4 : 1, whiteSpace: 'nowrap',
        ...variants[variant],
        ...sizes[size],
        ...style,
      }}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
