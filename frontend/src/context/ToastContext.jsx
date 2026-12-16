import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ToastContext = createContext(() => {});

const STYLES = {
  success: 'border-mint-400 bg-white',
  error: 'border-red-300 bg-white',
  warning: 'border-amber-300 bg-white',
  info: 'border-line bg-white',
};
const ICON_BG = { success: 'bg-forest-900', error: 'bg-red-600', warning: 'bg-amber-500', info: 'bg-sky-500' };
const BAR = { success: 'bg-mint-400', error: 'bg-red-400', warning: 'bg-amber-400', info: 'bg-sky-400' };
const ICONS = { success: '✓', error: '!', warning: '⚠', info: 'i' };
const DURATION = 4000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }].slice(-4));
    setTimeout(() => dismiss(id), DURATION);
  }, [dismiss]);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-80 flex-col gap-2" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div key={t.id} layout
              initial={{ opacity: 0, x: 80, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={`pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border-l-4 p-3 pr-8 text-sm shadow-lg ${STYLES[t.type]}`}>
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 500, damping: 18 }}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${ICON_BG[t.type]}`}>{ICONS[t.type]}</motion.span>
              <span>{t.message}</span>
              <button className="absolute right-2 top-2 text-xs text-ink-soft hover:text-ink" onClick={() => dismiss(t.id)} aria-label="Dismiss">✕</button>
              <motion.span className={`absolute bottom-0 left-0 h-0.5 ${BAR[t.type]}`} initial={{ width: '100%' }} animate={{ width: 0 }} transition={{ duration: DURATION / 1000, ease: 'linear' }} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
