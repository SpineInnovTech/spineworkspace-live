# Event-Driven & Queue-Based Architecture — Complete Checklist

> IntegrateWise OS: opinionated checklist for queues, DLQ, events, reprocessing, logging, persistence, and observability.  
> Tailored for **Spine + connectors + workspace** on Cloudflare Queues, Supabase, and Workers.  
> See `docs/BEST_PRACTICES_IMPLEMENTATION.md` for guardrails and security.

---

## 1. Queues & Topics

| Practice                                                                                                 | IntegrateWise mapping                                                                                                                                                                                                             | Status |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Use **queues for work distribution**, topics/streams for fan-out (1→many).                               | Cloudflare Queues only (no pub/sub topics); PIPELINE_QUEUE = work distribution per stage; SYNC_QUEUE = connector jobs; SIGNAL_QUEUE = signals to Intelligence. Fan-out is via multiple consumers or explicit routing in pipeline. | ✅     |
| Prefer **at-least-once** delivery; design **idempotent consumers**.                                      | At-least-once; Normalizer and connector-sync ack after success; idempotency keys in Normalizer, dedupe in webhook ingress (KV).                                                                                                   | ✅     |
| Tune **visibility/consumer timeouts** to real processing SLAs to avoid premature retries.                | Cloudflare Queues: configure retry/delay in consumer (`message.retry({ delaySeconds })`). Normalizer uses 30s × (attempt + 1). Tune per queue if SLAs differ.                                                                     | ✅     |
| Use **FIFO / partition keys** only where ordering is required; otherwise standard queues for throughput. | Standard queues everywhere; no FIFO. Pipeline stages are ordered per message (stage field); ordering across messages not required.                                                                                                | ✅     |

---

## 2. DLQ & Retries

| Practice                                                                                                  | IntegrateWise mapping                                                                                                                                                     | Status  |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| **Always configure a DLQ** per critical queue to capture poison messages after bounded retries.           | DLQ_QUEUE (Normalizer); ops.dlq (Intelligence/Think). Connector-sync: status update + message.retry(); optional DLQ for repeated failures.                                | ✅ / ⏳ |
| **Bounded retries with exponential backoff (and jitter)** before DLQ to avoid hot-looping.                | Normalizer: 3 attempts, delay 30s × (attempt + 1). Add jitter in new code. Supabase 027: 30s, 5m, 30m.                                                                    | ✅      |
| Send only **non-transient, non-retryable** failures to DLQ (bad schema, validation), not temporary infra. | Normalizer: any failure after 3 attempts → DLQ. Prefer: transient → retry; validation/schema → DLQ sooner (optional future refinement).                                   | 📋      |
| **Controlled redrive** from DLQ to main/retry with rate limiting and observability.                       | DLQ is terminal (log + store). Redrive = manual or tool: read from D1/Supabase dead_letter_queue, re-enqueue to PIPELINE_QUEUE with same correlation. Rate limit in tool. | ⏳      |
| **Monitor DLQ depth** aggressively; spike → systemic bug; consider pausing processing.                    | Alert on DLQ depth (Cloudflare metrics + D1/Supabase dead_letter_queue count). Runbook: pause cron/sync, fix, then redrive.                                               | ⏳      |

---

## 3. Event Design & Contracts

| Practice                                                                                | IntegrateWise mapping                                                                                                                               | Status |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Treat events as **immutable facts**; never mutate in place once published.              | Pipeline messages are immutable; each stage produces a new envelope (e.g. result object) for next stage or Spine.                                   | ✅     |
| **Versioned schemas** (v1, v2) and **additive changes** for backward compatibility.     | API under `/api/v1/`; event envelope has stage/payload; additive fields only. Explicit schema version on payloads when replay matters.              | 📋     |
| **Minimal but self-sufficient** payloads: identifiers + business context for consumers. | Message: tenant_id, correlation_id?, stage, payload, metadata (attempt, received_at). Payload has entity_type, source, enough for Normalizer/Spine. | ✅     |
| **Correlation and causation IDs** in headers/metadata for request → event → downstream. | correlation_id on all queue messages; persisted in situations, actions, audit, signals; v_correlation_trace for trace.                              | ✅     |

---

## 4. Consumer Logic & Processing

| Practice                                                                                    | IntegrateWise mapping                                                                                                                       | Status |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **Idempotent handlers**: safe re-processing (idempotency keys, "already processed" tables). | Normalizer: idempotency_keys table; webhook: KV dedupe by body hash. Spine writes keyed by (tenant_id, entity_type, external_id).           | ✅     |
| **Fail fast** on validation/schema errors → DLQ instead of retrying forever.                | After max retries → DLQ. Optional: detect validation/schema and send to DLQ on first failure (reduce retries).                              | 📋     |
| **Split heavy processing** into smaller steps; separate queues per scaling need.            | 8-stage pipeline: one queue, stage field; each stage can be scaled via same consumer. SYNC_QUEUE separate from PIPELINE_QUEUE.              | ✅     |
| **Batch consumption** where supported; per-item failure handling / partial batch reporting. | Cloudflare Queues: single-message delivery. Connector-sync sends entities one-by-one to PIPELINE_QUEUE. No partial batch in current design. | ✅     |

---

## 5. Observability & Logging

| Practice                                                                                                        | IntegrateWise mapping                                                                                                                                             | Status  |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| **Structured logs** (JSON): event ID, correlation ID, tenant, queue name, retry count, DLQ flag.                | logWithContext(correlationId, level, message, meta); logPipelineStep(env, payload, status, durationMs, error). Include tenant_id, correlation_id, stage, attempt. | ✅      |
| **Event-level metrics**: enqueue rate, processing latency, success/failure counts, retries, DLQ rate per queue. | Cloudflare metrics; METRICS KV optional. Supabase: events_log, event_processing_metrics (027). Add dashboards per queue.                                          | ⏳      |
| **Alarms on SLOs**: high DLQ depth, high retry rate, rising latency, consumer lag/backlog.                      | Document in runbooks; configure in Cloudflare / external (e.g. Datadog). See DEPLOYMENT_BEST_PRACTICES.md, ERROR_HANDLING_BY_LAYER.md.                            | ⏳      |
| **Traceability**: distributed tracing for "received → processed → published".                                   | correlation_id end-to-end; v_correlation_trace in DB. Optional: OpenTelemetry/W3C trace context in headers.                                                       | ✅ / ⏳ |

---

## 6. Performance & Scaling

| Practice                                                                                           | IntegrateWise mapping                                                                                                            | Status |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **Scale consumers** horizontally by queue depth and processing time; keep stateless.               | Workers scale automatically; no in-memory state. Connector-sync and Normalizer are stateless per message.                        | ✅     |
| **Long polling or streaming** instead of tight polling to reduce cost and empty responses.         | Cloudflare Queues: push to Worker (no polling). Connector-sync cron: scheduled trigger, not polling.                             | ✅     |
| **Right-size batch sizes and concurrency** so downstream (DB, APIs) are not overloaded.            | One message per entity or small batch; connector-sync one job per tenant+provider. Tune retry delay and concurrency in wrangler. | 📋     |
| **Eventual consistency** for read-models; rebuild workflows that can skip/reprocess events safely. | Spine is source of truth; Entity 360 and projections are eventually consistent. Replay = re-sync or redrive from DLQ/store.      | ✅     |

---

## 7. Reliability, Safety & Operations

| Practice                                                                                   | IntegrateWise mapping                                                                                                    | Status |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ------ |
| **Infrastructure-as-code** for queues, DLQs, alarms, retry config.                         | wrangler.toml per Worker with queue bindings; Cloudflare Dashboard for alarms. Document in DEPLOYMENT_BEST_PRACTICES.md. | 📋     |
| **Guard against runaway failures**: if high % to DLQ, slow or halt processing until fixed. | Circuit-breaker style: alert on DLQ spike; runbook to pause cron or disable sync for tenant/provider.                    | ⏳     |
| **Retention** on main and DLQ long enough to investigate and replay, not infinite.         | Cloudflare Queues: retention in config. Supabase dead_letter_queue: retain per policy; archive or purge old rows.        | 📋     |
| **Regularly test** failure paths: schema mismatch, downstream outage, DLQ redrive, replay. | Chaos/failure tests documented; run manually or in CI. See ERROR*NARRATIVE*\*.md.                                        | ⏳     |

---

## 8. Security & Multi-Tenant

| Practice                                                                             | IntegrateWise mapping                                                                                                             | Status |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **Least-privilege** access to queues (publish vs consume vs admin).                  | Workers have bindings to specific queues; no cross-tenant queue access. Gateway + JWT + x-tenant-id for API.                      | ✅     |
| **Encrypt** at rest and in transit; avoid sensitive PII in payloads when not needed. | Cloudflare and Supabase encrypt in transit and at rest. Payloads: prefer entity_id/type over full PII in logs and queue metadata. | ✅     |
| **Tenant in message metadata**; enforce tenant-aware authorization in consumers.     | Every message has tenant_id; Normalizer and Spine enforce tenant scoping (tenant_spine_config, RLS).                              | ✅     |

---

## 9. Reprocessing & Retry Strategy

| Practice                                                                                                   | IntegrateWise mapping                                                                                                                               | Status  |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| **Explicit reprocessing**: bounded retries + backoff → DLQ; separate **controlled replay** from DLQ/store. | Retry in Normalizer/connector-sync; DLQ terminal. Replay = read dead_letter_queue (Supabase) or D1, re-send to PIPELINE_QUEUE with rate limit.      | ✅ / ⏳ |
| **Retry metadata** on each message: attempt count, last error, last attempt timestamp.                     | metadata.attempt in pipeline; payload.metadata in DLQ. Supabase events_log: retry_count, last_retry_error, next_retry_at.                           | ✅      |
| **Checkpoints/offsets** for stream replays from a known point.                                             | Connector-sync: cursor and lastSyncCompleted in KV. Pipeline is per-message; no offset store. For event-sourced replay, use stored event log (027). | ✅ / 📋 |
| **Idempotent handlers + dedupe store** keyed by event ID for safe replays and duplicates.                  | idempotency_keys (Normalizer); webhook KV dedupe; Spine upsert by (tenant_id, entity_type, external_id).                                            | ✅      |

---

## 10. Logging, Tracing, Correlation IDs

| Practice                                                                                                        | IntegrateWise mapping                                                                              | Status  |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------- |
| **Structured logging (JSON)**; correlation ID on every inbound request and event, propagated.                   | logWithContext; x-correlation-id forwarded by Gateway; correlation_id on queue messages and in DB. | ✅      |
| Log at least: **correlation ID, message ID, tenant, queue/topic, retry count, DLQ flag, latency, error codes**. | Implement in all queue handlers and HTTP handlers; see BEST_PRACTICES_IMPLEMENTATION.md §8.        | ✅ / 📋 |
| **Centralize logs** and search by correlation ID for end-to-end path.                                           | Cloudflare Workers logs; Supabase for audit. Correlation search via v_correlation_trace and logs.  | 📋      |
| **Combine logs with metrics and traces** for latency, backlog, hot spots.                                       | correlation_id + logPipelineStep + METRICS KV / Cloudflare metrics. Optional: distributed tracing. | ⏳      |

---

## 11. Message Persistence & Durability

| Practice                                                                                           | IntegrateWise mapping                                                                                            | Status |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------ |
| **Durable queues** by default so messages survive process/node failures.                           | Cloudflare Queues are durable. Supabase events_log and dead_letter_queue persist events.                         | ✅     |
| **Retention** long enough for replays, audits, slow consumers.                                     | Configure per queue in Cloudflare; Supabase retention for events_log and dead_letter_queue.                      | 📋     |
| **Event store** for critical domains to rebuild state via replay.                                  | events_log (027); dead_letter_queue. Pipeline state is in message + Spine; no separate event store for pipeline. | ✅     |
| **Persist queue state** (or use managed persistent queues) so crash doesn’t lose in-flight events. | Managed Cloudflare Queues; no in-memory only state. Idempotency and dedupe allow safe replay.                    | ✅     |

---

## 12. Caching Around Event Processing

| Practice                                                                                          | IntegrateWise mapping                                                                                    | Status |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------ |
| Use caching for **read paths** and derived views, not as source of truth for events.              | KV for rate limits, session, idempotency; SIGNAL_CACHE optional. Spine and Supabase are source of truth. | ✅     |
| **Read-through / write-through / write-behind** per use case.                                     | Read-through for hot config; write-through for critical writes. No write-behind for Spine writes.        | 📋     |
| **Event-sourced cache**: projections subscribe to events and update cache; DB/event log is truth. | Entity 360 and BFF views are projections from Spine; cache only where documented (e.g. tenant config).   | ✅     |
| **Monitor** cache hit/miss, size, staleness; **invalidation and TTL** policies.                   | KV TTL on idempotency and dedupe; document invalidation for any new caches.                              | 📋     |

---

## 13. Idempotency, Ordering, Consistency

| Practice                                                                                        | IntegrateWise mapping                                                                  | Status |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------ |
| **Idempotent side-effects**: upserts keyed by idempotency key or event ID.                      | Normalizer idempotency_keys; Spine upsert by (tenant_id, entity_type, external_id).    | ✅     |
| **Strict ordering** only where required; otherwise relax and use versioning or last-write-wins. | No FIFO; pipeline stage order per message. Spine last-write-wins per entity.           | ✅     |
| **Eventual consistency** for projections; document lags and rebuild/replay procedures.          | Entity 360, dashboard, signals are eventually consistent. Rebuild = re-sync or replay. | ✅     |

---

## 14. Observability & Operational Guardrails

| Practice                                                                                             | IntegrateWise mapping                                                                      | Status |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------ |
| **Track and alert**: backlog/lag, latency, success/failure rates, retry volume, DLQ depth per queue. | Implement in Cloudflare or external; document in runbooks. event_processing_metrics (027). | ⏳     |
| **Circuit-breaker**: if DLQ or error rate crosses threshold, slow or pause consumers.                | Runbook: pause cron, disable sync; optional automatic throttle in future.                  | ⏳     |
| **Chaos-test**: break downstream, schema mismatch, verify retries, DLQ, replay.                      | Manual and CI; see ERROR*NARRATIVE*\*.md and DEPLOYMENT_BEST_PRACTICES.md.                 | ⏳     |

---

## 15. Governance, Schema & Security

| Practice                                                                                  | IntegrateWise mapping                                                                                                          | Status |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------ |
| **Version event schemas**; backward-compatible (additive) changes, especially for replay. | API /api/v1/; additive fields only. Document breaking changes and replay impact.                                               | 📋     |
| **Ownership** per event type: who controls schema, publishing rules, retention, SLAs.     | Pipeline: Normalizer/Spine team; Sync: connector-sync; Signals: Intelligence. Document in SPINE_AS_FOUNDATION_ARCHITECTURE.md. | 📋     |
| **Least-privilege**, encrypt in transit/at rest, avoid unnecessary PII in payloads.       | See BEST_PRACTICES_IMPLEMENTATION.md §3; Gateway JWT, tenant isolation, no PII in logs.                                        | ✅     |

---

## IntegrateWise Implementation Map (concrete)

| Flow                           | Queue(s)                              | Producer                   | Consumer                                                        | DLQ                                  | Idempotency / Dedupe                                                                              |
| ------------------------------ | ------------------------------------- | -------------------------- | --------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| **Pipeline (webhook → Spine)** | PIPELINE_QUEUE                        | Webhook ingress, Loader    | Normalizer (8 stages)                                           | DLQ_QUEUE → Think/ops.dlq (log + D1) | Webhook: KV body hash; Normalizer: idempotency_keys; Spine: (tenant_id, entity_type, external_id) |
| **Connector sync**             | SYNC_QUEUE, PIPELINE_QUEUE            | connector-sync (POST/cron) | connector-sync (queue handler), then CONNECTOR → PIPELINE_QUEUE | Optional DLQ for sync job failures   | Job per tenant+provider; entities to pipeline one-by-one                                          |
| **Signals**                    | SIGNAL_QUEUE                          | Normalizer                 | Intelligence                                                    | —                                    | Signal id / correlation                                                                           |
| **Intelligence events/act**    | intelligence.events, intelligence.act | BFF / Think                | Intelligence Worker                                             | ops.dlq                              | Correlation + action id                                                                           |
| **Webhook events (Supabase)**  | events_log table                      | Ingest service             | Retry job / move_to_dead_letter_queue                           | dead_letter_queue (027)              | dedupe_hash, schedule_event_retry                                                                 |

**Logging per Worker:** Include in every queue handler and HTTP handler: `correlation_id`, `tenant_id`, `queue_name` (or route), `retry_count` (metadata.attempt), `duration_ms`, `error` (on failure), and `dlq_sent: true` when sending to DLQ.

**Replay/redrive:** (1) From Supabase `dead_letter_queue`: read rows, re-enqueue payload to PIPELINE_QUEUE (or correct queue) with same correlation_id; rate limit. (2) From D1 (Think DLQ): same idea; tool or admin endpoint. (3) Connector re-sync: POST /api/sync/:tenantId with same provider/entities; idempotent Spine writes.

---

## References

- **Guardrails and security:** `docs/BEST_PRACTICES_IMPLEMENTATION.md`
- **Architecture and wiring:** `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`
- **Deployment and alerts:** `docs/DEPLOYMENT_BEST_PRACTICES.md`
- **Errors and runbooks:** `docs/ERROR_HANDLING_BY_LAYER.md`, `docs/ERROR_NARRATIVE_*.md`, `docs/runbooks/sync-failure-and-dlq-redrive.md`
- **SQL (events, DLQ, retry):** `sql-migrations/027_message_persistence_enhancements.sql`
