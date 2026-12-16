# navvi.ai · V1 MVP

**From idea to product, with AI.** Imagine it. Blend it. Build it.

This repository contains the navvi.ai V1 prototype, built from the *navvi.ai Master Blueprint*:

| Folder | Stack |
| --- | --- |
| `frontend/` | React 19 + Vite + Tailwind CSS v4 + React Router |
| `backend/` | Node.js + Express 5 + MongoDB (Mongoose) |

## Quick start

You need **Node.js 20+** and **MongoDB** (local install, Docker, or a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd backend
cp .env.example .env        # Windows PowerShell: copy .env.example .env
npm install
npm run dev                 # http://localhost:5000  (check http://localhost:5000/api/health)

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Open http://localhost:5173 and click **Try CampusConnect Demo** to walk the whole journey without signing up.

No MongoDB installed? Either run `docker run -d -p 27017:27017 --name mongo mongo:7`, or create a free cluster on MongoDB Atlas and paste its connection string into `MONGODB_URI` in `backend/.env`.

## What is built (15 V1 screens)

| # | Screen | Route |
| --- | --- | --- |
| 1 | Landing page (taglines, 3 pillars, audience, founders) | `/` |
| 2 | Login / Demo access (email OTP, social "coming soon", instant demo, terms, onboarding modal) | `/login` |
| 3 | User dashboard (projects grid, status badges, search, filter, rename, duplicate, delete, CampusConnect quick start, empty state, notifications) | `/dashboard` |
| 4 | New project (idea textarea, inspiration chips, optional metadata, V1 scope notice) | `/projects/new` |
| 5 | AI product brief (overview, audience, roles, pages, features, structure, design; inline editing; completeness checklist; refine with AI) | `/projects/:id/brief` |
| 6 | Smart template discovery ("why this fits", match score, filters) | `/projects/:id/templates` |
| 7 | Template preview (multi-page, Desktop/Tablet/Mobile, Use / Select for Blend) | modal on screen 6 |
| 8 | Blend Studio (template slots, side-by-side, duplicate + conflict resolution, live merged sitemap, apply/reset) | `/projects/:id/blend` |
| 9 | Generation setup (pages, theme tokens, sample data toggle, staged progress) | `/projects/:id/setup` |
| 10 | AI builder workspace (3 panes: sidebar tabs, sandboxed iframe preview, AI panel) | `/projects/:id/builder` |
| 11 | Element selection & targeted editing (inspector, component badge, scoped edits, explanation card, undo) | builder |
| 12 | AI activity panel (Planner / UI Builder / Code Assistant / Debugger / Testing log, statuses, suggestions) | builder |
| 13 | Testing & issues (real checks, honest Passed / Warning / Failed / Not Run, Fix Issue with AI) | builder |
| 14 | Export & share (readiness checklist, code tree viewer, README, ZIP download, coming-soon badges) | `/projects/:id/export` |
| 15 | Profile & settings (account, preferences, plan tiers, usage meters, AI/API overview) | `/settings` |
| 16 | Project overview (journey progress, pages, version history + undo, last test run, activity, rename / duplicate / delete, ZIP) | `/projects/:id` |
| 17 | Notifications (full history, filters, mark all read, jump to project) | `/notifications` |
| 18 | Usage (AI actions, project slots, per-action and per-project breakdown) | `/usage` |
| 19 | Public template gallery (search, categories, live preview) | `/templates` |
| 20 | Terms of Service / Privacy Policy (draft placeholders linked from sign-in) | `/terms`, `/privacy` |

### Motion

The UI uses [framer-motion](https://motion.dev) for route transitions, staggered card and list entrances, animated modals, dropdowns and toasts, a staged progress animation while generating, and shimmer skeletons while data loads. Landing, login and 404 pages have a slow animated gradient background. Everything respects the operating system's *reduce motion* setting.

## AI engine

All AI work runs on the server (`backend/src/services/ai.js`). Keys never reach the browser.

* **No key set (default):** a deterministic built-in engine writes briefs, refines them, and applies targeted edits. Everything works offline and costs nothing.
* **With a key:** set `ANTHROPIC_API_KEY` in `backend/.env` and the Planner (brief) and Code Assistant (targeted edits) use Claude (`claude-opus-5-5` by default, change with `ANTHROPIC_MODEL`). Responses are validated with zod; if a call fails, the app falls back to the built-in engine and says so in the Activity Log.
* A Claude Pro subscription does **not** include API usage. Create an API key and set up billing separately at platform.claude.com.

## Assumptions and differences from the blueprint

* **Stack:** the blueprint suggests Next.js + Supabase. As requested, this build uses **React (Vite) + Express + MongoDB**. Supabase Row-Level Security is replaced by owner-scoped queries: every project lookup filters by the signed-in user.
* **Email OTP:** no email provider is connected yet. In development the API returns the code and the login screen shows it. In production (`NODE_ENV=production`) the code is only logged on the server until an email provider is added.
* **Social login, GitHub sync, VS Code, one-click deploy, Pro upgrades, Team/Enterprise, uploads** are shown as "Coming soon" and are not clickable, per the guardrails.
* **Phase 2+ prompts** (admin, billing, analytics, referrals, showcase, transactional email) are not built.
* Generated apps are **frontend prototypes with sample data**. The exported ZIP is a runnable Vite + React + Tailwind project.

## Tests

```bash
cd backend
npm test     # engine tests: brief, recommendations, blend, targeted edit, honest test runner, export
```
