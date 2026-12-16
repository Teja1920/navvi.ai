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
  shop: /\b(shop|shops|store|stores|e-?commerce|clothing|fashion|apparel|boutique|merch|cart|checkout|products?\b|sell online)/i,
  food: /\b(restaurant|restaurants|food|cafe|café|cafeteria|menu|dishes|takeaway|bakery|pizza|cloud kitchen|dining|canteen)/i,
  portfolio: /\b(portfolio|showcase|freelancer|freelance|personal website|personal site|photographer|my work)/i,
  blog: /\b(blog|blogs|blogging|articles?\b|newsletter|magazine|publication|writers?\b)/i,
  courses: /\b(course|courses|lms|lessons?\b|e-?learning|online learning|tutor|tutoring|academy|teach|curriculum|quiz)/i,
  fitness: /\b(fitness|workout|workouts|gym|exercise|calorie|calories|yoga|personal trainer)/i,
  realestate: /\b(real[- ]estate|property|properties|apartment|apartments|realtor|housing|landlord|tenant)/i,
  jobs: /\b(job|jobs|hiring|recruit|recruitment|careers?\b|candidates?\b|vacanc|internships?\b|employer)/i,
  clinic: /\b(clinic|clinics|hospital|doctor|doctors|patient|patients|healthcare|medical|dental|dentist|physician)/i,
  nonprofit: /\b(ngo|non-?profit|charity|charities|donate|donation|donations|fundrais|volunteer|volunteers)/i,
};

/** Pages, roles and features for the domains that map to the extra templates in data/moreTemplates.js. */
const EXTRA_DOMAINS = {
  shop: {
    name: 'ShopSphere',
    roles: [['Shopper', 'Browses products and places orders'], ['Store Admin', 'Manages products and fulfils orders']],
    pages: [['Shop', '/shop', 'Product catalogue with filters'], ['Product Detail', '/shop/detail', 'Product info with buy button'], ['Checkout', '/checkout', 'Delivery details and payment'], ['Orders', '/orders', 'Order history and tracking']],
    features: [['Product catalogue with filters', 'Must'], ['Product detail page', 'Must'], ['Checkout form', 'Must'], ['Order history', 'Should']],
    audience: ['Online shoppers', 'Store owners'],
  },
  food: {
    name: 'TableTap',
    roles: [['Diner', 'Orders food or reserves a table'], ['Restaurant Staff', 'Updates the menu and order status']],
    pages: [['Menu', '/menu', 'Digital menu by category'], ['Dish Detail', '/menu/detail', 'Dish info with add-to-order'], ['Order', '/order', 'Online order form'], ['Reserve', '/reserve', 'Table reservation form'], ['Order Status', '/order-status', 'Track recent orders']],
    features: [['Digital menu with categories', 'Must'], ['Online order form', 'Must'], ['Table reservation form', 'Should'], ['Order status tracking', 'Should']],
    audience: ['Diners', 'Restaurant owners'],
  },
  portfolio: {
    name: 'FolioCraft',
    roles: [['Owner', 'Publishes projects and case studies'], ['Visitor', 'Views work and gets in touch']],
    pages: [['Work', '/work', 'Project gallery'], ['Case Study', '/work/detail', 'Project deep dive'], ['About', '/about', 'Skills and background'], ['Contact', '/contact', 'Contact form']],
    features: [['Project gallery with filters', 'Must'], ['Case study pages', 'Must'], ['Contact form', 'Must'], ['About and skills section', 'Should']],
    audience: ['Recruiters', 'Potential clients'],
  },
  blog: {
    name: 'InkWell',
    roles: [['Reader', 'Reads articles and subscribes'], ['Writer', 'Publishes articles and updates']],
    pages: [['Articles', '/articles', 'Article listing by topic'], ['Article Detail', '/articles/detail', 'Reading page'], ['Updates', '/updates', 'Notes from authors'], ['Subscribe', '/subscribe', 'Newsletter sign-up']],
    features: [['Article listing with topics', 'Must'], ['Article reading page', 'Must'], ['Newsletter subscription', 'Should'], ['Author updates feed', 'Could']],
    audience: ['Readers', 'Writers'],
  },
  courses: {
    name: 'LearnLoop',
    roles: [['Learner', 'Enrols in courses and tracks progress'], ['Instructor', 'Publishes courses and lessons']],
    pages: [['Courses', '/courses', 'Course catalogue'], ['Course Detail', '/courses/detail', 'Syllabus and enrol button'], ['Enroll', '/enroll', 'Enrolment form'], ['My Learning', '/my-learning', 'Progress and next lessons']],
    features: [['Course catalogue with levels', 'Must'], ['Course detail page', 'Must'], ['Enrolment form', 'Must'], ['Learner progress table', 'Should']],
    audience: ['Learners', 'Instructors'],
  },
  fitness: {
    name: 'FitPulse',
    roles: [['Member', 'Logs workouts and follows plans'], ['Coach', 'Creates training plans']],
    pages: [['Overview', '/overview', 'Activity stats and weekly chart'], ['Workouts', '/workouts', 'Workout history'], ['Plans', '/plans', 'Training plans'], ['Progress', '/progress', 'Progress trend'], ['Log Workout', '/log-workout', 'Log a workout']],
    features: [['Activity stat cards', 'Must'], ['Workout log table', 'Must'], ['Log workout form', 'Must'], ['Training plans', 'Should']],
    audience: ['Fitness enthusiasts', 'Coaches'],
  },
  realestate: {
    name: 'NestFinder',
    roles: [['Buyer or Renter', 'Searches properties and books visits'], ['Agent', 'Lists properties and handles visits']],
    pages: [['Properties', '/properties', 'Listings with filters'], ['Property Detail', '/properties/detail', 'Property info'], ['Schedule Visit', '/schedule-visit', 'Site visit request'], ['Agents', '/agents', 'Agents directory']],
    features: [['Property listings with filters', 'Must'], ['Property detail page', 'Must'], ['Site visit request form', 'Should'], ['Agents directory', 'Could']],
    audience: ['Home buyers and renters', 'Property agents'],
  },
  jobs: {
    name: 'HireHub',
    roles: [['Candidate', 'Searches and applies for jobs'], ['Employer', 'Posts jobs and reviews applicants']],
    pages: [['Jobs', '/jobs', 'Job listings'], ['Job Detail', '/jobs/detail', 'Role description'], ['Apply', '/apply', 'Application form'], ['Applications', '/applications', 'Application tracking'], ['Post a Job', '/post-job', 'Employer job posting']],
    features: [['Job listings with filters', 'Must'], ['Job detail page', 'Must'], ['Application form', 'Must'], ['Employer job posting', 'Should']],
    audience: ['Job seekers', 'Employers'],
  },
  clinic: {
    name: 'CareConnect',
    roles: [['Patient', 'Finds doctors and books appointments'], ['Doctor', 'Manages consultations']],
    pages: [['Doctors', '/doctors', 'Doctor directory'], ['Doctor Detail', '/doctors/detail', 'Doctor profile'], ['Book Appointment', '/book-appointment', 'Appointment form'], ['My Appointments', '/appointments', 'Upcoming appointments']],
    features: [['Doctor directory by speciality', 'Must'], ['Appointment booking form', 'Must'], ['Patient appointments table', 'Should']],
    audience: ['Patients', 'Doctors and clinic staff'],
  },
  nonprofit: {
    name: 'GiveGood',
    roles: [['Donor', 'Supports campaigns'], ['Volunteer', 'Signs up to help'], ['NGO Admin', 'Runs campaigns and reports impact']],
    pages: [['Campaigns', '/campaigns', 'Fundraising campaigns'], ['Campaign Detail', '/campaigns/detail', 'Campaign story'], ['Donate', '/donate', 'Donation form'], ['Volunteer', '/volunteer', 'Volunteer sign-up'], ['Impact', '/impact', 'Impact stats']],
    features: [['Campaign listings with progress', 'Must'], ['Donation form', 'Must'], ['Volunteer sign-up', 'Should'], ['Impact stats and chart', 'Should']],
    audience: ['Donors', 'Volunteers'],
  },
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
  const extra = domains.find((d) => EXTRA_DOMAINS[d]);
  if (extra) return EXTRA_DOMAINS[extra].name;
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
  for (const d of domains) {
    const x = EXTRA_DOMAINS[d];
    if (!x) continue;
    x.roles.forEach(([n, description]) => { if (!roles.some((r) => r.name === n)) roles.push({ name: n, description }); });
    x.pages.forEach(([n, route, purpose]) => pages.push({ name: n, route, purpose }));
    x.features.forEach(([n, priority]) => features.push({ name: n, priority }));
    x.audience.forEach((a) => audience.add(a));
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
