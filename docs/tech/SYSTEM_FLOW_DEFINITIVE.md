# IntegrateWise — Definitive System Flow

> Every step. Every method. Every DB call. Every queue.
> Written logically first. Verified against code second.

---

## THE COMPLETE DATA LIFECYCLE

```
USER CONNECTS A TOOL
        │
        ▼
   ┌─────────┐
   │ GATEWAY  │  (Cloudflare Worker — edge router)
   └────┬─────┘
        │
        ▼
   ┌─────────┐
   │ CONNECTOR│  (OAuth flow, token storage)
   └────┬─────┘
        │
        ▼
   ┌─────────┐
   │ LOADER   │  (Data extraction from source)
   └────┬─────┘
        │
        ▼
   ┌──────────────┐
   │ PIPELINE     │  (Cloudflare Queue)
   │ QUEUE        │
   └────┬─────────┘
        │
        ▼
   ┌──────────────┐
   │ NORMALIZER   │  (8-stage processing)
   │ S1 → S8      │
   └────┬─────────┘
        │
        ├──── S7.5 Identity Resolution (D1 edge DB)
        │
        ▼
   ┌──────────────┐
   │ SPINE        │  (Supabase PostgreSQL — SSOT)
   └────┬─────────┘
        │
        ├──── KNOWLEDGE_QUEUE → Knowledge Service (embeddings, context)
        ├──── INTELLIGENCE_QUEUE → Think Service (Twin triggers)
        ├──── SIGNAL_QUEUE → Workflow Service (real-time broadcast)
        │
        ▼
   ┌──────────────┐
   │ WORKSPACE    │  (Frontend reads from Supabase direct via RLS)
   │ VIEWS        │
   └──────────────┘
```

---

## STEP 1: USER CONNECTS A TOOL

### What happens

User clicks "Connect Salesforce" in the Integrations Hub UI.

### Method

- Frontend calls: `POST /api/v1/connectors/connect`
- Goes through: Gateway Worker → Connector Worker

### Gateway (Cloudflare Worker)

- Receives the request
- Validates JWT from Supabase Auth (Authorization header)
- Extracts tenant_id from JWT claims
- Routes to Connector Worker via Service Binding

### Connector Worker

- Initiates OAuth 2.0 flow with the source system (Salesforce, HubSpot, etc.)
- Redirects user to source's OAuth consent screen
- On callback, receives authorization code
- Exchanges code for access_token + refresh_token
- Encrypts tokens

### DB Write (Supabase — direct from Connector Worker via service role key)

```sql
INSERT INTO connectors (tenant_id, provider, status, tokens_encrypted, created_at)
VALUES ($tenant_id, 'salesforce', 'connected', $encrypted_tokens, NOW())
```

### What is stored where

| Data                     | Where                            | Why                           |
| ------------------------ | -------------------------------- | ----------------------------- |
| OAuth tokens (encrypted) | Supabase `connectors` table      | Persistent, needs RLS         |
| Connector status         | Supabase `connectors` table      | Frontend reads this directly  |
| Installation mapping     | Cloudflare KV `CONNECTOR_STATUS` | Fast edge lookup for webhooks |

---

## STEP 2: LOADER EXTRACTS DATA

### What triggers it

After connector is saved, Connector Worker calls Loader Worker internally.

### Method

- Connector Worker calls: `POST /internal/creamy` on Loader Worker (Service Binding)
- Passes: tenant_id, connector name, entity types to extract, limit

### Loader Worker — Creamy Load (first 30 days, bounded)

1. Creates a job record in memory (job_id, status: running)
2. Updates Supabase: `UPDATE tenant_onboarding_state SET creamy_job_id = $job_id WHERE tenant_id = $tenant_id`
3. Calls the source system API using stored OAuth tokens:
   - Salesforce: `GET /services/data/v58.0/query?q=SELECT+Id,Name,Industry+FROM+Account+WHERE+LastModifiedDate>LAST_N_DAYS:30`
   - HubSpot: `GET /crm/v3/objects/companies?limit=100&properties=name,domain,industry`
   - Stripe: `GET /v1/customers?created[gte]=<30_days_ago>&limit=100`
4. Receives raw JSON records from source API
5. For EACH extracted record, constructs a PipelineMessage:

```json
{
  "stage": "analyze",
  "source": "salesforce",
  "source_type": "loader_creamy",
  "tenant_id": "tenant-abc",
  "payload": {
    "id": "001ABC123",
    "name": "Acme Corporation",
    "industry": "Technology",
    "_entity_type": "account",
    "_source_id": "001ABC123",
    "_tenant_id": "tenant-abc"
  },
  "metadata": {
    "trace_id": "loader-job123-uuid",
    "attempt": 0,
    "received_at": "2026-04-09T10:00:00Z",
    "loader_job_id": "job123"
  }
}
```

6. Sends each message to PIPELINE_QUEUE:
   - `env.PIPELINE_QUEUE.send(pipelineMessage)`
   - This is a Cloudflare Queue — async, durable, retryable

### What is stored where

| Data              | Where                                 | Why                             |
| ----------------- | ------------------------------------- | ------------------------------- |
| Job progress      | In-memory Map (Loader Worker)         | Ephemeral, for progress polling |
| Onboarding state  | Supabase `tenant_onboarding_state`    | Persistent, frontend reads      |
| Raw records       | NOT stored — passed directly to Queue | No raw data persistence needed  |
| Pipeline messages | Cloudflare PIPELINE_QUEUE             | Durable async processing        |

---

## STEP 3: NORMALIZER PROCESSES (8 Stages)

### What triggers it

Cloudflare Queue delivers messages to the Normalizer Worker's `queue()` handler in batches (up to 10 messages per batch).

### The 8 Stages — What Each One Does

**S1. ANALYZE** — Detect entity type, resolve tenant schema

- Reads: `payload._entity_type` or infers from field patterns
- Calls Supabase: `SELECT * FROM tenant_spine_config WHERE tenant_id = $tenant_id`
- Resolves which department schema applies (cs, sales, finance, etc.)
- Resolves which fields are allowed for this entity type
- Caches schema in memory (5-minute TTL) and optionally in KV (`SCHEMA_CACHE`)
- Attaches `_resolved_schema` and `_entity_type` to payload

**S2. CLASSIFY** — Assign priority

- Pure logic, no DB call
- Assigns priority based on entity type (deals = high, contacts = normal)
- Attaches `_priority` and `_classified_at` to payload

**S3. FILTER** — Drop if not allowed

- Reads `_resolved_schema.allowedEntityTypes` from payload (set in S1)
- If entity type is NOT in the tenant's allowed types → message is dropped (ack'd, not processed)
- Checks data age: if older than 90 days and not account/contact → dropped
- Idempotency check: if D1 has a fingerprint for this exact content hash → skip
- No DB write. This is a gate.

**S4. REFINE** — Normalize field names

- Pure transformation, no DB call
- Maps source-specific field names to canonical names:
  - `Company` → `name`
  - `AnnualRevenue` → `arr`
  - `BillingCountry` → `country`
  - `OwnerId` → `owner_id`
- Splits composite fields (full name → first_name + last_name)
- Extracts cross-reference IDs (Salesforce Account ID → external_id)

**S5. EXTRACT** — Keep only schema-allowed fields

- Reads `_resolved_schema` from payload
- Gets the priority field list for this entity type from the schema
- Drops ALL fields not in the priority list (schema-driven extraction)
- Logs dropped fields as `_schema_pruned_fields`
- Sends content to KNOWLEDGE_QUEUE for embedding (Flow B — unstructured context):
  - `env.KNOWLEDGE_QUEUE.send({ tenant_id, entity_type, content, correlation_id })`
- No Supabase call. Schema was resolved in S1.

**S6. VALIDATE** — Type checking

- Validates field values against expected types from schema
- Email fields must match email pattern
- Date fields must parse as valid dates
- Number fields must be numeric
- Attaches `_validation_errors` (warnings) or `_validation_passed: true`
- No DB call. Pure validation logic.

**S7. SANITY** — Anomaly detection

- Business rule validation:
  - Deal amount < 0 → flag `negative_amount`
  - Deal amount > $10M → flag `unusually_large_amount`
  - Health score outside 0-100 → flag `health_score_out_of_range`
  - Contact with no email AND no phone → flag `no_contact_method`
  - Closed-won deal with probability < 90% → flag `won_low_probability`
  - Date in far future or before year 2000 → flag
- Calculates sanity score: starts at 100, minus 10 per flag
- If score < 70 → `_sanity_passed: false` → message goes to DLQ after S8 check
- For high-value entities (>$100K): optional AI sanity check via OpenRouter
- No Supabase call. Pure logic + optional AI API call.

**S7.5. IDENTITY RESOLUTION** — Detect duplicates (runs between S7 and S8)

- Only for: account, contact, lead, opportunity, vendor, student, account_master, people_team
- Generates a signature from identifying fields: email, domain, name, phone
- Writes signature to D1 (Cloudflare edge DB):
  ```sql
  INSERT OR IGNORE INTO entity_signatures
  (tenant_id, entity_type, source_system, external_id, signature, email, domain, name, phone)
  VALUES (...)
  ```
- Queries D1 for matches from DIFFERENT source systems:
  ```sql
  SELECT * FROM entity_signatures
  WHERE tenant_id = ? AND entity_type = ? AND source_system != ?
    AND (email = ? OR domain = ? OR signature = ?)
  ```
- If match found with confidence >= 0.7, creates merge candidate in D1:
  ```sql
  INSERT OR IGNORE INTO merge_candidates
  (tenant_id, entity_type, source_a, external_id_a, source_b, external_id_b, confidence, matched_fields, status)
  VALUES (..., 'pending', ...)
  ```
- NEVER auto-merges. Always creates a "pending" candidate for HITL review.
- Entity is ALWAYS written to Spine regardless of duplicate detection.

**S8. SECTORIZE** — Write to Spine + enqueue downstream

- This is where data becomes truth.
- Calls Spine-v2 Worker via Service Binding:
  ```
  POST https://spine/v1/spine/{entity_type}
  Headers: x-tenant-id, Content-Type: application/json
  Body: { tenant_id, entities: [{ entity_type, name, source, source_id, data }], trace_id }
  ```
- Spine-v2 Worker receives this and writes to Supabase:
  ```sql
  INSERT INTO spine.entities (tenant_id, entity_type, name, source, source_id, data, version)
  VALUES ($tenant_id, $entity_type, $name, $source, $source_id, $data, 1)
  ON CONFLICT (tenant_id, source, source_id)
  DO UPDATE SET data = $data, version = entities.version + 1, updated_at = NOW()
  ```
- Also attempts schema-routed write (entity type determines table):
  ```sql
  INSERT INTO cs.account_master (tenant_id, account_name, industry, arr, ...)
  VALUES (...)
  ON CONFLICT DO UPDATE ...
  ```
- Returns the canonical spine_id (UUID) from the write response.
- Enqueues downstream:
  - `env.KNOWLEDGE_QUEUE.send({ tenant_id, entity_type, entity_id: spine_id, content })` — for embedding
  - `env.INTELLIGENCE_QUEUE.send({ tenant_id, entity_type, entity_id: spine_id })` — for Twin trigger evaluation
  - `env.SIGNAL_QUEUE.send(...)` — optional, for real-time broadcast

### Failure handling at every stage

| Failure                    | Action                                         |
| -------------------------- | ---------------------------------------------- |
| Stage processing error     | Retry with backoff: 30s, 60s, 90s (3 attempts) |
| Max retries exceeded       | Send to DLQ_QUEUE with full context            |
| Sanity score < 70          | Send to DLQ_QUEUE (data quality issue)         |
| Knowledge queue send fails | Retry once at 5s delay, then DLQ               |
| Spine write fails          | Throw error → triggers retry at queue level    |

### What is stored where after S8

| Data                 | Where                                                  | Why                                |
| -------------------- | ------------------------------------------------------ | ---------------------------------- |
| Canonical entity     | Supabase `spine.entities`                              | SSOT — all reads come from here    |
| Schema-routed entity | Supabase `cs.account_master` (or sales.deal, etc.)     | Department-specific table          |
| Entity signature     | Cloudflare D1 `entity_signatures`                      | Edge dedup for identity resolution |
| Merge candidates     | Cloudflare D1 `merge_candidates`                       | HITL review queue                  |
| Pipeline metrics     | Cloudflare KV `METRICS`                                | Monitoring (ephemeral)             |
| Failed messages      | Cloudflare DLQ_QUEUE → Supabase `normalization_errors` | Audit + manual replay              |

---

## STEP 4: DOWNSTREAM PROCESSING

### Knowledge Service (triggered by KNOWLEDGE_QUEUE)

- Receives: tenant_id, entity_type, entity_id, content
- Generates embeddings for the content (Workers AI or external)
- Writes to Supabase:
  ```sql
  INSERT INTO context_extractions (tenant_id, entity_type, entity_id, content, embedding, source)
  VALUES (...)
  ```
- This feeds the Context layer of Entity 360.

### Think Service (triggered by INTELLIGENCE_QUEUE)

- Receives: tenant_id, entity_type, entity_id
- Calls Entity 360 assembler to get the full picture of this entity
- Runs 10 Twin triggers against the assembled data
- For each triggered insight, writes to Supabase:
  ```sql
  INSERT INTO signals (tenant_id, entity_type, entity_id, signal_key, severity, title, evidence_ref_ids, confidence)
  VALUES (...)
  ```
- Max 3 insights per entity per day (checked before insert)

### Workflow Service (triggered by SIGNAL_QUEUE)

- Receives new signal notification
- Broadcasts via SignalStreamDO (Durable Object) to connected WebSocket clients
- Updates KV signal cache: `env.SIGNAL_CACHE.put("signal:{id}", JSON.stringify(signal), { expirationTtl: 60 })`

---

## STEP 5: WORKSPACE READS DATA

### How the frontend gets data

The frontend does NOT call Gateway for reads. It queries Supabase directly.

**Supabase client** is already initialized in `utils/supabase/client.ts` with:

- Anon key (public, safe for frontend)
- PKCE auth flow
- RLS enforces tenant isolation automatically via JWT

### What each view queries

| View           | Supabase query                                                              | Table           |
| -------------- | --------------------------------------------------------------------------- | --------------- |
| Accounts list  | `supabase.from("entities").select("*").eq("entity_type", "account")`        | spine.entities  |
| Tasks          | `supabase.from("entities").select("*").eq("entity_type", "task_item")`      | spine.entities  |
| Contacts       | `supabase.from("entities").select("*").eq("entity_type", "contact")`        | spine.entities  |
| Calendar       | `supabase.from("entities").select("*").eq("entity_type", "calendar_event")` | spine.entities  |
| Signals/Alerts | `supabase.from("signals").select("*").eq("status", "active")`               | spine.signals   |
| Goals          | `supabase.from("goals").select("*")`                                        | spine.goals     |
| Memories       | `supabase.from("consolidated_memories").select("*")`                        | knowledge       |
| Documents      | `supabase.from("context_extractions").select("*")`                          | knowledge       |
| Audit trail    | `supabase.from("governance_audit_log").select("*")`                         | governance      |
| Dashboard KPIs | `supabase.rpc("get_department_projection", { dept })`                       | Stored function |

### Realtime updates

```typescript
supabase
  .channel("workspace")
  .on("postgres_changes", { event: "INSERT", schema: "spine", table: "signals" }, handleNewSignal)
  .on("postgres_changes", { event: "*", schema: "spine", table: "entities" }, handleEntityChange)
  .subscribe();
```

No WebSocket through Workers needed for most UI updates. Supabase Realtime handles it.

---

## STEP 6: USER CREATES DATA (WRITES)

### Writes always go through Gateway

User creates a task, logs a note, approves a triage item — these go through Gateway because writes have side effects.

| User action      | API call                          | What Gateway does                                      |
| ---------------- | --------------------------------- | ------------------------------------------------------ |
| Create task      | `POST /api/v1/workspace/entities` | Validates → writes to Spine → audit log                |
| Approve triage   | `POST /api/v1/triage/approve`     | Govern check → writes to consolidated_memories → audit |
| Merge duplicates | `POST /api/v1/identity/merge`     | Govern approval → multi-table merge → audit            |
| Execute action   | `POST /api/v1/act/execute`        | Govern gate → Act Worker → downstream writes → audit   |

### Why not write directly to Supabase from frontend?

- Writes need validation (field types, required fields, business rules)
- Writes need audit trail (who changed what, when, from where)
- Writes may trigger downstream effects (Twin re-evaluation, signal broadcast)
- Writes may need Govern approval (merges, bulk changes, destructive actions)
- The Gateway orchestrates all of this. The frontend just sends the intent.

---

## STEP 7: FLOW C — AI SESSIONS (Knowledge Path)

### How AI session data enters the system

AI conversations (from Claude, GPT, Gemini, MCP tools) are captured and stored separately from Spine truth.

1. AI session ends or user triggers save
2. Frontend calls: `POST /api/v1/knowledge/sessions` via Gateway
3. Knowledge Worker receives the session data
4. Writes to D1 (edge buffer): `INSERT INTO ai_sessions (...)`
5. Triage Bot (Workers AI) processes:
   - Entity extraction
   - Sentiment analysis
   - Key fact extraction
   - Confidence scoring (0.0 — 1.0)
6. Writes triage result to Supabase:
   ```sql
   INSERT INTO ai_memories (tenant_id, conversation_id, memory_type, content, entity_type, entity_id, confidence, source)
   VALUES (...)
   ```
7. If confidence >= threshold AND source is trusted → auto-approve
8. If not → stays as pending in triage queue

### Approval flow (TruthLayer)

- User opens Knowledge Hub → Triage Inbox tab
- Frontend reads: `supabase.from("ai_memories").select("*").eq("status", "pending")`
- User clicks Approve
- Frontend calls: `POST /api/v1/triage/approve` via Gateway
- Gateway → Knowledge Worker:
  ```sql
  UPDATE ai_memories SET status = 'approved', approved_by = $user_id, approved_at = NOW() WHERE id = $id
  ```
- Memory Consolidator (scheduled worker) picks up approved memories and writes to:
  ```sql
  INSERT INTO consolidated_memories (tenant_id, entity_id, memory_type, content, confidence, source, approved_by)
  VALUES (...)
  ```
- consolidated_memories feeds Entity 360 Memory layer

### The boundary

- AI sessions write to: D1 (buffer) → ai_memories (Supabase)
- Approved memories write to: consolidated_memories (Supabase)
- Entity 360 Memory layer reads from: consolidated_memories ONLY
- AI sessions NEVER write to spine.entities
- AI sessions NEVER update Spine truth
- External AIs read from consolidated_memories via MCP (read-only)

---

## SUMMARY: EVERY DB CALL IN THE SYSTEM

### Supabase (PostgreSQL — SSOT)

| Operation             | Table                               | Who writes                       | Who reads                                  |
| --------------------- | ----------------------------------- | -------------------------------- | ------------------------------------------ |
| Entity storage        | spine.entities                      | Normalizer S8 (via Spine Worker) | Frontend (direct), Entity 360 assembler    |
| Department entities   | cs.account_master, sales.deal, etc. | Normalizer S8 (via Spine Worker) | Frontend (direct)                          |
| Signals               | spine.signals                       | Think Service                    | Frontend (direct), Twin                    |
| Goals                 | spine.goals                         | Gateway (user creates)           | Frontend (direct), Entity 360              |
| Context extractions   | context_extractions                 | Knowledge Service                | Frontend (direct), Entity 360              |
| AI memories           | ai_memories                         | Knowledge Service (triage)       | Frontend (direct, triage inbox)            |
| Consolidated memories | consolidated_memories               | Memory Consolidator              | Frontend (direct), Entity 360 Memory layer |
| Connectors            | connectors                          | Connector Worker                 | Frontend (direct)                          |
| Governance audit      | governance_audit_log                | Govern Worker                    | Frontend (direct)                          |
| Tenant config         | tenant_spine_config                 | Admin/onboarding                 | Normalizer S1 (schema resolution)          |
| Onboarding state      | tenant_onboarding_state             | Loader, onboarding flow          | Frontend (direct)                          |
| Normalization errors  | normalization_errors                | DLQ consumer                     | Admin dashboard                            |
| Users/auth            | auth.users                          | Supabase Auth                    | Supabase Auth                              |

### Cloudflare D1 (Edge operational DB)

| Operation           | Table             | Who writes        | Who reads                         |
| ------------------- | ----------------- | ----------------- | --------------------------------- |
| Entity fingerprints | entity_signatures | Normalizer S7.5   | Normalizer S7.5 (dedup check)     |
| Merge candidates    | merge_candidates  | Normalizer S7.5   | Identity Resolution API, Frontend |
| AI session buffer   | ai_sessions       | Knowledge Service | Triage Bot                        |

### Cloudflare KV (Edge cache)

| Namespace        | What             | TTL  | Who writes       | Who reads                 |
| ---------------- | ---------------- | ---- | ---------------- | ------------------------- |
| RATE_LIMITS      | IP rate counters | 60s  | Gateway          | Gateway                   |
| SESSIONS         | Session tokens   | 24h  | Gateway          | Gateway                   |
| CONNECTOR_STATUS | Install mappings | 5min | Connector Worker | Gateway (webhook routing) |
| SIGNAL_CACHE     | Recent signals   | 60s  | Workflow Service | Gateway (fast read)       |
| SCHEMA_CACHE     | Resolved schemas | 5min | Normalizer S1    | Normalizer S1             |
| METRICS          | Service health   | 30s  | All services     | Monitoring                |

### Cloudflare Queues (Async processing)

| Queue              | Producer                | Consumer                | Message type                               |
| ------------------ | ----------------------- | ----------------------- | ------------------------------------------ |
| PIPELINE_QUEUE     | Loader, Webhook Ingress | Normalizer              | PipelineMessage (stage, payload, metadata) |
| KNOWLEDGE_QUEUE    | Normalizer S5/S8        | Knowledge Service       | Content for embedding                      |
| INTELLIGENCE_QUEUE | Normalizer S8           | Think Service           | Entity for Twin evaluation                 |
| SIGNAL_QUEUE       | Think Service           | Workflow Service        | Signal for broadcast                       |
| ACCELERATOR_QUEUE  | Normalizer S8           | Accelerator             | Pre-computed metrics                       |
| DLQ_QUEUE          | Any stage on max retry  | DLQ consumer → Supabase | Failed messages                            |

### Cloudflare R2 (File storage)

| Usage            | Who writes      | Who reads                |
| ---------------- | --------------- | ------------------------ |
| Document uploads | Store Service   | Frontend (presigned URL) |
| Export files     | Admin/reporting | Frontend (presigned URL) |

### Cloudflare Durable Objects (Real-time coordination)

| DO             | Purpose                        | State                                     |
| -------------- | ------------------------------ | ----------------------------------------- |
| SignalStreamDO | WebSocket broadcast per tenant | Ephemeral connections                     |
| PresenceDO     | User online/away status        | Ephemeral                                 |
| RoomDO         | Collaborative editing          | Ephemeral                                 |
| HITLGateDO     | Approval workflow state        | Ephemeral (decisions written to Supabase) |

---

## INTEGRATION BEST PRACTICES

### Idempotency

- Every pipeline message has a content-hash: SHA-256(tenant_id + entity_type + source + normalized_content)
- D1 stores fingerprints in entity_signatures
- Before processing: check if fingerprint exists AND version is not newer
- If duplicate → ack and skip
- If newer version → process (upsert)

### Retry with backoff

- Queue-level retry: `msg.retry({ delaySeconds: 30 * (attempt + 1) })`
- Attempt 1: 30s delay
- Attempt 2: 60s delay
- Attempt 3: 90s delay
- After attempt 3: send to DLQ_QUEUE, ack original message

### Dead Letter Queue

- DLQ message contains: original payload, stage name, error message, trace_id, timestamp, attempt count
- DLQ consumer writes to Supabase `normalization_errors` table for dashboard visibility
- DLQ messages can be replayed via admin API: `POST /api/v1/admin/dlq/replay`

### Version tracking

- Every entity in spine.entities has a `version` column (integer, starts at 1)
- On upsert: `version = entities.version + 1`
- Conflict resolution: highest version wins (last-write-wins with monotonic versioning)

### Trace correlation

- Every message carries `metadata.trace_id` (UUID)
- Same trace_id flows: Loader → Queue → Normalizer S1-S8 → Spine write → Knowledge → Intelligence → Signal
- All logs, errors, audit entries reference trace_id
- Enables: "show me everything that happened to this record from ingestion to workspace"

### Schema-driven extraction

- S1 resolves schema from tenant_spine_config (Supabase)
- S3 filters entity types not in schema
- S5 extracts only priority fields defined in schema
- S6 validates field types against schema
- Unknown fields are dropped — no data leakage between tenants

---

_This is the definitive flow. Every step has a method. Every method has a DB call or queue send. Every DB call identifies which database (Supabase, D1, KV). No ambiguity._
