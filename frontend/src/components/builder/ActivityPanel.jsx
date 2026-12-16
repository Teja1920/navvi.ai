import { useState } from 'react';
import { Badge } from '../ui.jsx';
import { timeAgo } from '../../lib/api.js';

const ROLES = ['All', 'Planner', 'UI Builder', 'Code Assistant', 'Debugger', 'Testing'];
const ROLE_ICON = { Planner: '🧭', 'UI Builder': '🧱', 'Code Assistant': '⌨', Debugger: '🛠', Testing: '✓' };

function suggestions(project) {
  const s = [];
  const app = project.app;
  const last = project.lastTestRun;
  if (!last) s.push('Run the tests to check navigation, JSX and responsive layout.');
  else if (last.summary.failed || last.summary.warnings) s.push('Fix the issues flagged in the last test run.');
  if (app.usesSampleData) s.push('Replace sample data with your real content before launch.');
  const hero = app.pages[0]?.sections.find((x) => x.type === 'Hero');
  if (hero && hero.style.paddingY > 80) s.push('Try a shorter hero so key content shows above the fold.');
  if (app.pages.length > 7) s.push('Consider merging rarely used pages to keep navigation simple.');
  if (!project.activity.some((a) => a.title?.startsWith('Targeted edit'))) s.push('Select an element and make your first targeted edit.');
  s.push('Export the project and run it locally with npm run dev.');
  return s.slice(0, 4);
}

export default function ActivityPanel({ project }) {
  const [role, setRole] = useState('All');
  const [open, setOpen] = useState({});
  const items = [...project.activity].reverse().filter((a) => role === 'All' || a.role === role);
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-3">
        <select className="input py-1.5 text-xs" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by AI role">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
        <p className="mt-2 text-[11px] text-ink-soft">V1 runs these roles as coordinated tasks in one orchestration engine, not as autonomous background agents.</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="mb-4 rounded-lg border border-mint-300 bg-mint-50 p-3">
          <p className="text-xs font-bold text-forest-900">Suggested next improvements</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-ink-soft">{suggestions(project).map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <ol className="relative space-y-2 border-l border-line pl-4">
          {items.map((a) => (
            <li key={a._id} className="relative">
              <span className="absolute -left-[25px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px]">{ROLE_ICON[a.role]}</span>
              <button className="w-full rounded-md p-2 text-left hover:bg-tint" onClick={() => setOpen((o) => ({ ...o, [a._id]: !o[a._id] }))} aria-expanded={Boolean(open[a._id])}>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase text-ink-soft">{a.role}</span>
                  <Badge className="!text-[10px]">{a.status}</Badge>
                  <span className="ml-auto text-[10px] text-ink-soft">{timeAgo(a.at)}</span>
                </div>
                <p className="mt-0.5 text-sm">{a.title}</p>
                {open[a._id] && a.details?.length > 0 && <ul className="mt-1 list-disc pl-4 text-xs text-ink-soft">{a.details.map((d, i) => <li key={i} className="break-words">{d}</li>)}</ul>}
              </button>
            </li>
          ))}
          {items.length === 0 && <p className="text-xs text-ink-soft">No activity for this role yet.</p>}
        </ol>
      </div>
    </div>
  );
}
