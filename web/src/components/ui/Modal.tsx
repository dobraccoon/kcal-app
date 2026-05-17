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

  // Prevent background scroll on mobile when modal is open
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
        background: 'rgba(0,0,0,0.4)',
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
        borderRadius: 16,
        boxShadow: '0 16px 48px rgba(0,0,0,0.12)',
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
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>{title}</h2>
          <button
            onClick={onClose}
            className="modal-close-btn"
            style={{
              width: 32, height: 32, borderRadius: 8, border: 'none',
              background: 'var(--bg)', cursor: 'pointer', fontSize: 18, color: 'var(--text-sec)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          ><IconClose color="var(--text-sec)" size={16} /></button>
        </div>
        <div style={{ overflow: 'auto', flex: 1, WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', overscrollBehavior: 'contain' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
