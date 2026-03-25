import { useState } from 'react';

export function useConfirmModal() {
  const [modal, setModal] = useState(null);

  const confirm = ({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) => {
    return new Promise((resolve) => {
      setModal({ title, message, confirmLabel, cancelLabel, danger, resolve });
    });
  };

  const handleConfirm = () => { modal?.resolve(true); setModal(null); };
  const handleCancel = () => { modal?.resolve(false); setModal(null); };

  const ConfirmModal = () => {
    if (!modal) return null;
    return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}>
        <style>{`
          @keyframes modalIn {
            from { opacity: 0; transform: scale(0.9) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
        `}</style>
        <div style={{
          background: '#0F0F1A',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 20,
          padding: '2rem',
          maxWidth: 400,
          width: '100%',
          animation: 'modalIn 0.25s cubic-bezier(0.34,1.56,0.64,1) forwards',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 1,
            background: modal.danger
              ? 'linear-gradient(90deg,transparent,rgba(239,68,68,0.5),transparent)'
              : 'linear-gradient(90deg,transparent,rgba(124,58,237,0.5),transparent)',
          }} />

          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', margin: '0 auto 1rem',
              background: modal.danger ? 'rgba(239,68,68,0.12)' : 'rgba(124,58,237,0.12)',
              border: `1px solid ${modal.danger ? 'rgba(239,68,68,0.3)' : 'rgba(124,58,237,0.3)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.5rem',
            }}>
              {modal.danger ? '🗑️' : '❓'}
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#F8F8FF', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
              {modal.title}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'rgba(248,248,255,0.5)', lineHeight: 1.6 }}>
              {modal.message}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={handleCancel} style={{
              flex: 1, padding: '0.85rem', borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              color: 'rgba(248,248,255,0.6)', fontSize: '0.95rem', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.04)'}
            >{modal.cancelLabel}</button>
            <button onClick={handleConfirm} style={{
              flex: 1, padding: '0.85rem', borderRadius: 12, border: 'none',
              background: modal.danger
                ? 'linear-gradient(135deg,#EF4444,#DC2626)'
                : 'linear-gradient(135deg,#7C3AED,#EC4899)',
              color: '#fff', fontSize: '0.95rem', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: modal.danger ? '0 4px 20px rgba(239,68,68,0.3)' : '0 4px 20px rgba(124,58,237,0.3)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.target.style.transform = 'translateY(-1px)'; e.target.style.boxShadow = modal.danger ? '0 6px 24px rgba(239,68,68,0.4)' : '0 6px 24px rgba(124,58,237,0.4)'; }}
            onMouseLeave={e => { e.target.style.transform = 'none'; }}
            >{modal.confirmLabel}</button>
          </div>
        </div>
      </div>
    );
  };

  return { confirm, ConfirmModal };
}
