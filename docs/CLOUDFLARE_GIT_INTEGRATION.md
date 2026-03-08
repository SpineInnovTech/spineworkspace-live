# Cloudflare Native Git Integration — Implementation Guide

Replace GitHub Actions deployment with **Cloudflare Workers Builds**: connect the repo once per Worker and let Cloudflare build and deploy on push to `main`.

---

## Next steps

1. **Connect Cloudflare Builds** for each Worker using the settings in this doc (Phase 1 below).
2. **Push to `main`** — triggers automatic deployments for connected Workers.
3. **Or deploy now** from your machine:  
   `./scripts/cloudflare-deploy-worker.sh <service> production`  
   (e.g. `./scripts/cloudflare-deploy-worker.sh gateway production`)

### Via Cloudflare MCP

**Connecting** a repo to a Worker (Builds Git integration) is **not** available via the Cloudflare MCP — it is done in the Dashboard (Settings → Builds → Connect). The API for project/repo connection is not exposed in the current MCP.

**Monitoring** (after connections are set up in the Dashboard) can be done via the Cloudflare Builds MCP:

- **List workers** — get all Workers in the account
- **Set active worker** — by Worker ID (see table below) for subsequent build queries
- **List builds** — `workers_builds_list_builds` for the active worker
- **Get build** — `workers_builds_get_build` by build UUID
- **Get build logs** — `workers_builds_get_build_logs` for a build UUID

**Worker IDs** (for MCP / scripts; account `a1bbbb12a32cdbb68dd170b09fe8b5f3`):

| Worker name                  | Worker ID (tag)     |
|-----------------------------|---------------------|
| integratewise-pipeline      | `d493e7bd7c1f42c6a6b2413d6a99b784` |
| integratewise-connector    | `002ed5ccb1bb421fbda900add13172fc` |
| integratewise-intelligence  | `b5f7c89899c745649de0bf43ba7be8e8` |
| integratewise-knowledge     | `d58381862b054f9bbcd4a9d13231d9dc` |
| integratewise-bff          | `a4a17980ebc643de9f2725cf5a5cdda9` |
| integratewise-l2           | `323d49b2f7724c24bc63675113f22343` |
| integratewise-gateway      | `70f40edc151f49209f45edadcd86d9dc` |

---

## Worker → Repo Mapping (v3.6)

Deploy **in this order** (downstream first, gateway last):

| # | Cloudflare Worker Name      | Repo Path            | Service key for script |
|---|-----------------------------|----------------------|-------------------------|
| 1 | `integratewise-pipeline`    | `services/pipeline`   | `pipeline` |
| 2 | `integratewise-connector`   | `services/connector` | `connector` |
| 3 | `integratewise-intelligence`| `services/intelligence` | `intelligence` |
| 4 | `integratewise-knowledge`   | `services/knowledge`  | `knowledge` |
| 5 | `integratewise-bff`         | `services/workflow`   | `bff` |
| 6 | `integratewise-l2`          | `services/l2`         | `l2` |
| 7 | `integratewise-gateway`     | `services/gateway`    | `gateway` |

---

## Phase 1: Connect GitHub in Cloudflare (Workers Builds)

Use **the same repo and repo root** for all 7 Workers. Each Worker has its own Build connection and a **different deploy command**.

1. **Dashboard:** [Workers & Pages](https://dash.cloudflare.com/a1bbbb12a32cdbb68dd170b09fe8b5f3/workers-and-pages)
2. For **each** Worker in the table above:
   - Click the Worker (e.g. `integratewise-gateway`)
   - Go to **Settings** → **Builds**
   - Click **Connect** (GitHub or GitLab)
   - Authorize if needed, then select repository: **`NirmalPrinceJ/integratewise-live`**
   - Configure:

| Field | Value |
|-------|--------|
| **Root directory** | *(leave empty — use repo root)* |
| **Production branch** | `main` |
| **Build command** | `pnpm install` |
| **Deploy command** | *(see per-Worker deploy commands below)* |
| **Build watch paths** *(optional)* | *(see per-Worker watch paths below)* |

### Per-Worker deploy command

In **Deploy command**, set exactly one of these (replace the Worker name in the URL with your Worker):

| Worker | Deploy command |
|--------|----------------|
| integratewise-pipeline | `./scripts/cloudflare-deploy-worker.sh pipeline production` |
| integratewise-connector | `./scripts/cloudflare-deploy-worker.sh connector production` |
| integratewise-intelligence | `./scripts/cloudflare-deploy-worker.sh intelligence production` |
| integratewise-knowledge | `./scripts/cloudflare-deploy-worker.sh knowledge production` |
| integratewise-bff | `./scripts/cloudflare-deploy-worker.sh bff production` |
| integratewise-l2 | `./scripts/cloudflare-deploy-worker.sh l2 production` |
| integratewise-gateway | `./scripts/cloudflare-deploy-worker.sh gateway production` |

Alternative (if your shell doesn’t run `./scripts`):  
`pnpm run deploy:worker -- <service> production`  
e.g. `pnpm run deploy:worker -- gateway production`.

### Per-Worker build watch paths (optional)

So only relevant changes trigger a build:

| Worker | Include paths |
|--------|----------------|
| integratewise-pipeline | `services/pipeline/**`, `packages/**` |
| integratewise-connector | `services/connector/**`, `packages/**` |
| integratewise-intelligence | `services/intelligence/**`, `packages/**` |
| integratewise-knowledge | `services/knowledge/**`, `packages/**` |
| integratewise-bff | `services/workflow/**`, `packages/**` |
| integratewise-l2 | `services/l2/**`, `packages/**` |
| integratewise-gateway | `services/gateway/**`, `packages/**` |

3. **Enable** “Deploy on push to production branch” and **Save**.

---

## Phase 2: Verify config (before relying on Git deploys)

### 2.1 KV namespace IDs

Ensure each `wrangler.toml` only references KV namespaces that exist in the account (e.g. **Workers & Pages** → **KV**).

### 2.2 Service bindings

In `services/gateway/wrangler.toml` the bindings must match the Worker names:  
`integratewise-connector`, `integratewise-pipeline`, `integratewise-intelligence`, `integratewise-knowledge`, `integratewise-bff`, `integratewise-l2`.

### 2.3 Local deploy test

From repo root:

```bash
./scripts/cloudflare-deploy-worker.sh gateway production
```

If this fails, fix the error before relying on Workers Builds. Repeat for any other service as needed.

---

## Phase 3: Secrets / environment variables

Workers Builds use **Cloudflare’s** env and secrets, not GitHub.

- For each Worker: **Settings** → **Variables and Secrets**
- Add any vars the app needs (e.g. `SUPABASE_URL`, `DATABASE_URL`, API keys) and use **Encrypted** for secrets.

---

## Phase 4: Test one service

1. Make a small change in `services/gateway/src/index.ts` (e.g. a comment).
2. Commit and push to `main`.
3. In **Workers & Pages** → **integratewise-gateway** → **Deployments**, confirm a new deployment runs and succeeds.
4. Connect and test the other 6 Workers the same way.

---

## Phase 5: Remove GitHub Actions deploy workflows (after confirmation)

Once Git-based deploys are working for all 7 Workers:

- Delete or disable:
  - `.github/workflows/deploy-workers.yml`
  - `.github/workflows/deploy-frontend.yml` (only if you move frontend to Cloudflare Pages Git)
  - `.github/workflows/deploy-landing.yml` (only if you move landing to Cloudflare Git)

Keep:

- `.github/workflows/ci.yml` for lint/test/typecheck.

---

## Frontend (Cloudflare Pages)

To deploy the web app from Git:

1. **Pages** → **Create application** → **Connect to Git**
2. Repository: `NirmalPrinceJ/integratewise-live`
3. **Root directory:** `apps/web`
4. **Build command:** `cd ../.. && pnpm install && pnpm --filter @integratewise/web build`
5. **Build output directory:** `dist`
6. **Environment variables:** Add in the Pages dashboard (e.g. `VITE_API_BASE_URL`, Supabase vars).

---

## Checklist

- [ ] All 7 Workers have GitHub connected with **root directory** empty (repo root)
- [ ] Each Worker has the correct **deploy command** from the table above
- [ ] (Optional) Build watch paths set per Worker
- [ ] KV (and D1/Queues) IDs in `wrangler.toml` match the dashboard
- [ ] `./scripts/cloudflare-deploy-worker.sh gateway production` succeeds locally
- [ ] Secrets/vars set in Cloudflare for each Worker
- [ ] Test push to `main` triggers and completes a deployment for one Worker
- [ ] All 7 Workers connected and tested
- [ ] Remove or disable deploy workflows in `.github/workflows/`
- [ ] (Optional) Connect Pages to Git for frontend

---

## Troubleshooting

| Issue | What to do |
|-------|------------|
| **Build fails: ERR_PNPM_OUTDATED_LOCKFILE** | **The Build command in Cloudflare Dashboard still has `--frozen-lockfile`.** Fix: Go to Worker → Settings → Builds → change Build command from `pnpm install --frozen-lockfile` to **`pnpm install`**. Save. This is the #1 cause of build failures after package.json changes. |
| **Build fails: "pnpm: command not found"** | Cloudflare Builds use Node by default; ensure **Build command** is exactly `pnpm install` and that the build image has pnpm (or add a step to enable Corepack: `corepack enable && corepack prepare pnpm@latest --activate`). Locally: run **`npm run ensure-pnpm`** or `./scripts/ensure-pnpm.sh`. |
| **Deploy fails: "Permission denied" on script** | The deploy script must be executable. In repo: `chmod +x scripts/cloudflare-deploy-worker.sh` and commit. |
| **Deploy fails: "wrangler not found"** | Root `package.json` must have `wrangler` in `devDependencies` and **Build command** must run `pnpm install` so `pnpm exec wrangler` works. |
| **Rate limited (10429)** | Cloudflare API rate limit. Wait a few minutes and re-run the deployment from the Cloudflare Deployments tab, or retry the push. |
| **KV/D1/Queue not found** | Verify IDs in `wrangler.toml` match the resources in **Workers & Pages** → KV / D1 / Queues. Create missing resources or fix the IDs. |
| **Build runs but wrong Worker deploys** | Check that each Worker’s **Deploy command** uses the correct service key (e.g. `gateway` for integratewise-gateway). |

---

## Rollback

If you need to go back to GitHub Actions:

1. In Cloudflare, for each Worker: **Settings** → **Builds** → **Disconnect** (or remove the Git connection).
2. Restore the workflow files from git history:
   ```bash
   git checkout HEAD -- .github/workflows/deploy-workers.yml
   git checkout HEAD -- .github/workflows/deploy-frontend.yml
   git checkout HEAD -- .github/workflows/deploy-landing.yml
   ```
3. Re-add any GitHub secrets (e.g. `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) if they were removed.
4. Trigger a deploy via **Actions** → **Run workflow** for the desired workflow.
