import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';
import { UsageLog } from '../models/UsageLog.js';
import { Project } from '../models/Project.js';
import { PLAN_LIMITS } from '../models/User.js';

const router = Router();

router.get('/notifications', requireAuth, async (req, res) => {
  const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
  res.json({ notifications: items, unread: items.filter((n) => !n.read).length });
});

router.post('/notifications/read-all', requireAuth, async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ ok: true });
});

router.get('/usage', requireAuth, async (req, res) => {
  const byProject = await UsageLog.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: { project: '$project', kind: '$kind' }, count: { $sum: 1 } } },
  ]);
  const ids = [...new Set(byProject.map((r) => String(r._id.project)).filter((x) => x !== 'null' && x !== 'undefined'))];
  const names = Object.fromEntries((await Project.find({ _id: { $in: ids }, owner: req.user._id }).select('name')).map((p) => [String(p._id), p.name]));
  const projects = {};
  for (const r of byProject) {
    const key = String(r._id.project);
    if (!names[key]) continue;
    projects[key] ||= { id: key, name: names[key], brief: 0, blend: 0, generation: 0, edit: 0, export: 0 };
    projects[key][r._id.kind] = r.count;
  }
  const u = req.user.usage;
  res.json({
    plan: req.user.plan,
    limits: PLAN_LIMITS[req.user.plan],
    usage: u,
    aiUsed: u.briefs + u.blends + u.generations + u.edits,
    projectCount: await Project.countDocuments({ owner: req.user._id }),
    byProject: Object.values(projects),
  });
});

export default router;
