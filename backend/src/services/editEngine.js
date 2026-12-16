/**
 * Targeted AI editing (Prompts 7 & 20).
 * Only the selected component node is sent to the AI and only that node is patched.
 * Every patch is structurally validated before it is accepted.
 */
import { z } from 'zod';
import { runTask, structured } from './ai.js';
import { HttpError } from '../utils/httpError.js';

const COLORS = {
  'emerald green': '#10B981', emerald: '#10B981', green: '#16A34A', 'forest green': '#113D2F', 'deep green': '#113D2F', forest: '#113D2F',
  mint: '#6EE7B7', teal: '#0D9488', blue: '#2563EB', navy: '#1E3A8A', indigo: '#4F46E5', purple: '#7C3AED', violet: '#7C3AED',
  pink: '#DB2777', red: '#DC2626', orange: '#EA580C', amber: '#F59E0B', yellow: '#FACC15', black: '#111827', white: '#FFFFFF',
  gray: '#6B7280', grey: '#6B7280', charcoal: '#1C2421', 'off-white': '#F7F9F7', cream: '#FFFBEB',
};
const HEX = /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/i;
const isColor = (v) => typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);

function findColor(text) {
  const hex = text.match(HEX);
  if (hex) return hex[0].toUpperCase();
  const names = Object.keys(COLORS).sort((a, b) => b.length - a.length);
  const name = names.find((n) => new RegExp(`\\b${n}\\b`, 'i').test(text));
  return name ? COLORS[name] : null;
}

function readableTextOn(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#1C2421' : '#FFFFFF';
}

/** Find a node anywhere in the app (page sections + shell). */
export function locateNode(app, id) {
  for (const page of app.pages) {
    const idx = page.sections.findIndex((s) => s.id === id);
    if (idx !== -1) return { node: page.sections[idx], page, file: `src/pages/${page.name.replace(/\s+/g, '')}Page.jsx` };
  }
  if (app.shell.navbar.id === id) return { node: app.shell.navbar, page: null, file: `src/components/${app.shell.navbar.type}.jsx` };
  if (app.shell.footer.id === id) return { node: app.shell.footer, page: null, file: 'src/components/Footer.jsx' };
  return null;
}

/** When the chat names a component ("make the hero shorter") instead of clicking it. */
export function guessTarget(app, route, instruction) {
  const page = app.pages.find((p) => p.route === route) || app.pages[0];
  const text = instruction.toLowerCase();
  if (/\b(nav|navbar|header|menu|sidebar)\b/.test(text)) return app.shell.navbar.id;
  if (/\bfooter\b/.test(text)) return app.shell.footer.id;
  const typeWords = { Hero: /hero|banner|headline/, CardFeed: /card|feed|list|events/, FeatureGrid: /feature/, RegistrationForm: /form|register/, StatsRow: /stat|kpi/, AnalyticsChart: /chart|graph/, DataTable: /table/, CTA: /cta|call to action/ };
  for (const s of page.sections) if (typeWords[s.type]?.test(text)) return s.id;
  return page.sections[0]?.id;
}

function builtinEdit(node, instruction, part) {
  const props = structuredClone(node.props);
  const style = structuredClone(node.style || {});
  const changes = [];
  const set = (scope, obj, key, value) => {
    if (obj[key] === value) return;
    changes.push({ scope, key, from: obj[key] ?? null, to: value });
    obj[key] = value;
  };

  const clauses = instruction.split(/\s*(?:,|;|\band\b|\bthen\b)\s*/i).filter(Boolean);
  for (const c of clauses) {
    let m;
    const color = findColor(c);
    if (/(reduce|decrease|smaller|shorter|less|shrink|compact).*(height|padding|tall|space)|(height|padding).*(reduce|smaller|less|shorter)/i.test(c)) {
      set('style', style, 'paddingY', Math.max(16, Math.round((style.paddingY ?? 48) * 0.6)));
    } else if (/(increase|bigger|taller|more|larger|expand).*(height|padding|space)|(height|padding).*(increase|bigger|more|taller)/i.test(c)) {
      set('style', style, 'paddingY', Math.min(200, Math.round((style.paddingY ?? 48) * 1.4)));
    } else if ((m = c.match(/(?:title|heading|headline)\s+(?:to|as|=|:)\s*["“']?(.+?)["”']?\s*$/i)) && 'title' in props) {
      set('props', props, 'title', m[1]);
    } else if ((m = c.match(/(?:subtitle|tagline|subheading)\s+(?:to|as|=|:)\s*["“']?(.+?)["”']?\s*$/i)) && 'subtitle' in props) {
      set('props', props, 'subtitle', m[1]);
    } else if ((m = c.match(/(?:button|cta)\s+(?:text|label)\s+(?:to|as|=|:)\s*["“']?(.+?)["”']?\s*$/i))) {
      const key = 'ctaLabel' in props ? 'ctaLabel' : 'submitLabel' in props ? 'submitLabel' : null;
      if (key) set('props', props, key, m[1]);
    } else if ((m = c.match(/(\d)\s*columns?/i)) && 'columns' in props) {
      set('props', props, 'columns', Math.min(6, Math.max(1, Number(m[1]))));
    } else if (/\bcent(er|re)\b/i.test(c)) {
      set('style', style, 'align', 'center');
    } else if (/\bleft[- ]?align|align(ed)? left\b/i.test(c)) {
      set('style', style, 'align', 'left');
    } else if (color) {
      const wantsButton = /button|cta|btn/i.test(c) || (part && /Button/.test(part) && !/background|bg|text colou?r/i.test(c));
      if (wantsButton) {
        set('style', style, 'buttonBg', color);
        set('style', style, 'buttonText', readableTextOn(color));
      } else if (/text|font/i.test(c)) {
        set('style', style, 'text', color);
      } else {
        set('style', style, 'bg', color);
        set('style', style, 'text', readableTextOn(color));
      }
    }
  }
  return {
    props, style, changes,
    explanation: changes.length
      ? `Updated ${changes.length} ${changes.length === 1 ? 'property' : 'properties'} on ${node.label || node.type} only. Surrounding layout was not touched.`
      : `I could not map "${instruction}" to a change on ${node.label || node.type}. Try e.g. "reduce the height", "make the button emerald green" or "change the title to ...".`,
  };
}

const PatchSchema = z.object({
  propChanges: z.array(z.object({ key: z.string(), value: z.string() })),
  styleChanges: z.array(z.object({ key: z.enum(['bg', 'text', 'paddingY', 'buttonBg', 'buttonText', 'align']), value: z.string() })),
  explanation: z.string(),
});

async function aiEdit(node, instruction, part, theme) {
  const out = await structured({
    role: 'Code Assistant',
    prompt: `You are patching ONE component of a generated app. Only change what the instruction asks.
Component (JSON): ${JSON.stringify({ type: node.type, label: node.label, props: node.props, style: node.style })}
Selected part: ${part || 'whole component'}
Design tokens: ${JSON.stringify(theme)}
Instruction: """${instruction}"""
Rules: colours are 6-digit hex; paddingY is a number of pixels between 16 and 200; align is "left" or "center".
Only change existing string props (never add new keys). Return empty arrays if the instruction does not apply.`,
    schema: PatchSchema,
  });
  const props = structuredClone(node.props);
  const style = structuredClone(node.style || {});
  const changes = [];
  for (const { key, value } of out.propChanges) {
    if (typeof props[key] === 'string' && props[key] !== value) { changes.push({ scope: 'props', key, from: props[key], to: value }); props[key] = value; }
  }
  for (const { key, value } of out.styleChanges) {
    const v = key === 'paddingY' ? Math.max(16, Math.min(200, Number(value) || style.paddingY || 48)) : value;
    if (style[key] !== v) { changes.push({ scope: 'style', key, from: style[key] ?? null, to: v }); style[key] = v; }
  }
  return { props, style, changes, explanation: out.explanation };
}

/** Structural validation: same keys and types as before, valid style values. */
export function validatePatch(before, after) {
  const problems = [];
  for (const [k, v] of Object.entries(before.props)) {
    if (!(k in after.props)) problems.push(`prop "${k}" was removed`);
    else if (typeof after.props[k] !== typeof v) problems.push(`prop "${k}" changed type`);
  }
  for (const k of ['bg', 'text', 'buttonBg', 'buttonText']) {
    if (after.style[k] !== undefined && !isColor(after.style[k])) problems.push(`style "${k}" is not a valid colour`);
  }
  if (after.style.paddingY !== undefined && !(Number.isFinite(after.style.paddingY) && after.style.paddingY >= 0)) problems.push('paddingY must be a number');
  if (after.style.align && !['left', 'center'].includes(after.style.align)) problems.push('align must be left or center');
  return problems;
}

export async function applyTargetedEdit(app, targetId, instruction, part) {
  const loc = locateNode(app, targetId);
  if (!loc) throw new HttpError(404, 'Selected element was not found in the current app');
  const before = structuredClone(loc.node);
  const run = await runTask({
    role: 'Code Assistant',
    ai: () => aiEdit(loc.node, instruction, part, app.theme),
    fallback: () => builtinEdit(loc.node, instruction, part),
  });
  const patch = run.result;
  const problems = validatePatch(before, patch);
  if (problems.length) throw new HttpError(422, 'The edit was rejected by structural validation', problems);
  loc.node.props = patch.props;
  loc.node.style = patch.style;
  return {
    target: { id: targetId, label: loc.node.label, type: loc.node.type, file: loc.file, page: loc.page?.route ?? null },
    changes: patch.changes,
    explanation: patch.explanation,
    engine: run.engine,
    note: run.note,
  };
}
