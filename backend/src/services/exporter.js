/**
 * Code export (Prompts 9 & 31): turns the component tree into a runnable
 * Vite + React + Tailwind project. Each generated JSX element carries data-navvi-id.
 */

const pascal = (s) => s.replace(/[^a-zA-Z0-9]+/g, ' ').replace(/(?:^|\s)(\w)/g, (_, c) => c.toUpperCase()).replace(/\s/g, '');
export const pageComponentName = (page) => `${pascal(page.name) || 'Home'}Page`;

const COMPONENT_SOURCES = {
  Hero: `export default function Hero({ id, title, subtitle, ctaLabel, ctaHref, secondaryLabel, secondaryHref, styleTokens: s, navigate }) {
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\`, textAlign: s.align }}>
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-4xl font-extrabold leading-tight md:text-5xl">{title}</h1>
        <p className="mb-6 text-lg opacity-80">{subtitle}</p>
        <div className={\`flex flex-wrap gap-3 \${s.align === 'center' ? 'justify-center' : ''}\`}>
          {ctaLabel && <button onClick={() => navigate(ctaHref)} className="rounded-lg px-5 py-2.5 font-semibold" style={{ background: s.buttonBg, color: s.buttonText }}>{ctaLabel}</button>}
          {secondaryLabel && <button onClick={() => navigate(secondaryHref)} className="rounded-lg border border-current px-5 py-2.5 font-semibold">{secondaryLabel}</button>}
        </div>
      </div>
    </section>
  );
}
`,
  FeatureGrid: `const COLS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' };

export default function FeatureGrid({ id, title, items = [], columns = 3, styleTokens: s }) {
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\`, textAlign: s.align }}>
      <div className="mx-auto max-w-5xl">
        {title && <h2 className="mb-4 text-2xl font-bold">{title}</h2>}
        <div className={\`grid gap-4 sm:grid-cols-2 \${COLS[columns] || COLS[3]}\`}>
          {items.map((it) => (
            <div key={it.title} className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="font-semibold">{it.title}</h3>
              <p className="text-sm text-gray-600">{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`,
  CardFeed: `import { useState } from 'react';

export default function CardFeed({ id, title, rows = [], filters, limit, ctaLabel, ctaHref, styleTokens: s, navigate }) {
  const [filter, setFilter] = useState('All');
  const visible = rows.filter((r) => filter === 'All' || r.category === filter).slice(0, limit || rows.length);
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-4 text-2xl font-bold">{title}</h2>
        {filters && (
          <div className="mb-4 flex flex-wrap gap-2">
            {filters.map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={\`rounded-full border px-3 py-1 text-sm \${filter === f ? 'border-brand-700 bg-brand-700 text-white' : 'border-gray-300 bg-white'}\`}>{f}</button>
            ))}
          </div>
        )}
        {visible.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-gray-500">No items yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((r) => (
              <div key={r.id || r.title} className="rounded-xl border border-gray-200 bg-white p-5">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{r.category}</span>
                <h3 className="mt-2 font-semibold">{r.title}</h3>
                <p className="text-sm text-gray-600">{r.date} · {r.venue}</p>
                {r.seats ? <p className="mt-2 text-xs text-gray-500">{r.registered}/{r.seats} spots taken</p> : null}
                {ctaLabel && <button onClick={() => navigate(ctaHref)} className="mt-3 rounded-lg px-4 py-2 text-sm font-semibold" style={{ background: s.buttonBg, color: s.buttonText }}>{ctaLabel}</button>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
`,
  DetailPanel: `export default function DetailPanel({ id, rows = [], index = 0, ctaLabel, ctaHref, styleTokens: s, navigate }) {
  const r = rows[index];
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <div className="mx-auto max-w-2xl">
        {r ? (
          <>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{r.category}</span>
            <h1 className="my-3 text-3xl font-extrabold">{r.title}</h1>
            <p className="mb-4 text-gray-600">{r.date} · {r.venue}</p>
            <div className="mb-4 rounded-xl border border-gray-200 bg-white p-5">{r.summary ? r.summary : <>Seats left: {r.seats - r.registered} of {r.seats}</>}</div>
            <button onClick={() => navigate(ctaHref)} className="rounded-lg px-5 py-2.5 font-semibold" style={{ background: s.buttonBg, color: s.buttonText }}>{ctaLabel}</button>
          </>
        ) : <p>No item selected.</p>}
      </div>
    </section>
  );
}
`,
  RegistrationForm: `import { useState } from 'react';

export default function RegistrationForm({ id, title, fields = [], submitLabel, successMessage, styleTokens: s }) {
  const [done, setDone] = useState(false);
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <form className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-6" onSubmit={(e) => { e.preventDefault(); setDone(true); e.currentTarget.reset(); }}>
        <h2 className="mb-4 text-2xl font-bold">{title}</h2>
        {fields.map((f) => (
          <label key={f} className="mb-3 block text-sm font-semibold">{f}
            <input required placeholder={f} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 font-normal" />
          </label>
        ))}
        <button type="submit" className="rounded-lg px-5 py-2.5 font-semibold" style={{ background: s.buttonBg, color: s.buttonText }}>{submitLabel}</button>
        {done && <p className="mt-3 font-semibold text-emerald-700">{successMessage}</p>}
      </form>
    </section>
  );
}
`,
  LoginForm: `import { useState } from 'react';

export default function LoginForm({ id, title, submitLabel, styleTokens: s }) {
  const [done, setDone] = useState(false);
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <form className="mx-auto max-w-md rounded-xl border border-gray-200 bg-white p-6" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
        <h2 className="mb-4 text-2xl font-bold">{title}</h2>
        <label className="mb-3 block text-sm font-semibold">Email<input type="email" required className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" /></label>
        <label className="mb-3 block text-sm font-semibold">Password<input type="password" required className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" /></label>
        <button type="submit" className="rounded-lg px-5 py-2.5 font-semibold" style={{ background: s.buttonBg, color: s.buttonText }}>{submitLabel}</button>
        {done && <p className="mt-3 text-sm text-emerald-700">Signed in (prototype - connect real auth next).</p>}
      </form>
    </section>
  );
}
`,
  StatsRow: `export default function StatsRow({ id, items = [], styleTokens: s }) {
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.label} className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">{it.label}</p>
            <p className="text-2xl font-extrabold">{it.value}</p>
            <p className={\`text-sm \${String(it.delta).startsWith('-') ? 'text-red-700' : 'text-emerald-700'}\`}>{it.delta}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
`,
  AnalyticsChart: `export default function AnalyticsChart({ id, title, rows = [], styleTokens: s }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <div className="mx-auto max-w-5xl rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-xl font-bold">{title}</h2>
        <div className="flex h-48 items-end gap-3">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-1 flex-col items-center justify-end gap-1">
              <div className="w-full max-w-11 rounded-t-md" style={{ height: \`\${(r.value / max) * 160}px\`, background: s.buttonBg }} />
              <span className="text-xs text-gray-500">{r.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`,
  DataTable: `export default function DataTable({ id, title, rows = [], columns = [], styleTokens: s }) {
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <div className="mx-auto max-w-5xl overflow-x-auto rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-xl font-bold">{title}</h2>
        <table className="w-full text-left text-sm">
          <thead><tr>{columns.map((c) => <th key={c} className="border-b p-2 capitalize text-gray-500">{c}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{columns.map((c) => <td key={c} className="border-b p-2">{r[c]}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
`,
  PostFeed: `export default function PostFeed({ id, title, rows = [], styleTokens: s }) {
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <div className="mx-auto max-w-2xl">
        <h2 className="mb-4 text-2xl font-bold">{title}</h2>
        {rows.map((p, i) => (
          <div key={i} className="mb-3 rounded-xl border border-gray-200 bg-white p-5">
            <strong>{p.author}</strong>
            <p>{p.text}</p>
            <p className="text-sm text-gray-500">♥ {p.likes}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
`,
  CTA: `export default function CTA({ id, title, text, ctaLabel, ctaHref, styleTokens: s, navigate }) {
  return (
    <section data-navvi-id={id} style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\`, textAlign: s.align }}>
      <h2 className="mb-2 text-2xl font-bold">{title}</h2>
      <p className="mb-4 opacity-85">{text}</p>
      <button onClick={() => navigate(ctaHref)} className="rounded-lg px-5 py-2.5 font-semibold" style={{ background: s.buttonBg, color: s.buttonText }}>{ctaLabel}</button>
    </section>
  );
}
`,
};

const SHELL_SOURCES = {
  Navbar: `export default function Navbar({ id, brand, nav, route, showSignIn, styleTokens: s, navigate }) {
  return (
    <header data-navvi-id={id} className="sticky top-0 z-10 border-b border-gray-200 px-6 py-3" style={{ background: s.bg, color: s.text }}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <button onClick={() => navigate('/')} className="text-lg font-extrabold">{brand}</button>
        <nav className="flex flex-wrap items-center gap-1">
          {nav.map((l) => (
            <button key={l.route} onClick={() => navigate(l.route)} className={\`rounded-md px-2 py-1 text-sm \${route === l.route ? 'bg-brand-50 font-semibold text-brand-700' : ''}\`}>{l.label}</button>
          ))}
          {showSignIn && <button onClick={() => navigate('/login')} className="ml-2 rounded-lg px-3 py-1.5 text-sm font-semibold" style={{ background: s.buttonBg, color: s.buttonText }}>Sign in</button>}
        </nav>
      </div>
    </header>
  );
}
`,
  Sidebar: `export default function Sidebar({ id, brand, nav, route, styleTokens: s, navigate }) {
  return (
    <aside data-navvi-id={id} className="w-full p-5 md:min-h-screen md:w-56" style={{ background: s.bg, color: s.text }}>
      <div className="mb-6 text-lg font-extrabold">{brand}</div>
      <nav className="flex flex-col gap-1">
        {nav.map((l) => (
          <button key={l.route} onClick={() => navigate(l.route)} className={\`rounded-lg px-3 py-2 text-left \${route === l.route ? 'bg-white/15 font-semibold' : 'opacity-85'}\`}>{l.label}</button>
        ))}
      </nav>
    </aside>
  );
}
`,
  Footer: `export default function Footer({ id, text, styleTokens: s }) {
  return (
    <footer data-navvi-id={id} className="text-sm" style={{ background: s.bg, color: s.text, padding: \`\${s.paddingY}px 24px\` }}>
      <div className="mx-auto max-w-5xl">{text}</div>
    </footer>
  );
}
`,
};

const DATA_TYPES = new Set(['CardFeed', 'DetailPanel', 'AnalyticsChart', 'DataTable', 'PostFeed']);

function pageSource(page) {
  const types = [...new Set(page.sections.map((s) => s.type))].filter((t) => COMPONENT_SOURCES[t]);
  const imports = types.map((t) => `import ${t} from '../components/${t}.jsx';`).join('\n');
  const body = page.sections.filter((s) => COMPONENT_SOURCES[s.type]).map((s) => {
    const { dataKey, ...rest } = s.props;
    const dataProp = DATA_TYPES.has(s.type) ? ` rows={data[${JSON.stringify(dataKey)}] || []}` : '';
    return `      <${s.type} id=${JSON.stringify(s.id)} {...${JSON.stringify(rest)}}${dataProp} styleTokens={${JSON.stringify(s.style)}} navigate={navigate} />`;
  }).join('\n');
  return `${imports}
import data from '../data/sampleData.json';

/** ${page.name} (${page.route}) - generated by navvi.ai */
export default function ${pageComponentName(page)}({ navigate }) {
  return (
    <>
${body}
    </>
  );
}
`;
}

function appSource(app) {
  const imports = app.pages.map((p) => `import ${pageComponentName(p)} from './pages/${pageComponentName(p)}.jsx';`).join('\n');
  const routes = app.pages.map((p) => `  ${JSON.stringify(p.route)}: ${pageComponentName(p)},`).join('\n');
  const shell = app.shell.navbar.type;
  const nb = app.shell.navbar;
  const ft = app.shell.footer;
  const shellEl = `<${shell} id=${JSON.stringify(nb.id)} brand=${JSON.stringify(nb.props.brand)} nav={NAV} route={route} showSignIn={${Boolean(nb.props.showSignIn)}} styleTokens={${JSON.stringify(nb.style)}} navigate={navigate} />`;
  const footerEl = `<Footer id=${JSON.stringify(ft.id)} text=${JSON.stringify(ft.props.text)} styleTokens={${JSON.stringify(ft.style)}} />`;
  const layout = app.shell.layout === 'sidebar'
    ? `    <div className="flex min-h-screen flex-col md:flex-row">
      ${shellEl}
      <main className="min-w-0 flex-1">
        <Page navigate={navigate} />
        ${footerEl}
      </main>
    </div>`
    : `    <div className="min-h-screen">
      ${shellEl}
      <main>
        <Page navigate={navigate} />
      </main>
      ${footerEl}
    </div>`;
  return `import { useEffect, useState } from 'react';
import ${shell} from './components/${shell}.jsx';
import Footer from './components/Footer.jsx';
${imports}

const ROUTES = {
${routes}
};
const NAV = ${JSON.stringify(app.nav)};
const HOME = ${JSON.stringify(app.pages[0].route)};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : HOME;
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const navigate = (to) => { window.location.hash = to; window.scrollTo(0, 0); };
  const Page = ROUTES[route] || ROUTES[HOME];
  return (
${layout}
  );
}
`;
}

function readme(project, app, testRun) {
  const t = testRun?.summary;
  return `# ${app.name}

${project.brief?.overview || project.idea}

Generated with **navvi.ai** (V1 functional frontend prototype).

## Run it locally

\`\`\`bash
npm install
npm run dev
\`\`\`

Then open http://localhost:5173.

## Pages

| Page | Route |
| --- | --- |
${app.pages.map((p) => `| ${p.name} | \`#${p.route}\` |`).join('\n')}

## User roles

${(project.brief?.roles || []).map((r) => `- **${r.name}**: ${r.description}`).join('\n') || '- Not specified'}

## Core features

${(project.brief?.features || []).map((f) => `- ${f.name} (${f.priority})`).join('\n') || '- See pages above'}

## Project structure

\`\`\`
src/
  App.jsx              # shell + hash router
  components/          # reusable blocks (each element has data-navvi-id)
  pages/               # one file per page
  data/sampleData.json # ${app.usesSampleData ? 'sample data used by the prototype' : 'empty data sources - connect your backend'}
\`\`\`

## Status and limitations

- This is a **frontend prototype**. Forms and sign-in are simulated; connect a real backend before launch.
${app.usesSampleData ? '- The app uses **placeholder sample data**. Replace `src/data/sampleData.json` with real data.\n' : ''}- Last test run: ${t ? `${t.passed} passed, ${t.warnings} warnings, ${t.failed} failed, ${t.notRun} not run` : 'tests have not been run'}.

## Design tokens

${Object.entries(app.theme).map(([k, v]) => `- ${k}: \`${v}\``).join('\n')}
`;
}

/** Build every file of the exported project. Returns [{ path, content }]. */
export function buildProjectFiles(project, app) {
  const testRun = project.testRuns?.[project.testRuns.length - 1];
  const used = new Set(app.pages.flatMap((p) => p.sections.map((s) => s.type)).filter((t) => COMPONENT_SOURCES[t]));
  const files = [
    { path: 'package.json', content: JSON.stringify({
      name: (app.name || 'navvi-app').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      private: true, version: '0.1.0', type: 'module',
      scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
      dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
      devDependencies: { '@tailwindcss/vite': '^4.0.0', '@vitejs/plugin-react': '^4.3.0', tailwindcss: '^4.0.0', vite: '^6.0.0' },
    }, null, 2) },
    { path: 'vite.config.js', content: `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport tailwindcss from '@tailwindcss/vite';\n\nexport default defineConfig({ plugins: [react(), tailwindcss()] });\n` },
    { path: 'index.html', content: `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${app.name}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.jsx"></script>\n  </body>\n</html>\n` },
    { path: 'src/index.css', content: `@import "tailwindcss";\n\n@theme {\n  --color-brand-50: ${app.theme.surface};\n  --color-brand-700: ${app.theme.primary};\n  --color-accent: ${app.theme.accent};\n  --font-sans: ${app.theme.font}, system-ui, sans-serif;\n}\n\nbody { background: ${app.theme.canvas}; color: ${app.theme.text}; }\n` },
    { path: 'src/main.jsx', content: `import { StrictMode } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App.jsx';\nimport './index.css';\n\ncreateRoot(document.getElementById('root')).render(\n  <StrictMode>\n    <App />\n  </StrictMode>\n);\n` },
    { path: 'src/App.jsx', content: appSource(app) },
    { path: `src/components/${app.shell.navbar.type}.jsx`, content: SHELL_SOURCES[app.shell.navbar.type] },
    { path: 'src/components/Footer.jsx', content: SHELL_SOURCES.Footer },
    ...[...used].map((t) => ({ path: `src/components/${t}.jsx`, content: COMPONENT_SOURCES[t] })),
    ...app.pages.map((p) => ({ path: `src/pages/${pageComponentName(p)}.jsx`, content: pageSource(p) })),
    { path: 'src/data/sampleData.json', content: JSON.stringify(app.data || {}, null, 2) },
    { path: 'README.md', content: readme(project, app, testRun) },
  ];
  return files;
}

export { COMPONENT_SOURCES };
