import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext({ showToast: () => {} });

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const styleFor = (type) => {
    if (type === 'success')
      return {
        border: 'border-l-emerald-500',
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />,
      };
    if (type === 'error')
      return {
        border: 'border-l-rose-500',
        icon: <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />,
      };
    if (type === 'warn')
      return {
        border: 'border-l-amber-500',
        icon: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />,
      };
    return {
      border: 'border-l-blue-500',
      icon: <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />,
    };
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[250] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => {
          const st = styleFor(t.type);
          return (
            <div
              key={t.id}
              className={`pointer-events-auto glass-panel rounded-2xl border-l-4 ${st.border} px-4 py-3 text-sm text-[var(--text-main)] flex items-start gap-2.5 shadow-xl`}
            >
              {st.icon}
              <div className="flex-1 leading-snug">{t.message}</div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="text-[var(--text-muted)] hover:text-[var(--text-strong)] p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
