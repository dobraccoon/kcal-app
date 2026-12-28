import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import Button from './Button';

interface Props {
  title: string;
  message?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * On-brand destructive confirmation replacing native confirm():
 * bottom sheet on mobile, centered dialog on desktop (see index.css).
 */
export default function ConfirmSheet({ title, message, confirmLabel, onConfirm, onClose }: Props) {
  const { t } = useTranslation();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return createPortal(
    <div className="confirm-overlay" onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 9500,
      background: 'rgba(18,18,14,0.42)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, animation: 'fadeIn 150ms ease',
    }}>
      <div className="confirm-box" onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 380,
        background: 'var(--paper, var(--card))',
        border: '1px solid var(--line2, var(--border))',
        borderRadius: 12, padding: 20,
        animation: 'slideUp 200ms ease',
      }}>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: -0.2 }}>{title}</div>
        {message && (
          <div style={{ fontSize: 13, color: 'var(--ink2, var(--text-sec))', marginTop: 7, lineHeight: 1.45 }}>
            {message}
          </div>
        )}
        <div className="confirm-actions" style={{ display: 'flex', gap: 8, marginTop: 18, justifyContent: 'flex-end' }}>
          <Button size="lg" onClick={() => { onClose(); onConfirm(); }}
            style={{ background: 'var(--danger)', borderColor: 'var(--danger)', color: '#fff' }}>
            {confirmLabel || t('common.delete')}
          </Button>
          <Button variant="outline" size="lg" onClick={onClose}>{t('common.cancel')}</Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
