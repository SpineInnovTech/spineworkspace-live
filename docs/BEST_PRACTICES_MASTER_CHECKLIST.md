# Best Practices Master Checklist

> **Single source of truth** for all platform practices: polling, queues, cache, object store, persistence, logging, observability, reprocessing, DLQ, webhook security, flow control, billing, release control, and more.  
> Implement these in **integratewise-live**; align **integratewise-brainstroming** and **integratewise-ai-workspace-temp** with this checklist.

---

## 1. Queues

| Practice                                                                                     | Status | Where                                                                                 |
| -------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| Work distribution via queues (PIPELINE_QUEUE, SYNC_QUEUE, SIGNAL_QUEUE)                      | ✅     | `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` §1; `docs/BEST_PRACTICES_IMPLEMENTATION.md` §5 |
| At-least-once delivery; idempotent consumers                                                 | ✅     | Normalizer idempotency; Spine upsert by (tenant_id, entity_type, external_id)         |
| Visibility/consumer timeouts tuned to SLAs                                                   | ✅     | `message.retry({ delaySeconds })`; 30s × (attempt + 1)                                |
| Single consumer per queue unless documented                                                  | ✅     | PIPELINE_QUEUE → Normalizer; SYNC_QUEUE → connector-sync                              |
| Message envelope: tenant_id, correlation_id, stage, payload, metadata (attempt, received_at) | ✅     | §5.1 BEST_PRACTICES_IMPLEMENTATION                                                    |

---

## 2. Dead Letter Queue (DLQ)

| Practice                                                                               | Status | Where                                                       |
| -------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------- |
| DLQ per critical queue (DLQ_QUEUE, ops.dlq)                                            | ✅     | Normalizer → DLQ_QUEUE; Intelligence → ops.dlq              |
| Bounded retries + backoff before DLQ                                                   | ✅     | 3 attempts; 30s × (attempt + 1); Supabase 027: 30s, 5m, 30m |
| DLQ payload: original body, error, failed_at, correlation_id, tenant_id, attempt/stage | ✅     | §6.2 BEST_PRACTICES_IMPLEMENTATION                          |
| DLQ consumer: ack after log/store; no retry from DLQ                                   | ✅     | Think consumes ops.dlq (log + D1); §6.3                     |
| Supabase: dead_letter_queue table, move_to_dead_letter_queue(), schedule_event_retry() | ✅     | sql-migrations/027_message_persistence_enhancements.sql     |
| Monitor DLQ depth; controlled redrive (manual/tool)                                    | ⏳     | Runbooks; redrive from dead_letter_queue to PIPELINE_QUEUE  |

---

## 3. Polling

| Practice                                                       | Status | Where                                                                                |
| -------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------ |
| Connector polling via cron (no tight polling)                  | ✅     | services/loader: cron trigger for polling connectors                                 |
| Cursor-based sync (cursor, next_cursor) for incremental sync   | ✅     | Loader sync body: cursor, limit; adapter.sync({ cursor, limit }) returns next_cursor |
| One job per tenant+provider; spread load via cron              | ✅     | EVENT_DRIVEN_QUEUE_CHECKLIST §6                                                      |
| Prefer push (webhooks) over polling where provider supports it | ✅     | Webhook ingress → pipeline; polling for connectors without webhooks                  |

---

## 4. Cache Control

| Practice                                                          | Status | Where                                                       |
| ----------------------------------------------------------------- | ------ | ----------------------------------------------------------- |
| KV for rate limits, session, idempotency; not source of truth     | ✅     | BEST_PRACTICES_IMPLEMENTATION §5; HARDENING_AND_WIRING (KV) |
| Cache for read paths / derived views only; Spine/Supabase = truth | ✅     | EVENT_DRIVEN_QUEUE_CHECKLIST §12                            |
| TTL on idempotency and dedupe keys                                | ✅     | idempotency_keys TTL 7d                                     |
| Invalidation and TTL policies documented                          | 📋     | Document for any new caches (e.g. tenant config)            |
| Optional: SIGNAL_CACHE, read-through for hot config               | 📋     | EVENT_DRIVEN_QUEUE_CHECKLIST §12                            |

---

## 5. Object Store (R2 / Blobs)

| Practice                                                   | Status | Where                                                     |
| ---------------------------------------------------------- | ------ | --------------------------------------------------------- |
| R2 for raw blobs / file storage; metadata in Supabase      | ✅     | HARDENING_AND_WIRING: "R2 (blobs)"; store service pattern |
| No business-critical truth in R2 only; DB holds references | ✅     | File metadata in Supabase; R2 for content                 |
| Presigned URLs or gateway proxy for secure access          | 📋     | Document in store/knowledge service                       |

---

## 6. External Data Persistence

| Practice                                                                      | Status | Where                                                                   |
| ----------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------- |
| Supabase = source of truth (Spine, tenant_spine_config, audit, actions)       | ✅     | Architecture; MIGRATION_v3.6_D1_TO_SUPABASE (brainstorming)             |
| D1 = edge cache only (idempotency, cursors, cached projections) where used    | ✅     | docs; billing/store migrated to Supabase in brainstorming               |
| Events/audit in Supabase: events_log, dead_letter_queue, governance_audit_log | ✅     | 027_message_persistence_enhancements; 034_create_admin_dashboard_tables |
| Connector sync cursors in KV or DB                                            | ✅     | sync_cursor in schema; connector-sync cursor per tenant+provider        |

---

## 7. Logging

| Practice                                                                                       | Status | Where                                                             |
| ---------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------- |
| Structured logs: correlation_id, tenant_id, level, message, duration_ms, stage, error (no PII) | ✅     | BEST_PRACTICES_IMPLEMENTATION §8; logWithContext, logPipelineStep |
| No secrets or full bodies in logs                                                              | ✅     | §8.3 Security and PII                                             |
| Queue handlers: correlation_id, tenant_id, queue_name, retry_count, duration_ms, dlq_sent      | ✅     | EVENT_DRIVEN_QUEUE_CHECKLIST Implementation Map                   |
| Centralize / search by correlation_id (v_correlation_trace)                                    | ✅     | Supabase v_correlation_trace; §8                                  |

---

## 8. Observability

| Practice                                                           | Status | Where                                                          |
| ------------------------------------------------------------------ | ------ | -------------------------------------------------------------- |
| Correlation ID propagation (Gateway → downstream → DB)             | ✅     | §1 Guardrails; packages/lib/src/correlation.ts                 |
| Health endpoint per Worker (/health)                               | ✅     | Gateway proxies; DEPLOYMENT_BEST_PRACTICES                     |
| Metrics: latency, error rate, queue depth, DLQ depth               | ⏳     | Cloudflare metrics; event_processing_metrics (027); dashboards |
| Alerts on SLOs (5xx, DLQ spike, retry rate)                        | ⏳     | Runbooks; ERROR*HANDLING_BY_LAYER, ERROR_NARRATIVE*\*          |
| Traceability: v_correlation_trace for request → event → downstream | ✅     | §4.1 Observability                                             |

---

## 9. Reprocessing

| Practice                                                             | Status | Where                                                                   |
| -------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------- |
| Retry metadata: attempt, last error, last attempt                    | ✅     | metadata.attempt; Supabase retry_count, last_retry_error, next_retry_at |
| Controlled replay from DLQ/store (rate-limited, same correlation_id) | ⏳     | EVENT_DRIVEN_QUEUE_CHECKLIST Replay/redrive                             |
| Idempotent handlers + dedupe for safe replay                         | ✅     | idempotency_keys; Spine upsert; webhook KV dedupe                       |
| Checkpoints/cursors for connector sync                               | ✅     | cursor, next_cursor; sync_cursor in DB                                  |

---

## 10. Webhook Security

| Practice                                                   | Status | Where                                                                                          |
| ---------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| All webhooks via Gateway; no direct handler exposure       | ✅     | /webhooks → WEBHOOK_INGRESS; /webhooks/billing → INTERNAL_BILLING                              |
| Provider-specific signature verification before processing | ✅     | verifyStripeSignature, verifyHubSpotSignature, verifySlackSignature (loader); Gateway forwards |
| Constant-time comparison for signatures                    | ✅     | §3.2 Security cues (timingSafeEqual)                                                           |
| Secrets in Wrangler/Cloudflare only; never in code         | ✅     | STRIPE_WEBHOOK_SECRET, HUBSPOT_WEBHOOK_SECRET, etc.                                            |
| Replay window (e.g. 5 min) where applicable                | 📋     | Document per provider                                                                          |

---

## 11. Flow Control

| Practice                                                                     | Status | Where                                       |
| ---------------------------------------------------------------------------- | ------ | ------------------------------------------- |
| Backpressure: cap batch size; cursor-based pagination                        | ✅     | EVENT_DRIVEN_QUEUE_CHECKLIST §5.3           |
| One message per entity or small batch; no unbounded enqueue from one request | ✅     | Connector-sync: one job per tenant+provider |
| Rate limiting on public and webhook endpoints (KV RATE_LIMITS)               | ✅     | §3.2 BEST_PRACTICES_IMPLEMENTATION          |
| Circuit-breaker / pause on DLQ spike (runbook)                               | ⏳     | EVENT_DRIVEN_QUEUE_CHECKLIST §7, §14        |

---

## 12. Billing (Stripe / Razorpay)

| Practice                                                    | Status | Where                                                                                           |
| ----------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| Billing routes via Gateway; webhooks to INTERNAL_BILLING    | ✅     | routeBillingRequest; /api/v1/billing/\*                                                         |
| Stripe/Razorpay webhook signature verification              | ✅     | Billing service or Gateway; BEST_PRACTICES_IMPLEMENTATION §2.3                                  |
| Subscription and usage state in Supabase (or D1 edge cache) | ✅     | tenant_subscriptions, payment_transactions, product_skus (brainstorming IMPLEMENTATION_SUMMARY) |
| No secrets in code; checkout session server-side            | ✅     | Stripe/Razorpay keys in Wrangler/env                                                            |

---

## 13. Clerk (or Auth)

| Practice                                                                                   | Status | Where                                                  |
| ------------------------------------------------------------------------------------------ | ------ | ------------------------------------------------------ |
| Live uses **Supabase Auth** (PKCE, Google/GitHub SSO), not Clerk                           | ✅     | apps/web auth-provider; JWT from Supabase              |
| If Clerk is used in another repo: same rules — JWT validation at Gateway, tenant isolation | 📋     | Align with §3.1 BEST_PRACTICES_IMPLEMENTATION          |
| Auth secrets in Cloudflare/Doppler only                                                    | ✅     | VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY in Pages env |

---

## 14. Release Control Dashboard

| Practice                                             | Status | Where                                                                                                                              |
| ---------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Release batches/changes/approvals schema             | ✅     | sql-migrations/flow-a/034_create_admin_dashboard_tables.sql (release_batches, release_changes, release_approvals, release_impacts) |
| Release control UI (monitor services, env, rollback) | ✅     | apps/web/src.bak components (release-dashboard, admin-shell); SINGLE_REPO_CONSOLIDATION                                            |
| Documented for other repos                           | ✅     | docs/SINGLE_REPO_CONSOLIDATION.md; 035_release_control.sql in brainstorming                                                        |

---

## 15. Code Quality & Standards

| Practice                                         | Status | Where                                 |
| ------------------------------------------------ | ------ | ------------------------------------- |
| Pre-commit: lint + typecheck (lefthook)          | ✅     | lefthook.yml; npx lefthook install    |
| Prettier: format/format:check, preflight         | ✅     | .prettierrc; package.json scripts     |
| Error boundary at app root                       | ✅     | apps/web error-boundary.tsx; main.tsx |
| CI: typecheck → lint → test → build → E2E        | ✅     | .github/workflows/ci.yml              |
| Hard rules (execution, spine, event-queue, etc.) | ✅     | .cursor/rules/\*; AGENTS.md           |

---

## 16. Governance & Security

| Practice                                                         | Status | Where                          |
| ---------------------------------------------------------------- | ------ | ------------------------------ |
| JWT validation on all API routes (except health, CORS, webhooks) | ✅     | Gateway; §3.1                  |
| Tenant isolation (x-tenant-id; RLS; tenant_id in queries)        | ✅     | §3.1; Supabase RLS             |
| Govern = hard gate (x-approval-token for actions)                | ✅     | §3.1                           |
| Audit trail (governance_audit_log, correlation_id)               | ✅     | §1 Guardrails; Govern audit.ts |
| No raw SQL with user input; no secrets in logs                   | ✅     | §3.2                           |

---

## Summary Table (by category)

| Category             | Doc / location                                                                             | Status  |
| -------------------- | ------------------------------------------------------------------------------------------ | ------- |
| **Queues**           | EVENT_DRIVEN_QUEUE_CHECKLIST §1; BEST_PRACTICES_IMPLEMENTATION §5                          | ✅      |
| **DLQ**              | BEST_PRACTICES_IMPLEMENTATION §6; EVENT_DRIVEN_QUEUE_CHECKLIST §2; 027_message_persistence | ✅ / ⏳ |
| **Polling**          | Loader cron; cursor/next_cursor sync                                                       | ✅      |
| **Cache**            | KV; EVENT_DRIVEN_QUEUE_CHECKLIST §12                                                       | ✅ / 📋 |
| **Object store**     | R2 (HARDENING_AND_WIRING); store service                                                   | ✅      |
| **Persistence**      | Supabase SSOT; D1 edge cache; events_log; dead_letter_queue                                | ✅      |
| **Logging**          | BEST_PRACTICES_IMPLEMENTATION §8; logWithContext, logPipelineStep                          | ✅      |
| **Observability**    | §4; correlation_id; v_correlation_trace; health; metrics ⏳                                | ✅ / ⏳ |
| **Reprocessing**     | EVENT_DRIVEN_QUEUE_CHECKLIST §9; redrive from DLQ                                          | ✅ / ⏳ |
| **Webhook security** | §2.3, §3.2; signature verification; secrets in Cloudflare                                  | ✅      |
| **Flow control**     | §5.3; backpressure; rate limiting                                                          | ✅      |
| **Billing**          | Gateway billing routes; Stripe/Razorpay webhooks; Supabase tables                          | ✅      |
| **Auth**             | Supabase Auth (live); Clerk optional elsewhere                                             | ✅      |
| **Release control**  | 034 admin tables; release dashboard UI (bak); SINGLE_REPO_CONSOLIDATION                    | ✅      |
| **Code standards**   | lefthook, Prettier, error boundary, CI, .cursor/rules                                      | ✅      |

---

## References

- **Guardrails and integration:** `docs/BEST_PRACTICES_IMPLEMENTATION.md`
- **Queues, DLQ, replay, caching:** `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`
- **Deployment and health:** `docs/DEPLOYMENT_BEST_PRACTICES.md`
- **Errors and runbooks:** `docs/ERROR_HANDLING_BY_LAYER.md`, `docs/ERROR_NARRATIVE_*.md`
- **Single repo and release control:** `docs/SINGLE_REPO_CONSOLIDATION.md`
- **Event-queue rule:** `.cursor/rules/event-queue-dlq.mdc`

---

**Other repos (integratewise-brainstroming, integratewise-ai-workspace-temp):** Implement or align with every section above. Use `docs/BEST_PRACTICES_IMPLEMENTED.md` in each repo to track local status and point to this master checklist.
