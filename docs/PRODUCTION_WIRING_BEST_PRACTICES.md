# Production Wiring Best Practices

> Complete implementation guide for enterprise-grade integration with security, reliability, and observability.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         PRODUCTION WIRING STACK                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   SECURITY   │  │ IDEMPOTENCY  │  │    DLQ       │  │   CIRCUIT    │        │
│  │    LAYER     │  │   (Exactly-  │  │  (Dead Letter│  │   BREAKER    │        │
│  │              │  │    Once)     │  │    Queue)    │  │              │        │
│  │ • Auth       │  │              │  │              │  │ • Fail-fast  │        │
│  │ • Encryption │  │ • Key Store  │  │ • Retry      │  │ • Recovery   │        │
│  │ • Rate Limit │  │ • Deduplic.  │  │ • Replay     │  │ • Health chk │        │
│  │ • Signatures │  │ • TTL        │  │ • Backoff    │  │              │        │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘        │
│         │                 │                 │                 │                 │
│         └─────────────────┴─────────────────┴─────────────────┘                 │
│                              │                                                  │
│                              ▼                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐  │
│  │                         EVENT BUS LAYER                                  │  │
│  │                                                                          │  │
│  │  UUID Correlation → Schema Validation → Persistence → Routing → Queue   │  │
│  │                                                                          │  │
│  │  • x-request-id (per request)                                            │  │
│  │  • x-correlation-id (across services)                                    │  │
│  │  • x-trace-id (distributed tracing)                                      │  │
│  │  • x-idempotency-key (exactly-once)                                      │  │
│  └──────────────────────────────────────────────────────────────────────────┘  │
│                              │                                                  │
│                              ▼                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐  │
│  │                      CONSTANT FLOW (Never Changes)                       │  │
│  │                                                                          │  │
│  │   OAuth → Loader → Pipeline → Spine → Entity 360 → Think → Govern      │  │
│  │                                                                          │  │
│  └──────────────────────────────────────────────────────────────────────────┘  │
│                              │                                                  │
│                              ▼                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐  │
│  │                     VARIABLE SCHEMA (Tenant-Specific)                    │  │
│  │                                                                          │  │
│  │   domains: ["CUSTOMER_SUCCESS"]                                          │  │
│  │   allowedEntityTypes: ["account", "ticket", "engagement"]                │  │
│  │   connectedConnectors: ["zendesk", "salesforce"]                         │  │
│  └──────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 1. UUID-Based Correlation Tracking

### Headers Flow

```
┌──────────┐         ┌──────────┐         ┌──────────┐         ┌──────────┐
│  Client  │────────▶│  Gateway │────────▶│  Loader  │────────▶│ Pipeline │
└──────────┘         └──────────┘         └──────────┘         └──────────┘
     │                    │                    │                    │
     │ x-request-id       │ x-request-id       │ x-request-id       │ x-request-id
     │ (new UUID)         │ x-correlation-id   │ x-correlation-id   │ x-correlation-id
     │                    │ (propagate)        │ (propagate)        │ (propagate)
     │                    │ x-trace-id         │ x-trace-id         │ x-trace-id
     │                    │ (OTel trace)       │ (OTel trace)       │ (OTel trace)
```

### Implementation

```typescript
import { generateCorrelationContext } from "@integratewise/types";

// At Gateway (entry point)
const correlation = generateCorrelationContext(
  tenantId,
  userId,
  "A", // Flow type
  "zendesk" // Source
);

// Pass through all headers
const headers = {
  "x-request-id": correlation.requestId,
  "x-correlation-id": correlation.correlationId,
  "x-trace-id": correlation.traceId,
  "x-tenant-id": correlation.tenantId,
  "x-flow-type": correlation.flowType,
};
```

## 2. Idempotency (Exactly-Once Processing)

### Flow

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
│  Client  │────▶│  Check Store │────▶│   Process    │────▶│  Store   │
│ Request  │     │  (Key exists?)│     │   Request    │     │  Result  │
└──────────┘     └──────────────┘     └──────────────┘     └──────────┘
       │                  │                   │                   │
       │ x-idempotency-key │                  │                   │
       │                  │                   │                   │
       │              [MISS]                 [PROCESS]            [CACHE]
       │                  │                   │                   │
       │              [HIT]                  │                   │
       │                  │                   │                   │
       └──────────────────┴── Return cached ──┴───────────────────┘
```

### Implementation

```typescript
import { generateIdempotencyKey, IdempotencyStore } from "@integratewise/types";

// Client provides key or we generate one
const idempotencyKey = req.headers["x-idempotency-key"] || 
  generateIdempotencyKey("payload_hash", payload, correlation);

// Check store
const existing = await idempotencyStore.check(idempotencyKey, `${tenantId}:sync`);
if (existing) {
  // Return cached response
  return res.status(existing.responseStatus).json(JSON.parse(existing.responseBody));
}

// Process and store result
const result = await processRequest(payload);
await idempotencyStore.store({
  idempotencyKey,
  scope: `${tenantId}:sync`,
  requestHash: hashPayload(payload),
  responseStatus: 200,
  responseBody: JSON.stringify(result),
  responseHeaders: {},
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  correlationId: correlation.correlationId,
  requestId: correlation.requestId,
  processedBy: "loader:instance-1",
});
```

## 3. Webhook Signature Verification

### Security Flow

```
┌─────────────────┐
│  External       │── Sign payload with secret ──▶
│  Provider       │                                    ┌──────────────┐
│  (Stripe/etc)   │◀──── Send webhook + signature ────│  Your System │
└─────────────────┘                                    └──────┬───────┘
                                                              │
                                                              ▼
                                                       ┌──────────────┐
                                                       │  Verify Sig  │
                                                       │  (HMAC/RSA)  │
                                                       └──────┬───────┘
                                                              │
                                                       [VALID]│[INVALID]
                                                              │
                                                       ┌────────┴────────┐
                                                       ▼                 ▼
                                                ┌──────────┐      ┌──────────┐
                                                │ Process  │      │  Reject  │
                                                │ Webhook  │      │ + Alert  │
                                                └──────────┘      └──────────┘
```

### Implementation

```typescript
import { WebhookVerifier, WEBHOOK_PROVIDER_CONFIGS } from "@integratewise/types";

// Get provider config
const config = WEBHOOK_PROVIDER_CONFIGS["stripe"];
const verifier = new WebhookVerifier({
  ...config,
  secret: process.env.STRIPE_WEBHOOK_SECRET,
});

// Verify incoming webhook
const verified = await verifier.verify(payload, headers);

if (!verified.verified) {
  logger.error("Webhook verification failed", { 
    provider: "stripe",
    reason: verified.timestampValid ? "invalid_signature" : "timestamp_expired"
  });
  return res.status(401).json({ error: "Invalid signature" });
}

if (!verified.timestampValid) {
  logger.warn("Webhook timestamp expired", { ageSeconds: verified.ageSeconds });
  return res.status(401).json({ error: "Timestamp expired" });
}

// Process verified webhook
await processWebhook(verified.parsedPayload);
```

## 4. Dead Letter Queue (DLQ) with Exponential Backoff

### Retry Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Event   │────▶│ Process  │────▶│  Failed  │────▶│  Retry   │────▶│  DLQ     │
│  Received│     │  Attempt │     │  (Error) │     │  Queue   │     │ (Final)  │
└──────────┘     └──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │                                  │
                      │ Attempt 1: immediate             │ Backoff: 1s, 2s, 4s, 8s...
                      │ Attempt 2: +1s                   │
                      │ Attempt 3: +2s                   │ After max retries
                      │ Attempt 4: +4s                   │
                      │ Attempt 5: +8s (DLQ)             │
```

### Implementation

```typescript
import { calculateBackoff } from "@integratewise/types";

async function processWithRetry(event: IntegrateWiseEvent, handler: Function) {
  const maxAttempts = event.metadata.maxAttempts || 3;
  
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      await handler(event);
      return { success: true, attempts: attempt + 1 };
    } catch (error) {
      const isLastAttempt = attempt === maxAttempts - 1;
      
      if (isLastAttempt) {
        // Send to DLQ
        await sendToDLQ({
          originalMessage: event,
          failureReason: error.message,
          failureCategory: categorizeError(error),
          retryHistory: event.metadata.retryHistory || [],
          deadLetteredAt: new Date().toISOString(),
          requiresManualReview: isCriticalError(error),
        });
        return { success: false, dlq: true };
      }
      
      // Calculate backoff with jitter
      const backoffMs = calculateBackoff(attempt, 1000, 300000);
      await sleep(backoffMs);
    }
  }
}
```

## 5. Circuit Breaker Pattern

### State Machine

```
                         ┌─────────────┐
                         │   CLOSED    │◀── Success threshold
                         │  (Normal)   │    reached
                         └──────┬──────┘
                                │ Failure
                                │ threshold
                                ▼
                         ┌─────────────┐
         ┌───────────────│    OPEN     │
         │    Timeout    │  (Blocked)  │
         │    expired    └──────┬──────┘
         │                      │
         ▼                      │ Request
  ┌─────────────┐               │ blocked
  │  HALF-OPEN  │───────────────┘
  │ (Testing)   │
  └─────────────┘
```

### Implementation

```typescript
interface CircuitBreaker {
  state: "closed" | "open" | "half-open";
  failureCount: number;
  successCount: number;
  lastFailureTime?: number;
  nextRetryTime?: number;
}

async function callWithCircuitBreaker(
  service: string,
  operation: () => Promise<any>,
  config: CircuitBreakerConfig
): Promise<any> {
  const cb = await getCircuitBreakerState(service);
  
  if (cb.state === "open") {
    if (Date.now() < (cb.nextRetryTime || 0)) {
      throw new Error(`Circuit breaker OPEN for ${service}`);
    }
    // Transition to half-open
    cb.state = "half-open";
    cb.successCount = 0;
  }
  
  try {
    const result = await operation();
    
    // Record success
    cb.failureCount = 0;
    if (cb.state === "half-open") {
      cb.successCount++;
      if (cb.successCount >= config.successThreshold) {
        cb.state = "closed";
      }
    }
    
    await saveCircuitBreakerState(service, cb);
    return result;
    
  } catch (error) {
    // Record failure
    cb.failureCount++;
    cb.lastFailureTime = Date.now();
    
    if (cb.failureCount >= config.failureThreshold) {
      cb.state = "open";
      cb.nextRetryTime = Date.now() + config.timeoutMs;
    }
    
    await saveCircuitBreakerState(service, cb);
    throw error;
  }
}
```

## 6. Streaming & Dynamic Loading

### Streaming Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Large   │────▶│  Chunk   │────▶│  Process │────▶│ Checkpoint│
│  Dataset │     │   (1)    │     │  Chunk   │     │   Save   │
│  100K    │     ├──────────┤     └──────────┘     └──────────┘
│  records │     │  Chunk   │───────────────┐
└──────────┘     │   (2)    │               │
                 ├──────────┤               │ Resume from
                 │  Chunk   │               │ checkpoint
                 │   (3)    │               │ on failure
                 └──────────┘               │
                                            ▼
                                      ┌──────────┐
                                      │  Resume  │
                                      │  Point   │
                                      └──────────┘
```

### Dynamic Loading

```typescript
interface DynamicLoader {
  // Load on demand
  async loadEntity(entityId: string, fields?: string[]): Promise<LoadedEntity>;
  
  // Pagination
  async loadPage(page: number, pageSize: number): Promise<PageResult>;
  
  // Real-time updates
  subscribeToChanges(entityType: string, callback: (change: ChangeEvent) => void): void;
  
  // Prefetch
  async prefetch(entityIds: string[]): Promise<void>;
  
  // Cache management
  async invalidateCache(pattern: string): Promise<void>;
}
```

## 7. Comprehensive Logging

### Log Structure

```typescript
interface LogEntry {
  logId: "018f3...",
  timestamp: "2024-03-18T10:30:00.000Z",
  level: "info",
  
  // Correlation (links all logs)
  correlationId: "abc-123",
  requestId: "req-456",
  traceId: "trace-789",
  spanId: "span-001",
  
  // Context
  tenantId: "t_123",
  userId: "u_456",
  service: "loader",
  stage: "sync",
  flowType: "A",
  
  // Message
  message: "Sync completed",
  context: {
    connector: "zendesk",
    recordsProcessed: 100,
    durationMs: 2500
  },
  
  // Performance
  durationMs: 2500,
  memoryMB: 128,
  
  // Security
  sanitized: true,
  piiRedacted: true
}
```

### Usage

```typescript
import { logger } from "@integratewise/logging";

logger.info("Sync started", {
  connector: "zendesk",
  tenantId,
  correlationId,
  context: { entityTypes: ["ticket", "contact"] }
});

try {
  const result = await syncData();
  logger.info("Sync completed", {
    correlationId,
    durationMs: result.durationMs,
    recordsProcessed: result.count
  });
} catch (error) {
  logger.error("Sync failed", {
    correlationId,
    error: {
      type: error.name,
      message: error.message,
      stack: error.stack
    }
  });
}
```

## 8. Complete Wiring Implementation

```typescript
import {
  getFlowSequence,
  generateCorrelationContext,
  generateIdempotencyKey,
  WebhookVerifier,
  processWithRetry,
  logger,
} from "@integratewise/types";

async function handleWebhook(req: Request) {
  // 1. Generate correlation context
  const correlation = generateCorrelationContext(
    req.headers["x-tenant-id"],
    req.headers["x-user-id"],
    "A",
    req.params.provider
  );
  
  // 2. Verify webhook signature
  const verifier = new WebhookVerifier(WEBHOOK_PROVIDER_CONFIGS[req.params.provider]);
  const verified = await verifier.verify(req.body, req.headers);
  
  if (!verified.verified) {
    logger.error("Webhook verification failed", { correlation, verified });
    return { status: 401, body: { error: "Invalid signature" } };
  }
  
  // 3. Check idempotency
  const idempotencyKey = req.headers["x-idempotency-key"] || 
    `${correlation.tenantId}:${verified.webhookId}`;
  
  const existing = await idempotencyStore.check(idempotencyKey, `${correlation.tenantId}:webhook`);
  if (existing) {
    return { status: 200, body: JSON.parse(existing.responseBody) };
  }
  
  // 4. Get flow sequence with schema
  const schemaConfig = await getTenantSchemaConfig(correlation.tenantId);
  const sequence = getFlowSequence("A", schemaConfig);
  
  // 5. Execute flow with retry and circuit breaker
  for (const { stage, routing } of sequence) {
    await processWithRetry(
      { metadata: { eventType: stage, correlationContext: correlation } },
      async () => {
        await callWithCircuitBreaker(
          routing.service,
          () => fetchService(routing, correlation, schemaConfig),
          { failureThreshold: 5, successThreshold: 3, timeoutMs: 30000 }
        );
      }
    );
  }
  
  // 6. Store idempotency result
  await idempotencyStore.store({
    idempotencyKey,
    scope: `${correlation.tenantId}:webhook`,
    requestHash: hashPayload(req.body),
    responseStatus: 200,
    responseBody: JSON.stringify({ success: true }),
    correlationId: correlation.correlationId,
    requestId: correlation.requestId,
    processedBy: "gateway:instance-1",
  });
  
  return { status: 200, body: { success: true, correlationId: correlation.correlationId } };
}
```

## Checklist

- [ ] UUID correlation headers (x-request-id, x-correlation-id, x-trace-id)
- [ ] Idempotency keys for all write operations
- [ ] Webhook signature verification per provider
- [ ] DLQ with exponential backoff
- [ ] Circuit breakers for external calls
- [ ] Message persistence before processing
- [ ] Streaming for large datasets
- [ ] Comprehensive logging with correlation
- [ ] Rate limiting at Gateway
- [ ] Encryption at rest and in transit
- [ ] PII redaction in logs
- [ ] Replay capability from DLQ
