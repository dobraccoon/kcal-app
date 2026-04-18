import { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const styles = {
  base: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    borderRadius: 8, fontWeight: 600, cursor: 'pointer',
    transition: 'opacity 120ms, background 120ms',
    border: '1px solid transparent',
  } as React.CSSProperties,
  primary: { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' } as React.CSSProperties,
  secondary: { background: 'transparent', color: 'var(--text)', borderColor: 'var(--border)' } as React.CSSProperties,
  danger: { background: 'var(--danger)', color: '#fff', borderColor: 'var(--danger)' } as React.CSSProperties,
  ghost: { background: 'transparent', color: 'var(--text-sec)', borderColor: 'transparent' } as React.CSSProperties,
  sm: { padding: '5px 10px', fontSize: 13 } as React.CSSProperties,
  md: { padding: '8px 14px', fontSize: 14 } as React.CSSProperties,
  lg: { padding: '11px 20px', fontSize: 15 } as React.CSSProperties,
};

export default function Button({ variant = 'primary', size = 'md', children, style, disabled, ...rest }: Props) {
  return (
    <button
      style={{
        ...styles.base,
        ...styles[variant],
        ...styles[size],
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        ...style,
      }}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
