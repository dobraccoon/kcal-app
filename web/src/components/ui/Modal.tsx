import { ReactNode, useEffect } from 'react';
import { IconClose } from './Icons';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: number;
}

export default function Modal({ title, onClose, children, maxWidth = 560 }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    const scrollable = document.querySelector('main');
    if (scrollable) {
      scrollable.style.overflow = 'hidden';
      return () => { scrollable.style.overflow = ''; };
    }
  }, []);

  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(18,18,14,0.42)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
        animation: 'fadeIn 150ms ease',
        overscrollBehavior: 'contain',
        touchAction: 'none',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-content" style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        width: '100%',
        maxWidth,
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideUp 200ms ease',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 24px',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          <h2 style={{ fontSize: 17, fontWeight: 600 }}>{title}</h2>
          <button
            onClick={onClose}
            className="modal-close-btn"
            style={{
              width: 40, height: 40, borderRadius: 8, border: 'none',
              background: 'transparent', cursor: 'pointer', color: 'var(--ink3, var(--text-sec))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          ><IconClose color="var(--ink3, var(--text-sec))" size={16} /></button>
        </div>
        <div style={{ overflow: 'auto', flex: 1, WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', overscrollBehavior: 'contain' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
