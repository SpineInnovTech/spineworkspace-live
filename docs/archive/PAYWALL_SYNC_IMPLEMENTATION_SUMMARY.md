# Paywall-Gated Sync with Domain Accelerators - Implementation Summary

> **Status**: Implementation Complete  
> **Date**: March 2026  
> **Architecture**: Three-Layer (L0→L1→L2) with Enterprise Best Practices

---

## What Was Implemented

### 1. Paywall & Entitlement System

**Plan-Based Sync Gating:**

| Plan | Sync Frequency | Historical Data | Connectors | Records/Month | Accelerators |
|------|---------------|-----------------|------------|---------------|--------------|
| **Free** | Daily (24h) | 30 days | 1 | 10,000 | Foundation only |
| **Starter** | 4-hour | 90 days | 3 | 50,000 | +CS Growth |
| **Professional** | 1-hour + webhooks | 1 year | 10 | 500,000 | All standard |
| **Enterprise** | 15-min + real-time | Unlimited | Unlimited | Unlimited | All + Custom |

**Files Created:**
- `packages/types/src/sync-entitlements.ts` - Type definitions and plan matrix
- `services/connector/src/entitlement-gate.ts` - Validation logic

### 2. Domain Accelerator Sync Scoping

**Accelerator-Driven Extraction:**
- Each accelerator defines **primary**, **secondary**, and **computed** entities
- **Field scoping** - only specified fields sync (schema-bound extraction)
- **Sync behavior** - creamy load days, priority, real-time fields
- **PII masking** - configurable field-level masking

**Registered Accelerators:**
| Accelerator | Minimum Plan | Primary Entities | Key Signals |
|-------------|--------------|------------------|-------------|
| `foundation` | Free | account, contact | - |
| `cs_growth` | Starter | account, contact, risk, task | health_drop, renewal_risk, churn_risk |
| `saas_vertical` | Starter | account, subscription, usage | trial_conversion, expansion_op |
| `revenue_intelligence` | Pro | opportunity, activity | deal_at_risk, forecast_change |
| `custom` | Enterprise | Configurable | Custom |

**Files Created:**
- `packages/accelerators/src/sync-registry.ts` - Accelerator definitions
- `packages/types/src/sync-entitlements.ts` - Scope types

### 3. Event-Driven Queue Architecture

**Message Flow:**
```
Sync Request → Entitlement Gate → Field Scoping → SYNC_QUEUE → 
Pipeline Queue → Spine (SSOT) → Signals → Intelligence
```

**Queue Topology:**
| Queue | Purpose | Consumer | DLQ |
|-------|---------|----------|-----|
| `SYNC_QUEUE` | Plan-gated sync requests | Connector Service | DLQ_QUEUE |
| `PIPELINE_QUEUE` | 8-stage normalization | Normalizer | ops.dlq |
| `SIGNAL_QUEUE` | Intelligence signals | Intelligence | ops.dlq |
| `DLQ_QUEUE` | Dead letter (terminal) | Think (log+D1) | - |

**Files Created:**
- `services/connector/src/sync-producer.ts` - Enqueue with validation
- `services/connector/src/sync-consumer.ts` - Process with retry logic

### 4. Enterprise Best Practices Implemented

#### ✅ Integration Patterns
- **Hub and Spoke**: Gateway → Service Bindings (internal <1ms)
- **Service Contracts**: Versioned APIs, consistent envelopes
- **Webhook Security**: Signature verification, constant-time comparison

#### ✅ Event Handling Strategy
- **Immutable events**: Never mutate once published
- **Versioned schemas**: Additive changes only
- **Correlation tracking**: End-to-end via `correlation_id`

#### ✅ Streaming Data
- **WebSocket Durable Objects**: Real-time L2→L1 signal push
- **Webhook ingress**: Provider-verified before processing
- **Backpressure**: Cursor-based pagination, bounded batches

#### ✅ Data Persistence
- **Supabase (SSOT)**: Spine, audit, events
- **KV (Cache)**: Idempotency, rate limits, cursors
- **R2 (Cold Storage)**: Archival for compliance

#### ✅ Message Passing
- **At-least-once delivery**: Idempotent consumers
- **Consistent envelope**: `tenant_id`, `correlation_id`, `metadata`
- **Ack only on success**: Automatic retry on failure

#### ✅ Queue Management
- **Bounded retries**: 3 attempts with exponential backoff
- **Priority queues**: Critical signals fast-tracked
- **Batch size limits**: No unbounded enqueue

#### ✅ DLQ (Dead Letter Queue)
- **Terminal queue**: No retry from DLQ
- **Rich payload**: Original message + error + context
- **Persistence**: D1 (monitoring) + Supabase (reprocessing)
- **Systemic detection**: Alert on error-type spikes

#### ✅ Reprocessing
- **Controlled replay**: Rate-limited, same correlation
- **Fix verification**: Optional version check before replay
- **Status tracking**: `pending` → `reprocessing` → `archived`

#### ✅ Idempotency
- **Envelope dedupe**: Checksum-based idempotency keys
- **TTL enforcement**: Keys expire based on plan frequency
- **Spine upserts**: `(tenant_id, entity_type, external_id)`

#### ✅ Signature Key Verification
- **HubSpot**: HMAC-SHA256 body signature
- **Stripe**: Timestamp + signature with 5-min window
- **Constant-time comparison**: `timingSafeEqual` to prevent attacks

#### ✅ Tenant Verification
- **JWT validation**: Every request
- **Header propagation**: `x-tenant-id` through all services
- **RLS policies**: Database-level tenant isolation
- **KV caching**: Tenant existence cached 1 hour

#### ✅ Data Retention
- **Plan-based policies**:
  - Free: 90 days spine, 30 days audit
  - Enterprise: 7 years all data
- **Automatic enforcement**: `enforce_data_retention()` function
- **Cold storage**: Archival to R2 for compliance

#### ✅ Disaster Recovery
- **Point-in-time backups**: R2 storage with metadata
- **Restore operations**: Full or partial table restore
- **Audit logging**: All restore operations tracked
- **Backup verification**: Automated integrity checks

### 5. Database Schema

**Tables Created:**
```sql
tenant_sync_config        # Plan and accelerator settings
connector_sync_jobs       # Queue job tracking
tenant_sync_usage         # Monthly quota tracking
sync_dead_letter_queue    # Failed message storage
tenant_backups            # DR backup metadata
tenant_restore_operations # Restore audit log
```

**Functions:**
```sql
enforce_data_retention()     # Apply retention policies
reset_monthly_sync_usage()   # Monthly quota reset
record_sync_usage()          # Usage tracking
get_dlq_statistics()         # Monitoring view
```

**File:** `sql-migrations/xxx_sync_entitlements_and_paywall.sql`

---

## Architecture Flow

### 1. Sync Request Flow

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Client     │────▶│  Gateway (JWT)   │────▶│ Entitlement Gate│
└──────────────┘     └──────────────────┘     └─────────────────┘
                                                        │
                       ┌────────────────────────────────┘
                       ▼
              ┌─────────────────┐
              │ Validate:       │
              │ • Plan tier     │
              │ • Frequency     │
              │ • Connector cap │
              │ • Record quota  │
              │ • Accelerator   │
              └────────┬────────┘
                       │
         ┌─────────────┴─────────────┐
         │                           │
         ▼                           ▼
┌─────────────────┐        ┌─────────────────┐
│    Allowed      │        │   Denied        │
│                 │        │                 │
│ Resolve scope   │        │ Return 403 with │
│ Build envelope  │        │ upgrade prompt  │
│ Check idempotency        └─────────────────┘
│ Enqueue to queue│
└─────────────────┘
```

### 2. Queue Processing Flow

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ SYNC_QUEUE  │────▶│    Consumer      │────▶│ Field Scoping   │
└─────────────┘     │                  │     │ (drop fields)   │
                    │ • Validate tenant│     └─────────────────┘
                    │ • Apply scoping  │              │
                    │ • Check quota    │              ▼
                    │ • Route to pipe  │     ┌─────────────────┐
                    └──────────────────┘     │ PIPELINE_QUEUE  │
                             │               └─────────────────┘
            ┌────────────────┼────────────────┐
            │                │                │
            ▼                ▼                ▼
    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
    │   Success   │  │  Retryable  │  │  Permanent  │
    │             │  │   Error     │  │   Error     │
    │ Ack message │  │ Retry with  │  │ Send to DLQ │
    │             │  │ backoff     │  │ Ack message │
    └─────────────┘  └─────────────┘  └─────────────┘
```

### 3. DLQ Handling Flow

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   DLQ       │────▶│   DLQ Consumer   │────▶│ Persist to D1   │
│  Message    │     │                  │     │ (monitoring)    │
└─────────────┘     │ • Log error      │     └─────────────────┘
                    │ • Persist        │              │
                    │ • Check systemic │              ▼
                    │ • Alert if spike │     ┌─────────────────┐
                    └──────────────────┘     │ Persist to      │
                             │               │ Supabase        │
                             │               │ (reprocess)     │
                             ▼               └─────────────────┘
                    ┌─────────────────┐
                    │      Ack        │
                    │ (DLQ terminal)  │
                    └─────────────────┘
```

---

## Usage Examples

### Enqueue a Sync (Connector Service)

```typescript
import { SyncQueueProducer, SyncEntitlementGate } from '@integratewise/connector';

const producer = new SyncQueueProducer(
  env.SYNC_QUEUE,
  new SyncEntitlementGate(env.KV, getSubscription, getUsage),
  env.KV
);

const result = await producer.enqueueSync(tenantId, {
  connectorId: 'salesforce-01',
  acceleratorId: 'cs_growth',
  syncType: 'creamy',
  planTier: 'starter',
  entityTypes: ['account', 'risk'],
  payload: {
    entity_type: 'account',
    external_id: '001...',
    action: 'update',
    data: { name: 'Acme Inc', arr: 100000 },
    checksum: 'sha256:abc...',
    timestamp: new Date().toISOString()
  },
  source: 'cron'
});

if (!result.success && result.upgradeRequired) {
  // Show upgrade modal in UI
}
```

### Process Queue Messages

```typescript
// In Connector Service Worker
export default {
  async queue(batch: MessageBatch<SyncMessageEnvelope>, env: Env) {
    const consumer = new SyncQueueConsumer(
      env.PIPELINE_QUEUE,
      env.DLQ_QUEUE,
      metrics
    );
    
    await consumer.consume(batch, env);
  }
};
```

### Reprocess DLQ (Admin)

```typescript
const reprocessService = new ReprocessService();

const results = await reprocessService.reprocessDLQ(
  { tenantId: 'tenant-123', errorType: 'NetworkError' },
  { batchSize: 100, rateLimitMs: 100, requireFixVerification: true, fixVersion: 'v1.2.3' }
);

console.log(`Reprocessed: ${results.success} success, ${results.failed} failed`);
```

---

## Monitoring & Observability

### Key Metrics

| Metric | Source | Alert Threshold |
|--------|--------|-----------------|
| DLQ depth | D1/Supabase | > 100 messages |
| Sync failure rate | Cloudflare | > 5% |
| Quota exceeded | Supabase | Any occurrence |
| Processing latency | Custom | p99 > 30s |
| Retry rate | Queue | > 10% |

### Log Structure

```json
{
  "timestamp": "2026-03-23T12:38:55.914Z",
  "level": "ERROR",
  "correlation_id": "corr_abc123",
  "message": "Sync processing failed",
  "tenant_id": "tenant-123",
  "queue_name": "SYNC_QUEUE",
  "attempt": 3,
  "error": "Network timeout",
  "error_type": "TimeoutError"
}
```

---

## Security Checklist

- [x] JWT validation on all API routes
- [x] Tenant isolation via RLS policies
- [x] Webhook signature verification
- [x] Constant-time comparison for signatures
- [x] PII masking in logs
- [x] Idempotency key TTL enforcement
- [x] Rate limiting per tenant/plan
- [x] Secrets in Cloudflare only (not in code)
- [x] No raw SQL with user input
- [x] Complete audit trail

---

## Next Steps

1. **Deploy SQL Migration**: Run `xxx_sync_entitlements_and_paywall.sql`
2. **Configure Queues**: Add `SYNC_QUEUE` and `DLQ_QUEUE` bindings in Wrangler
3. **Deploy Services**: Update Connector Service with new handlers
4. **Set up Monitoring**: Configure alerts for DLQ depth, failure rates
5. **Create Runbooks**: Document reprocessing procedures

---

## References

- **Architecture Doc**: `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md`
- **Event Queue Best Practices**: `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`
- **Best Practices Master**: `docs/BEST_PRACTICES_MASTER_CHECKLIST.md`
- **Hard Rules**: `.cursor/rules/hard-rules-execution.mdc`
