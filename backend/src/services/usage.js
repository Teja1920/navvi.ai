import { PLAN_LIMITS } from '../models/User.js';
import { UsageLog } from '../models/UsageLog.js';
import { Notification } from '../models/Notification.js';
import { HttpError } from '../utils/httpError.js';

const KEY = { brief: 'briefs', blend: 'blends', generation: 'generations', edit: 'edits', export: 'exports' };
const aiUsed = (u) => u.briefs + u.blends + u.generations + u.edits;

function maybeReset(user) {
  const start = user.usage.periodStart ? new Date(user.usage.periodStart) : new Date(0);
  if (Date.now() - start.getTime() > 30 * 24 * 3600 * 1000) {
    user.usage = { periodStart: new Date(), briefs: 0, blends: 0, generations: 0, edits: 0, exports: 0 };
  }
}

/** Throws 402 when the user's monthly AI quota is used up. */
export function assertQuota(user) {
  maybeReset(user);
  const limit = PLAN_LIMITS[user.plan].generations;
  if (aiUsed(user.usage) >= limit) {
    throw new HttpError(402, `You have used all ${limit} AI actions on the ${user.plan} plan this month. Upgrade to Pro for higher limits.`);
  }
}

export async function recordUsage(user, kind, { project, engine = 'builtin', ms } = {}) {
  maybeReset(user);
  const limit = PLAN_LIMITS[user.plan].generations;
  const before = aiUsed(user.usage);
  user.usage[KEY[kind]] += 1;
  user.markModified('usage');
  await user.save();
  await UsageLog.create({ user: user._id, project: project?._id, kind, engine, ms });
  const after = aiUsed(user.usage);
  if (kind !== 'export' && before < limit * 0.8 && after >= limit * 0.8) {
    await notify(user, 'warning', 'AI usage at 80%', `You have used ${after} of ${limit} AI actions this month.`);
  }
}

export function notify(user, type, title, message, project) {
  return Notification.create({ user: user._id, type, title, message, project: project?._id });
}

export function logActivity(project, role, title, details = [], status = 'Completed') {
  project.activity.push({ role, title, details, status, at: new Date() });
  if (project.activity.length > 200) project.activity = project.activity.slice(-200);
}

export function pushSnapshot(project, label) {
  if (!project.app) return;
  project.snapshots.push({ label, app: structuredClone(project.app), at: new Date() });
  if (project.snapshots.length > 30) project.snapshots = project.snapshots.slice(-30);
}
