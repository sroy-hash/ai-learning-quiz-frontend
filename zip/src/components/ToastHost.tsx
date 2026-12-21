import { ToastMessage } from '../types';

interface ToastHostProps {
  toasts: ToastMessage[];
}

export function ToastHost({ toasts }: ToastHostProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none max-w-[90vw]"
    >
      {toasts.map((toast) => {
        const palette =
          toast.variant === 'error'
            ? 'border-error/40 bg-error-container text-on-error-container'
            : toast.variant === 'warning'
              ? 'border-warning/40 bg-warning-container text-on-warning-container'
              : toast.variant === 'success'
                ? 'border-success/40 bg-success-container text-on-success-container'
                : 'border-secondary/40 bg-surface-container-lowest text-on-surface';
        return (
          <div
            key={toast.id}
            className={`ml-enter pointer-events-auto rounded-md border px-4 py-2.5 shadow-lg font-body text-body-md ${palette}`}
          >
            {toast.text}
          </div>
        );
      })}
    </div>
  );
}
