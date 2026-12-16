/**
 * Testing & Issues (Prompts 9 & 24).
 * Every check below really executes against the generated app. A check is only reported
 * "Passed" when it ran and found no problems. Checks that cannot run report "Not Run".
 */
import { parse } from '@babel/parser';
import { KNOWN_SECTION_TYPES } from './renderer.js';
import { buildProjectFiles } from './exporter.js';

const STATUS = { PASSED: 'Passed', WARNING: 'Warning', FAILED: 'Failed', NOT_RUN: 'Not Run' };

function check(id, name, description, fn) {
  const started = Date.now();
  try {
    const { status, issues = [], note } = fn();
    return { id, name, description, status, issues, note, ms: Date.now() - started };
  } catch (err) {
    return { id, name, description, status: STATUS.FAILED, issues: [{ message: `Check crashed: ${err.message}`, fixable: false }], ms: Date.now() - started };
  }
}

export function runChecks(project, app, { runtimeErrors, previewLoaded } = {}) {
  const routes = new Set(app.pages.map((p) => p.route));
  const checks = [];

  checks.push(check('components', 'Missing components', 'Every section maps to a known component and every page has content.', () => {
    const issues = [];
    for (const p of app.pages) {
      if (!p.sections.length) issues.push({ message: `Page "${p.name}" has no sections`, page: p.route, fixable: true, fix: 'add-section' });
      for (const s of p.sections) {
        if (!KNOWN_SECTION_TYPES.includes(s.type)) issues.push({ message: `Unknown component "${s.type}" on ${p.name}`, page: p.route, target: s.id, fixable: true, fix: 'remove-section' });
      }
    }
    return { status: issues.length ? STATUS.FAILED : STATUS.PASSED, issues };
  }));

  checks.push(check('navigation', 'Broken navigation links', 'Nav items and buttons only point to pages that exist, and every page is reachable.', () => {
    const issues = [];
    for (const n of app.nav) if (!routes.has(n.route)) issues.push({ message: `Nav link "${n.label}" points to missing page ${n.route}`, fixable: true, fix: 'drop-nav', route: n.route });
    const reachable = new Set([app.pages[0].route, ...app.nav.map((n) => n.route)]);
    if (app.shell.navbar.props.showSignIn) reachable.add('/login');
    for (const p of app.pages) {
      for (const s of p.sections) {
        for (const key of ['ctaHref', 'secondaryHref']) {
          const href = s.props[key];
          if (href === undefined) continue;
          if (!routes.has(href)) issues.push({ message: `"${s.props[key.replace('Href', 'Label')] || key}" on ${p.name} links to missing page ${href}`, page: p.route, target: s.id, key, fixable: true, fix: 'retarget' });
          else reachable.add(href);
        }
      }
    }
    for (const p of app.pages) if (!reachable.has(p.route)) issues.push({ message: `Page "${p.name}" cannot be reached from navigation or links`, page: p.route, fixable: true, fix: 'add-nav', route: p.route });
    return { status: issues.length ? STATUS.FAILED : STATUS.PASSED, issues };
  }));

  checks.push(check('syntax', 'JSX / syntax validity', 'Exported React files are parsed with Babel to catch invalid JSX.', () => {
    const issues = [];
    const files = buildProjectFiles(project, app).filter((f) => f.path.endsWith('.jsx'));
    for (const f of files) {
      try { parse(f.content, { sourceType: 'module', plugins: ['jsx'] }); } catch (err) { issues.push({ message: `${f.path}: ${err.message}`, fixable: false }); }
    }
    return { status: issues.length ? STATUS.FAILED : STATUS.PASSED, issues, note: `${files.length} files parsed` };
  }));

  checks.push(check('overflow', 'Layout overflow', 'Detects content likely to overflow its container (oversized grids, very long unbroken text, extreme spacing).', () => {
    const issues = [];
    for (const p of app.pages) {
      for (const s of p.sections) {
        if (s.props.columns > 4) issues.push({ message: `${s.label} uses ${s.props.columns} columns; cards will be cramped below 1440px`, target: s.id, fixable: true, fix: 'columns' });
        for (const [k, v] of Object.entries(s.props)) {
          if (typeof v === 'string' && /\S{40,}/.test(v)) issues.push({ message: `${s.label}: "${k}" has a very long word that can overflow on mobile`, target: s.id, fixable: false });
        }
        if ((s.style?.paddingY ?? 0) > 160) issues.push({ message: `${s.label} has very tall padding (${s.style.paddingY}px)`, target: s.id, fixable: true, fix: 'padding' });
      }
    }
    return { status: issues.length ? STATUS.WARNING : STATUS.PASSED, issues };
  }));

  checks.push(check('responsive', 'Responsive breakpoints', 'Checks layouts at Desktop 1440px, Tablet 768px and Mobile 375px rules.', () => {
    const issues = [];
    for (const p of app.pages) {
      for (const s of p.sections) {
        if (s.type === 'DataTable' && (s.props.columns || []).length > 5) issues.push({ message: `${s.label} has ${s.props.columns.length} columns; it will scroll horizontally on mobile`, target: s.id, fixable: false });
        if (s.type === 'Hero' && (s.props.title || '').length > 90) issues.push({ message: `${s.label} title is long (${s.props.title.length} chars) and will wrap to many lines on mobile`, target: s.id, fixable: false });
        if (s.type === 'StatsRow' && (s.props.items || []).length > 4) issues.push({ message: `${s.label} has more than 4 stat cards`, target: s.id, fixable: false });
      }
    }
    return { status: issues.length ? STATUS.WARNING : STATUS.PASSED, issues, note: 'Grids collapse to 2 columns at 900px and 1 column at 560px' };
  }));

  checks.push(check('handlers', 'Interaction handlers', 'Buttons have a destination and forms have a submit action.', () => {
    const issues = [];
    for (const p of app.pages) {
      for (const s of p.sections) {
        if (s.props.ctaLabel && !s.props.ctaHref) issues.push({ message: `Button "${s.props.ctaLabel}" on ${p.name} has no action`, target: s.id, key: 'ctaHref', fixable: true, fix: 'retarget' });
        if (['RegistrationForm', 'LoginForm'].includes(s.type) && !s.props.submitLabel) issues.push({ message: `Form on ${p.name} has no submit button`, target: s.id, fixable: true, fix: 'submit' });
      }
    }
    return { status: issues.length ? STATUS.WARNING : STATUS.PASSED, issues };
  }));

  checks.push(check('runtime', 'Preview runtime errors', 'Errors captured from the sandboxed live preview.', () => {
    if (!previewLoaded) return { status: STATUS.NOT_RUN, note: 'Open the live preview first so runtime errors can be captured.' };
    const errs = runtimeErrors || [];
    return { status: errs.length ? STATUS.FAILED : STATUS.PASSED, issues: errs.map((e) => ({ message: e.message || String(e), fixable: false })) };
  }));

  const summary = {
    passed: checks.filter((c) => c.status === STATUS.PASSED).length,
    warnings: checks.filter((c) => c.status === STATUS.WARNING).length,
    failed: checks.filter((c) => c.status === STATUS.FAILED).length,
    notRun: checks.filter((c) => c.status === STATUS.NOT_RUN).length,
    total: checks.length,
  };
  return { checks, summary };
}

/** Deterministic fixes for issues flagged as fixable. Returns a description of the fix. */
export function fixIssue(app, issue) {
  const routes = app.pages.map((p) => p.route);
  const home = routes.includes('/') ? '/' : routes[0];
  const findSection = (id) => app.pages.flatMap((p) => p.sections).find((s) => s.id === id);
  switch (issue.fix) {
    case 'retarget': {
      const s = findSection(issue.target); if (!s) break;
      s.props[issue.key] = home; return `Pointed ${issue.key} on ${s.label} to ${home}`;
    }
    case 'drop-nav':
      app.nav = app.nav.filter((n) => routes.includes(n.route)); return `Removed nav links to missing pages`;
    case 'add-nav': {
      const p = app.pages.find((x) => x.route === issue.route); if (!p) break;
      app.nav.push({ label: p.name, route: p.route }); return `Added "${p.name}" to navigation`;
    }
    case 'remove-section':
      for (const p of app.pages) p.sections = p.sections.filter((s) => s.id !== issue.target);
      return 'Removed unknown component';
    case 'add-section': {
      const p = app.pages.find((x) => x.route === issue.page); if (!p) break;
      p.sections.push({ id: `${p.id}-cta-fix`, type: 'CTA', label: `${p.name}Page > CTA`, props: { title: p.name, text: 'Content coming soon.', ctaLabel: 'Back home', ctaHref: home }, style: { bg: app.theme.primary, text: '#FFFFFF', paddingY: 64, buttonBg: app.theme.accent, buttonText: app.theme.text, align: 'center' } });
      return `Added a placeholder section to ${p.name}`;
    }
    case 'columns': { const s = findSection(issue.target); if (!s) break; s.props.columns = 4; return `Reduced ${s.label} to 4 columns`; }
    case 'padding': { const s = findSection(issue.target); if (!s) break; s.style.paddingY = 96; return `Reduced ${s.label} padding to 96px`; }
    case 'submit': { const s = findSection(issue.target); if (!s) break; s.props.submitLabel = 'Submit'; return `Added a submit button to ${s.label}`; }
    default: break;
  }
  return null;
}
