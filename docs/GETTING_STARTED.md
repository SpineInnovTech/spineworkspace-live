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
- **Workers (script):** `./scripts/deploy-all-workers.sh production` (all) or `./scripts/deploy-all-workers.sh production gateway` (one). No Doppler; needs `CLOUDFLARE_API_TOKEN` or `wrangler login`.
- **Workers (CI/CD):** `.github/workflows/deploy-workers.yml` — on push to `main` (when `services/**` or `packages/**` change) or manual **workflow_dispatch**. Set repo secrets: `CLOUDFLARE_API_TOKEN`.
- **Workers (via Cloudflare):** Connect repo to [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) so **push to main** triggers deploy. See **[DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md](DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md)**.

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
| format | `prettier --write` (all TS/JS/JSON/MD/CSS) |
| format:check | `prettier --check` |
| preflight | install (frozen) → typecheck → lint → test → build |
| deploy:worker | `bash scripts/cloudflare-deploy-worker.sh` (see `scripts/README.md`) |

**Optional — pre-commit hooks:** Run `npx lefthook install` after clone to enable lint + typecheck on commit and test on push. See `docs/SINGLE_REPO_CONSOLIDATION.md`.

For more detail, see **CLAUDE.md** in the repo root.
