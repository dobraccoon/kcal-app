import { InputHTMLAttributes, useState } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{
        fontSize: 11, fontWeight: 600, letterSpacing: 1.6,
        textTransform: 'uppercase' as const,
        color: 'var(--ink3, var(--text-ter))',
      }}>{label}</label>}
      <input
        style={{
          padding: '0 14px', height: 44,
          border: `1px solid ${error ? 'var(--danger)' : focused ? 'var(--accent)' : 'var(--line2, var(--border))'}`,
          borderRadius: 8,
          fontSize: 14,
          outline: 'none',
          background: 'var(--card)',
          color: 'var(--text)',
          fontVariantNumeric: 'tabular-nums',
          transition: 'border-color 120ms',
          ...style,
        }}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        {...rest}
      />
      {error && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}
