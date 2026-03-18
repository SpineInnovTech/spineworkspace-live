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

Set env (e.g. root `.env` or Cursor Secrets) so the app has `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Then:

```bash
pnpm --filter @integratewise/web dev
```

Or run the sync script after editing root `.env`: `./scripts/sync-local-env.sh`. See **docs/LOCAL_DEVELOPMENT.md**.

## Build

```bash
pnpm build
```

## Deploy (Cloudflare only — no GitHub Actions)

**Deployment is via Cloudflare directly.** The repo is connected to Cloudflare; push to `main` triggers **Cloudflare Pages** (frontend) and **Cloudflare Workers** (backend). No GitHub Actions or repo secrets are used for deploy.

- **Frontend (Pages):** Set build env in Cloudflare Dashboard → Pages → your project → Settings → Environment variables: `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. See **docs/SECRETS_CHECKLIST.md**.
- **Workers:** Set secrets per Worker in Cloudflare Dashboard → Workers → &lt;worker&gt; → Settings → Variables and Secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY` (Think, Knowledge), etc. See **docs/SECRETS_CHECKLIST.md**.

**Optional (manual deploy):** From repo root, `./scripts/deploy-all-workers.sh production` (or `production gateway`) — requires `wrangler login` or `CLOUDFLARE_API_TOKEN` in env. See **docs/DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md**.

## Auth (apps/web)

Authenticated routes need:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Create `apps/web/.env.local` (gitignored) and restart the dev server after changes. Or use **root .env + sync:** see **docs/LOCAL_DEVELOPMENT.md** (wire all env vars locally; optional `scripts/sync-local-env.sh` to copy root .env to apps/web/.env.local and services/\*/.dev.vars).

## OpenRouter (Think / Knowledge)

For local runs of **Think** or **Knowledge** (e.g. `wrangler dev`), set **OPENROUTER_API_KEY** so AI features work. The workspace passes it into the integrated terminal from your environment; or copy root **.env.example** to **.env** or to `services/think/.dev.vars` / `services/knowledge/.dev.vars` and set the key. Production: set via Wrangler secrets. See **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md** §8.

## Key scripts (from root package.json)

| Script        | Command                                                              |
| ------------- | -------------------------------------------------------------------- |
| build         | `turbo build`                                                        |
| dev           | `turbo dev`                                                          |
| lint          | `turbo lint`                                                         |
| test          | `turbo test`                                                         |
| typecheck     | `turbo typecheck`                                                    |
| format        | `prettier --write` (all TS/JS/JSON/MD/CSS)                           |
| format:check  | `prettier --check`                                                   |
| preflight     | install (frozen) → typecheck → lint → test → build                   |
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
