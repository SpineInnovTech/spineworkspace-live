# Supabase + Cloudflare Binding & Feature Map

**Single reference:** Supabase = **primary database**; Cloudflare = **ops** (Workers, Queues, KV, R2, D1). All bindings and features (error tracking, queues, DLQ, file ingestion, storage, pgvector, AI sessions, long-running workflows) are wired so that **linking happens via config** — Secrets Store, wrangler.toml, and env — with no duplicate sources of truth.

---

## 1. Split of Responsibility

| Responsibility               | Supabase                                                                                                                                         | Cloudflare                                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Primary DB**               | Auth, profiles, spine schema/observations, actions, audit_log, decision_memory, extraction_feedback, connector tokens, **pgvector** (embeddings) | —                                                                                                                                                            |
| **Ops / Edge**               | —                                                                                                                                                | D1 (analytics: conversion_events, funnel_sessions), KV (rate limits, session state, idempotency), R2 (raw files), **Queues** (pipelines, sync, signals, DLQ) |
| **Secrets**                  | Project URL + keys used by Workers                                                                                                               | **Secrets Store** (single source); Workers bind via wrangler.toml; Pages use same values in Dashboard                                                        |
| **Long-running / workflows** | pg_cron, Edge Functions (optional)                                                                                                               | **Workers + Queues**; Workflows (when used); cron triggers in wrangler                                                                                       |

**Linking:** Workers get `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SERVICE_KEY`) from the **Cloudflare Secrets Store**; they call Supabase REST/PostgREST or the Supabase client. No separate “connection config” — bindings in wrangler + deploy apply immediately. See **docs/SECRETS_STORE_SETUP.md**.

---

## 2. Error Tracking, Observability, Logging

| Capability                                      | Where                                      | Doc / config                                                                                       |
| ----------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| **Cloudflare native** (logs, traces)            | Workers Observability                      | **docs/WORKERS_OBSERVABILITY_OTLP.md** — already enabled on gateway, workflow, connector, pipeline |
| **Sentry** (errors, alerts)                     | Optional; add DSN as secret, SDK in Worker | **docs/WORKERS_OBSERVABILITY_OTLP.md** — early startup recommendation                              |
| **OTLP export** (Honeycomb, Grafana, Axiom)     | Dashboard → Observability → Destinations   | Same doc; add destination then `destinations = ["name"]` in wrangler                               |
| **Structured logs** (correlation_id, tenant_id) | All queue/HTTP handlers                    | **docs/BEST_PRACTICES_IMPLEMENTATION.md** §8                                                       |

**Early startup:** Use Cloudflare Observability (free) + Sentry free tier; skip Honeycomb until you need advanced tracing. See **docs/WORKERS_OBSERVABILITY_OTLP.md**.

---

## 3. Queues, DLQ, Reprocessing, Async, Event Triggers

| Item                 | Implementation                                                                           | Doc                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Queues**           | PIPELINE_QUEUE, SYNC_QUEUE, knowledge-ingest, intelligence-act, connector-sync, etc.     | **docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md**                                      |
| **DLQ**              | DLQ_QUEUE (Normalizer); ops.dlq (Intelligence/Think); Supabase `dead_letter_queue` (027) | **docs/BEST_PRACTICES_IMPLEMENTATION.md** §6; EVENT_DRIVEN_QUEUE_CHECKLIST §2 |
| **Reprocessing**     | Bounded retries + backoff → DLQ; redrive from DLQ/store via tool or manual               | EVENT_DRIVEN_QUEUE_CHECKLIST §9                                               |
| **Async processing** | All pipeline and connector-sync work is async (queue-driven); no long HTTP               | Same                                                                          |
| **Event triggers**   | Webhooks (Gateway → webhook-ingress → queue); Cron (connector-sync, BFF)                 | wrangler `[triggers] crons`; **docs/WEBHOOKS_AND_SLACK_APP.md**               |
| **Routing**          | Gateway path → Worker (API_ROUTES.md); queue message `stage` → next stage                | **docs/API_ROUTES.md**; EVENT_DRIVEN_QUEUE_CHECKLIST                          |
| **Polling**          | Connector-sync: cron every 6h (or 5m in config); no client polling for pipeline          | wrangler.toml `crons`                                                         |

**Bindings:** Each Worker’s **wrangler.toml** declares `[[queues.consumers]]` and `[[queues.producers]]`; deploy applies them. See **docs/BEST_PRACTICES_IMPLEMENTATION.md** §5.

---

## 4. Bindings Summary (Cloudflare)

Bindings are defined in **wrangler.toml** and applied **on deploy**. No manual Dashboard binding needed for Workers deployed from this repo (except for Workers not in this repo).

| Type                             | Used by (examples)                                                                                                                             | Purpose                                                                                                |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Secrets Store**                | All services in repo                                                                                                                           | SUPABASE\_\*, OPENROUTER_API_KEY, GITHUB_WEBHOOK_SECRET, DATABASE_URL; **docs/SECRETS_STORE_SETUP.md** |
| **Queues** (producers/consumers) | connector, pipeline, normalizer, loader, workflow, intelligence, think, govern, act, connector-sync, webhook-ingress, mcp-connector, knowledge | Pipeline, sync, signals, DLQ, act                                                                      |
| **KV**                           | gateway, normalizer, connector, loader, webhook-ingress, mcp-connector, pipeline, spine-v2, workflow, billing, tenants, connector-sync, l2     | Rate limits, sessions, idempotency, dedupe, cursor/state                                               |
| **D1**                           | connector, pipeline, loader, workflow, intelligence, spine-v2, normalizer                                                                      | Analytics, cache, cursors, edge DB                                                                     |
| **R2**                           | connector, store, knowledge                                                                                                                    | File storage (per-bucket; use path prefix per tenant for per-user)                                     |
| **Services**                     | gateway → connector, pipeline, intelligence, knowledge, BFF, L2, webhook-ingress                                                               | Service-to-service calls                                                                               |

**Linking Supabase:** Workers use **Secrets Store** bindings `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SERVICE_KEY`); they call Supabase from code. No Cloudflare “Supabase binding” — just env from the store.

---

## 5. File Ingestion, PDF/Docs Processing, Per-User Storage

| Capability                | Where                                                                            | Notes                                                                                         |
| ------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **File ingestion**        | Loader / connector; webhook or API upload → R2 + queue to pipeline               | R2 bucket (e.g. integratewise-files-prod); path by tenant/user for isolation                  |
| **PDF / docs processing** | Pipeline 8-stage (analyzer → sectorizer); optional Python/Normalizer for extract | **docs/architecture/DATA_FLOW_LOADER_NORMALIZER_SPINE_AND_CONTEXT.md**; Flow B (unstructured) |
| **Storage per user**      | R2 (or Supabase Storage if you prefer)                                           | R2: use key prefix `tenant_id/user_id/...`; Supabase Storage: bucket policies + RLS by user   |
| **Bindings**              | Connector (R2 FILES), Store, Knowledge (R2)                                      | wrangler.toml; per-user is naming convention + auth in Worker                                 |

Supabase can also provide **Storage** (buckets + RLS) for user files; then Workers call Supabase Storage API. Current repo uses R2 for ops/file ingest; per-user semantics are path prefix + tenant checks in code.

---

## 6. pgvector, AI Sessions Summary, Knowledge

| Capability             | Where                                                                                        | Notes                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **pgvector**           | **Supabase** (primary DB)                                                                    | Embeddings, vector search; migrations in **sql-migrations/**; Knowledge/Think read from Supabase                            |
| **AI session summary** | Write to **Supabase** (e.g. `decision_memory`, or dedicated `ai_sessions` / summaries table) | Implement in BFF/Intelligence/Knowledge Worker: after session, call Supabase to insert summary; use same Secrets Store keys |
| **Knowledge**          | Knowledge Worker: queues, R2, Supabase                                                       | Consumes from queue; reads/writes Supabase + optional R2; **docs/architecture/INTELLIGENCE_LAYER_SERVICES.md**              |

Linking: Workers already have `SUPABASE_URL` and service key from Secrets Store; add tables/migrations in Supabase as needed (e.g. `ai_session_summaries`); Worker code uses `@supabase/supabase-js` or fetch to PostgREST.

---

## 7. Long-Running Workflows

| Need                                 | Solution                                                                                                                                 | Where                                                                                                          |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Workflow configs that run longer** | Cloudflare **Queues** + multiple consumer invocations (each message is one step); or **Workflows** (Durable Workflows) if you adopt them | Pipeline is already multi-stage via one queue + `stage` field; long “saga” = many messages with correlation_id |
| **Cron-driven**                      | wrangler.toml `[triggers] crons`                                                                                                         | connector-sync, BFF (daily aggregation), etc.                                                                  |
| **Supabase**                         | pg_cron, Edge Functions (optional)                                                                                                       | For DB-centric scheduling; Cloudflare handles pipeline/sync                                                    |

Bindings for long-running: same **Queues** and **Secrets Store**; no extra “workflow” binding until you add Cloudflare Workflows explicitly.

---

## 8. Checklist: Make Bindings and Linking “Right Away”

- [ ] **Secrets Store** has all required secrets; **store_id** set in every `services/*/wrangler.toml` (or via **scripts/set-secrets-store-id.sh**). See **docs/SECRETS_STORE_SETUP.md**.
- [ ] **Deploy** Workers so queue/KV/D1/R2/service bindings and Secrets Store bindings take effect (no manual Dashboard step for repo Workers).
- [ ] **Supabase** is reachable from Workers (SUPABASE_URL + key); RLS and tenant_id enforced on all tables Workers write to.
- [ ] **DLQ** and retries configured per **docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md** and **BEST_PRACTICES_IMPLEMENTATION.md** §6.
- [ ] **Error tracking**: Cloudflare Observability enabled; optional Sentry (DSN in Secrets Store or Dashboard).
- [ ] **File/docs**: R2 buckets and path conventions (e.g. `tenant_id/...`) documented; pipeline consumes from queue after ingest.
- [ ] **pgvector / AI summaries**: Tables in Supabase; Workers use existing Supabase bindings to read/write.

---

## 9. References

| Doc                                  | Purpose                                                         |
| ------------------------------------ | --------------------------------------------------------------- |
| **SECRETS_STORE_SETUP.md**           | Single store; bindings in wrangler; replace store_id and deploy |
| **EVENT_DRIVEN_QUEUE_CHECKLIST.md**  | Queues, DLQ, retries, reprocessing, event design, observability |
| **BEST_PRACTICES_IMPLEMENTATION.md** | Guardrails, queues, DLQ, logging, security                      |
| **WORKERS_OBSERVABILITY_OTLP.md**    | Traces, logs, OTLP export, Sentry, early startup                |
| **API_ROUTES.md**                    | Gateway → Worker routing                                        |
