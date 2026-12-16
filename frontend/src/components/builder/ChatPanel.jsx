import { useEffect, useRef, useState } from 'react';
import { Spinner } from '../ui.jsx';

const QUICK = ['Reduce the height', 'Make the button emerald green', 'Center align', 'Change the background to mint', 'Increase the height'];
const DEMO_EDIT = 'Reduce the height of the hero section and change the main button colour to emerald green';

export default function ChatPanel({ project, selected, onClearSelection, onEdit, onUndo, messages, busy, inspect, onToggleInspect }) {
  const [text, setText] = useState('');
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = (instruction) => {
    if (!instruction.trim()) return;
    onEdit(instruction.trim());
    setText('');
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {project.isDemo && (
          <div className="rounded-lg border border-mint-300 bg-mint-50 p-3 text-xs text-forest-900">
            <p className="font-bold">🎓 Guided demo</p>
            <ol className="mt-1 list-decimal space-y-1 pl-4">
              <li>Turn on <strong>Select Element</strong> and click the hero on the Home page.</li>
              <li>Try: <button className="text-left underline" onClick={() => setText(DEMO_EDIT)}>“{DEMO_EDIT}”</button></li>
              <li>Open the <strong>Tests</strong> tab and run the checks.</li>
              <li>Export the project as a ZIP.</li>
            </ol>
          </div>
        )}
        {messages.length === 0 && !project.isDemo && (
          <p className="rounded-lg bg-tint p-3 text-xs text-ink-soft">Select an element in the preview (or in the Components tab), then describe a change. Only that component will be updated.</p>
        )}
        {messages.map((m, i) => (m.role === 'user' ? (
          <div key={i} className="ml-6 rounded-lg bg-forest-900 p-3 text-sm text-white">
            {m.target && <p className="mb-1 text-[10px] font-semibold uppercase text-mint-300">{m.target}</p>}
            {m.text}
          </div>
        ) : (
          <div key={i} className={`mr-2 rounded-lg border p-3 text-sm ${m.error ? 'border-red-200 bg-red-50 text-red-800' : 'border-line bg-white'}`}>
            <p>{m.text}</p>
            {m.edit && (
              <div className="mt-2 rounded-md bg-tint p-2 text-xs">
                <p className="font-semibold">{m.edit.target.label}</p>
                <p className="text-ink-soft">File: <code>{m.edit.target.file}</code></p>
                {m.edit.changes.map((c) => (
                  <p key={c.key} className="mt-1 font-mono text-[11px]">
                    {c.scope}.{c.key}: <span className="text-red-700 line-through">{String(c.from)}</span> → <span className="text-forest-900">{String(c.to)}</span>
                    {String(c.to).startsWith('#') && <span className="ml-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: c.to }} />}
                  </p>
                ))}
                <p className="mt-1 text-[10px] text-ink-soft">Engine: {m.edit.engine === 'claude' ? 'Claude' : 'built-in'}{m.edit.note ? ` · ${m.edit.note}` : ''}</p>
                {m.edit.changes.length > 0 && i === messages.length - 1 && <button className="btn-secondary mt-2 px-2 py-1 text-xs" onClick={onUndo}>↶ Undo this change</button>}
              </div>
            )}
          </div>
        )))}
        {busy && <div className="flex items-center gap-2 text-xs text-ink-soft"><Spinner /> Code Assistant is updating the component…</div>}
        <div ref={end} />
      </div>

      <div className="border-t border-line p-3">
        {selected ? (
          <div className="mb-2 flex items-center justify-between rounded-md bg-forest-900 px-2.5 py-1.5 text-xs text-white">
            <span className="truncate">⌖ {selected.label}{selected.part ? ` › ${selected.part}` : ''}</span>
            <button onClick={onClearSelection} aria-label="Clear selection" className="ml-2 text-white/70 hover:text-white">✕</button>
          </div>
        ) : (
          <button onClick={onToggleInspect} className={`mb-2 w-full rounded-md border border-dashed px-2.5 py-1.5 text-xs ${inspect ? 'border-mint-400 bg-mint-50 text-forest-900' : 'border-line text-ink-soft hover:border-mint-400'}`}>
            {inspect ? 'Click an element in the preview…' : 'No element selected: click to pick one (E)'}
          </button>
        )}
        <div className="mb-2 flex flex-wrap gap-1">
          {QUICK.map((q) => <button key={q} onClick={() => send(q)} disabled={busy} className="chip hover:border-mint-400 hover:bg-mint-50">{q}</button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2">
          <textarea rows={2} className="input resize-none" placeholder={selected ? `Change ${selected.label.split(' > ').pop()}…` : 'Describe a change, e.g. "make the hero shorter"'} value={text}
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }} />
          <button className="btn-primary self-end" disabled={busy || !text.trim()} aria-label="Send">➤</button>
        </form>
      </div>
    </div>
  );
}
