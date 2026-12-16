// Template catalogue tests (no database needed): node --test src/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES, getTemplate, toCard, COMPONENT_CATALOG } from '../data/templates.js';
import { MORE_TEMPLATES } from '../data/moreTemplates.js';
import { builtinBrief } from '../services/briefEngine.js';
import { recommendTemplates } from '../services/recommend.js';
import { proposeBlend, mergeTemplates } from '../services/blendEngine.js';
import { buildApp } from '../services/generator.js';
import { applyTargetedEdit } from '../services/editEngine.js';
import { runChecks } from '../services/testRunner.js';
import { renderPreviewHtml, KNOWN_SECTION_TYPES } from '../services/renderer.js';
import { buildProjectFiles } from '../services/exporter.js';

const REQUIRED = ['id', 'name', 'category', 'layout', 'description', 'tags', 'features', 'components', 'thumbnail', 'pages', 'sampleData'];
const THUMB_BLOCKS = new Set(['hero', 'cards', 'stats', 'chart', 'table', 'feed']);

const ideas = {
  'ecommerce-store': 'An online clothing store where shoppers can browse products and check out.',
  'restaurant-ordering': 'A restaurant website where diners can see the menu, order food and reserve a table.',
  'portfolio-showcase': 'A personal portfolio website to showcase my design projects and get freelance clients.',
  'blog-magazine': 'A blog where writers publish articles and readers subscribe to a newsletter.',
  'online-courses': 'An online course platform where learners enrol in courses and track lesson progress.',
  'fitness-tracker': 'A fitness app to log gym workouts, count calories and follow training plans.',
  'real-estate-listings': 'A real estate site listing apartments and properties for rent or sale.',
  'job-board': 'A job portal where candidates apply for jobs and employers post openings.',
  'healthcare-clinic': 'A clinic website where patients find doctors and book appointments.',
  'nonprofit-donations': 'An NGO website to collect donations for campaigns and sign up volunteers.',
};

function build(ids, idea = 'Prototype app') {
  const project = { name: 'Demo', idea, brief: builtinBrief(idea), testRuns: [] };
  const resolutions = ids.length > 1 ? proposeBlend(ids).resolutions : { duplicates: {}, conflicts: {} };
  const merged = mergeTemplates(ids, resolutions, []);
  project.app = buildApp({ project, merged });
  return project;
}

test('catalogue: ids are unique and original templates are still first', () => {
  const ids = TEMPLATES.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids.slice(0, 4), ['event-management', 'booking-platform', 'saas-dashboard', 'community-platform']);
  assert.equal(TEMPLATES.length, 4 + MORE_TEMPLATES.length);
  assert.ok(MORE_TEMPLATES.length >= 8);
});

for (const t of MORE_TEMPLATES) {
  test(`${t.id}: schema matches the registry`, () => {
    for (const k of REQUIRED) assert.ok(t[k] !== undefined, `missing ${k}`);
    assert.ok(['topnav', 'sidebar'].includes(t.layout));
    assert.ok(t.thumbnail.blocks.every((b) => THUMB_BLOCKS.has(b)));
    assert.ok(t.components.every((c) => COMPONENT_CATALOG.includes(c)), 'unknown component in catalogue list');
    const routes = t.pages.map((p) => p.route);
    assert.equal(new Set(routes).size, routes.length, 'duplicate route');
    for (const p of t.pages) {
      for (const s of p.sections) {
        assert.ok(KNOWN_SECTION_TYPES.includes(s.type), `unknown section ${s.type}`);
        if (s.props.dataKey) assert.ok(t.sampleData[s.props.dataKey], `missing sample data "${s.props.dataKey}"`);
        for (const key of ['ctaHref', 'secondaryHref']) if (s.props[key]) assert.ok(routes.includes(s.props[key]), `${p.name} ${key} -> ${s.props[key]}`);
      }
    }
    assert.equal(toCard(t).pageCount, t.pages.length);
    assert.equal(getTemplate(t.id), t);
  });

  test(`${t.id}: generate, preview, checks and export all pass`, () => {
    const project = build([t.id]);
    const run = runChecks(project, project.app, {});
    for (const id of ['components', 'navigation', 'syntax']) assert.equal(run.checks.find((c) => c.id === id).status, 'Passed', `${id}: ${JSON.stringify(run.checks.find((c) => c.id === id).issues)}`);
    for (const p of project.app.pages) {
      const html = renderPreviewHtml(project.app, p.route);
      assert.match(html, /data-navvi-id/);
      assert.doesNotMatch(html, /NaN|undefined/);
    }
    const files = buildProjectFiles(project, project.app);
    assert.ok(files.some((f) => f.path === 'src/App.jsx'));
    assert.ok(files.some((f) => f.path === 'src/data/sampleData.json'));
  });

  test(`${t.id}: recommended first for a matching idea`, () => {
    const idea = ideas[t.id];
    const recs = recommendTemplates(builtinBrief(idea), idea);
    assert.equal(recs[0].id, t.id, `got ${recs.slice(0, 3).map((r) => `${r.id}:${r.match.score}`).join(', ')}`);
  });
}

test('blend: new template blends with an existing one and stays navigable', () => {
  const project = build(['ecommerce-store', 'saas-dashboard'], ideas['ecommerce-store']);
  const run = runChecks(project, project.app, {});
  assert.equal(run.checks.find((c) => c.id === 'navigation').status, 'Passed');
  assert.equal(run.checks.find((c) => c.id === 'syntax').status, 'Passed');
  assert.ok(project.app.pages.some((p) => p.route === '/shop'));
  assert.ok(project.app.pages.some((p) => p.route === '/dashboard'));
});

test('blend: two new templates (clinic + booking) resolve duplicate /login', () => {
  const proposal = proposeBlend(['healthcare-clinic', 'booking-platform']);
  assert.ok(proposal.duplicates.some((d) => d.route === '/login'));
  const project = build(['healthcare-clinic', 'booking-platform']);
  assert.equal(runChecks(project, project.app, {}).checks.find((c) => c.id === 'navigation').status, 'Passed');
});

test('edit: targeted edit works on a new template hero', async () => {
  const project = build(['restaurant-ordering'], ideas['restaurant-ordering']);
  const hero = project.app.pages.find((p) => p.route === '/').sections.find((s) => s.type === 'Hero');
  const r = await applyTargetedEdit(project.app, hero.id, 'Change the main button colour to emerald green', 'PrimaryButton');
  assert.equal(r.changes.find((c) => c.key === 'buttonBg').to, '#10B981');
});

test('brief: existing CampusConnect idea is unchanged by the new domains', () => {
  const b = builtinBrief('I want to build a college event management platform where students can discover events and register online.');
  assert.equal(b.name, 'CampusConnect');
  assert.deepEqual(b.pages.map((p) => p.route), ['/', '/events', '/events/detail', '/register', '/dashboard', '/analytics', '/login']);
});
