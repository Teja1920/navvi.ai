import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorBox, PageLoader, ScopeNotice, Spinner } from '../components/ui.jsx';
import { Stagger, StaggerItem, ease } from '../components/motion.jsx';
import { api } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';

const STAGES = ['Planner', 'UI Builder', 'Code Assistant', 'Preview Ready'];
const DEFAULT_THEME = { primary: '#113D2F', accent: '#34D399', canvas: '#F7F9F7', text: '#1C2421', font: 'Inter', radius: 12 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BURST = Array.from({ length: 14 }, (_, i) => ({ angle: (i / 14) * Math.PI * 2, dist: 60 + (i % 3) * 22, color: ['#34D399', '#6EE7B7', '#113D2F', '#FBBF24'][i % 4] }));

/** Small celebratory particle burst when generation completes. */
function Burst() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
      {BURST.map((b, i) => (
        <motion.span key={i} className="absolute h-2 w-2 rounded-full" style={{ background: b.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: Math.cos(b.angle) * b.dist, y: Math.sin(b.angle) * b.dist, opacity: 0, scale: 0.4 }}
          transition={{ duration: 0.9, ease: 'easeOut' }} />
      ))}
    </div>
  );
}

export default function Setup() {
  const { id } = useParams();
  const nav = useNavigate();
  const { project, error } = useProject(id);
  const [excluded, setExcluded] = useState([]);
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [sampleData, setSampleData] = useState(true);
  const [progress, setProgress] = useState(-1);
  const [stages, setStages] = useState(null);
  const [err, setErr] = useState(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (project?.app?.theme) setTheme((t) => ({ ...t, ...Object.fromEntries(Object.entries(project.app.theme).filter(([k]) => k in DEFAULT_THEME)) }));
    if (project) setSampleData(project.sampleData !== false);
  }, [project]);

  const generate = async () => {
    setErr(null); setStages(null); setProgress(0); setWaiting(true);
    try {
      const req = api.post('/generate', { projectId: id, theme, sampleData, excludedRoutes: excluded });
      // Stages are shown as the request runs; each is only marked done once the server confirms it completed.
      const r = await req;
      setWaiting(false);
      for (let i = 0; i < STAGES.length; i += 1) { setProgress(i); await sleep(450); }
      setStages(r.stages);
      setProgress(STAGES.length);
    } catch (e) { setErr(e); setProgress(-1); setWaiting(false); }
  };

  if (error) return <><AppHeader /><div className="mx-auto max-w-3xl p-6"><ErrorBox error={error} /></div></>;
  if (!project) return <><AppHeader /><PageLoader /></>;
  const sitemap = project.blend?.sitemap || [];
  const briefExtras = (project.brief?.pages || []).filter((p) => !sitemap.some((s) => s.route === p.route));
  const running = progress >= 0 && progress < STAGES.length;
  const finished = progress === STAGES.length;
  const pct = progress < 0 ? 0 : Math.round((Math.min(progress, STAGES.length) / STAGES.length) * 100);

  return (
    <div className="min-h-full">
      <AppHeader><ProjectSteps project={project} current="setup" /></AppHeader>
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2">
        <Stagger className="space-y-5" stagger={0.08}>
          <StaggerItem>
            <p className="text-sm font-semibold text-mint-400">Generation Setup</p>
            <h1 className="text-2xl font-extrabold">Confirm what to build</h1>
          </StaggerItem>
          <StaggerItem>
          <section className="card p-5">
            <h2 className="font-bold">Pages ({sitemap.length - excluded.length + briefExtras.filter((p) => !excluded.includes(p.route)).length})</h2>
            <ul className="mt-3 space-y-1">
              {sitemap.map((p) => (
                <li key={p.route}><label className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-tint">
                  <input type="checkbox" className="accent-forest-900" checked={!excluded.includes(p.route)} onChange={() => setExcluded((x) => (x.includes(p.route) ? x.filter((r) => r !== p.route) : [...x, p.route]))} />
                  <span className="flex-1">{p.name}</span><code className="text-xs text-ink-soft">{p.route}</code><span className="text-[11px] text-ink-soft">{p.from}</span>
                </label></li>
              ))}
              {briefExtras.map((p) => (
                <li key={p.route}><label className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-tint">
                  <input type="checkbox" className="accent-forest-900" checked={!excluded.includes(p.route)} onChange={() => setExcluded((x) => (x.includes(p.route) ? x.filter((r) => r !== p.route) : [...x, p.route]))} />
                  <span className="flex-1">{p.name}</span><code className="text-xs text-ink-soft">{p.route}</code><span className="text-[11px] text-amber-700">starter page from brief</span>
                </label></li>
              ))}
            </ul>
          </section>
          </StaggerItem>
          <StaggerItem>
          <section className="card p-5">
            <h2 className="font-bold">Brand theme</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[['primary', 'Primary'], ['accent', 'Accent'], ['canvas', 'Background'], ['text', 'Text']].map(([k, label]) => (
                <label key={k} className="flex items-center gap-2 text-sm">
                  <input type="color" value={theme[k]} onChange={(e) => setTheme({ ...theme, [k]: e.target.value.toUpperCase() })} className="h-9 w-9 cursor-pointer rounded border border-line" />
                  <span><span className="block font-semibold">{label}</span><code className="text-xs text-ink-soft">{theme[k]}</code></span>
                </label>
              ))}
              <label className="text-sm"><span className="label">Font</span>
                <select className="input" value={theme.font} onChange={(e) => setTheme({ ...theme, font: e.target.value })}>{['Inter', 'Poppins', 'Roboto', 'system-ui'].map((f) => <option key={f}>{f}</option>)}</select>
              </label>
              <label className="text-sm"><span className="label">Corner radius: {theme.radius}px</span>
                <input type="range" min="0" max="24" value={theme.radius} onChange={(e) => setTheme({ ...theme, radius: Number(e.target.value) })} className="w-full accent-forest-900" />
              </label>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-line p-3" style={{ background: theme.canvas, fontFamily: theme.font }}>
              <motion.span layout className="px-3 py-1.5 text-xs font-semibold text-white" style={{ background: theme.primary, borderRadius: theme.radius }}>Primary button</motion.span>
              <motion.span layout className="px-3 py-1.5 text-xs font-semibold" style={{ background: theme.accent, color: theme.text, borderRadius: theme.radius }}>Accent</motion.span>
              <span className="text-xs" style={{ color: theme.text }}>Live theme preview</span>
            </div>
            <button className="btn-ghost mt-2 text-xs" onClick={() => setTheme(DEFAULT_THEME)}>Reset to navvi.ai palette</button>
          </section>
          </StaggerItem>
          <StaggerItem>
          <section className="card flex items-center justify-between p-5">
            <div><h2 className="font-bold">Sample data</h2><p className="text-sm text-ink-soft">Fill lists, charts and tables with realistic placeholder data.</p></div>
            <button role="switch" aria-checked={sampleData} onClick={() => setSampleData(!sampleData)} className={`relative h-6 w-11 rounded-full transition ${sampleData ? 'bg-forest-900' : 'bg-gray-300'}`}>
              <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${sampleData ? 'left-5' : 'left-0.5'}`} />
            </button>
          </section>
          </StaggerItem>
          <StaggerItem><ScopeNotice /></StaggerItem>
        </Stagger>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <motion.div className="card relative overflow-hidden p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15, ease }}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Build progress</h2>
              <span className="text-xs font-semibold text-ink-soft">{waiting ? 'Working…' : `${pct}%`}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-tint" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              {waiting
                ? <motion.div className="h-full w-1/3 rounded-full bg-gradient-to-r from-mint-300 via-mint-400 to-emerald-500" animate={{ x: ['-100%', '300%'] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }} />
                : <motion.div className="h-full rounded-full bg-gradient-to-r from-mint-400 to-emerald-500" animate={{ width: `${pct}%` }} transition={{ duration: 0.45, ease }} />}
            </div>
            <ol className="mt-5 space-y-4">
              {STAGES.map((s, i) => {
                const done = progress > i;
                const active = progress === i;
                const detail = stages?.[i]?.details;
                return (
                  <li key={s} className="flex gap-3">
                    <span className="relative h-8 w-8 shrink-0">
                      {active && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-mint-400" />}
                      <motion.span animate={{ scale: done ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.35 }}
                        className={`relative flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors duration-300 ${done ? 'bg-mint-400 text-forest-900' : active ? 'bg-forest-900 text-white' : 'bg-tint text-ink-soft'}`}>
                        {done ? <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>✓</motion.span> : active ? <Spinner /> : i + 1}
                      </motion.span>
                    </span>
                    <div className="min-w-0">
                      <p className={`font-semibold transition-colors ${active ? 'text-forest-900' : ''}`}>{s}</p>
                      <p className="text-xs text-ink-soft">{['Plan pages, routes and navigation', 'Lay out each page from template blocks', 'Generate React components and data', 'Render the sandboxed live preview'][i]}</p>
                      <AnimatePresence>
                        {done && detail && (
                          <motion.ul initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-1 list-disc overflow-hidden pl-4 text-xs text-ink-soft">
                            {detail.slice(0, 4).map((d) => <li key={d}>{d}</li>)}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6"><ErrorBox error={err} /></div>
            {finished && <Burst />}
            {finished ? (
              <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="btn-primary mt-4 w-full py-2.5" onClick={() => nav(`/projects/${id}/builder`)}>Open AI Builder Workspace →</motion.button>
            ) : (
              <button className="btn-primary mt-4 w-full py-2.5" onClick={generate} disabled={running}>{running ? <><Spinner /> Generating…</> : project.app ? 'Regenerate app' : 'Generate app'}</button>
            )}
            {project.app && progress !== STAGES.length && <p className="mt-2 text-center text-xs text-ink-soft">Regenerating keeps a snapshot, so you can undo it in the builder.</p>}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
