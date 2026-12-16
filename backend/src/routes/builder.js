/**
 * AI pipeline endpoints (Prompt 29):
 * /api/brief, /api/templates, /api/blend, /api/generate, /api/edit-target, /api/test, /api/export
 */
import { Router } from 'express';
import { z } from 'zod';
import archiver from 'archiver';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { HttpError } from '../utils/httpError.js';
import { ownedProject, fullProject } from './projects.js';
import { TEMPLATES, getTemplate, toCard } from '../data/templates.js';
import { generateBrief, refineBrief, completeness, BriefSchema } from '../services/briefEngine.js';
import { recommendTemplates } from '../services/recommend.js';
import { proposeBlend, mergeTemplates } from '../services/blendEngine.js';
import { buildApp, DEFAULT_THEME, GENERATION_STAGES } from '../services/generator.js';
import { renderPreviewHtml } from '../services/renderer.js';
import { applyTargetedEdit, guessTarget } from '../services/editEngine.js';
import { runChecks, fixIssue } from '../services/testRunner.js';
import { buildProjectFiles } from '../services/exporter.js';
import { assertQuota, recordUsage, notify, logActivity, pushSnapshot } from '../services/usage.js';

const router = Router();
const projectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid project id');

/* ---------------- Templates (public catalogue) ---------------- */

router.get('/templates', (_req, res) => res.json({ templates: TEMPLATES.map(toCard) }));

router.get('/templates/:id', (req, res) => {
  const t = getTemplate(req.params.id);
  if (!t) throw new HttpError(404, 'Template not found');
  res.json({ template: t });
});

/** Interactive template preview (Screen 7) rendered with the default brand theme. */
router.get('/templates/:id/preview', (req, res) => {
  const t = getTemplate(req.params.id);
  if (!t) throw new HttpError(404, 'Template not found');
  const merged = mergeTemplates([t.id]);
  const app = buildApp({ project: { name: t.name, brief: { name: t.name } }, merged });
  res.type('html').send(renderPreviewHtml(app, String(req.query.route || app.pages[0].route)));
});

router.use(requireAuth);

router.post('/templates/recommend', validate(z.object({ projectId })), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  if (!project.brief) throw new HttpError(400, 'Generate a product brief first');
  res.json({ templates: recommendTemplates(project.brief, project.idea) });
});

/* ---------------- Product brief (Screen 5) ---------------- */

router.post('/brief', aiLimiter, validate(z.object({ projectId })), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  assertQuota(req.user);
  const run = await generateBrief(project.idea, project.metadata);
  project.brief = run.result;
  project.briefConfirmed = false;
  if (project.status === 'Draft') project.status = 'Brief';
  if (project.name.split(' ').length > 4 || !project.name) project.name = run.result.name;
  logActivity(project, 'Planner', 'Product brief generated', [`Engine: ${run.engine}`, run.note].filter(Boolean));
  await project.save();
  await recordUsage(req.user, 'brief', { project, engine: run.engine, ms: run.ms });
  await notify(req.user, 'success', 'Brief ready', `Your product brief for ${project.name} is ready to review.`, project);
  res.json({ project: fullProject(project), checklist: completeness(project.brief), engine: run.engine, note: run.note });
});

router.post('/brief/refine', aiLimiter, validate(z.object({ projectId, instruction: z.string().trim().min(3).max(1000) })), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  if (!project.brief) throw new HttpError(400, 'Generate a product brief first');
  assertQuota(req.user);
  const run = await refineBrief(project.brief, req.body.instruction);
  project.brief = run.result.brief;
  project.markModified('brief');
  logActivity(project, 'Planner', 'Brief refined', run.result.changes.length ? run.result.changes : ['No matching change found']);
  await project.save();
  await recordUsage(req.user, 'brief', { project, engine: run.engine, ms: run.ms });
  res.json({ project: fullProject(project), changes: run.result.changes, checklist: completeness(project.brief), engine: run.engine });
});

/** Save inline edits and/or confirm the brief. */
router.put('/brief', validate(z.object({ projectId, brief: BriefSchema, confirm: z.boolean().optional() })), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  project.brief = req.body.brief;
  project.markModified('brief');
  if (req.body.confirm) {
    const missing = completeness(req.body.brief).filter((c) => !c.ok);
    if (missing.length) throw new HttpError(400, 'Complete the brief before confirming', missing.map((m) => m.label));
    project.briefConfirmed = true;
    logActivity(project, 'Planner', 'Brief confirmed by user');
  }
  await project.save();
  res.json({ project: fullProject(project), checklist: completeness(project.brief) });
});

/* ---------------- Blend Studio (Screen 8) ---------------- */

const templateIds = z.array(z.string()).min(1).max(4);

router.post('/blend/propose', aiLimiter, validate(z.object({ projectId, templateIds })), async (req, res) => {
  await ownedProject(req, req.body.projectId);
  res.json({ proposal: proposeBlend(req.body.templateIds) });
});

/** Preview the merged sitemap for the current resolutions without saving. */
router.post('/blend/preview', validate(z.object({
  projectId, templateIds,
  resolutions: z.object({ duplicates: z.record(z.string()), conflicts: z.record(z.string()) }),
  excludedRoutes: z.array(z.string()).default([]),
})), async (req, res) => {
  await ownedProject(req, req.body.projectId);
  const merged = mergeTemplates(req.body.templateIds, req.body.resolutions, req.body.excludedRoutes);
  res.json({ sitemap: merged.sitemap, nav: merged.nav, shell: merged.shell });
});

router.post('/blend/apply', aiLimiter, validate(z.object({
  projectId, templateIds,
  resolutions: z.object({ duplicates: z.record(z.string()), conflicts: z.record(z.string()) }).default({ duplicates: {}, conflicts: {} }),
  excludedRoutes: z.array(z.string()).default([]),
})), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  assertQuota(req.user);
  const merged = mergeTemplates(req.body.templateIds, req.body.resolutions, req.body.excludedRoutes);
  project.selectedTemplates = req.body.templateIds;
  project.blend = { templateIds: req.body.templateIds, resolutions: req.body.resolutions, excludedRoutes: req.body.excludedRoutes, sitemap: merged.sitemap, appliedAt: new Date() };
  if (['Draft', 'Brief'].includes(project.status)) project.status = 'Blended';
  logActivity(project, 'Planner', req.body.templateIds.length > 1 ? 'Blend applied' : 'Template selected', merged.sitemap.map((s) => `${s.name} (${s.route}) from ${s.from}`));
  await project.save();
  await recordUsage(req.user, 'blend', { project });
  await notify(req.user, 'success', 'Blend applied', `${merged.sitemap.length} pages are ready for generation.`, project);
  res.json({ project: fullProject(project) });
});

router.post('/blend/reset', validate(z.object({ projectId })), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  project.blend = null;
  project.selectedTemplates = [];
  if (project.status === 'Blended') project.status = 'Brief';
  await project.save();
  res.json({ project: fullProject(project) });
});

/* ---------------- Generation (Screens 9 & 10) ---------------- */

const themeSchema = z.object({
  primary: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  canvas: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  text: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  font: z.enum(['Inter', 'Poppins', 'Roboto', 'system-ui']).optional(),
  radius: z.number().min(0).max(24).optional(),
}).default({});

router.post('/generate', aiLimiter, validate(z.object({ projectId, theme: themeSchema, sampleData: z.boolean().default(true), excludedRoutes: z.array(z.string()).default([]) })), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  if (!project.blend?.templateIds?.length) throw new HttpError(400, 'Choose or blend templates first');
  assertQuota(req.user);
  const started = Date.now();
  if (project.app) pushSnapshot(project, 'Before regeneration');
  const merged = mergeTemplates(project.blend.templateIds, project.blend.resolutions, [...(project.blend.excludedRoutes || []), ...req.body.excludedRoutes]);
  // Pages from the confirmed brief that no template covers get a starter page, so nothing in the brief is lost.
  const covered = new Set(merged.pages.map((p) => p.route));
  for (const bp of project.brief?.pages || []) {
    if (covered.has(bp.route) || req.body.excludedRoutes.includes(bp.route)) continue;
    merged.pages.push({
      name: bp.name, route: bp.route, from: 'brief', fromName: 'Product brief',
      sections: [
        { type: 'Hero', props: { title: bp.name, subtitle: bp.purpose, ctaLabel: 'Back to home', ctaHref: covered.has('/') ? '/' : merged.pages[0].route } },
        { type: 'CTA', props: { title: `${bp.name} is a starter page`, text: 'Select a section and describe what it should show.', ctaLabel: 'Explore', ctaHref: merged.nav[0]?.route || merged.pages[0].route } },
      ],
    });
  }
  project.app = buildApp({ project, merged, theme: { ...DEFAULT_THEME, ...req.body.theme }, useSampleData: req.body.sampleData });
  project.sampleData = req.body.sampleData;
  project.status = project.status === 'Exported' ? 'Exported' : 'Built';
  const stages = GENERATION_STAGES.map((s, i) => ({ ...s, status: 'Completed', details: [
    [`${project.app.pages.length} pages planned`, `Navigation: ${project.app.nav.map((n) => n.label).join(', ')}`],
    project.app.pages.map((p) => `${p.name}: ${p.sections.map((x) => x.type).join(', ')}`),
    [`${project.app.pages.length} page components`, `Shell: ${project.app.shell.navbar.type}`, req.body.sampleData ? 'Sample data loaded' : 'Empty data sources'],
    ['Live preview ready'],
  ][i] }));
  for (const s of stages) logActivity(project, s.role, s.title, s.details);
  project.markModified('app');
  await project.save();
  await recordUsage(req.user, 'generation', { project, ms: Date.now() - started });
  res.json({ project: fullProject(project), stages });
});

/* ---------------- Targeted editing (Screen 11) ---------------- */

router.post('/edit-target', aiLimiter, validate(z.object({
  projectId,
  targetId: z.string().max(120).optional(),
  route: z.string().max(200).optional(),
  part: z.string().max(60).nullable().optional(),
  instruction: z.string().trim().min(3).max(500),
})), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  if (!project.app) throw new HttpError(400, 'Generate the app first');
  assertQuota(req.user);
  const app = structuredClone(project.app);
  const targetId = req.body.targetId || guessTarget(app, req.body.route || '/', req.body.instruction);
  const result = await applyTargetedEdit(app, targetId, req.body.instruction, req.body.part);
  if (result.changes.length) {
    pushSnapshot(project, `Edit ${result.target.label}: ${req.body.instruction.slice(0, 60)}`);
    project.app = app;
    project.markModified('app');
    logActivity(project, 'Code Assistant', `Targeted edit on ${result.target.label}`, [
      `File: ${result.target.file}`,
      ...result.changes.map((c) => `${c.scope}.${c.key}: ${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}`),
    ]);
    await project.save();
    await recordUsage(req.user, 'edit', { project, engine: result.engine });
    await notify(req.user, 'success', 'Targeted edit saved', result.explanation, project);
  } else {
    logActivity(project, 'Code Assistant', `No change applied to ${result.target.label}`, [req.body.instruction], 'Needs Review');
    await project.save();
  }
  res.json({ project: fullProject(project), edit: result });
});

/* ---------------- Testing (Screen 13) ---------------- */

router.post('/test', validate(z.object({
  projectId,
  previewLoaded: z.boolean().default(false),
  runtimeErrors: z.array(z.object({ message: z.string().max(1000) })).max(50).default([]),
})), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  if (!project.app) throw new HttpError(400, 'Generate the app first');
  const result = runChecks(project, project.app, req.body);
  project.testRuns.push({ at: new Date(), summary: result.summary, checks: result.checks });
  if (project.testRuns.length > 20) project.testRuns = project.testRuns.slice(-20);
  logActivity(project, 'Testing', 'Checks executed', [`${result.summary.passed} passed`, `${result.summary.warnings} warnings`, `${result.summary.failed} failed`, `${result.summary.notRun} not run`], result.summary.failed ? 'Needs Review' : 'Completed');
  await project.save();
  if (result.summary.failed || result.summary.warnings) {
    await notify(req.user, 'warning', 'Tests found issues', `${result.summary.failed} failed, ${result.summary.warnings} warnings in ${project.name}.`, project);
  }
  res.json({ run: project.testRuns[project.testRuns.length - 1], project: fullProject(project) });
});

router.post('/test/fix', aiLimiter, validate(z.object({ projectId, checkId: z.string(), issueIndex: z.number().int().min(0) })), async (req, res) => {
  const project = await ownedProject(req, req.body.projectId);
  const run = project.testRuns[project.testRuns.length - 1];
  const issue = run?.checks?.find((c) => c.id === req.body.checkId)?.issues?.[req.body.issueIndex];
  if (!issue) throw new HttpError(404, 'Issue not found. Run the tests again.');
  if (!issue.fixable) throw new HttpError(400, 'This issue needs a manual change');
  const app = structuredClone(project.app);
  const description = fixIssue(app, issue);
  if (!description) throw new HttpError(400, 'Could not apply an automatic fix');
  pushSnapshot(project, `Fix: ${issue.message.slice(0, 60)}`);
  project.app = app;
  project.markModified('app');
  logActivity(project, 'Debugger', 'Fixed issue', [issue.message, description]);
  // Re-run checks so the reported status reflects the fixed app
  const rerun = runChecks(project, project.app, { previewLoaded: false });
  project.testRuns.push({ at: new Date(), summary: rerun.summary, checks: rerun.checks });
  await project.save();
  res.json({ fix: description, run: project.testRuns[project.testRuns.length - 1], project: fullProject(project) });
});

/* ---------------- Export (Screen 14) ---------------- */

function readiness(project) {
  const last = project.testRuns[project.testRuns.length - 1];
  const items = [];
  if (!last) items.push({ level: 'warning', message: 'Tests have not been run on this version.' });
  else {
    if (last.summary.failed) items.push({ level: 'error', message: `${last.summary.failed} check(s) failed in the last test run.` });
    if (last.summary.warnings) items.push({ level: 'warning', message: `${last.summary.warnings} unresolved warning(s).` });
    if (last.summary.notRun) items.push({ level: 'info', message: `${last.summary.notRun} check(s) were not run.` });
    if (new Date(last.at) < new Date(project.updatedAt) - 1000 && project.snapshots.length && new Date(project.snapshots[project.snapshots.length - 1].at) > new Date(last.at)) {
      items.push({ level: 'warning', message: 'The app changed after the last test run.' });
    }
  }
  if (project.app?.usesSampleData) items.push({ level: 'info', message: 'The app uses placeholder sample data.' });
  items.push({ level: 'info', message: 'Forms and sign-in are simulated in this frontend prototype.' });
  return items;
}

router.get('/export/:projectId/files', async (req, res) => {
  const project = await ownedProject(req, req.params.projectId);
  if (!project.app) throw new HttpError(400, 'Generate the app first');
  res.json({ files: buildProjectFiles(project, project.app), readiness: readiness(project) });
});

router.get('/export/:projectId/zip', async (req, res) => {
  const project = await ownedProject(req, req.params.projectId);
  if (!project.app) throw new HttpError(400, 'Generate the app first');
  const files = buildProjectFiles(project, project.app);
  const folder = (project.app.name || 'navvi-app').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  res.attachment(`${folder}.zip`);
  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.on('error', (err) => { console.error('[export]', err); res.destroy(err); });
  archive.pipe(res);
  for (const f of files) archive.append(f.content, { name: `${folder}/${f.path}` });
  await archive.finalize();
  project.status = 'Exported';
  logActivity(project, 'Code Assistant', 'Project exported as ZIP', [`${files.length} files`]);
  await project.save();
  await recordUsage(req.user, 'export', { project });
  await notify(req.user, 'success', 'Export complete', `${project.name} was downloaded as a ZIP.`, project);
});

export default router;
