import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error'),
    info: (msg) => addToast(msg, 'info'),
    warning: (msg) => addToast(msg, 'warning'),
  };

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
    warning: '⚠',
  };

  const colors = {
    success: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', icon: '#10B981', text: '#6EE7B7' },
    error: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', icon: '#EF4444', text: '#FCA5A5' },
    info: { bg: 'rgba(124,58,237,0.12)', border: 'rgba(124,58,237,0.3)', icon: '#8B5CF6', text: '#C4B5FD' },
    warning: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', icon: '#F59E0B', text: '#FCD34D' },
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div style={{
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        pointerEvents: 'none',
      }}>
        <style>{`
          @keyframes toastIn {
            from { opacity: 0; transform: translateX(100%) scale(0.9); }
            to { opacity: 1; transform: translateX(0) scale(1); }
          }
          @keyframes toastOut {
            from { opacity: 1; transform: translateX(0) scale(1); }
            to { opacity: 0; transform: translateX(100%) scale(0.9); }
          }
          .toast-item {
            animation: toastIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          }
        `}</style>
        {toasts.map(({ id, message, type }) => {
          const c = colors[type];
          return (
            <div key={id} className="toast-item" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.85rem 1rem',
              background: c.bg,
              border: `1px solid ${c.border}`,
              borderRadius: 14,
              backdropFilter: 'blur(20px)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              minWidth: 280,
              maxWidth: 360,
              pointerEvents: 'all',
              cursor: 'pointer',
            }} onClick={() => removeToast(id)}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: `${c.icon}20`,
                border: `1px solid ${c.icon}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.85rem', color: c.icon, fontWeight: 700, flexShrink: 0,
              }}>{icons[type]}</div>
              <p style={{ fontSize: '0.88rem', color: c.text, lineHeight: 1.4, flex: 1 }}>{message}</p>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
