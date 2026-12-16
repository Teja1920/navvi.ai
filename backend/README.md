# navvi.ai backend

Node.js + Express 5 + MongoDB (Mongoose).

```bash
cp .env.example .env
npm install
npm run dev      # nodemon, http://localhost:5000
npm test         # engine tests (no database needed)
```

## Structure

```
src/
  server.js            # connects MongoDB, starts the API
  app.js               # express app, middleware, routes
  config/              # env + db
  models/              # User, Project (brief, blend, app tree, snapshots, activity, test runs), Notification, UsageLog
  routes/
    auth.js            # /api/auth  request-otp, verify-otp, demo, me
    projects.js        # /api/projects  CRUD, duplicate, preview HTML, undo
    builder.js         # /api/brief, /api/templates, /api/blend, /api/generate, /api/edit-target, /api/test, /api/export
    account.js         # /api/notifications, /api/usage
  services/
    ai.js              # server-side Claude adapter + graceful fallback
    briefEngine.js     # Planner: idea -> product brief, refine
    recommend.js       # Smart template discovery scoring
    blendEngine.js     # duplicate/conflict detection, merge, reachable navigation
    generator.js       # builds the component tree (single source of truth)
    renderer.js        # sandboxed preview HTML + postMessage bridge
    editEngine.js      # component-scoped targeted edits + structural validation
    testRunner.js      # real checks (Babel JSX parse, links, overflow, responsive, handlers, runtime)
    exporter.js        # Vite + React + Tailwind project files + README
    usage.js           # quotas, usage logs, notifications, activity, snapshots
  data/templates.js    # template registry: Event Management, Booking, SaaS Dashboard, Community
```

## Main endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/request-otp` | send a 6-digit code |
| POST | `/api/auth/verify-otp` | sign in (JWT) |
| POST | `/api/auth/demo` | instant demo account |
| GET/POST | `/api/projects` | list (search, status) / create |
| GET/PATCH/DELETE | `/api/projects/:id` | read / rename / delete |
| POST | `/api/projects/:id/duplicate` | duplicate |
| GET | `/api/projects/:id/preview?route=/` | preview HTML for the iframe |
| POST | `/api/projects/:id/undo` | restore previous snapshot |
| POST | `/api/brief` · `/api/brief/refine` · PUT `/api/brief` | generate / refine / save + confirm |
| GET | `/api/templates` · `/api/templates/:id/preview` | catalogue / template preview |
| POST | `/api/templates/recommend` | brief-matched templates |
| POST | `/api/blend/propose` · `/preview` · `/apply` · `/reset` | Blend Studio |
| POST | `/api/generate` | build the app |
| POST | `/api/edit-target` | targeted edit |
| POST | `/api/test` · `/api/test/fix` | run checks / auto-fix |
| GET | `/api/export/:id/files` · `/zip` | code viewer / ZIP download |
| GET | `/api/notifications` · `/api/usage` · `/api/health` | account |

Security: helmet, CORS limited to `CLIENT_URL`, JSON body limit, zod validation on every body, rate limits on auth and AI routes, per-user quotas, all project queries scoped to the owner.
