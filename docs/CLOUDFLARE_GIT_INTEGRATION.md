# Cloudflare Workers Git Integration Setup

**Status**: Replaces GitHub Actions `deploy-workers.yml`, `deploy-frontend.yml`, and `deploy-landing.yml` with native Cloudflare CI/CD.

**Goal**: Auto-deploy on `git push` to `main`, with no GitHub Actions overhead.

---

## Overview

Cloudflare Workers Builds watches your GitHub repository and automatically runs deployments when you push to the production branch (main). This setup replaces the failing GitHub Actions workflows with a simpler, more reliable native Cloudflare solution.

**Key Points:**
- No GitHub Actions secrets or runners required
- Builds & deploys fully managed by Cloudflare
- Each Worker has its own deploy command script
- Monorepo-compatible with pnpm workspaces

---

## Phase 1: Cloudflare Dashboard Configuration

### Step 1: Access Cloudflare Workers & Pages
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **Compute** → **Workers & Pages**
3. You'll see your existing 9 Workers listed

### Step 2: Configure Each Worker with Builds

For **each of the 7 services**, perform these steps:

| Service | Worker Name | Build Deploy Command |
|---------|------------|---------------------|
| Gateway | `integratewise-gateway` | `./scripts/cloudflare-deploy-worker.sh gateway production` |
| Connector | `integratewise-connector` | `./scripts/cloudflare-deploy-worker.sh connector production` |
| Pipeline | `integratewise-pipeline` | `./scripts/cloudflare-deploy-worker.sh pipeline production` |
| Intelligence | `integratewise-intelligence` | `./scripts/cloudflare-deploy-worker.sh intelligence production` |
| Knowledge | `integratewise-knowledge` | `./scripts/cloudflare-deploy-worker.sh knowledge production` |
| BFF | `integratewise-bff` | `./scripts/cloudflare-deploy-worker.sh bff production` |
| L2 | `integratewise-l2` | `./scripts/cloudflare-deploy-worker.sh l2 production` |

#### For each Worker (example: gateway):

1. **Click on the Worker**: `integratewise-gateway`
2. **Go to Settings** tab → **Builds & deployments**
3. **Click "Connect repository"** (or "Change repository")
4. **Select your repo**: `NirmalPrinceJ/integratewise-live`
5. **Configure build settings**:
   - **Root directory**: Leave empty (repo root)
   - **Build command**: `pnpm install --frozen-lockfile`
   - **Deploy command**: Copy the command from the table above for that service
   - **(Optional) Build watch paths**: `services/gateway/**, packages/**`
6. **Enable production branch deployment**: Check "Deploy on push to production branch"
7. **Save**

### Step 3: Verify Configuration

After configuring all 7 Workers, you should see:
- All Workers have "Connected" status
- Builds & deployments tab shows the connected repo
- No GitHub Actions needed

---

## Phase 2: Test Deployment

1. **Make a small change** to a service, e.g., `services/gateway/src/index.ts`:
   ```bash
   git add services/gateway/src/index.ts
   git commit -m "test: verify cloudflare auto-deploy"
   git push origin main
   ```

2. **Watch Cloudflare Dashboard**:
   - Go to **Workers & Pages** → `integratewise-gateway`
   - Click **Deployments** tab
   - You should see a new build starting automatically

3. **Monitor build progress**:
   - Cloudflare runs: `pnpm install --frozen-lockfile`
   - Then runs: `./scripts/cloudflare-deploy-worker.sh gateway production`
   - Deployment completes in 1-2 minutes

4. **Verify deployment**:
   - Check the Worker logs in **Observability** tab
   - Or visit the Worker URL to confirm changes are live

---

## Phase 3: Clean Up GitHub Actions (Optional)

Once testing is complete and auto-deploy is working, delete these files from your repo:

```bash
rm .github/workflows/deploy-workers.yml
rm .github/workflows/deploy-frontend.yml
rm .github/workflows/deploy-landing.yml
```

Keep `.github/workflows/ci.yml` for build validation (catches errors before Cloudflare deploy).

---

## Deployment Script Details

### Script: `scripts/cloudflare-deploy-worker.sh`

**Location**: `/scripts/cloudflare-deploy-worker.sh`

**Usage**:
```bash
./scripts/cloudflare-deploy-worker.sh <service> [env]
```

**Supported services**: `pipeline`, `connector`, `intelligence`, `knowledge`, `bff`, `l2`, `gateway`

**Default env**: `production`

**What it does**:
1. Validates service name
2. Checks `wrangler.toml` exists in `services/<service>/`
3. Runs `pnpm install --frozen-lockfile`
4. Runs `pnpm exec wrangler deploy -c services/<service>/wrangler.toml --env <env>`

**Local usage** (optional, for testing):
```bash
pnpm run deploy:worker -- gateway production
```

---

## Troubleshooting

### Build fails with "wrangler.toml not found"
- Verify the service name is correct (check `services/` folder)
- Ensure `services/<service>/wrangler.toml` exists
- Check that root directory in Cloudflare is set to empty

### Deployment succeeds but Worker doesn't update
- Check KV namespace IDs in `wrangler.toml` match Cloudflare
- Verify service bindings point to real Worker names
- Check environment variables are set in Cloudflare

### "Deploy on push" not triggering
- Verify production branch is set to `main` in Cloudflare
- Check GitHub repo authorization in Cloudflare account
- Try a test commit and push to main

---

## Rollback to GitHub Actions (if needed)

If Cloudflare Git integration doesn't work for you, revert to minimal GitHub Actions:

```yaml
name: Deploy Workers (Minimal)
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec wrangler deploy -c services/gateway/wrangler.toml --env production
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

---

## References

- [Cloudflare Workers Builds Docs](https://developers.cloudflare.com/workers/deployments/builds/)
- [Wrangler CLI Reference](https://developers.cloudflare.com/workers/wrangler/)
- [Monorepo Deployment Guide](./deployment/)
