/**
 * Template Registry (Prompt 12).
 * Each template declares metadata, a layout shell, pages/routes built from
 * reusable component blocks, and sample data. Styles are NOT hard-coded here:
 * imported templates inherit the project's active theme tokens at generation time.
 */
import { MORE_TEMPLATES } from './moreTemplates.js';

const events = [
  { id: 'e1', title: 'Tech Fest 2026', date: '2026-01-18', venue: 'Main Auditorium', category: 'Technical', seats: 240, registered: 198, organizer: 'Coding Club' },
  { id: 'e2', title: 'Cultural Night', date: '2026-01-24', venue: 'Open Air Theatre', category: 'Cultural', seats: 500, registered: 312, organizer: 'Arts Society' },
  { id: 'e3', title: 'Startup Pitch Day', date: '2026-02-02', venue: 'Seminar Hall B', category: 'Entrepreneurship', seats: 120, registered: 87, organizer: 'E-Cell' },
  { id: 'e4', title: 'AI Workshop: Build with LLMs', date: '2026-02-09', venue: 'Lab 3', category: 'Workshop', seats: 60, registered: 60, organizer: 'AI Society' },
  { id: 'e5', title: 'Inter-College Football', date: '2026-02-15', venue: 'Sports Ground', category: 'Sports', seats: 800, registered: 421, organizer: 'Sports Council' },
  { id: 'e6', title: 'Photography Walk', date: '2026-02-21', venue: 'Campus Gate 2', category: 'Club', seats: 40, registered: 22, organizer: 'Lens Club' },
];

const chart = [
  { label: 'Mon', value: 42 }, { label: 'Tue', value: 58 }, { label: 'Wed', value: 75 },
  { label: 'Thu', value: 64 }, { label: 'Fri', value: 91 }, { label: 'Sat', value: 120 }, { label: 'Sun', value: 88 },
];

export const TEMPLATES = [
  {
    id: 'event-management',
    name: 'Event Management',
    category: 'Events',
    layout: 'topnav',
    description: 'Discover events, view details and register online. Ideal for campuses, meetups and conferences.',
    tags: ['events', 'registration', 'discovery', 'calendar', 'students', 'college', 'tickets'],
    features: ['Event discovery feed', 'Category filters', 'Event detail page', 'Online registration form', 'Organizer info'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'FeatureGrid', 'Footer'],
    thumbnail: { accent: '#34D399', blocks: ['hero', 'cards', 'cards'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Discover what is happening on campus', subtitle: 'Browse upcoming events and register in seconds.', ctaLabel: 'Browse events', ctaHref: '/events', secondaryLabel: 'Sign in', secondaryHref: '/login' } },
        { type: 'FeatureGrid', props: { title: 'Why students love it', columns: 3, items: [
          { title: 'All events in one place', text: 'Clubs, fests, workshops and sports.' },
          { title: 'One-tap registration', text: 'Save your seat with a simple form.' },
          { title: 'Never miss out', text: 'Filter by category and date.' } ] } },
        { type: 'CardFeed', props: { title: 'Trending this week', dataKey: 'events', limit: 3, ctaLabel: 'View details', ctaHref: '/events/detail' } },
      ] },
      { name: 'Events', route: '/events', sections: [
        { type: 'CardFeed', props: { title: 'All upcoming events', dataKey: 'events', filters: ['All', 'Technical', 'Cultural', 'Workshop', 'Sports'], ctaLabel: 'View details', ctaHref: '/events/detail' } },
      ] },
      { name: 'Event Detail', route: '/events/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'events', index: 0, ctaLabel: 'Register now', ctaHref: '/register' } },
      ] },
      { name: 'Register', route: '/register', sections: [
        { type: 'RegistrationForm', props: { title: 'Register for an event', fields: ['Full name', 'College email', 'Department', 'Year of study'], submitLabel: 'Confirm registration', successMessage: 'You are registered! A confirmation has been sent to your email.' } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Welcome back', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: { events },
  },
  {
    id: 'booking-platform',
    name: 'Booking Platform',
    category: 'Booking',
    layout: 'topnav',
    description: 'List services, pick a slot and manage bookings. Works for salons, clinics, studios and rentals.',
    tags: ['booking', 'appointments', 'reservation', 'schedule', 'services', 'slots', 'registration'],
    features: ['Service catalogue', 'Slot booking form', 'Booking management', 'Confirmation flow'],
    components: ['Navbar', 'Hero', 'CardFeed', 'RegistrationForm', 'DataTable', 'Footer'],
    thumbnail: { accent: '#6EE7B7', blocks: ['hero', 'cards', 'table'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Book your next appointment in seconds', subtitle: 'Real-time availability, instant confirmation.', ctaLabel: 'See services', ctaHref: '/services', secondaryLabel: 'My bookings', secondaryHref: '/bookings' } },
        { type: 'FeatureGrid', props: { title: 'How it works', columns: 3, items: [
          { title: 'Choose a service', text: 'Browse the catalogue.' },
          { title: 'Pick a slot', text: 'See open times instantly.' },
          { title: 'Get confirmed', text: 'Receive a booking receipt.' } ] } },
      ] },
      { name: 'Services', route: '/services', sections: [
        { type: 'CardFeed', props: { title: 'Services', dataKey: 'services', ctaLabel: 'Book', ctaHref: '/book' } },
      ] },
      { name: 'Book', route: '/book', sections: [
        { type: 'RegistrationForm', props: { title: 'Book a slot', fields: ['Name', 'Email', 'Preferred date', 'Preferred time'], submitLabel: 'Book now', successMessage: 'Booking confirmed!' } },
      ] },
      { name: 'My Bookings', route: '/bookings', sections: [
        { type: 'DataTable', props: { title: 'Upcoming bookings', dataKey: 'bookings', columns: ['service', 'date', 'time', 'status'] } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Sign in to manage bookings', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      services: [
        { id: 's1', title: 'Consultation', date: '30 min', venue: 'Room 1', category: 'General', seats: 8, registered: 3 },
        { id: 's2', title: 'Workshop Slot', date: '60 min', venue: 'Studio', category: 'Workshop', seats: 12, registered: 9 },
        { id: 's3', title: 'Equipment Rental', date: 'Half day', venue: 'Store', category: 'Rental', seats: 5, registered: 1 },
      ],
      bookings: [
        { service: 'Consultation', date: '2026-01-20', time: '10:30', status: 'Confirmed' },
        { service: 'Workshop Slot', date: '2026-01-22', time: '14:00', status: 'Pending' },
      ],
    },
  },
  {
    id: 'saas-dashboard',
    name: 'SaaS Dashboard',
    category: 'Dashboard',
    layout: 'sidebar',
    description: 'Analytics-first admin dashboard with KPIs, charts, tables and settings.',
    tags: ['dashboard', 'analytics', 'admin', 'metrics', 'reports', 'organizer', 'management', 'saas'],
    features: ['KPI stat cards', 'Analytics charts', 'User/records table', 'Settings page', 'Role-based admin area'],
    components: ['Sidebar', 'StatsRow', 'AnalyticsChart', 'DataTable', 'RegistrationForm'],
    thumbnail: { accent: '#113D2F', blocks: ['stats', 'chart', 'table'] },
    pages: [
      { name: 'Dashboard', route: '/dashboard', sections: [
        { type: 'StatsRow', props: { items: [
          { label: 'Total registrations', value: '1,100', delta: '+12%' },
          { label: 'Active events', value: '6', delta: '+2' },
          { label: 'Avg. attendance', value: '78%', delta: '+4%' },
          { label: 'Waitlisted', value: '34', delta: '-5' } ] } },
        { type: 'AnalyticsChart', props: { title: 'Registrations this week', dataKey: 'chart', kind: 'bar' } },
      ] },
      { name: 'Analytics', route: '/analytics', sections: [
        { type: 'AnalyticsChart', props: { title: 'Daily sign-ups', dataKey: 'chart', kind: 'line' } },
        { type: 'DataTable', props: { title: 'Top items', dataKey: 'events', columns: ['title', 'category', 'registered', 'seats'] } },
      ] },
      { name: 'Users', route: '/users', sections: [
        { type: 'DataTable', props: { title: 'Users', dataKey: 'users', columns: ['name', 'email', 'role', 'status'] } },
      ] },
      { name: 'Settings', route: '/settings', sections: [
        { type: 'RegistrationForm', props: { title: 'Workspace settings', fields: ['Workspace name', 'Support email', 'Time zone'], submitLabel: 'Save settings', successMessage: 'Settings saved.' } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Admin sign in', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      chart,
      events,
      users: [
        { name: 'Aarav Sharma', email: 'aarav@college.edu', role: 'Student', status: 'Active' },
        { name: 'Diya Reddy', email: 'diya@college.edu', role: 'Organizer', status: 'Active' },
        { name: 'Kabir Rao', email: 'kabir@college.edu', role: 'Admin', status: 'Active' },
        { name: 'Meera Iyer', email: 'meera@college.edu', role: 'Student', status: 'Invited' },
      ],
    },
  },
  {
    id: 'community-platform',
    name: 'Community Platform',
    category: 'Community',
    layout: 'topnav',
    description: 'Member feed, groups and profiles for clubs, alumni networks and creator communities.',
    tags: ['community', 'social', 'groups', 'feed', 'members', 'clubs', 'forum', 'network'],
    features: ['Activity feed', 'Groups directory', 'Member profiles', 'Join group flow'],
    components: ['Navbar', 'Hero', 'PostFeed', 'CardFeed', 'RegistrationForm', 'Footer'],
    thumbnail: { accent: '#34D399', blocks: ['hero', 'feed', 'cards'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Find your people', subtitle: 'Join groups, share updates and grow together.', ctaLabel: 'Explore groups', ctaHref: '/groups', secondaryLabel: 'View feed', secondaryHref: '/feed' } },
        { type: 'CTA', props: { title: 'Start a group today', text: 'It takes less than a minute.', ctaLabel: 'Create group', ctaHref: '/groups' } },
      ] },
      { name: 'Feed', route: '/feed', sections: [
        { type: 'PostFeed', props: { title: 'Latest posts', dataKey: 'posts' } },
      ] },
      { name: 'Groups', route: '/groups', sections: [
        { type: 'CardFeed', props: { title: 'Popular groups', dataKey: 'groups', ctaLabel: 'Join', ctaHref: '/profile' } },
      ] },
      { name: 'Profile', route: '/profile', sections: [
        { type: 'RegistrationForm', props: { title: 'Your profile', fields: ['Display name', 'Bio', 'Interests'], submitLabel: 'Save profile', successMessage: 'Profile updated.' } },
      ] },
      { name: 'Settings', route: '/settings', sections: [
        { type: 'RegistrationForm', props: { title: 'Notification settings', fields: ['Email digest', 'Mentions'], submitLabel: 'Save', successMessage: 'Saved.' } },
      ] },
    ],
    sampleData: {
      posts: [
        { author: 'Coding Club', text: 'Hackathon registrations close Friday!', likes: 48 },
        { author: 'Lens Club', text: 'Photos from the sunrise walk are up.', likes: 31 },
        { author: 'E-Cell', text: 'Pitch deck clinic this Thursday, 5 PM.', likes: 22 },
      ],
      groups: [
        { id: 'g1', title: 'Coding Club', date: 'Weekly', venue: 'Lab 2', category: 'Technical', seats: 300, registered: 214 },
        { id: 'g2', title: 'Arts Society', date: 'Bi-weekly', venue: 'Studio', category: 'Cultural', seats: 200, registered: 120 },
        { id: 'g3', title: 'E-Cell', date: 'Monthly', venue: 'Seminar Hall', category: 'Entrepreneurship', seats: 150, registered: 96 },
      ],
    },
  },
  ...MORE_TEMPLATES,
];

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id);

/** Lightweight card data for the discovery gallery (no full page trees). */
export const toCard = (t) => ({
  id: t.id,
  name: t.name,
  category: t.category,
  layout: t.layout,
  description: t.description,
  tags: t.tags,
  features: t.features,
  components: t.components,
  thumbnail: t.thumbnail,
  pageCount: t.pages.length,
  pages: t.pages.map((p) => ({ name: p.name, route: p.route })),
});

export const COMPONENT_CATALOG = [
  'Navbar', 'Sidebar', 'Hero', 'FeatureGrid', 'CardFeed', 'DetailPanel', 'RegistrationForm',
  'LoginForm', 'StatsRow', 'AnalyticsChart', 'DataTable', 'PostFeed', 'CTA', 'Footer',
];
