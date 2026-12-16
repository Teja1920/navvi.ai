import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import PublicHeader from '../components/PublicHeader.jsx';
import TemplateThumb from '../components/TemplateThumb.jsx';
import TemplatePreviewModal from '../components/TemplatePreviewModal.jsx';
import { EmptyState, ErrorBox, SkeletonGrid } from '../components/ui.jsx';
import { AnimatedBackdrop, FadeIn, ease } from '../components/motion.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

/** Public template catalogue: browse and preview every template before starting a project. */
export default function TemplateGallery() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [templates, setTemplates] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [preview, setPreview] = useState(null);

  const load = () => {
    setError(null);
    api.get('/templates').then((r) => setTemplates(r.templates)).catch(setError);
  };
  useEffect(load, []);

  const categories = useMemo(() => ['All', ...new Set((templates || []).map((t) => t.category))], [templates]);
  const visible = (templates || []).filter((t) =>
    (category === 'All' || t.category === category) &&
    (!q || `${t.name} ${t.description} ${t.tags?.join(' ')} ${t.features.join(' ')}`.toLowerCase().includes(q.toLowerCase())));

  const start = () => nav(user ? '/projects/new' : '/login', user ? undefined : { state: { from: '/projects/new' } });

  return (
    <div className="min-h-full">
      <PublicHeader />
      <section className="relative overflow-hidden border-b border-line bg-white">
        <AnimatedBackdrop />
        <FadeIn className="relative mx-auto max-w-7xl px-4 py-12">
          <p className="text-sm font-semibold text-mint-400">Template gallery</p>
          <h1 className="text-3xl font-extrabold text-forest-900 md:text-4xl">Proven starting points, ready to blend</h1>
          <p className="mt-2 max-w-2xl text-ink-soft">Every template is a multi-page, responsive prototype. Preview any of them, then start a project: navvi.ai recommends the best fit for your idea and can blend two or more together.</p>
        </FadeIn>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-wrap items-center gap-3">
          <input className="input w-64" placeholder="Search templates…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search templates" />
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Category">
            {categories.map((c) => (
              <button key={c} role="tab" aria-selected={category === c} onClick={() => setCategory(c)}
                className={`relative rounded-full px-3 py-1 text-xs font-semibold transition-colors ${category === c ? 'text-white' : 'text-ink-soft hover:text-ink'}`}>
                {category === c && <motion.span layoutId="gallery-cat" className="absolute inset-0 rounded-full bg-forest-900" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
          {templates && <span className="ml-auto text-xs text-ink-soft">{visible.length} of {templates.length} templates</span>}
        </div>

        <div className="mt-4"><ErrorBox error={error} onRetry={load} /></div>
        {!templates && !error && <div className="mt-6"><SkeletonGrid count={6} /></div>}
        {templates && visible.length === 0 && <div className="mt-6"><EmptyState icon="🔍" title="No templates match" text="Try another search or category." /></div>}

        <motion.div layout className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((t, i) => (
              <motion.article key={t.id} layout
                initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
                transition={{ duration: 0.4, delay: Math.min(i, 9) * 0.05, ease, layout: { duration: 0.3, ease } }}
                className="card card-hover group flex flex-col overflow-hidden">
                <button className="relative block overflow-hidden border-b border-line bg-tint p-3" onClick={() => setPreview(t)} aria-label={`Preview ${t.name}`}>
                  <div className="transition-transform duration-500 group-hover:scale-105"><TemplateThumb t={t} className="h-36" /></div>
                  <span className="absolute inset-0 flex items-center justify-center bg-forest-900/0 text-sm font-semibold text-white opacity-0 transition group-hover:bg-forest-900/40 group-hover:opacity-100">Preview →</span>
                </button>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-bold">{t.name}</h2>
                    <span className="chip">{t.category}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">{t.pageCount} pages · {t.layout === 'sidebar' ? 'Sidebar layout' : 'Top navbar layout'}</p>
                  <p className="mt-2 text-sm text-ink-soft">{t.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">{t.features.slice(0, 5).map((f) => <span key={f} className="chip">{f}</span>)}</div>
                  <div className="mt-auto flex gap-2 pt-4">
                    <button className="btn-secondary flex-1" onClick={() => setPreview(t)}>Preview</button>
                    <button className="btn-primary flex-1" onClick={start}>Start a project</button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </main>

      <TemplatePreviewModal template={preview} onClose={() => setPreview(null)} onUse={start} useLabel="Start a project with navvi.ai" />
    </div>
  );
}
