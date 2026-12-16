import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import TemplateThumb from '../components/TemplateThumb.jsx';
import { ErrorBox, PageLoader, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Blend() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();
  const { project, setProject } = useProject(id);
  const [catalog, setCatalog] = useState([]);
  const [selected, setSelected] = useState(() => (params.get('t') || '').split(',').filter(Boolean));
  const [proposal, setProposal] = useState(null);
  const [resolutions, setResolutions] = useState(null);
  const [excluded, setExcluded] = useState([]);
  const [sitemap, setSitemap] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState('');

  useEffect(() => { api.get('/templates').then((r) => setCatalog(r.templates)); }, []);
  useEffect(() => {
    if (!selected.length && project?.blend?.templateIds?.length > 1) setSelected(project.blend.templateIds);
    else if (!selected.length && project) setSelected(['event-management', 'saas-dashboard']);
  }, [project]); // eslint-disable-line react-hooks/exhaustive-deps

  // 1) Ask the merge engine for a proposal whenever the source templates change
  useEffect(() => {
    if (selected.length < 2) { setProposal(null); return; }
    setBusy('propose'); setErr(null);
    api.post('/blend/propose', { projectId: id, templateIds: selected })
      .then(({ proposal }) => { setProposal(proposal); setResolutions(proposal.resolutions); setExcluded([]); setSitemap({ sitemap: proposal.sitemap, nav: proposal.nav, shell: proposal.shell }); })
      .catch(setErr)
      .finally(() => setBusy(''));
  }, [id, selected]);

  // 2) Live merged sitemap for the current choices
  const refreshSitemap = useCallback(async (res, exc) => {
    try { setSitemap(await api.post('/blend/preview', { projectId: id, templateIds: selected, resolutions: res, excludedRoutes: exc })); setErr(null); } catch (e) { setErr(e); }
  }, [id, selected]);

  const choose = (kind, key, value) => {
    const next = { ...resolutions, [kind]: { ...resolutions[kind], [key]: value } };
    setResolutions(next); refreshSitemap(next, excluded);
  };
  const togglePage = (route) => {
    const next = excluded.includes(route) ? excluded.filter((r) => r !== route) : [...excluded, route];
    setExcluded(next); refreshSitemap(resolutions, next);
  };
  const reset = () => { setResolutions(proposal.resolutions); setExcluded([]); setSitemap({ sitemap: proposal.sitemap, nav: proposal.nav, shell: proposal.shell }); };

  const apply = async () => {
    setBusy('apply');
    try {
      const r = await api.post('/blend/apply', { projectId: id, templateIds: selected, resolutions, excludedRoutes: excluded });
      setProject(r.project);
      toast('Blend applied');
      nav(`/projects/${id}/setup`);
    } catch (e) { setErr(e); } finally { setBusy(''); }
  };

  const setSlot = (i, value) => setSelected((s) => { const n = [...s]; n[i] = value; return [...new Set(n.filter(Boolean))]; });

  if (!project) return <><AppHeader /><PageLoader /></>;
  const dupRoutes = new Set(proposal?.duplicates.map((d) => d.route));

  return (
    <div className="min-h-full">
      <AppHeader><ProjectSteps project={project} current="blend" /></AppHeader>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <p className="text-sm font-semibold text-mint-400">Blend Studio</p>
        <h1 className="text-2xl font-extrabold">Combine templates into one app</h1>
        <p className="mt-1 text-sm text-ink-soft">Pick two or more templates. navvi.ai compares them, flags duplicates and conflicts, and proposes a merge. Nothing is merged until you apply it.</p>

        {/* Source slots */}
        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto_1fr_auto]">
          {[0, 1].map((i) => (
            <div key={i} className="contents">
              <div className="card p-4">
                <label className="label">Template {String.fromCharCode(65 + i)}</label>
                <select className="input" value={selected[i] || ''} onChange={(e) => setSlot(i, e.target.value)}>
                  <option value="">Choose a template…</option>
                  {catalog.map((t) => <option key={t.id} value={t.id} disabled={selected.includes(t.id) && selected[i] !== t.id}>{t.name}</option>)}
                </select>
                {catalog.find((t) => t.id === selected[i]) && <TemplateThumb t={catalog.find((t) => t.id === selected[i])} className="mt-3 h-24" />}
              </div>
              {i === 0 && <div className="flex items-center justify-center text-3xl font-light text-mint-400">+</div>}
            </div>
          ))}
          <div className="card flex flex-col justify-center gap-2 p-4 text-sm">
            {selected.slice(2).map((tid, k) => <div key={tid} className="flex items-center justify-between"><span>{catalog.find((t) => t.id === tid)?.name}</span><button className="text-red-700" onClick={() => setSelected((s) => s.filter((x) => x !== tid))}>✕</button></div>)}
            {selected.length < 4 && (
              <select className="input" value="" onChange={(e) => e.target.value && setSelected((s) => [...s, e.target.value])}>
                <option value="">+ Add another template</option>
                {catalog.filter((t) => !selected.includes(t.id)).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            )}
          </div>
        </div>

        <div className="mt-4"><ErrorBox error={err} /></div>
        {busy === 'propose' && <PageLoader label="Comparing templates…" />}

        {proposal && resolutions && busy !== 'propose' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              {/* Side-by-side comparison */}
              <section className="card overflow-x-auto p-5">
                <h2 className="font-bold">Side-by-side comparison</h2>
                <div className="mt-4 grid gap-4" style={{ gridTemplateColumns: `repeat(${proposal.sources.length}, minmax(200px, 1fr))` }}>
                  {proposal.sources.map((s) => (
                    <div key={s.id}>
                      <h3 className="text-sm font-bold">{s.name}</h3>
                      <p className="text-xs text-ink-soft">{s.layout === 'sidebar' ? 'Sidebar shell' : 'Navbar shell'}</p>
                      <p className="mt-3 text-xs font-semibold uppercase text-ink-soft">Pages</p>
                      <ul className="mt-1 space-y-1">
                        {s.pages.map((p) => {
                          const kept = !dupRoutes.has(p.route) || resolutions.duplicates[p.route] === s.id;
                          return (
                            <li key={p.route}>
                              <label className={`flex items-center gap-2 rounded-md px-2 py-1 text-sm ${dupRoutes.has(p.route) ? 'bg-amber-50' : 'bg-tint'} ${kept ? '' : 'opacity-50 line-through'}`}>
                                <input type="checkbox" className="accent-forest-900" disabled={!kept} checked={kept && !excluded.includes(p.route)} onChange={() => togglePage(p.route)} />
                                <span className="flex-1">{p.name}</span><code className="text-[11px] text-ink-soft">{p.route}</code>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                      <p className="mt-3 text-xs font-semibold uppercase text-ink-soft">Components</p>
                      <div className="mt-1 flex flex-wrap gap-1">{s.components.map((c) => <span key={c} className="chip">{c}</span>)}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* AI merge proposal */}
              <section className="card border-mint-300 p-5">
                <h2 className="font-bold">AI merge proposal</h2>
                <ul className="mt-3 space-y-1 text-sm">{proposal.retentionRules.map((r) => <li key={r} className="flex gap-2"><span className="text-mint-400">●</span>{r}</li>)}</ul>

                <h3 className="mt-5 text-sm font-bold">Duplicate pages detected ({proposal.duplicates.length})</h3>
                {proposal.duplicates.length === 0 && <p className="text-sm text-ink-soft">None.</p>}
                {proposal.duplicates.map((d) => (
                  <div key={d.route} className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <p className="text-sm"><code className="font-semibold">{d.route}</code> exists in {d.candidates.length} templates. Keep:</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {d.candidates.map((c) => (
                        <label key={c.templateId} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm ${resolutions.duplicates[d.route] === c.templateId ? 'border-forest-900 bg-white font-semibold' : 'border-transparent'}`}>
                          <input type="radio" name={`dup-${d.route}`} className="accent-forest-900" checked={resolutions.duplicates[d.route] === c.templateId} onChange={() => choose('duplicates', d.route, c.templateId)} />
                          {c.templateName} {c.pageName}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <h3 className="mt-5 text-sm font-bold">Component conflicts ({proposal.conflicts.length})</h3>
                {proposal.conflicts.map((c) => (
                  <div key={c.id} className="mt-2 rounded-lg border border-line p-3">
                    <p className="text-sm"><span className="font-semibold">{c.kind}:</span> {c.description}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {c.options.map((o) => (
                        <label key={o.value} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm ${resolutions.conflicts[c.id] === o.value ? 'border-forest-900 bg-mint-50 font-semibold' : 'border-line'}`}>
                          <input type="radio" name={`c-${c.id}`} className="accent-forest-900" checked={resolutions.conflicts[c.id] === o.value} onChange={() => choose('conflicts', c.id, o.value)} />
                          Keep {o.label}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            </div>

            {/* Live sitemap */}
            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <div className="card p-5">
                <h2 className="font-bold">Merged sitemap</h2>
                <p className="text-xs text-ink-soft">Updates live as you choose. All pages stay reachable.</p>
                <ul className="mt-4 space-y-1 border-l-2 border-mint-300 pl-3">
                  {sitemap?.sitemap.map((p) => (
                    <li key={p.route} className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{p.name}</span>
                      <code className="text-[11px] text-ink-soft">{p.route}</code>
                      {!p.inNav && <span className="text-[10px] text-ink-soft">(linked)</span>}
                      <span className="ml-auto text-[10px] text-ink-soft">{p.from}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs font-semibold uppercase text-ink-soft">Navigation</p>
                <div className="mt-1 flex flex-wrap gap-1">{sitemap?.nav.map((n) => <span key={n.route} className="chip">{n.label}</span>)}</div>
                <p className="mt-3 text-xs text-ink-soft">Shell: {sitemap?.shell?.layout === 'sidebar' ? 'Sidebar' : 'Top navbar'}</p>
              </div>
              <button className="btn-primary w-full py-2.5" onClick={apply} disabled={Boolean(busy)}>{busy === 'apply' && <Spinner />} Apply Blend & Continue to Setup →</button>
              <button className="btn-secondary w-full" onClick={reset}>Reset to AI proposal</button>
            </aside>
          </div>
        )}
        {selected.length < 2 && <p className="mt-6 text-sm text-ink-soft">Choose at least two templates to see a merge proposal.</p>}
      </main>
    </div>
  );
}
