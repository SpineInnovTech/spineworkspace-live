# Getting Started

**Source of truth:** repo root `package.json`, `pnpm-workspace.yaml`, `CLAUDE.md`.

## Prerequisites

- **pnpm 9.x** (see `packageManager` in root `package.json`)
- Node.js 18+

## Install

```bash
pnpm install
```

## Monorepo layout

Workspace packages: `apps/*`, `services/*`, `packages/*` (see `pnpm-workspace.yaml`).

Main app: **apps/web** (Vite + React 18 SPA). Backend: Cloudflare Workers under **services/**.

## Run (frontend only)

Runs in mock mode; no backend required:

```bash
pnpm --filter @integratewise/web dev
```

## Run with live backend

Requires Doppler (or env) for API/base URL and secrets:

```bash
doppler run --config dev_web -- pnpm --filter @integratewise/web dev
```

## Build

```bash
pnpm build
```

## Deploy

- **Frontend:** Cloudflare Pages (e.g. connected to GitHub; push to main).
- **Gateway Worker:** Set secrets in Cloudflare, then:

```bash
wrangler deploy -c services/gateway/wrangler.toml
```

## Auth (apps/web)

Authenticated routes need:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Create `apps/web/.env.local` (gitignored) and restart the dev server after changes.

## Key scripts (from root package.json)

| Script | Command |
|--------|---------|
| build | `turbo build` |
| dev | `turbo dev` |
| lint | `turbo lint` |
| test | `turbo test` |
| typecheck | `turbo typecheck` |
| deploy:worker | `bash scripts/cloudflare-deploy-worker.sh` (see `scripts/README.md`) |

For more detail, see **CLAUDE.md** in the repo root.
