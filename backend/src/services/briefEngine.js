/**
 * Planner role: natural-language idea -> structured AI Product Brief (Prompt 3).
 */
import { z } from 'zod';
import { runTask, structured } from './ai.js';

export const BriefSchema = z.object({
  name: z.string(),
  overview: z.string(),
  audience: z.array(z.string()),
  roles: z.array(z.object({ name: z.string(), description: z.string() })),
  pages: z.array(z.object({ name: z.string(), route: z.string(), purpose: z.string() })),
  features: z.array(z.object({ name: z.string(), priority: z.enum(['Must', 'Should', 'Could']) })),
  structure: z.array(z.string()),
  design: z.object({ style: z.string(), colors: z.array(z.string()), notes: z.string() }),
});

const DOMAINS = {
  events: /\b(event|events|fest|festival|college|campus|meetup|conference|seminar|workshop|hackathon|ticket)/i,
  booking: /\b(book|booking|appointment|salon|clinic|reservation|reserve|slot|rental|schedul)/i,
  community: /\b(community|club|clubs|social|forum|alumni|group|groups|network|members)/i,
  dashboard: /\b(dashboard|analytics|admin|metrics|crm|inventory|report|reports|track|tracking|manage|management)/i,
};

export function detectDomains(text) {
  const found = Object.entries(DOMAINS).filter(([, re]) => re.test(text)).map(([k]) => k);
  return found.length ? found : ['dashboard'];
}

const slug = (s) => '/' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function guessName(idea, domains) {
  const called = idea.match(/(?:called|named)\s+["']?([A-Z][\w\s]{1,30}?)["']?(?:[.,]|\s+(?:that|which|where|for)|$)/i);
  if (called) return called[1].trim();
  if (domains.includes('events') && /college|campus|student/i.test(idea)) return 'CampusConnect';
  if (domains.includes('events')) return 'EventHub';
  if (domains.includes('booking')) return 'BookEasy';
  if (domains.includes('community')) return 'CircleUp';
  return 'LaunchBoard';
}

/** Deterministic brief builder used when no AI key is configured. */
export function builtinBrief(idea, metadata = {}) {
  const domains = detectDomains(idea);
  const name = guessName(idea, domains);
  const isCampus = /college|campus|student|university/i.test(idea);

  const roles = [];
  const pages = [{ name: 'Home', route: '/', purpose: 'Value proposition and entry point' }];
  const features = [];
  const audience = new Set();

  if (metadata.targetUsers) metadata.targetUsers.split(/,|and/).map((s) => s.trim()).filter(Boolean).forEach((a) => audience.add(a));

  if (domains.includes('events')) {
    roles.push({ name: isCampus ? 'Student' : 'Attendee', description: 'Discovers events and registers online' });
    roles.push({ name: isCampus ? 'Club Organizer' : 'Organizer', description: 'Creates events and tracks registrations' });
    if (isCampus) roles.push({ name: 'Campus Admin', description: 'Approves events and oversees analytics' });
    pages.push(
      { name: 'Events', route: '/events', purpose: 'Browse and filter upcoming events' },
      { name: 'Event Detail', route: '/events/detail', purpose: 'Full event info with register CTA' },
      { name: 'Register', route: '/register', purpose: 'Registration form' },
    );
    features.push(
      { name: 'Event discovery feed with category filters', priority: 'Must' },
      { name: 'Event detail page', priority: 'Must' },
      { name: 'Online registration form', priority: 'Must' },
      { name: 'Seat availability indicator', priority: 'Should' },
    );
    (isCampus ? ['Students', 'Club organizers', 'Campus admins'] : ['Attendees', 'Event organizers']).forEach((a) => audience.add(a));
  }
  if (domains.includes('booking')) {
    roles.push({ name: 'Customer', description: 'Browses services and books slots' });
    roles.push({ name: 'Provider', description: 'Manages availability and bookings' });
    pages.push(
      { name: 'Services', route: '/services', purpose: 'Service catalogue' },
      { name: 'Book', route: '/book', purpose: 'Slot booking form' },
      { name: 'My Bookings', route: '/bookings', purpose: 'Upcoming bookings list' },
    );
    features.push({ name: 'Slot booking form', priority: 'Must' }, { name: 'Booking management table', priority: 'Should' });
    ['Customers', 'Service providers'].forEach((a) => audience.add(a));
  }
  if (domains.includes('community')) {
    roles.push({ name: 'Member', description: 'Posts updates and joins groups' });
    roles.push({ name: 'Moderator', description: 'Keeps the community healthy' });
    pages.push(
      { name: 'Feed', route: '/feed', purpose: 'Latest posts from members' },
      { name: 'Groups', route: '/groups', purpose: 'Directory of groups' },
      { name: 'Profile', route: '/profile', purpose: 'Member profile' },
    );
    features.push({ name: 'Activity feed', priority: 'Must' }, { name: 'Groups directory', priority: 'Should' });
    ['Community members', 'Moderators'].forEach((a) => audience.add(a));
  }
  if (domains.includes('dashboard') || domains.includes('events')) {
    if (!roles.some((r) => /admin/i.test(r.name))) roles.push({ name: 'Admin', description: 'Monitors metrics and manages records' });
    pages.push(
      { name: 'Dashboard', route: '/dashboard', purpose: domains.includes('events') ? 'Organizer analytics: registrations and attendance' : 'Key metrics at a glance' },
      { name: 'Analytics', route: '/analytics', purpose: 'Charts and trends' },
    );
    features.push({ name: 'Analytics dashboard with KPI cards and charts', priority: domains.includes('dashboard') ? 'Must' : 'Should' });
  }
  pages.push({ name: 'Login', route: '/login', purpose: 'Sign in for members and organizers' });
  features.push({ name: 'Email sign-in', priority: 'Should' }, { name: 'Responsive mobile layout', priority: 'Must' });
  if (!audience.size) audience.add('Early adopters');

  const uniquePages = [...new Map(pages.map((p) => [p.route, p])).values()];

  return {
    name,
    overview: `${name} is a web platform: ${idea.trim().replace(/\.$/, '')}. ${metadata.platformGoal ? `Goal: ${metadata.platformGoal}. ` : ''}V1 is a functional frontend prototype with sample data.`,
    audience: [...audience],
    roles,
    pages: uniquePages,
    features,
    structure: [
      'Public area: ' + uniquePages.filter((p) => !['/dashboard', '/analytics', '/users', '/settings'].includes(p.route)).map((p) => p.name).join(', '),
      'Signed-in area: ' + (uniquePages.filter((p) => ['/dashboard', '/analytics', '/users', '/settings'].includes(p.route)).map((p) => p.name).join(', ') || 'Profile'),
      'Shared components: Navbar, Footer, Cards, Forms',
    ],
    design: {
      style: 'Clean, minimal and friendly with generous whitespace',
      colors: ['#113D2F', '#34D399', '#F7F9F7', '#1C2421'],
      notes: 'Card-based layouts, clear primary CTAs, mobile-first forms.',
    },
  };
}

export function completeness(brief) {
  if (!brief) return [];
  return [
    { label: 'Clear project overview', ok: (brief.overview || '').length > 20 },
    { label: 'At least one target audience', ok: (brief.audience || []).length > 0 },
    { label: 'User roles defined', ok: (brief.roles || []).length > 0 },
    { label: 'At least 3 pages', ok: (brief.pages || []).length >= 3 },
    { label: 'At least 3 core features', ok: (brief.features || []).length >= 3 },
    { label: 'Design direction set', ok: Boolean(brief.design?.style) },
  ];
}

function builtinRefine(brief, instruction) {
  const next = structuredClone(brief);
  const changes = [];
  for (const clause of instruction.split(/\s*(?:,|;|\band\b)\s*/i).filter(Boolean)) {
    let m;
    if ((m = clause.match(/(?:add|include)\s+(?:a\s+|an\s+)?(.+?)\s+page/i))) {
      const name = m[1].replace(/\b\w/g, (c) => c.toUpperCase());
      if (!next.pages.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
        next.pages.push({ name, route: slug(name), purpose: `Added on request: ${name}` });
        changes.push(`Added page "${name}"`);
      }
    } else if ((m = clause.match(/(?:remove|drop|delete)\s+(?:the\s+)?(.+?)\s+page/i))) {
      const before = next.pages.length;
      next.pages = next.pages.filter((p) => p.name.toLowerCase() !== m[1].toLowerCase());
      if (next.pages.length < before) changes.push(`Removed page "${m[1]}"`);
    } else if ((m = clause.match(/(?:add|include)\s+(?:a\s+|an\s+)?(.+?)\s+role/i))) {
      next.roles.push({ name: m[1].replace(/\b\w/g, (c) => c.toUpperCase()), description: 'Added on request' });
      changes.push(`Added role "${m[1]}"`);
    } else if ((m = clause.match(/(?:add|include|support)\s+(?:a\s+|an\s+)?(.+)/i))) {
      next.features.push({ name: m[1].replace(/^\w/, (c) => c.toUpperCase()), priority: 'Should' });
      changes.push(`Added feature "${m[1]}"`);
    } else if ((m = clause.match(/(?:remove|drop)\s+(?:the\s+)?(.+)/i))) {
      const before = next.features.length;
      next.features = next.features.filter((f) => !f.name.toLowerCase().includes(m[1].toLowerCase()));
      if (next.features.length < before) changes.push(`Removed feature matching "${m[1]}"`);
    }
  }
  return { brief: next, changes };
}

export async function generateBrief(idea, metadata) {
  return runTask({
    role: 'Planner',
    ai: () => structured({
      role: 'Planner',
      prompt: `Turn this product idea into a structured product brief for a V1 frontend prototype.
Idea: """${idea}"""
Target users (optional): ${metadata?.targetUsers || 'not given'}
Platform goal (optional): ${metadata?.platformGoal || 'not given'}
Use 4-8 pages with routes starting with "/" (include "/" as Home), 2-4 roles, 5-8 features.
Design colours should follow the navvi.ai palette (#113D2F, #34D399, #F7F9F7, #1C2421) unless the idea demands otherwise.`,
      schema: BriefSchema,
    }),
    fallback: () => builtinBrief(idea, metadata),
  });
}

export async function refineBrief(brief, instruction) {
  return runTask({
    role: 'Planner',
    ai: async () => {
      const out = await structured({
        role: 'Planner',
        prompt: `Here is the current product brief as JSON:\n${JSON.stringify(brief)}\n\nApply this instruction from the user and return the full updated brief: """${instruction}"""`,
        schema: BriefSchema,
      });
      return { brief: out, changes: ['Brief refined with AI'] };
    },
    fallback: () => builtinRefine(brief, instruction),
  });
}
