# Cloudflare Pages Setup — Verify & Configure Secrets

**Deployment:** Cloudflare Pages is **directly connected to GitHub** (not GitHub Actions). Push to `main` triggers an automatic build and deploy. No GHA workflows needed for the frontend.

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

## 4. GitHub Secrets (for GHA direct_upload)

When using `deploy-cloudflare.yml` or `deploy-frontend.yml` with `deploy_method: direct_upload`, add these to **Settings → Secrets and variables → Actions**:

| Secret | Required | Used by |
|--------|----------|---------|
| `VITE_SUPABASE_URL` | Yes | Frontend build |
| `VITE_SUPABASE_ANON_KEY` | Yes | Frontend build |
| `VITE_API_BASE_URL` | Yes | Gateway URL |
| `CLOUDFLARE_API_TOKEN` | Yes | Pages/Workers deploy |
| `CLOUDFLARE_ACCOUNT_ID` | Yes | Pages/Workers deploy |
| `VITE_STREAM_URL` | Optional | Stream gateway |
| `VITE_POSTHOG_KEY` | Optional | Analytics |
| `VITE_SENTRY_DSN` | Optional | Error tracking |
| `VITE_LANDING_URL` | Optional | Landing URL |

**Naming:** Use `VITE_*` only. If you have `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`, add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` with the same values.

## 5. Deployment Method

**Cloudflare Git integration (in use):** Cloudflare builds and deploys on push. All secrets live in the Cloudflare dashboard. The `.github/workflows/deploy-frontend.yml` and `deploy-cloudflare.yml` are **not used** for frontend deployment.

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
