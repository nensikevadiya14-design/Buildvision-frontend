import React, { useEffect } from "react";

export function Modal({ title, children, onClose, wide, narrow }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={(e) => e.target.classList.contains('modal-overlay') && onClose()}>
      <div className={`modal-box ${wide ? 'wide' : ''} ${narrow ? 'narrow' : ''}`}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose} title="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({ title, message, onConfirm, onCancel, danger }) {
  return (
    <div className="modal-overlay confirm-modal" onClick={(e) => e.target.classList.contains('modal-overlay') && onCancel()}>
      <div className="modal-box narrow" style={{ textAlign: 'center', padding: '40px 32px' }}>
        <div className="confirm-icon" style={{ fontSize: '54px', marginBottom: '20px' }}>
          {danger ? '🗑️' : '❓'}
        </div>
        <h3 style={{ marginBottom: '12px', fontSize: '24px', fontWeight: 800 }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '32px', lineHeight: '1.6' }}>{message}</p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="btn-outline-premium" style={{ flex: 1, justifyContent: 'center' }} onClick={onCancel}>
            Cancel
          </button>
          <button 
            className={danger ? "btn-danger-premium" : "btn-primary-premium"} 
            style={{ flex: 1, justifyContent: 'center' }} 
            onClick={onConfirm}
          >
            {danger ? 'Yes, Delete' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Global Toast System
let _setToasts = null;

export function ToastContainer() {
  const [toasts, setToasts] = React.useState([]);
  _setToasts = setToasts;
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <i className={`fas ${t.type === 'success' ? 'fa-check-circle' : t.type === 'error' ? 'fa-times-circle' : 'fa-info-circle'}`}></i>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export function showToast(msg, type = 'success') {
  if (!_setToasts) return;
  const id = Date.now();
  _setToasts(p => [...p, { id, msg, type }]);
  setTimeout(() => _setToasts(p => p.filter(t => t.id !== id)), 3500);
}
