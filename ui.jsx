// ui.jsx — shared UI primitives, icons, and theme tokens

// Theme — clean utilitarian, MyFitnessPal-adjacent but more considered
const THEME = {
  // Primary — approachable green (nutrition/health)
  brand: '#2F7D5C',
  brandDark: '#235F46',
  brandLight: '#E8F2ED',
  accent: '#E08A3C',        // warm contrast for CTAs/highlights
  // Macros
  protein: '#D96248',       // terracotta red
  fat: '#E8B23A',           // mustard yellow
  carbs: '#4A90C7',         // blue
  // Neutrals (light mode)
  bg: '#FAFAF7',            // very faint cream
  card: '#FFFFFF',
  border: '#E8E6E0',
  borderStrong: '#D8D4CC',
  text: '#1A1A17',
  textSec: '#6B6862',
  textTer: '#9A968D',
  // Status
  danger: '#C54A3E',
  over: '#C54A3E',
};

const DARK = {
  brand: '#4DA87E',
  brandDark: '#3A8D66',
  brandLight: '#1E3329',
  accent: '#F0A059',
  protein: '#E57960',
  fat: '#F0C558',
  carbs: '#6BA9D9',
  bg: '#14140F',
  card: '#1F1F1A',
  border: '#2E2E28',
  borderStrong: '#3C3C35',
  text: '#F2F0EA',
  textSec: '#A8A59B',
  textTer: '#6B6860',
  danger: '#E0695C',
  over: '#E0695C',
};

function useTheme(dark) { return dark ? DARK : THEME; }

// ─── Icons (simple, line-style) ───────────────────────────────
const Icon = {
  plus: (c = 'currentColor', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  search: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke={c} strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  chevL: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  chevR: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  chevD: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  close: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  trash: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  edit: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 20h4L19 9l-4-4L4 16v4z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/><path d="M14 6l4 4" stroke={c} strokeWidth="1.8"/></svg>,
  calendar: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="2" stroke={c} strokeWidth="1.8"/><path d="M3 9h18M8 3v4M16 3v4" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  home: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1v-9z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  chart: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  book: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4V4z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/><path d="M4 16a4 4 0 014-4h10" stroke={c} strokeWidth="1.8"/></svg>,
  user: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={c} strokeWidth="1.8"/><path d="M4 21a8 8 0 0116 0" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  refresh: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M20 11A8 8 0 006 5.5L3 8M4 13a8 8 0 0014 5.5L21 16" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M3 3v5h5M21 21v-5h-5" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  dish: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 0118 0" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M2 12h20M5 16h14" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  apple: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 8c-1-3-4-3-4-3s1 2-1 3c-2 1-3 3-3 6 0 4 3 8 6 8 1 0 1-1 2-1s1 1 2 1c3 0 6-4 6-8 0-3-1-5-3-6-2-1-1-3-1-3s-3 0-4 3z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  download: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 3v13m0 0l-5-5m5 5l5-5M4 21h16" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  upload: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 21V8m0 0l-5 5m5-5l5 5M4 3h16" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  check: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M5 12l4 4 10-10" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  more: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="1.5" fill={c}/><circle cx="12" cy="12" r="1.5" fill={c}/><circle cx="19" cy="12" r="1.5" fill={c}/></svg>,
};

// ─── Progress bar ─────────────────────────────────────────────
function ProgressBar({ value, max, color, bg, height = 8, over }) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <div style={{
      height, borderRadius: height / 2, background: bg,
      overflow: 'hidden', position: 'relative',
    }}>
      <div style={{
        height: '100%', width: pct + '%',
        background: over ? '#C54A3E' : color,
        borderRadius: height / 2,
        transition: 'width 400ms cubic-bezier(0.4,0,0.2,1)',
      }}/>
    </div>
  );
}

// ─── Progress ring (big, for calories) ────────────────────────
function ProgressRing({ value, max, size = 120, stroke = 12, color, bg, label, sublabel, over, text }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  const used = over ? c : c * (1 - pct);
  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} stroke={bg} strokeWidth={stroke} fill="none"/>
        <circle cx={size/2} cy={size/2} r={r}
          stroke={over ? '#C54A3E' : color} strokeWidth={stroke} fill="none"
          strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={used}
          style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.4,0,0.2,1)' }}/>
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ fontSize: size * 0.24, fontWeight: 700, color: text, letterSpacing: -0.5, lineHeight: 1 }}>{label}</div>
        {sublabel && <div style={{ fontSize: 11, color: text, opacity: 0.55, marginTop: 3 }}>{sublabel}</div>}
      </div>
    </div>
  );
}

// ─── Button ───────────────────────────────────────────────────
function Button({ children, variant = 'primary', size = 'md', onClick, disabled, full, icon, theme, style }) {
  const t = theme;
  const styles = {
    primary: { bg: t.brand, fg: '#fff', border: t.brand, hover: t.brandDark },
    secondary: { bg: t.card, fg: t.text, border: t.borderStrong, hover: t.border },
    ghost: { bg: 'transparent', fg: t.text, border: 'transparent', hover: t.border },
    danger: { bg: 'transparent', fg: t.danger, border: 'transparent', hover: t.border },
    accent: { bg: t.accent, fg: '#fff', border: t.accent, hover: t.brandDark },
  }[variant];
  const sz = {
    sm: { pad: '6px 12px', fs: 13, h: 30 },
    md: { pad: '9px 16px', fs: 14, h: 38 },
    lg: { pad: '12px 20px', fs: 15, h: 46 },
  }[size];
  return (
    <button onClick={onClick} disabled={disabled}
      style={{
        height: sz.h, padding: sz.pad, fontSize: sz.fs, fontWeight: 600,
        background: styles.bg, color: styles.fg, border: `1px solid ${styles.border}`,
        borderRadius: 10, cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1, width: full ? '100%' : undefined,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        fontFamily: 'inherit', letterSpacing: -0.1,
        transition: 'background 120ms, border-color 120ms, transform 80ms',
        ...style,
      }}
      onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
      onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
      {icon}
      {children}
    </button>
  );
}

// ─── Text input ───────────────────────────────────────────────
function Input({ value, onChange, placeholder, type = 'text', theme, style, icon, suffix, autoFocus }) {
  const t = theme;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      height: 42, padding: '0 12px',
      background: t.card, border: `1px solid ${t.border}`, borderRadius: 10,
      ...style,
    }}>
      {icon && <span style={{ color: t.textTer, display: 'flex' }}>{icon}</span>}
      <input
        autoFocus={autoFocus}
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{
          flex: 1, border: 'none', outline: 'none', background: 'transparent',
          color: t.text, fontSize: 14, fontFamily: 'inherit',
          minWidth: 0,
        }}/>
      {suffix && <span style={{ color: t.textSec, fontSize: 13 }}>{suffix}</span>}
    </div>
  );
}

// ─── Card ─────────────────────────────────────────────────────
function Card({ children, theme, style, pad = 16, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: theme.card, border: `1px solid ${theme.border}`,
      borderRadius: 14, padding: pad,
      cursor: onClick ? 'pointer' : 'default',
      ...style,
    }}>{children}</div>
  );
}

// ─── Meal type glyph — tiny colored tag ───────────────────────
const MEAL_COLORS = {
  breakfast: '#F0B87A',
  lunch: '#7AB87F',
  dinner: '#7A9BB8',
  snack: '#B88AC4',
};

function MealChip({ type, L, theme, size = 'md' }) {
  const c = MEAL_COLORS[type];
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      background: c + '22', borderRadius: 999,
      fontSize: size === 'sm' ? 11 : 12, fontWeight: 600,
      color: theme.text, letterSpacing: 0.2,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: c }}/>
      {L[type]}
    </div>
  );
}

// ─── Product "icon" — colored rounded square with initials ────
function ProdIcon({ name, lang, cat, dish, size = 36 }) {
  const bg = dish ? CAT_COLOR.dish : cat ? CAT_COLOR[cat] || CAT_COLOR.mine : CAT_COLOR.mine;
  const nm = (typeof name === 'object' ? name[lang] : name) || '';
  const initials = nm.slice(0, 1).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: 10,
      background: bg, color: 'rgba(0,0,0,0.55)',
      fontSize: size * 0.4, fontWeight: 700,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>{initials}</div>
  );
}

// ─── Macro pill — "31g P" small inline tag ────────────────────
function MacroPill({ label, value, color, unit = 'g', theme }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 12, color: theme.textSec, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: color }}/>
      <span style={{ color: theme.text, fontWeight: 600 }}>{value}{unit}</span>
      <span>{label}</span>
    </div>
  );
}

Object.assign(window, {
  THEME, DARK, useTheme, Icon,
  ProgressBar, ProgressRing, Button, Input, Card, MealChip, ProdIcon, MacroPill,
  MEAL_COLORS,
});
