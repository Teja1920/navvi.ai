import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import ProjectSteps from '../components/ProjectSteps.jsx';
import PreviewFrame, { VIEWPORTS } from '../components/PreviewFrame.jsx';
import LeftSidebar from '../components/builder/LeftSidebar.jsx';
import ChatPanel from '../components/builder/ChatPanel.jsx';
import ActivityPanel from '../components/builder/ActivityPanel.jsx';
import TestsPanel from '../components/builder/TestsPanel.jsx';
import { ErrorBox, PageLoader, Spinner, Tabs } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useProject } from '../lib/useProject.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const typing = (el) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(el?.tagName) || el?.isContentEditable;

export default function Builder() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { project, setProject, error } = useProject(id);
  const [route, setRoute] = useState('/');
  const [viewport, setViewport] = useState(user?.preferences?.defaultViewport || 'desktop');
  const [inspect, setInspect] = useState(false);
  const [selected, setSelected] = useState(null);
  const [html, setHtml] = useState('');
  const [panel, setPanel] = useState('chat');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState('');
  const [runtimeErrors, setRuntimeErrors] = useState([]);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [testRun, setTestRun] = useState(null);
  const htmlTimer = useRef(null);

  useEffect(() => {
    if (!project?.app) return;
    if (!project.app.pages.some((p) => p.route === route)) setRoute(project.app.pages[0].route);
    if (!testRun && project.lastTestRun) setTestRun(project.lastTestRun);
  }, [project]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced preview refresh whenever the app or the active page changes (hot update after edits)
  const appVersion = project?.updatedAt;
  useEffect(() => {
    if (!project?.app) return undefined;
    clearTimeout(htmlTimer.current);
    htmlTimer.current = setTimeout(() => {
      api.get(`/projects/${id}/preview?route=${encodeURIComponent(route)}`, { raw: 'text' })
        .then((h) => { setHtml(h); setRuntimeErrors([]); })
        .catch((e) => toast(e.message, 'error'));
    }, 120);
    return () => clearTimeout(htmlTimer.current);
  }, [id, route, appVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  const onPreviewMessage = useCallback((m) => {
    if (m.type === 'ready') setPreviewLoaded(true);
    if (m.type === 'navigate') {
      if (project.app.pages.some((p) => p.route === m.route)) setRoute(m.route);
      else toast(`Broken link: ${m.route} does not exist. Run the tests to fix it.`, 'warning');
    }
    if (m.type === 'element-selected') { setSelected({ id: m.id, label: m.label, part: m.part }); setInspect(false); setPanel('chat'); }
    if (m.type === 'runtime-error') setRuntimeErrors((e) => [...e, { message: m.message }].slice(-20));
  }, [project, toast]);

  const edit = async (instruction) => {
    setMessages((m) => [...m, { role: 'user', text: instruction, target: selected?.label }]);
    setBusy('edit');
    try {
      const r = await api.post('/edit-target', { projectId: id, targetId: selected?.id, part: selected?.part, route, instruction });
      setProject(r.project);
      setSelected((s) => s || { id: r.edit.target.id, label: r.edit.target.label, part: null });
      setMessages((m) => [...m, { role: 'ai', text: r.edit.explanation, edit: r.edit }]);
      if (r.edit.changes.length) toast('Targeted edit saved');
    } catch (e) {
      setMessages((m) => [...m, { role: 'ai', error: true, text: e.message + (e.details ? `: ${e.details.join(', ')}` : '') }]);
    } finally { setBusy(''); }
  };

  const undo = useCallback(async () => {
    if (!project?.canUndo) return toast('Nothing to undo', 'info');
    setBusy('undo');
    try {
      const r = await api.post(`/projects/${id}/undo`);
      setProject(r.project);
      setMessages((m) => [...m, { role: 'ai', text: `Reverted: ${r.reverted}` }]);
      toast('Reverted to previous snapshot');
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  }, [id, project, setProject, toast]);

  const runTests = async () => {
    setBusy('test'); setPanel('tests');
    try {
      const r = await api.post('/test', { projectId: id, previewLoaded, runtimeErrors });
      setTestRun(r.run); setProject(r.project);
      const s = r.run.summary;
      toast(`${s.passed} passed · ${s.warnings} warnings · ${s.failed} failed · ${s.notRun} not run`, s.failed ? 'warning' : 'success');
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  };

  const fix = async (checkId, issueIndex) => {
    setBusy(`fix-${checkId}-${issueIndex}`);
    try {
      const r = await api.post('/test/fix', { projectId: id, checkId, issueIndex });
      setProject(r.project); setTestRun(r.run);
      toast(r.fix);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  };

  const rename = async (name) => {
    try { const r = await api.patch(`/projects/${id}`, { name }); setProject(r.project); toast('Project renamed'); } catch (e) { toast(e.message, 'error'); }
  };

  // Keyboard shortcuts: E = select element, Ctrl/Cmd+Z = undo, Esc = clear selection
  useEffect(() => {
    const onKey = (e) => {
      if (typing(document.activeElement)) return;
      if (e.key.toLowerCase() === 'e' && !e.metaKey && !e.ctrlKey) setInspect((v) => !v);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
      if (e.key === 'Escape') { setInspect(false); setSelected(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo]);

  if (error) return <><AppHeader /><div className="mx-auto max-w-3xl p-6"><ErrorBox error={error} /></div></>;
  if (!project) return <><AppHeader /><PageLoader /></>;
  if (!project.app) return <><AppHeader><ProjectSteps project={project} current="builder" /></AppHeader><div className="mx-auto max-w-xl p-10 text-center"><p>This project has not been generated yet.</p><Link className="btn-primary mt-4" to={`/projects/${id}/setup`}>Go to Generation Setup</Link></div></>;

  const app = project.app;

  return (
    <div className="flex h-full flex-col">
      <AppHeader><ProjectSteps project={project} current="builder" /></AppHeader>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-white px-3 py-2">
        <select className="input w-44 py-1.5" value={route} onChange={(e) => setRoute(e.target.value)} aria-label="Active page">
          {app.pages.map((p) => <option key={p.route} value={p.route}>{p.name} ({p.route})</option>)}
        </select>
        <Tabs className="w-72" value={viewport} onChange={setViewport} tabs={Object.entries(VIEWPORTS).map(([vid, v]) => ({ id: vid, label: `${v.label} ${v.width}` }))} />
        <button onClick={() => setInspect((v) => !v)} className={`btn ${inspect ? 'bg-mint-400 text-forest-900' : 'border border-line bg-white'}`} aria-pressed={inspect} title="Select element (E)">⌖ Select Element</button>
        <button onClick={undo} className="btn-secondary" disabled={!project.canUndo || Boolean(busy)} title="Undo (Ctrl+Z)">{busy === 'undo' ? <Spinner /> : '↶'} Undo</button>
        <span className="ml-auto flex items-center gap-2">
          {runtimeErrors.length > 0 && <span className="rounded-md bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">{runtimeErrors.length} runtime error(s)</span>}
          <button onClick={runTests} className="btn-secondary" disabled={Boolean(busy)}>{busy === 'test' ? <Spinner /> : '✓'} Run tests</button>
          <Link to={`/projects/${id}/export`} className="btn-primary">Export ↗</Link>
        </span>
      </div>

      {/* 3-pane workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[230px_1fr] xl:grid-cols-[240px_1fr_360px]">
        <div className="hidden min-h-0 md:block">
          <LeftSidebar project={project} app={app} route={route} setRoute={setRoute} selected={selected}
            onSelect={(s) => { setSelected(s); setPanel('chat'); }} onRename={rename} onExport={() => window.location.assign(`/projects/${id}/export`)} />
        </div>
        <div className="min-h-[60vh] min-w-0">
          <PreviewFrame html={html} viewport={viewport} inspect={inspect} selectedId={selected?.id} onMessage={onPreviewMessage} title={`${app.name} live preview`} />
        </div>
        <aside className="flex min-h-[50vh] flex-col border-l border-line bg-white md:col-span-2 xl:col-span-1">
          <Tabs className="m-2" value={panel} onChange={setPanel} tabs={[{ id: 'chat', label: 'AI Chat' }, { id: 'activity', label: 'Activity Log' }, { id: 'tests', label: `Tests${testRun ? ` (${testRun.summary.failed + testRun.summary.warnings})` : ''}` }]} />
          <div className="min-h-0 flex-1">
            {panel === 'chat' && <ChatPanel project={project} selected={selected} onClearSelection={() => setSelected(null)} onEdit={edit} onUndo={undo} messages={messages} busy={busy === 'edit'} inspect={inspect} onToggleInspect={() => setInspect((v) => !v)} />}
            {panel === 'activity' && <ActivityPanel project={project} />}
            {panel === 'tests' && <TestsPanel run={testRun} onRun={runTests} onFix={fix} busy={busy} previewLoaded={previewLoaded} />}
          </div>
        </aside>
      </div>
    </div>
  );
}
