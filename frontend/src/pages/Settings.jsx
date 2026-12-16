import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import { Stagger } from '../components/motion.jsx';
import { Avatar, Badge, ComingSoon, Meter, Modal, Spinner } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const PLANS = [
  { id: 'freemium', name: 'Freemium', price: 'Free', features: ['5 projects', '30 AI actions / month', 'Basic templates', 'ZIP export'], live: true },
  { id: 'pro', name: 'Pro', price: 'Paid', features: ['50 projects', '500 AI actions / month', 'Advanced templates', 'Advanced editing'], live: false },
  { id: 'team', name: 'Team', price: 'Contact sales', features: ['Shared projects', 'Collaboration'], live: false },
  { id: 'enterprise', name: 'Enterprise', price: 'Contact sales', features: ['Private AI environment', 'Org controls'], live: false },
];

export default function Settings() {
  const { user, setUser, signOut } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [name, setName] = useState(user.name);
  const [prefs, setPrefs] = useState(user.preferences);
  const [usage, setUsage] = useState(null);
  const [health, setHealth] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api.get('/usage').then(setUsage).catch(() => {});
    api.get('/health').then(setHealth).catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { const r = await api.patch('/auth/me', { name, preferences: prefs }); setUser(r.user); toast('Settings saved'); } catch (err) { toast(err.message, 'error'); } finally { setSaving(false); }
  };
  const deleteAccount = async () => {
    try { await api.del('/auth/me'); signOut(); nav('/'); } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="min-h-full">
      <AppHeader />
      <Stagger as="main" className="mx-auto max-w-5xl space-y-6 px-4 py-8" stagger={0.07}>
        <h1 className="text-2xl font-extrabold">Profile & Settings</h1>

        <form onSubmit={save} className="grid gap-6 md:grid-cols-2">
          <section className="card p-5">
            <h2 className="font-bold">Account</h2>
            <div className="mt-4 flex items-center gap-3"><Avatar user={user} size="h-12 w-12" /><div><p className="font-semibold">{user.name}</p><p className="text-sm text-ink-soft">{user.isDemo ? 'Demo account' : user.email}</p></div></div>
            <label className="label mt-4" htmlFor="name">Display name</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </section>
          <section className="card p-5">
            <h2 className="font-bold">Editor preferences</h2>
            <label className="label mt-4" htmlFor="vp">Default preview size</label>
            <select id="vp" className="input" value={prefs.defaultViewport} onChange={(e) => setPrefs({ ...prefs, defaultViewport: e.target.value })}>
              <option value="desktop">Desktop (1440px)</option><option value="tablet">Tablet (768px)</option><option value="mobile">Mobile (375px)</option>
            </select>
            <label className="label mt-3" htmlFor="th">Editor theme</label>
            <select id="th" className="input" value={prefs.editorTheme} onChange={(e) => setPrefs({ ...prefs, editorTheme: e.target.value })}>
              <option value="light">Light</option><option value="dark" disabled>Dark (coming soon)</option>
            </select>
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" className="accent-forest-900" checked={prefs.emailNotifications} onChange={(e) => setPrefs({ ...prefs, emailNotifications: e.target.checked })} /> Email notifications <ComingSoon /></label>
          </section>
          <div className="md:col-span-2"><button className="btn-primary" disabled={saving}>{saving && <Spinner />} Save settings</button></div>
        </form>

        <section className="card p-5">
          <div className="flex items-center gap-2"><h2 className="font-bold">Plan & usage</h2><Badge tone="Should" className="uppercase">{user.plan}</Badge><Link to="/usage" className="ml-auto text-xs font-semibold text-forest-700 hover:underline">Detailed usage →</Link></div>
          {usage ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Meter label="AI actions this month (briefs, blends, generations, edits)" value={usage.aiUsed} max={usage.limits.generations} />
              <Meter label="Projects" value={usage.projectCount} max={usage.limits.projects} />
              <div className="text-xs text-ink-soft md:col-span-2">Briefs {usage.usage.briefs} · Blends {usage.usage.blends} · Generations {usage.usage.generations} · Targeted edits {usage.usage.edits} · Exports {usage.usage.exports}</div>
              {usage.byProject.length > 0 && (
                <table className="w-full text-left text-xs md:col-span-2">
                  <thead><tr className="text-ink-soft"><th className="py-1">Project</th><th>Briefs</th><th>Blends</th><th>Generations</th><th>Edits</th><th>Exports</th></tr></thead>
                  <tbody>{usage.byProject.map((p) => <tr key={p.id} className="border-t border-line"><td className="py-1.5">{p.name}</td><td>{p.brief}</td><td>{p.blend}</td><td>{p.generation}</td><td>{p.edit}</td><td>{p.export}</td></tr>)}</tbody>
                </table>
              )}
            </div>
          ) : <Spinner />}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((p) => (
              <div key={p.id} className={`rounded-xl border p-4 ${user.plan === p.id ? 'border-forest-900 bg-mint-50' : 'border-line'}`}>
                <div className="flex items-center justify-between"><h3 className="font-bold">{p.name}</h3>{user.plan === p.id && <Badge tone="Must">Current</Badge>}</div>
                <p className="text-sm text-ink-soft">{p.price}</p>
                <ul className="mt-2 space-y-0.5 text-xs">{p.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
                {user.plan !== p.id && (p.live ? null : <div className="mt-3"><ComingSoon>{p.id === 'pro' ? 'Upgrade coming soon' : 'Contact sales · soon'}</ComingSoon></div>)}
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-bold">AI & API</h2>
          <p className="mt-2 text-sm">AI engine: <strong>{health ? (health.ai === 'claude' ? 'Claude API (server-side)' : 'Built-in engine (no API key configured)') : '…'}</strong></p>
          <p className="mt-2 text-xs text-ink-soft">All AI calls run on the navvi.ai server; keys are never sent to your browser. A Claude Pro subscription does not include API usage: Claude API billing is set up separately by the workspace owner.</p>
        </section>

        <section className="card border-red-200 p-5">
          <h2 className="font-bold text-red-800">Danger zone</h2>
          <p className="mt-1 text-sm text-ink-soft">Delete your account and all projects.</p>
          <button className="btn-danger mt-3" onClick={() => setConfirmDelete(true)}>Delete account</button>
        </section>
      </Stagger>
      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete account?"
        footer={<><button className="btn-secondary" onClick={() => setConfirmDelete(false)}>Cancel</button><button className="btn-danger" onClick={deleteAccount}>Delete everything</button></>}>
        <p className="text-sm">This permanently deletes your account and every project. This cannot be undone.</p>
      </Modal>
    </div>
  );
}
