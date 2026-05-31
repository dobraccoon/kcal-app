import { ButtonHTMLAttributes, ReactNode } from 'react';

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

const sizes: Record<string, React.CSSProperties> = {
  sm: { padding: '8px 14px', fontSize: 13 },
  md: { padding: '11px 18px', fontSize: 13.5 },
  lg: { padding: '14px 22px', fontSize: 13.5 },
};

export default function Button({ variant = 'primary', size = 'md', children, style, disabled, ...rest }: Props) {
  return (
    <button
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        borderRadius: 8, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
        border: '1px solid transparent', fontFamily: 'inherit', letterSpacing: 0.1,
        transition: 'background 120ms, border-color 120ms, opacity 120ms',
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
