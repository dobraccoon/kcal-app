import { useState, useRef, useEffect, CSSProperties } from 'react';

interface BaseProps {
  id?: string;
  min?: number;
  max?: number;
  decimal?: boolean;
  placeholder?: string;
  style?: CSSProperties;
  label?: string;
}

interface RequiredProps extends BaseProps {
  value: number;
  onChange: (value: number) => void;
  nullable?: false;
}

interface NullableProps extends BaseProps {
  value: number | null;
  onChange: (value: number | null) => void;
  nullable: true;
}

type Props = RequiredProps | NullableProps;

export default function NumericInput(props: Props) {
  const { id, value, onChange, min = 0, max, decimal = false, placeholder, style, label, nullable } = props as RequiredProps & { nullable?: boolean };
  const [display, setDisplay] = useState(() => value != null && value !== 0 ? String(value) : (nullable ? '' : (value === 0 ? '' : '')));
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync display when external value changes (e.g. reset form)
  useEffect(() => {
    if (value == null) {
      if (display !== '') setDisplay('');
      return;
    }
    const numDisplay = display === '' ? (nullable ? null : 0) : (decimal ? parseFloat(display) : parseInt(display, 10));
    if (numDisplay !== value) {
      setDisplay(value ? String(value) : '');
    }
  }, [value]);

  const handleChange = (raw: string) => {
    if (raw === '') {
      setDisplay('');
      if (nullable) {
        (onChange as (v: number | null) => void)(null);
      } else {
        onChange(min > 0 ? min : 0);
      }
      return;
    }

    // Filter: only digits (and optionally one dot/comma for decimal)
    let filtered: string;
    if (decimal) {
      filtered = raw.replace(/[^0-9.,]/g, '').replace(',', '.');
      const parts = filtered.split('.');
      if (parts.length > 2) filtered = parts[0] + '.' + parts.slice(1).join('');
    } else {
      filtered = raw.replace(/[^0-9]/g, '');
    }

    // Strip leading zeros (but keep "0." for decimals)
    if (decimal) {
      filtered = filtered.replace(/^0+(?=\d)/, '');
      if (filtered.startsWith('.')) filtered = '0' + filtered;
    } else {
      filtered = filtered.replace(/^0+/, '') || '';
    }

    setDisplay(filtered);

    const num = filtered === '' ? 0 : (decimal ? parseFloat(filtered) : parseInt(filtered, 10));
    if (!isNaN(num)) {
      const clamped = max !== undefined ? Math.min(num, max) : num;
      onChange(Math.max(clamped, min > 0 && filtered !== '' ? min : 0));
    }
  };

  const handleFocus = () => {
    setTimeout(() => inputRef.current?.select(), 0);
  };

  const handleBlur = () => {
    if (display === '' && nullable) {
      (onChange as (v: number | null) => void)(null);
      return;
    }
    const num = display === '' ? min : (decimal ? parseFloat(display) : parseInt(display, 10));
    const valid = isNaN(num) ? min : Math.max(num, min);
    setDisplay(valid ? String(valid) : '');
    onChange(valid);
  };

  const input = (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      pattern={decimal ? '[0-9]*[.,]?[0-9]*' : '[0-9]*'}
      value={display}
      placeholder={placeholder}
      onChange={e => handleChange(e.target.value)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      style={{
        padding: '9px 12px',
        border: '1px solid var(--border)',
        borderRadius: 8,
        fontSize: 16,
        outline: 'none',
        background: 'var(--card)',
        color: 'var(--text)',
        fontFamily: 'inherit',
        transition: 'border-color 120ms',
        ...style,
      }}
    />
  );

  if (!label) return input;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label htmlFor={id} style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-sec)' }}>{label}</label>
      {input}
    </div>
  );
}
