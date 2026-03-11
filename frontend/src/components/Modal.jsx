import { useState, useEffect } from 'react';

export default function Modal({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', type = 'warning', children }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => setShow(true), 10);
    } else {
      setShow(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const typeColors = {
    warning: 'from-orange-500 to-red-500',
    danger: 'from-red-500 to-red-600',
    success: 'from-emerald-500 to-green-500',
    info: 'from-primary-500 to-secondary-500',
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${show ? 'bg-black/60 backdrop-blur-sm' : 'bg-transparent'}`} onClick={onClose}>
      <div
        className={`glass-card p-6 max-w-md w-full transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
        <p className="text-dark-300 mb-6 text-sm">{message}</p>
        {children}
        <div className="flex gap-3 justify-end mt-6">
          <button onClick={onClose} className="btn-secondary text-sm">Cancel</button>
          <button onClick={onConfirm} className={`px-6 py-2.5 bg-gradient-to-r ${typeColors[type]} text-white font-semibold rounded-xl transition-all duration-300 active:scale-[0.98] text-sm`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
