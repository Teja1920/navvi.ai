import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Logo, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const PILLARS = [
  { n: '01', title: 'Smart Template Discovery', text: 'Describe your idea. navvi.ai writes a product brief and recommends templates that already fit it, with a clear "why this fits".', icon: '◎' },
  { n: '02', title: 'Blend Studio', text: 'Combine a booking workflow with an analytics dashboard. navvi.ai detects duplicate pages and conflicts and proposes one clean sitemap.', icon: '⧉' },
  { n: '03', title: 'Targeted AI Editing', text: 'Click any element in the live preview and say what to change. Only that component is updated, and you can undo in one click.', icon: '⌖' },
];
const AUDIENCE = [
  { title: 'Students', text: 'Turn a project idea into a working demo for class or a hackathon.' },
  { title: 'Startup founders', text: 'Validate an MVP with a clickable prototype before hiring.' },
  { title: 'Entrepreneurs', text: 'Show customers and investors what you are building.' },
  { title: 'Developers', text: 'Skip the boilerplate and export clean React + Tailwind code.' },
  { title: 'Small businesses', text: 'Get a booking, event or community site off the ground fast.' },
];
const JOURNEY = ['Idea', 'AI brief', 'Templates', 'Blend', 'Generate', 'Targeted edit', 'Test', 'Export'];

export default function Landing() {
  const { user, signIn } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const tryDemo = async () => {
    setBusy(true);
    try {
      const { token, user: u } = await api.post('/auth/demo');
      signIn(token, u);
      nav('/dashboard');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-full bg-canvas-alt">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="flex items-center gap-2">
            <a href="#how" className="btn-ghost hidden sm:inline-flex">How it works</a>
            <a href="#who" className="btn-ghost hidden sm:inline-flex">Who it is for</a>
            {user ? <Link to="/dashboard" className="btn-primary">Open dashboard</Link> : <Link to="/login" className="btn-secondary">Sign in</Link>}
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <div>
          <span className="chip mb-5 border-mint-300 bg-mint-50 text-forest-900">Imagine it. Blend it. Build it.</span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-forest-900 md:text-6xl">From idea to product, with AI.</h1>
          <p className="mt-5 max-w-lg text-lg text-ink-soft">navvi.ai turns a plain-language idea into a structured product plan, blends proven templates, and lets you refine a live prototype by pointing at what you want to change.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn-primary px-5 py-3 text-base" onClick={tryDemo} disabled={busy}>{busy ? <Spinner /> : '▶'} Try CampusConnect Demo</button>
            <Link to={user ? '/projects/new' : '/login'} className="btn-secondary px-5 py-3 text-base">Start with your idea</Link>
          </div>
          <p className="mt-3 text-xs text-ink-soft">No sign-up needed for the demo.</p>
        </div>
        <div className="card relative overflow-hidden p-5 shadow-xl">
          <div className="mb-3 flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-mint-300" /></div>
          <div className="rounded-lg bg-tint p-3 text-sm"><span className="font-semibold text-forest-900">Your idea:</span> "A college event platform where students discover events and register online."</div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            {['Event Management · 100% fit', 'SaaS Dashboard · 79% fit'].map((t) => <div key={t} className="rounded-lg border border-mint-300 bg-mint-50 p-2 font-semibold text-forest-900">{t}</div>)}
          </div>
          <div className="mt-3 rounded-lg border-2 border-dashed border-mint-400 p-4">
            <div className="mb-1 inline-block rounded bg-forest-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">HomePage › Hero</div>
            <div className="text-lg font-extrabold">Discover what's happening on campus</div>
            <div className="mt-2 inline-block rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-white">Browse events</div>
          </div>
          <div className="mt-3 rounded-lg bg-forest-900 p-3 text-xs text-white">✓ Reduced hero height and made the main button emerald green. Nothing else changed.</div>
        </div>
      </section>

      <section id="how" className="border-y border-line bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-3xl font-extrabold text-forest-900">Three things only navvi.ai does</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {PILLARS.map((p) => (
              <div key={p.n} className="card p-6 transition hover:border-mint-400">
                <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-mint-50 text-xl text-forest-900">{p.icon}</span><span className="text-sm font-bold text-mint-400">{p.n}</span></div>
                <h3 className="mt-4 text-lg font-bold">{p.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{p.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-2 text-sm">
            {JOURNEY.map((j, i) => <span key={j} className="flex items-center gap-2"><span className="chip">{j}</span>{i < JOURNEY.length - 1 && <span className="text-mint-400">→</span>}</span>)}
          </div>
        </div>
      </section>

      <section id="who" className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-3xl font-extrabold text-forest-900">Built for people with ideas</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {AUDIENCE.map((a) => <div key={a.title} className="card p-5"><h3 className="font-bold">{a.title}</h3><p className="mt-1 text-sm text-ink-soft">{a.text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="bg-forest-900 py-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold">Why we are building navvi.ai</h2>
            <p className="mt-4 text-white/80">Most ideas never become a prototype. Requirements are vague, templates are scattered across tools, and AI code is hard to read or safely change. navvi.ai keeps planning, design, building, testing and export in one guided workspace.</p>
          </div>
          <div className="card border-white/10 bg-white/5 p-6 text-white">
            <p className="text-sm uppercase tracking-wide text-mint-300">Founding team</p>
            <p className="mt-3 text-lg font-bold">Sanjeevani Katakamshetty</p><p className="text-sm text-white/70">Founder</p>
            <p className="mt-3 text-lg font-bold">Ganapaneni Dharmateja</p><p className="text-sm text-white/70">Co-founder</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-white py-8 text-sm text-ink-soft">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
          <Logo />
          <p>© {new Date().getFullYear()} navvi.ai · From idea to product, with AI.</p>
        </div>
      </footer>
    </div>
  );
}
