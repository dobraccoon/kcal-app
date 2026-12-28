import { useEffect, useRef, useState } from 'react';

interface ToastDetail {
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Show a snackbar (optionally with an Undo-style action). */
export function showToast(detail: ToastDetail) {
  window.dispatchEvent(new CustomEvent('kcal-toast', { detail }));
}

/** Mounted once in Layout; renders above the mobile tab bar. */
export default function ToastHost() {
  const [toast, setToast] = useState<ToastDetail | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const handler = (e: Event) => {
      setToast((e as CustomEvent<ToastDetail>).detail);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 5000);
    };
    window.addEventListener('kcal-toast', handler);
    return () => { window.removeEventListener('kcal-toast', handler); clearTimeout(timer.current); };
  }, []);

  if (!toast) return null;
  return (
    <div className="toast-host" style={{
      position: 'fixed', left: 16, right: 16, bottom: 20, zIndex: 9400,
      display: 'flex', justifyContent: 'center', pointerEvents: 'none',
      animation: 'slideUp 200ms ease',
    }}>
      <div style={{
        pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 6,
        background: 'var(--ink, var(--text))', color: 'var(--paper, var(--card))',
        borderRadius: 10, padding: '6px 8px 6px 16px', maxWidth: 420,
        boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
      }}>
        <span style={{ fontSize: 13.5, fontWeight: 500 }}>{toast.text}</span>
        {toast.actionLabel && (
          <button onClick={() => { toast.onAction?.(); setToast(null); }} style={{
            border: 'none', background: 'transparent', color: 'var(--accent)',
            fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            padding: '10px 12px', minHeight: 44,
          }}>{toast.actionLabel}</button>
        )}
      </div>
    </div>
  );
}
