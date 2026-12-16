/**
 * Additional templates for the registry. Same schema as the originals in templates.js:
 * metadata, layout shell, pages built from the shared component blocks, and sample data.
 *
 * Card rows (CardFeed / DetailPanel) follow the shared row shape:
 *   { id, title, date, venue, category, seats?, registered?, summary? }
 * `date` and `venue` are the two short meta fields shown under the title, `seats`/`registered`
 * drive the capacity bar, and the optional `summary` replaces the default detail-page blurb.
 */

export const MORE_TEMPLATES = [
  {
    id: 'ecommerce-store',
    name: 'E-commerce Store',
    category: 'Commerce',
    layout: 'topnav',
    description: 'Product catalogue, product pages, checkout and order tracking for an online shop or brand store.',
    tags: ['shop', 'store', 'ecommerce', 'products', 'cart', 'checkout', 'clothing', 'fashion', 'orders', 'retail'],
    features: ['Product catalogue with filters', 'Product detail page', 'Checkout form', 'Order history', 'Customer sign-in'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'DataTable', 'Footer'],
    thumbnail: { accent: '#F59E0B', blocks: ['hero', 'cards', 'cards'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'New season, new favourites', subtitle: 'Shop the latest drops with free delivery over ₹999.', ctaLabel: 'Shop now', ctaHref: '/shop', secondaryLabel: 'Track an order', secondaryHref: '/orders' } },
        { type: 'CardFeed', props: { title: 'Best sellers', dataKey: 'products', limit: 3, ctaLabel: 'View product', ctaHref: '/shop/detail' } },
        { type: 'FeatureGrid', props: { title: 'Why shop with us', columns: 3, items: [
          { title: 'Free delivery', text: 'On every order above ₹999.' },
          { title: 'Easy returns', text: '15-day no-questions returns.' },
          { title: 'Secure checkout', text: 'UPI, cards and cash on delivery.' } ] } },
      ] },
      { name: 'Shop', route: '/shop', sections: [
        { type: 'CardFeed', props: { title: 'All products', dataKey: 'products', filters: ['All', 'Tops', 'Bottoms', 'Footwear', 'Accessories'], ctaLabel: 'View product', ctaHref: '/shop/detail' } },
      ] },
      { name: 'Product Detail', route: '/shop/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'products', index: 0, ctaLabel: 'Buy now', ctaHref: '/checkout' } },
      ] },
      { name: 'Checkout', route: '/checkout', sections: [
        { type: 'RegistrationForm', props: { title: 'Checkout', fields: ['Full name', 'Phone number', 'Delivery address', 'PIN code'], submitLabel: 'Place order', successMessage: 'Order placed! You will get a tracking link by SMS.' } },
      ] },
      { name: 'Orders', route: '/orders', sections: [
        { type: 'DataTable', props: { title: 'Your orders', dataKey: 'orders', columns: ['order', 'item', 'total', 'status'] } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Sign in to your account', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      products: [
        { id: 'p1', title: 'Classic Cotton Tee', date: '₹599', venue: 'Sizes S–XXL', category: 'Tops', seats: 120, registered: 87, summary: 'Soft 180 GSM combed cotton tee with a relaxed fit. Machine washable and pre-shrunk.' },
        { id: 'p2', title: 'Slim Fit Chinos', date: '₹1,299', venue: 'Sizes 28–38', category: 'Bottoms', seats: 80, registered: 41, summary: 'Stretch-cotton chinos with a tapered leg, perfect for office or weekend.' },
        { id: 'p3', title: 'Everyday Sneakers', date: '₹2,499', venue: 'UK 6–11', category: 'Footwear', seats: 60, registered: 52, summary: 'Lightweight knit sneakers with a cushioned sole for all-day comfort.' },
        { id: 'p4', title: 'Canvas Tote Bag', date: '₹449', venue: 'One size', category: 'Accessories', seats: 200, registered: 64, summary: 'Heavy canvas tote with an inner zip pocket. Fits a 14-inch laptop.' },
        { id: 'p5', title: 'Linen Overshirt', date: '₹1,799', venue: 'Sizes S–XL', category: 'Tops', seats: 50, registered: 18, summary: 'Breathable linen overshirt that layers over tees in every season.' },
        { id: 'p6', title: 'Denim Jacket', date: '₹2,199', venue: 'Sizes S–XL', category: 'Tops', seats: 40, registered: 33, summary: 'Mid-wash denim jacket with a classic trucker cut.' },
      ],
      orders: [
        { order: '#NV-1042', item: 'Classic Cotton Tee × 2', total: '₹1,198', status: 'Delivered' },
        { order: '#NV-1057', item: 'Everyday Sneakers', total: '₹2,499', status: 'Shipped' },
        { order: '#NV-1063', item: 'Canvas Tote Bag', total: '₹449', status: 'Processing' },
      ],
    },
  },
  {
    id: 'restaurant-ordering',
    name: 'Restaurant & Food Ordering',
    category: 'Food',
    layout: 'topnav',
    description: 'Digital menu, online ordering and table reservations for restaurants, cafés and cloud kitchens.',
    tags: ['restaurant', 'food', 'menu', 'order', 'delivery', 'cafe', 'dining', 'kitchen', 'takeaway', 'table'],
    features: ['Digital menu with categories', 'Dish detail page', 'Online order form', 'Table reservation form', 'Order status tracking'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'DataTable', 'CTA', 'Footer'],
    thumbnail: { accent: '#EF4444', blocks: ['hero', 'cards', 'table'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Fresh food, made to order', subtitle: 'Order online for pickup or delivery, or book a table.', ctaLabel: 'View menu', ctaHref: '/menu', secondaryLabel: 'Reserve a table', secondaryHref: '/reserve' } },
        { type: 'CardFeed', props: { title: "Chef's specials", dataKey: 'dishes', limit: 3, ctaLabel: 'See dish', ctaHref: '/menu/detail' } },
        { type: 'CTA', props: { title: 'Hungry already?', text: 'Most orders arrive in under 35 minutes.', ctaLabel: 'Order now', ctaHref: '/order' } },
      ] },
      { name: 'Menu', route: '/menu', sections: [
        { type: 'CardFeed', props: { title: 'Our menu', dataKey: 'dishes', filters: ['All', 'Starters', 'Mains', 'Desserts', 'Drinks'], ctaLabel: 'See dish', ctaHref: '/menu/detail' } },
      ] },
      { name: 'Dish Detail', route: '/menu/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'dishes', index: 0, ctaLabel: 'Add to order', ctaHref: '/order' } },
      ] },
      { name: 'Order', route: '/order', sections: [
        { type: 'RegistrationForm', props: { title: 'Place your order', fields: ['Name', 'Phone number', 'Items', 'Pickup or delivery address'], submitLabel: 'Place order', successMessage: 'Order received! We are preparing it now.' } },
      ] },
      { name: 'Reserve', route: '/reserve', sections: [
        { type: 'RegistrationForm', props: { title: 'Reserve a table', fields: ['Name', 'Phone number', 'Date', 'Time', 'Guests'], submitLabel: 'Reserve', successMessage: 'Table reserved. See you soon!' } },
      ] },
      { name: 'Order Status', route: '/order-status', sections: [
        { type: 'DataTable', props: { title: 'Recent orders', dataKey: 'foodOrders', columns: ['order', 'items', 'eta', 'status'] } },
      ] },
    ],
    sampleData: {
      dishes: [
        { id: 'd1', title: 'Paneer Tikka', date: '₹280', venue: 'Serves 2 · Spicy', category: 'Starters', summary: 'Chargrilled cottage cheese marinated in yoghurt and smoked spices, served with mint chutney.' },
        { id: 'd2', title: 'Butter Chicken', date: '₹360', venue: 'Serves 1 · Mild', category: 'Mains', summary: 'Tandoori chicken simmered in a rich tomato, butter and cream gravy.' },
        { id: 'd3', title: 'Veg Dum Biryani', date: '₹310', venue: 'Serves 1 · Medium', category: 'Mains', summary: 'Fragrant basmati rice slow-cooked with vegetables, saffron and whole spices.' },
        { id: 'd4', title: 'Gulab Jamun', date: '₹120', venue: '2 pieces', category: 'Desserts', summary: 'Warm milk dumplings soaked in cardamom sugar syrup.' },
        { id: 'd5', title: 'Mango Lassi', date: '₹110', venue: '350 ml', category: 'Drinks', summary: 'Thick yoghurt smoothie blended with Alphonso mango pulp.' },
      ],
      foodOrders: [
        { order: '#T-201', items: 'Butter Chicken, Naan × 2', eta: '12 min', status: 'Cooking' },
        { order: '#T-202', items: 'Veg Dum Biryani', eta: '25 min', status: 'Received' },
        { order: '#T-199', items: 'Paneer Tikka, Mango Lassi', eta: '—', status: 'Delivered' },
      ],
    },
  },
  {
    id: 'portfolio-showcase',
    name: 'Portfolio Showcase',
    category: 'Portfolio',
    layout: 'topnav',
    description: 'Personal portfolio for designers, developers and photographers with case studies and a contact form.',
    tags: ['portfolio', 'showcase', 'projects', 'freelancer', 'designer', 'developer', 'photographer', 'personal', 'resume', 'creative'],
    features: ['Project gallery with filters', 'Case study pages', 'About and skills section', 'Contact form'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'FeatureGrid', 'RegistrationForm', 'CTA', 'Footer'],
    thumbnail: { accent: '#8B5CF6', blocks: ['hero', 'cards', 'feed'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Hi, I design and build digital products', subtitle: 'Product designer and front-end developer based in Hyderabad.', ctaLabel: 'See my work', ctaHref: '/work', secondaryLabel: 'Get in touch', secondaryHref: '/contact' } },
        { type: 'CardFeed', props: { title: 'Selected work', dataKey: 'projects', limit: 3, ctaLabel: 'Read case study', ctaHref: '/work/detail' } },
        { type: 'CTA', props: { title: 'Have a project in mind?', text: 'I am taking on new clients this quarter.', ctaLabel: 'Start a conversation', ctaHref: '/contact' } },
      ] },
      { name: 'Work', route: '/work', sections: [
        { type: 'CardFeed', props: { title: 'All projects', dataKey: 'projects', filters: ['All', 'Web', 'Mobile', 'Branding'], ctaLabel: 'Read case study', ctaHref: '/work/detail' } },
      ] },
      { name: 'Case Study', route: '/work/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'projects', index: 0, ctaLabel: 'Work with me', ctaHref: '/contact' } },
      ] },
      { name: 'About', route: '/about', sections: [
        { type: 'FeatureGrid', props: { title: 'What I do', columns: 3, items: [
          { title: 'Product design', text: 'Research, flows, wireframes and high-fidelity UI.' },
          { title: 'Front-end', text: 'React, accessible components and design systems.' },
          { title: 'Branding', text: 'Logos, type and colour systems that scale.' } ] } },
      ] },
      { name: 'Contact', route: '/contact', sections: [
        { type: 'RegistrationForm', props: { title: "Let's work together", fields: ['Your name', 'Email', 'Budget', 'Project details'], submitLabel: 'Send message', successMessage: 'Thanks! I will reply within two working days.' } },
      ] },
    ],
    sampleData: {
      projects: [
        { id: 'w1', title: 'FinFlow Banking App', date: '2026', venue: 'Product design', category: 'Mobile', summary: 'Redesigned onboarding for a neobank, cutting sign-up drop-off by 38% in eight weeks.' },
        { id: 'w2', title: 'GreenCart Marketplace', date: '2025', venue: 'Web app', category: 'Web', summary: 'Built a React storefront and design system for an organic grocery marketplace.' },
        { id: 'w3', title: 'Chai & Co. Rebrand', date: '2025', venue: 'Identity', category: 'Branding', summary: 'A warm, modern identity for a café chain expanding to six cities.' },
        { id: 'w4', title: 'MedTrack Dashboard', date: '2024', venue: 'Web app', category: 'Web', summary: 'Clinical dashboard that lets nurses see patient vitals at a glance.' },
      ],
    },
  },
  {
    id: 'blog-magazine',
    name: 'Blog & Magazine',
    category: 'Content',
    layout: 'topnav',
    description: 'Article listings, reading pages, author updates and newsletter sign-up for blogs and publications.',
    tags: ['blog', 'articles', 'magazine', 'newsletter', 'writing', 'posts', 'publication', 'stories', 'authors', 'news'],
    features: ['Article listing with topics', 'Article reading page', 'Author updates feed', 'Newsletter subscription'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'PostFeed', 'RegistrationForm', 'Footer'],
    thumbnail: { accent: '#0EA5E9', blocks: ['hero', 'feed', 'cards'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Ideas worth reading', subtitle: 'Thoughtful essays on technology, design and work.', ctaLabel: 'Read articles', ctaHref: '/articles', secondaryLabel: 'Subscribe', secondaryHref: '/subscribe' } },
        { type: 'CardFeed', props: { title: 'Latest articles', dataKey: 'articles', limit: 3, ctaLabel: 'Read', ctaHref: '/articles/detail' } },
      ] },
      { name: 'Articles', route: '/articles', sections: [
        { type: 'CardFeed', props: { title: 'All articles', dataKey: 'articles', filters: ['All', 'Technology', 'Design', 'Careers'], ctaLabel: 'Read', ctaHref: '/articles/detail' } },
      ] },
      { name: 'Article Detail', route: '/articles/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'articles', index: 0, ctaLabel: 'Get new posts by email', ctaHref: '/subscribe' } },
      ] },
      { name: 'Updates', route: '/updates', sections: [
        { type: 'PostFeed', props: { title: 'Notes from the authors', dataKey: 'authorNotes' } },
      ] },
      { name: 'Subscribe', route: '/subscribe', sections: [
        { type: 'RegistrationForm', props: { title: 'Join the newsletter', fields: ['Name', 'Email'], submitLabel: 'Subscribe', successMessage: 'You are subscribed. Check your inbox to confirm.' } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Writer sign in', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      articles: [
        { id: 'a1', title: 'Shipping Your First MVP in Four Weeks', date: '12 Jan 2026', venue: '7 min read', category: 'Technology', summary: 'A practical plan for scoping, building and launching a first version without burning out.' },
        { id: 'a2', title: 'Designing Empty States That Help', date: '8 Jan 2026', venue: '5 min read', category: 'Design', summary: 'Empty screens are a chance to teach. Here are patterns that turn blank pages into next steps.' },
        { id: 'a3', title: 'From Intern to Tech Lead', date: '3 Jan 2026', venue: '9 min read', category: 'Careers', summary: 'Lessons from six years of growing inside a fast-moving startup.' },
        { id: 'a4', title: 'Why We Moved to a Monorepo', date: '28 Dec 2025', venue: '6 min read', category: 'Technology', summary: 'The trade-offs, the tooling and what we would do differently next time.' },
      ],
      authorNotes: [
        { author: 'Ananya (Editor)', text: 'Next week: a deep dive into accessible colour palettes.', likes: 64 },
        { author: 'Rohan', text: 'Thanks for all the replies on the MVP post. A follow-up is coming!', likes: 41 },
        { author: 'Sara', text: 'Looking for guest writers on careers in design. Reply to the newsletter.', likes: 27 },
      ],
    },
  },
  {
    id: 'online-courses',
    name: 'Online Courses (LMS)',
    category: 'Education',
    layout: 'topnav',
    description: 'Course catalogue, enrolment and a learner progress area for tutors, academies and training teams.',
    tags: ['courses', 'learning', 'lms', 'lessons', 'tutor', 'teaching', 'education', 'enroll', 'classes', 'learners'],
    features: ['Course catalogue with levels', 'Course detail page', 'Enrolment form', 'Learner progress table', 'Learning stats'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'StatsRow', 'DataTable', 'Footer'],
    thumbnail: { accent: '#6366F1', blocks: ['hero', 'cards', 'stats'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Learn skills that get you hired', subtitle: 'Self-paced courses with projects, quizzes and certificates.', ctaLabel: 'Browse courses', ctaHref: '/courses', secondaryLabel: 'My learning', secondaryHref: '/my-learning' } },
        { type: 'FeatureGrid', props: { title: 'How learning works', columns: 3, items: [
          { title: 'Watch short lessons', text: 'Bite-sized videos you can finish on a break.' },
          { title: 'Build real projects', text: 'Every module ends with a hands-on task.' },
          { title: 'Earn a certificate', text: 'Share it on your profile when you finish.' } ] } },
        { type: 'CardFeed', props: { title: 'Popular courses', dataKey: 'courses', limit: 3, ctaLabel: 'View course', ctaHref: '/courses/detail' } },
      ] },
      { name: 'Courses', route: '/courses', sections: [
        { type: 'CardFeed', props: { title: 'All courses', dataKey: 'courses', filters: ['All', 'Beginner', 'Intermediate', 'Advanced'], ctaLabel: 'View course', ctaHref: '/courses/detail' } },
      ] },
      { name: 'Course Detail', route: '/courses/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'courses', index: 0, ctaLabel: 'Enrol now', ctaHref: '/enroll' } },
      ] },
      { name: 'Enroll', route: '/enroll', sections: [
        { type: 'RegistrationForm', props: { title: 'Enrol in a course', fields: ['Full name', 'Email', 'Course', 'Experience level'], submitLabel: 'Start learning', successMessage: 'You are enrolled! Your first lesson is ready.' } },
      ] },
      { name: 'My Learning', route: '/my-learning', sections: [
        { type: 'StatsRow', props: { items: [
          { label: 'Courses in progress', value: '3', delta: '+1' },
          { label: 'Lessons completed', value: '42', delta: '+9' },
          { label: 'Hours learned', value: '18.5', delta: '+4.2' },
          { label: 'Certificates', value: '1', delta: '+1' } ] } },
        { type: 'DataTable', props: { title: 'Your courses', dataKey: 'enrolments', columns: ['course', 'progress', 'nextLesson', 'status'] } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Sign in to keep learning', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      courses: [
        { id: 'c1', title: 'Full-Stack Web Development', date: '12 weeks', venue: 'Intermediate · 64 lessons', category: 'Intermediate', seats: 500, registered: 412, summary: 'Build and deploy real apps with React, Node.js and MongoDB, from first commit to production.' },
        { id: 'c2', title: 'Python for Beginners', date: '4 weeks', venue: 'Beginner · 28 lessons', category: 'Beginner', seats: 800, registered: 655, summary: 'Start coding from zero with friendly exercises and a final mini-project.' },
        { id: 'c3', title: 'UI/UX Design Fundamentals', date: '6 weeks', venue: 'Beginner · 36 lessons', category: 'Beginner', seats: 400, registered: 233, summary: 'Learn research, wireframing and visual design by redesigning a real app.' },
        { id: 'c4', title: 'Machine Learning in Practice', date: '10 weeks', venue: 'Advanced · 52 lessons', category: 'Advanced', seats: 300, registered: 187, summary: 'Train, evaluate and ship ML models with scikit-learn and PyTorch.' },
      ],
      enrolments: [
        { course: 'Full-Stack Web Development', progress: '45%', nextLesson: 'REST APIs with Express', status: 'In progress' },
        { course: 'Python for Beginners', progress: '100%', nextLesson: '—', status: 'Completed' },
        { course: 'UI/UX Design Fundamentals', progress: '12%', nextLesson: 'User interviews', status: 'In progress' },
      ],
    },
  },
  {
    id: 'fitness-tracker',
    name: 'Fitness Tracker',
    category: 'Health & Fitness',
    layout: 'sidebar',
    description: 'Personal fitness dashboard to log workouts, track progress and follow training plans.',
    tags: ['fitness', 'workout', 'gym', 'exercise', 'health', 'tracker', 'training', 'calories', 'progress', 'wellness'],
    features: ['Activity stat cards', 'Weekly activity chart', 'Workout log table', 'Training plans', 'Log workout form'],
    components: ['Sidebar', 'StatsRow', 'AnalyticsChart', 'DataTable', 'CardFeed', 'RegistrationForm'],
    thumbnail: { accent: '#F97316', blocks: ['stats', 'chart', 'table'] },
    pages: [
      { name: 'Overview', route: '/overview', sections: [
        { type: 'StatsRow', props: { items: [
          { label: 'Workouts this week', value: '5', delta: '+2' },
          { label: 'Active minutes', value: '286', delta: '+18%' },
          { label: 'Calories burned', value: '3,420', delta: '+9%' },
          { label: 'Resting heart rate', value: '62 bpm', delta: '-3' } ] } },
        { type: 'AnalyticsChart', props: { title: 'Active minutes this week', dataKey: 'activity', kind: 'bar' } },
      ] },
      { name: 'Workouts', route: '/workouts', sections: [
        { type: 'DataTable', props: { title: 'Workout history', dataKey: 'workouts', columns: ['date', 'workout', 'duration', 'calories'] } },
      ] },
      { name: 'Plans', route: '/plans', sections: [
        { type: 'CardFeed', props: { title: 'Training plans', dataKey: 'plans', filters: ['All', 'Strength', 'Cardio', 'Mobility'], ctaLabel: 'Log a session', ctaHref: '/log-workout' } },
      ] },
      { name: 'Progress', route: '/progress', sections: [
        { type: 'AnalyticsChart', props: { title: 'Weight trend (kg)', dataKey: 'weightTrend', kind: 'line' } },
      ] },
      { name: 'Log Workout', route: '/log-workout', sections: [
        { type: 'RegistrationForm', props: { title: 'Log a workout', fields: ['Workout type', 'Duration (minutes)', 'Calories', 'Notes'], submitLabel: 'Save workout', successMessage: 'Workout saved. Nice work!' } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Sign in to your training log', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      activity: [
        { label: 'Mon', value: 45 }, { label: 'Tue', value: 30 }, { label: 'Wed', value: 60 },
        { label: 'Thu', value: 0 }, { label: 'Fri', value: 52 }, { label: 'Sat', value: 75 }, { label: 'Sun', value: 24 },
      ],
      weightTrend: [
        { label: 'W1', value: 78 }, { label: 'W2', value: 77.4 }, { label: 'W3', value: 77.1 },
        { label: 'W4', value: 76.5 }, { label: 'W5', value: 76.2 }, { label: 'W6', value: 75.8 },
      ],
      workouts: [
        { date: '2026-01-19', workout: 'Upper body strength', duration: '50 min', calories: 410 },
        { date: '2026-01-18', workout: '5K run', duration: '28 min', calories: 320 },
        { date: '2026-01-16', workout: 'Yoga flow', duration: '35 min', calories: 140 },
        { date: '2026-01-15', workout: 'Leg day', duration: '55 min', calories: 460 },
      ],
      plans: [
        { id: 'f1', title: 'Beginner Strength', date: '4 weeks', venue: '3 sessions / week', category: 'Strength' },
        { id: 'f2', title: 'Couch to 5K', date: '8 weeks', venue: '3 runs / week', category: 'Cardio' },
        { id: 'f3', title: 'Daily Mobility', date: '2 weeks', venue: '15 min / day', category: 'Mobility' },
      ],
    },
  },
  {
    id: 'real-estate-listings',
    name: 'Real Estate Listings',
    category: 'Real Estate',
    layout: 'topnav',
    description: 'Property listings with filters, property pages, site-visit requests and an agents directory.',
    tags: ['property', 'properties', 'real', 'estate', 'listings', 'apartments', 'homes', 'rent', 'buy', 'agents'],
    features: ['Property listings with filters', 'Property detail page', 'Site visit request form', 'Agents directory'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'DataTable', 'Footer'],
    thumbnail: { accent: '#14B8A6', blocks: ['hero', 'cards', 'table'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Find a home you will love', subtitle: 'Verified listings to buy or rent, with no hidden fees.', ctaLabel: 'Browse properties', ctaHref: '/properties', secondaryLabel: 'Talk to an agent', secondaryHref: '/agents' } },
        { type: 'CardFeed', props: { title: 'Featured properties', dataKey: 'properties', limit: 3, ctaLabel: 'View property', ctaHref: '/properties/detail' } },
      ] },
      { name: 'Properties', route: '/properties', sections: [
        { type: 'CardFeed', props: { title: 'All properties', dataKey: 'properties', filters: ['All', 'Buy', 'Rent', 'Commercial'], ctaLabel: 'View property', ctaHref: '/properties/detail' } },
      ] },
      { name: 'Property Detail', route: '/properties/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'properties', index: 0, ctaLabel: 'Schedule a visit', ctaHref: '/schedule-visit' } },
      ] },
      { name: 'Schedule Visit', route: '/schedule-visit', sections: [
        { type: 'RegistrationForm', props: { title: 'Schedule a site visit', fields: ['Name', 'Phone number', 'Property', 'Preferred date'], submitLabel: 'Request visit', successMessage: 'Visit requested. An agent will call you to confirm.' } },
      ] },
      { name: 'Agents', route: '/agents', sections: [
        { type: 'DataTable', props: { title: 'Our agents', dataKey: 'agents', columns: ['name', 'area', 'listings', 'phone'] } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Sign in to save properties', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      properties: [
        { id: 'r1', title: '3 BHK Apartment, Gachibowli', date: '₹1.2 Cr', venue: '1,650 sq ft · Ready to move', category: 'Buy', summary: 'East-facing apartment on the 9th floor with a clubhouse, pool and two covered parking slots.' },
        { id: 'r2', title: '2 BHK for Rent, Kondapur', date: '₹32,000 / month', venue: '1,150 sq ft · Semi-furnished', category: 'Rent', summary: 'Bright 2 BHK near the metro with modular kitchen and 24/7 security.' },
        { id: 'r3', title: 'Office Space, HITEC City', date: '₹1.1 L / month', venue: '2,400 sq ft · Plug and play', category: 'Commercial', summary: 'Furnished office for 40 seats with meeting rooms and power backup.' },
        { id: 'r4', title: 'Independent Villa, Kokapet', date: '₹3.4 Cr', venue: '4,200 sq ft · Gated community', category: 'Buy', summary: 'Four-bedroom villa with private garden, home theatre and solar power.' },
      ],
      agents: [
        { name: 'Priya Nair', area: 'Gachibowli, Kondapur', listings: 18, phone: '+91 90000 11111' },
        { name: 'Vikram Singh', area: 'HITEC City, Madhapur', listings: 24, phone: '+91 90000 22222' },
        { name: 'Asha Menon', area: 'Kokapet, Narsingi', listings: 11, phone: '+91 90000 33333' },
      ],
    },
  },
  {
    id: 'job-board',
    name: 'Job Board',
    category: 'Jobs',
    layout: 'topnav',
    description: 'Job listings, job detail pages, applications and an employer posting form for hiring platforms.',
    tags: ['jobs', 'hiring', 'careers', 'recruitment', 'candidates', 'employers', 'internships', 'apply', 'vacancies', 'talent'],
    features: ['Job listings with filters', 'Job detail page', 'Application form', 'Employer job posting', 'Application tracking'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'DataTable', 'Footer'],
    thumbnail: { accent: '#2563EB', blocks: ['hero', 'cards', 'table'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Find work you are proud of', subtitle: 'Hand-picked roles from fast-growing companies.', ctaLabel: 'Browse jobs', ctaHref: '/jobs', secondaryLabel: 'Post a job', secondaryHref: '/post-job' } },
        { type: 'CardFeed', props: { title: 'New this week', dataKey: 'jobs', limit: 3, ctaLabel: 'View job', ctaHref: '/jobs/detail' } },
      ] },
      { name: 'Jobs', route: '/jobs', sections: [
        { type: 'CardFeed', props: { title: 'Open roles', dataKey: 'jobs', filters: ['All', 'Engineering', 'Design', 'Marketing', 'Internship'], ctaLabel: 'View job', ctaHref: '/jobs/detail' } },
      ] },
      { name: 'Job Detail', route: '/jobs/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'jobs', index: 0, ctaLabel: 'Apply now', ctaHref: '/apply' } },
      ] },
      { name: 'Apply', route: '/apply', sections: [
        { type: 'RegistrationForm', props: { title: 'Apply for this role', fields: ['Full name', 'Email', 'Resume link', 'Why you?'], submitLabel: 'Submit application', successMessage: 'Application sent! The hiring team will be in touch.' } },
      ] },
      { name: 'Applications', route: '/applications', sections: [
        { type: 'DataTable', props: { title: 'Your applications', dataKey: 'applications', columns: ['role', 'company', 'applied', 'status'] } },
      ] },
      { name: 'Post a Job', route: '/post-job', sections: [
        { type: 'RegistrationForm', props: { title: 'Post a job', fields: ['Company', 'Job title', 'Location', 'Salary range', 'Description'], submitLabel: 'Publish job', successMessage: 'Your job is live.' } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Sign in to track applications', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      jobs: [
        { id: 'j1', title: 'Frontend Engineer (React)', date: '₹14–22 LPA', venue: 'Bengaluru · Hybrid', category: 'Engineering', summary: 'Own the customer dashboard, ship weekly and help shape our design system. 2+ years of React required.' },
        { id: 'j2', title: 'Product Designer', date: '₹12–18 LPA', venue: 'Remote', category: 'Design', summary: 'Design end-to-end flows for a fintech app used by two million people.' },
        { id: 'j3', title: 'Growth Marketing Associate', date: '₹8–12 LPA', venue: 'Mumbai · On-site', category: 'Marketing', summary: 'Run paid and lifecycle campaigns and report on what moves the needle.' },
        { id: 'j4', title: 'Backend Intern (Node.js)', date: '₹30,000 / month', venue: 'Hyderabad · 6 months', category: 'Internship', summary: 'Build APIs alongside senior engineers. Pre-placement offer for top performers.' },
      ],
      applications: [
        { role: 'Frontend Engineer (React)', company: 'Nimbus Labs', applied: '2026-01-14', status: 'Interview' },
        { role: 'Product Designer', company: 'PayWave', applied: '2026-01-10', status: 'Under review' },
        { role: 'Backend Intern (Node.js)', company: 'StackCraft', applied: '2026-01-05', status: 'Offer' },
      ],
    },
  },
  {
    id: 'healthcare-clinic',
    name: 'Healthcare Clinic',
    category: 'Healthcare',
    layout: 'topnav',
    description: 'Doctor directory, appointment booking and a patient appointments view for clinics and hospitals.',
    tags: ['clinic', 'doctors', 'healthcare', 'hospital', 'patients', 'medical', 'appointments', 'consultation', 'dental', 'health'],
    features: ['Doctor directory by speciality', 'Doctor profile page', 'Appointment booking form', 'Patient appointments table', 'Clinic services overview'],
    components: ['Navbar', 'Hero', 'FeatureGrid', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'DataTable', 'Footer'],
    thumbnail: { accent: '#06B6D4', blocks: ['hero', 'cards', 'table'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Care you can count on', subtitle: 'Book a consultation with experienced doctors, in clinic or online.', ctaLabel: 'Find a doctor', ctaHref: '/doctors', secondaryLabel: 'My appointments', secondaryHref: '/appointments' } },
        { type: 'FeatureGrid', props: { title: 'Our services', columns: 3, items: [
          { title: 'General medicine', text: 'Everyday health concerns and check-ups.' },
          { title: 'Specialist care', text: 'Cardiology, dermatology, paediatrics and more.' },
          { title: 'Online consults', text: 'Video consultations from home.' } ] } },
      ] },
      { name: 'Doctors', route: '/doctors', sections: [
        { type: 'CardFeed', props: { title: 'Our doctors', dataKey: 'doctors', filters: ['All', 'General', 'Cardiology', 'Dermatology', 'Paediatrics'], ctaLabel: 'View profile', ctaHref: '/doctors/detail' } },
      ] },
      { name: 'Doctor Detail', route: '/doctors/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'doctors', index: 0, ctaLabel: 'Book appointment', ctaHref: '/book-appointment' } },
      ] },
      { name: 'Book Appointment', route: '/book-appointment', sections: [
        { type: 'RegistrationForm', props: { title: 'Book an appointment', fields: ['Patient name', 'Phone number', 'Doctor', 'Preferred date', 'Symptoms'], submitLabel: 'Confirm appointment', successMessage: 'Appointment booked. You will get an SMS reminder.' } },
      ] },
      { name: 'My Appointments', route: '/appointments', sections: [
        { type: 'DataTable', props: { title: 'Upcoming appointments', dataKey: 'appointments', columns: ['doctor', 'date', 'time', 'status'] } },
      ] },
      { name: 'Login', route: '/login', sections: [
        { type: 'LoginForm', props: { title: 'Patient sign in', submitLabel: 'Sign in' } },
      ] },
    ],
    sampleData: {
      doctors: [
        { id: 'h1', title: 'Dr. Kavya Rao', date: 'MBBS, MD · 12 yrs', venue: 'Mon–Sat, 10 AM–2 PM', category: 'General', summary: 'Family physician focused on preventive care, diabetes and hypertension management.' },
        { id: 'h2', title: 'Dr. Arjun Mehta', date: 'MD, DM Cardiology · 15 yrs', venue: 'Tue–Sat, 4–8 PM', category: 'Cardiology', summary: 'Interventional cardiologist with a special interest in heart-failure clinics.' },
        { id: 'h3', title: 'Dr. Neha Kapoor', date: 'MD Dermatology · 9 yrs', venue: 'Mon–Fri, 11 AM–5 PM', category: 'Dermatology', summary: 'Treats acne, eczema and hair loss, and offers online follow-ups.' },
        { id: 'h4', title: 'Dr. Sameer Khan', date: 'MD Paediatrics · 11 yrs', venue: 'Mon–Sat, 9 AM–1 PM', category: 'Paediatrics', summary: 'Child specialist for vaccinations, growth checks and newborn care.' },
      ],
      appointments: [
        { doctor: 'Dr. Kavya Rao', date: '2026-01-21', time: '10:30', status: 'Confirmed' },
        { doctor: 'Dr. Neha Kapoor', date: '2026-01-28', time: '15:00', status: 'Online' },
      ],
    },
  },
  {
    id: 'nonprofit-donations',
    name: 'Nonprofit & Donations',
    category: 'Nonprofit',
    layout: 'topnav',
    description: 'Fundraising campaigns, online donations, volunteer sign-up and an impact report for NGOs and charities.',
    tags: ['ngo', 'nonprofit', 'charity', 'donations', 'donate', 'fundraising', 'volunteers', 'campaigns', 'causes', 'impact'],
    features: ['Campaign listings with progress', 'Campaign detail page', 'Donation form', 'Volunteer sign-up', 'Impact stats and chart'],
    components: ['Navbar', 'Hero', 'CardFeed', 'DetailPanel', 'RegistrationForm', 'StatsRow', 'AnalyticsChart', 'CTA', 'Footer'],
    thumbnail: { accent: '#EC4899', blocks: ['hero', 'cards', 'stats'] },
    pages: [
      { name: 'Home', route: '/', sections: [
        { type: 'Hero', props: { title: 'Small gifts, big change', subtitle: 'Fund education, clean water and meals for families in need.', ctaLabel: 'See campaigns', ctaHref: '/campaigns', secondaryLabel: 'Volunteer', secondaryHref: '/volunteer' } },
        { type: 'CardFeed', props: { title: 'Urgent campaigns', dataKey: 'campaigns', limit: 3, ctaLabel: 'Learn more', ctaHref: '/campaigns/detail' } },
        { type: 'CTA', props: { title: 'Every rupee is tracked', text: 'See exactly where your donation goes.', ctaLabel: 'View our impact', ctaHref: '/impact' } },
      ] },
      { name: 'Campaigns', route: '/campaigns', sections: [
        { type: 'CardFeed', props: { title: 'All campaigns', dataKey: 'campaigns', filters: ['All', 'Education', 'Water', 'Food', 'Health'], ctaLabel: 'Learn more', ctaHref: '/campaigns/detail' } },
      ] },
      { name: 'Campaign Detail', route: '/campaigns/detail', sections: [
        { type: 'DetailPanel', props: { dataKey: 'campaigns', index: 0, ctaLabel: 'Donate now', ctaHref: '/donate' } },
      ] },
      { name: 'Donate', route: '/donate', sections: [
        { type: 'RegistrationForm', props: { title: 'Make a donation', fields: ['Full name', 'Email', 'Amount (₹)', 'PAN (for 80G receipt)'], submitLabel: 'Donate', successMessage: 'Thank you! Your receipt has been emailed.' } },
      ] },
      { name: 'Volunteer', route: '/volunteer', sections: [
        { type: 'RegistrationForm', props: { title: 'Become a volunteer', fields: ['Full name', 'Phone number', 'City', 'Skills or interests'], submitLabel: 'Sign me up', successMessage: 'Welcome aboard! Our team will contact you.' } },
      ] },
      { name: 'Impact', route: '/impact', sections: [
        { type: 'StatsRow', props: { items: [
          { label: 'Raised this year', value: '₹48.6 L', delta: '+22%' },
          { label: 'Donors', value: '3,912', delta: '+640' },
          { label: 'Volunteers', value: '418', delta: '+57' },
          { label: 'Families helped', value: '1,250', delta: '+310' } ] } },
        { type: 'AnalyticsChart', props: { title: 'Donations by month (₹ thousands)', dataKey: 'donationsByMonth', kind: 'bar' } },
      ] },
    ],
    sampleData: {
      campaigns: [
        { id: 'n1', title: 'Books for Every Child', date: 'Ends 28 Feb', venue: 'Rural Telangana · ₹3.6 L of ₹5 L raised', category: 'Education', summary: 'Stock 40 village libraries with storybooks and textbooks for 6,000 children.' },
        { id: 'n2', title: 'Clean Water Wells', date: 'Ends 15 Mar', venue: 'Anantapur, AP · ₹4.2 L of ₹8 L raised', category: 'Water', summary: 'Dig and maintain borewells that give 12 villages safe drinking water all year.' },
        { id: 'n3', title: 'Hot Meals Drive', date: 'Ongoing', venue: 'Hyderabad · ₹2.3 L of ₹2.5 L raised', category: 'Food', summary: 'Serve 1,000 nutritious meals every day to daily-wage workers and their families.' },
        { id: 'n4', title: 'Mobile Health Camps', date: 'Ends 30 Apr', venue: 'Tribal districts · ₹1.3 L of ₹6 L raised', category: 'Health', summary: 'Free check-ups, medicines and referrals delivered by a travelling medical van.' },
      ],
      donationsByMonth: [
        { label: 'Aug', value: 310 }, { label: 'Sep', value: 365 }, { label: 'Oct', value: 420 },
        { label: 'Nov', value: 390 }, { label: 'Dec', value: 610 }, { label: 'Jan', value: 480 },
      ],
    },
  },
];
