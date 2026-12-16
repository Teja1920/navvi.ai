import { useState } from 'react';
import { Modal } from './ui.jsx';

const SLIDES = [
  { icon: '💡', title: 'Start with your idea', text: 'Write what you want to build in plain language. navvi.ai turns it into a product brief with pages, roles and features you can edit.' },
  { icon: '◎', title: 'Discover and blend templates', text: 'Pick templates that match your brief, or blend two of them. You approve every merge before anything is built.' },
  { icon: '⌖', title: 'Click to edit', text: 'In the live preview, click any section and describe the change. Only that component changes, and Undo is one click away.' },
  { icon: '✓', title: 'Test honestly, export cleanly', text: 'Run real checks (we never mark a check as passed unless it ran), then download a React + Tailwind ZIP.' },
];

export default function OnboardingModal({ open, onDone }) {
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;
  return (
    <Modal open={open} onClose={onDone} title="Welcome to navvi.ai"
      footer={<>
        <button className="btn-ghost" onClick={onDone}>Skip</button>
        {i > 0 && <button className="btn-secondary" onClick={() => setI(i - 1)}>Back</button>}
        <button className="btn-primary" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? 'Get started' : 'Next'}</button>
      </>}>
      <div className="py-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-mint-50 text-3xl">{s.icon}</div>
        <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">{s.text}</p>
        <div className="mt-5 flex justify-center gap-1.5">{SLIDES.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-6 bg-forest-900' : 'w-1.5 bg-line'}`} />)}</div>
      </div>
    </Modal>
  );
}
