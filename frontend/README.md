# navvi.ai frontend

React 19 + Vite + Tailwind CSS v4 + React Router.

```bash
npm install
npm run dev      # http://localhost:5173 (proxies /api to http://localhost:5000)
npm run build
```

Design tokens (deep forest green, mint, off-white, charcoal) live in `src/index.css` under `@theme`, with shared classes (`btn-primary`, `card`, `input`, `chip`, ...) defined as Tailwind utilities.

```
src/
  App.jsx                    # routes for the 15 screens
  lib/api.js                 # fetch wrapper (JWT), ZIP download
  context/                   # auth + toasts
  components/                # header + notification center, stepper, modal, preview iframe, template thumbnails
  components/builder/        # left sidebar, AI chat, activity log, tests panel
  pages/                     # Landing, Login, Dashboard, NewProject, Brief, Templates, Blend, Setup, Builder, Export, Settings
```

Builder shortcuts: `E` toggles Select Element, `Ctrl/Cmd + Z` undoes, `Esc` clears the selection.

For production, set `VITE_API_URL` to the API origin and `CLIENT_URL` on the backend to the frontend origin.
