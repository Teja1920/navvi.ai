import { Link } from 'react-router-dom';
import PublicHeader from '../components/PublicHeader.jsx';
import { FadeIn, Stagger, StaggerItem } from '../components/motion.jsx';

// PLACEHOLDER COPY: the sign-in screen links to these pages. Replace with the final
// Terms of Service and Privacy Policy written or approved by the navvi.ai team.
const CONTENT = {
  terms: {
    title: 'Terms of Service',
    sections: [
      ['About the service', 'navvi.ai V1 helps you turn an idea into a product brief, pick or blend templates, and generate a frontend prototype with sample data that you can edit and export.'],
      ['Your account', 'You sign in with a one-time code sent to your email. Demo accounts are temporary sandboxes. Keep access to your email secure.'],
      ['Your content', 'Ideas, briefs and generated code in your projects belong to you. Exported ZIP files are yours to use.'],
      ['Plan limits', 'Each plan includes a number of projects and AI actions per month, shown on the Usage page.'],
      ['Prototype scope', 'Generated apps are frontend prototypes with simulated forms and sample data, not production systems.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['What we store', 'Your email address, display name, preferences, your projects (ideas, briefs, generated apps, version snapshots, test runs) and usage counts for your plan.'],
      ['Sign-in codes', 'One-time codes are stored only as a hash and expire after 10 minutes.'],
      ['AI processing', 'All AI requests run on the navvi.ai server. When an AI provider is configured, your idea and edit instructions are sent to it to produce briefs and edits. API keys never reach your browser.'],
      ['Your controls', 'You can rename or delete any project, and delete your account and all projects from Profile & Settings.'],
    ],
  },
};

export default function Legal({ kind }) {
  const c = CONTENT[kind];
  return (
    <div className="min-h-full">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <FadeIn>
          <p className="text-sm font-semibold text-mint-400">navvi.ai</p>
          <h1 className="text-3xl font-extrabold text-forest-900">{c.title}</h1>
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">Draft for the V1 prototype. The final, legally reviewed version will replace this page before public launch.</p>
        </FadeIn>
        <Stagger className="mt-6 space-y-4" stagger={0.07} delay={0.1}>
          {c.sections.map(([h, t], i) => (
            <StaggerItem key={h} className="card p-5">
              <h2 className="font-bold"><span className="mr-2 text-mint-400">{String(i + 1).padStart(2, '0')}</span>{h}</h2>
              <p className="mt-1 text-sm text-ink-soft">{t}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="mt-8 text-sm text-ink-soft">
          See also <Link className="underline" to={kind === 'terms' ? '/privacy' : '/terms'}>{kind === 'terms' ? 'Privacy Policy' : 'Terms of Service'}</Link> · <Link className="underline" to="/">Back to home</Link>
        </p>
      </main>
    </div>
  );
}
