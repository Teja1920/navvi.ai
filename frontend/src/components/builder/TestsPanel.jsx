import { Badge, Spinner } from '../ui.jsx';
import { timeAgo } from '../../lib/api.js';

export default function TestsPanel({ run, onRun, onFix, busy, previewLoaded }) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-3">
        <button className="btn-primary w-full" onClick={onRun} disabled={Boolean(busy)}>{busy === 'test' ? <Spinner /> : '▶'} Run all checks</button>
        <p className="mt-2 text-[11px] text-ink-soft">Checks really execute against your app. A check is never shown as Passed unless it ran and succeeded.{!previewLoaded && ' The runtime check needs the preview to load first.'}</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {!run && <p className="rounded-lg bg-tint p-3 text-xs text-ink-soft">No test run yet. Every check is currently <Badge>Not Run</Badge>.</p>}
        {run && (
          <>
            <div className="mb-3 grid grid-cols-4 gap-1 text-center text-xs">
              {[['Passed', run.summary.passed], ['Warning', run.summary.warnings], ['Failed', run.summary.failed], ['Not Run', run.summary.notRun]].map(([k, v]) => (
                <div key={k} className="rounded-md bg-tint p-2"><p className="text-lg font-extrabold">{v}</p><Badge className="!px-1.5 !text-[10px]">{k}</Badge></div>
              ))}
            </div>
            <p className="mb-2 text-[11px] text-ink-soft">Last run {timeAgo(run.at)}</p>
            <ul className="space-y-2">
              {run.checks.map((c) => (
                <li key={c.id} className="rounded-lg border border-line p-3">
                  <div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold">{c.name}</span><Badge>{c.status}</Badge></div>
                  <p className="mt-0.5 text-xs text-ink-soft">{c.description}</p>
                  {c.note && <p className="mt-1 text-[11px] italic text-ink-soft">{c.note}</p>}
                  {c.issues?.map((iss, k) => (
                    <div key={k} className="mt-2 rounded-md bg-tint p-2 text-xs">
                      <p>{iss.message}</p>
                      {iss.fixable
                        ? <button className="btn-secondary mt-1.5 px-2 py-1 text-xs" disabled={Boolean(busy)} onClick={() => onFix(c.id, k)}>{busy === `fix-${c.id}-${k}` ? <Spinner /> : '✦'} Fix Issue with AI</button>
                        : <p className="mt-1 text-[11px] text-ink-soft">Needs a manual change.</p>}
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
