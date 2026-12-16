import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, timeAgo } from '../lib/api.js';
import { Avatar, Badge, Logo } from './ui.jsx';

function useOutside(ref, onOut) {
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && onOut();
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [ref, onOut]);
}

function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ notifications: [], unread: 0 });
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useOutside(ref, close);
  const load = useCallback(() => api.get('/notifications').then(setData).catch(() => {}), []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  const toggle = async () => {
    setOpen((o) => !o);
    if (!open && data.unread) { await api.post('/notifications/read-all').catch(() => {}); setData((d) => ({ ...d, unread: 0 })); }
  };
  return (
    <div className="relative" ref={ref}>
      <button className="btn-ghost relative px-2" onClick={toggle} aria-label={`Notifications (${data.unread} unread)`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        {data.unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-mint-400 px-1 text-[10px] font-bold text-forest-900">{data.unread}</span>}
      </button>
      {open && (
        <div className="card absolute right-0 z-40 mt-2 w-80 overflow-hidden shadow-xl">
          <div className="border-b border-line px-4 py-2 text-sm font-bold">Notifications</div>
          <div className="max-h-96 overflow-y-auto">
            {data.notifications.length === 0 && <p className="p-4 text-sm text-ink-soft">You are all caught up.</p>}
            {data.notifications.map((n) => (
              <div key={n._id} className="border-b border-line px-4 py-3 last:border-0">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className={`h-2 w-2 rounded-full ${n.type === 'warning' ? 'bg-amber-500' : n.type === 'success' ? 'bg-mint-400' : 'bg-sky-400'}`} />
                  {n.title}
                </div>
                <p className="mt-0.5 text-xs text-ink-soft">{n.message}</p>
                <p className="mt-1 text-[11px] text-gray-400">{timeAgo(n.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AppHeader({ children }) {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setMenu(false), []);
  useOutside(ref, close);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        <Logo to="/dashboard" />
        <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
        <Link to="/projects/new" className="btn-primary hidden sm:inline-flex">+ New Project</Link>
        <NotificationCenter />
        <div className="relative" ref={ref}>
          <button className="flex items-center gap-2 rounded-lg p-1 hover:bg-tint" onClick={() => setMenu((m) => !m)} aria-label="Account menu">
            <Avatar user={user} size="h-8 w-8" />
            <span className="hidden text-left md:block">
              <span className="block text-sm font-semibold leading-tight">{user?.name}</span>
              <Badge tone="Should" className="!px-1.5 !py-0 !text-[10px] uppercase">{user?.isDemo ? 'Demo' : user?.plan}</Badge>
            </span>
          </button>
          {menu && (
            <div className="card absolute right-0 z-40 mt-2 w-48 py-1 shadow-xl">
              <Link to="/dashboard" className="block px-4 py-2 text-sm hover:bg-tint" onClick={close}>Dashboard</Link>
              <Link to="/settings" className="block px-4 py-2 text-sm hover:bg-tint" onClick={close}>Profile & Settings</Link>
              <button className="block w-full px-4 py-2 text-left text-sm text-red-700 hover:bg-red-50" onClick={() => { signOut(); nav('/'); }}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
