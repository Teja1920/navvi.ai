import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import OnboardingModal from '../components/OnboardingModal.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { Badge, EmptyState, ErrorBox, Modal, SkeletonGrid, Spinner } from '../components/ui.jsx';
import { FadeIn, ease } from '../components/motion.jsx';
import { api, timeAgo } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const STATUSES = ['All', 'Draft', 'Brief', 'Blended', 'Built', 'Exported'];

export function nextStepPath(p) {
  if (p.status === 'Built' || p.status === 'Exported') return `/projects/${p.id}/builder`;
  if (p.status === 'Blended') return `/projects/${p.id}/setup`;
  return `/projects/${p.id}/brief`;
}

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [renaming, setRenaming] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ ...(q && { q }), ...(status !== 'All' && { status }) });
      const { projects } = await api.get(`/projects?${params}`);
      setProjects(projects); setError(null);
    } catch (e) { setError(e); }
  }, [q, status]);

  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);

  const finishOnboarding = async () => {
    setUser({ ...user, onboardingDone: true });
    try { await api.patch('/auth/me', { onboardingDone: true }); } catch { /* not critical */ }
  };

  const startDemo = async () => {
    setBusy(true);
    try {
      const { project } = await api.post('/projects/demo');
      nav(`/projects/${project.id}/brief`);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  const duplicate = async (p) => {
    try { await api.post(`/projects/${p.id}/duplicate`); toast('Project duplicated'); load(); } catch (e) { toast(e.message, 'error'); }
  };
  const rename = async (e) => {
    e.preventDefault();
    try { await api.patch(`/projects/${renaming.id}`, { name: renaming.name }); setRenaming(null); toast('Project renamed'); load(); } catch (err) { toast(err.message, 'error'); }
  };
  const remove = async () => {
    try { await api.del(`/projects/${deleting.id}`); setDeleting(null); toast('Project deleted'); load(); } catch (err) { toast(err.message, 'error'); }
  };

  const demoProject = projects?.find((p) => p.isDemo);
  const isEmpty = projects && projects.length === 0 && !q && status === 'All';

  return (
    <div className="min-h-full">
      <AppHeader />
      <OnboardingModal open={user && !user.onboardingDone} onDone={finishOnboarding} />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <FadeIn className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold">Welcome back, {user?.name?.split(' ')[0]} <motion.span className="inline-block origin-[70%_70%]" animate={{ rotate: [0, 16, -8, 16, 0] }} transition={{ duration: 1.2, delay: 0.4 }}>👋</motion.span></h1>
            <p className="text-sm text-ink-soft">Pick up where you left off or start something new.</p>
          </div>
          <Link to="/projects/new" className="btn-primary sm:hidden">+ New Project</Link>
        </FadeIn>

        <motion.div className="card relative mt-6 flex flex-wrap items-center gap-4 overflow-hidden border-mint-300 bg-gradient-to-r from-mint-50 via-white to-mint-50 bg-[length:200%_100%] p-5 animate-gradient"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1, ease }}>
          <div className="flex h-12 w-12 animate-float items-center justify-center rounded-xl bg-forest-900 text-xl text-mint-300">🎓</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2"><h2 className="font-bold">CampusConnect Student Event Management</h2><Badge tone="Should">Quick start</Badge></div>
            <p className="text-sm text-ink-soft">Walk the full journey on a ready-made example: brief → blend Event + Dashboard templates → edit → test → export.</p>
          </div>
          {demoProject
            ? <Link to={nextStepPath(demoProject)} className="btn-primary">Continue demo</Link>
            : <button className="btn-primary" onClick={startDemo} disabled={busy}>{busy && <Spinner />} Open demo</button>}
        </motion.div>

        {isEmpty ? (
          <div className="mt-8">
            <EmptyState icon="💡" title="Your workspace is empty" text="Describe an idea in a sentence or two. navvi.ai will turn it into a product brief you can review and edit."
              action={<Link to="/projects/new" className="btn-primary">Create your first project</Link>} />
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <h2 className="mr-auto text-lg font-bold">Recent projects</h2>
              <input className="input w-56" placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
              <select className="input w-36" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="mt-4"><ErrorBox error={error} onRetry={load} /></div>
            {!projects && !error && <div className="mt-4"><SkeletonGrid count={6} /></div>}
            {projects?.length === 0 && <p className="mt-6 text-sm text-ink-soft">No projects match your filters.</p>}
            <motion.div layout className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
              {projects?.map((p, i) => (
                <motion.div key={p.id} layout
                  initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.4, delay: Math.min(i, 9) * 0.05, ease, layout: { duration: 0.3, ease } }}
                  className="card card-hover group flex flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={nextStepPath(p)} className="font-bold hover:text-forest-800">{p.name}</Link>
                    <Badge>{p.status}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{p.idea}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {p.templates?.map((t) => <span key={t} className="chip">{t.replace(/-/g, ' ')}</span>)}
                    {p.isDemo && <span className="chip border-mint-300 text-forest-900">demo</span>}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4 text-xs text-ink-soft">
                    <span>Edited {timeAgo(p.updatedAt)} · {p.pageCount} pages</span>
                    <span className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                      <Link className="btn-ghost px-2 py-1 text-xs" to={`/projects/${p.id}`}>Overview</Link>
                      <button className="btn-ghost px-2 py-1 text-xs" onClick={() => setRenaming({ id: p.id, name: p.name })}>Rename</button>
                      <button className="btn-ghost px-2 py-1 text-xs" onClick={() => duplicate(p)}>Duplicate</button>
                      <button className="btn-ghost px-2 py-1 text-xs text-red-700" onClick={() => setDeleting(p)}>Delete</button>
                    </span>
                  </div>
                </motion.div>
              ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </main>

      <Modal open={Boolean(renaming)} onClose={() => setRenaming(null)} title="Rename project">
        <form onSubmit={rename} className="space-y-3">
          <input className="input" autoFocus value={renaming?.name || ''} onChange={(e) => setRenaming({ ...renaming, name: e.target.value })} />
          <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setRenaming(null)}>Cancel</button><button className="btn-primary">Save</button></div>
        </form>
      </Modal>
      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete project?"
        footer={<><button className="btn-secondary" onClick={() => setDeleting(null)}>Cancel</button><button className="btn-danger" onClick={remove}>Delete permanently</button></>}>
        <p className="text-sm">"{deleting?.name}" and all of its versions will be deleted. This cannot be undone.</p>
      </Modal>
    </div>
  );
}
