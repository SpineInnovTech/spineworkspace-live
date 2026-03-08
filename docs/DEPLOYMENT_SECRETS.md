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
| `VITE_CONTACT_API_URL` | No | Gateway URL for contact form (e.g. `https://gateway.integratewise.ai`). When set, `/contact` submissions go to Gateway → Google Sheets. |

**Environments:** `staging`, `production`

---

## Gateway (contact form → Google Sheets)

| Secret | Required | Purpose |
|--------|----------|---------|
| `CONTACT_FORM_SCRIPT_URL` | No | Google Apps Script Web App URL. When set, `POST /api/v1/public/contact` forwards submissions to this script, which appends a row to your Google Sheet. |
| `ALLOWED_ORIGINS` | Yes for CORS | Comma-separated origins (e.g. `https://integratewise.ai,https://app.integratewise.ai`) so the landing page can call the contact API. |

See `docs/CONTACT_FORM_GSHEETS.md` for Sheet and Apps Script setup.

---

## Quick Checklist

- [ ] `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in `staging` and `production`
- [ ] Frontend build secrets in `production` (Supabase, API URLs)
- [ ] Landing `VITE_APP_ENTRY_URL` (e.g. `https://app.integratewise.ai/app`)
- [ ] Frontend `VITE_LANDING_URL` (e.g. `https://integratewise.ai`) so app redirects marketing routes to landing
- [ ] (Optional) Contact form: Gateway `CONTACT_FORM_SCRIPT_URL` + `ALLOWED_ORIGINS`; Landing `VITE_CONTACT_API_URL`; see `docs/CONTACT_FORM_GSHEETS.md`

## Verify Deployment

```bash
./scripts/verify-deployment.sh
# Or with custom base URL:
./scripts/verify-deployment.sh https://gateway-staging.integratewise.ai
```
