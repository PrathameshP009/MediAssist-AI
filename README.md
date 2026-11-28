# MediAssist AI — Frontend

Professional frontend for the MediAssist AI agentic healthcare platform. The **existing FastAPI +
PostgreSQL + Ollama (Qwen 2.5 3B) backend remains the brain**; this app only renders the UI and
calls its REST API.

## Stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui · TanStack Router (file-based routing) ·
TanStack Query · Axios · Lucide icons · react-markdown.

> Routing uses TanStack Router (the router this template is built on) instead of React Router;
> the page structure and protected routes are equivalent.

## Getting started
```bash
bun install            # or npm install
cp .env.example .env   # set VITE_API_BASE_URL
bun run dev            # http://localhost:8080
```

## Structure
```
src/
  routes/        pages (/, /login, /register, /patient/*, /doctor/*, /admin/*)
  components/app reusable app components (layout, states, logo, shared pages)
  components/ui  shadcn/ui primitives
  services/      api.ts (Axios client), endpoints.ts, *.service.ts per domain
  contexts/      auth-context.tsx (session + roles)
  hooks/         use-threads.ts (conversation index)
  types/         API types
  utils/         formatting, disclaimer, emergency keyword check
docs/BACKEND_INTEGRATION.md
```

## Backend integration
Only `POST /agent-chat` is wired to a known contract. All other endpoints are declared in
`src/services/endpoints.ts` as pending and show an "Integration pending" notice until you set their
paths. See **docs/BACKEND_INTEGRATION.md**.

The default local API is `http://127.0.0.1:8000`; override it with `VITE_API_BASE_URL` for any
deployment. Backend diagnostics are available at `/diagnostics` from sign-in and Settings.
The local API specification must be supplied before pending paths can be safely connected.

## Deployment
```bash
bun run build
```
Deploy the build to any static/edge host (or publish from Lovable). Set `VITE_API_BASE_URL` to your
publicly reachable FastAPI URL (a deployed site cannot reach `localhost` on your laptop — use a
tunnel such as ngrok/Cloudflare Tunnel or host the API) and add the site origin to FastAPI CORS.

## Medical safety
MediAssist AI provides informational assistance and does not replace professional medical diagnosis
or treatment. The chat shows an emergency warning when a message mentions possible emergency
symptoms. No regulatory compliance (e.g. HIPAA) is claimed.
