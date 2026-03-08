# Deployment Secrets — GitHub Environment Reference

Secrets required for CI/CD. Add under **Settings → Environments → [environment] → Environment secrets**.

---

## Deploy Workers (`deploy-workers.yml`)

| Secret | Required | Purpose |
|--------|----------|---------|
| `CLOUDFLARE_API_TOKEN` | Yes | Wrangler deploy auth |
| `CLOUDFLARE_ACCOUNT_ID` | Yes | Cloudflare account |

**Environments:** `staging`, `production`

---

## Deploy Frontend (`deploy-frontend.yml`)

| Secret | Required | Purpose |
|--------|----------|---------|
| `CLOUDFLARE_API_TOKEN` | Yes | Pages deploy |
| `CLOUDFLARE_ACCOUNT_ID` | Yes | Cloudflare account |
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase URL (legacy) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Yes | Supabase key (legacy) |
| `VITE_API_BASE_URL` | Yes | Gateway API URL |
| `VITE_STREAM_URL` | No | WebSocket/SSE URL |
| `VITE_POSTHOG_KEY` | No | PostHog analytics |
| `VITE_SENTRY_DSN` | No | Sentry error tracking |
| `VITE_LANDING_URL` | No | Main marketing URL; when set, app redirects root/marketing routes here (e.g. `https://integratewise.ai`) |

**Environments:** `staging`, `production`

---

## Deploy Landing (`deploy-landing.yml`)

| Secret | Required | Purpose |
|--------|----------|---------|
| `CLOUDFLARE_API_TOKEN` | Yes | Pages deploy |
| `CLOUDFLARE_ACCOUNT_ID` | Yes | Cloudflare account |
| `VITE_APP_ENTRY_URL` | Yes | Web app entry URL |

**Environments:** `staging`, `production`

---

## Quick Checklist

- [ ] `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in `staging` and `production`
- [ ] Frontend build secrets in `production` (Supabase, API URLs)
- [ ] Landing `VITE_APP_ENTRY_URL` (e.g. `https://app.integratewise.ai/app`)
- [ ] Frontend `VITE_LANDING_URL` (e.g. `https://integratewise.ai`) so app redirects marketing routes to landing

## Verify Deployment

```bash
./scripts/verify-deployment.sh
# Or with custom base URL:
./scripts/verify-deployment.sh https://gateway-staging.integratewise.ai
```
