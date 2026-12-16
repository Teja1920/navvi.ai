import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import { ComingSoon, ErrorBox, PageLoader, Spinner } from '../components/ui.jsx';
import { api, downloadZip } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';
import { useToast } from '../context/ToastContext.jsx';

const LEVEL = { error: 'border-red-200 bg-red-50 text-red-800', warning: 'border-amber-200 bg-amber-50 text-amber-900', info: 'border-line bg-tint text-ink-soft' };

function buildTree(files) {
  const root = {};
  for (const f of files) {
    const parts = f.path.split('/');
    let node = root;
    parts.forEach((p, i) => { node[p] = node[p] || (i === parts.length - 1 ? f : {}); node = node[p]; });
  }
  return root;
}

function Tree({ node, depth = 0, active, onOpen }) {
  return Object.entries(node).sort(([a, x], [b, y]) => (Boolean(x.path) - Boolean(y.path)) || a.localeCompare(b)).map(([name, child]) => (child.path ? (
    <button key={child.path} onClick={() => onOpen(child)} style={{ paddingLeft: depth * 12 + 8 }}
      className={`block w-full truncate rounded px-2 py-1 text-left font-mono text-xs ${active === child.path ? 'bg-forest-900 text-white' : 'hover:bg-tint'}`}>📄 {name}</button>
  ) : (
    <div key={name}>
      <p style={{ paddingLeft: depth * 12 + 8 }} className="py-1 font-mono text-xs font-semibold text-ink-soft">📁 {name}</p>
      <Tree node={child} depth={depth + 1} active={active} onOpen={onOpen} />
    </div>
  )));
}

export default function Export() {
  const { id } = useParams();
  const toast = useToast();
  const { project, reload } = useProject(id);
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/export/${id}/files`).then((d) => { setData(d); setFile(d.files.find((f) => f.path === 'README.md')); }).catch(setErr);
  }, [id]);
  const tree = useMemo(() => (data ? buildTree(data.files) : {}), [data]);

  const download = async () => {
    setBusy(true);
    try { await downloadZip(id); toast('Export complete'); reload(); } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  if (!project) return <><AppHeader /><PageLoader /></>;

  return (
    <div className="min-h-full">
      <AppHeader><ProjectSteps project={project} current="export" /></AppHeader>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <p className="text-sm font-semibold text-mint-400">Export & Share</p>
        <h1 className="text-2xl font-extrabold">Take {project.app?.name || project.name} with you</h1>
        <ErrorBox error={err} />
        {!data && !err && <PageLoader label="Preparing files…" />}
        {data && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[340px_1fr]">
            <div className="space-y-4">
              <div className="card p-5">
                <h2 className="font-bold">Pre-export readiness</h2>
                <ul className="mt-3 space-y-2">{data.readiness.map((r) => <li key={r.message} className={`rounded-md border px-3 py-2 text-xs ${LEVEL[r.level]}`}>{r.message}</li>)}</ul>
                {data.readiness.some((r) => r.level !== 'info') && <Link to={`/projects/${id}/builder`} className="btn-ghost mt-2 w-full text-xs">Go back and run tests / fix issues</Link>}
              </div>
              <div className="card border-mint-300 bg-mint-50 p-5">
                <h2 className="font-bold text-forest-900">Download project ZIP</h2>
                <p className="mt-1 text-xs text-ink-soft">{data.files.length} files · Vite + React + Tailwind CSS · README included</p>
                <button className="btn-primary mt-4 w-full py-2.5" onClick={download} disabled={busy}>{busy ? <Spinner /> : '⬇'} Download ZIP</button>
                <pre className="mt-3 rounded-md bg-forest-900 p-3 text-[11px] text-mint-300">npm install{'\n'}npm run dev</pre>
              </div>
              <div className="card p-5">
                <h2 className="font-bold">More ways to ship</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {['GitHub sync', 'VS Code workflow', 'One-click deployment', 'Publish to Showcase'].map((x) => <li key={x} className="flex items-center justify-between text-ink-soft">{x}<ComingSoon /></li>)}
                </ul>
              </div>
            </div>
            <div className="card grid min-h-[60vh] overflow-hidden md:grid-cols-[220px_1fr]">
              <div className="overflow-y-auto border-r border-line p-2"><Tree node={tree} active={file?.path} onOpen={setFile} /></div>
              <div className="flex min-w-0 flex-col">
                <div className="flex items-center justify-between border-b border-line px-4 py-2">
                  <code className="text-xs font-semibold">{file?.path}</code>
                  <button className="btn-ghost px-2 py-1 text-xs" onClick={() => { navigator.clipboard?.writeText(file?.content || ''); toast('Copied'); }}>Copy</button>
                </div>
                <pre className="flex-1 overflow-auto bg-[#0F1F1A] p-4 text-xs leading-relaxed text-[#D1FAE5]"><code>{file?.content}</code></pre>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
