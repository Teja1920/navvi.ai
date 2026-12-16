import { useEffect, useState } from 'react';
import { Modal, Spinner, Tabs } from './ui.jsx';
import PreviewFrame, { VIEWPORTS } from './PreviewFrame.jsx';
import { api } from '../lib/api.js';

/** Screen 7: interactive multi-page template preview with viewport toggles. */
export default function TemplatePreviewModal({ template, onClose, onUse, onToggleBlend, selectedForBlend, busy, useLabel = 'Use This Template' }) {
  const [route, setRoute] = useState(null);
  const [viewport, setViewport] = useState('desktop');
  const [html, setHtml] = useState('');

  useEffect(() => { setRoute(template?.pages[0].route ?? null); }, [template]);
  useEffect(() => {
    if (!template || !route) return;
    setHtml('');
    api.get(`/templates/${template.id}/preview?route=${encodeURIComponent(route)}`, { raw: 'text' }).then(setHtml).catch(() => setHtml('<p style="padding:24px">Preview failed to load.</p>'));
  }, [template, route]);

  if (!template) return null;
  return (
    <Modal open wide onClose={onClose} title={`Preview · ${template.name}`}
      footer={<>
        {onToggleBlend && <button className="btn-secondary" onClick={() => onToggleBlend(template.id)}>{selectedForBlend ? '✓ Selected for Blend Studio' : 'Select for Blend Studio'}</button>}
        {onUse && <button className="btn-primary" onClick={() => onUse(template.id)} disabled={busy}>{busy && <Spinner />} {useLabel}</button>}
      </>}>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1">
          {template.pages.map((p) => (
            <button key={p.route} onClick={() => setRoute(p.route)} className={`rounded-md px-2.5 py-1 text-xs font-semibold ${route === p.route ? 'bg-forest-900 text-white' : 'bg-tint text-ink-soft hover:text-ink'}`}>{p.name}</button>
          ))}
        </div>
        <Tabs className="ml-auto w-64" value={viewport} onChange={setViewport} tabs={Object.entries(VIEWPORTS).map(([id, v]) => ({ id, label: `${v.label} ${v.width}` }))} />
      </div>
      <div className="h-[60vh]">
        <PreviewFrame html={html} viewport={viewport} title={`${template.name} preview`} onMessage={(m) => m.type === 'navigate' && template.pages.some((p) => p.route === m.route) && setRoute(m.route)} />
      </div>
    </Modal>
  );
}
