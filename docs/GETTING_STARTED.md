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

## Git hooks (Lefthook)

After clone, run **once** to enable pre-commit (lint + typecheck) and pre-push (test):

```bash
lefthook install
```

Or from Cursor/VS Code: **Tasks: Run Task** → **pnpm: lefthook install**. Config: `lefthook.yml`.

## Cursor / VS Code

- **.vscode/settings.json** — Prettier default formatter, ESLint flat config, TypeScript workspace SDK, format-on-save, search exclusions.
- **.vscode/extensions.json** — Recommended: Prettier, ESLint, Tailwind, Error Lens, Vitest, Playwright.
- **.vscode/tasks.json** — Run from Command Palette: format, lint, typecheck, dev (web), preview (web), test e2e (web), lefthook install.
- **.vscode/launch.json** — Debug: "Web app (Chrome)" (requires dev server on port 3000), "Playwright: debug current test".
- **.editorconfig** — Indent, line endings, trim trailing whitespace (editor-agnostic; aligns with Prettier).

For more detail, see **CLAUDE.md** in the repo root.
