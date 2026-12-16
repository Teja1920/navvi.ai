// Engine tests (no database needed): node --test src/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { builtinBrief, completeness } from '../services/briefEngine.js';
import { recommendTemplates } from '../services/recommend.js';
import { proposeBlend, mergeTemplates } from '../services/blendEngine.js';
import { buildApp } from '../services/generator.js';
import { applyTargetedEdit } from '../services/editEngine.js';
import { runChecks, fixIssue } from '../services/testRunner.js';
import { renderPreviewHtml } from '../services/renderer.js';
import { buildProjectFiles } from '../services/exporter.js';

const idea = 'I want to build a college event management platform where students can discover events and register online.';

function demo() {
  const project = { name: 'CampusConnect', idea, brief: builtinBrief(idea), testRuns: [] };
  const ids = ['event-management', 'saas-dashboard'];
  const proposal = proposeBlend(ids);
  const merged = mergeTemplates(ids, proposal.resolutions, []);
  project.app = buildApp({ project, merged });
  return { project, proposal, merged };
}

test('brief: CampusConnect idea produces a complete brief', () => {
  const b = builtinBrief(idea);
  assert.equal(b.name, 'CampusConnect');
  assert.ok(b.roles.some((r) => r.name === 'Student'));
  assert.ok(completeness(b).every((c) => c.ok));
});

test('recommend: event + dashboard templates rank first for CampusConnect', () => {
  const recs = recommendTemplates(builtinBrief(idea), idea);
  assert.equal(recs[0].id, 'event-management');
  assert.ok(recs.findIndex((r) => r.id === 'saas-dashboard') <= 2);
});

test('blend: detects duplicate /login route and shell conflict', () => {
  const { proposal } = demo();
  assert.ok(proposal.duplicates.some((d) => d.route === '/login'));
  assert.ok(proposal.conflicts.some((c) => c.id === 'shell'));
});

test('blend: every merged page is reachable', () => {
  const { project } = demo();
  const run = runChecks(project, project.app, {});
  assert.equal(run.checks.find((c) => c.id === 'navigation').status, 'Passed');
});

test('edit: hero height + emerald button only touches the hero', () => {
  const { project } = demo();
  const app = structuredClone(project.app);
  const hero = app.pages.find((p) => p.route === '/').sections.find((s) => s.type === 'Hero');
  const before = JSON.stringify(app.pages.find((p) => p.route === '/events'));
  return applyTargetedEdit(app, hero.id, 'Reduce the height of the hero section and change the main button colour to emerald green', 'PrimaryButton').then((r) => {
    assert.equal(r.changes.find((c) => c.key === 'buttonBg').to, '#10B981');
    assert.ok(hero.style.paddingY < 96);
    assert.equal(JSON.stringify(app.pages.find((p) => p.route === '/events')), before);
  });
});

test('tests: runtime check is Not Run until the preview loads (honest reporting)', () => {
  const { project } = demo();
  const run = runChecks(project, project.app, {});
  assert.equal(run.checks.find((c) => c.id === 'runtime').status, 'Not Run');
  assert.equal(run.checks.find((c) => c.id === 'syntax').status, 'Passed');
});

test('tests: broken link is detected and auto-fixed', () => {
  const { project } = demo();
  const s = project.app.pages[0].sections.find((x) => x.props.ctaHref);
  s.props.ctaHref = '/does-not-exist';
  const run = runChecks(project, project.app, {});
  const nav = run.checks.find((c) => c.id === 'navigation');
  assert.equal(nav.status, 'Failed');
  assert.ok(fixIssue(project.app, nav.issues[0]));
  assert.equal(runChecks(project, project.app, {}).checks.find((c) => c.id === 'navigation').status, 'Passed');
});

test('preview + export render for every page', () => {
  const { project } = demo();
  for (const p of project.app.pages) assert.match(renderPreviewHtml(project.app, p.route), /data-navvi-id/);
  const files = buildProjectFiles(project, project.app);
  assert.ok(files.some((f) => f.path === 'README.md'));
  assert.ok(files.some((f) => f.path === 'src/App.jsx'));
});
