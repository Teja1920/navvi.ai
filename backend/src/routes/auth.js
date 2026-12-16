import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { HttpError } from '../utils/httpError.js';
import { env } from '../config/env.js';
import { createDemoProject } from '../services/demo.js';
import { notify } from '../services/usage.js';

const router = Router();
const COLORS = ['#144536', '#0F766E', '#1D4ED8', '#7C3AED', '#B45309', '#BE185D'];

router.post('/request-otp', authLimiter, validate(z.object({ email: z.string().email() })), async (req, res) => {
  const email = req.body.email.toLowerCase();
  const code = String(crypto.randomInt(100000, 1000000));
  let user = await User.findOne({ email });
  if (!user) user = new User({ email, name: email.split('@')[0], avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)] });
  user.otpHash = await bcrypt.hash(code, 10);
  user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  user.otpAttempts = 0;
  await user.save();
  // TODO(Phase 2, Prompt 22): send the code by email via a transactional email provider.
  console.log(`[auth] OTP for ${email}: ${code}`);
  res.json({
    message: 'A 6-digit code was sent to your email.',
    // Development only: there is no email provider in V1, so the code is returned to make local testing possible.
    ...(env.isProd ? {} : { devCode: code }),
  });
});

router.post('/verify-otp', authLimiter, validate(z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Please accept the terms to continue' }) }),
})), async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+otpHash +otpExpiresAt +otpAttempts');
  if (!user || !user.otpHash) throw new HttpError(400, 'Request a new code first');
  if (user.otpExpiresAt < new Date()) throw new HttpError(400, 'This code has expired. Request a new one');
  if (user.otpAttempts >= 5) throw new HttpError(429, 'Too many wrong attempts. Request a new code');
  const ok = await bcrypt.compare(req.body.code, user.otpHash);
  if (!ok) {
    user.otpAttempts += 1;
    await user.save();
    throw new HttpError(400, 'That code is not correct');
  }
  const isNew = !user.termsAcceptedAt;
  user.otpHash = undefined;
  user.otpExpiresAt = undefined;
  user.otpAttempts = 0;
  user.termsAcceptedAt = user.termsAcceptedAt || new Date();
  await user.save();
  if (isNew) await notify(user, 'info', 'Welcome to navvi.ai', 'Start with the CampusConnect demo or create your own project.');
  res.json({ token: signToken(user), user: user.toPublic(), isNew });
});

/** Instant no-signup sandbox: a fresh demo account preloaded with CampusConnect. */
router.post('/demo', authLimiter, async (_req, res) => {
  const user = await User.create({
    email: `demo-${crypto.randomUUID()}@demo.navvi.ai`,
    name: 'Demo Builder',
    isDemo: true,
    termsAcceptedAt: new Date(),
  });
  await createDemoProject(user, { built: false });
  res.json({ token: signToken(user), user: user.toPublic(), isNew: true });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user.toPublic() }));

router.patch('/me', requireAuth, validate(z.object({
  name: z.string().min(1).max(60).optional(),
  onboardingDone: z.boolean().optional(),
  preferences: z.object({
    editorTheme: z.enum(['light', 'dark']).optional(),
    defaultViewport: z.enum(['desktop', 'tablet', 'mobile']).optional(),
    autoRunTests: z.boolean().optional(),
    emailNotifications: z.boolean().optional(),
  }).optional(),
})), async (req, res) => {
  const { name, onboardingDone, preferences } = req.body;
  if (name !== undefined) req.user.name = name;
  if (onboardingDone !== undefined) req.user.onboardingDone = onboardingDone;
  if (preferences) Object.assign(req.user.preferences, preferences);
  await req.user.save();
  res.json({ user: req.user.toPublic() });
});

router.delete('/me', requireAuth, async (req, res) => {
  await Project.deleteMany({ owner: req.user._id });
  await req.user.deleteOne();
  res.json({ ok: true });
});

export default router;
