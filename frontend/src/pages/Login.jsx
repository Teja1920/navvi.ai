import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ComingSoon, ErrorBox, Logo, Spinner } from '../components/ui.jsx';
import { AnimatedBackdrop, Stagger, StaggerItem, ease } from '../components/motion.jsx';

export default function Login() {
  const { user, signIn } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const dest = loc.state?.from || '/dashboard';

  if (user) return <Navigate to={dest} replace />;

  const run = async (fn) => {
    setBusy(true); setError(null);
    try { await fn(); } catch (e) { setError(e); } finally { setBusy(false); }
  };

  const requestCode = (e) => { e.preventDefault(); run(async () => {
    const r = await api.post('/auth/request-otp', { email });
    setDevCode(r.devCode || '');
    setStep('code');
  }); };

  const verify = (e) => { e.preventDefault(); run(async () => {
    const r = await api.post('/auth/verify-otp', { email, code, acceptTerms: terms });
    signIn(r.token, r.user);
    nav(dest, { replace: true });
  }); };

  const demo = () => run(async () => {
    const r = await api.post('/auth/demo');
    signIn(r.token, r.user);
    nav('/dashboard', { replace: true });
  });

  return (
    <div className="grid min-h-full md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-forest-900 p-10 text-white md:flex">
        <AnimatedBackdrop dark />
        <div className="relative flex w-full flex-col justify-between">
          <Logo light />
          <Stagger stagger={0.12} delay={0.1}>
            <StaggerItem as="h1" className="text-4xl font-extrabold leading-tight">From idea to product, with AI.</StaggerItem>
            <StaggerItem as="p" className="mt-4 max-w-md text-white/75">Describe it, get a product brief, blend templates and edit a live prototype by clicking on it.</StaggerItem>
            <StaggerItem className="mt-8 flex flex-wrap gap-2">
              {['AI brief', 'Blend Studio', 'Targeted edits', 'ZIP export'].map((t) => <span key={t} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-mint-300 backdrop-blur">{t}</span>)}
            </StaggerItem>
          </Stagger>
          <p className="text-sm text-white/60">Founded by Sanjeevani Katakamshetty & Ganapaneni Dharmateja</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <motion.div className="w-full max-w-sm" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <div className="mb-8 md:hidden"><Logo /></div>
          <h2 className="text-2xl font-extrabold">{step === 'email' ? 'Sign in or create an account' : 'Check your email'}</h2>
          <p className="mt-1 text-sm text-ink-soft">{step === 'email' ? 'We will send you a 6-digit code. No password needed.' : `Enter the code we sent to ${email}.`}</p>

          <div className="mt-6 space-y-4">
            <ErrorBox error={error} />
            <AnimatePresence mode="wait" initial={false}>
            {step === 'email' ? (
              <motion.form key="email" onSubmit={requestCode} className="space-y-3"
                initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" type="email" required autoFocus className="input" placeholder="you@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
                <button className="btn-primary w-full py-2.5" disabled={busy}>{busy && <Spinner />} Send code</button>
              </motion.form>
            ) : (
              <motion.form key="code" onSubmit={verify} className="space-y-3"
                initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.22 }}>
                <label className="label" htmlFor="code">6-digit code</label>
                <input id="code" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoFocus className="input text-center text-lg tracking-[0.5em]" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
                {devCode && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="rounded-md bg-amber-50 p-2 text-xs text-amber-900">Development mode: email sending is not set up yet, so your code is <button type="button" className="font-bold underline" onClick={() => setCode(devCode)} title="Fill in the code">{devCode}</button>.</motion.p>}
                <label className="flex items-start gap-2 text-sm text-ink-soft">
                  <input type="checkbox" className="mt-1 accent-forest-900" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                  <span>I accept the navvi.ai <Link to="/terms" target="_blank" className="underline">Terms of Service</Link> and <Link to="/privacy" target="_blank" className="underline">Privacy Policy</Link>.</span>
                </label>
                <button className="btn-primary w-full py-2.5" disabled={busy || !terms}>{busy && <Spinner />} Verify and continue</button>
                <button type="button" className="btn-ghost w-full" onClick={() => { setStep('email'); setCode(''); }}>Use a different email</button>
              </motion.form>
            )}
            </AnimatePresence>

            <div className="flex items-center gap-3 text-xs text-ink-soft"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
            <div className="grid grid-cols-2 gap-2">
              {['Google', 'GitHub'].map((p) => (
                <button key={p} className="btn-secondary flex-col gap-0.5 py-2" disabled title={`${p} sign-in is not available yet`}>
                  <span>Continue with {p}</span><ComingSoon />
                </button>
              ))}
            </div>
            <button className="btn w-full border border-mint-400 bg-mint-50 py-2.5 text-forest-900 hover:bg-mint-300/40" onClick={demo} disabled={busy}>▶ Try CampusConnect Demo (no sign-up)</button>
            <p className="text-center text-xs text-ink-soft"><Link to="/" className="underline">Back to home</Link></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
