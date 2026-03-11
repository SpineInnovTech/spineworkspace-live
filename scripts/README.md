# Scripts (kept only needed)

Run from **repo root**.

| Script | Purpose |
|--------|---------|
| **cloudflare-deploy-worker.sh** | Deploy a single Worker (`pnpm run deploy:worker` or `./scripts/cloudflare-deploy-worker.sh gateway production`) |
| **cloudflare-deploy.sh** | Deploy by target (frontend / workers / all) and environment |
| **deploy-production.sh** | Full production deploy (frontend + workers, options) |
| **ensure-pnpm.sh** | Ensure pnpm is available via Corepack (`pnpm run ensure-pnpm`) |
| **rotate-secrets.sh** | Rotate and sync secrets (Doppler/Cloudflare) |
| **setup-secrets.sh** | First-time or env secrets setup (staging/production) |
| **setup-supabase.sh** | Supabase project setup: connection check, migrations, seed, verify |
| **sync-doppler-to-workers.sh** | Sync Doppler secrets to Cloudflare Workers |
| **validate-cloudflare-config.sh** | Validate wrangler/Cloudflare config before deploy |
| **verify-deployment.sh** | Post-deploy verification (optional BASE_URL) |
| **verify-l2-happy-path.sh** | L2 slice end-to-end verification |

Empty folders `deployment/` and `operations/` are left in place; add new scripts there if needed.
