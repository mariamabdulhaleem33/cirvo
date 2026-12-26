# Cirvo — Virtual Office & Attendance Platform

React 19 + TypeScript + Vite frontend for the Cirvo virtual-office platform:
walkable isometric office with real mic/camera/screen-share, attendance
tracking, schedules, recordings, messaging, reports and billing — all wired
to the Laravel (Sanctum) backend.

## Stack

- **Vite 8 + React 19 + TypeScript** (strict)
- **TanStack Query** for all server state (no mock data)
- **React Router 7** — role-based areas: `/admin`, `/mentor`, `/student`
- **Tailwind CSS 4** + shadcn-style UI primitives, dark mode, full Arabic/RTL
- **react-hook-form + zod** for auth forms

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

### Environment

`.env` holds a single variable (see `.env.example`):

```
VITE_API_BASE_URL=
```

- **Development: leave it empty.** Requests go to the Vite dev-server proxy
  (`vite.config.ts`), which forwards `/api` and `/sanctum` to the Railway
  backend. This keeps the session cookie same-site — the backend session
  cookie is `SameSite=Lax`, so direct cross-origin XHR from the browser
  would not send it.
- **Production:** either host the frontend on the same domain as the API
  (the included `vercel.json` rewrites `/api/*` and `/sanctum/*` to the
  Railway backend), or configure the backend with `SESSION_SAME_SITE=None`,
  `SESSION_SECURE_COOKIE=true` and the frontend origin in Sanctum's
  stateful domains + CORS allowed origins.

## Scripts

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Dev server with HMR                   |
| `npm run build`   | Type-check (`tsc -b`) + production build |
| `npm run lint`    | ESLint (React Compiler rules enabled) |
| `npm run preview` | Preview the production build          |

## Project layout

```
src/
  components/    UI + feature components (dashboard, landing, auth)
  constants/     static config (navigation, office scene geometry)
  hooks/queries/ TanStack Query hooks per API resource
  lib/           auth helpers, API adapters, utils
  pages/         route pages (auth, dashboard per role, landing)
  routes/        router + role guards
  services/      API service layer (axios, Sanctum CSRF handled in apiClient)
  types/         shared TypeScript types
```

## Notes

- Auth is cookie-based (Sanctum). The client fetches `/sanctum/csrf-cookie`
  once and replays the `XSRF-TOKEN` on mutating requests.
- Org-scoped queries are keyed by the active organization stored in
  `sessionStorage` and are disabled until an org is known.
- The virtual-office canvas runs outside React state (refs + rAF); media
  devices are released automatically when leaving a meeting.
- Landing copy is editable per language: `GET /api/v1/site/{page}` is
  deep-merged over the built-in copy, pricing plans come from
  `GET /api/v1/plans`, and the contact form posts to `POST /api/v1/contact`
  (see [`docs/landing-api.md`](docs/landing-api.md)).
