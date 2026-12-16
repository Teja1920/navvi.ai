import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export const VIEWPORTS = { desktop: { label: 'Desktop', width: 1440 }, tablet: { label: 'Tablet', width: 768 }, mobile: { label: 'Mobile', width: 375 } };

/**
 * Sandboxed live preview (Prompt 19). The generated app runs in an iframe with
 * sandbox="allow-scripts" (no same-origin access) and talks to us only through postMessage.
 */
const PreviewFrame = forwardRef(function PreviewFrame({ html, viewport = 'desktop', inspect = false, selectedId, onMessage, title = 'Live preview' }, ref) {
  const frame = useRef(null);
  const wrap = useRef(null);
  const send = (msg) => frame.current?.contentWindow?.postMessage({ source: 'navvi-host', ...msg }, '*');
  useImperativeHandle(ref, () => ({ send }));

  useEffect(() => {
    const handler = (e) => {
      if (e.source !== frame.current?.contentWindow || e.data?.source !== 'navvi-preview') return;
      if (e.data.type === 'ready') { send({ type: 'inspect', on: inspect }); send({ type: 'select', id: selectedId }); }
      onMessage?.(e.data);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  });

  useEffect(() => { send({ type: 'inspect', on: inspect }); }, [inspect]);
  useEffect(() => { send({ type: 'select', id: selectedId }); }, [selectedId]);

  const width = VIEWPORTS[viewport].width;
  return (
    <div ref={wrap} className="flex h-full w-full justify-center overflow-auto bg-[repeating-linear-gradient(45deg,#F4F8F6,#F4F8F6_10px,#EEF3F0_10px,#EEF3F0_20px)] p-4">
      <div className="h-full shrink-0 overflow-hidden rounded-xl border border-line bg-white shadow-lg transition-all" style={{ width: viewport === 'desktop' ? '100%' : width, maxWidth: width }}>
        {html ? (
          <iframe ref={frame} title={title} sandbox="allow-scripts allow-forms" srcDoc={html} className="h-full w-full border-0" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-soft">Loading preview…</div>
        )}
      </div>
    </div>
  );
});

export default PreviewFrame;
