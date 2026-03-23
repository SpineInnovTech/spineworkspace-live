# Repository Alignment Summary

> **Date**: March 23, 2026  
> **Architecture Version**: v4.0  
> **Status**: ✅ ALIGNED

---

## Alignment Completed

This repository has been aligned with the **Three-Layer Architecture** featuring **Frontend-Backend Separation** and **Paywall-Gated Sync with Domain Accelerators**.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ L0: ONBOARDING                                                              │
│ Plan Selection → Domain Accelerator → Connector OAuth → Entitlement Gate   │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ L1: WORKSPACE                                                               │
│ ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐│
│ │         FRONTEND (Browser)          │  │      BACKEND (Workflow BFF)     ││
│ │                                     │  │                                 ││
│ │ • Today View, Accounts, Tasks       │  │ • Schema Resolution             ││
│ │ • Health: "85% Healthy"             │  │ • Field Scoping                 ││
│ │ • Revenue: "$2.4M"                  │  │ • BFF Transformation            ││
│ │                                     │  │                                 ││
│ │ NEVER knows: entity_type            │  │ Schema → Organic views          ││
│ │ NEVER knows: health_score, arr      │  │ health_score: 85 → "85%"        ││
│ └─────────────────────────────────────┘  └─────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
              ┌────────────────────────┼────────────────────────┐
              │                        │                        │
              ▼                        ▼                        ▼
┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
│ L2: INTELLIGENCE │        │ SYNC & PIPELINE  │        │ SPINE (Supabase) │
│ • Twin (⌘J)      │        │ • Paywall-gated  │        │ • SSOT           │
│ • Predictions    │        │ • Domain-scoped  │        │ • Schema IP      │
│ • Simulations    │        │ • 8-stage pipeline│        │ • Tenant-isolated│
└──────────────────┘        └──────────────────┘        └──────────────────┘
```

---

## 📁 Files Created/Updated

### New Architecture Documents

| File | Purpose | Status |
|------|---------|--------|
| `docs/FRONTEND_BACKEND_SEPARATION.md` | Complete separation architecture | ✅ Created |
| `docs/FRONTEND_BACKEND_SEPARATION_SUMMARY.md` | Quick visual reference | ✅ Created |
| `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md` | Sync architecture with paywall | ✅ Created |
| `PAYWALL_SYNC_IMPLEMENTATION_SUMMARY.md` | Implementation guide | ✅ Created |

### Type Definitions

| File | Purpose | Status |
|------|---------|--------|
| `packages/types/src/sync-entitlements.ts` | Plan-based sync limits | ✅ Created |
| `packages/types/src/api-contracts.ts` | Frontend-safe API contracts | ✅ Created |

### Accelerator Registry

| File | Purpose | Status |
|------|---------|--------|
| `packages/accelerators/src/sync-registry.ts` | Domain Accelerator scoping | ✅ Created |

### Service Implementations

| File | Purpose | Status |
|------|---------|--------|
| `services/connector/src/entitlement-gate.ts` | Plan validation & paywall | ✅ Created |
| `services/connector/src/sync-producer.ts` | Queue with idempotency | ✅ Created |
| `services/connector/src/sync-consumer.ts` | Retry & DLQ logic | ✅ Created |
| `services/workflow/src/transformers/today-transformer.ts` | BFF transformation | ✅ Created |

### Frontend API Client

| File | Purpose | Status |
|------|---------|--------|
| `apps/web/src/api/workspace-api.ts` | Frontend API (organic views) | ✅ Created |

### Shared Libraries

| File | Purpose | Status |
|------|---------|--------|
| `packages/lib/src/correlation.ts` | Tracing utilities | ✅ Created |
| `packages/lib/src/logging.ts` | Structured logging | ✅ Created |

### Database Schema

| File | Purpose | Status |
|------|---------|--------|
| `sql-migrations/xxx_sync_entitlements_and_paywall.sql` | Sync config, DLQ, retention | ✅ Created |

### Cursor Rules

| File | Purpose | Status |
|------|---------|--------|
| `.cursor/rules/frontend-backend-separation.mdc` | Enforce separation | ✅ Created |
| `.cursor/rules/paywall-sync-gating.mdc` | Enforce paywall gates | ✅ Created |

### Updated Core Files

| File | Changes | Status |
|------|---------|--------|
| `AGENTS.md` | Added separation notice, plan tiers, new hard rules | ✅ Updated |
| `README.md` | Added 3-layer diagram, separation section, paywall section | ✅ Updated |

---

## 🔒 Frontend-Backend Separation

### Golden Rules

| Rule | Enforcement |
|------|-------------|
| **Schema is Backend IP** | ❌ Frontend never sees `entity_type`, field names |
| **BFF Pattern** | ✅ Workflow service transforms schema → organic |
| **API Boundaries** | ✅ Frontend only uses `/workspace/*` and `/twin/*` |
| **Sync Invisible** | ✅ Frontend sees freshness, not sync state |

### Example Transformation

```typescript
// Backend (Spine)
{
  entity_type: "account",           // ❌ Never exposed
  data: {
    health_score: 85,               // ❌ Never exposed
    arr: 2400000,                   // ❌ Never exposed
  }
}

// BFF Transformer → Frontend receives:
{
  name: "Acme Inc",
  health: {
    score: "85%",                   // ✅ Formatted string
    label: "Healthy",               // ✅ Natural language
    trend: "up",                    // ✅ UX-friendly
  },
  revenue: {
    amount: "$2.4M",                // ✅ Formatted currency
  }
}
```

---

## 💰 Paywall-Gated Sync

### Plan Matrix

| Plan | Frequency | Historical | Connectors | Records/Mo | Accelerators |
|------|-----------|------------|------------|------------|--------------|
| **Free** | Daily (24h) | 30 days | 1 | 10,000 | Foundation |
| **Starter** | 4-hour | 90 days | 3 | 50,000 | +CS Growth |
| **Professional** | 1-hour + webhooks | 1 year | 10 | 500,000 | All standard |
| **Enterprise** | 15-min + real-time | Unlimited | Unlimited | Unlimited | All + Custom |

### Domain Accelerators

| Accelerator | Min Plan | Entities | Signals |
|-------------|----------|----------|---------|
| **Foundation** | Free | account, contact | — |
| **CS Growth** | Starter | +risk, task, engagement | health_drop, renewal_risk |
| **SaaS Vertical** | Starter | +subscription, usage | trial_conversion, expansion |
| **Revenue Intelligence** | Pro | +opportunities, forecast | deal_at_risk, forecast_change |
| **Custom** | Enterprise | Configurable | Custom |

### Sync Flow

```
OAuth Complete
     │
     ▼
┌─────────────────┐
│ Entitlement Gate│ ← Validates plan, quota, accelerator access
└─────────────────┘
     │
     ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Creamy Load    │───▶│     Pipeline    │───▶│     Spine       │
│  (< 2 minutes)  │    │  (8 stages)     │    │    (SSOT)       │
│  90 days core   │    │ Schema-bound    │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
     │
     ├──▶ Full Load (background historical)
     │
     └──▶ Delta Sync (15min + webhooks)
```

---

## 📋 Alignment Checklist

### Architecture
- [x] Three-Layer Architecture defined (L0 → L1 → L2)
- [x] Frontend-Backend separation documented
- [x] BFF transformation pattern established
- [x] Paywall-gated sync architecture documented
- [x] Domain Accelerator scoping defined

### Implementation
- [x] Sync entitlement types created
- [x] API contracts defined (frontend-safe)
- [x] Accelerator sync registry created
- [x] Entitlement gate service implemented
- [x] Queue producer/consumer with retry/DLQ
- [x] BFF transformer (Today view) implemented
- [x] Frontend API client (organic views)
- [x] Database schema (sync config, DLQ, retention)

### Enforcement
- [x] Cursor rule: Frontend-Backend separation
- [x] Cursor rule: Paywall sync gating
- [x] AGENTS.md updated with new rules
- [x] README.md updated with architecture

### Best Practices
- [x] Idempotency keys with TTL
- [x] Correlation ID propagation
- [x] Structured logging with PII masking
- [x] DLQ with persistence (D1 + Supabase)
- [x] Retry with exponential backoff
- [x] Webhook signature verification
- [x] Tenant isolation (RLS + headers)
- [x] Data retention policies by plan

---

## 🚀 Next Steps

### For Developers

1. **Read Core Docs:**
   - `docs/FRONTEND_BACKEND_SEPARATION.md`
   - `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md`
   - `AGENTS.md` (updated)

2. **Follow Cursor Rules:**
   - `.cursor/rules/frontend-backend-separation.mdc`
   - `.cursor/rules/paywall-sync-gating.mdc`

3. **Use Correct Patterns:**
   - Frontend: Call `/workspace/*` APIs only
   - Backend: Transform schema → organic in BFF
   - Connector: Validate entitlements before sync

### For Deployment

1. **Run SQL Migration:**
   ```bash
   psql -f sql-migrations/xxx_sync_entitlements_and_paywall.sql
   ```

2. **Configure Cloudflare:**
   - Add `SYNC_QUEUE` and `DLQ_QUEUE` bindings
   - Set plan-based rate limits

3. **Deploy Services:**
   ```bash
   ./scripts/deploy-all-workers.sh production
   ```

---

## 📚 Key References

| Document | Purpose |
|----------|---------|
| `AGENTS.md` | Engineering navigation, coding rules |
| `docs/FRONTEND_BACKEND_SEPARATION.md` | Separation architecture |
| `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md` | Sync & paywall architecture |
| `docs/THREE_LAYER_ARCHITECTURE.md` | L0→L1→L2 flow |
| `README.md` | Project overview, quick start |

---

## ✅ Repository Status: ALIGNED

All core documents, services, and patterns are now aligned with:

1. **Frontend-Backend Separation** — Schema is Backend IP
2. **Paywall-Gated Sync** — Plan-based entitlements
3. **Domain Accelerators** — Industry/department scoping
4. **Enterprise Best Practices** — Queues, DLQ, idempotency, observability

**The repository is ready for development.**
