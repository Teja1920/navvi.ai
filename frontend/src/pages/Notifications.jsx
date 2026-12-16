import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AppHeader from '../components/AppHeader.jsx';
import { EmptyState, ErrorBox, Skeleton, Spinner } from '../components/ui.jsx';
import { FadeIn, ease } from '../components/motion.jsx';
import { api, timeAgo } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const FILTERS = ['All', 'Unread', 'success', 'warning', 'info'];
const LABEL = { success: 'Success', warning: 'Warnings', info: 'Info' };
const DOT = { success: 'bg-mint-400', warning: 'bg-amber-500', info: 'bg-sky-400' };
const ICON = { success: '✓', warning: '⚠', info: 'i' };

/** Full notification history (the header bell shows only a dropdown). */
export default function Notifications() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setData(await api.get('/notifications')); setError(null); } catch (e) { setError(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const markAll = async () => {
    setBusy(true);
    try {
      await api.post('/notifications/read-all');
      setData((d) => ({ unread: 0, notifications: d.notifications.map((n) => ({ ...n, read: true })) }));
      toast('All notifications marked as read');
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  const items = (data?.notifications || []).filter((n) =>
    filter === 'All' || (filter === 'Unread' ? !n.read : n.type === filter));

  return (
    <div className="min-h-full">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <FadeIn className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Notifications</h1>
            <p className="text-sm text-ink-soft">Briefs, blends, edits, test results and exports from your projects.</p>
          </div>
          <button className="btn-secondary" onClick={markAll} disabled={busy || !data?.unread}>{busy && <Spinner />} Mark all as read{data?.unread ? ` (${data.unread})` : ''}</button>
        </FadeIn>

        <div className="mt-6 flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={`relative rounded-full px-3 py-1 text-xs font-semibold transition-colors ${filter === f ? 'text-white' : 'text-ink-soft hover:text-ink'}`}>
              {filter === f && <motion.span layoutId="notif-filter" className="absolute inset-0 rounded-full bg-forest-900" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
              <span className="relative">{LABEL[f] || f}</span>
            </button>
          ))}
        </div>

        <div className="mt-4"><ErrorBox error={error} onRetry={load} /></div>

        {!data && !error && (
          <div className="mt-4 space-y-3" role="status" aria-label="Loading">
            {[0, 1, 2, 3].map((i) => <div key={i} className="card flex gap-3 p-4"><Skeleton className="h-8 w-8 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3 w-3/4" /></div></div>)}
          </div>
        )}

        {data && items.length === 0 && (
          <div className="mt-4"><EmptyState icon="🔔" title={filter === 'All' ? 'You are all caught up' : 'Nothing here'} text={filter === 'All' ? 'When navvi.ai finishes a brief, a blend, an edit or a test run, it will show up here.' : 'No notifications match this filter.'} /></div>
        )}

        <ol className="mt-4 space-y-3">
          <AnimatePresence initial={true} mode="popLayout">
            {items.map((n, i) => (
              <motion.li key={n._id} layout
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, delay: Math.min(i, 10) * 0.04, ease, layout: { duration: 0.25 } }}
                className={`card card-hover relative flex gap-3 p-4 ${n.read ? '' : 'border-mint-300 bg-mint-50/40'}`}>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${DOT[n.type] || 'bg-sky-400'}`}>{ICON[n.type] || 'i'}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{n.title}</p>
                    {!n.read && <span className="rounded-full bg-forest-900 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">New</span>}
                    <span className="ml-auto text-xs text-ink-soft" title={new Date(n.createdAt).toLocaleString()}>{timeAgo(n.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-ink-soft">{n.message}</p>
                  {n.project && <Link to={`/projects/${n.project}`} className="mt-2 inline-block text-xs font-semibold text-forest-700 hover:underline">Open project →</Link>}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
        {data?.notifications?.length === 30 && <p className="mt-4 text-center text-xs text-ink-soft">Showing your 30 most recent notifications.</p>}
      </main>
    </div>
  );
}
