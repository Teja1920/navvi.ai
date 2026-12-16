import { Link } from 'react-router-dom';

const STEPS = [
  { key: 'brief', label: 'Brief', path: 'brief' },
  { key: 'templates', label: 'Templates', path: 'templates' },
  { key: 'blend', label: 'Blend', path: 'blend' },
  { key: 'setup', label: 'Generate', path: 'setup' },
  { key: 'builder', label: 'Build & Edit', path: 'builder' },
  { key: 'export', label: 'Export', path: 'export' },
];

function unlocked(project, key) {
  switch (key) {
    case 'brief': return true;
    case 'templates': return project.briefConfirmed;
    case 'blend': return project.briefConfirmed;
    case 'setup': return Boolean(project.blend?.templateIds?.length);
    case 'builder': case 'export': return Boolean(project.app);
    default: return false;
  }
}

/** Journey stepper shown on every project screen. */
export default function ProjectSteps({ project, current }) {
  if (!project) return null;
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <nav aria-label="Project progress" className="flex min-w-0 items-center gap-1 overflow-x-auto">
      <Link to={`/projects/${project.id}`} title="Project overview" className="mr-2 hidden max-w-40 truncate text-sm font-semibold text-ink hover:text-forest-700 hover:underline lg:inline">{project.name}</Link>
      {STEPS.map((s, i) => {
        const ok = unlocked(project, s.key);
        const cls = `whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold transition-colors ${s.key === current ? 'bg-forest-900 text-white' : i < idx ? 'text-forest-900' : 'text-ink-soft'} ${ok ? 'hover:bg-tint' : 'cursor-not-allowed opacity-40'}`;
        return (
          <span key={s.key} className="flex items-center gap-1">
            {ok ? <Link to={`/projects/${project.id}/${s.path}`} className={cls}>{i + 1}. {s.label}</Link> : <span className={cls}>{i + 1}. {s.label}</span>}
            {i < STEPS.length - 1 && <span className="text-gray-300">›</span>}
          </span>
        );
      })}
    </nav>
  );
}
