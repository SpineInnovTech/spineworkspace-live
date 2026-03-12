# CI/CD and Auto Deployment

**Purpose:** Single reference for continuous integration and automatic deployments. Push to `main` (and optionally `staging`) triggers CI and path-filtered deploys to Cloudflare (Pages + Workers).

**References:** [GETTING_STARTED.md](GETTING_STARTED.md), [DEPLOYMENT_BEST_PRACTICES.md](DEPLOYMENT_BEST_PRACTICES.md), [DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md](DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md).

---

## 1. CI — Build & Validate

**Workflow:** `.github/workflows/ci.yml`

| Trigger | Branches |
|--------|----------|
| `pull_request` | `main`, `staging` |
| `push` | `main`, `staging` |

**Jobs:** Single job **Build & Validate** (typecheck → lint → test → build → E2E with Playwright). No deployment.

**Concurrency:** One run per ref; newer runs cancel in-progress.

---

## 2. Auto deployment on push to main / staging

Deployments are **path-filtered**: only runs when relevant paths change.

### 2.1 Frontend (Cloudflare Pages — app)

**Workflow:** `.github/workflows/deploy-frontend.yml`

| Trigger | Branches | Paths |
|--------|----------|--------|
| `push` | `main`, `staging` | `apps/web/**`, `packages/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-frontend.yml` |
| `workflow_dispatch` | — | — (manual: production / staging) |

**Action:** Builds `@integratewise/web`, deploys to Cloudflare Pages project **integratewise**. Production branch `main` → https://app.integratewise.ai; staging → Pages staging URL.

**Secrets required:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL`, and optionally `VITE_STREAM_URL`, `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN`, `VITE_LANDING_URL`.

---

### 2.2 Workers (Cloudflare Workers)

**Workflow:** `.github/workflows/deploy-workers.yml`

| Trigger | Branches | Paths |
|--------|----------|--------|
| `push` | `main` only | `services/**`, `packages/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-workers.yml` |
| `workflow_dispatch` | — | — (manual: service = all \| pipeline \| connector \| mcp-connector \| intelligence \| knowledge \| workflow \| l2 \| gateway; environment = staging \| production) |

**Action:** Runs `./scripts/deploy-all-workers.sh <env> <service>`. Post-deploy **Health Check** hits gateway, L2, think, govern.

**Secrets required:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

---

### 2.3 Landing (Cloudflare Pages — integratewise.ai)

**Workflow:** `.github/workflows/deploy-landing.yml`

| Trigger | Branches | Paths |
|--------|----------|--------|
| `push` | `main`, `staging` | `apps/landing/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-landing.yml` |
| `workflow_dispatch` | — | — (manual: production / staging) |

**Action:** Builds `apps/landing`, deploys to Cloudflare Pages project **integratewise-landing** (https://integratewise.ai).

**Secrets required:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_APP_ENTRY_URL`, `VITE_CONTACT_API_URL`.

---

### 2.4 Unified Cloudflare workflow (validate + optional frontend/workers)

**Workflow:** `.github/workflows/deploy-cloudflare.yml`

| Trigger | Branches | Paths |
|--------|----------|--------|
| `push` | `main`, `staging` | `apps/web/**`, `services/**`, `packages/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-cloudflare.yml` |
| `workflow_dispatch` | — | — (manual: target = frontend \| workers \| all; deploy_method; environment; skip_tests; dry_run) |

**On push:** Runs **Validate** (typecheck + build) then **Deploy Frontend** only. **Deploy Workers** runs only when triggered manually with `target = workers` or `target = all`.

**On workflow_dispatch:** You can run validate + deploy frontend and/or workers (e.g. `target = all`), with optional dry run and skip_tests.

---

## 3. Summary: what runs when you push to main

| Change in repo | CI | Deploy frontend (app) | Deploy workers | Deploy landing | Deploy-cloudflare (validate + frontend) |
|----------------|----|------------------------|----------------|----------------|------------------------------------------|
| `apps/web/**` or `packages/**` | ✅ | ✅ | — | — | ✅ (validate + frontend) |
| `services/**` or `packages/**` | ✅ | ✅ (packages) | ✅ (main only) | — | ✅ (validate + frontend) |
| `apps/landing/**` | ✅ | — | — | ✅ | — |
| Other (e.g. docs only) | ✅ | — | — | — | — |

So: **CI runs on every push/PR to main/staging.** Frontend and Workers each auto-deploy when their paths change; Landing deploys when `apps/landing/**` changes. The **deploy-cloudflare** workflow adds a validation job and, on push, deploys the frontend again (so frontend may deploy via both deploy-frontend and deploy-cloudflare when web/packages change).

---

## 4. Required GitHub secrets

Configure in **Settings → Secrets and variables → Actions** (or environment-specific):

| Secret | Used by |
|-------|--------|
| `CLOUDFLARE_API_TOKEN` | All deploy workflows |
| `CLOUDFLARE_ACCOUNT_ID` | All deploy workflows |
| `VITE_SUPABASE_URL` | deploy-frontend, deploy-cloudflare |
| `VITE_SUPABASE_ANON_KEY` | deploy-frontend, deploy-cloudflare |
| `VITE_API_BASE_URL` | deploy-frontend, deploy-cloudflare |
| `VITE_STREAM_URL`, `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN`, `VITE_LANDING_URL` | deploy-frontend, deploy-cloudflare (optional) |
| `VITE_APP_ENTRY_URL`, `VITE_CONTACT_API_URL` | deploy-landing |

---

## 5. Alternative: Cloudflare-native builds

You can rely on **Cloudflare’s Git integration** (Pages and/or Workers Builds) so that **push to main** triggers builds and deploys inside Cloudflare. In that case you may disable or narrow the GitHub Actions deploy workflows to avoid double deploys. See [DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md](DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md) and [GETTING_STARTED.md](GETTING_STARTED.md) (§ Deploy).

---

*CI runs on every PR/push; frontend, workers, and landing auto-deploy on push when their paths change. Secrets must be set in GitHub (and/or Cloudflare) for deploys to succeed.*
