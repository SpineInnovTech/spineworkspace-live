# Best Practices Implementation

> IntegrateWise OS — guardrails, integration, security cues, and observability.  
> Aligns with `.cursor/rules/hard-rules-execution.mdc` and architecture v3.6.
>
> **Full master checklist (polling, queues, cache, object store, persistence, logging, observability, reprocessing, DLQ, webhook security, flow control, billing, release control, code quality):** **`docs/BEST_PRACTICES_MASTER_CHECKLIST.md`**

## 1. Guardrails (Implemented)

| Guardrail                          | Status | Where wired                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Correlation ID propagation**     | ✅     | Gateway: forwards `x-correlation-id`; CORS allows it. Normalizer, Think, Act, Govern: `getCorrelationId()`, `logWithContext()`, persisted to situations/signals/audit. DB: `correlation_id` on situations, actions, action_runs, governance_audit_log, events, signals; `v_correlation_trace`. Shared: `packages/lib/src/correlation.ts`. |
| **Idempotency keys**               | ✅     | Gateway: CORS allows `x-idempotency-key`; forwards to downstream. Normalizer: `idempotency.ts` — check/register; POST `/normalize` checks before processing. DB: `idempotency_keys` (TTL 7d), `v_idempotency_status`.                                                                                                                     |
| **Missing-plane evidence markers** | ✅     | Think: `fusion.ts` — PlaneStatus, createMissingPlaneMarker, buildEvidenceRefs; situations store plane_status. DB: evidence_refs.is_missing_marker, situations.plane_status.                                                                                                                                                               |
| **Governance audit trail**         | ✅     | Govern: audit.ts — logDecision() with correlation_id. DB: governance_audit_log.                                                                                                                                                                                                                                                           |

## 2. Integration Best Practices

### 2.1 Gateway → downstream

- **Single entry:** All API traffic goes through the Gateway. No client calls downstream Workers directly.
- **Headers forwarded:** `Authorization`, `x-tenant-id`, `x-view-context`, `x-idempotency-key`, `x-correlation-id`, `x-approval-token` are passed through; downstream must use them for auth, tenant isolation, idempotency, and tracing.
- **Path rewriting:** Only where documented (e.g. tenants: `/api/v1/tenants/*` → `/*`, `/oauth/*` → `/*`; connector list/authorize/callback → tenants). All other routes are prefix-matched and forwarded as-is.
- **Errors:** Downstream 4xx/5xx are returned to the client; Gateway does not strip or rewrite response bodies. Use structured error envelopes (see §9) when adding new endpoints.

### 2.2 Service contracts

- **Spine as SSOT:** All domain data is Spine-shaped. Connectors → Pipeline → Normalizer → Spine. L2, Think, Govern, Act, BFF read/write Spine or Spine-linked data only.
- **API versioning:** Public API under `/api/v1/`. Non-breaking additions allowed; breaking changes require a new version path.
- **Idempotency:** All write endpoints that can create or update critical state should accept `x-idempotency-key` and return 409 or equivalent with `is_duplicate` when the key is reused within TTL.

### 2.3 Webhooks

- **Ingress:** `/webhooks` → WEBHOOK_INGRESS; `/webhooks/billing` → INTERNAL_BILLING. No webhook handler should be exposed without going through the Gateway.
- **Verification:** Provider-specific signature verification is done in the Gateway (HubSpot, GitHub, Salesforce, Stripe, Razorpay) before forwarding. Billing webhooks are delegated to the billing service (Stripe/Razorpay verify internally if needed).
- **Secrets:** Webhook secrets (e.g. `HUBSPOT_WEBHOOK_SECRET`, `STRIPE_WEBHOOK_SECRET`) are Wrangler/Cloudflare secrets, never in code.

## 3. Security and Security Cues

### 3.1 Authentication and authorization

- **JWT:** Gateway validates Supabase JWT on all routes except health, CORS preflight, and webhooks (webhooks use signature verification).
- **Tenant isolation:** `x-tenant-id` is required on authenticated requests; downstream services must enforce tenant scoping on all DB and cache access (RLS in Supabase, tenant_id in queries).
- **Govern:** No execution without approval; `x-approval-token` is required for action execution; Govern is a hard gate.

### 3.2 Security cues (what to check in code review)

- No raw SQL with user input; use parameterized queries or ORM.
- No secrets in logs or error messages; redact tokens, keys, PII.
- Webhook handlers: always verify signature before processing; use constant-time comparison (e.g. `timingSafeEqual`).
- CORS: restrict `Access-Control-Allow-Origin` to allowed origins (env); allow only needed headers (Authorization, x-tenant-id, x-idempotency-key, x-correlation-id, x-view-context, x-approval-token).
- Rate limiting: use Gateway KV (RATE_LIMITS) or equivalent for public and webhook endpoints; backpressure on pipeline/connector if needed.

### 3.3 Secrets and configuration

- **Where:** Cloudflare (Wrangler secrets, Pages env). Optional: Doppler for local dev only.
- **Rotation:** Document rotation for JWT issuer, webhook secrets, and Supabase service role; no long-lived keys in repo.

## 4. Observability

### 4.1 Correlation and tracing

- **Propagation:** Every request that can trigger downstream work should carry `x-correlation-id` (client or Gateway generates). Gateway and BFF/Intelligence/Pipeline should forward it and log it.
- **DB:** Use `v_correlation_trace` (Supabase) to trace a request across situations, actions, audit, and signals.
- **Logs:** Include `correlation_id` and `tenant_id` in structured logs; avoid logging full bodies or tokens.

### 4.2 Metrics and health

- **Health:** Each Worker exposes a health/readiness endpoint (e.g. `/health`); Gateway can proxy or aggregate for uptime checks.
- **Critical path:** Pipeline (Loader, Normalizer), Think, Govern, Act, Connector — ensure latency and error rate are observable (Cloudflare metrics, custom metrics to METRICS KV or external).

### 4.3 Alerts and runbooks

- Document alert conditions (e.g. 5xx rate, pipeline queue depth, Govern reject rate) and link to runbooks (see `docs/ERROR_HANDLING_BY_LAYER.md`, `docs/ERROR_NARRATIVE_*.md`).

## 5. Queues (Cloudflare Queues)

### 5.1 Naming and ownership

- **Queues in use:** PIPELINE_QUEUE (8-stage pipeline), SYNC_QUEUE (connector-sync jobs), SIGNAL_QUEUE (signals to Intelligence), DLQ_QUEUE / ops.dlq (dead letter), intelligence.events, intelligence.act. Each queue has a single consumer Worker; avoid multiple consumers on the same queue unless documented.
- **Message shape:** Every message must include `tenant_id` (and `correlation_id` when the flow started from an HTTP request or another queue). Use a consistent envelope: e.g. `{ tenant_id, correlation_id?, stage?, payload, metadata: { attempt, received_at } }` so retries and DLQ have context.

### 5.2 Producer and consumer rules

- **Producers:** Set `correlation_id` when forwarding from API or from another queue; pass through `tenant_id`. Prefer batching only when the consumer is designed for it (e.g. bulk normalize).
- **Consumers:** Process one message at a time per handler; ack only after successful processing. On transient failure call `message.retry({ delaySeconds })` with backoff (e.g. 30s × (attempt + 1)); after max attempts send to DLQ then ack (so the message is not redelivered). See §6.
- **Idempotency:** Where the same logical event can be delivered more than once (e.g. webhooks), use idempotency keys or dedupe (e.g. body hash, provider event id) before writing to Spine or enqueueing.

### 5.3 Backpressure and limits

- Do not enqueue unbounded work from a single request; cap batch size or use cursor-based pagination. Connector-sync: one job per tenant+provider; cron spreads load. Pipeline: one message per entity or small batch per design.

## 6. Dead Letter Queue (DLQ)

### 6.1 When to send to DLQ

- **After max retries:** Normalizer pipeline: after 3 attempts, send payload + error + metadata to DLQ_QUEUE and ack the original message. Connector-sync: on job failure update status and retry message (no DLQ in current code; optional to add for repeated failures).
- **Permanent failures:** Validation or business-rule failures that will not succeed on retry can be sent to DLQ immediately (with reason) so they are auditable and can be reprocessed manually or via tooling.

### 6.2 DLQ payload and storage

- **Payload:** Include original message body, `error` (message), `failed_at` (ISO), `correlation_id`, `tenant_id`, and any `attempt`/`stage` so operators can trace and reprocess.
- **Storage:** (1) **Cloudflare Queue** (DLQ_QUEUE / ops.dlq): consumed by a terminal handler that logs and optionally writes to persistent storage. (2) **Supabase:** `dead_letter_queue` (migration 027) for webhook/events_log; Normalizer DLQ module can write to Supabase or D1. Think/cognitive-brain DLQ consumer: writes failure metadata to D1 for monitoring; always acks (DLQ is terminal — no retries from DLQ).

### 6.3 DLQ consumer (terminal)

- **No retry from DLQ:** DLQ consumers must ack every message after logging/storing. Do not call `message.retry()` in the DLQ handler; otherwise messages loop. Use DLQ for audit, alerting, and manual or tool-driven reprocess.
- **Where implemented:** Normalizer sends to DLQ_QUEUE; Intelligence/Think consumes ops.dlq (log + store to D1). Supabase: `move_to_dead_letter_queue()` and `schedule_event_retry()` in 027_message_persistence_enhancements.sql.

## 7. Event Processing

### 7.1 Inbound events (webhooks, sync)

- **Verification first:** Webhooks: verify signature before parsing or enqueueing. Sync: validate tenant and provider before enqueueing.
- **Correlation:** Attach `correlation_id` (from header or generate) to every enqueued message so the full path is traceable (Gateway → webhook ingress → pipeline → normalizer → Spine / DLQ).
- **Deduplication:** Use idempotency key or dedupe hash (e.g. provider event id, body hash) to avoid double-processing; store in KV or Supabase with TTL.

### 7.2 Processing pipeline

- **Stages:** Pipeline (analyze → … → sectorize) and Normalizer are the same for all loads (creamy, needed, delta). Each stage receives one message; on success advance to next stage or write to Spine; on failure retry then DLQ.
- **Idempotent writes:** Spine writes should be idempotent by (tenant_id, entity_type, external_id) so retries do not create duplicates.

## 8. Logging

### 8.1 Structured logging

- **Fields:** Include `correlation_id`, `tenant_id`, `level` (info/warn/error), `message`, and optional `duration_ms`, `stage`, `error` (message only — no stack in production if it contains PII). Omit secrets, tokens, and full request/response bodies.
- **Where used:** Knowledge: `logWithContext(correlationId, level, message, meta)`. Think/engine: `logWithContext(correlationId, level, message, meta)`. Normalizer: `logPipelineStep(env, payload, status, durationMs, error?)` for pipeline steps. Gateway: avoid logging body; log route, status, and correlation when available.

### 8.2 Levels and retention

- **Info:** Request start/end, stage completion, sync job queued/completed. **Warn:** Retries, rate limits, validation skips. **Error:** Failures before DLQ, unhandled exceptions.
- **Retention:** Cloudflare Workers logs are subject to dashboard retention; for long-term audit use Supabase (e.g. governance_audit_log, events_log) or external logging. DLQ storage (D1/Supabase) serves as failure audit.

### 8.3 Security and PII

- Do not log `Authorization` headers, API keys, or webhook secrets. Redact or omit PII in error messages and logs. Use structured fields (e.g. `entity_type`, `entity_id`) instead of full payloads when possible.

## 9. Planned / Optional

| Item                       | Status | Notes                                                                            |
| -------------------------- | ------ | -------------------------------------------------------------------------------- |
| Structured error envelopes | ⏳     | Consistent format: correlation_id, error_code, message, details across services. |
| Signal dedup window        | ⏳     | Time-based deduplication for signals; configurable window.                       |

## 10. Event-Driven & Queue Checklist (complete)

The **full** event-driven/queue checklist (queues, DLQ, retries, event design, consumers, observability, performance, reliability, security, reprocessing, persistence, caching, idempotency, governance) is maintained in:

**`docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`**

It includes:

- **§1–8:** Queues & topics, DLQ & retries, event design & contracts, consumer logic, observability & logging, performance & scaling, reliability & operations, security & multi-tenant.
- **§9–15:** Reprocessing & retry strategy, logging/tracing/correlation, message persistence & durability, caching, idempotency/ordering/consistency, observability guardrails, governance/schema/security.
- Each item is **mapped to IntegrateWise** (Cloudflare Queues, PIPELINE_QUEUE, SYNC_QUEUE, DLQ, Normalizer, connector-sync, Spine) with status: ✅ Implemented / ⏳ Planned / 📋 Checklist.
- **IntegrateWise implementation map:** table of flows (pipeline, connector sync, signals, intelligence events/act, webhook events) with producer, consumer, DLQ, and idempotency/dedupe per flow; plus logging fields per Worker and replay/redrive procedures.

Use the checklist for new queue/event work and for audits; implement missing items (e.g. DLQ monitoring, controlled redrive, circuit-breaker) per priority.

## References

- **Hard rules:** `.cursor/rules/hard-rules-execution.mdc`
- **Architecture:** `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md` (§ Best Practices: In Place and Wired)
- **Event-driven/queue checklist (full):** `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`
- **Deployment:** `docs/DEPLOYMENT_BEST_PRACTICES.md`
- **Errors:** `docs/ERROR_HANDLING_BY_LAYER.md`, `docs/ERROR_NARRATIVE_*.md`
