# MoneyFlow

Minimalist personal expense tracker. Next.js (App Router) · TypeScript · Tailwind · Supabase · TanStack Query · Zod · React Hook Form · Recharts · Dexie · PWA.

## Setup

```bash
nvm use                      # reads .nvmrc (Node 20+)
yarn install
cp .env.example .env.local   # fill in your Supabase values
yarn dev                     # http://localhost:3000
```

Scripts: `yarn dev` · `yarn build` · `yarn start` · `yarn lint` · `yarn typecheck`

## Architecture

UI components → hooks (TanStack Query) → services (business logic) → repositories (fetch / Dexie) → Route Handlers (`src/app/api`) → Supabase.

- `src/components/ui`: atoms. `layout`: shell and nav. `providers`: app-wide providers.
- `src/lib/supabase`: browser (anon key), server (user session + RLS), admin (service role, guarded by `server-only`).
- `src/config/env.ts`: Zod-validated env. `SUPABASE_SERVICE_ROLE_KEY` is only readable on the server.
- `src/lib/db/dexie-db.ts`: offline outbox (lazy, browser only).
- `health-*` files are a small reference slice showing every layer.

## PWA

`src/app/manifest.ts`, `public/sw.js` (registered in production only), `/offline` fallback, icons in `public/icons`.
Test with `yarn build && yarn start`, then use "Install app" or Lighthouse.

## Deploy

Import the repo in Vercel and add the four env vars from `.env.example`.
