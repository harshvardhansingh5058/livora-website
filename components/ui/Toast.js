'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faCircleExclamation,
  faCircleInfo,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

const ToastContext = createContext(null);

const VARIANT_STYLES = {
  success: {
    container: 'border-emerald-700/20 bg-white text-navy',
    icon: faCheckCircle,
    iconColor: 'text-emerald-700',
  },
  error: {
    container: 'border-red-700/25 bg-white text-navy',
    icon: faCircleExclamation,
    iconColor: 'text-red-700',
  },
  warning: {
    container: 'border-brown/35 bg-white text-navy',
    icon: faTriangleExclamation,
    iconColor: 'text-brown',
  },
  info: {
    container: 'border-sage bg-white text-navy',
    icon: faCircleInfo,
    iconColor: 'text-navy',
  },
};

export function Toast({ message, type = 'info', onClose }) {
  const variant = VARIANT_STYLES[type] || VARIANT_STYLES.info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast-in flex items-center gap-3 rounded-lg border px-4 py-3 shadow-lg min-w-[260px] max-w-sm ${variant.container}`}
    >
      <FontAwesomeIcon icon={variant.icon} className={`h-4 w-4 shrink-0 ${variant.iconColor}`} />
      <p className="text-sm font-medium leading-snug flex-1">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="text-navy/50 hover:text-navy transition-colors p-1 -mr-1 cursor-pointer"
        >
          <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 3500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 pointer-events-none"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast
              message={t.message}
              type={t.type}
              onClose={() => dismissToast(t.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
