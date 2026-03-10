# Deployment Best Practices - IntegrateWise

> **Last Updated:** March 10, 2026
> **Infrastructure:** Cloudflare (Pages + Workers) + Doppler + GitHub Actions

## 🎯 Overview

This document outlines the best practices for deploying IntegrateWise to production. All deployments follow **Hard Rule #6 (Security)** and **Hard Rule #10 (Communication Excellence)**.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  DEPLOYMENT PIPELINE                                             │
├─────────────────────────────────────────────────────────────────┤
│  1. Pre-deployment Validation                                    │
│     ├── TypeScript type check                                   │
│     ├── Lint check                                              │
│     └── Build verification                                      │
├─────────────────────────────────────────────────────────────────┤
│  2. Secret Validation (Doppler)                                │
│     ├── Config exists                                           │
│     ├── Required secrets present                                │
│     └── Secret rotation check                                   │
├─────────────────────────────────────────────────────────────────┤
│  3. Deployment (Cloudflare)                                      │
│     ├── Frontend → Cloudflare Pages                            │
│     └── Workers → Cloudflare Workers (dependency order)        │
├─────────────────────────────────────────────────────────────────┤
│  4. Post-deployment Verification                                 │
│     ├── Health checks                                           │
│     ├── Smoke tests                                             │
│     └── Deployment marker verification                         │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Deployment Methods

### Method 1: GitHub Actions (Recommended)

**Automatic Deployment:**
```bash
# Push to main triggers production deployment
git push origin main
```

**Manual Deployment:**
1. Go to GitHub → Actions → "Deploy to Cloudflare"
2. Click "Run workflow"
3. Select target (frontend/workers/all)
4. Select environment (production/staging)
5. Optional: Check "Dry run" for validation only
6. Click "Run workflow"

### Method 2: CLI (For Emergency/Testing)

```bash
# Deploy frontend only
./scripts/deploy-production.sh --target=frontend --env=production

# Deploy everything
./scripts/deploy-production.sh --target=all --env=production

# Dry run (validate without deploying)
./scripts/deploy-production.sh --target=all --dry-run

# Emergency deploy (skip tests)
./scripts/deploy-production.sh --target=frontend --skip-tests --force
```

### Method 3: Cloudflare-Native (Simplified)

```bash
# Frontend only
./scripts/cloudflare-deploy.sh frontend production

# All services
./scripts/cloudflare-deploy.sh all production
```

## 📋 Deployment Checklist

### Pre-deployment
- [ ] All tests passing locally
- [ ] TypeScript compilation successful
- [ ] No uncommitted changes (or `--force` if intentional)
- [ ] Doppler CLI authenticated
- [ ] Wrangler CLI authenticated
- [ ] Required secrets present in Doppler

### During Deployment
- [ ] Pre-deployment validation passes
- [ ] Secrets validated
- [ ] Build successful
- [ ] Deployment completes without errors
- [ ] Deployment marker created

### Post-deployment
- [ ] Health check endpoints respond
- [ ] Deployment marker visible (`/deployment.json`)
- [ ] Analytics events flowing
- [ ] No error spikes in monitoring
- [ ] Smoke tests pass

## 🔐 Security Best Practices

### Secret Management
1. **Never commit secrets** - Use Doppler for all secrets
2. **Rotate secrets quarterly** - Mark calendar reminders
3. **Audit secret access** - Review Doppler access logs
4. **Use environment-specific secrets** - Never share prod/stg secrets

### Deployment Security
1. **Production confirmation** - Always require confirmation for prod
2. **Approval gates** - Use GitHub environment protection rules
3. **IP allowlisting** - Restrict admin endpoints by IP
4. **Audit logging** - All deployments logged to deployment.json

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
- **Cloudflare Analytics:** Dashboard → Analytics
- **Doppler Audit Logs:** Doppler → Activity
- **GitHub Actions:** Actions tab for deployment history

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
# 1. Update secret in Doppler
doppler secrets set VITE_API_KEY --config prd_web

# 2. Redeploy to pick up new secret
./scripts/deploy-production.sh --target=all --env=production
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

### Issue: Doppler not authenticated
```bash
doppler login
# Then retry deployment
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

- **Deployment Issues:** Check logs in `/tmp/deploy-*.log`
- **Cloudflare Issues:** Cloudflare Dashboard → Support
- **Doppler Issues:** Doppler Dashboard → Help
- **GitHub Actions:** Actions tab → Failed workflow logs

---

## ✅ Hard Rules Compliance

| Rule | Implementation | Status |
|------|----------------|--------|
| #6 Security | Doppler secrets, approval gates | ✅ |
| #7 Code Quality | Type check, lint, build validation | ✅ |
| #9 Analytics | Deployment markers, health checks | ✅ |
| #10 Communication | Audit logs, deployment summaries | ✅ |

**Every deployment moves IntegrateWise toward world-class excellence.** 🏆
