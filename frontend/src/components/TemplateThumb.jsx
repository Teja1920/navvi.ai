/** Lightweight visual thumbnail drawn from template preview metadata (no images to load). */
export default function TemplateThumb({ t, className = 'h-32' }) {
  const block = (b, i) => {
    switch (b) {
      case 'hero': return <div key={i} className="rounded bg-mint-50 p-2"><div className="h-2 w-2/3 rounded bg-forest-900/70" /><div className="mt-1 h-1.5 w-1/2 rounded bg-forest-900/30" /><div className="mt-1.5 h-2 w-8 rounded" style={{ background: t.thumbnail.accent }} /></div>;
      case 'cards': return <div key={i} className="grid grid-cols-3 gap-1">{[0, 1, 2].map((k) => <div key={k} className="h-5 rounded border border-line bg-white" />)}</div>;
      case 'stats': return <div key={i} className="grid grid-cols-4 gap-1">{[0, 1, 2, 3].map((k) => <div key={k} className="h-4 rounded border border-line bg-white" />)}</div>;
      case 'chart': return <div key={i} className="flex h-8 items-end gap-0.5 rounded border border-line bg-white p-1">{[4, 6, 5, 8, 7, 9, 6].map((h, k) => <div key={k} className="flex-1 rounded-sm" style={{ height: `${h * 10}%`, background: t.thumbnail.accent }} />)}</div>;
      case 'table': return <div key={i} className="space-y-0.5 rounded border border-line bg-white p-1">{[0, 1, 2].map((k) => <div key={k} className="h-1.5 rounded bg-gray-200" />)}</div>;
      case 'feed': return <div key={i} className="space-y-1">{[0, 1].map((k) => <div key={k} className="h-4 rounded border border-line bg-white" />)}</div>;
      default: return null;
    }
  };
  return (
    <div className={`flex overflow-hidden rounded-lg border border-line bg-canvas ${className}`} aria-hidden="true">
      {t.layout === 'sidebar' && <div className="w-8 shrink-0 bg-forest-900" />}
      <div className="flex flex-1 flex-col gap-1.5 p-2">
        {t.layout !== 'sidebar' && <div className="flex h-2.5 items-center justify-between"><div className="h-2 w-8 rounded bg-forest-900/70" /><div className="flex gap-1">{[0, 1, 2].map((k) => <div key={k} className="h-1.5 w-4 rounded bg-gray-300" />)}</div></div>}
        {t.thumbnail.blocks.map(block)}
      </div>
    </div>
  );
}
