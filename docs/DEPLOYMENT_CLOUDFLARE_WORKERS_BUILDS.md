# Deploy via Cloudflare (Workers Builds + Pages)

**We deploy via Cloudflare only.** The repo is connected to Cloudflare; push to `main` triggers **Cloudflare Pages** (frontend) and **Cloudflare Workers** (backend). No GitHub Actions for deploy; secrets are set in the **Cloudflare Dashboard**. See [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md).

This doc describes **Workers Builds** (Git integration): connect each Worker to the repo so each push to `main` triggers that Worker’s deploy. No need to run `wrangler deploy` locally.

## MCP and deploy

- **Cloudflare MCP** (plugin-cloudflare-cloudflare-builds) can **view** workers, list builds, and get build logs. It **cannot** trigger a deployment.
- To have deployment happen "using Cloudflare Workers itself," use **Workers Builds**: connect the repo in the Cloudflare dashboard so that **push to main** triggers the deploy.

## One-time setup: connect repo to each Worker

1. In [Cloudflare Dashboard](https://dash.cloudflare.com/?to=/:account/workers-and-pages) go to **Workers & Pages**.
2. Select the Worker (e.g. **integratewise-gateway**).
3. Open **Settings** → **Builds**.
4. Click **Connect** and choose your Git account and the **integratewise-live** repository.
5. Configure for this monorepo:

| Setting            | Value                                                                        |
| ------------------ | ---------------------------------------------------------------------------- |
| **Git branch**     | `main` (or your production branch)                                           |
| **Root directory** | Leave empty (repo root) so `pnpm` and `wrangler` resolve correctly.          |
| **Build command**  | Empty (Workers in this repo don’t need a separate build step before deploy). |
| **Deploy command** | See table below per Worker.                                                  |

### Deploy commands per Worker (monorepo)

Run from **repo root** (Root directory empty). Use `pnpm exec wrangler deploy` so the monorepo’s wrangler is used. All Workers below have `[env.production]`; use `--env=production`. Deploy order (downstream first, gateway last) is reflected in **scripts/deploy-all-workers.sh**.

| Worker                            | Deploy command                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------- |
| **integratewise-normalizer**      | `pnpm exec wrangler deploy -c services/normalizer/wrangler.toml --env=production`      |
| **integratewise-loader**          | `pnpm exec wrangler deploy -c services/loader/wrangler.toml --env=production`          |
| **integratewise-spine-v2**        | `pnpm exec wrangler deploy -c services/spine-v2/wrangler.toml --env=production`        |
| **integratewise-connector-sync**  | `pnpm exec wrangler deploy -c services/connector-sync/wrangler.toml --env=production`  |
| **integratewise-pipeline**        | `pnpm exec wrangler deploy -c services/pipeline/wrangler.toml --env=production`        |
| **integratewise-connector**       | `pnpm exec wrangler deploy -c services/connector/wrangler.toml --env=production`       |
| **integratewise-act**             | `pnpm exec wrangler deploy -c services/act/wrangler.toml --env=production`             |
| **integratewise-govern**          | `pnpm exec wrangler deploy -c services/govern/wrangler.toml --env=production`          |
| **integratewise-think**           | `pnpm exec wrangler deploy -c services/think/wrangler.toml --env=production`           |
| **integratewise-knowledge**       | `pnpm exec wrangler deploy -c services/knowledge/wrangler.toml --env=production`       |
| **integratewise-intelligence**    | `pnpm exec wrangler deploy -c services/intelligence/wrangler.toml --env=production`    |
| **integratewise-mcp-connector**   | `pnpm exec wrangler deploy -c services/mcp-connector/wrangler.toml --env=production`   |
| **integratewise-bff** (workflow)  | `pnpm exec wrangler deploy -c services/workflow/wrangler.toml --env=production`        |
| **integratewise-webhook-ingress** | `pnpm exec wrangler deploy -c services/webhook-ingress/wrangler.toml --env=production` |
| **integratewise-billing**         | `pnpm exec wrangler deploy -c services/billing/wrangler.toml --env=production`         |
| **integratewise-store**           | `pnpm exec wrangler deploy -c services/store/wrangler.toml --env=production`           |
| **integratewise-admin**           | `pnpm exec wrangler deploy -c services/admin/wrangler.toml --env=production`           |
| **integratewise-tenants**         | `pnpm exec wrangler deploy -c services/tenants/wrangler.toml --env=production`         |
| **integratewise-agents**          | `pnpm exec wrangler deploy -c services/agents/wrangler.toml --env=production`          |
| **integratewise-l2**              | `pnpm exec wrangler deploy -c services/l2/wrangler.toml --env=production`              |
| **integratewise-gateway**         | `pnpm exec wrangler deploy -c services/gateway/wrangler.toml --env=production`         |

Use the actual `wrangler.toml` path for each service under `services/`. If a Worker only has `[env.staging]`, use `--env=staging`.

## After connection

- **Push to `main`** (or the branch you selected) → Cloudflare runs the deploy command for that Worker and deploys.
- Use **Cloudflare MCP** to view builds and logs: list workers, set active worker, list builds, get build logs.

## Script (alternative to Workers Builds)

If you deploy Workers manually instead of (or in addition to) Workers Builds:

- **Script (no Doppler):** From repo root, run:
  ```bash
  ./scripts/deploy-all-workers.sh production           # all 21 workers (downstream first, gateway last)
  ./scripts/deploy-all-workers.sh production gateway   # gateway only
  ./scripts/deploy-all-workers.sh staging             # all to staging
  ```
  Requires `pnpm install` and `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` (or `wrangler login`). See **docs/SECRETS_STORE_SETUP.md** §0.

**Note:** We do not use GitHub Actions for deploy; production deploy is Cloudflare (Pages + Workers connected to GitHub). The script above is for manual or one-off deploys.

## References

- [Workers Builds – Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
- [Workers Builds – Connect existing Worker](https://developers.cloudflare.com/workers/ci-cd/builds/#connect-an-existing-worker)
- [Workers Builds – Configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) (root directory, deploy command, monorepos)
