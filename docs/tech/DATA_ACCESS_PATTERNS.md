# Data Access Patterns — When to Use What

> Definitive guide: Supabase direct vs Gateway API vs Cloudflare operational layer.
> This is an architecture decision. Follow it everywhere.

---


## Current Surface-Binding Doctrine

- Operational Workbench = the primary work surface; left sidebar nav; Twin sidebar pops out when needed.
- Twin Workbench = full AI ecosystem surface (skills, knowledge, agents, prompts, conversational library).
- Governance is embedded at every layer — not a separate workbench.
- OpenWebUI is not the customer-facing product shell.
- Twin / OpenWebUI runtime surfaces use the canonical Forest + Paper system language.
- Midnight Executive is investor-deck / fundraising language only.

Use older L1/L2 / workspace / knowledge-UI language in this file through that boundary if any historical phrasing remains.

---

## The Four Layers

```
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND (React App)                                           │
│                                                                 │
│  Reads: Supabase Direct (RLS)                                   │
│  Writes: Gateway API (validation + pipeline)                    │
│  Auth: Supabase Auth (PKCE, JWT)                                │
│  Realtime: Supabase Realtime (subscriptions)                    │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  GATEWAY (Cloudflare Worker)                                    │
│                                                                 │
│  Writes that need validation, pipeline, or multi-service        │
│  External API calls (OAuth, connector sync)                     │
│  Webhook ingestion                                              │
│  Rate limiting, CORS, auth verification for external callers    │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  CLOUDFLARE OPERATIONAL (D1, KV, Queues, R2, Durable Objects)   │
│                                                                 │
│  Pipeline message processing (Queues)                           │
│  Edge cache (KV) — rate limits, sessions, signal cache          │
│  Fingerprint dedup (D1) — idempotency keys                      │
│  File storage (R2) — documents, exports                         │
│  Real-time coordination (Durable Objects) — signals, presence   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  SUPABASE (PostgreSQL + RLS + Realtime + Auth)                  │
│                                                                 │
│  Single Source of Truth — ALL canonical data lives here          │
│  Spine tables (entities, signals, goals, relationships)         │
│  Department schemas (cs.*, sales.*, finance.*, etc.)            │
│  Knowledge (consolidated_memories, context_extractions)         │
│  Governance (audit_log, policies, approvals)                    │
│  Auth (users, sessions, roles)                                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Rule 1: READS — Frontend queries Supabase directly

**Never route reads through Gateway for workspace views.**

The Supabase client is already initialized in the frontend (`utils/supabase/client.ts`). RLS enforces tenant isolation at the database level. The JWT from Supabase Auth carries the tenant_id. Every query is automatically scoped.

| What the view needs  | Query                                                                       | Goes through                      |
| -------------------- | --------------------------------------------------------------------------- | --------------------------------- |
| Account list         | `supabase.from("entities").select("*").eq("entity_type", "account")`        | Supabase direct                   |
| Tasks for user       | `supabase.from("entities").select("*").eq("entity_type", "task_item")`      | Supabase direct                   |
| Contacts             | `supabase.from("entities").select("*").eq("entity_type", "contact")`        | Supabase direct                   |
| Calendar events      | `supabase.from("entities").select("*").eq("entity_type", "calendar_event")` | Supabase direct                   |
| Signals/alerts       | `supabase.from("signals").select("*").eq("status", "active")`               | Supabase direct                   |
| Insights             | `supabase.from("entities").select("*").eq("entity_type", "insight")`        | Supabase direct                   |
| Metrics/KPIs         | `supabase.from("entities").select("*").eq("entity_type", "metric")`         | Supabase direct                   |
| Goals                | `supabase.from("goals").select("*")`                                        | Supabase direct                   |
| Memories             | `supabase.from("consolidated_memories").select("*")`                        | Supabase direct                   |
| Documents            | `supabase.from("context_extractions").select("*")`                          | Supabase direct                   |
| Audit trail          | `supabase.from("governance_audit_log").select("*")`                         | Supabase direct                   |
| Dashboard projection | `supabase.rpc("get_department_projection", { dept: "finance" })`            | Supabase direct (stored function) |

**Why:** Zero latency overhead. No Worker cold starts. No Gateway routing. RLS handles security. Supabase JS client handles connection pooling and caching. One round-trip to the database, not three hops through Workers.

**Realtime updates:** Use Supabase Realtime subscriptions for live data:

```typescript
supabase
  .channel("signals")
  .on("postgres_changes", { event: "INSERT", schema: "spine", table: "signals" }, handleNewSignal)
  .subscribe();
```

This replaces the need for WebSocket through Workflow Worker for most UI updates.

---

## Rule 2: WRITES — Frontend calls Gateway API

**All writes go through Gateway. Never write to Supabase directly from frontend.**

Writes need validation, pipeline processing, audit logging, and downstream effects. The Gateway orchestrates this.

| What the user does    | API call                               | Why Gateway                                       |
| --------------------- | -------------------------------------- | ------------------------------------------------- |
| Create a task         | `POST /api/v1/workspace/entities`      | Needs validation + Spine write + audit            |
| Log a note            | `POST /api/v1/workspace/entities`      | Needs entity linking + audit                      |
| Approve a triage item | `POST /api/v1/triage/approve`          | Needs Govern check + memory write + audit         |
| Merge duplicates      | `POST /api/v1/identity/merge`          | Needs Govern approval + multi-table write + audit |
| Connect a tool        | `POST /api/v1/connectors/connect`      | Needs OAuth flow + connector service              |
| Execute an action     | `POST /api/v1/act/execute`             | Needs Govern gate + multi-service orchestration   |
| Update entity fields  | `PATCH /api/v1/workspace/entities/:id` | Needs validation + version tracking + audit       |
| Disconnect connector  | `DELETE /api/v1/connectors/:id`        | Needs Govern approval + cleanup                   |

**Why:** Writes have side effects. A task creation might trigger a Twin evaluation. An approval might write to multiple tables. A merge affects entity relationships. The Gateway ensures all side effects happen correctly, atomically, and with audit trail.

**Exception:** User profile updates and auth operations go through Supabase Auth directly (already implemented in auth-provider.tsx).

---

## Rule 3: CLOUDFLARE OPERATIONAL — Edge processing, not storage

Cloudflare D1, KV, Queues, R2, and Durable Objects are operational infrastructure. They process, cache, and coordinate — they do NOT store canonical truth.

### Cloudflare Queues — Pipeline message processing

| Queue              | Purpose                        | Producer                | Consumer      |
| ------------------ | ------------------------------ | ----------------------- | ------------- |
| PIPELINE_QUEUE     | 8-stage normalization          | Loader, Webhook Ingress | Normalizer    |
| KNOWLEDGE_QUEUE    | Context extraction + embedding | Normalizer (S8)         | Knowledge     |
| INTELLIGENCE_QUEUE | Signal processing              | Normalizer (S8)         | Intelligence  |
| SIGNAL_QUEUE       | Signal broadcasting            | Intelligence            | Workflow      |
| DLQ_QUEUE          | Dead letter (failed messages)  | Any stage on max retry  | Manual review |

**Integration best practices for Queues:**

- Idempotency: Every message has a content-hash dedup key. Same payload = same hash = skip processing.
- Retry: 3 retries with exponential backoff (30s, 60s, 90s) before DLQ.
- Message persistence: Failed messages go to DLQ_QUEUE with full context (stage, error, payload, trace_id, timestamp).
- Ordering: Not guaranteed. Each message is independent. Use version numbers for conflict resolution.
- Batch size: Consumer processes up to 10 messages per batch.

### Cloudflare KV — Edge cache (NOT source of truth)

| KV Namespace     | What it caches                            | TTL  | Source of truth              |
| ---------------- | ----------------------------------------- | ---- | ---------------------------- |
| RATE_LIMITS      | IP rate limit counters                    | 60s  | Ephemeral (no SSOT)          |
| SESSIONS         | Active session tokens                     | 24h  | Supabase auth.sessions       |
| CONNECTOR_STATUS | Connector install status, tenant mappings | 5min | Supabase connectors table    |
| SIGNAL_CACHE     | Recent signals for fast read              | 60s  | Supabase signals table       |
| METRICS          | Service health metrics                    | 30s  | Ephemeral                    |
| WEBHOOK_LOG      | Webhook dedup keys                        | 24h  | Ephemeral (idempotency only) |

**Rule:** KV is a read-through cache. If KV misses, read from Supabase. Never write to KV as the primary store. KV data can be lost or evicted — that is fine because Supabase has the truth.

### Cloudflare D1 — Edge operational DB

| Usage                       | Purpose                                       | Source of truth                                       |
| --------------------------- | --------------------------------------------- | ----------------------------------------------------- |
| Fingerprint dedup           | Content-hash keys for idempotency in pipeline | D1 is authoritative for dedup keys only               |
| Merge candidates            | Identity resolution candidate pairs           | Supabase (D1 is edge cache)                           |
| AI memories (Flow C buffer) | Temporary storage before triage approval      | D1 is buffer, Supabase consolidated_memories is truth |

**Rule:** D1 is edge-local operational storage. It holds transient data that supports pipeline processing. Canonical data always ends up in Supabase.

### Cloudflare R2 — File storage

| Usage            | Purpose                                                              |
| ---------------- | -------------------------------------------------------------------- |
| Document uploads | PDFs, images, exports stored in R2                                   |
| Metadata         | Stored in Supabase (context_extractions table) with R2 key reference |

**Rule:** R2 stores blobs. Supabase stores metadata and references. Frontend reads metadata from Supabase, fetches blob from R2 via presigned URL.

### Cloudflare Durable Objects — Real-time coordination

| DO             | Purpose                                               |
| -------------- | ----------------------------------------------------- |
| SignalStreamDO | WebSocket/SSE broadcasting of live signals per tenant |
| PresenceDO     | User online/away/busy status                          |
| RoomDO         | Collaborative editing rooms                           |
| HITLGateDO     | Approval workflow state machine                       |

**Rule:** DOs coordinate real-time state. They do NOT store canonical data. Signal content is in Supabase. Presence is ephemeral. HITL decisions are written to Supabase governance_audit_log.

---

## Rule 4: PIPELINE PROCESSING — Full integration best practices

When data flows through the pipeline (Loader → Normalizer → Spine), these practices apply:

### Idempotency

- Every record gets a content-hash fingerprint at S1 (Analyze)
- Hash = SHA-256 of (tenant_id + entity_type + source + normalized_content)
- Before processing, check D1 for existing fingerprint
- If exists and version is not newer → skip (dedup)
- If exists and version is newer → process (update)
- If not exists → process (insert)

### Retry with backoff

- Each pipeline stage retries 3 times on failure
- Backoff: 30s → 60s → 90s (exponential)
- After 3 retries → message sent to DLQ_QUEUE
- DLQ message includes: stage name, error message, full payload, trace_id, timestamp, attempt count

### Dead Letter Queue (DLQ)

- DLQ_QUEUE receives all messages that fail after max retries
- DLQ messages are also written to `normalization_errors` table in Supabase for dashboard visibility
- DLQ messages can be replayed manually via admin API
- DLQ retention: indefinite (until manually resolved)

### Version tracking

- Every entity gets a monotonic version number
- On conflict (two sources update same entity): highest version wins
- Version is incremented on every successful write to Spine
- Old versions are preserved in audit trail

### Trace correlation

- Every pipeline message carries a `correlation_id` (UUID)
- Same correlation_id flows through all stages: Loader → Normalizer S1-S8 → Spine write → Knowledge enqueue → Signal enqueue
- All logs, errors, and audit entries reference the correlation_id
- Enables end-to-end tracing of any record from ingestion to workspace view

### Schema-driven extraction

- S5 (Extract) only extracts fields defined in the tenant's schema (tenant_spine_config)
- Unknown fields are dropped — no data leakage
- Schema is resolved at S1 and flows through all stages
- If schema changes mid-pipeline, the message uses the schema version it started with

---

## Summary: Decision Matrix

| Operation                                      | Layer                           | Why                                            |
| ---------------------------------------------- | ------------------------------- | ---------------------------------------------- |
| Read entities for workspace views              | Supabase direct                 | RLS handles security, zero Worker overhead     |
| Read signals, goals, memories                  | Supabase direct                 | Same reason                                    |
| Realtime updates (new signals, entity changes) | Supabase Realtime               | Built-in, no custom WebSocket needed           |
| Dashboard projections                          | Supabase RPC (stored functions) | Complex aggregations run in DB, not in Workers |
| Create/update entities                         | Gateway API                     | Needs validation, pipeline, audit              |
| Approve/reject actions                         | Gateway API                     | Needs Govern check, multi-table write          |
| Connect/disconnect tools                       | Gateway API                     | Needs OAuth, connector service                 |
| Pipeline processing                            | Cloudflare Queues               | Async, retryable, with DLQ                     |
| Dedup/fingerprinting                           | Cloudflare D1                   | Edge-local, fast lookup                        |
| Rate limiting, session cache                   | Cloudflare KV                   | Ephemeral, edge-local                          |
| File storage                                   | Cloudflare R2                   | Blob storage, metadata in Supabase             |
| Live signal broadcasting                       | Durable Objects                 | Real-time coordination                         |
| Auth (login, signup, OAuth)                    | Supabase Auth direct            | Already implemented                            |

---

## What Changes in the Frontend

The current `useWorkspaceEntities` hook calls Gateway API for reads. This should be changed to query Supabase directly:

**Current (wrong — 3 hops):**

```
useWorkspaceEntities("task_item")
  → apiFetch("/api/v1/workspace/entities?entity_type=task_item")
    → Gateway Worker
      → Spine-v2 Worker
        → Supabase
```

**Correct (direct — 1 hop):**

```
useWorkspaceEntities("task_item")
  → supabase.from("entities").select("*").eq("entity_type", "task_item")
    → Supabase (RLS scoped)
```

This eliminates 18 API calls per workspace load and replaces them with direct DB queries that are faster, cheaper, and more reliable.

**Writes stay through Gateway:**

```
createEntity(data)
  → apiFetch("POST /api/v1/workspace/entities", data)
    → Gateway → validation → Spine write → audit → downstream
```

---

_This document is the architectural law for data access. If you are reading data for a view, go to Supabase. If you are writing data that has side effects, go through Gateway. If you are processing pipeline messages, use Cloudflare Queues with idempotency, retry, and DLQ. No exceptions._
