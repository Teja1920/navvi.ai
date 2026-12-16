import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import { Badge, ErrorBox, Modal, PageLoader, Spinner } from '../components/ui.jsx';
import { FadeIn, Stagger, StaggerItem, ease } from '../components/motion.jsx';
import { api, downloadZip, timeAgo } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';
import { useToast } from '../context/ToastContext.jsx';
import { nextStepPath } from './Dashboard.jsx';

const JOURNEY = [
  { key: 'Draft', label: 'Idea' },
  { key: 'Brief', label: 'Brief' },
  { key: 'Blended', label: 'Blended' },
  { key: 'Built', label: 'Built' },
  { key: 'Exported', label: 'Exported' },
];
const ROLE_ICON = { Planner: '🧭', 'UI Builder': '🎨', 'Code Assistant': '⌨', Debugger: '🐞', Testing: '✓' };

function nextStep(p) {
  if (!p.brief) return { label: 'Generate the product brief', to: `/projects/${p.id}/brief` };
  if (!p.briefConfirmed) return { label: 'Review and confirm the brief', to: `/projects/${p.id}/brief` };
  if (!p.blend?.templateIds?.length) return { label: 'Pick or blend templates', to: `/projects/${p.id}/templates` };
  if (!p.app) return { label: 'Generate the app', to: `/projects/${p.id}/setup` };
  if (!p.lastTestRun) return { label: 'Run tests in the builder', to: `/projects/${p.id}/builder` };
  return { label: 'Export the code', to: `/projects/${p.id}/export` };
}

/** Project overview: status, journey, version history, tests and activity in one place. */
export default function ProjectOverview() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { project, setProject, error, reload } = useProject(id);
  const [busy, setBusy] = useState('');
  const [renaming, setRenaming] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showAll, setShowAll] = useState(false);

  if (error) return <><AppHeader /><div className="mx-auto max-w-3xl p-6"><ErrorBox error={error} onRetry={reload} /><Link to="/dashboard" className="btn-secondary mt-4">Back to dashboard</Link></div></>;
  if (!project) return <><AppHeader /><PageLoader label="Loading project…" /></>;

  const run = async (key, fn) => {
    setBusy(key);
    try { await fn(); } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  };
  const undo = () => run('undo', async () => {
    const r = await api.post(`/projects/${id}/undo`);
    setProject(r.project);
    toast(`Reverted: ${r.reverted}`);
  });
  const duplicate = () => run('dup', async () => {
    const r = await api.post(`/projects/${id}/duplicate`);
    toast('Project duplicated');
    nav(`/projects/${r.project.id}`);
  });
  const rename = (e) => { e.preventDefault(); run('rename', async () => {
    const r = await api.patch(`/projects/${id}`, { name: renaming });
    setProject(r.project); setRenaming(null); toast('Project renamed');
  }); };
  const remove = () => run('delete', async () => {
    await api.del(`/projects/${id}`);
    toast('Project deleted');
    nav('/dashboard');
  });
  const exportZip = () => run('zip', async () => {
    await downloadZip(id);
    toast('ZIP downloaded');
    reload();
  });

  const stageIdx = JOURNEY.findIndex((j) => j.key === project.status);
  const next = nextStep(project);
  const activity = [...(project.activity || [])].reverse();
  const shownActivity = showAll ? activity : activity.slice(0, 8);
  const t = project.lastTestRun?.summary;
  const pages = project.app?.pages || project.blend?.sitemap || project.brief?.pages || [];

  return (
    <div className="min-h-full">
      <AppHeader><ProjectSteps project={project} current="" /></AppHeader>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <FadeIn className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold">{project.name}</h1>
              <Badge>{project.status}</Badge>
              {project.isDemo && <span className="chip border-mint-300 text-forest-900">demo</span>}
            </div>
            <p className="mt-1 max-w-3xl text-sm text-ink-soft">{project.idea}</p>
            <p className="mt-1 text-xs text-ink-soft">Created {timeAgo(project.createdAt)} · Edited {timeAgo(project.updatedAt)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-secondary" onClick={() => setRenaming(project.name)}>Rename</button>
            <button className="btn-secondary" onClick={duplicate} disabled={Boolean(busy)}>{busy === 'dup' && <Spinner />} Duplicate</button>
            <button className="btn-danger" onClick={() => setDeleting(true)}>Delete</button>
          </div>
        </FadeIn>

        {/* Journey progress */}
        <FadeIn delay={0.05} className="card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold">Journey</h2>
            <Link to={next.to} className="btn-primary group">Next: {next.label} <span className="transition-transform group-hover:translate-x-1">→</span></Link>
          </div>
          <div className="relative mt-6">
            <div className="absolute left-4 right-4 top-4 h-1 rounded-full bg-tint" />
            <motion.div className="absolute left-4 right-4 top-4 h-1 origin-left rounded-full bg-gradient-to-r from-forest-900 to-mint-400"
              initial={{ scaleX: 0 }} animate={{ scaleX: Math.max(0, stageIdx) / (JOURNEY.length - 1) }}
              transition={{ duration: 1, delay: 0.2, ease }} />
            <ol className="relative flex justify-between">
              {JOURNEY.map((j, i) => {
                const done = i <= stageIdx;
                return (
                  <li key={j.key} className="flex flex-col items-center gap-2">
                    <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 + i * 0.12, type: 'spring', stiffness: 400, damping: 20 }}
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-forest-900 text-mint-300' : 'border-2 border-line bg-white text-ink-soft'}`}>
                      {i === stageIdx && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-mint-400" />}
                      <span className="relative">{done ? '✓' : i + 1}</span>
                    </motion.span>
                    <span className={`text-xs font-semibold ${done ? 'text-forest-900' : 'text-ink-soft'}`}>{j.label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </FadeIn>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <Stagger className="grid gap-4 sm:grid-cols-3" stagger={0.08} delay={0.1}>
              <StaggerItem className="card card-hover p-4">
                <p className="text-xs text-ink-soft">Pages</p>
                <p className="mt-1 text-2xl font-extrabold text-forest-900">{pages.length}</p>
                <p className="text-xs text-ink-soft">{project.app ? 'in the generated app' : project.blend ? 'in the blended sitemap' : 'planned in the brief'}</p>
              </StaggerItem>
              <StaggerItem className="card card-hover p-4">
                <p className="text-xs text-ink-soft">Templates</p>
                <p className="mt-1 text-2xl font-extrabold text-forest-900">{project.selectedTemplates?.length || 0}</p>
                <p className="truncate text-xs text-ink-soft">{project.selectedTemplates?.map((s) => s.replace(/-/g, ' ')).join(' + ') || 'none selected yet'}</p>
              </StaggerItem>
              <StaggerItem className="card card-hover p-4">
                <p className="text-xs text-ink-soft">Last test run</p>
                {t ? (
                  <>
                    <p className="mt-1 text-2xl font-extrabold text-forest-900">{t.passed}<span className="text-sm font-semibold text-ink-soft"> passed</span></p>
                    <p className="text-xs"><span className="text-amber-700">{t.warnings} warnings</span> · <span className="text-red-700">{t.failed} failed</span> · <span className="text-ink-soft">{t.notRun} not run</span></p>
                  </>
                ) : <p className="mt-1 text-sm text-ink-soft">Not run yet</p>}
              </StaggerItem>
            </Stagger>

            {pages.length > 0 && (
              <FadeIn delay={0.15} className="card p-5">
                <div className="flex items-center justify-between"><h2 className="font-bold">Pages</h2>{project.app && <Link to={`/projects/${id}/builder`} className="text-xs font-semibold text-forest-700 hover:underline">Open in builder →</Link>}</div>
                <Stagger className="mt-3 grid gap-2 sm:grid-cols-2" stagger={0.03} delay={0.2}>
                  {pages.map((p) => (
                    <StaggerItem key={p.route} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm transition hover:border-mint-400 hover:bg-mint-50/50">
                      <span className="truncate font-medium">{p.name}</span><code className="ml-2 shrink-0 text-xs text-ink-soft">{p.route}</code>
                    </StaggerItem>
                  ))}
                </Stagger>
              </FadeIn>
            )}

            <FadeIn delay={0.2} className="card p-5">
              <h2 className="font-bold">Activity</h2>
              {activity.length === 0 ? <p className="mt-2 text-sm text-ink-soft">No activity yet. Generate a brief to get started.</p> : (
                <ol className="relative mt-4 space-y-3 border-l-2 border-line pl-5">
                  <AnimatePresence initial={true}>
                    {shownActivity.map((a, i) => (
                      <motion.li key={a._id} className="relative" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}>
                        <span className="absolute -left-[31px] top-0 flex h-5 w-5 items-center justify-center rounded-full border border-line bg-white text-[10px]">{ROLE_ICON[a.role]}</span>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold uppercase text-ink-soft">{a.role}</span>
                          <Badge className="!text-[10px]">{a.status}</Badge>
                          <span className="ml-auto text-ink-soft">{timeAgo(a.at)}</span>
                        </div>
                        <p className="text-sm">{a.title}</p>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ol>
              )}
              {activity.length > 8 && <button className="btn-ghost mt-3 text-xs" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show less' : `Show all ${activity.length}`}</button>}
            </FadeIn>
          </div>

          <aside className="space-y-6">
            <FadeIn delay={0.15} className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Version history</h2>
                <button className="btn-secondary px-3 py-1 text-xs" onClick={undo} disabled={!project.canUndo || Boolean(busy)}>{busy === 'undo' ? <Spinner /> : '↶'} Undo last</button>
              </div>
              <p className="mt-1 text-xs text-ink-soft">A snapshot is saved before every edit, fix and regeneration. Undo restores the most recent one.</p>
              {project.snapshots?.length ? (
                <ol className="mt-3 space-y-1.5">
                  <AnimatePresence initial={false} mode="popLayout">
                    {project.snapshots.map((s, i) => (
                      <motion.li key={s.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }}
                        className={`flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs ${i === 0 ? 'bg-mint-50' : 'hover:bg-tint'}`}>
                        <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${i === 0 ? 'bg-mint-400' : 'bg-line'}`} />
                        <span className="min-w-0 flex-1 break-words">{s.label}</span>
                        <span className="shrink-0 text-ink-soft">{timeAgo(s.at)}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ol>
              ) : <p className="mt-3 rounded-lg bg-tint p-3 text-xs text-ink-soft">No snapshots yet.</p>}
            </FadeIn>

            <FadeIn delay={0.2} className="card p-5">
              <h2 className="font-bold">Export</h2>
              <p className="mt-1 text-xs text-ink-soft">Download a runnable Vite + React + Tailwind project.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn-primary" onClick={exportZip} disabled={!project.app || Boolean(busy)}>{busy === 'zip' ? <Spinner /> : '⬇'} Download ZIP</button>
                <Link to={`/projects/${id}/export`} className={`btn-secondary ${project.app ? '' : 'pointer-events-none opacity-50'}`}>Review files</Link>
              </div>
              {!project.app && <p className="mt-2 text-xs text-ink-soft">Generate the app first.</p>}
            </FadeIn>

            {project.app?.theme && (
              <FadeIn delay={0.25} className="card p-5">
                <h2 className="font-bold">Theme</h2>
                <div className="mt-3 flex gap-2">
                  {['primary', 'accent', 'canvas', 'text'].map((k) => (
                    <motion.span key={k} whileHover={{ y: -4 }} title={`${k}: ${project.app.theme[k]}`} className="h-10 flex-1 rounded-lg border border-line" style={{ background: project.app.theme[k] }} />
                  ))}
                </div>
                <p className="mt-2 text-xs text-ink-soft">Font {project.app.theme.font} · Radius {project.app.theme.radius}px</p>
              </FadeIn>
            )}

            <Link to={nextStepPath(project)} className="btn-ghost w-full">Continue where I left off →</Link>
          </aside>
        </div>
      </main>

      <Modal open={renaming !== null} onClose={() => setRenaming(null)} title="Rename project">
        <form onSubmit={rename} className="space-y-3">
          <input className="input" autoFocus value={renaming || ''} onChange={(e) => setRenaming(e.target.value)} maxLength={80} />
          <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setRenaming(null)}>Cancel</button><button className="btn-primary" disabled={!renaming?.trim() || busy === 'rename'}>{busy === 'rename' && <Spinner />} Save</button></div>
        </form>
      </Modal>
      <Modal open={deleting} onClose={() => setDeleting(false)} title="Delete project?"
        footer={<><button className="btn-secondary" onClick={() => setDeleting(false)}>Cancel</button><button className="btn-danger" onClick={remove} disabled={busy === 'delete'}>{busy === 'delete' && <Spinner />} Delete permanently</button></>}>
        <p className="text-sm">"{project.name}" and all of its versions will be deleted. This cannot be undone.</p>
      </Modal>
    </div>
  );
}
