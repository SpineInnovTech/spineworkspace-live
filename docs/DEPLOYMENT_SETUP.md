# IntegrateWise: Platform Native Deployment Setup

## Quick Start: Go Live in 5 Steps

### Step 1: Configure GitHub Secrets

Add these secrets to your GitHub repository (Settings → Secrets → New repository secret):

**Cloudflare:**
```
CLOUDFLARE_API_TOKEN=<your-api-token>
CLOUDFLARE_ACCOUNT_ID=<your-account-id>
```

**Vercel:**
```
VERCEL_TOKEN=<your-vercel-token>
VERCEL_PROJECT_ID=<your-project-id>
VERCEL_TEAM_ID=<your-team-id>
```

**Neon PostgreSQL:**
```
NEON_DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
```

**AWS (backend services):**
```
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
AWS_REGION=us-east-1
```

**Slack (notifications):**
```
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

### Step 2: Set Up DNS

Configure your domain registrar to point to:

**Production:**
- `api.integratewise.ai` → Cloudflare NS records
- `app.integratewise.ai` → Vercel alias (CNAME)

**Staging:**
- `api-staging.integratewise.ai` → Cloudflare NS records
- `staging.integratewise.ai` → Vercel alias (CNAME)

### Step 3: Deploy Gateway to Cloudflare

```bash
# Test deployment (staging)
npm run deploy:gateway:staging

# Production deployment (when ready)
npm run deploy:gateway:prod
```

### Step 4: Deploy Frontend to Vercel

```bash
# Push to main branch triggers Vercel deployment
git push origin main

# Or manual deployment
vercel --prod
```

### Step 5: Run Database Migrations

```bash
# Apply migrations
npm run migrate

# If needed, rollback
npm run migrate:undo
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────┐
│                  PRODUCTION LIVE                     │
├─────────────────────────────────────────────────────┤
│                                                      │
│  app.integratewise.ai (Vercel)                      │
│        ↓ (API calls)                                │
│  api.integratewise.ai (Cloudflare Workers)          │
│        ↓ (Service calls)                            │
│  Backend Services (AWS)                             │
│        ↓ (SQL queries)                              │
│  PostgreSQL (Neon)                                  │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## Deployment Environments

### Local Development
```bash
# Frontend
npm run dev
# → http://localhost:3000

# Gateway (Cloudflare)
cd services/gateway && wrangler dev
# → http://localhost:8787

# Backend
npm run dev:backend
```

### Staging
```bash
# Test database: Neon staging instance
# Test gateway: api-staging.integratewise.ai
# Test frontend: staging.integratewise.ai

# Deploy to staging
git push origin staging
```

### Production
```bash
# Production database: Neon prod instance
# Production gateway: api.integratewise.ai
# Production frontend: app.integratewise.ai

# Deploy to production
git push origin main
```

---

## CI/CD Pipeline (Manual Setup)

Since GitHub App has workflow restrictions, set up CI/CD manually:

### Option A: GitHub Actions (Recommended)

1. Go to: Settings → Actions → General
2. Enable: "Allow all actions and reusable workflows"
3. Create `.github/workflows/deploy.yml` with:

```yaml
name: Deploy
on:
  push:
    branches: [main, staging]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy Gateway
        run: npm run deploy:gateway:${{ github.ref == 'refs/heads/main' && 'prod' || 'staging' }}
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
      - name: Deploy Frontend
        run: vercel --prod
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
```

### Option B: Manual Deployment Scripts

```bash
#!/bin/bash
# scripts/deploy.sh

if [ "$1" = "prod" ]; then
  npm run deploy:gateway:prod
  vercel --prod
  npm run migrate
else
  npm run deploy:gateway:staging
  vercel --scope $VERCEL_TEAM_ID
  npm run migrate -- --env staging
fi
```

### Option C: Use Vercel Deploy Button

Add this to README:

```markdown
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/NirmalPrinceJ/integratewise-live)
```

---

## Monitoring & Alerts

### Cloudflare Analytics
- Log in to Cloudflare dashboard
- Go to: Workers → gateway → Analytics
- Monitor: Requests, Errors, Latency, Cache hit ratio

### Vercel Analytics
- Log in to Vercel dashboard
- Go to: Projects → workspace → Analytics
- Monitor: Web Vitals, Build time, Deployment status

### Database Monitoring
- Log in to Neon console
- Monitor: Connection count, Query performance, Storage usage

### Slack Notifications
- Get deployment alerts in Slack
- Configure webhook URL in GitHub secrets

---

## Troubleshooting

### Gateway not deploying
```bash
# Check Cloudflare credentials
wrangler whoami

# Check wrangler config
cat infra/cloudflare/wrangler.toml

# Deploy with verbose output
wrangler deploy --verbose
```

### Frontend not updating
```bash
# Clear Vercel cache
vercel env pull

# Rebuild
npm run build:frontend

# Deploy
vercel --prod
```

### Database migrations failing
```bash
# Check connection
psql $NEON_DATABASE_URL -c "SELECT version();"

# See pending migrations
npm run migrate -- --list

# Rollback last migration
npm run migrate:undo
```

### Health checks failing
```bash
# Test gateway
curl https://api.integratewise.ai/health

# Test frontend
curl https://app.integratewise.ai

# Check logs
vercel logs
wrangler logs
```

---

## Rollback Procedure

### Quick Rollback (Last 30 seconds)
```bash
# Vercel
vercel rollback

# Cloudflare Workers
git revert HEAD
git push origin main
npm run deploy:gateway:prod
```

### Full Rollback (To Previous Version)
```bash
# Find previous commit
git log --oneline | head -10

# Rollback
git revert <commit-hash>
git push origin main

# Redeploy
npm run deploy:gateway:prod
npm run deploy:backend:prod
```

---

## Performance Optimization

### Frontend (Vercel)
- Enable: Image optimization
- Enable: Function compression
- Set: Caching headers

### Gateway (Cloudflare)
- KV cache enabled (5-min TTL)
- Rate limiting enabled
- Compression enabled
- Minification enabled

### Database (Neon)
- Enable: Connection pooling
- Set: Statement cache
- Configure: Read replicas (if needed)

---

## Security Checklist

Before going live:

- [ ] All secrets configured in GitHub
- [ ] HTTPS enabled on all domains
- [ ] CORS policy set (Cloudflare)
- [ ] Rate limiting enabled (Cloudflare)
- [ ] Database backups enabled (Neon)
- [ ] SSL certificates valid
- [ ] Auth secret strong (32+ chars)
- [ ] Database password strong
- [ ] IAM permissions restricted (AWS)
- [ ] API keys rotated
- [ ] Error pages configured
- [ ] Logging enabled
- [ ] Monitoring active
- [ ] Slack alerts configured
- [ ] Rollback tested

---

## Post-Deployment Checklist

After going live:

- [ ] Test all endpoints at production URLs
- [ ] Verify JWT authentication works
- [ ] Check database persistence
- [ ] Monitor error logs
- [ ] Check Slack notifications
- [ ] Verify analytics data
- [ ] Test user login flow
- [ ] Test entity retrieval
- [ ] Test memory save/query
- [ ] Check response times
- [ ] Verify cache hit ratios
- [ ] Monitor cost (CF, Vercel, AWS, Neon)

---

## Cost Estimation

**Monthly (estimated):**

- Cloudflare Workers: $5-50 (pay-as-you-go)
- Vercel: $0-50 (serverless functions)
- Neon PostgreSQL: $50-200 (depends on storage/compute)
- AWS: $100-500 (backend services)
- **Total: $155-800/month** (scales with usage)

---

## Support & Documentation

- **Cloudflare Docs:** https://developers.cloudflare.com/workers/
- **Vercel Docs:** https://vercel.com/docs
- **Neon Docs:** https://neon.tech/docs
- **GitHub Actions:** https://docs.github.com/en/actions

---

**Deployment Status: READY TO GO LIVE**

Next: Complete Step 1-5 above and push to main.
