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

Create `apps/web/.env.local` (gitignored) and restart the dev server after changes. Or use **root .env + sync:** see **docs/LOCAL_DEVELOPMENT.md** (wire all env vars locally; optional `scripts/sync-local-env.sh` to copy root .env to apps/web/.env.local and services/*/.dev.vars).

## OpenRouter (Think / Knowledge)

For local runs of **Think** or **Knowledge** (e.g. `wrangler dev`), set **OPENROUTER_API_KEY** so AI features work. The workspace passes it into the integrated terminal from your environment; or copy root **.env.example** to **.env** or to `services/think/.dev.vars` / `services/knowledge/.dev.vars` and set the key. Production: set via Wrangler secrets. See **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md** §8.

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

After clone, run **once** to enable pre-commit (format-check, lint, typecheck) and pre-push (test):

```bash
lefthook install
```

Or from Cursor/VS Code: **Tasks: Run Task** → **pnpm: lefthook install**. Config: `lefthook.yml`. See **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md** for full Cursor workflow (hooks, rules, skills, subagents, commands).

## Cursor / VS Code

- **.vscode/settings.json** — Prettier default formatter, ESLint flat config, TypeScript workspace SDK, format-on-save, search exclusions.
- **.vscode/extensions.json** — Recommended: Prettier, ESLint, Tailwind, Error Lens, Vitest, Playwright.
- **.vscode/tasks.json** — Run from Command Palette: format, format check, lint, typecheck, dev (web), preview (web), test e2e (web), lefthook install, preflight (lint + typecheck + test + build).
- **.vscode/launch.json** — Debug: "Web app (Chrome)" (requires dev server on port 3000), "Playwright: debug current test".
- **.editorconfig** — Indent, line endings, trim trailing whitespace (editor-agnostic; aligns with Prettier).

For more detail, see **CLAUDE.md** in the repo root.
