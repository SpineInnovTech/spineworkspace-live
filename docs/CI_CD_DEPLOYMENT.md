# CI/CD and Deployment

**Deployment model:** **Cloudflare only.** The repo is connected directly to Cloudflare. Push to `main` triggers **Cloudflare Pages** (frontend) and **Cloudflare Workers** (backend). **No GitHub Actions are used for deploy**; all secrets and build env are set in the **Cloudflare Dashboard**. See [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md).

**References:** [GETTING_STARTED.md](GETTING_STARTED.md), [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md), [DEPLOYMENT_BEST_PRACTICES.md](DEPLOYMENT_BEST_PRACTICES.md), [DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md](DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md).

---

## 1. Where to set secrets (production)

| Where                  | What                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Cloudflare Pages**   | Build env: `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Never service key.              |
| **Cloudflare Workers** | Per-Worker secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY` (Think, Knowledge), etc. |

GitHub repo secrets are **not** used for deploy. See [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md).

---

## 2. CI — Build & Validate (optional)

**Workflow:** `.github/workflows/ci.yml`

| Trigger        | Branches          |
| -------------- | ----------------- |
| `pull_request` | `main`, `staging` |
| `push`         | `main`, `staging` |

**Jobs:** Single job **Build & Validate** (typecheck → lint → test → build → E2E with Playwright). No deployment.

**Concurrency:** One run per ref; newer runs cancel in-progress.

---

## 3. GitHub Actions (optional — not used for deploy)

If you enable GitHub Actions, the workflows below can run CI or manual deploys. **Production deploy is via Cloudflare** (Pages + Workers connected to GitHub); these workflows are optional.

### 3.1 Frontend (Cloudflare Pages — app)

**Workflow:** `.github/workflows/deploy-frontend.yml`

| Trigger             | Branches          | Paths                                                                                   |
| ------------------- | ----------------- | --------------------------------------------------------------------------------------- |
| `push`              | `main`, `staging` | `apps/web/**`, `packages/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-frontend.yml` |
| `workflow_dispatch` | —                 | — (manual: production / staging)                                                        |

**Action:** Builds `@integratewise/web`, deploys to Cloudflare Pages project **integratewise**. Production branch `main` → https://app.integratewise.ai; staging → Pages staging URL.

**If using this workflow:** Set GitHub secrets (see §5). Otherwise use Cloudflare Pages build (secrets in Cloudflare).

---

### 3.2 Workers (Cloudflare Workers)

**Workflow:** `.github/workflows/deploy-workers.yml`

| Trigger             | Branches    | Paths                                                                                                                                                              |
| ------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `push`              | `main` only | `services/**`, `packages/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-workers.yml`                                                                             |
| `workflow_dispatch` | —           | — (manual: service = all \| pipeline \| connector \| mcp-connector \| intelligence \| knowledge \| workflow \| l2 \| gateway; environment = staging \| production) |

**Action:** Runs `./scripts/deploy-all-workers.sh <env> <service>`. Post-deploy **Health Check** hits gateway, L2, think, govern.

**If using this workflow:** Set `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Otherwise deploy Workers via Cloudflare (Workers Builds or Dashboard).

---

### 3.3 Landing (Cloudflare Pages — integratewise.ai)

**Workflow:** `.github/workflows/deploy-landing.yml`

| Trigger             | Branches          | Paths                                                                       |
| ------------------- | ----------------- | --------------------------------------------------------------------------- |
| `push`              | `main`, `staging` | `apps/landing/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-landing.yml` |
| `workflow_dispatch` | —                 | — (manual: production / staging)                                            |

**Action:** Builds `apps/landing`, deploys to Cloudflare Pages project **integratewise-landing** (https://integratewise.ai).

**Secrets required:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `VITE_APP_ENTRY_URL`, `VITE_CONTACT_API_URL`.

---

### 3.4 Unified Cloudflare workflow (validate + optional frontend/workers)

**Workflow:** `.github/workflows/deploy-cloudflare.yml`

| Trigger             | Branches          | Paths                                                                                                    |
| ------------------- | ----------------- | -------------------------------------------------------------------------------------------------------- |
| `push`              | `main`, `staging` | `apps/web/**`, `services/**`, `packages/**`, `pnpm-lock.yaml`, `.github/workflows/deploy-cloudflare.yml` |
| `workflow_dispatch` | —                 | — (manual: target = frontend \| workers \| all; deploy_method; environment; skip_tests; dry_run)         |

**On push:** Runs **Validate** (typecheck + build) then **Deploy Frontend** only. **Deploy Workers** runs only when triggered manually with `target = workers` or `target = all`.

**On workflow_dispatch:** You can run validate + deploy frontend and/or workers (e.g. `target = all`), with optional dry run and skip_tests.

---

## 4. Summary (when GitHub Actions are enabled)

| Change in repo                 | CI  | Deploy frontend (app) | Deploy workers | Deploy landing | Deploy-cloudflare (validate + frontend) |
| ------------------------------ | --- | --------------------- | -------------- | -------------- | --------------------------------------- |
| `apps/web/**` or `packages/**` | ✅  | ✅                    | —              | —              | ✅ (validate + frontend)                |
| `services/**` or `packages/**` | ✅  | ✅ (packages)         | ✅ (main only) | —              | ✅ (validate + frontend)                |
| `apps/landing/**`              | ✅  | —                     | —              | ✅             | —                                       |
| Other (e.g. docs only)         | ✅  | —                     | —              | —              | —                                       |

So: **CI runs on every push/PR to main/staging.** Frontend and Workers each auto-deploy when their paths change; Landing deploys when `apps/landing/**` changes. The **deploy-cloudflare** workflow adds a validation job and, on push, deploys the frontend again (so frontend may deploy via both deploy-frontend and deploy-cloudflare when web/packages change).

---

## 5. GitHub secrets (only if you use the workflows above)

If you enable the deploy workflows, configure **Settings → Secrets and variables → Actions**:

| Secret                                                                       | Used by                            |
| ---------------------------------------------------------------------------- | ---------------------------------- |
| `CLOUDFLARE_API_TOKEN`                                                       | Deploy workflows                   |
| `CLOUDFLARE_ACCOUNT_ID`                                                      | Deploy workflows                   |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL`           | deploy-frontend, deploy-cloudflare |
| `VITE_STREAM_URL`, `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN`, `VITE_LANDING_URL` | Optional                           |
| `VITE_APP_ENTRY_URL`, `VITE_CONTACT_API_URL`                                 | deploy-landing                     |

**Primary path:** Use **Cloudflare’s Git integration** (Pages + Workers Builds). Set all secrets in **Cloudflare Dashboard**. See [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md) and [GETTING_STARTED.md](GETTING_STARTED.md) (§ Deploy).
