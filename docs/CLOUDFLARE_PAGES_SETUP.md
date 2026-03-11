# Cloudflare Pages Setup — Verify & Configure Secrets

**Workers and Pages are already connected** to GitHub via the [Cloudflare Workers & Pages](https://github.com/apps/cloudflare-workers-and-pages) app. This doc covers verification and secret configuration.

## 1. Verify Connection

- **Workers**: See `docs/CLOUDFLARE_GIT_INTEGRATION.md` — 7 Workers (pipeline, connector, intelligence, knowledge, bff, l2, gateway) connected to the repo.
- **Pages**: Project `integratewise` — main branch → production, staging branch → preview.

## 2. Build Configuration (Monorepo)

| Setting | Value |
|---------|-------|
| **Production branch** | `main` |
| **Framework preset** | None (or Vite) |
| **Build command** | `pnpm install && pnpm --filter @integratewise/web build` |
| **Build output directory** | `apps/web/dist` |
| **Root directory** | *(leave empty — repo root)* |

## 3. Environment Variables (Cloudflare Dashboard)

Go to **Settings** → **Environment variables** and add:

| Variable | Production | Preview | Notes |
|----------|------------|---------|-------|
| `VITE_SUPABASE_URL` | ✓ | ✓ | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | ✓ | ✓ | Supabase anon key |
| `VITE_API_BASE_URL` | ✓ | ✓ | Gateway Worker URL |
| `VITE_STREAM_URL` | ✓ | ✓ | Stream gateway URL |
| `VITE_POSTHOG_KEY` | ✓ | Optional | PostHog analytics |
| `VITE_SENTRY_DSN` | ✓ | Optional | Sentry error tracking |
| `VITE_LANDING_URL` | ✓ | Optional | Landing page URL |
| `NODE_VERSION` | `20` | `20` | Build Node version |

**To add:** Workers & Pages → Your project → **Settings** → **Environment variables** → **Add variable** (Production / Preview).

## 4. GitHub Secrets (Minimal)

When using Cloudflare Git integration for Pages:

- **Pages**: No GitHub secrets needed — env vars are in Cloudflare dashboard.
- **Workers**: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (for deploy). Worker runtime secrets are configured in Cloudflare (Workers & Pages → your Worker → Settings → Variables and Secrets).

## 5. Workflow Choice

- **Cloudflare Git integration** (recommended): Cloudflare builds on push. Secrets live in Cloudflare dashboard. When using this, either:
  - Rely on Cloudflare's automatic builds (no GHA frontend deploy); or
  - Run the workflow manually and set `deploy_method: cloudflare_git` to skip the frontend deploy job.
- **Direct Upload**: GitHub Actions builds and deploys with `wrangler pages deploy`. Requires build secrets in GitHub. Default for push events.

---

## Quick Reference — What's Connected

| Type | Project/Worker | Repo path | Doc |
|------|----------------|-----------|-----|
| Pages | `integratewise` | `apps/web` | This doc |
| Worker | `integratewise-pipeline` | `services/pipeline` | CLOUDFLARE_GIT_INTEGRATION.md |
| Worker | `integratewise-connector` | `services/connector` | CLOUDFLARE_GIT_INTEGRATION.md |
| Worker | `integratewise-intelligence` | `services/intelligence` | CLOUDFLARE_GIT_INTEGRATION.md |
| Worker | `integratewise-knowledge` | `services/knowledge` | CLOUDFLARE_GIT_INTEGRATION.md |
| Worker | `integratewise-bff` | `services/workflow` | CLOUDFLARE_GIT_INTEGRATION.md |
| Worker | `integratewise-l2` | `services/l2` | CLOUDFLARE_GIT_INTEGRATION.md |
| Worker | `integratewise-gateway` | `services/gateway` | CLOUDFLARE_GIT_INTEGRATION.md |
