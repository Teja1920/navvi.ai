/**
 * Blend Studio merge engine (Prompts 5 & 13).
 * - Detects duplicate routes and overlapping shell components.
 * - Proposes retention rules (which template supplies the layout shell vs feature modules).
 * - Produces a merged sitemap and a navigation where every page stays reachable.
 * Nothing is merged until the user approves the proposal (human-in-the-loop).
 */
import { getTemplate } from '../data/templates.js';
import { HttpError } from '../utils/httpError.js';

export function loadTemplates(ids) {
  const templates = [...new Set(ids)].map((id) => {
    const t = getTemplate(id);
    if (!t) throw new HttpError(400, `Unknown template: ${id}`);
    return t;
  });
  return templates;
}

export function proposeBlend(templateIds) {
  const templates = loadTemplates(templateIds);
  if (templates.length < 2) throw new HttpError(400, 'Select at least 2 templates to blend');

  // 1. Duplicate routes
  const byRoute = new Map();
  for (const t of templates) {
    for (const p of t.pages) {
      if (!byRoute.has(p.route)) byRoute.set(p.route, []);
      byRoute.get(p.route).push({ templateId: t.id, templateName: t.name, pageName: p.name });
    }
  }
  const duplicates = [...byRoute.entries()]
    .filter(([, c]) => c.length > 1)
    .map(([route, candidates]) => ({ route, candidates, keep: candidates[0].templateId }));

  // 2. Component / shell conflicts
  const conflicts = [];
  const layouts = [...new Set(templates.map((t) => t.layout))];
  const publicTemplate = templates.find((t) => t.layout === 'topnav') || templates[0];
  if (layouts.length > 1) {
    conflicts.push({
      id: 'shell',
      kind: 'Layout shell',
      description: 'Templates use different navigation shells (top Navbar vs side Sidebar). Only one shell can wrap the app.',
      options: templates.map((t) => ({ value: t.id, label: `${t.name} ${t.layout === 'sidebar' ? 'Sidebar' : 'Navbar'}` })),
      choice: publicTemplate.id,
    });
  } else {
    conflicts.push({
      id: 'shell',
      kind: 'Navbar',
      description: 'Both templates ship a top Navbar. Keep one navbar and merge its links.',
      options: templates.map((t) => ({ value: t.id, label: `${t.name} Navbar` })),
      choice: publicTemplate.id,
    });
  }
  const withFooter = templates.filter((t) => t.components.includes('Footer'));
  if (withFooter.length > 1) {
    conflicts.push({
      id: 'footer',
      kind: 'Footer',
      description: 'Multiple footers detected. Keep a single footer.',
      options: withFooter.map((t) => ({ value: t.id, label: `${t.name} Footer` })),
      choice: withFooter[0].id,
    });
  }
  const dataKeys = new Map();
  for (const t of templates) for (const k of Object.keys(t.sampleData)) dataKeys.set(k, [...(dataKeys.get(k) || []), t]);
  for (const [key, owners] of dataKeys) {
    if (owners.length > 1) {
      conflicts.push({
        id: `data:${key}`,
        kind: 'Data provider',
        description: `Both templates provide a "${key}" data source. Choose which sample data powers the merged app.`,
        options: owners.map((t) => ({ value: t.id, label: `${t.name} ${key}` })),
        choice: owners[0].id,
      });
    }
  }

  const retentionRules = [
    `${publicTemplate.name} supplies the layout shell and public pages.`,
    ...templates.filter((t) => t !== publicTemplate).map((t) => `${t.name} supplies feature modules (${t.pages.filter((p) => !byRoute.get(p.route).some((c) => c.templateId === publicTemplate.id)).map((p) => p.name).join(', ') || 'shared pages only'}).`),
  ];

  const resolutions = defaultResolutions({ duplicates, conflicts });
  const merged = mergeTemplates(templateIds, resolutions, []);

  return {
    sources: templates.map((t) => ({
      id: t.id, name: t.name, layout: t.layout, components: t.components,
      pages: t.pages.map((p) => ({ name: p.name, route: p.route })),
    })),
    duplicates,
    conflicts,
    retentionRules,
    retained: merged.pages.map((p) => `${p.name} (${p.route}) from ${p.fromName}`),
    resolutions,
    sitemap: merged.sitemap,
    nav: merged.nav,
    shell: merged.shell,
  };
}

export function defaultResolutions({ duplicates, conflicts }) {
  return {
    duplicates: Object.fromEntries(duplicates.map((d) => [d.route, d.keep])),
    conflicts: Object.fromEntries(conflicts.map((c) => [c.id, c.choice])),
  };
}

/**
 * Merge templates using the user's resolutions.
 * @param {string[]} templateIds
 * @param {{duplicates: Record<string,string>, conflicts: Record<string,string>}} resolutions
 * @param {string[]} excludedRoutes routes the user unticked
 */
export function mergeTemplates(templateIds, resolutions = { duplicates: {}, conflicts: {} }, excludedRoutes = []) {
  const templates = loadTemplates(templateIds);
  const shellOwner = getTemplate(resolutions.conflicts?.shell) || templates.find((t) => t.layout === 'topnav') || templates[0];

  const pages = [];
  const seen = new Set();
  for (const t of templates) {
    for (const p of t.pages) {
      const keepFrom = resolutions.duplicates?.[p.route];
      if (keepFrom && keepFrom !== t.id) continue;
      if (seen.has(p.route) || excludedRoutes.includes(p.route)) continue;
      seen.add(p.route);
      pages.push({ ...structuredClone(p), from: t.id, fromName: t.name });
    }
  }
  if (!pages.length) throw new HttpError(400, 'The blend has no pages left. Include at least one page.');

  // Merged sample data, honouring data-provider choices
  const sampleData = {};
  for (const t of templates) {
    for (const [k, v] of Object.entries(t.sampleData)) {
      const choice = resolutions.conflicts?.[`data:${k}`];
      if (!sampleData[k] || choice === t.id) sampleData[k] = structuredClone(v);
    }
  }

  // Fix links that point to pages that are no longer in the blend
  const routes = new Set(pages.map((p) => p.route));
  const home = routes.has('/') ? '/' : pages[0].route;
  for (const p of pages) {
    for (const s of p.sections) {
      for (const key of ['ctaHref', 'secondaryHref']) {
        if (s.props[key] && !routes.has(s.props[key])) s.props[key] = home;
      }
    }
  }

  const nav = buildNav(pages);
  return {
    shell: { layout: shellOwner.layout, from: shellOwner.id },
    footerFrom: resolutions.conflicts?.footer || null,
    pages,
    sampleData,
    nav,
    sitemap: pages.map((p) => ({ name: p.name, route: p.route, from: p.fromName, inNav: nav.some((n) => n.route === p.route) })),
  };
}

/**
 * Navigation generator: primary pages go in the nav; detail/form pages that are reachable
 * through in-page links stay out of it. Any page that would be unreachable is added to the nav.
 */
export function buildNav(pages) {
  const secondary = /detail|register|^book$|login/i;
  const nav = pages.filter((p) => !secondary.test(p.name)).map((p) => ({ label: p.name, route: p.route }));
  const reachable = new Set(nav.map((n) => n.route));
  let grew = true;
  while (grew) {
    grew = false;
    for (const p of pages) {
      if (!reachable.has(p.route)) continue;
      for (const s of p.sections) {
        for (const href of [s.props.ctaHref, s.props.secondaryHref]) {
          if (href && !reachable.has(href)) { reachable.add(href); grew = true; }
        }
      }
    }
  }
  for (const p of pages) {
    if (!reachable.has(p.route) && !/login/i.test(p.name)) nav.push({ label: p.name, route: p.route });
  }
  return nav;
}
