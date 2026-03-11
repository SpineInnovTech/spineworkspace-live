# Cloudflare Security Hardening, Disaster Recovery & Backup Domain

> **Last Updated:** March 2026  
> **Infrastructure:** Cloudflare (Pages, Workers, KV, D1, R2, Queues) + Supabase. **Deployment:** Cloudflare directly connected to GitHub (not Doppler or GitHub Actions); secrets in Cloudflare (Pages env, Wrangler secrets).  
> **Aligns with:** Hard Rule #6 (Security), `docs/DEPLOYMENT_BEST_PRACTICES.md`, `docs/security/index.md`

---

## 1. Cloudflare Security Hardening Plan

Security hardening for IntegrateWise on Cloudflare is applied at the **zone** (DNS/Proxy), **Worker**, and **application** layers. Implement what is marked **Implemented**; treat **Recommended** as rollout checklist.

### 1.1 DNS & Proxy (Zone)

| Control | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **Proxy status** | All app/gateway/marketing hostnames **Proxied** (orange cloud) so traffic goes through Cloudflare. | Ensure `app.integratewise.ai`, `gateway.integratewise.ai`, `integratewise.ai` (or marketing host) are Proxied. |
| **SSL/TLS** | **Full (strict)** for origin; **Minimum TLS 1.2** (prefer 1.3). | Dashboard → SSL/TLS → Overview: Full (strict); Edge Certificates: Min TLS 1.2. |
| **Always Use HTTPS** | Redirect HTTP → HTTPS. | SSL/TLS → Edge Certificates → Always Use HTTPS: On. |
| **HSTS** | Enable HSTS with includeSubDomains, preload. | Edge Certificates → HSTS: Enable. |
| **TLS 1.3** | Prefer TLS 1.3. | Edge Certificates → TLS 1.3: On. |

### 1.2 DDoS & L3/L4 Protection

| Control | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **L3/L4 DDoS** | Cloudflare auto-mitigates L3/L4; ensure **Under Attack Mode** available for emergencies. | Security → DDoS → Configure; use **Under Attack Mode** only during active attacks (increases challenge). |
| **L7 DDoS** | Rate limiting and WAF rules (below) reduce L7 abuse. | RATE_LIMITS KV used in Gateway for per-tenant/route limits. |

### 1.3 WAF (Web Application Firewall)

| Control | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **Managed rulesets** | Enable **Cloudflare Managed Ruleset** (OWASP Core, Cloudflare Managed). | Security → WAF → Managed rules: Enable; start with **Default** action (Log or Block). |
| **Custom rules** | Block or challenge high-risk paths (e.g. `/admin`, `/api/v1/cognitive/act`) by IP or ASN if needed. | Add custom rules for admin/billing paths: allow only known IPs or Cloudflare Access. |
| **Sensitive Params** | Mask or exclude sensitive query/body params from logging. | Configure in WAF or Logpush to avoid logging tokens, keys. |
| **Bot Fight Mode / Super Bot Fight** | Enable Bot Management for non-API routes (e.g. marketing, login). | Security → Bots: Enable; consider **Super Bot Fight Mode** for paid plan. |

### 1.4 Rate Limiting & Abuse

| Control | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **Gateway rate limits** | Per-tenant and per-route limits via RATE_LIMITS KV. | **Implemented** in Gateway (rate limit middleware). |
| **Cloudflare Rate Limiting** | Add **Rate limiting rules** at the edge for login, signup, webhooks (e.g. 100 req/min per IP for `/api/v1/*`). | Security → WAF → Rate limiting rules: create rules for auth and webhook endpoints. |
| **Bad behavior** | Block or challenge after N failed auth attempts. | Optional: custom WAF rule or Worker logic counting 401s per IP. |

### 1.5 Security Headers (Application)

| Header | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **Strict-Transport-Security** | `max-age=31536000; includeSubDomains; preload` | Add at Gateway or Pages (response headers). |
| **X-Content-Type-Options** | `nosniff` | Add at Gateway. |
| **X-Frame-Options** | `DENY` or `SAMEORIGIN` | Add at Gateway. |
| **Content-Security-Policy** | Restrict script/source origins to your domains and trusted CDNs. | Define CSP in Gateway/Pages; avoid `unsafe-inline` where possible. |
| **Referrer-Policy** | `strict-origin-when-cross-origin` | Add at Gateway. |
| **Permissions-Policy** | Restrict camera, mic, geolocation, etc. | Optional; add if app does not need them. |

Gateway already sends CORS and some headers; extend with the above in `services/gateway/src/index.ts` or via Cloudflare **Transform Rules** (Response Headers) for the zone.

### 1.6 Zero Trust & Admin Protection

| Control | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **Cloudflare Access** | Protect `/admin`, `/webhooks/billing`, and sensitive API routes with Access policies (e.g. email list, IdP). | Zero Trust → Access → Applications: add policies for admin and billing. |
| **IP allowlist** | Optional: allow only office/VPN IPs for admin. | WAF custom rule or Access policy. |

### 1.7 Workers & Secrets

| Control | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **Secrets in env** | No secrets in code; use Cloudflare (Wrangler secrets, Pages env vars). Deployment is via Cloudflare connected to GitHub, not Doppler. | **Implemented**: Secrets configured in Cloudflare (Dashboard or `wrangler secret put`). |
| **Service bindings** | Workers communicate via bindings (no public URLs for internal services). | **Implemented**: Gateway → CONNECTOR, PIPELINE, INTELLIGENCE, etc. |
| **Minimal permissions** | Each Worker has only the KV/D1/R2/Queue bindings it needs. | Review wrangler.toml per service; avoid broad bindings. |

### 1.8 Webhook & API Security

| Control | Recommendation | Implemented / Notes |
|--------|----------------|---------------------|
| **Signature verification** | Verify provider signatures (HubSpot, Stripe, Salesforce, GitHub, Razorpay). | **Implemented** in Gateway for known webhook routes. |
| **Idempotency** | `x-idempotency-key` for writes. | **Implemented**: Gateway forwards header; Normalizer enforces. |
| **Correlation ID** | `x-correlation-id` for tracing. | **Implemented**: Gateway forwards; see `docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md` § Best Practices. |

### 1.9 Checklist Summary

- [ ] Zone: Proxied, SSL Full (strict), TLS 1.2+ min, HSTS, Always Use HTTPS.
- [ ] WAF: Managed ruleset on; custom rules for admin/billing; Bot Management considered.
- [ ] Rate limiting: Edge rate limiting rules for auth/webhooks; Gateway KV limits in place.
- [ ] Headers: HSTS, X-Content-Type-Options, X-Frame-Options, CSP, Referrer-Policy.
- [ ] Zero Trust: Access for `/admin` and sensitive routes.
- [ ] Secrets: Only via Cloudflare (Wrangler secrets, Pages env); no secrets in repo.
- [ ] Webhooks: Signature verification and idempotency in place.

---

## 2. Disaster Recovery (DR)

### 2.1 Objectives

| Objective | Target | Scope |
|----------|--------|--------|
| **RTO (Recovery Time Objective)** | 4 hours | Time to restore production capability after a major outage. |
| **RPO (Recovery Point Objective)** | 24 hours | Maximum acceptable data loss (e.g. Supabase PITR within 24h). |

Adjust RTO/RPO to match business SLA; document exceptions (e.g. analytics-only data may have longer RPO).

### 2.2 What Must Be Recoverable

| Asset | Where it lives | Backup / DR mechanism |
|-------|----------------|------------------------|
| **Application code** | Git (GitHub) | Git is source of truth; no separate code backup required. Tag releases; use main/protected branches. |
| **Secrets** | Cloudflare (Pages env, Wrangler secrets) | Document which env vars and secrets exist per project; export names (not values) for runbook. Rotate in Cloudflare after any suspected compromise. |
| **Supabase (PostgreSQL)** | Supabase | **Daily backups** (Supabase Pro: PITR; otherwise scheduled pg_dump). Auth, profiles, Spine, actions, audit_log, etc. |
| **Supabase Auth** | Supabase | Part of Supabase backup; ensure auth config (providers, redirect URLs) is documented. |
| **Supabase Storage** | Supabase | Replicate critical buckets to R2 or second region if required; document restore from backup. |
| **Cloudflare KV** | Cloudflare | Ephemeral/cache: RATE_LIMITS, SESSIONS, SIGNAL_CACHE — can rebuild. Critical state: document which keys are essential; consider periodic export to R2 if needed. |
| **Cloudflare D1** | Cloudflare | If used for analytics/ops: **D1 backup** (wrangler d1 export); schedule and store in R2. |
| **Cloudflare R2** | Cloudflare | Versioning and optional replication; document bucket list and restore from backup if used for critical blobs. |
| **Worker config** | wrangler.toml + bindings | In Git; bindings (KV/D1/R2 ids) documented; recreate Workers from Git + secrets if account is recreated. |
| **DNS** | Cloudflare | Zone config in Cloudflare; export zone file periodically; secondary/backup domain (see §3) for failover. |

### 2.3 Backup Procedures

#### Supabase (PostgreSQL)

- **Supabase Pro (PITR):** Use point-in-time recovery within retention window (e.g. 7 days).
- **Scheduled backup (self-managed):**
  ```bash
  # Example: daily pg_dump (run from secure host with Supabase DB URL)
  pg_dump "$SUPABASE_DIRECT_URL" --no-owner --clean --if-exists \
    -f "backup_supabase_$(date +%Y%m%d_%H%M).sql"
  # Upload to R2 or secure storage; retain per policy (e.g. 30 days).
  ```
- **Restore:** `psql "$SUPABASE_DIRECT_URL" < backup_supabase_YYYYMMDD.sql` (after creating empty DB if needed).

#### Cloudflare (Pages env & Wrangler secrets)

- **Backup:** Document which Pages projects and Workers have env vars/secrets; list secret names (not values) in a runbook. Store sensitive values in a secure vault (e.g. 1Password) for DR restore.
- **Rotation:** After DR restore or compromise, update all production secrets in Cloudflare (Pages → Settings → Environment variables; Workers → Settings → Variables and Secrets or `wrangler secret put`) and trigger a redeploy.

#### Cloudflare D1 (if used)

```bash
wrangler d1 export <DATABASE_NAME> --remote --output backup_d1_$(date +%Y%m%d).sql
# Store in R2 or secure storage.
# Restore: wrangler d1 execute <DATABASE_NAME> --remote --file=backup_d1_YYYYMMDD.sql
```

#### Cloudflare R2

- Enable **object versioning** for buckets that store critical data.
- Optional: replicate to second bucket or second account; document restore procedure.

### 2.4 Restore Order (Full DR)

1. **Secrets:** Restore or set env vars and Wrangler secrets in Cloudflare; verify build with env available (e.g. in Cloudflare build or local `wrangler deploy`).
2. **Supabase:** Restore from latest backup or PITR; verify auth and Spine connectivity.
3. **Cloudflare:** Deploy Workers from Git (Cloudflare Workers Builds on push, or `pnpm run build` then `wrangler deploy` per service); restore D1/KV from backup if needed.
4. **Pages:** Trigger deploy from Git (push to connected branch) or upload build in Dashboard; verify env vars are set in Cloudflare Pages.
5. **DNS:** Verify zone and proxy; switch to backup domain if primary is compromised (§3).
6. **Verification:** Health checks (Gateway `/health`, Pages deployment marker); smoke tests (login, one API, one connector).

### 2.5 Runbooks

- **Database restore:** `docs/runbooks/database.md` (and this section).
- **Secret rotation:** `docs/runbooks/secret-rotation.md`.
- **Incident response:** `docs/runbooks/incidents.md`.
- **Rollback:** `docs/DEPLOYMENT_BEST_PRACTICES.md` § Rollback Procedures.

---

## 3. Secondary or Backup Domain

A **secondary (backup) domain** is used for disaster recovery or traffic failover when the primary domain is unreachable or compromised (e.g. DNS issue, registrar problem, or need to cut over quickly).

### 3.1 Purpose

- **DR:** If `integratewise.ai` or `app.integratewise.ai` cannot be used (DNS/registrar/legal), traffic can be switched to a backup domain.
- **Failover:** If primary origin or Gateway has a regional/account outage, a backup deployment (same or different Cloudflare account) can serve traffic via the backup domain.

### 3.2 Primary vs Backup Domains (Example)

| Role | Domain (example) | Use |
|------|-------------------|-----|
| **Primary app** | `app.integratewise.ai` | Main SPA (Cloudflare Pages). |
| **Primary API** | `gateway.integratewise.ai` | Gateway Worker. |
| **Marketing** | `integratewise.ai` | Marketing site (or separate repo). |
| **Backup app** | `app-dr.integratewise.ai` or `app.integratewise.io` | Same Pages deployment or duplicate; switch DNS to this when failing over. |
| **Backup API** | `gateway-dr.integratewise.ai` or `api.integratewise.io` | Same Gateway Worker (different hostname) or second deployment. |

Choose backup domain naming (e.g. `*-dr.*` subdomain vs separate TLD) and document in this section.

### 3.3 Implementation Options

#### Option A: Same deployment, additional hostnames (simplest)

- Add **Custom Hostnames** (Cloudflare for SaaS) or **additional DNS records** in the same zone:
  - `app-dr.integratewise.ai` → CNAME to same Pages project.
  - `gateway-dr.integratewise.ai` → CNAME to same Worker route (or duplicate route).
- **Failover:** Change primary DNS (e.g. `app.integratewise.ai`) to point to the same target as backup, or leave as-is and only **tell users to use** `app-dr.integratewise.ai` during incident. No automatic switch unless you use Load Balancing (Option B).

#### Option B: Cloudflare Load Balancing with failover

- Create a **Load Balancer** with two pools:
  - **Primary pool:** `app.integratewise.ai` (or origin for app/gateway).
  - **Backup pool:** Backup hostname or second deployment (e.g. different Pages/Worker URL).
- **Health check:** Monitor Gateway `/health` (and optionally Pages).
- **Failover:** If primary pool fails health checks, traffic goes to backup pool. Backup domain can be the LB hostname (e.g. `app.integratewise.ai` → LB → primary or backup pool).

#### Option C: Separate backup domain (different zone/TLD)

- Register and host a **backup domain** (e.g. `integratewise.io` or `app.integratewise.net`) in the same or different Cloudflare account.
- **Same account:** Add zone; point `app.integratewise.io` to same Pages project and `gateway.integratewise.io` to same Worker (custom hostnames or CNAME to Workers/Pages host).
- **Different account:** Duplicate deployment (Git → second account’s Pages/Workers); point backup domain to that account. Configure env vars and secrets in that Cloudflare account (Pages env, Wrangler secrets).
- **Switch:** During DR, update marketing/support to direct users to backup domain; or use global DNS failover (e.g. Route 53 or Cloudflare secondary DNS) to flip primary to backup.

### 3.4 Configuration Consistency

- **CORS / ALLOWED_ORIGINS:** Add backup domain(s) to `ALLOWED_ORIGINS` where the Gateway reads it (e.g. Cloudflare Workers env var or Pages env), e.g. `https://app.integratewise.ai,https://app-dr.integratewise.ai,https://app.integratewise.io`.
- **Supabase Auth:** Add backup domain redirect URLs in Supabase Dashboard (Authentication → URL Configuration): e.g. `https://app-dr.integratewise.ai/**`, `https://app.integratewise.io/**`.
- **OAuth providers (Google, GitHub):** Add backup domain to authorized redirect URIs in Google Cloud Console / GitHub OAuth App.
- **PostHog / analytics:** Add backup domain to allowed origins if restricted.
- **Cookie domain:** If using a shared cookie domain, ensure it works for both primary and backup (e.g. `.integratewise.ai` covers both `app` and `app-dr`).

### 3.5 Failover Runbook (Short)

1. **Declare incident** (e.g. primary domain unreachable or compromised).
2. **Communicate:** Notify users/support to use backup domain (e.g. `https://app-dr.integratewise.ai`).
3. **Verify backup:** Confirm backup domain resolves and health checks pass; CORS and auth redirects include backup origin.
4. **Optional DNS cutover:** If using Load Balancing or global DNS failover, switch primary record to backup pool/target.
5. **Post-incident:** Document cause; decide when to switch back to primary and update CORS/auth if needed.

### 3.6 Checklist

- [ ] Decide backup domain names (e.g. `app-dr.integratewise.ai`, `gateway-dr.integratewise.ai`).
- [ ] Add DNS/hostnames for backup (same or different zone).
- [ ] Add backup origins to Gateway `ALLOWED_ORIGINS` and Supabase Auth redirect URLs; update OAuth apps.
- [ ] Document failover steps and communication template in runbook.
- [ ] Optional: Configure Load Balancing + health checks for automatic failover.
- [ ] Test: Open app and gateway via backup domain; log in and call one API.

---

## 4. References

- **Security:** `docs/security/index.md`, `docs/BEST_PRACTICES_IMPLEMENTATION.md`
- **Deployment:** `docs/DEPLOYMENT_BEST_PRACTICES.md`
- **Spine & wiring:** `docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md` § Best Practices
- **Runbooks:** `docs/runbooks/incidents.md`, `docs/runbooks/database.md`, `docs/runbooks/secret-rotation.md`
- **Hard rules:** `.cursor/rules/hard-rules-execution.mdc` (Rule #6 Security)
