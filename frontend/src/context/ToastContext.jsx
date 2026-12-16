import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(() => {});

const STYLES = {
  success: 'border-mint-400 bg-white',
  error: 'border-red-300 bg-white',
  warning: 'border-amber-300 bg-white',
  info: 'border-line bg-white',
};
const ICONS = { success: '✓', error: '!', warning: '⚠', info: 'i' };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-80 flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`pointer-events-auto flex items-start gap-3 rounded-xl border-l-4 p-3 text-sm shadow-lg ${STYLES[t.type]}`}>
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-900 text-[11px] font-bold text-white">{ICONS[t.type]}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
