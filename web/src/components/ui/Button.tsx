import { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variants: Record<string, React.CSSProperties> = {
  primary:   { background: 'var(--brand)',     color: '#fff',           borderColor: 'var(--brand)' },
  secondary: { background: 'transparent',      color: 'var(--text)',    borderColor: 'var(--border-strong)' },
  danger:    { background: 'transparent',      color: 'var(--danger)',  borderColor: 'transparent' },
  ghost:     { background: 'transparent',      color: 'var(--text-sec)',borderColor: 'transparent' },
};

const sizes: Record<string, React.CSSProperties> = {
  sm: { padding: '5px 10px', fontSize: 13 },
  md: { padding: '8px 14px', fontSize: 14 },
  lg: { padding: '11px 20px', fontSize: 15 },
};

export default function Button({ variant = 'primary', size = 'md', children, style, disabled, ...rest }: Props) {
  return (
    <button
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        borderRadius: 10, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
        border: '1px solid transparent', fontFamily: 'inherit', letterSpacing: -0.1,
        transition: 'background 120ms, border-color 120ms, transform 80ms',
        opacity: disabled ? 0.5 : 1,
        ...variants[variant],
        ...sizes[size],
        ...style,
      }}
      disabled={disabled}
      onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.98)')}
      onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      {...rest}
    >
      {children}
    </button>
  );
}
