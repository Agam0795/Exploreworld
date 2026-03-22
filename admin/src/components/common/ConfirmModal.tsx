import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  requirePassword?: boolean;
  onConfirm: (password?: string) => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  title, description, confirmLabel = 'Confirm',
  destructive = false, requirePassword = false,
  onConfirm, onCancel,
}: ConfirmModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (requirePassword && !password) {
      setError('Please enter your password to confirm.');
      return;
    }
    // Demo: accept any password
    onConfirm(password || undefined);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: destructive ? 'var(--color-danger-muted)' : 'var(--color-warning-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <AlertTriangle size={18} color={destructive ? 'var(--color-danger)' : 'var(--color-warning)'} />
            </div>
            <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{title}</span>
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onCancel}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: requirePassword ? 16 : 0 }}>
            {description}
          </p>
          {requirePassword && (
            <div>
              <label className="label">Enter your password to confirm</label>
              <input
                type="password" className="input"
                value={password} onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="••••••••"
                autoFocus
              />
              {error && <p style={{ color: 'var(--color-danger)', fontSize: '0.8125rem', marginTop: 6 }}>{error}</p>}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button
            className={`btn ${destructive ? 'btn-danger' : 'btn-primary'}`}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
