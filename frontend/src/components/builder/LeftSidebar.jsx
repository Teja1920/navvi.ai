import { useState } from 'react';
import { ComingSoon, Tabs } from '../ui.jsx';

const TABS = [{ id: 'pages', label: 'Pages' }, { id: 'components', label: 'Components' }, { id: 'assets', label: 'Assets' }, { id: 'integrations', label: 'Integrations' }, { id: 'settings', label: 'Settings' }];

export default function LeftSidebar({ project, app, route, setRoute, selected, onSelect, onRename, onExport }) {
  const [tab, setTab] = useState('pages');
  const [name, setName] = useState(project.name);
  const page = app.pages.find((p) => p.route === route) || app.pages[0];
  const nodes = [app.shell.navbar, ...page.sections, app.shell.footer];

  return (
    <aside className="flex h-full flex-col border-r border-line bg-white">
      <Tabs tabs={TABS} value={tab} onChange={setTab} className="m-2 flex-wrap" />
      <div className="flex-1 overflow-y-auto px-3 pb-4 text-sm">
        {tab === 'pages' && (
          <ul className="space-y-1">
            {app.pages.map((p) => (
              <li key={p.route}>
                <button onClick={() => setRoute(p.route)} className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left ${p.route === page.route ? 'bg-mint-50 font-semibold text-forest-900' : 'hover:bg-tint'}`}>
                  <span>{p.name}</span><code className="text-[11px] text-ink-soft">{p.route}</code>
                </button>
              </li>
            ))}
          </ul>
        )}
        {tab === 'components' && (
          <>
            <p className="mb-2 text-xs text-ink-soft">Component tree for <strong>{page.name}</strong>. Click to select.</p>
            <ul className="space-y-1">
              {nodes.map((n, i) => (
                <li key={n.id}>
                  <button onClick={() => onSelect({ id: n.id, label: n.label, part: null })} className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left ${selected?.id === n.id ? 'bg-forest-900 text-white' : 'hover:bg-tint'}`}>
                    <span className={`text-[10px] ${selected?.id === n.id ? 'text-mint-300' : 'text-ink-soft'}`}>{i === 0 || i === nodes.length - 1 ? '▣' : '▢'}</span>
                    <span className="flex-1 truncate">{n.type}</span>
                    <code className={`truncate text-[10px] ${selected?.id === n.id ? 'text-white/70' : 'text-ink-soft'}`}>{n.id}</code>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === 'assets' && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-ink-soft">Theme tokens</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(app.theme).filter(([, v]) => String(v).startsWith('#')).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2 text-xs"><span className="h-5 w-5 rounded border border-line" style={{ background: v }} /><span>{k}</span></div>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink-soft">Font: {app.theme.font} · Radius: {app.theme.radius}px</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-ink-soft">Data sources</p>
              {Object.entries(app.data || {}).map(([k, rows]) => <div key={k} className="flex justify-between rounded-md bg-tint px-2 py-1.5 text-xs"><span>{k}</span><span>{rows.length} rows{app.usesSampleData ? ' (sample)' : ''}</span></div>)}
            </div>
            <div className="rounded-lg border border-dashed border-line p-3 text-xs text-ink-soft">Logo & image uploads <ComingSoon /></div>
          </div>
        )}
        {tab === 'integrations' && (
          <ul className="space-y-2">
            <li className="flex items-center justify-between rounded-lg border border-line p-3"><span><strong>ZIP export</strong><br /><span className="text-xs text-ink-soft">React + Tailwind project</span></span><button className="btn-secondary px-2 py-1 text-xs" onClick={onExport}>Open</button></li>
            {['GitHub sync', 'VS Code workflow', 'One-click deploy (Vercel)', 'Template Marketplace'].map((i) => (
              <li key={i} className="flex items-center justify-between rounded-lg border border-dashed border-line p-3 text-ink-soft"><span>{i}</span><ComingSoon /></li>
            ))}
          </ul>
        )}
        {tab === 'settings' && (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); onRename(name); }}>
            <label className="label" htmlFor="pname">Project name</label>
            <input id="pname" className="input" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn-secondary w-full">Save name</button>
            <div className="rounded-lg bg-tint p-3 text-xs text-ink-soft">
              <p>Shell: {app.shell.layout === 'sidebar' ? 'Sidebar' : 'Top navbar'}</p>
              <p>Templates: {project.selectedTemplates.join(', ')}</p>
              <p>Sample data: {app.usesSampleData ? 'on' : 'off'} (change in Generation Setup)</p>
            </div>
          </form>
        )}
      </div>
    </aside>
  );
}
