# Deployment Best Practices

> Pre-deploy validation, Cloudflare (Git-connected) deploy, secrets, health checks, and smoke tests.  
> IntegrateWise OS — architecture v3.6.

## 1. Pre-deploy validation

- **Build:** From repo root, `pnpm build` (or per-app `pnpm --filter @integratewise/web build`). Fix any TypeScript and lint errors before pushing.
- **Tests:** Run relevant test suites (e.g. `pnpm --filter integratewise-gateway test`). Gateway tests cover routing and webhook signature verification.
- **Migrations:** Apply Supabase migrations (`sql-migrations/`) in order; ensure no pending migrations in production. Prefer backwards-compatible changes; document any breaking schema changes.

## 2. Cloudflare deployment

- **Git-connected:** Cloudflare is directly connected to GitHub. Push to `main` triggers:
  - **Pages:** Frontend (e.g. `apps/web`) when configured for that project.
  - **Workers Builds:** Each Worker that has Builds connected (see `docs/DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md`) runs its deploy command on push.
- **No Doppler in pipeline:** Production secrets are in Cloudflare (Wrangler secrets, Pages environment variables). Doppler is optional for local dev only.
- **Deploy commands:** Run from repo root, e.g.:
  - Gateway: `pnpm exec wrangler deploy -c services/gateway/wrangler.toml --env=production`
  - BFF, Connector, Pipeline, Intelligence, Knowledge: see `DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md` for per-Worker commands.

## 3. Secrets

- **Where:** Cloudflare Dashboard → Workers & Pages → [Worker/Pages project] → Settings → Variables and Secrets (or Environment variables for Pages).
- **Gateway:** SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ALLOWED_ORIGINS; optional: HUBSPOT_WEBHOOK_SECRET, SALESFORCE_WEBHOOK_SECRET, GITHUB_WEBHOOK_SECRET, STRIPE_WEBHOOK_SECRET, RAZORPAY_WEBHOOK_SECRET, **SLACK_SIGNING_SECRET** (Slack app = connection layer for AIs/tools/connectors), `ZENDESK_SUBDOMAIN`, `ZENDESK_EMAIL`, `ZENDESK_API_TOKEN` for support-ticket mirroring.
- **Never:** Commit secrets to the repo or log them. Rotate webhook secrets and service keys periodically; document rotation in the operational runbooks.

## 4. Health checks

- **Gateway:** Expose a health route (e.g. `/health`) that returns 200 without calling downstream; use for load balancer or uptime checks.
- **Downstream:** Each Worker should have a `/health` or `/ready` endpoint; internal monitoring can hit these. Gateway may optionally aggregate for a single “platform health” endpoint.
- **Frontend:** Production env (e.g. `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) must be set in Cloudflare Pages build environment so the SPA targets the correct Gateway and Supabase.

## 5. Smoke tests (post-deploy)

- **Gateway:** GET Gateway URL + `/health` → 200.
- **Auth:** Login/signup flow against production Supabase; ensure redirect and session work.
- **API:** One authenticated request to a key route (e.g. workspace config or tenant context) with valid JWT and `x-tenant-id` to confirm Gateway → BFF or tenants wiring.
- **Webhooks:** If applicable, send a test webhook (e.g. Stripe test event) to `/webhooks/billing` and confirm billing service receives it (and signature verification passes).

## 6. Rollback and safety

- **Workers:** Use Cloudflare Versions if needed; keep previous deployment available for quick rollback.
- **Migrations:** Prefer additive migrations; for destructive changes, plan a two-phase deploy (e.g. deploy code that supports both old and new, then migrate, then remove old).

## References

- **Workers Builds:** `docs/DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md`
- **Deployment and rollback:** `docs/runbooks/deployment-and-rollback.md`
- **Guardrails and security:** `docs/BEST_PRACTICES_IMPLEMENTATION.md`
- **Architecture:** `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`, `CLAUDE.md`
