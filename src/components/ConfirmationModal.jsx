import { useState, useEffect } from 'react';
import '../styles/modal.css';

export default function ConfirmationModal({ 
  isOpen, 
  title, 
  message, 
  type = 'confirm', 
  onConfirm, 
  onCancel,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  loading = false
}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
  };

  const handleCancel = () => {
    setIsVisible(false);
    if (onCancel) {
      onCancel();
    }
  };

  if (!isOpen && !isVisible) return null;

  return (
    <div className={`modal-overlay ${isVisible ? 'visible' : ''}`}>
      <div className={`modal-content modal-${type}`}>
        <div className="modal-header">
          <div className={`modal-icon ${type}`}>
            {type === 'confirm' && '!'}
            {type === 'success' && '✓'}
            {type === 'warning' && '⚠'}
            {type === 'error' && '✕'}
            {type === 'info' && 'ⓘ'}
          </div>
          <h2>{title}</h2>
        </div>

        <div className="modal-body">
          <p>{message}</p>
        </div>

        <div className="modal-footer">
          {type === 'confirm' || type === 'warning' ? (
            <>
              <button 
                className="btn-cancel"
                onClick={handleCancel}
                disabled={loading}
              >
                {cancelText}
              </button>
              <button 
                className={`btn-confirm btn-${type}`}
                onClick={handleConfirm}
                disabled={loading}
              >
                {loading ? 'Memproses...' : confirmText}
              </button>
            </>
          ) : (
            <button 
              className={`btn-confirm btn-${type}`}
              onClick={handleCancel}
              disabled={loading}
            >
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
