import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import { ErrorBox, PageLoader, ScopeNotice, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';

const STAGES = ['Planner', 'UI Builder', 'Code Assistant', 'Preview Ready'];
const DEFAULT_THEME = { primary: '#113D2F', accent: '#34D399', canvas: '#F7F9F7', text: '#1C2421', font: 'Inter', radius: 12 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

  useEffect(() => {
    if (project?.app?.theme) setTheme((t) => ({ ...t, ...Object.fromEntries(Object.entries(project.app.theme).filter(([k]) => k in DEFAULT_THEME)) }));
    if (project) setSampleData(project.sampleData !== false);
  }, [project]);

  const generate = async () => {
    setErr(null); setStages(null); setProgress(0);
    try {
      const req = api.post('/generate', { projectId: id, theme, sampleData, excludedRoutes: excluded });
      // Stages are shown as the request runs; each is only marked done once the server confirms it completed.
      const r = await req;
      for (let i = 0; i < STAGES.length; i += 1) { setProgress(i); await sleep(450); }
      setStages(r.stages);
      setProgress(STAGES.length);
    } catch (e) { setErr(e); setProgress(-1); }
  };

  if (error) return <><AppHeader /><div className="mx-auto max-w-3xl p-6"><ErrorBox error={error} /></div></>;
  if (!project) return <><AppHeader /><PageLoader /></>;
  const sitemap = project.blend?.sitemap || [];
  const briefExtras = (project.brief?.pages || []).filter((p) => !sitemap.some((s) => s.route === p.route));
  const running = progress >= 0 && progress < STAGES.length;

  return (
    <div className="min-h-full">
      <AppHeader><ProjectSteps project={project} current="setup" /></AppHeader>
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2">
        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-mint-400">Generation Setup</p>
            <h1 className="text-2xl font-extrabold">Confirm what to build</h1>
          </div>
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
            <button className="btn-ghost mt-2 text-xs" onClick={() => setTheme(DEFAULT_THEME)}>Reset to navvi.ai palette</button>
          </section>
          <section className="card flex items-center justify-between p-5">
            <div><h2 className="font-bold">Sample data</h2><p className="text-sm text-ink-soft">Fill lists, charts and tables with realistic placeholder data.</p></div>
            <button role="switch" aria-checked={sampleData} onClick={() => setSampleData(!sampleData)} className={`relative h-6 w-11 rounded-full transition ${sampleData ? 'bg-forest-900' : 'bg-gray-300'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${sampleData ? 'left-5' : 'left-0.5'}`} />
            </button>
          </section>
          <ScopeNotice />
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="card p-6">
            <h2 className="font-bold">Build progress</h2>
            <ol className="mt-5 space-y-4">
              {STAGES.map((s, i) => {
                const done = progress > i;
                const active = progress === i;
                const detail = stages?.[i]?.details;
                return (
                  <li key={s} className="flex gap-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-mint-400 text-forest-900' : active ? 'bg-forest-900 text-white' : 'bg-tint text-ink-soft'}`}>{done ? '✓' : active ? <Spinner /> : i + 1}</span>
                    <div>
                      <p className="font-semibold">{s}</p>
                      <p className="text-xs text-ink-soft">{['Plan pages, routes and navigation', 'Lay out each page from template blocks', 'Generate React components and data', 'Render the sandboxed live preview'][i]}</p>
                      {done && detail && <ul className="mt-1 list-disc pl-4 text-xs text-ink-soft">{detail.slice(0, 4).map((d) => <li key={d}>{d}</li>)}</ul>}
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6"><ErrorBox error={err} /></div>
            {progress === STAGES.length ? (
              <button className="btn-primary mt-4 w-full py-2.5" onClick={() => nav(`/projects/${id}/builder`)}>Open AI Builder Workspace →</button>
            ) : (
              <button className="btn-primary mt-4 w-full py-2.5" onClick={generate} disabled={running}>{running ? <><Spinner /> Generating…</> : project.app ? 'Regenerate app' : 'Generate app'}</button>
            )}
            {project.app && progress !== STAGES.length && <p className="mt-2 text-center text-xs text-ink-soft">Regenerating keeps a snapshot, so you can undo it in the builder.</p>}
          </div>
        </div>
      </main>
    </div>
  );
}
