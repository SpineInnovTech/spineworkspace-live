# Deployment Best Practices - IntegrateWise

> **Last Updated:** March 2026  
> **Infrastructure:** Cloudflare (Pages + Workers) **directly connected to GitHub** for deployment. Secrets are configured in Cloudflare (Pages env vars, Wrangler secrets), not used for triggering deploys.

## 🎯 Overview

This document outlines the best practices for deploying IntegrateWise to production. **Deployment is driven by Cloudflare’s direct Git integration:** push to the connected branch (e.g. `main`) triggers builds and deploys for Pages (and Workers Builds where configured). No GitHub Actions or Doppler are required for the deployment pipeline. All deployments follow **Hard Rule #6 (Security)** and **Hard Rule #10 (Communication Excellence)**.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  DEPLOYMENT PIPELINE (Cloudflare ↔ GitHub)                      │
├─────────────────────────────────────────────────────────────────┤
│  1. Push to GitHub (e.g. main)                                   │
│     └── Cloudflare detects commit and starts build              │
├─────────────────────────────────────────────────────────────────┤
│  2. Build (in Cloudflare)                                       │
│     ├── TypeScript / lint per project config                    │
│     ├── Build output (Pages: static; Workers: bundle)            │
│     └── Env vars / secrets from Cloudflare (Pages env, Wrangler)│
├─────────────────────────────────────────────────────────────────┤
│  3. Deploy (Cloudflare)                                          │
│     ├── Frontend → Cloudflare Pages (auto from Git)             │
│     └── Workers → Cloudflare Workers (Builds or manual wrangler)│
├─────────────────────────────────────────────────────────────────┤
│  4. Post-deployment Verification                                 │
│     ├── Health checks                                           │
│     ├── Smoke tests                                             │
│     └── Deployment marker verification                          │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Deployment Methods

### Method 1: Cloudflare ↔ GitHub (Primary)

**Deployment is triggered by Cloudflare’s connection to GitHub, not by GitHub Actions or Doppler.**

- **Frontend (Pages):** Cloudflare Pages is connected to the repo. Push to `main` (or the connected branch) triggers an automatic build and deploy. Build settings and environment variables are configured in the Cloudflare dashboard.
- **Workers (if using Workers Builds):** Connect each Worker to the repo in Cloudflare; push to `main` triggers build and deploy. Secrets and env are set in Cloudflare (Wrangler secrets / dashboard).

**To deploy:**
```bash
git push origin main
# Cloudflare builds and deploys per its connection to the repo.
```

**Configuration:** In Cloudflare Dashboard → Pages (or Workers → Builds), ensure the correct branch, build command, and env vars/secrets are set. No Doppler or GHA needed for this path.

### Frontend deployment (Cloudflare Pages) — check

The **frontend** (`apps/web`, Vite SPA) is deployed by **Cloudflare Pages** connected to GitHub. Push to the connected branch (e.g. `main`) triggers a build in Cloudflare; the build uses **environment variables set in the Pages project**, not Doppler or GitHub Secrets.

| Check | Where | What to verify |
|-------|--------|----------------|
| **Git connection** | Cloudflare Dashboard → Pages → project → **Settings → Builds & deployments** | Connected repo and branch (e.g. `main`); build command (e.g. `pnpm run build` or `pnpm --filter @integratewise/web build`); output directory (e.g. `apps/web/dist` or `dist`). |
| **Env vars (VITE_*)** | Pages → project → **Settings → Environment variables** | Add **Production** (and Preview if needed): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL` (Gateway URL). Optional: `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN`, etc. These are baked in at **build time**; change requires a new build (re-run deploy or push a commit). |
| **Build logs** | Pages → **Deployments** → select deployment → **View build** | Confirm build succeeds; no missing env errors. |
| **Deployment marker** | After deploy, open `https://<your-pages-url>/deployment.json` | If your build emits `deployment.json`, confirm it’s present and has expected `deployment_id` / `environment`. |
| **Auth / API** | App in browser | Log in (Supabase); call API (Gateway). Confirms `VITE_SUPABASE_*` and `VITE_API_BASE_URL` are correct for the deployed URL. |

**No Doppler for frontend deploy:** All production env for the frontend build is configured in **Cloudflare Pages → Environment variables**. For local dev, use `.env.local` (see `apps/web/.env.example`).

### Method 2: CLI (Emergency / Testing)

For one-off or emergency deploys without going through Git:

```bash
# Deploy frontend only (requires Wrangler + Cloudflare env vars set locally or in CI)
./scripts/deploy-production.sh --target=frontend --env=production

# Deploy all
./scripts/deploy-production.sh --target=all --env=production

# Dry run
./scripts/deploy-production.sh --target=all --dry-run
```

Secrets for CLI deploys come from **Cloudflare** (e.g. `wrangler secret put` or dashboard) or from local env — not from Doppler for the deployment pipeline.

### Method 3: Cloudflare-Native Scripts

```bash
./scripts/cloudflare-deploy.sh frontend production
./scripts/cloudflare-deploy.sh all production
```

## 📋 Deployment Checklist

### Pre-deployment
- [ ] All tests passing locally
- [ ] TypeScript compilation successful
- [ ] No uncommitted changes (or intentional override)
- [ ] Cloudflare project(s) connected to GitHub; correct branch
- [ ] Required env vars and secrets set in Cloudflare (Pages env, Wrangler secrets)

### During Deployment
- [ ] Push to connected branch triggers build in Cloudflare
- [ ] Build completes without errors
- [ ] Deployment marker created (if applicable)

### Post-deployment
- [ ] Health check endpoints respond (e.g. Gateway `/health`)
- [ ] **Frontend:** Pages deployment live; `VITE_*` correct (login and API work from deployed URL); deployment marker visible (`/deployment.json`) if used
- [ ] Analytics events flowing
- [ ] No error spikes in monitoring
- [ ] Smoke tests pass

## 🔐 Security Best Practices

**Extended guidance:** See **[CLOUDFLARE_SECURITY_DR_BACKUP.md](./CLOUDFLARE_SECURITY_DR_BACKUP.md)** for Cloudflare security hardening (WAF, DDoS, SSL, headers, rate limiting), disaster recovery (RTO/RPO, backup/restore), and secondary/backup domain and failover.

### Secret Management
1. **Never commit secrets** — Configure secrets in Cloudflare (Pages environment variables, Wrangler secrets).
2. **Rotate secrets quarterly** — Update in Cloudflare and redeploy if needed.
3. **Audit access** — Use Cloudflare audit logs and restrict who can view/edit secrets.
4. **Environment-specific** — Use separate Cloudflare projects/envs for staging vs production.

### Deployment Security
1. **Production branch** — Use a protected branch (e.g. `main`) for production; limit who can push.
2. **Approval gates** — Use GitHub branch protection; Cloudflare has no separate approval step unless you add a custom workflow.
3. **IP allowlisting** — Restrict admin endpoints by IP (WAF or Cloudflare Access).
4. **Audit** — Deployment history is visible in Cloudflare Dashboard (Pages deployments, Workers Builds).

## 📊 Observability

### Deployment Tracking
Every deployment creates a `deployment.json` marker:
```json
{
  "deployment_id": "20260310-143022-a1b2c3d",
  "commit": "e68ace5dcc8ce4e5889d7cb0486213b6c84f6897",
  "timestamp": "2026-03-10T14:30:22Z",
  "environment": "production",
  "actor": "nirmal"
}
```

### Health Check Endpoints
- Frontend: `https://integratewise.ai/deployment.json`
- Gateway: `https://gateway.integratewise.ai/health`

### Monitoring
- **Cloudflare Dashboard:** Pages → Deployments; Workers → Builds / Logs
- **Cloudflare Analytics:** Dashboard → Analytics
- **GitHub:** Commit history and branch status (deploys triggered by Cloudflare, not GHA)

## 🔄 Rollback Procedures

### Frontend (Cloudflare Pages)
1. Go to Cloudflare Dashboard → Pages → integratewise
2. Select previous deployment from "Deployments" tab
3. Click "Rollback to this deployment"

### Workers (Cloudflare Workers)
```bash
# Rollback specific worker
wrangler rollback -c services/gateway/wrangler.toml

# View rollback history
wrangler rollback list -c services/gateway/wrangler.toml
```

### Emergency Rollback
If automated rollback fails:
```bash
# Revert commit and redeploy
git revert HEAD
git push origin main
```

## 🚨 Emergency Procedures

### Hotfix Deployment
```bash
# Create hotfix branch
git checkout -b hotfix/critical-fix main

# Make fix and commit
git add .
git commit -m "hotfix: critical fix description"

# Deploy with skip-tests (emergency only)
./scripts/deploy-production.sh --target=frontend --skip-tests --force
```

### Secret Rotation
```bash
# 1. Update secret in Cloudflare
#    Pages: Dashboard → Pages → project → Settings → Environment variables
#    Workers: wrangler secret put SECRET_NAME -c services/<service>/wrangler.toml

# 2. Redeploy so new secret is used
#    Option A: Push empty commit to trigger Cloudflare build
#    Option B: CLI deploy: ./scripts/deploy-production.sh --target=all --env=production
```

## 📈 Performance Optimization

### Build Optimization
- Use `--frozen-lockfile` for reproducible builds
- Enable Wrangler minification for production
- Use code splitting (React.lazy)

### Deployment Performance
- Deploy workers in dependency order
- Use `keep-vars` flag to preserve secrets
- Batch deployments for atomic updates

## 🎓 Common Issues

### Issue: Cloudflare build fails (missing env / secrets)
```bash
# Ensure required env vars and secrets are set in Cloudflare:
# Pages: Dashboard → Pages → project → Settings → Environment variables
# Workers: Dashboard → Workers → script → Settings → Variables and Secrets
# Or: wrangler secret put KEY -c services/<service>/wrangler.toml
```

### Issue: Wrangler not authenticated
```bash
wrangler login
# Then retry deployment
```

### Issue: Build fails
```bash
# Clean and rebuild
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm run build
```

### Issue: Health check fails
```bash
# Check deployment marker
curl https://integratewise.ai/deployment.json

# Check gateway health
curl https://gateway.integratewise.ai/health
```

## 📞 Support

- **Deployment Issues:** Cloudflare Dashboard → Pages/Workers → build and deployment logs
- **Cloudflare Issues:** Cloudflare Dashboard → Support
- **Git / Build:** Ensure connected branch and build settings are correct in Cloudflare

---

## ✅ Hard Rules Compliance

| Rule | Implementation | Status |
|------|----------------|--------|
| #6 Security | Secrets in Cloudflare only; approval via branch protection | ✅ |
| #7 Code Quality | Type check, lint, build validation in Cloudflare build | ✅ |
| #9 Analytics | Deployment markers, health checks | ✅ |
| #10 Communication | Cloudflare deployment history, audit logs | ✅ |

**Every deployment moves IntegrateWise toward world-class excellence.** 🏆
