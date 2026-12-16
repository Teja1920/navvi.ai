/**
 * Generation pipeline (Prompt 6/10): Planner -> UI Builder -> Code Assistant -> Preview Ready.
 * Produces a component tree (the single source of truth). The preview HTML and the
 * exported React files are both rendered from this tree.
 */
import { buildNav } from './blendEngine.js';

export const DEFAULT_THEME = {
  primary: '#113D2F',
  primaryAlt: '#144536',
  accent: '#34D399',
  accentSoft: '#6EE7B7',
  surface: '#ECFDF5',
  canvas: '#F7F9F7',
  text: '#1C2421',
  muted: '#374151',
  radius: 12,
  font: 'Inter',
};

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'home';

export function defaultStyle(type, theme) {
  switch (type) {
    case 'Hero': return { bg: theme.surface, text: theme.text, paddingY: 96, buttonBg: theme.primary, buttonText: '#FFFFFF', align: 'center' };
    case 'CTA': return { bg: theme.primary, text: '#FFFFFF', paddingY: 64, buttonBg: theme.accent, buttonText: theme.text, align: 'center' };
    case 'StatsRow': return { bg: theme.canvas, text: theme.text, paddingY: 24 };
    default: return { bg: theme.canvas, text: theme.text, paddingY: 48, buttonBg: theme.primary, buttonText: '#FFFFFF', align: 'left' };
  }
}

/**
 * @param {object} opts
 * @param {object} opts.project     Project document (brief, name)
 * @param {object} opts.merged      Output of mergeTemplates() (pages, sampleData, shell, nav)
 * @param {object} [opts.theme]
 * @param {boolean} [opts.useSampleData]
 */
export function buildApp({ project, merged, theme = {}, useSampleData = true }) {
  const t = { ...DEFAULT_THEME, ...theme };
  const appName = project.brief?.name || project.name;
  const pages = merged.pages.map((p) => {
    const pageSlug = slug(p.name);
    return {
      id: `page-${pageSlug}`,
      name: p.name,
      route: p.route,
      from: p.fromName,
      sections: p.sections.map((s, i) => ({
        id: `${pageSlug}-${s.type.toLowerCase()}-${i + 1}`,
        type: s.type,
        label: `${p.name.replace(/\s+/g, '')}Page > ${s.type}`,
        props: personalise(structuredClone(s.props), s.type, p.route, project),
        style: defaultStyle(s.type, t),
      })),
    };
  });

  // Prefer the brief's order: pages named in the brief come first.
  const order = (project.brief?.pages || []).map((p) => p.route);
  pages.sort((a, b) => rank(order, a.route) - rank(order, b.route));

  return {
    name: appName,
    theme: t,
    shell: {
      layout: merged.shell.layout,
      navbar: { id: 'shell-navbar', type: merged.shell.layout === 'sidebar' ? 'Sidebar' : 'Navbar', label: `AppShell > ${merged.shell.layout === 'sidebar' ? 'Sidebar' : 'Navbar'}`, props: { brand: appName, showSignIn: pages.some((p) => p.route === '/login') }, style: { bg: merged.shell.layout === 'sidebar' ? t.primary : '#FFFFFF', text: merged.shell.layout === 'sidebar' ? '#FFFFFF' : t.text, buttonBg: t.primary, buttonText: '#FFFFFF' } },
      footer: { id: 'shell-footer', type: 'Footer', label: 'AppShell > Footer', props: { text: `© ${new Date().getFullYear()} ${appName}. Built with navvi.ai` }, style: { bg: t.primary, text: '#FFFFFF', paddingY: 32 } },
    },
    nav: buildNav(merged.pages),
    pages,
    data: useSampleData ? merged.sampleData : emptyData(merged.sampleData),
    usesSampleData: useSampleData,
    generatedAt: new Date().toISOString(),
  };
}

const rank = (order, route) => { const i = order.indexOf(route); return i === -1 ? 999 : i; };

function emptyData(sample) {
  return Object.fromEntries(Object.keys(sample).map((k) => [k, []]));
}

function personalise(props, type, route, project) {
  const name = project.brief?.name || project.name;
  if (type === 'Hero' && route === '/') {
    props.title = project.brief?.overview ? `${name}: ${shortPitch(project)}` : props.title;
  }
  if (type === 'LoginForm') props.title = `Sign in to ${name}`;
  return props;
}

function shortPitch(project) {
  const idea = project.idea || '';
  const m = idea.match(/where\s+(.+?)(?:\.|$)/i);
  if (m) return m[1].charAt(0).toUpperCase() + m[1].slice(1);
  return 'From idea to product';
}

export const GENERATION_STAGES = [
  { role: 'Planner', title: 'Planned pages and navigation' },
  { role: 'UI Builder', title: 'Built page layouts from template blocks' },
  { role: 'Code Assistant', title: 'Generated React components and sample data' },
  { role: 'Testing', title: 'Preview ready' },
];
