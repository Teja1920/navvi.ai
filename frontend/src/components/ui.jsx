import { useEffect, useId } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ease } from './motion.jsx';

export function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="flex items-center gap-2" aria-label="navvi.ai home">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-900">
        <svg viewBox="0 0 32 32" className="h-6 w-6"><path d="M9 22V10l14 12V10" stroke="#6EE7B7" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-forest-900'}`}>navvi<span className="text-mint-400">.ai</span></span>
    </Link>
  );
}

export function Spinner({ className = 'h-4 w-4' }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} role="status" aria-label="Loading" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 text-ink-soft" role="status">
      <span className="relative flex h-12 w-12 items-center justify-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-xl bg-mint-400/40" />
        <motion.span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-forest-900"
          animate={{ rotate: [0, 0, 180, 180, 360] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
          <svg viewBox="0 0 32 32" className="h-7 w-7"><path d="M9 22V10l14 12V10" stroke="#6EE7B7" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </motion.span>
      </span>
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** Shimmering placeholder blocks shown while data loads. */
export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3 p-5" aria-hidden="true">
      <div className="flex justify-between"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-14 rounded-full" /></div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
      <div className="flex gap-1 pt-1"><Skeleton className="h-5 w-16 rounded-full" /><Skeleton className="h-5 w-20 rounded-full" /></div>
      <Skeleton className="mt-3 h-3 w-1/2" />
    </div>
  );
}

export function SkeletonGrid({ count = 6, className = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }) {
  return <div className={className} role="status" aria-label="Loading">{Array.from({ length: count }, (_, i) => <SkeletonCard key={i} />)}</div>;
}

const STATUS_COLORS = {
  Draft: 'bg-gray-100 text-gray-700',
  Brief: 'bg-sky-50 text-sky-800',
  Blended: 'bg-violet-50 text-violet-800',
  Built: 'bg-mint-50 text-forest-900',
  Exported: 'bg-forest-900 text-white',
  Passed: 'bg-mint-50 text-forest-900',
  Warning: 'bg-amber-50 text-amber-800',
  Failed: 'bg-red-50 text-red-700',
  'Not Run': 'bg-gray-100 text-gray-600',
  Queued: 'bg-gray-100 text-gray-600',
  Running: 'bg-sky-50 text-sky-800',
  Completed: 'bg-mint-50 text-forest-900',
  'Needs Review': 'bg-amber-50 text-amber-800',
  Must: 'bg-forest-900 text-white',
  Should: 'bg-mint-50 text-forest-900',
  Could: 'bg-gray-100 text-gray-700',
};

export function Badge({ children, tone, className = '' }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[tone || children] || 'bg-tint text-ink-soft'} ${className}`}>{children}</span>;
}

export function ComingSoon({ children = 'Coming soon' }) {
  return <span className="inline-flex items-center rounded-full border border-dashed border-gray-300 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">{children}</span>;
}

export function Modal({ open, onClose, title, children, wide = false, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="modal" className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
          <motion.div role="dialog" aria-modal="true" aria-label={title}
            className={`card flex max-h-[90vh] w-full flex-col shadow-2xl ${wide ? 'max-w-6xl' : 'max-w-lg'}`}
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease }}>
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="font-bold">{title}</h2>
              {onClose && <button className="btn-ghost px-2 py-1 transition-transform hover:rotate-90" onClick={onClose} aria-label="Close">✕</button>}
            </div>
            <div className="overflow-y-auto p-5">{children}</div>
            {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({ icon = '✦', title, text, action }) {
  return (
    <motion.div className="card flex flex-col items-center justify-center gap-3 border-dashed p-10 text-center"
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
      <div className="flex h-12 w-12 animate-float items-center justify-center rounded-full bg-mint-50 text-xl text-forest-900">{icon}</div>
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="max-w-md text-sm text-ink-soft">{text}</p>}
      {action}
    </motion.div>
  );
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null;
  return (
    <motion.div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert"
      initial={{ opacity: 0, x: 0 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 3, 0] }} transition={{ duration: 0.45 }}>
      <p className="font-semibold">{error.message || String(error)}</p>
      {error.details?.length ? <ul className="mt-1 list-disc pl-5">{error.details.map((d) => <li key={d}>{d}</li>)}</ul> : null}
      {onRetry && <button className="mt-2 font-semibold underline" onClick={onRetry}>Try again</button>}
    </motion.div>
  );
}

export function Tabs({ tabs, value, onChange, className = '' }) {
  const layoutId = `tab-pill-${useId()}`;
  return (
    <div className={`flex gap-1 rounded-lg bg-tint p-1 ${className}`} role="tablist">
      {tabs.map((t) => {
        const id = typeof t === 'string' ? t : t.id;
        const label = typeof t === 'string' ? t : t.label;
        return (
          <button key={id} role="tab" aria-selected={value === id} onClick={() => onChange(id)}
            className={`relative flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${value === id ? 'text-forest-900' : 'text-ink-soft hover:text-ink'}`}>
            {value === id && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-md bg-white shadow-sm" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({ user, size = 'h-9 w-9' }) {
  const initials = (user?.name || user?.email || '?').split(/[\s@.]/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');
  return <span className={`flex ${size} items-center justify-center rounded-full text-sm font-bold text-white`} style={{ background: user?.avatarColor || '#144536' }}>{initials}</span>;
}

export function ScopeNotice({ className = '' }) {
  return (
    <p className={`rounded-lg border border-mint-300 bg-mint-50 px-3 py-2 text-xs text-forest-900 ${className}`}>
      <strong>V1 scope:</strong> navvi.ai builds a functional <strong>frontend prototype with sample data</strong>, not a production backend.
    </p>
  );
}

export function Meter({ value, max, label }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-ink-soft"><span>{label}</span><span>{value} / {max}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-tint"><motion.div className={`h-full rounded-full ${pct >= 80 ? 'bg-amber-500' : 'bg-gradient-to-r from-mint-400 to-emerald-500'}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease }} /></div>
    </div>
  );
}
