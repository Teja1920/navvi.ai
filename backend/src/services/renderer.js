/**
 * Live preview renderer (Prompt 19).
 * Renders one page of the component tree into a self-contained HTML document that runs
 * inside <iframe sandbox="allow-scripts">. A small PostMessage bridge handles route
 * navigation, element selection (data-navvi-id) and runtime error capture.
 */

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const attrs = (node, part) => `data-navvi-id="${esc(node.id)}" data-navvi-label="${esc(node.label || node.type)}"${part ? ` data-navvi-part="${part}"` : ''}`;

const sectionStyle = (s = {}) => `background:${s.bg};color:${s.text};padding:${s.paddingY ?? 48}px 24px;text-align:${s.align || 'left'}`;
const btnStyle = (s = {}) => `background:${s.buttonBg};color:${s.buttonText}`;

function link(href, label, node, cls = 'btn', style = '') {
  if (!label) return '';
  return `<a class="${cls}" href="#" data-href="${esc(href || '')}" data-navvi-part="${cls === 'btn' ? 'PrimaryButton' : 'SecondaryButton'}" style="${style}">${esc(label)}</a>`;
}

const SECTIONS = {
  Hero: (n) => `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap">
        <h1 class="h1">${esc(n.props.title)}</h1>
        <p class="lead">${esc(n.props.subtitle)}</p>
        <div class="row" style="justify-content:${n.style.align === 'center' ? 'center' : 'flex-start'}">
          ${link(n.props.ctaHref, n.props.ctaLabel, n, 'btn', btnStyle(n.style))}
          ${link(n.props.secondaryHref, n.props.secondaryLabel, n, 'btn-ghost')}
        </div>
      </div>
    </section>`,
  FeatureGrid: (n) => `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap">
        ${n.props.title ? `<h2 class="h2">${esc(n.props.title)}</h2>` : ''}
        <div class="grid" style="--cols:${Number(n.props.columns) || 3}">
          ${(n.props.items || []).map((it) => `<div class="card"><h3 class="h3">${esc(it.title)}</h3><p class="muted">${esc(it.text)}</p></div>`).join('')}
        </div>
      </div>
    </section>`,
  CardFeed: (n, data) => {
    const rows = (data[n.props.dataKey] || []).slice(0, n.props.limit || 99);
    return `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap">
        <h2 class="h2">${esc(n.props.title)}</h2>
        ${n.props.filters ? `<div class="row chips">${n.props.filters.map((f, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-filter="${esc(f)}">${esc(f)}</button>`).join('')}</div>` : ''}
        ${rows.length ? `<div class="grid" style="--cols:3">
          ${rows.map((r) => `<div class="card" data-cat="${esc(r.category)}">
            <span class="pill">${esc(r.category)}</span>
            <h3 class="h3">${esc(r.title)}</h3>
            <p class="muted">${esc(r.date)} · ${esc(r.venue)}</p>
            ${r.seats ? `<div class="bar"><span style="width:${Math.min(100, Math.round((r.registered / r.seats) * 100))}%"></span></div><p class="small">${esc(r.registered)}/${esc(r.seats)} spots taken</p>` : ''}
            ${link(n.props.ctaHref, n.props.ctaLabel, n, 'btn', btnStyle(n.style))}
          </div>`).join('')}
        </div>` : '<div class="empty">No items yet. Sample data is turned off.</div>'}
      </div>
    </section>`;
  },
  DetailPanel: (n, data) => {
    const r = (data[n.props.dataKey] || [])[n.props.index || 0];
    return `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap narrow">
        ${r ? `<span class="pill">${esc(r.category)}</span>
        <h1 class="h1" style="font-size:36px">${esc(r.title)}</h1>
        <p class="lead">${esc(r.date)} · ${esc(r.venue)}${r.organizer ? ` · by ${esc(r.organizer)}` : ''}</p>
        <div class="card"><p>${r.summary ? esc(r.summary) : `Join us for ${esc(r.title)}. Seats are limited: ${esc(r.seats - r.registered)} of ${esc(r.seats)} still available.`}</p></div>
        <div class="row">${link(n.props.ctaHref, n.props.ctaLabel, n, 'btn', btnStyle(n.style))}</div>` : '<div class="empty">No item selected.</div>'}
      </div>
    </section>`;
  },
  RegistrationForm: (n) => `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap narrow">
        <form class="card form" data-success="${esc(n.props.successMessage)}">
          <h2 class="h2">${esc(n.props.title)}</h2>
          ${(n.props.fields || []).map((f) => `<label>${esc(f)}<input required placeholder="${esc(f)}"/></label>`).join('')}
          <button class="btn" type="submit" data-navvi-part="PrimaryButton" style="${btnStyle(n.style)}">${esc(n.props.submitLabel)}</button>
          <p class="ok" hidden></p>
        </form>
      </div>
    </section>`,
  LoginForm: (n) => `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap narrow">
        <form class="card form" data-success="Signed in (prototype)">
          <h2 class="h2">${esc(n.props.title)}</h2>
          <label>Email<input type="email" required placeholder="you@example.com"/></label>
          <label>Password<input type="password" required placeholder="••••••••"/></label>
          <button class="btn" type="submit" data-navvi-part="PrimaryButton" style="${btnStyle(n.style)}">${esc(n.props.submitLabel)}</button>
          <p class="ok" hidden></p>
        </form>
      </div>
    </section>`,
  StatsRow: (n) => `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap"><div class="grid" style="--cols:4">
        ${(n.props.items || []).map((it) => `<div class="card"><p class="small">${esc(it.label)}</p><p class="stat">${esc(it.value)}</p><p class="small" style="color:${String(it.delta).startsWith('-') ? '#B91C1C' : '#047857'}">${esc(it.delta)}</p></div>`).join('')}
      </div></div>
    </section>`,
  AnalyticsChart: (n, data) => {
    const rows = data[n.props.dataKey] || [];
    const max = Math.max(1, ...rows.map((r) => r.value));
    return `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap"><div class="card">
        <h2 class="h2">${esc(n.props.title)}</h2>
        ${rows.length ? `<div class="chart">${rows.map((r) => `<div class="col"><span class="v" style="height:${Math.round((r.value / max) * 160)}px;background:${n.style.buttonBg}"></span><span class="small">${esc(r.label)}</span></div>`).join('')}</div>` : '<div class="empty">No data yet.</div>'}
      </div></div>
    </section>`;
  },
  DataTable: (n, data) => {
    const rows = data[n.props.dataKey] || [];
    return `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap"><div class="card" style="overflow-x:auto">
        <h2 class="h2">${esc(n.props.title)}</h2>
        <table><thead><tr>${n.props.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r) => `<tr>${n.props.columns.map((c) => `<td>${esc(r[c])}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${n.props.columns.length}" class="muted">No rows</td></tr>`}</tbody></table>
      </div></div>
    </section>`;
  },
  PostFeed: (n, data) => `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap narrow">
        <h2 class="h2">${esc(n.props.title)}</h2>
        ${(data[n.props.dataKey] || []).map((p) => `<div class="card"><strong>${esc(p.author)}</strong><p>${esc(p.text)}</p><p class="small">♥ ${esc(p.likes)}</p></div>`).join('') || '<div class="empty">No posts yet.</div>'}
      </div>
    </section>`,
  CTA: (n) => `
    <section ${attrs(n)} style="${sectionStyle(n.style)}">
      <div class="wrap">
        <h2 class="h2">${esc(n.props.title)}</h2>
        <p class="lead" style="color:inherit;opacity:.85">${esc(n.props.text)}</p>
        <div class="row" style="justify-content:${n.style.align === 'center' ? 'center' : 'flex-start'}">${link(n.props.ctaHref, n.props.ctaLabel, n, 'btn', btnStyle(n.style))}</div>
      </div>
    </section>`,
};

export const KNOWN_SECTION_TYPES = Object.keys(SECTIONS);

export function renderSection(node, data) {
  const fn = SECTIONS[node.type];
  if (!fn) return `<section ${attrs(node)} class="missing">Missing component: ${esc(node.type)}</section>`;
  return fn(node, data);
}

function renderNavbar(app, route) {
  const n = app.shell.navbar;
  const links = app.nav.map((l) => `<a href="#" data-href="${esc(l.route)}" class="${l.route === route ? 'active' : ''}">${esc(l.label)}</a>`).join('');
  const signIn = n.props.showSignIn ? `<a href="#" class="btn sm" data-href="/login" data-navvi-part="PrimaryButton" style="${btnStyle(n.style)}">Sign in</a>` : '';
  if (app.shell.layout === 'sidebar') {
    return `<aside class="sidebar" ${attrs(n)} style="background:${n.style.bg};color:${n.style.text}"><div class="brand">${esc(n.props.brand)}</div><nav>${links}</nav></aside>`;
  }
  return `<header class="navbar" ${attrs(n)} style="background:${n.style.bg};color:${n.style.text}"><div class="wrap row between"><div class="brand">${esc(n.props.brand)}</div><nav class="row">${links}${signIn}</nav></div></header>`;
}

function renderFooter(app) {
  const n = app.shell.footer;
  return `<footer ${attrs(n)} style="${sectionStyle(n.style)}"><div class="wrap small" style="color:inherit">${esc(n.props.text)}</div></footer>`;
}

const css = (t) => `
*{box-sizing:border-box}body{margin:0;font-family:${t.font},system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:${t.canvas};color:${t.text}}
.wrap{max-width:1120px;margin:0 auto}.narrow{max-width:640px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}.between{justify-content:space-between}
.h1{font-size:44px;line-height:1.1;margin:0 0 16px;font-weight:800}.h2{font-size:24px;margin:0 0 16px;font-weight:700}.h3{font-size:17px;margin:8px 0 4px}
.lead{font-size:18px;color:${t.muted};margin:0 0 24px}.muted{color:${t.muted};margin:4px 0}.small{font-size:13px;color:${t.muted};margin:4px 0}
.btn{display:inline-block;padding:10px 18px;border-radius:${t.radius - 2}px;text-decoration:none;font-weight:600;border:0;cursor:pointer;font-size:15px}.btn.sm{padding:7px 12px;font-size:14px}
.btn-ghost{display:inline-block;padding:10px 18px;border-radius:${t.radius - 2}px;text-decoration:none;font-weight:600;border:1px solid ${t.primary};color:${t.primary}}
.grid{display:grid;gap:16px;grid-template-columns:repeat(var(--cols),minmax(0,1fr))}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.h1{font-size:34px}}
@media(max-width:560px){.grid{grid-template-columns:1fr}.h1{font-size:28px}.navbar nav a:not(.btn){display:none}.layout{flex-direction:column}.sidebar{width:100%!important;min-height:auto!important}}
.card{background:#fff;border:1px solid #E5E7EB;border-radius:${t.radius}px;padding:20px;margin-bottom:12px}
.pill{display:inline-block;font-size:12px;padding:2px 10px;border-radius:999px;background:${t.surface};color:${t.primary};font-weight:600}
.chip{border:1px solid #D1D5DB;background:#fff;border-radius:999px;padding:6px 14px;cursor:pointer;font-size:14px}.chip.on{background:${t.primary};color:#fff;border-color:${t.primary}}.chips{margin-bottom:16px}
.bar{height:6px;background:#E5E7EB;border-radius:9px;margin:10px 0 2px;overflow:hidden}.bar span{display:block;height:100%;background:${t.accent}}
.form label{display:block;font-size:14px;font-weight:600;margin-bottom:12px}.form input{display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid #D1D5DB;border-radius:8px;font-size:15px}
.ok{color:#047857;font-weight:600}.empty{padding:32px;text-align:center;border:1px dashed #D1D5DB;border-radius:${t.radius}px;color:${t.muted}}
.stat{font-size:28px;font-weight:800;margin:4px 0}table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:10px;border-bottom:1px solid #E5E7EB}th{color:${t.muted};font-weight:600;text-transform:capitalize}
.chart{display:flex;align-items:flex-end;gap:12px;height:190px}.chart .col{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;justify-content:flex-end}.chart .v{width:100%;max-width:44px;border-radius:6px 6px 0 0}
.navbar{border-bottom:1px solid #E5E7EB;padding:14px 24px;position:sticky;top:0;z-index:5}.navbar nav a:not(.btn){color:inherit;text-decoration:none;font-size:15px;padding:6px 8px;border-radius:6px}.navbar nav a.active{background:${t.surface};color:${t.primary};font-weight:600}
.brand{font-weight:800;font-size:19px}.layout{display:flex;min-height:100vh}.sidebar{width:230px;min-height:100vh;padding:20px}.sidebar nav{display:flex;flex-direction:column;gap:4px;margin-top:24px}.sidebar nav a{color:inherit;text-decoration:none;padding:8px 10px;border-radius:8px;opacity:.85}.sidebar nav a.active{background:rgba(255,255,255,.14);opacity:1;font-weight:600}
.main{flex:1;min-width:0}.missing{padding:24px;background:#FEF2F2;color:#B91C1C}
[data-navvi-hover]{outline:2px dashed ${t.accent}!important;outline-offset:-2px;cursor:crosshair}[data-navvi-selected]{outline:2px solid ${t.accent}!important;outline-offset:-2px}
#navvi-badge{position:fixed;z-index:99;background:${t.primary};color:#fff;font:600 11px/1 system-ui;padding:5px 8px;border-radius:6px;pointer-events:none;display:none}
`;

const bridge = `
(function(){
  var inspect=false, selected=null, badge=document.getElementById('navvi-badge');
  function post(m){ parent.postMessage(Object.assign({source:'navvi-preview'},m),'*'); }
  window.addEventListener('error',function(e){ post({type:'runtime-error',message:e.message,stack:e.error&&e.error.stack}); });
  window.addEventListener('message',function(e){
    var d=e.data||{}; if(d.source!=='navvi-host')return;
    if(d.type==='inspect'){ inspect=!!d.on; if(!inspect){ clearHover(); badge.style.display='none'; } }
    if(d.type==='select'){ markSelected(d.id); }
  });
  function target(el){ return el && el.closest && el.closest('[data-navvi-id]'); }
  function clearHover(){ document.querySelectorAll('[data-navvi-hover]').forEach(function(n){n.removeAttribute('data-navvi-hover')}); }
  function markSelected(id){ document.querySelectorAll('[data-navvi-selected]').forEach(function(n){n.removeAttribute('data-navvi-selected')}); if(!id)return; var el=document.querySelector('[data-navvi-id="'+id+'"]'); if(el){el.setAttribute('data-navvi-selected','');} }
  document.addEventListener('mouseover',function(e){
    if(!inspect)return; clearHover(); var t=target(e.target); if(!t)return; t.setAttribute('data-navvi-hover','');
    var part=e.target.closest('[data-navvi-part]'); var r=t.getBoundingClientRect();
    badge.textContent=t.getAttribute('data-navvi-label')+(part?' > '+part.getAttribute('data-navvi-part'):'');
    badge.style.display='block'; badge.style.top=Math.max(0,r.top+4)+'px'; badge.style.left=(r.left+4)+'px';
  });
  document.addEventListener('click',function(e){
    var t=target(e.target);
    if(inspect){
      e.preventDefault(); e.stopPropagation(); if(!t)return;
      var part=e.target.closest('[data-navvi-part]');
      markSelected(t.getAttribute('data-navvi-id'));
      post({type:'element-selected',id:t.getAttribute('data-navvi-id'),label:t.getAttribute('data-navvi-label'),part:part?part.getAttribute('data-navvi-part'):null});
      return;
    }
    var a=e.target.closest('[data-href]');
    if(a){ e.preventDefault(); post({type:'navigate',route:a.getAttribute('data-href')}); return; }
    var chip=e.target.closest('[data-filter]');
    if(chip){ var f=chip.getAttribute('data-filter'); var sec=chip.closest('section');
      sec.querySelectorAll('[data-filter]').forEach(function(c){c.classList.toggle('on',c===chip)});
      sec.querySelectorAll('[data-cat]').forEach(function(c){ c.style.display=(f==='All'||c.getAttribute('data-cat')===f)?'':'none'; }); }
  },true);
  document.addEventListener('submit',function(e){
    e.preventDefault(); if(inspect)return; var f=e.target; var ok=f.querySelector('.ok'); if(ok){ ok.textContent=f.getAttribute('data-success'); ok.hidden=false; } f.reset();
  });
  post({type:'ready',height:document.body.scrollHeight});
})();`;

export function renderPreviewHtml(app, route = '/') {
  const page = app.pages.find((p) => p.route === route) || app.pages[0];
  const body = page.sections.map((s) => renderSection(s, app.data || {})).join('\n');
  const main = app.shell.layout === 'sidebar'
    ? `<div class="layout">${renderNavbar(app, page.route)}<main class="main">${body}${renderFooter(app)}</main></div>`
    : `${renderNavbar(app, page.route)}<main>${body}</main>${renderFooter(app)}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(app.name)} – ${esc(page.name)}</title><style>${css(app.theme)}</style></head>
<body>${main}<div id="navvi-badge"></div><script>${bridge}</script></body></html>`;
}
