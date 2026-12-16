import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AppHeader from '../components/AppHeader.jsx';
import { Badge, EmptyState, ErrorBox, Meter, Skeleton } from '../components/ui.jsx';
import { FadeIn, Stagger, StaggerItem, ease } from '../components/motion.jsx';
import { api } from '../lib/api.js';

const KINDS = [
  { key: 'briefs', row: 'brief', label: 'Briefs', icon: '📝' },
  { key: 'blends', row: 'blend', label: 'Blends', icon: '⧉' },
  { key: 'generations', row: 'generation', label: 'Generations', icon: '⚙' },
  { key: 'edits', row: 'edit', label: 'Targeted edits', icon: '⌖' },
  { key: 'exports', row: 'export', label: 'Exports', icon: '⬇' },
];

/** Counts up from 0 to the value once mounted. */
function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setN(value); return undefined; }
    let raf; const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / 700);
      setN(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return n;
}

/** Plan usage: AI actions, project slots and per-project breakdown (GET /api/usage). */
export default function Usage() {
  const [usage, setUsage] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    setError(null);
    api.get('/usage').then(setUsage).catch(setError);
  }, []);
  useEffect(() => { load(); }, [load]);

  const maxKind = usage ? Math.max(1, ...KINDS.map((k) => usage.usage[k.key] || 0)) : 1;

  return (
    <div className="min-h-full">
      <AppHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <FadeIn className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2"><h1 className="text-2xl font-extrabold">Usage</h1>{usage && <Badge tone="Should" className="uppercase">{usage.plan}</Badge>}</div>
            <p className="text-sm text-ink-soft">What you have used this month on your plan.</p>
          </div>
          <Link to="/settings" className="btn-secondary">Plans & settings</Link>
        </FadeIn>

        <ErrorBox error={error} onRetry={load} />

        {!usage && !error && (
          <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading">
            {[0, 1].map((i) => <div key={i} className="card space-y-3 p-5"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-2 w-full" /></div>)}
          </div>
        )}

        {usage && (
          <>
            <Stagger className="grid gap-4 md:grid-cols-2" stagger={0.1}>
              <StaggerItem className="card p-5">
                <p className="text-sm text-ink-soft">AI actions this month</p>
                <p className="mt-1 text-3xl font-extrabold text-forest-900"><CountUp value={usage.aiUsed} /><span className="text-base font-semibold text-ink-soft"> / {usage.limits.generations}</span></p>
                <div className="mt-3"><Meter label="Briefs, blends, generations and edits" value={usage.aiUsed} max={usage.limits.generations} /></div>
              </StaggerItem>
              <StaggerItem className="card p-5">
                <p className="text-sm text-ink-soft">Projects</p>
                <p className="mt-1 text-3xl font-extrabold text-forest-900"><CountUp value={usage.projectCount} /><span className="text-base font-semibold text-ink-soft"> / {usage.limits.projects}</span></p>
                <div className="mt-3"><Meter label="Project slots used" value={usage.projectCount} max={usage.limits.projects} /></div>
              </StaggerItem>
            </Stagger>

            <FadeIn delay={0.15} className="card p-5">
              <h2 className="font-bold">By action</h2>
              <ul className="mt-4 space-y-3">
                {KINDS.map((k, i) => {
                  const v = usage.usage[k.key] || 0;
                  return (
                    <li key={k.key} className="grid grid-cols-[140px_1fr_40px] items-center gap-3 text-sm">
                      <span className="flex items-center gap-2"><span aria-hidden="true">{k.icon}</span>{k.label}</span>
                      <div className="h-3 overflow-hidden rounded-full bg-tint">
                        <motion.div className="h-full rounded-full bg-gradient-to-r from-forest-700 to-mint-400" initial={{ width: 0 }} animate={{ width: `${(v / maxKind) * 100}%` }} transition={{ duration: 0.9, delay: 0.25 + i * 0.08, ease }} />
                      </div>
                      <span className="text-right font-semibold">{v}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs text-ink-soft">Exports do not count towards your AI action limit.</p>
            </FadeIn>

            <FadeIn delay={0.25} className="card overflow-hidden">
              <h2 className="border-b border-line px-5 py-3 font-bold">By project</h2>
              {usage.byProject.length === 0 ? (
                <div className="p-5"><EmptyState icon="📊" title="No usage yet" text="Generate a brief or a prototype and its usage will appear here." action={<Link to="/projects/new" className="btn-primary">Start a project</Link>} /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-tint text-xs text-ink-soft"><tr><th className="px-5 py-2">Project</th>{KINDS.map((k) => <th key={k.key} className="px-3 py-2 text-right">{k.label}</th>)}</tr></thead>
                    <tbody>
                      {usage.byProject.map((p, i) => (
                        <motion.tr key={p.id} className="border-t border-line transition-colors hover:bg-tint/60" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.05 }}>
                          <td className="px-5 py-2.5"><Link to={`/projects/${p.id}`} className="font-semibold hover:underline">{p.name}</Link></td>
                          {KINDS.map((k) => <td key={k.key} className="px-3 py-2.5 text-right">{p[k.row] || 0}</td>)}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </FadeIn>
          </>
        )}
      </main>
    </div>
  );
}
