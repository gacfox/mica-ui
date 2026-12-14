import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CloseIcon, ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from '../internal/icons';
import { MicaPortal } from '../theme/MicaProvider';
import { cx } from '../internal/utils';

export type ToastType = 'info' | 'success' | 'warning' | 'danger';
export type ToastPlacement = 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft';
export interface ToastOptions {
  content: ReactNode;
  type?: ToastType;
  duration?: number;
  showIcon?: boolean;
}

export interface ToastApi {
  open: (options: ToastOptions) => number;
  close: (id: number) => void;
  info: (content: ReactNode, duration?: number) => number;
  success: (content: ReactNode, duration?: number) => number;
  warning: (content: ReactNode, duration?: number) => number;
  danger: (content: ReactNode, duration?: number) => number;
}

const ToastContext = createContext<ToastApi | null>(null);
interface ToastItem extends ToastOptions {
  id: number;
}

function ToastView({ toast, onClose }: { toast: ToastItem; onClose: () => void }) {
  const StatusIcon =
    toast.type === 'success'
      ? SuccessIcon
      : toast.type === 'warning'
        ? WarningIcon
        : toast.type === 'danger'
          ? ErrorIcon
          : InfoIcon;
  useEffect(() => {
    if (toast.duration === 0) return;
    const timer = window.setTimeout(onClose, toast.duration ?? 3000);
    return () => window.clearTimeout(timer);
  }, [toast.duration, onClose]);
  return (
    <div
      className={cx('mica-toast', `mica-toast--${toast.type ?? 'info'}`)}
      role={toast.type === 'danger' ? 'alert' : 'status'}
    >
      {toast.showIcon !== false && <StatusIcon className="mica-toast__icon" />}
      <span className="mica-toast__content">{toast.content}</span>
      <button
        type="button"
        className="mica-icon-button"
        aria-label="Close notification"
        onClick={onClose}
      >
        <CloseIcon size={12} />
      </button>
    </div>
  );
}

export interface ToastProviderProps {
  children: ReactNode;
  placement?: ToastPlacement;
}

export function ToastProvider({ children, placement = 'topRight' }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const close = useCallback(
    (id: number) => setToasts((items) => items.filter((item) => item.id !== id)),
    [],
  );
  const open = useCallback((options: ToastOptions) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((items) => [...items, { ...options, id }]);
    return id;
  }, []);
  const api = useMemo<ToastApi>(
    () => ({
      open,
      close,
      info: (content, duration) => open({ content, type: 'info', duration }),
      success: (content, duration) => open({ content, type: 'success', duration }),
      warning: (content, duration) => open({ content, type: 'warning', duration }),
      danger: (content, duration) => open({ content, type: 'danger', duration }),
    }),
    [open, close],
  );
  return (
    <ToastContext.Provider value={api}>
      {children}
      <MicaPortal>
        <div
          className={cx('mica-toast-region', `mica-toast-region--${placement}`)}
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <ToastView key={toast.id} toast={toast} onClose={() => close(toast.id)} />
          ))}
        </div>
      </MicaPortal>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside ToastProvider');
  return value;
}
