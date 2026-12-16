import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import { Badge, ErrorBox, PageLoader, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';
import { useToast } from '../context/ToastContext.jsx';

function checklist(b) {
  if (!b) return [];
  return [
    { label: 'Clear project overview', ok: (b.overview || '').length > 20 },
    { label: 'At least one target audience', ok: b.audience.length > 0 },
    { label: 'User roles defined', ok: b.roles.length > 0 },
    { label: 'At least 3 pages', ok: b.pages.length >= 3 },
    { label: 'At least 3 core features', ok: b.features.length >= 3 },
    { label: 'Design direction set', ok: Boolean(b.design?.style) },
  ];
}

function Section({ title, count, children, defaultOpen = true }) {
  return (
    <details open={defaultOpen} className="card group p-0">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3 font-bold">
        <span>{title} {count !== undefined && <span className="ml-1 text-sm font-medium text-ink-soft">({count})</span>}</span>
        <span className="text-ink-soft transition group-open:rotate-180">⌄</span>
      </summary>
      <div className="border-t border-line px-5 py-4">{children}</div>
    </details>
  );
}

const RemoveBtn = ({ onClick, label }) => <button type="button" onClick={onClick} aria-label={label} className="rounded px-1.5 text-ink-soft hover:bg-red-50 hover:text-red-700">✕</button>;

export default function Brief() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { project, setProject, error, loading } = useProject(id);
  const [brief, setBrief] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState(null);
  const [instruction, setInstruction] = useState('');

  useEffect(() => { if (project?.brief) { setBrief(structuredClone(project.brief)); setDirty(false); } }, [project]);

  const update = (fn) => { setBrief((b) => { const n = structuredClone(b); fn(n); return n; }); setDirty(true); };

  const run = async (label, fn) => {
    setBusy(label); setErr(null);
    try { await fn(); } catch (e) { setErr(e); } finally { setBusy(''); }
  };

  const generate = () => run('generate', async () => {
    const r = await api.post('/brief', { projectId: id });
    setProject(r.project);
    toast(r.engine === 'claude' ? 'Brief generated with Claude' : 'Brief generated');
  });
  const refine = (e) => { e.preventDefault(); run('refine', async () => {
    if (dirty) await api.put('/brief', { projectId: id, brief });
    const r = await api.post('/brief/refine', { projectId: id, instruction });
    setProject(r.project);
    setInstruction('');
    toast(r.changes.length ? r.changes.join(' · ') : 'No matching change found. Try "add a Gallery page".', r.changes.length ? 'success' : 'warning');
  }); };
  const save = (confirm) => run(confirm ? 'confirm' : 'save', async () => {
    const r = await api.put('/brief', { projectId: id, brief, confirm });
    setProject(r.project);
    if (confirm) nav(`/projects/${id}/templates`);
    else toast('Brief saved');
  });

  if (loading && !project) return <><AppHeader /><PageLoader /></>;
  if (error) return <><AppHeader /><div className="mx-auto max-w-3xl p-6"><ErrorBox error={error} /></div></>;

  const checks = checklist(brief);
  const ready = checks.every((c) => c.ok);

  return (
    <div className="min-h-full">
      <AppHeader><ProjectSteps project={project} current="brief" /></AppHeader>
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-mint-400">AI Product Brief</p>
            <h1 className="text-2xl font-extrabold">{brief?.name || project.name}</h1>
            <p className="mt-1 text-sm text-ink-soft">“{project.idea}”</p>
          </div>
          <ErrorBox error={err} />
          {!brief ? (
            <div className="card p-8 text-center">
              <p className="text-ink-soft">No brief yet for this idea.</p>
              <button className="btn-primary mt-4" onClick={generate} disabled={Boolean(busy)}>{busy === 'generate' && <Spinner />} Generate product brief</button>
            </div>
          ) : (
            <>
              <Section title="Project overview">
                <textarea className="input min-h-24" value={brief.overview} onChange={(e) => update((b) => { b.overview = e.target.value; })} />
              </Section>
              <Section title="Target audience" count={brief.audience.length}>
                <div className="flex flex-wrap gap-2">
                  {brief.audience.map((a, i) => (
                    <span key={i} className="chip gap-1 bg-mint-50 text-forest-900">
                      <input className="w-32 bg-transparent outline-none" value={a} onChange={(e) => update((b) => { b.audience[i] = e.target.value; })} />
                      <RemoveBtn label={`Remove ${a}`} onClick={() => update((b) => { b.audience.splice(i, 1); })} />
                    </span>
                  ))}
                  <button type="button" className="chip border-dashed hover:border-mint-400" onClick={() => update((b) => { b.audience.push('New audience'); })}>+ Add</button>
                </div>
              </Section>
              <Section title="User roles" count={brief.roles.length}>
                <div className="space-y-2">
                  {brief.roles.map((r, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Badge tone="Should" className="shrink-0">Role</Badge>
                      <input className="input w-40" value={r.name} onChange={(e) => update((b) => { b.roles[i].name = e.target.value; })} />
                      <input className="input flex-1" value={r.description} onChange={(e) => update((b) => { b.roles[i].description = e.target.value; })} />
                      <RemoveBtn label={`Remove role ${r.name}`} onClick={() => update((b) => { b.roles.splice(i, 1); })} />
                    </div>
                  ))}
                  <button type="button" className="btn-ghost text-xs" onClick={() => update((b) => { b.roles.push({ name: 'New role', description: 'What they do' }); })}>+ Add role</button>
                </div>
              </Section>
              <Section title="Required pages" count={brief.pages.length}>
                <div className="space-y-2">
                  {brief.pages.map((p, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input className="input w-40" value={p.name} onChange={(e) => update((b) => { b.pages[i].name = e.target.value; })} />
                      <input className="input w-36 font-mono text-xs" value={p.route} onChange={(e) => update((b) => { b.pages[i].route = e.target.value.startsWith('/') ? e.target.value : `/${e.target.value}`; })} />
                      <input className="input flex-1" value={p.purpose} onChange={(e) => update((b) => { b.pages[i].purpose = e.target.value; })} />
                      <RemoveBtn label={`Remove page ${p.name}`} onClick={() => update((b) => { b.pages.splice(i, 1); })} />
                    </div>
                  ))}
                  <button type="button" className="btn-ghost text-xs" onClick={() => update((b) => { b.pages.push({ name: 'New Page', route: `/page-${b.pages.length + 1}`, purpose: 'Describe this page' }); })}>+ Add page</button>
                </div>
              </Section>
              <Section title="Core features" count={brief.features.length}>
                <div className="space-y-2">
                  {brief.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <select className="input w-28" value={f.priority} onChange={(e) => update((b) => { b.features[i].priority = e.target.value; })}>
                        <option>Must</option><option>Should</option><option>Could</option>
                      </select>
                      <input className="input flex-1" value={f.name} onChange={(e) => update((b) => { b.features[i].name = e.target.value; })} />
                      <RemoveBtn label={`Remove ${f.name}`} onClick={() => update((b) => { b.features.splice(i, 1); })} />
                    </div>
                  ))}
                  <button type="button" className="btn-ghost text-xs" onClick={() => update((b) => { b.features.push({ name: 'New feature', priority: 'Should' }); })}>+ Add feature</button>
                </div>
              </Section>
              <Section title="App structure" defaultOpen={false}>
                <ul className="list-disc space-y-1 pl-5 text-sm">{brief.structure.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </Section>
              <Section title="Design recommendations" defaultOpen={false}>
                <input className="input" value={brief.design.style} onChange={(e) => update((b) => { b.design.style = e.target.value; })} />
                <div className="mt-3 flex gap-2">{brief.design.colors.map((c) => <span key={c} className="flex items-center gap-1 text-xs"><span className="h-6 w-6 rounded border border-line" style={{ background: c }} />{c}</span>)}</div>
                <p className="mt-3 text-sm text-ink-soft">{brief.design.notes}</p>
              </Section>
            </>
          )}
        </div>

        {brief && (
          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            <div className="card p-5">
              <h2 className="font-bold">Brief completeness</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {checks.map((c) => <li key={c.label} className="flex items-center gap-2"><span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${c.ok ? 'bg-mint-400 text-forest-900' : 'bg-gray-100 text-gray-400'}`}>{c.ok ? '✓' : '·'}</span>{c.label}</li>)}
              </ul>
              <button className="btn-primary mt-5 w-full py-2.5" disabled={!ready || Boolean(busy)} onClick={() => save(true)}>{busy === 'confirm' && <Spinner />} Confirm Brief & Discover Templates →</button>
              {dirty && <button className="btn-secondary mt-2 w-full" onClick={() => save(false)} disabled={Boolean(busy)}>{busy === 'save' && <Spinner />} Save changes</button>}
              {project.briefConfirmed && !dirty && <p className="mt-2 text-center text-xs text-forest-900">✓ Confirmed</p>}
            </div>
            <form onSubmit={refine} className="card bg-mint-50 p-5">
              <h2 className="font-bold text-forest-900">Refine brief with AI</h2>
              <p className="mt-1 text-xs text-ink-soft">e.g. “add a Gallery page and add QR code tickets”</p>
              <textarea className="input mt-3" rows={3} value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="What should change?" />
              <button className="btn-primary mt-2 w-full" disabled={instruction.trim().length < 3 || Boolean(busy)}>{busy === 'refine' && <Spinner />} Refine</button>
            </form>
            <button className="btn-ghost w-full text-xs" onClick={generate} disabled={Boolean(busy)}>{busy === 'generate' && <Spinner />} Regenerate brief from scratch</button>
          </aside>
        )}
      </main>
    </div>
  );
}
