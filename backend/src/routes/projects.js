import { Router } from 'express';
import { z } from 'zod';
import { Project } from '../models/Project.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { HttpError, notFound } from '../utils/httpError.js';
import { PLAN_LIMITS } from '../models/User.js';
import { renderPreviewHtml } from '../services/renderer.js';
import { createDemoProject } from '../services/demo.js';
import { logActivity } from '../services/usage.js';

const router = Router();
router.use(requireAuth);

/** Projects are private: every lookup is scoped to the signed-in owner. */
export async function ownedProject(req, id) {
  const project = await Project.findOne({ _id: id, owner: req.user._id });
  if (!project) throw notFound('Project');
  return project;
}

const summary = (p) => ({
  id: p._id, name: p.name, idea: p.idea, status: p.status, isDemo: p.isDemo,
  templates: p.selectedTemplates, pageCount: p.app?.pages?.length || p.brief?.pages?.length || 0,
  updatedAt: p.updatedAt, createdAt: p.createdAt,
});

export const fullProject = (p) => ({
  id: p._id, name: p.name, idea: p.idea, metadata: p.metadata, status: p.status, isDemo: p.isDemo,
  brief: p.brief, briefConfirmed: p.briefConfirmed, selectedTemplates: p.selectedTemplates,
  blend: p.blend, app: p.app, sampleData: p.sampleData,
  activity: p.activity, lastTestRun: p.testRuns?.[p.testRuns.length - 1] || null,
  canUndo: (p.snapshots?.length || 0) > 0,
  snapshots: (p.snapshots || []).map((s) => ({ id: s._id, label: s.label, at: s.at })).reverse(),
  updatedAt: p.updatedAt, createdAt: p.createdAt,
});

router.get('/', async (req, res) => {
  const { q, status } = req.query;
  const filter = { owner: req.user._id };
  if (status && status !== 'All') filter.status = status;
  if (q) filter.name = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const projects = await Project.find(filter).select('-app -snapshots -activity -testRuns').sort({ updatedAt: -1 });
  res.json({ projects: projects.map(summary) });
});

const createSchema = z.object({
  name: z.string().trim().max(80).optional(),
  idea: z.string().trim().min(10, 'Describe your idea in at least a sentence').max(2000),
  metadata: z.object({ targetUsers: z.string().max(200).optional(), platformGoal: z.string().max(200).optional() }).optional(),
});

router.post('/', validate(createSchema), async (req, res) => {
  const count = await Project.countDocuments({ owner: req.user._id });
  const limit = PLAN_LIMITS[req.user.plan].projects;
  if (count >= limit) throw new HttpError(402, `The ${req.user.plan} plan allows ${limit} projects. Delete one or upgrade to Pro.`);
  const project = await Project.create({
    owner: req.user._id,
    name: req.body.name || req.body.idea.split(/\s+/).slice(0, 5).join(' '),
    idea: req.body.idea,
    metadata: req.body.metadata || {},
  });
  res.status(201).json({ project: fullProject(project) });
});

router.post('/demo', async (req, res) => {
  const project = await createDemoProject(req.user, { built: false });
  res.status(201).json({ project: fullProject(project) });
});

router.get('/:id', async (req, res) => {
  res.json({ project: fullProject(await ownedProject(req, req.params.id)) });
});

router.patch('/:id', validate(z.object({
  name: z.string().trim().min(1).max(80).optional(),
  sampleData: z.boolean().optional(),
})), async (req, res) => {
  const project = await ownedProject(req, req.params.id);
  Object.assign(project, req.body);
  await project.save();
  res.json({ project: fullProject(project) });
});

router.delete('/:id', async (req, res) => {
  const project = await ownedProject(req, req.params.id);
  await project.deleteOne();
  res.json({ ok: true });
});

router.post('/:id/duplicate', async (req, res) => {
  const p = await ownedProject(req, req.params.id);
  const copy = await Project.create({
    owner: req.user._id, name: `${p.name} (copy)`, idea: p.idea, metadata: p.metadata, status: p.status,
    brief: p.brief, briefConfirmed: p.briefConfirmed, selectedTemplates: p.selectedTemplates,
    blend: p.blend, app: p.app, sampleData: p.sampleData,
  });
  res.status(201).json({ project: summary(copy) });
});

/** Preview HTML for the sandboxed iframe. */
router.get('/:id/preview', async (req, res) => {
  const project = await ownedProject(req, req.params.id);
  if (!project.app) throw new HttpError(400, 'Generate the app first');
  res.type('html').send(renderPreviewHtml(project.app, String(req.query.route || '/')));
});

router.post('/:id/undo', async (req, res) => {
  const project = await ownedProject(req, req.params.id);
  const snap = project.snapshots.pop();
  if (!snap) throw new HttpError(400, 'Nothing to undo');
  project.app = snap.app;
  logActivity(project, 'Code Assistant', `Reverted: ${snap.label}`);
  project.markModified('app');
  await project.save();
  res.json({ project: fullProject(project), reverted: snap.label });
});

export default router;
