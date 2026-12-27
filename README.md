# Cirvo — Virtual Office & Attendance Platform

React 19 + TypeScript + Vite frontend for the Cirvo virtual-office platform:
walkable 2D office with mic/camera/screen-share, a floor plan editor, guest
links, attendance tracking, schedules, recordings, messaging, reports and
billing, all wired to the Laravel (Sanctum) backend.

## Stack

- **Vite 8 + React 19 + TypeScript** (strict)
- **TanStack Query** for all server state (no mock data)
- **React Router 7** — role-based areas: `/admin`, `/mentor`, `/student`
- **Tailwind CSS 4** + shadcn-style UI primitives, dark mode, full Arabic/RTL
- **react-hook-form + zod** for auth forms
- **PixiJS 8** draws the office, **LiveKit** carries voice and video, and a
  WebSocket world server carries movement and presence

Supported browsers: Chrome and Edge 111, Safari 16.4, Firefox 128 or newer.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

### Environment

The main client variable in `.env` is (see `.env.example` for all settings):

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

### The office server

**Development:** the map connects to the same-origin `/world` WebSocket. Vite
forwards it to the world server and supplies the allowed upstream `Origin`, so
`http://localhost:5173` no longer receives the `403` that used to put the map
in offline mode. The defaults work with the supplied Railway backend; restart
`npm run dev` after changing any proxy setting.

```dotenv
API_PROXY_TARGET=https://api-production-02c752e5.up.railway.app
WORLD_PROXY_TARGET=wss://world-production-3639b651.up.railway.app
WORLD_PROXY_ORIGIN=https://web-production-80f2e45c.up.railway.app
```

These three settings are read only by `vite.config.ts`; they are not bundled
into browser JavaScript.

**Production:** the client uses the world URL returned with its API token.
Add the real frontend origin to the world server's allowlist on the backend.
Vercel rewrites do not proxy WebSocket upgrades, so the development proxy is
not a production substitute. See [`docs/virtual-office.md`](docs/virtual-office.md)
(Arabic) for connection checks, the design and the endpoints.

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
  constants/     static config (navigation, landing copy)
  features/      the virtual office: world, media, scene, editor, UI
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
- Org-scoped queries prefer the authenticated active membership from `/me`,
  use `sessionStorage` only as the initial fallback, and are keyed by that org
  so an account/org change cannot keep reading the previous tenant.
- The virtual-office canvas runs outside React state; microphone and camera
  are released when someone leaves the office.
- Landing copy is editable per language: `GET /api/v1/site/{page}` is
  deep-merged over the built-in copy, pricing plans come from
  `GET /api/v1/plans`, and the contact form posts to `POST /api/v1/contact`
  (see [`docs/landing-api.md`](docs/landing-api.md)).
- Platform admins receive those submissions at `/platform/contact-messages`.
  The protected inbox reads `GET /api/v1/platform/contact-messages`, polls for
  new messages, and uses `PATCH /api/v1/platform/contact-messages/{id}` with
  `{ handled: boolean }` to mark messages handled or reopen them.
- The attendance pages use role-scoped API rows, refresh pending verification
  statuses automatically, and never invent absence on the client. See the
  endpoint matrix and debugging guide in
  [`docs/attendance-audit.md`](docs/attendance-audit.md). The exact state/action
  matrix and the backend absence-finalizer requirements are documented in
  [`docs/attendance-finalization-contract.md`](docs/attendance-finalization-contract.md).
- Admin Overview uses the real teams, members, attendance ranges, presence and
  correction-request queue. Admins can correct attendance or dismiss a review
  from the overview; the endpoint and review-state matrix is in
  [`docs/overview-audit.md`](docs/overview-audit.md).
- The admin navbar search (`Ctrl/Cmd + K`) queries members and schedules through
  their API search parameters, filters teams and dashboard pages locally, and
  deep-links each result into a pre-filtered members, teams or schedules page.
