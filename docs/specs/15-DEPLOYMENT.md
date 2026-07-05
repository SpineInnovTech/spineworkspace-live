# 15: Deployment

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

IntegrateWise is deployed on **Cloudflare Workers** infrastructure for global scale, zero cold starts, and automatic failover.

---

## 1. Responsibilities

The Deployment subsystem owns:

- **Infrastructure as Code**: Terraform/Wrangler configuration
- **CI/CD Pipeline**: GitHub Actions for testing and deployment
- **Secrets Management**: Environment variables encrypted
- **Rollout Strategy**: Canary, blue-green, instant rollback
- **Monitoring**: Real-time health checks and alerts
- **Scaling**: Auto-scaling based on load

---

## 2. Architecture

```
┌─────────────────────────────────────────┐
│         Cloudflare Global Network       │
├─────────────────────────────────────────┤
│  Edge (Workers) - API Gateway, Routing  │
├─────────────────────────────────────────┤
│  Durable Objects - Transactional State  │
├─────────────────────────────────────────┤
│  D1 (SQLite) - Spine Database           │
├─────────────────────────────────────────┤
│  KV Store - Cache Layer                 │
├─────────────────────────────────────────┤
│  Queues - Event Bus                     │
├─────────────────────────────────────────┤
│  R2 - Object Storage (documents, files) │
├─────────────────────────────────────────┤
│  Analytics - Usage metrics              │
└─────────────────────────────────────────┘
```

---

## 3. Infrastructure Stack

### API Gateway (Cloudflare Worker)
```typescript
// wrangler.toml configuration
[env.production]
name = "integratewise-prod"
main = "src/index.ts"
compatibility_date = "2024-07-05"

[env.production.d1_databases]
binding = "DB"
database_name = "integratewise-prod"

[env.production.durable_objects.bindings]
name = "SPINE"
class_name = "OperationalSpine"

[env.production.kv_namespaces]
binding = "CACHE"
id = "kv-cache-prod"

[env.production.queues.producers]
binding = "EVENTS"

[env.production.r2_buckets]
binding = "FILES"
bucket_name = "integratewise-prod"
```

### Durable Objects (Transactional Consistency)
```typescript
export class OperationalSpine {
  state: DurableObjectState
  
  async writeEntity(entity: Entity) {
    // Single replica guarantees ACID
    const tx = this.state.storage.transaction()
    tx.put(`entity:${entity.id}`, entity)
    tx.put(`timeline:${entity.id}:${Date.now()}`, {
      action: "created",
      entity_id: entity.id
    })
    await tx.commit()
  }
}
```

### Database (D1 - SQLite)
```sql
-- Primary tables (replicated from D1 schema)
CREATE TABLE entities (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  type TEXT NOT NULL,
  data JSONB NOT NULL,
  metadata JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE relationships (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  type TEXT NOT NULL,
  metadata JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (source_id) REFERENCES entities(id),
  FOREIGN KEY (target_id) REFERENCES entities(id)
);

CREATE TABLE timeline (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  actor TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (entity_id) REFERENCES entities(id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);
```

---

## 4. CI/CD Pipeline

```yaml
name: Deploy to Staging/Production

on:
  push:
    branches:
      - main
      - staging

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run test
      - run: npm run lint
      - run: npm run type-check

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run build
      - run: npx wrangler deploy --env ${{ github.ref == 'refs/heads/main' && 'production' || 'staging' }}
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}

  smoke-test:
    needs: deploy
    runs-on: ubuntu-latest
    steps:
      - run: curl -f https://api.integratewise.com/health
      - run: npm run test:smoke
```

---

## 5. Deployment Checklist

Before deploying:

- [ ] All tests pass (unit, integration, e2e)
- [ ] Code reviewed by 2+ engineers
- [ ] Database migrations tested in staging
- [ ] Secrets rotated (if needed)
- [ ] Change log updated
- [ ] Rollback plan documented
- [ ] Monitoring alerts configured
- [ ] Customer communication drafted (if breaking)

---

## 6. Rollout Strategy

### Canary (5% → 25% → 100%)
```bash
wrangler deploy --env production --routes "5%"
# Monitor metrics for 15 min
wrangler deploy --env production --routes "25%"
# Monitor metrics for 30 min
wrangler deploy --env production --routes "100%"
```

### Blue-Green
```
Blue (current)  → handles 100% traffic
              ↓ (deploy Green)
Green (new)    → health check
              ↓ (if healthy)
Blue (old)    ← traffic switched to Green
              → killed after 30 min
```

### Rollback
```bash
wrangler rollback --env production
# Reverts to previous known-good version
# Automatic if health checks fail
```

---

## 7. Environment Variables

```bash
# Production
INTEGRATEWISE_ENV=production
DATABASE_URL=d1:integratewise-prod
CACHE_NAMESPACE=integratewise-prod
QUEUE_NAME=integratewise-prod
STORAGE_BUCKET=integratewise-prod

# Secrets (Cloudflare Secrets)
STRIPE_API_KEY=sk_live_...
SENDGRID_API_KEY=SG...
NANGO_API_KEY=...
OPENAI_API_KEY=sk-...
```

---

## 8. High Availability

- **Geographic Distribution**: Cloudflare has servers in 250+ cities
- **Auto-Failover**: If regional DO fails, route to backup
- **Database Replication**: D1 backups in multiple regions
- **Circuit Breakers**: Graceful degradation on external API failure

---

## 9. Monitoring & Alerts

- **Health Check**: `/health` endpoint returns 200 if all services up
- **Error Rate**: Alert if > 1% requests fail
- **Latency**: Alert if p95 > 500ms
- **Database**: Alert if > 80% storage used
- **Queue Backlog**: Alert if > 1000 pending messages

---

## 10. Disaster Recovery

```
RTO (Recovery Time Objective): < 5 minutes
RPO (Recovery Point Objective): < 5 minutes

Backup Strategy:
- D1 snapshots every hour
- KV snapshots every 6 hours
- R2 versioning enabled
- Cross-region replication enabled
```

---

## 11. Local Development

```bash
# Install Wrangler
npm install -g wrangler

# Clone repo
git clone https://github.com/integratewise/platform.git
cd platform

# Setup local env
cp .env.example .env.local
wrangler login

# Run dev server
wrangler dev
# Server runs at http://localhost:8787

# Run tests
npm run test

# Deploy to staging
wrangler deploy --env staging
```

---

## Cross-References

- **[Security](14-SECURITY.md)**: Infrastructure security
- **[Observability](16-OBSERVABILITY.md)**: Monitoring and logging
