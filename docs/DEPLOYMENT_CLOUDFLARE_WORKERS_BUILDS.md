# Deploy via Cloudflare Workers Builds (Git integration)

Deployment can happen **on Cloudflare** when you push to Git: connect this repo to **Workers Builds** so each push to `main` triggers a build and deploy. No need to run `wrangler deploy` locally.

## MCP and deploy

- **Cloudflare MCP** (plugin-cloudflare-cloudflare-builds) can **view** workers, list builds, and get build logs. It **cannot** trigger a deployment.
- To have deployment happen "using Cloudflare Workers itself," use **Workers Builds**: connect the repo in the Cloudflare dashboard so that **push to main** triggers the deploy.

## One-time setup: connect repo to each Worker

1. In [Cloudflare Dashboard](https://dash.cloudflare.com/?to=/:account/workers-and-pages) go to **Workers & Pages**.
2. Select the Worker (e.g. **integratewise-gateway**).
3. Open **Settings** → **Builds**.
4. Click **Connect** and choose your Git account and the **integratewise-live** repository.
5. Configure for this monorepo:

| Setting | Value |
|--------|--------|
| **Git branch** | `main` (or your production branch) |
| **Root directory** | Leave empty (repo root) so `pnpm` and `wrangler` resolve correctly. |
| **Build command** | Empty (Workers in this repo don’t need a separate build step before deploy). |
| **Deploy command** | See table below per Worker. |

### Deploy commands per Worker (monorepo)

Run from **repo root** (Root directory empty). Use `pnpm exec wrangler deploy` so the monorepo’s wrangler is used.

| Worker | Deploy command |
|--------|-----------------|
| **integratewise-gateway** | `pnpm exec wrangler deploy -c services/gateway/wrangler.toml --env=production` |
| **integratewise-bff** (workflow) | `pnpm exec wrangler deploy -c services/workflow/wrangler.toml --env=production` |
| **integratewise-mcp-connector** | `pnpm exec wrangler deploy -c services/mcp-connector/wrangler.toml --env=production` |
| **integratewise-connector** | `pnpm exec wrangler deploy -c services/connector/wrangler.toml --env=production` |
| **integratewise-pipeline** | `pnpm exec wrangler deploy -c services/pipeline/wrangler.toml --env=production` |
| **integratewise-intelligence** | `pnpm exec wrangler deploy -c services/intelligence/wrangler.toml --env=production` |
| **integratewise-knowledge** | `pnpm exec wrangler deploy -c services/knowledge/wrangler.toml --env=production` |

Use the actual `wrangler.toml` path for each service under `services/`. If a Worker only has `[env.staging]`, use `--env=staging` until you add `[env.production]`.

## After connection

- **Push to `main`** (or the branch you selected) → Cloudflare runs the deploy command for that Worker and deploys.
- Use **Cloudflare MCP** to view builds and logs: list workers, set active worker, list builds, get build logs.

## Script and CI/CD (alternative to Workers Builds)

If you prefer **GitHub Actions** or a **local script** instead of (or in addition to) Workers Builds:

- **Script (no Doppler):** From repo root, run:
  ```bash
  ./scripts/deploy-all-workers.sh production        # all workers
  ./scripts/deploy-all-workers.sh production gateway   # gateway only
  ./scripts/deploy-all-workers.sh staging          # all to staging
  ```
  Requires `pnpm install` and `CLOUDFLARE_API_TOKEN` (or `wrangler login` locally).

- **CI/CD (GitHub Actions):** The workflow `.github/workflows/deploy-workers.yml` runs on push to `main` (when `services/**` or `packages/**` change) and on **workflow_dispatch** (manual). Set secrets in the repo: `CLOUDFLARE_API_TOKEN`, optionally `CLOUDFLARE_ACCOUNT_ID`. The workflow calls `./scripts/deploy-all-workers.sh` with the chosen environment and service (all, gateway, workflow, mcp-connector, etc.).

## References

- [Workers Builds – Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
- [Workers Builds – Connect existing Worker](https://developers.cloudflare.com/workers/ci-cd/builds/#connect-an-existing-worker)
- [Workers Builds – Configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) (root directory, deploy command, monorepos)
