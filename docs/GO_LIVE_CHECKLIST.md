# Go Live Checklist

> Complete checklist for production deployment

## Pre-Deployment

### Infrastructure

- [ ] Cloudflare account configured
- [ ] Supabase project created
- [ ] D1 databases created (per environment)
- [ ] KV namespaces created
- [ ] R2 buckets created (for file storage)
- [ ] Queue workers configured
- [ ] Custom domain configured
- [ ] SSL certificate installed

### Secrets (Cloudflare)

- [ ] `SUPABASE_URL`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `DATABASE_URL`
- [ ] `ENCRYPTION_KEY` (256-bit, randomly generated)

### OAuth Apps Created (Per Connector)

| Connector      | Status | Client ID Set | Client Secret Set | Webhook Secret Set |
| -------------- | ------ | ------------- | ----------------- | ------------------ |
| **Zendesk**    | ☐      | ☐             | ☐                 | ☐                  |
| **Freshdesk**  | ☐      | ☐             | ☐                 | ☐                  |
| **Front**      | ☐      | ☐             | ☐                 | ☐                  |
| **Help Scout** | ☐      | ☐             | ☐                 | ☐                  |
| **Kustomer**   | ☐      | ☐             | ☐                 | ☐                  |
| **Intercom**   | ☐      | ☐             | ☐                 | ☐                  |
| **Zoho CRM**   | ☐      | ☐             | ☐                 | ☐                  |
| **Tableau**    | ☐      | ☐             | ☐                 | ☐                  |
| **Gmail**      | ☐      | ☐             | ☐                 | ☐                  |
| **Outlook**    | ☐      | ☐             | ☐                 | ☐                  |
| **Slack**      | ☐      | ☐             | ☐                 | ☐                  |
| **Notion**     | ☐      | ☐             | ☐                 | ☐                  |

**Note:** Only configure connectors you plan to use initially.

### Database Migrations

- [ ] Migration 001: Initial schema
- [ ] Migration 002: Connectors table
- [ ] Migration 003: Spine entities
- [ ] Migration 004: Tenant spine config
- [ ] Migration 005: Signals
- [ ] Migration 006: Actions/HITL
- [ ] Migration 007: Knowledge (Flow B)
- [ ] Migration 008: Triage (Flow C)
- [ ] Migration 009: Entity 360 cache
- [ ] Run `pnpm db:migrate`

### Build & Test

- [ ] `pnpm install` succeeds
- [ ] `pnpm typecheck` passes
- [ ] `pnpm lint` passes
- [ ] `pnpm test` passes (or review failures)
- [ ] `pnpm build` succeeds

---

## Deployment

### Deploy Services (in order)

1. [ ] Gateway (`pnpm --filter @integratewise/gateway deploy`)
2. [ ] Tenants (`pnpm --filter @integratewise/tenants deploy`)
3. [ ] Loader (`pnpm --filter @integratewise/loader deploy`)
4. [ ] Normalizer (`pnpm --filter @integratewise/normalizer deploy`)
5. [ ] Spine-v2 (`pnpm --filter @integratewise/spine-v2 deploy`)
6. [ ] Workflow (`pnpm --filter @integratewise/workflow deploy`)
7. [ ] Intelligence (`pnpm --filter @integratewise/intelligence deploy`)
8. [ ] Connector-sync (`pnpm --filter @integratewise/connector-sync deploy`)
9. [ ] Knowledge (`pnpm --filter @integratewise/knowledge deploy`)

### Verify Deployment

- [ ] Gateway health: `GET /health` → 200
- [ ] Tenants health: `GET /health` → 200
- [ ] Loader health: `GET /health` → 200
- [ ] Normalizer health: `GET /health` → 200
- [ ] All services show "healthy" status

---

## Real OAuth Testing

### Test 1: Zendesk (CS/Support Flow A)

- [ ] Create OAuth app in Zendesk
- [ ] Set redirect URI: `https://your-domain.com/oauth/callback/zendesk`
- [ ] Save client ID/secret to Cloudflare
- [ ] Run: `./scripts/test-real-oauth.sh zendesk test_tenant`
- [ ] User completes OAuth flow
- [ ] Callback succeeds (200 OK)
- [ ] Connector status shows "connected"
- [ ] Creamy sync triggered automatically
- [ ] ~10 records appear in Spine within 30 seconds
- [ ] Records visible in Entity 360
- [ ] User sees AI insights (Think service)
- [ ] User can approve/deny actions

### Test 2: Gmail (Flow B)

- [ ] Create OAuth app in Google Cloud Console
- [ ] Enable Gmail API
- [ ] Set redirect URI
- [ ] Run: `./scripts/test-real-oauth.sh gmail test_tenant`
- [ ] OAuth flow completes
- [ ] Emails sync to Spine (context_extractions)
- [ ] Email chunks in Knowledge store
- [ ] Entity 360 shows email context

### Test 3: Multiple Connectors

- [ ] Connect Zendesk + Salesforce
- [ ] Verify data fusion (accounts from both)
- [ ] Check field precedence (billing over CRM)

---

## Data Verification

### Spine Records

```sql
-- Should show records for each connected source
SELECT source, entity_type, COUNT(*)
FROM spine_entities
WHERE tenant_id = 'test_tenant'
GROUP BY source, entity_type;
```

- [ ] Records from Zendesk
- [ ] Records from Salesforce (if connected)
- [ ] Records from Gmail (if connected)

### Entity 360

- [ ] Accounts view loads < 2 seconds
- [ ] Account 360 shows contacts
- [ ] Account 360 shows tickets
- [ ] Account 360 shows engagements
- [ ] Health score calculated
- [ ] Risk signals present

### Sync Status

- [ ] Creamy sync completed for all connectors
- [ ] No sync errors in logs
- [ ] DLQ is empty (or has expected failures only)

---

## Performance Checks

### API Response Times

- [ ] OAuth authorize: < 500ms
- [ ] OAuth callback: < 2s
- [ ] Entity 360: < 2s
- [ ] Account list: < 1s
- [ ] Search: < 500ms

### Throughput

- [ ] Can handle 10 concurrent OAuth flows
- [ ] Sync processes 100 records/sec
- [ ] Queue processes 1000 events/min

### Error Rates

- [ ] < 1% OAuth failures
- [ ] < 0.1% sync failures
- [ ] < 0.01% API 500 errors

---

## Security Verification

### Authentication

- [ ] JWT validation on all protected routes
- [ ] Token expiry handled correctly
- [ ] Refresh token flow works
- [ ] Invalid tokens rejected (401)

### Authorization

- [ ] Users can only access their tenant data
- [ ] Cross-tenant access blocked
- [ ] Admin endpoints require admin role

### Webhook Security

- [ ] Signatures verified for all webhooks
- [ ] Timestamp validation (replay protection)
- [ ] Invalid signatures rejected (401)
- [ ] Webhook secrets rotated (test rotation)

### Data Protection

- [ ] Tokens encrypted at rest
- [ ] PII redacted in logs
- [ ] HTTPS only (no HTTP)
- [ ] CORS configured correctly

---

## Monitoring Setup

### Logging

- [ ] Structured JSON logs
- [ ] Correlation IDs in all logs
- [ ] Error tracking (Sentry or similar)
- [ ] Log retention policy configured

### Metrics

- [ ] API request count
- [ ] API latency (p50, p95, p99)
- [ ] Sync success/failure rates
- [ ] Connector health status
- [ ] Entity 360 load times
- [ ] Think analysis latency

### Alerting

- [ ] High error rate alert
- [ ] Sync failure alert
- [ ] Service down alert
- [ ] DLQ depth alert
- [ ] High latency alert

### Dashboards

- [ ] API performance dashboard
- [ ] Connector health dashboard
- [ ] Sync status dashboard
- [ ] User activity dashboard

---

## Documentation

### User Documentation

- [ ] Getting started guide
- [ ] Connector setup instructions
- [ ] FAQ
- [ ] Troubleshooting guide

### API Documentation

- [ ] OpenAPI spec published
- [ ] Authentication guide
- [ ] Webhook integration guide
- [ ] Rate limits documented

### Runbooks

- [x] Incident response runbook — `docs/runbooks/incident-response.md`
- [x] OAuth troubleshooting runbook — `docs/runbooks/connector-oauth-troubleshooting.md`
- [x] Sync failure runbook — `docs/runbooks/sync-failure-and-dlq-redrive.md`
- [x] Data recovery runbook — `docs/runbooks/data-recovery.md`

---

## Backup & Recovery

### Database

- [ ] Automated daily backups
- [ ] Point-in-time recovery tested
- [ ] Backup restoration tested

### Configuration

- [ ] Secrets backed up (secure location)
- [ ] Environment configs versioned
- [ ] Infrastructure as code

---

## Rollback Plan

- [ ] Previous version tagged
- [x] Database rollback plan documented — `docs/runbooks/deployment-and-rollback.md`
- [ ] Quick rollback procedure tested
- [ ] Communication plan for downtime

---

## Sign-off

| Role             | Name | Date | Signed |
| ---------------- | ---- | ---- | ------ |
| Engineering Lead |      |      | ☐      |
| Product Manager  |      |      | ☐      |
| QA Lead          |      |      | ☐      |
| Security Review  |      |      | ☐      |
| DevOps/SRE       |      |      | ☐      |

---

## Post-Launch

### Immediate (Day 1)

- [ ] Monitor error rates hourly
- [ ] Check sync status for all tenants
- [ ] Respond to user feedback
- [ ] Verify OAuth flows working

### Week 1

- [ ] Review performance metrics
- [ ] Optimize slow queries
- [ ] Fix any critical bugs
- [ ] Document lessons learned

### Month 1

- [ ] Full security audit
- [ ] Performance optimization
- [ ] Scale testing
- [ ] Plan next features

---

## Emergency Contacts

| Role             | Name | Phone | Slack |
| ---------------- | ---- | ----- | ----- |
| On-call Engineer |      |       |       |
| Engineering Lead |      |       |       |
| Product Manager  |      |       |       |
| DevOps/SRE       |      |       |       |

---

**Ready to go live when all checkboxes are checked!**
