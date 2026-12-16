import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import { ErrorBox, ScopeNotice, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';

const CHIPS = [
  'I want to build a college event management platform where students can discover events and register online.',
  'A booking app for a yoga studio where members reserve classes and see their upcoming sessions.',
  'An alumni community where members join groups, post updates and find mentors.',
  'An admin dashboard for a small shop to track orders, customers and weekly sales.',
];

export default function NewProject() {
  const nav = useNavigate();
  const [idea, setIdea] = useState('');
  const [name, setName] = useState('');
  const [targetUsers, setTargetUsers] = useState('');
  const [platformGoal, setPlatformGoal] = useState('Web app prototype');
  const [stage, setStage] = useState(null);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      setStage('Saving your idea…');
      const { project } = await api.post('/projects', { idea, ...(name && { name }), metadata: { targetUsers, platformGoal } });
      setStage('Planner is writing your product brief…');
      await api.post('/brief', { projectId: project.id });
      nav(`/projects/${project.id}/brief`);
    } catch (err) {
      setError(err);
      setStage(null);
    }
  };

  return (
    <div className="min-h-full">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-extrabold">What do you want to build?</h1>
        <p className="mt-1 text-ink-soft">Describe your idea in plain language. Mention who it is for and what they should be able to do.</p>
        <form onSubmit={submit} className="card mt-6 space-y-5 p-6">
          <div>
            <label className="label" htmlFor="idea">Your idea</label>
            <textarea id="idea" rows={5} className="input resize-y text-base" required minLength={10} maxLength={2000} autoFocus
              placeholder="e.g. A platform where students discover campus events and register online…" value={idea} onChange={(e) => setIdea(e.target.value)} />
            <div className="mt-1 text-right text-xs text-ink-soft">{idea.length}/2000</div>
          </div>
          <div>
            <p className="label">Need inspiration?</p>
            <div className="flex flex-wrap gap-2">
              {CHIPS.map((c) => <button type="button" key={c} onClick={() => setIdea(c)} className="chip text-left hover:border-mint-400 hover:bg-mint-50">{c.length > 60 ? `${c.slice(0, 60)}…` : c}</button>)}
            </div>
          </div>
          <details className="rounded-lg border border-line p-4">
            <summary className="cursor-pointer text-sm font-semibold">Optional details</summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">Project name</label><input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="We can suggest one" /></div>
              <div><label className="label" htmlFor="tu">Target users</label><input id="tu" className="input" value={targetUsers} onChange={(e) => setTargetUsers(e.target.value)} placeholder="Students, organizers…" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="pg">Platform goal</label>
                <select id="pg" className="input" value={platformGoal} onChange={(e) => setPlatformGoal(e.target.value)}>
                  <option>Web app prototype</option><option>Investor / incubator demo</option><option>Class or hackathon project</option><option>Validate an MVP with users</option>
                </select>
              </div>
            </div>
          </details>
          <ScopeNotice />
          <ErrorBox error={error} />
          <div className="flex items-center justify-end gap-3">
            {stage && <span className="flex items-center gap-2 text-sm text-ink-soft"><Spinner /> {stage}</span>}
            <button className="btn-primary px-5 py-2.5" disabled={Boolean(stage) || idea.trim().length < 10}>Generate product brief →</button>
          </div>
        </form>
      </main>
    </div>
  );
}
