import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import TemplateThumb from '../components/TemplateThumb.jsx';
import TemplatePreviewModal from '../components/TemplatePreviewModal.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorBox, SkeletonGrid, Spinner } from '../components/ui.jsx';
import { ease } from '../components/motion.jsx';
import { api } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Templates() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { project, error } = useProject(id);
  const [templates, setTemplates] = useState(null);
  const [err, setErr] = useState(null);
  const [filters, setFilters] = useState({ category: 'All', layout: 'All', component: 'All' });
  const [preview, setPreview] = useState(null);
  const [blendSel, setBlendSel] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.post('/templates/recommend', { projectId: id }).then((r) => setTemplates(r.templates)).catch(setErr);
  }, [id]);
  useEffect(() => { if (project?.selectedTemplates?.length > 1) setBlendSel(project.selectedTemplates); }, [project]);

  const options = useMemo(() => ({
    category: ['All', ...new Set((templates || []).map((t) => t.category))],
    layout: ['All', 'topnav', 'sidebar'],
    component: ['All', ...new Set((templates || []).flatMap((t) => t.components))],
  }), [templates]);

  const visible = (templates || []).filter((t) =>
    (filters.category === 'All' || t.category === filters.category) &&
    (filters.layout === 'All' || t.layout === filters.layout) &&
    (filters.component === 'All' || t.components.includes(filters.component)));

  const toggleBlend = (tid) => setBlendSel((s) => (s.includes(tid) ? s.filter((x) => x !== tid) : [...s, tid].slice(-4)));

  const useTemplate = async (tid) => {
    setBusy(true);
    try {
      await api.post('/blend/apply', { projectId: id, templateIds: [tid] });
      toast('Template selected');
      nav(`/projects/${id}/setup`);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  if (error) return <><AppHeader /><div className="mx-auto max-w-3xl p-6"><ErrorBox error={error} /></div></>;

  return (
    <div className="min-h-full pb-24">
      <AppHeader><ProjectSteps project={project} current="templates" /></AppHeader>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <p className="text-sm font-semibold text-mint-400">Smart Template Discovery</p>
        <h1 className="text-2xl font-extrabold">Templates that fit {project?.brief?.name || 'your brief'}</h1>
        <p className="mt-1 text-sm text-ink-soft">Ranked by how many of your pages and features each template already covers. Preview one, use it directly, or select two or more to blend.</p>

        <div className="card mt-6 flex flex-wrap items-center gap-3 p-3">
          {[['category', 'Category'], ['layout', 'Layout'], ['component', 'Includes component']].map(([k, label]) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <span className="text-ink-soft">{label}</span>
              <select className="input w-auto py-1.5" value={filters[k]} onChange={(e) => setFilters({ ...filters, [k]: e.target.value })}>
                {options[k].map((o) => <option key={o} value={o}>{o === 'topnav' ? 'Top navbar' : o === 'sidebar' ? 'Sidebar' : o}</option>)}
              </select>
            </label>
          ))}
        </div>

        <div className="mt-4"><ErrorBox error={err} /></div>
        {!templates && !err && <div className="mt-6"><p className="mb-3 flex items-center gap-2 text-sm text-ink-soft"><Spinner /> Matching templates to your brief…</p><SkeletonGrid count={4} className="grid gap-5 md:grid-cols-2" /></div>}

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {visible.map((t, i) => {
            const sel = blendSel.includes(t.id);
            return (
              <motion.article key={t.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: Math.min(i, 7) * 0.07, ease, layout: { duration: 0.3 } }}
                className={`card flex flex-col p-5 transition-[border-color,box-shadow,background-color,transform] duration-300 ${sel ? 'border-mint-400 bg-mint-50/40 ring-2 ring-mint-300' : 'hover:-translate-y-1 hover:border-mint-400 hover:shadow-lg'}`}>
                <div className="flex gap-4">
                  <TemplateThumb t={t} className="h-28 w-40 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="font-bold">{t.name}</h2>
                      {i === 0 && filters.category === 'All' && <span className="rounded bg-forest-900 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Best match</span>}
                    </div>
                    <p className="text-xs text-ink-soft">{t.category} · {t.pageCount} pages · {t.layout === 'sidebar' ? 'Sidebar layout' : 'Top navbar layout'}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-tint"><motion.div className="h-full rounded-full bg-gradient-to-r from-mint-400 to-emerald-500" initial={{ width: 0 }} animate={{ width: `${t.match.score}%` }} transition={{ duration: 0.9, delay: 0.2 + Math.min(i, 7) * 0.07, ease }} /></div>
                      <span className="text-sm font-bold text-forest-900">{t.match.score}% fit</span>
                    </div>
                    <p className="mt-2 text-xs text-ink-soft">{t.description}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-lg bg-mint-50 p-3 text-xs">
                  <p className="font-semibold text-forest-900">Why this fits</p>
                  <p className="mt-0.5 text-ink-soft">{t.match.reason}</p>
                  {t.match.matchedPages.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{t.match.matchedPages.map((p) => <span key={p} className="rounded-full bg-white px-2 py-0.5 font-medium text-forest-900">✓ {p}</span>)}</div>}
                </div>
                <div className="mt-3 flex flex-wrap gap-1">{t.features.map((f) => <span key={f} className={`chip ${t.match.matchedFeatures.includes(f) ? 'border-mint-300 text-forest-900' : ''}`}>{f}</span>)}</div>
                <p className="mt-2 text-[11px] text-ink-soft">Components: {t.components.join(', ')}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <button className="btn-secondary" onClick={() => setPreview(t)}>Preview</button>
                  <button className="btn-secondary" onClick={() => toggleBlend(t.id)}>{sel ? '✓ Selected for Blend' : 'Select for Blend Studio'}</button>
                  <button className="btn-primary ml-auto" onClick={() => useTemplate(t.id)} disabled={busy}>Use This Template</button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </main>

      <AnimatePresence>
      {blendSel.length > 0 && (
        <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 shadow-[0_-8px_24px_rgba(17,61,47,0.08)] backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
            <span className="text-sm"><strong>{blendSel.length}</strong> selected for Blend Studio: {blendSel.map((s) => templates?.find((t) => t.id === s)?.name).join(' + ')}</span>
            <button className="btn-ghost ml-auto" onClick={() => setBlendSel([])}>Clear</button>
            {blendSel.length < 2
              ? <span className="text-xs text-ink-soft">Select one more to blend</span>
              : <Link className="btn-primary" to={`/projects/${id}/blend?t=${blendSel.join(',')}`}>Open Blend Studio →</Link>}
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      <TemplatePreviewModal template={preview} onClose={() => setPreview(null)} onUse={useTemplate} busy={busy}
        selectedForBlend={preview && blendSel.includes(preview.id)} onToggleBlend={toggleBlend} />
      {busy && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/60"><Spinner className="h-8 w-8 text-forest-900" /></div>}
    </div>
  );
}
