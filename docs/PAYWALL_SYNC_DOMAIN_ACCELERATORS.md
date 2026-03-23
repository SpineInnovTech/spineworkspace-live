# Paywall-Gated Sync with Domain Accelerators

> **Architecture Document**: Plan-based sync entitlements, Domain Accelerator scoping, and Enterprise-grade integration best practices.  
> **Version**: 1.0  
> **Date**: March 2026

---

## Executive Summary

This document defines how **data synchronization is gated by subscription plans** and scoped by **Domain Accelerators** (industry/department-specific solutions). It integrates with the Three-Layer Architecture (L0→L1→L2) and follows all enterprise best practices for event-driven, queue-based, multi-tenant systems.

### Key Principles

| Principle | Implementation |
|-----------|---------------|
| **Plan-Gated Sync** | Sync capabilities limited by subscription tier (Free/Starter/Pro/Enterprise) |
| **Accelerator-Scoped** | Domain Accelerators define what entities/fields sync |
| **Schema-Bound** | Only schema-defined data is extracted (Hard Rule #15) |
| **Best Practices** | Full compliance with queues, DLQ, idempotency, observability |

---

## 1. Architecture Overview

### 1.1 Hub and Spoke Model

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GATEWAY (Hub)                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐    │
│  │   Billing   │  │  Connector  │  │   Pipeline  │  │  Intelligence   │    │
│  │   Service   │  │   Service   │  │   Service   │  │    Service      │    │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └─────────────────┘    │
│         │                │                │                                 │
│         └────────────────┴────────────────┘                                 │
│                          │                                                  │
│                    Service Bindings                                         │
│                    (Internal <1ms latency)                                  │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                          ┌─────────┴─────────┐
                          ▼                   ▼
                ┌──────────────────┐  ┌──────────────┐
                │   SYNC QUEUE     │  │  DLQ QUEUE   │
                │  (Plan-gated)    │  │ (Dead Letter)│
                └────────┬─────────┘  └──────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Creamy Load  │ │  Full Load   │ │  Delta Sync  │
│ (<2min)      │ │(Background)  │ │(15min+webhks)│
└──────────────┘ └──────────────┘ └──────────────┘
```

### 1.2 Sync Lifecycle with Paywall Gates

```
┌─────────────┐    ┌─────────────────┐    ┌──────────────────┐    ┌─────────────┐
│   Tenant    │───▶│  Plan/Entitlement│───▶│ Domain Accelerator│───▶│   Schema    │
│  Onboarding │    │    Validation    │    │    Resolution    │    │  Resolution │
└─────────────┘    └─────────────────┘    └──────────────────┘    └─────────────┘
                                                                          │
        ┌─────────────────────────────────────────────────────────────────┘
        ▼
┌───────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Creamy Load  │───▶│   Validate  │───▶│   Enqueue   │───▶│   Pipeline  │
│  (Quick Win)  │    │   Quotas    │    │  to Queue   │    │   Process   │
└───────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
        │                                                        │
        ▼                                                        ▼
┌───────────────┐                                       ┌─────────────┐
│ Workspace     │                                       │   Spine     │
│ Ready (<2min) │                                       │  (SSOT)     │
└───────────────┘                                       └─────────────┘
```

---

## 2. Plan-Based Sync Entitlements

### 2.1 Sync Entitlement Matrix

| Plan | Sync Frequency | Historical Data | Connectors | Records/Month | Accelerators |
|------|---------------|-----------------|------------|---------------|--------------|
| **Free** | Daily (24h) | 30 days | 1 | 1,000 | Foundation only |
| **Starter** | 4-hour | 90 days | 3 | 10,000 | +1 Vertical |
| **Professional** | 1-hour | 1 year | 10 | 100,000 | +Role Views + Intelligence |
| **Enterprise** | 15-min + real-time | Unlimited | Unlimited | Unlimited | All + Custom |

### 2.2 Entitlement Checkpoints

```typescript
// packages/types/src/sync-entitlements.ts

export interface SyncEntitlements {
  // Frequency
  minSyncIntervalMinutes: number;
  supportsRealtimeWebhooks: boolean;
  supportsScheduledSync: boolean;
  
  // Volume
  maxRecordsPerSync: number;
  maxRecordsPerMonth: number;
  maxHistoricalDays: number;
  
  // Scope
  maxConnectors: number;
  allowedAccelerators: string[];
  allowedEntityTypes: string[];
  
  // Features
  supportsDeltaSync: boolean;
  supportsFullRefresh: boolean;
  supportsTwoWaySync: boolean;
}

export const PLAN_SYNC_ENTITLEMENTS: Record<SkuTier, SyncEntitlements> = {
  free: {
    minSyncIntervalMinutes: 24 * 60, // Daily
    supportsRealtimeWebhooks: false,
    supportsScheduledSync: true,
    maxRecordsPerSync: 1_000,
    maxRecordsPerMonth: 10_000,
    maxHistoricalDays: 30,
    maxConnectors: 1,
    allowedAccelerators: ['foundation'],
    allowedEntityTypes: ['account', 'contact', 'task'],
    supportsDeltaSync: true,
    supportsFullRefresh: false,
    supportsTwoWaySync: false,
  },
  starter: {
    minSyncIntervalMinutes: 4 * 60, // 4 hours
    supportsRealtimeWebhooks: false,
    supportsScheduledSync: true,
    maxRecordsPerSync: 5_000,
    maxRecordsPerMonth: 50_000,
    maxHistoricalDays: 90,
    maxConnectors: 3,
    allowedAccelerators: ['foundation', 'saas_vertical'],
    allowedEntityTypes: ['account', 'contact', 'task', 'risk', 'opportunity'],
    supportsDeltaSync: true,
    supportsFullRefresh: true,
    supportsTwoWaySync: false,
  },
  professional: {
    minSyncIntervalMinutes: 60, // 1 hour
    supportsRealtimeWebhooks: true,
    supportsScheduledSync: true,
    maxRecordsPerSync: 25_000,
    maxRecordsPerMonth: 500_000,
    maxHistoricalDays: 365,
    maxConnectors: 10,
    allowedAccelerators: ['*'], // All standard
    allowedEntityTypes: ['*'], // All schema-defined
    supportsDeltaSync: true,
    supportsFullRefresh: true,
    supportsTwoWaySync: true,
  },
  enterprise: {
    minSyncIntervalMinutes: 15, // 15 minutes
    supportsRealtimeWebhooks: true,
    supportsScheduledSync: true,
    maxRecordsPerSync: 100_000,
    maxRecordsPerMonth: Number.POSITIVE_INFINITY,
    maxHistoricalDays: Number.POSITIVE_INFINITY,
    maxConnectors: Number.POSITIVE_INFINITY,
    allowedAccelerators: ['*', 'custom'],
    allowedEntityTypes: ['*'],
    supportsDeltaSync: true,
    supportsFullRefresh: true,
    supportsTwoWaySync: true,
  },
};
```

### 2.3 Entitlement Enforcement Points

```typescript
// services/connector/src/entitlement-gate.ts

export class SyncEntitlementGate {
  constructor(
    private readonly subscriptionService: SubscriptionService,
    private readonly usageTracker: UsageTracker,
    private readonly kv: KVNamespace
  ) {}

  async validateSyncRequest(
    tenantId: string,
    request: SyncRequest
  ): Promise<EntitlementResult> {
    // 1. Fetch subscription tier
    const subscription = await this.subscriptionService.getSubscription(tenantId);
    const entitlements = PLAN_SYNC_ENTITLEMENTS[subscription.tier];

    // 2. Check frequency (rate limit)
    const lastSyncKey = `last_sync:${tenantId}:${request.connectorId}`;
    const lastSync = await this.kv.get(lastSyncKey);
    if (lastSync) {
      const minutesSinceLastSync = (Date.now() - parseInt(lastSync)) / 60000;
      if (minutesSinceLastSync < entitlements.minSyncIntervalMinutes) {
        return {
          allowed: false,
          reason: `Sync too frequent. Plan allows every ${entitlements.minSyncIntervalMinutes} minutes.`,
          retryAfterMinutes: entitlements.minSyncIntervalMinutes - minutesSinceLastSync,
        };
      }
    }

    // 3. Check connector limit
    const activeConnectors = await this.countActiveConnectors(tenantId);
    if (activeConnectors >= entitlements.maxConnectors) {
      return {
        allowed: false,
        reason: `Connector limit reached: ${entitlements.maxConnectors}. Upgrade to add more.`,
        upgradeRequired: true,
      };
    }

    // 4. Check monthly record quota
    const monthlyUsage = await this.usageTracker.getMonthlyRecordUsage(tenantId);
    if (monthlyUsage >= entitlements.maxRecordsPerMonth) {
      return {
        allowed: false,
        reason: `Monthly record quota exceeded: ${entitlements.maxRecordsPerMonth}.`,
        upgradeRequired: true,
      };
    }

    // 5. Validate accelerator access
    if (!this.isAcceleratorAllowed(request.acceleratorId, entitlements)) {
      return {
        allowed: false,
        reason: `Accelerator '${request.acceleratorId}' not available on ${subscription.tier} plan.`,
        upgradeRequired: true,
      };
    }

    // 6. Validate entity types
    const disallowedEntities = request.entityTypes?.filter(
      et => !this.isEntityTypeAllowed(et, entitlements)
    );
    if (disallowedEntities?.length) {
      return {
        allowed: false,
        reason: `Entity types not allowed: ${disallowedEntities.join(', ')}`,
        allowedEntities: entitlements.allowedEntityTypes,
      };
    }

    return { allowed: true, entitlements };
  }

  private isAcceleratorAllowed(
    acceleratorId: string, 
    entitlements: SyncEntitlements
  ): boolean {
    if (entitlements.allowedAccelerators.includes('*')) return true;
    if (entitlements.allowedAccelerators.includes('custom')) return true;
    return entitlements.allowedAccelerators.includes(acceleratorId);
  }

  private isEntityTypeAllowed(
    entityType: string,
    entitlements: SyncEntitlements
  ): boolean {
    if (entitlements.allowedEntityTypes.includes('*')) return true;
    return entitlements.allowedEntityTypes.includes(entityType);
  }
}
```

---

## 3. Domain Accelerator Sync Scoping

### 3.1 Accelerator-Driven Schema Selection

```typescript
// packages/types/src/accelerator-sync.ts

export interface AcceleratorSyncScope {
  acceleratorId: string;
  version: string;
  
  // Entities this accelerator cares about
  primaryEntities: string[];      // Must sync
  secondaryEntities: string[];    // Sync if available
  computedEntities: string[];     // Derived from primary
  
  // Fields per entity (subset of full schema)
  fieldScopes: Record<string, FieldScope>;
  
  // Sync behavior
  syncBehavior: {
    creamyLoadDays: number;       // How much for quick load
    fullLoadMonths: number;       // Historical depth
    priority: 'critical' | 'high' | 'normal' | 'low';
    realTimeFields: string[];     // Fields that trigger immediate sync
  };
  
  // Intelligence signals this accelerator enables
  signals: string[];
  
  // Governance policies
  policies: {
    dataRetentionDays: number;
    requiresApproval: boolean;
    piiFields: string[];
  };
}

export interface FieldScope {
  included: string[];      // Fields to sync
  excluded: string[];      // Fields to never sync
  masked: string[];        // Fields to mask/anonymize
  computed: string[];      // Fields computed post-sync
}

// Example: Customer Success Growth Accelerator
export const CS_GROWTH_ACCELERATOR_SCOPE: AcceleratorSyncScope = {
  acceleratorId: 'cs_growth',
  version: '1.0.0',
  
  primaryEntities: ['account', 'contact', 'risk', 'task', 'engagement'],
  secondaryEntities: ['opportunity', 'ticket', 'conversation'],
  computedEntities: ['health_score', 'risk_score', 'churn_prediction'],
  
  fieldScopes: {
    account: {
      included: [
        'name', 'arr', 'mrr', 'stage', 'health_score',
        'last_activity_date', 'csm_owner_id', 'renewal_date',
        'product_usage_score', 'support_ticket_count'
      ],
      excluded: ['billing_address', 'tax_id'],  // Not needed for CS
      masked: ['email_domain'],  // Anonymize for analytics
      computed: ['health_score', 'risk_level']
    },
    risk: {
      included: ['type', 'severity', 'status', 'owner_id', 'created_at'],
      excluded: [],
      masked: [],
      computed: ['risk_score']
    }
  },
  
  syncBehavior: {
    creamyLoadDays: 90,
    fullLoadMonths: 24,
    priority: 'critical',
    realTimeFields: ['health_score', 'risk_level', 'stage']
  },
  
  signals: [
    'health_drop',
    'renewal_risk',
    'usage_decline',
    'support_escalation'
  ],
  
  policies: {
    dataRetentionDays: 2555,  // 7 years
    requiresApproval: true,
    piiFields: ['contact.email', 'contact.phone']
  }
};
```

### 3.2 Accelerator Registry with Sync Metadata

```typescript
// packages/accelerators/src/sync-registry.ts

export interface AcceleratorSyncManifest extends AcceleratorManifest {
  syncScope: AcceleratorSyncScope;
  minimumPlan: SkuTier;
  requiredConnectors: string[];
  estimatedRecordCount: {
    small: number;   // < 100 accounts
    medium: number;  // 100-1000 accounts
    large: number;   // > 1000 accounts
  };
}

export const ACCELERATOR_SYNC_REGISTRY: Record<string, AcceleratorSyncManifest> = {
  'foundation': {
    id: 'foundation',
    name: 'Foundation Pack',
    version: '1.0.0',
    type: 'universal',
    description: 'Basic account and contact sync',
    tools_supported: ['salesforce', 'hubspot'],
    minimumPlan: 'free',
    requiredConnectors: ['crm'],
    syncScope: {
      acceleratorId: 'foundation',
      version: '1.0.0',
      primaryEntities: ['account', 'contact'],
      secondaryEntities: [],
      computedEntities: [],
      fieldScopes: {
        account: {
          included: ['name', 'stage', 'owner_id', 'created_at'],
          excluded: [],
          masked: [],
          computed: []
        },
        contact: {
          included: ['name', 'email', 'title', 'account_id'],
          excluded: [],
          masked: [],
          computed: []
        }
      },
      syncBehavior: {
        creamyLoadDays: 30,
        fullLoadMonths: 12,
        priority: 'normal',
        realTimeFields: []
      },
      signals: [],
      policies: {
        dataRetentionDays: 365,
        requiresApproval: false,
        piiFields: ['contact.email']
      }
    },
    estimatedRecordCount: { small: 1000, medium: 10000, large: 100000 }
  },
  
  'cs_growth': {
    id: 'cs_growth',
    name: 'Customer Success Growth',
    version: '1.0.0',
    type: 'vertical',
    vertical: 'saas',
    roles_supported: ['csm', 'cs_lead'],
    tools_supported: ['salesforce', 'gainsight', 'churnzero', 'zendesk'],
    minimumPlan: 'starter',
    requiredConnectors: ['crm', 'support'],
    syncScope: CS_GROWTH_ACCELERATOR_SCOPE,
    estimatedRecordCount: { small: 5000, medium: 50000, large: 500000 }
  },
  
  'revenue_intelligence': {
    id: 'revenue_intelligence',
    name: 'Revenue Intelligence',
    version: '1.0.0',
    type: 'intelligence',
    tools_supported: ['salesforce', 'hubspot', 'clari', 'gong'],
    minimumPlan: 'professional',
    requiredConnectors: ['crm', 'conversation'],
    syncScope: {
      acceleratorId: 'revenue_intelligence',
      version: '1.0.0',
      primaryEntities: ['opportunity', 'account', 'contact', 'activity'],
      secondaryEntities: ['email', 'meeting', 'call'],
      computedEntities: ['forecast_score', 'deal_velocity', 'win_probability'],
      fieldScopes: {
        opportunity: {
          included: [
            'name', 'amount', 'stage', 'probability', 'close_date',
            'forecast_category', 'competitor', 'next_steps'
          ],
          excluded: [],
          masked: [],
          computed: ['win_probability', 'deal_health']
        }
      },
      syncBehavior: {
        creamyLoadDays: 90,
        fullLoadMonths: 36,
        priority: 'high',
        realTimeFields: ['stage', 'amount', 'close_date']
      },
      signals: [
        'deal_at_risk',
        'forecast_change',
        'competitor_mentioned',
        'stalled_deal'
      ],
      policies: {
        dataRetentionDays: 2555,
        requiresApproval: true,
        piiFields: ['call.recording']
      }
    },
    estimatedRecordCount: { small: 2000, medium: 20000, large: 200000 }
  }
};
```

---

## 4. Event-Driven Sync Architecture

### 4.1 Message Contract (Envelope)

```typescript
// packages/types/src/sync-messages.ts

export interface SyncMessageEnvelope {
  // Identity
  tenant_id: string;
  correlation_id: string;
  message_id: string;
  
  // Sync Context
  sync_type: 'creamy' | 'full' | 'delta' | 'webhook' | 'retry';
  accelerator_id: string;
  connector_id: string;
  
  // Plan/Entitlement Context
  plan_tier: SkuTier;
  entitlements_snapshot: SyncEntitlements;
  
  // Payload
  payload: SyncPayload;
  
  // Metadata
  metadata: {
    attempt: number;
    max_attempts: number;
    received_at: string;
    scheduled_at?: string;
    priority: 'critical' | 'high' | 'normal' | 'low';
    source: 'cron' | 'webhook' | 'manual' | 'retry';
  };
  
  // Schema Context (for field scoping)
  schema_context: {
    allowed_entity_types: string[];
    allowed_fields: Record<string, string[]>;
    computed_fields: string[];
  };
}

export interface SyncPayload {
  entity_type: string;
  external_id: string;
  action: 'create' | 'update' | 'delete';
  data: Record<string, unknown>;
  raw_source_data?: Record<string, unknown>;  // For debugging
  checksum: string;  // For idempotency
  timestamp: string;
}
```

### 4.2 Queue Topology

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CLOUDFLARE QUEUES                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │
│  │   SYNC_QUEUE    │    │ PIPELINE_QUEUE  │    │   DLQ_QUEUE     │         │
│  │  (Plan-gated)   │───▶│ (8-stage norm)  │───▶│ (Dead Letter)   │         │
│  │                 │    │                 │    │                 │         │
│  │ • creamy-load   │    │ • analyze       │    │ • poison msgs   │         │
│  │ • full-load     │    │ • normalize     │    │ • max retries   │         │
│  │ • delta-sync    │    │ • validate      │    │ • manual retry  │         │
│  │ • webhooks      │    │ • transform     │    │                 │         │
│  │                 │    │ • enrich        │    │ Consumer:       │         │
│  │ Consumer:       │    │ • dedupe        │    │ Think (log+D1)  │         │
│  │ Connector Svc   │    │ • sectorize     │    │                 │         │
│  │                 │    │ • persist       │         │                     │
│  │                 │    │ Consumer:       │    │                 │         │
│  │                 │    │ Normalizer      │    │                 │         │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘         │
│           │                      │                                          │
│           ▼                      ▼                                          │
│  ┌─────────────────┐    ┌─────────────────┐                                │
│  │  SIGNAL_QUEUE   │    │ ops.dlq (Int)   │                                │
│  │  (to L2)        │    │                 │                                │
│  │                 │    │ Intelligence    │                                │
│  │ Consumer:       │    │ terminal DLQ    │                                │
│  │ Intelligence    │    │                 │                                │
│  └─────────────────┘    └─────────────────┘                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.3 Producer Implementation (with Entitlement Check)

```typescript
// services/connector/src/sync-producer.ts

export class SyncQueueProducer {
  constructor(
    private readonly queue: Queue<SyncMessageEnvelope>,
    private readonly entitlementGate: SyncEntitlementGate,
    private readonly kv: KVNamespace
  ) {}

  async enqueueSync(
    tenantId: string,
    request: SyncRequest
  ): Promise<EnqueueResult> {
    const correlationId = generateCorrelationId();
    
    // 1. Validate entitlements
    const entitlementCheck = await this.entitlementGate.validateSyncRequest(
      tenantId,
      request
    );
    
    if (!entitlementCheck.allowed) {
      return {
        success: false,
        error: entitlementCheck.reason,
        upgradeRequired: entitlementCheck.upgradeRequired,
        correlation_id: correlationId
      };
    }

    // 2. Resolve accelerator scope
    const accelerator = ACCELERATOR_SYNC_REGISTRY[request.acceleratorId];
    if (!accelerator) {
      return {
        success: false,
        error: `Unknown accelerator: ${request.acceleratorId}`,
        correlation_id: correlationId
      };
    }

    // 3. Build schema context (field scoping)
    const schemaContext = this.buildSchemaContext(
      accelerator.syncScope,
      entitlementCheck.entitlements!
    );

    // 4. Create message envelope
    const envelope: SyncMessageEnvelope = {
      tenant_id: tenantId,
      correlation_id: correlationId,
      message_id: generateMessageId(),
      sync_type: request.syncType,
      accelerator_id: request.acceleratorId,
      connector_id: request.connectorId,
      plan_tier: request.planTier,
      entitlements_snapshot: entitlementCheck.entitlements!,
      payload: request.payload,
      metadata: {
        attempt: 0,
        max_attempts: 3,
        received_at: new Date().toISOString(),
        priority: accelerator.syncScope.syncBehavior.priority,
        source: request.source
      },
      schema_context: schemaContext
    };

    // 5. Check idempotency
    const idempotencyKey = `sync:${tenantId}:${request.connectorId}:${request.payload.checksum}`;
    const existing = await this.kv.get(idempotencyKey);
    if (existing) {
      return {
        success: true,
        deduplicated: true,
        correlation_id: correlationId,
        message: 'Duplicate sync request detected'
      };
    }

    // 6. Enqueue with priority
    await this.queue.send(envelope, {
      contentType: 'application/json'
    });

    // 7. Set idempotency key (TTL based on plan)
    const ttlSeconds = entitlementCheck.entitlements!.minSyncIntervalMinutes * 60;
    await this.kv.put(idempotencyKey, '1', { expirationTtl: ttlSeconds });

    // 8. Log structured
    logWithContext(correlationId, 'info', 'Sync enqueued', {
      tenant_id: tenantId,
      queue: 'SYNC_QUEUE',
      accelerator: request.acceleratorId,
      sync_type: request.syncType,
      priority: envelope.metadata.priority
    });

    return {
      success: true,
      correlation_id: correlationId,
      message_id: envelope.message_id
    };
  }

  private buildSchemaContext(
    scope: AcceleratorSyncScope,
    entitlements: SyncEntitlements
  ): SyncMessageEnvelope['schema_context'] {
    return {
      allowed_entity_types: [
        ...scope.primaryEntities,
        ...scope.secondaryEntities
      ].filter(et => 
        entitlements.allowedEntityTypes.includes('*') ||
        entitlements.allowedEntityTypes.includes(et)
      ),
      allowed_fields: scope.fieldScopes,
      computed_fields: scope.computedEntities
    };
  }
}
```

### 4.4 Consumer Implementation (with Retry + DLQ)

```typescript
// services/connector/src/sync-consumer.ts

export class SyncQueueConsumer {
  constructor(
    private readonly pipelineQueue: Queue<PipelineMessage>,
    private readonly dlqQueue: Queue<DLQMessage>,
    private readonly metrics: MetricsCollector
  ) {}

  async consume(
    batch: MessageBatch<SyncMessageEnvelope>,
    env: Env
  ): Promise<void> {
    for (const message of batch.messages) {
      const startTime = Date.now();
      const envelope = message.body;
      
      try {
        // 1. Log receipt
        logWithContext(envelope.correlation_id, 'info', 'Sync message received', {
          tenant_id: envelope.tenant_id,
          queue: 'SYNC_QUEUE',
          message_id: envelope.message_id,
          attempt: envelope.metadata.attempt,
          sync_type: envelope.sync_type
        });

        // 2. Validate tenant (defense in depth)
        await this.validateTenant(envelope.tenant_id, env);

        // 3. Apply field scoping (drop non-allowed fields)
        const scopedPayload = this.applyFieldScoping(
          envelope.payload,
          envelope.schema_context
        );

        // 4. Check record quota
        const quotaCheck = await this.checkRecordQuota(envelope);
        if (!quotaCheck.allowed) {
          throw new QuotaExceededError(quotaCheck.reason);
        }

        // 5. Transform to pipeline message
        const pipelineMessage: PipelineMessage = {
          tenant_id: envelope.tenant_id,
          correlation_id: envelope.correlation_id,
          stage: 'analyze',
          payload: scopedPayload,
          metadata: {
            ...envelope.metadata,
            received_at: new Date().toISOString(),
            accelerator_id: envelope.accelerator_id
          }
        };

        // 6. Send to pipeline queue
        await this.pipelineQueue.send(pipelineMessage);

        // 7. Record metrics
        await this.metrics.recordSyncEnqueued({
          tenant_id: envelope.tenant_id,
          accelerator: envelope.accelerator_id,
          sync_type: envelope.sync_type,
          duration_ms: Date.now() - startTime
        });

        // 8. Acknowledge success
        message.ack();

      } catch (error) {
        await this.handleError(error, message, startTime);
      }
    }
  }

  private async handleError(
    error: Error,
    message: Message<SyncMessageEnvelope>,
    startTime: number
  ): Promise<void> {
    const envelope = message.body;
    const attempt = envelope.metadata.attempt;
    const maxAttempts = envelope.metadata.max_attempts;

    // Log error
    logWithContext(envelope.correlation_id, 'error', 'Sync processing failed', {
      tenant_id: envelope.tenant_id,
      message_id: envelope.message_id,
      attempt,
      max_attempts: maxAttempts,
      error: error.message,
      error_type: error.constructor.name,
      duration_ms: Date.now() - startTime
    });

    // Determine if retryable
    const isRetryable = this.isRetryableError(error);
    const shouldRetry = isRetryable && attempt < maxAttempts;

    if (shouldRetry) {
      // Retry with exponential backoff + jitter
      const baseDelay = 30; // seconds
      const delaySeconds = Math.min(
        baseDelay * Math.pow(2, attempt) + Math.random() * 10,
        300 // max 5 minutes
      );

      envelope.metadata.attempt = attempt + 1;
      envelope.metadata.last_error = error.message;

      await message.retry({ delaySeconds });
      
      logWithContext(envelope.correlation_id, 'warn', 'Sync message retry scheduled', {
        tenant_id: envelope.tenant_id,
        attempt: attempt + 1,
        delay_seconds: delaySeconds
      });

    } else {
      // Send to DLQ
      const dlqMessage: DLQMessage = {
        original_message: envelope,
        error: {
          message: error.message,
          type: error.constructor.name,
          stack: error.stack,
          is_retryable: isRetryable
        },
        failed_at: new Date().toISOString(),
        tenant_id: envelope.tenant_id,
        correlation_id: envelope.correlation_id,
        attempt: attempt,
        stage: 'SYNC_QUEUE'
      };

      await this.dlqQueue.send(dlqMessage);

      // Record DLQ metric
      await this.metrics.recordDLQ({
        tenant_id: envelope.tenant_id,
        accelerator: envelope.accelerator_id,
        stage: 'SYNC_QUEUE',
        error_type: error.constructor.name
      });

      // Ack original message (DLQ is terminal)
      message.ack();

      logWithContext(envelope.correlation_id, 'error', 'Sync message sent to DLQ', {
        tenant_id: envelope.tenant_id,
        message_id: envelope.message_id,
        dlq_sent: true,
        attempts: attempt
      });
    }
  }

  private isRetryableError(error: Error): boolean {
    // Non-retryable: validation, auth, quota exceeded
    if (error instanceof ValidationError) return false;
    if (error instanceof QuotaExceededError) return false;
    if (error instanceof TenantNotFoundError) return false;
    
    // Retryable: transient network, rate limit, timeout
    if (error instanceof RateLimitError) return true;
    if (error instanceof NetworkError) return true;
    if (error instanceof TimeoutError) return true;
    
    // Default: retry once
    return true;
  }

  private applyFieldScoping(
    payload: SyncPayload,
    schemaContext: SyncMessageEnvelope['schema_context']
  ): SyncPayload {
    const entityType = payload.entity_type;
    const fieldScope = schemaContext.allowed_fields[entityType];
    
    if (!fieldScope) {
      // Entity type not in accelerator scope - drop all fields except id
      return {
        ...payload,
        data: { id: payload.data.id }
      };
    }

    // Filter to allowed fields only
    const scopedData: Record<string, unknown> = {};
    for (const field of fieldScope.included) {
      if (field in payload.data) {
        scopedData[field] = payload.data[field];
      }
    }

    // Apply masking
    for (const field of fieldScope.masked) {
      if (field in scopedData && typeof scopedData[field] === 'string') {
        scopedData[field] = maskValue(scopedData[field] as string);
      }
    }

    return {
      ...payload,
      data: scopedData
    };
  }
}
```

---

## 5. Dead Letter Queue (DLQ) & Reprocessing

### 5.1 DLQ Consumer (Terminal)

```typescript
// services/intelligence/src/dlq-consumer.ts

export class DLQConsumer {
  constructor(
    private readonly d1: D1Database,
    private readonly supabase: SupabaseClient
  ) {}

  async consume(batch: MessageBatch<DLQMessage>): Promise<void> {
    for (const message of batch.messages) {
      const dlqEntry = message.body;
      
      try {
        // 1. Persist to D1 (for monitoring/alerting)
        await this.persistToD1(dlqEntry);

        // 2. Persist to Supabase (for reprocessing)
        await this.persistToSupabase(dlqEntry);

        // 3. Alert if systemic issue
        await this.checkSystemicIssue(dlqEntry);

        // 4. Log
        logWithContext(dlqEntry.correlation_id, 'error', 'DLQ message processed', {
          tenant_id: dlqEntry.tenant_id,
          stage: dlqEntry.stage,
          error: dlqEntry.error.message,
          attempts: dlqEntry.attempt,
          dlq_processed: true
        });

        // 5. Ack (DLQ is terminal - no retry)
        message.ack();

      } catch (persistError) {
        // Even persistence failed - log and ack to prevent loop
        console.error('DLQ persistence failed:', persistError);
        message.ack();
      }
    }
  }

  private async persistToD1(entry: DLQMessage): Promise<void> {
    await this.d1.prepare(`
      INSERT INTO dlq_log (
        correlation_id, tenant_id, stage, error_type, error_message,
        attempts, failed_at, accelerator_id, sync_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      entry.correlation_id,
      entry.tenant_id,
      entry.stage,
      entry.error.type,
      entry.error.message,
      entry.attempt,
      entry.failed_at,
      entry.original_message.accelerator_id,
      entry.original_message.sync_type
    ).run();
  }

  private async persistToSupabase(entry: DLQMessage): Promise<void> {
    await this.supabase.from('dead_letter_queue').insert({
      correlation_id: entry.correlation_id,
      tenant_id: entry.tenant_id,
      original_payload: entry.original_message,
      error: entry.error,
      failed_at: entry.failed_at,
      stage: entry.stage,
      retry_count: entry.attempt,
      status: 'pending_reprocess'
    });
  }

  private async checkSystemicIssue(entry: DLQMessage): Promise<void> {
    // Check if same error type is spiking
    const timeWindow = new Date(Date.now() - 10 * 60 * 1000).toISOString(); // 10 min
    
    const { count } = await this.supabase
      .from('dead_letter_queue')
      .select('*', { count: 'exact', head: true })
      .eq('error->>type', entry.error.type)
      .gte('failed_at', timeWindow);

    if (count && count > 50) {
      // Alert: Systemic issue detected
      await this.sendAlert({
        type: 'systemic_dlq_spike',
        error_type: entry.error.type,
        count,
        time_window: '10m'
      });
    }
  }
}
```

### 5.2 Controlled Reprocessing

```typescript
// services/admin/src/reprocess-service.ts

export class ReprocessService {
  async reprocessDLQ(
    filter: ReprocessFilter,
    options: ReprocessOptions
  ): Promise<ReprocessResult> {
    // 1. Query DLQ entries
    let query = this.supabase
      .from('dead_letter_queue')
      .select('*')
      .eq('status', 'pending_reprocess');

    if (filter.tenantId) {
      query = query.eq('tenant_id', filter.tenantId);
    }
    if (filter.errorType) {
      query = query.eq('error->>type', filter.errorType);
    }
    if (filter.since) {
      query = query.gte('failed_at', filter.since);
    }

    const { data: entries, error } = await query;
    if (error) throw error;

    // 2. Rate limit check
    const batchSize = Math.min(options.batchSize || 100, 1000);
    const delayMs = options.rateLimitMs || 100;

    // 3. Reprocess with rate limiting
    const results = { success: 0, failed: 0, skipped: 0 };
    
    for (let i = 0; i < entries.length; i += batchSize) {
      const batch = entries.slice(i, i + batchSize);
      
      for (const entry of batch) {
        try {
          // Validate fix was deployed (if applicable)
          if (options.requireFixVerification) {
            const fixVerified = await this.verifyFix(entry, options.fixVersion);
            if (!fixVerified) {
              results.skipped++;
              continue;
            }
          }

          // Re-enqueue to original queue
          await this.requeue(entry);
          
          // Mark as reprocessing
          await this.supabase
            .from('dead_letter_queue')
            .update({ 
              status: 'reprocessing',
              reprocessed_at: new Date().toISOString()
            })
            .eq('id', entry.id);

          results.success++;

        } catch (requeueError) {
          results.failed++;
          logWithContext(entry.correlation_id, 'error', 'Reprocess failed', {
            tenant_id: entry.tenant_id,
            error: requeueError.message
          });
        }

        // Rate limit delay
        if (delayMs > 0) {
          await new Promise(r => setTimeout(r, delayMs));
        }
      }
    }

    return results;
  }

  private async requeue(entry: DLQEntry): Promise<void> {
    const original = entry.original_payload as SyncMessageEnvelope;
    
    // Reset attempt counter for reprocessing
    const requeueMessage: SyncMessageEnvelope = {
      ...original,
      correlation_id: `${original.correlation_id}:reprocess`,
      metadata: {
        ...original.metadata,
        attempt: 0,
        source: 'reprocess',
        reprocess_reason: entry.error.message
      }
    };

    await this.syncQueue.send(requeueMessage);
  }
}
```

---

## 6. Streaming Data & Real-time Sync

### 6.1 WebSocket Stream for Real-time Updates

```typescript
// services/workflow/src/durable-objects/signal-stream.ts

export class SignalStreamDurableObject {
  private sessions: Map<string, WebSocket> = new Map();
  
  constructor(
    private readonly state: DurableObjectState,
    private readonly env: Env
  ) {}

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    
    if (url.pathname === '/websocket') {
      return this.handleWebSocket(request);
    }
    
    if (url.pathname === '/signal') {
      return this.broadcastSignal(request);
    }
    
    return new Response('Not found', { status: 404 });
  }

  private async handleWebSocket(request: Request): Promise<Response> {
    // Validate JWT and tenant
    const { tenantId, userId } = await this.validateAuth(request);
    
    const [clientWs, serverWs] = Object.values(new WebSocketPair());
    
    this.state.acceptWebSocket(serverWs, [tenantId]);
    this.sessions.set(userId, serverWs);

    // Send initial connection ack
    serverWs.send(JSON.stringify({
      type: 'connected',
      tenant_id: tenantId,
      timestamp: new Date().toISOString()
    }));

    return new Response(null, { status: 101, webSocket: clientWs });
  }

  async webSocketMessage(ws: WebSocket, message: string): Promise<void> {
    // Handle client messages (ping, subscription changes)
    const data = JSON.parse(message);
    
    if (data.type === 'ping') {
      ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
    }
    
    if (data.type === 'subscribe') {
      // Update subscription filters
      ws.serializeAttachment({
        ...ws.deserializeAttachment(),
        subscriptions: data.channels
      });
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    // Cleanup session
    for (const [userId, socket] of this.sessions) {
      if (socket === ws) {
        this.sessions.delete(userId);
        break;
      }
    }
  }

  private async broadcastSignal(request: Request): Promise<Response> {
    // Internal endpoint called by Pipeline/Intelligence
    const signal: RealtimeSignal = await request.json();
    
    const message = JSON.stringify({
      type: 'signal',
      data: signal,
      timestamp: new Date().toISOString()
    });

    // Broadcast to all connected sessions for this tenant
    for (const ws of this.sessions.values()) {
      const attachment = ws.deserializeAttachment();
      if (this.shouldDeliver(signal, attachment.subscriptions)) {
        ws.send(message);
      }
    }

    return new Response('OK');
  }

  private shouldDeliver(
    signal: RealtimeSignal,
    subscriptions: string[]
  ): boolean {
    if (!subscriptions) return true;
    return subscriptions.includes(signal.channel) || 
           subscriptions.includes('*');
  }
}
```

### 6.2 Webhook Ingress with Signature Verification

```typescript
// services/gateway/src/webhook-verification.ts

export class WebhookVerifier {
  async verifyHubSpotSignature(
    request: Request,
    secret: string
  ): Promise<boolean> {
    const signature = request.headers.get('X-HubSpot-Signature');
    if (!signature) return false;

    const body = await request.clone().text();
    const expectedSignature = await this.hmacSha256(body, secret);
    
    return timingSafeEqual(signature, expectedSignature);
  }

  async verifyStripeSignature(
    request: Request,
    secret: string
  ): Promise<boolean> {
    const signature = request.headers.get('Stripe-Signature');
    if (!signature) return false;

    const body = await request.clone().text();
    
    try {
      // Stripe signature format: t=timestamp,v1=signature
      const elements = signature.split(',');
      const signatureHash = elements.find(e => e.startsWith('v1='))?.split('=')[1];
      const timestamp = elements.find(e => e.startsWith('t='))?.split('=')[1];
      
      if (!signatureHash || !timestamp) return false;
      
      // Check timestamp (5 min window)
      const now = Math.floor(Date.now() / 1000);
      if (Math.abs(now - parseInt(timestamp)) > 300) return false;
      
      const signedPayload = `${timestamp}.${body}`;
      const expectedSignature = await this.hmacSha256(signedPayload, secret);
      
      return timingSafeEqual(signatureHash, expectedSignature);
    } catch {
      return false;
    }
  }

  private async hmacSha256(message: string, secret: string): Promise<string> {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const signature = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(message)
    );
    
    return Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
}

// Constant-time comparison to prevent timing attacks
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  
  return result === 0;
}
```

---

## 7. Data Persistence & Retention

### 7.1 Retention Policies by Plan

```typescript
// services/pipeline/src/retention-policy.ts

export const RETENTION_POLICIES: Record<SkuTier, DataRetentionPolicy> = {
  free: {
    spine_entity_days: 90,
    audit_log_days: 30,
    events_log_days: 7,
    signal_history_days: 30,
    raw_data_days: 7,
    backup_retention_days: 7,
    archive_to_cold_storage: false
  },
  starter: {
    spine_entity_days: 365,
    audit_log_days: 90,
    events_log_days: 30,
    signal_history_days: 90,
    raw_data_days: 30,
    backup_retention_days: 30,
    archive_to_cold_storage: false
  },
  professional: {
    spine_entity_days: 1095,  // 3 years
    audit_log_days: 365,
    events_log_days: 90,
    signal_history_days: 365,
    raw_data_days: 90,
    backup_retention_days: 90,
    archive_to_cold_storage: true
  },
  enterprise: {
    spine_entity_days: 2555,  // 7 years
    audit_log_days: 2555,
    events_log_days: 365,
    signal_history_days: 1095,
    raw_data_days: 365,
    backup_retention_days: 365,
    archive_to_cold_storage: true
  }
};

export class RetentionEnforcer {
  constructor(private readonly supabase: SupabaseClient) {}

  async enforceRetention(tenantId: string, tier: SkuTier): Promise<void> {
    const policy = RETENTION_POLICIES[tier];
    
    // Call Supabase function to enforce retention
    await this.supabase.rpc('enforce_data_retention', {
      p_tenant_id: tenantId,
      p_spine_days: policy.spine_entity_days,
      p_audit_days: policy.audit_log_days,
      p_events_days: policy.events_log_days,
      p_signal_days: policy.signal_history_days
    });

    // Archive to R2 if enabled
    if (policy.archive_to_cold_storage) {
      await this.archiveToColdStorage(tenantId, policy);
    }
  }

  private async archiveToColdStorage(
    tenantId: string,
    policy: DataRetentionPolicy
  ): Promise<void> {
    // Move old records to R2 for compliance
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - policy.spine_entity_days);
    
    // This runs as a background job
    await fetch(`${this.env.ARCHIVAL_SERVICE_URL}/archive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenant_id: tenantId,
        cutoff_date: cutoffDate.toISOString(),
        tables: ['spine_entities', 'audit_log', 'events_log']
      })
    });
  }
}
```

### 7.2 Disaster Recovery

```typescript
// services/admin/src/disaster-recovery.ts

export class DisasterRecoveryService {
  async createPointInTimeBackup(
    tenantId: string,
    options: BackupOptions
  ): Promise<BackupResult> {
    const backupId = generateBackupId();
    const timestamp = new Date().toISOString();

    // 1. Export tenant data
    const tables = [
      'spine_entities',
      'tenant_spine_config',
      'actions',
      'situations',
      'audit_log'
    ];

    const exports: Record<string, any[]> = {};
    
    for (const table of tables) {
      const { data, error } = await this.supabase
        .from(table)
        .select('*')
        .eq('tenant_id', tenantId);
      
      if (error) throw error;
      exports[table] = data || [];
    }

    // 2. Store to R2
    const backupKey = `backups/${tenantId}/${backupId}.json.gz`;
    const compressed = await gzip(JSON.stringify(exports));
    
    await this.env.BACKUP_BUCKET.put(backupKey, compressed, {
      customMetadata: {
        tenant_id: tenantId,
        created_at: timestamp,
        tables_included: tables.join(','),
        record_count: Object.values(exports)
          .reduce((sum, arr) => sum + arr.length, 0)
          .toString()
      }
    });

    // 3. Record backup metadata
    await this.supabase.from('tenant_backups').insert({
      id: backupId,
      tenant_id: tenantId,
      created_at: timestamp,
      storage_key: backupKey,
      size_bytes: compressed.byteLength,
      status: 'completed'
    });

    return {
      backup_id: backupId,
      created_at: timestamp,
      storage_key: backupKey,
      size_bytes: compressed.byteLength
    };
  }

  async restoreFromBackup(
    backupId: string,
    options: RestoreOptions
  ): Promise<RestoreResult> {
    // 1. Fetch backup metadata
    const { data: backup, error } = await this.supabase
      .from('tenant_backups')
      .select('*')
      .eq('id', backupId)
      .single();
    
    if (error || !backup) throw new Error('Backup not found');

    // 2. Download from R2
    const object = await this.env.BACKUP_BUCKET.get(backup.storage_key);
    if (!object) throw new Error('Backup data not found');

    const compressed = await object.arrayBuffer();
    const json = await gunzip(compressed);
    const exports = JSON.parse(json);

    // 3. Restore tables (with transaction)
    const results: Record<string, number> = {};
    
    for (const [table, records] of Object.entries(exports)) {
      if (!Array.isArray(records)) continue;

      // Clear existing data for this tenant (if full restore)
      if (options.mode === 'full') {
        await this.supabase
          .from(table)
          .delete()
          .eq('tenant_id', backup.tenant_id);
      }

      // Batch insert
      const batchSize = 1000;
      let inserted = 0;
      
      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        const { error: insertError } = await this.supabase
          .from(table)
          .upsert(batch, { onConflict: 'id' });
        
        if (insertError) throw insertError;
        inserted += batch.length;
      }
      
      results[table] = inserted;
    }

    // 4. Record restore operation
    await this.supabase.from('tenant_restore_operations').insert({
      backup_id: backupId,
      tenant_id: backup.tenant_id,
      restored_at: new Date().toISOString(),
      restored_by: options.restoredBy,
      mode: options.mode,
      results
    });

    return {
      backup_id: backupId,
      restored_at: new Date().toISOString(),
      records_restored: results
    };
  }
}
```

---

## 8. Observability & Monitoring

### 8.1 Structured Logging

```typescript
// packages/lib/src/logging.ts

export interface LogContext {
  correlation_id?: string;
  tenant_id?: string;
  user_id?: string;
  stage?: string;
  queue_name?: string;
  [key: string]: unknown;
}

export function logWithContext(
  correlationId: string,
  level: 'debug' | 'info' | 'warn' | 'error',
  message: string,
  meta: LogContext & Record<string, unknown>
): void {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    correlation_id: correlationId,
    message,
    ...meta,
    // Sanitize: remove PII
    ...(meta.email && { email: maskEmail(meta.email as string) }),
    ...(meta.phone && { phone: maskPhone(meta.phone as string) })
  };

  // Output structured JSON
  console.log(JSON.stringify(logEntry));
}

export function logPipelineStep(
  env: Env,
  payload: unknown,
  status: 'started' | 'completed' | 'failed',
  durationMs: number,
  error?: Error
): void {
  const ctx = (payload as any)?.correlation_id 
    ? { correlation_id: (payload as any).correlation_id }
    : {};

  logWithContext(ctx.correlation_id || 'none', 
    status === 'failed' ? 'error' : 'info',
    `Pipeline step ${status}`,
    {
      tenant_id: (payload as any)?.tenant_id,
      stage: (payload as any)?.stage,
      status,
      duration_ms: durationMs,
      error: error?.message,
      ...(status === 'failed' && { stack: error?.stack })
    }
  );
}
```

### 8.2 Metrics Collection

```typescript
// packages/lib/src/metrics.ts

export interface SyncMetrics {
  tenant_id: string;
  accelerator: string;
  sync_type: string;
  records_processed: number;
  records_failed: number;
  duration_ms: number;
  queue_depth?: number;
}

export class MetricsCollector {
  constructor(
    private readonly kv: KVNamespace,
    private readonly env: Env
  ) {}

  async recordSyncEnqueued(metric: {
    tenant_id: string;
    accelerator: string;
    sync_type: string;
    duration_ms: number;
  }): Promise<void> {
    const key = `metrics:sync:${metric.tenant_id}:${Date.now()}`;
    await this.kv.put(key, JSON.stringify({
      ...metric,
      timestamp: new Date().toISOString()
    }), { expirationTtl: 86400 * 7 }); // 7 days
  }

  async recordDLQ(metric: {
    tenant_id: string;
    accelerator: string;
    stage: string;
    error_type: string;
  }): Promise<void> {
    // Immediate alert if DLQ rate spikes
    const dlqKey = `dlq:count:${metric.tenant_id}:${new Date().toISOString().slice(0, 10)}`;
    const current = parseInt(await this.kv.get(dlqKey) || '0');
    await this.kv.put(dlqKey, (current + 1).toString(), { expirationTtl: 86400 });

    // Alert threshold
    if (current > 100) {
      await this.sendAlert({
        type: 'dlq_spike',
        tenant_id: metric.tenant_id,
        count: current,
        threshold: 100
      });
    }
  }

  async getTenantMetrics(
    tenantId: string,
    timeframe: '1h' | '24h' | '7d'
  ): Promise<TenantMetrics> {
    const prefix = `metrics:sync:${tenantId}:`;
    const { keys } = await this.kv.list({ prefix });
    
    const metrics: SyncMetrics[] = [];
    for (const key of keys.slice(-1000)) { // Last 1000 metrics
      const value = await this.kv.get(key.name);
      if (value) metrics.push(JSON.parse(value));
    }

    return {
      total_syncs: metrics.length,
      avg_duration_ms: metrics.reduce((s, m) => s + m.duration_ms, 0) / metrics.length,
      success_rate: (metrics.filter(m => m.records_failed === 0).length / metrics.length) * 100
    };
  }
}
```

---

## 9. SQL Schema for Sync Entitlements

```sql
-- sql-migrations/xxx_sync_entitlements.sql

-- Sync entitlements configuration per tenant
CREATE TABLE tenant_sync_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Plan context
  plan_tier TEXT NOT NULL CHECK (plan_tier IN ('free', 'starter', 'professional', 'enterprise')),
  
  -- Active accelerators
  active_accelerators TEXT[] NOT NULL DEFAULT '{}',
  
  -- Sync settings (overrides from plan defaults)
  sync_frequency_minutes INTEGER,
  max_historical_days INTEGER,
  max_records_per_sync INTEGER,
  
  -- Feature flags
  supports_webhooks BOOLEAN DEFAULT false,
  supports_two_way_sync BOOLEAN DEFAULT false,
  supports_real_time BOOLEAN DEFAULT false,
  
  -- Usage tracking
  records_synced_this_month INTEGER DEFAULT 0,
  last_sync_reset_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(tenant_id)
);

-- Connector sync jobs queue status
CREATE TABLE connector_sync_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  connector_id TEXT NOT NULL,
  accelerator_id TEXT NOT NULL,
  
  -- Sync configuration
  sync_type TEXT NOT NULL CHECK (sync_type IN ('creamy', 'full', 'delta', 'webhook')),
  entity_types TEXT[] NOT NULL,
  
  -- Status tracking
  status TEXT NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
  
  -- Progress
  records_total INTEGER,
  records_processed INTEGER DEFAULT 0,
  records_failed INTEGER DEFAULT 0,
  
  -- Timing
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  -- Error handling
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  
  -- Correlation for tracing
  correlation_id TEXT NOT NULL,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_sync_jobs_tenant_status ON connector_sync_jobs(tenant_id, status);
CREATE INDEX idx_sync_jobs_correlation ON connector_sync_jobs(correlation_id);
CREATE INDEX idx_sync_jobs_created ON connector_sync_jobs(created_at);

-- Sync usage tracking (monthly)
CREATE TABLE tenant_sync_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  year_month TEXT NOT NULL, -- '2026-03'
  
  -- Usage counters
  records_synced INTEGER DEFAULT 0,
  sync_jobs_completed INTEGER DEFAULT 0,
  sync_jobs_failed INTEGER DEFAULT 0,
  
  -- Storage
  storage_bytes_used BIGINT DEFAULT 0,
  
  -- Quota enforcement
  quota_exceeded BOOLEAN DEFAULT false,
  quota_exceeded_at TIMESTAMPTZ,
  
  UNIQUE(tenant_id, year_month)
);

-- Dead letter queue for failed syncs
CREATE TABLE sync_dead_letter_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  correlation_id TEXT NOT NULL,
  
  -- Original message
  original_payload JSONB NOT NULL,
  
  -- Error details
  error_type TEXT NOT NULL,
  error_message TEXT NOT NULL,
  error_stack TEXT,
  
  -- Context
  stage TEXT NOT NULL, -- which queue/stage failed
  attempt_count INTEGER NOT NULL,
  
  -- Status
  status TEXT DEFAULT 'pending_reprocess' 
    CHECK (status IN ('pending_reprocess', 'reprocessing', 'archived', 'discarded')),
  
  -- Timestamps
  failed_at TIMESTAMPTZ DEFAULT NOW(),
  reprocessed_at TIMESTAMPTZ,
  
  -- Indexes
  INDEX idx_dlq_tenant_status ON sync_dead_letter_queue(tenant_id, status),
  INDEX idx_dlq_failed_at ON sync_dead_letter_queue(failed_at),
  INDEX idx_dlq_error_type ON sync_dead_letter_queue(error_type)
);

-- Function to enforce data retention
CREATE OR REPLACE FUNCTION enforce_data_retention(
  p_tenant_id UUID,
  p_spine_days INTEGER,
  p_audit_days INTEGER,
  p_events_days INTEGER,
  p_signal_days INTEGER
)
RETURNS void AS $$
BEGIN
  -- Delete old spine entities (soft delete, archive first if needed)
  DELETE FROM spine_entities
  WHERE tenant_id = p_tenant_id
    AND updated_at < NOW() - INTERVAL '1 day' * p_spine_days;
  
  -- Delete old audit logs
  DELETE FROM governance_audit_log
  WHERE tenant_id = p_tenant_id
    AND created_at < NOW() - INTERVAL '1 day' * p_audit_days;
  
  -- Delete old events
  DELETE FROM events_log
  WHERE tenant_id = p_tenant_id
    AND created_at < NOW() - INTERVAL '1 day' * p_events_days;
  
  -- Delete old signals
  DELETE FROM signals
  WHERE tenant_id = p_tenant_id
    AND created_at < NOW() - INTERVAL '1 day' * p_signal_days;
END;
$$ LANGUAGE plpgsql;

-- RLS policies
ALTER TABLE tenant_sync_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE connector_sync_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_sync_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_dead_letter_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_sync_config_isolation ON tenant_sync_config
  FOR ALL TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::UUID);

CREATE POLICY connector_sync_jobs_isolation ON connector_sync_jobs
  FOR ALL TO authenticated
  USING (tenant_id = (auth.jwt() ->> 'tenant_id')::UUID);
```

---

## 10. Implementation Checklist

### Phase 1: Core Infrastructure

- [ ] Create `SyncEntitlementGate` service
- [ ] Implement plan-based quota enforcement
- [ ] Add accelerator scope resolution
- [ ] Create SQL schema migrations
- [ ] Add RLS policies

### Phase 2: Queue System

- [ ] Implement `SyncQueueProducer` with entitlement checks
- [ ] Implement `SyncQueueConsumer` with retry logic
- [ ] Set up DLQ with persistence
- [ ] Add idempotency key handling
- [ ] Implement correlation ID propagation

### Phase 3: Domain Accelerators

- [ ] Define accelerator sync scopes
- [ ] Implement field scoping logic
- [ ] Create accelerator registry
- [ ] Add accelerator-based entity filtering
- [ ] Implement computed field handling

### Phase 4: Observability

- [ ] Add structured logging (`logWithContext`)
- [ ] Implement metrics collection
- [ ] Create DLQ monitoring alerts
- [ ] Add sync usage dashboards
- [ ] Set up correlation tracing

### Phase 5: Data Management

- [ ] Implement retention policy enforcement
- [ ] Create backup/restore system
- [ ] Add cold storage archival
- [ ] Implement quota reset jobs
- [ ] Add disaster recovery runbooks

### Phase 6: Security & Compliance

- [ ] Implement webhook signature verification
- [ ] Add tenant isolation validation
- [ ] Create PII masking for fields
- [ ] Implement audit logging
- [ ] Add compliance reporting

---

## 11. References

- **Event Queue Best Practices**: `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`
- **Best Practices Implementation**: `docs/BEST_PRACTICES_IMPLEMENTATION.md`
- **Hard Rules**: `.cursor/rules/hard-rules-execution.mdc`
- **Event Queue Rule**: `.cursor/rules/event-queue-dlq.mdc`
- **Architecture**: `docs/ARCHITECTURE_COMPLETE.md`
