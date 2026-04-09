# IntegrateWise — Definitive System Flow

> Based on the founder's design spec (Sections 1-20).
> This is the canonical flow. All code and docs must conform to this.

---

## THE CORE LOOP

```
Load → Store → Think → Act → Adjust → Repeat
```

All three data families pass through classification and 8-stage normalization before entering the Spine. Once cleansed and normalized, Spine-shaped data is routed into each user's workspace.

---

## THREE DATA FAMILIES

### Flow A: Structured Data → Truth (Spine)

**Sources:** CRMs (Salesforce, HubSpot), databases (PostgreSQL), billing (Stripe, NetSuite), product tools (Jira, Amplitude)

**Path:**

```
Source System API
    │
    ▼
CONNECTOR (OAuth flow, token storage)
    │  Method: OAuth 2.0 authorization code flow
    │  Writes: Supabase `connectors` table (encrypted tokens, status)
    │  Caches: Cloudflare KV `CONNECTOR_STATUS` (installation mapping)
    │
    ▼
LOADER (Data extraction)
    │  Method: POST /internal/creamy (bounded first load, 30 days)
    │  Method: POST /internal/background-sync (delta/full sync)
    │  Reads: Source system API using stored OAuth tokens
    │  Writes: Supabase `tenant_onboarding_state` (job progress)
    │  Sends: Each record as PipelineMessage to Cloudflare PIPELINE_QUEUE
    │         { stage: "analyze", source, tenant_id, payload, metadata: { trace_id, attempt: 0 } }
    │
    ▼
PIPELINE_QUEUE (Cloudflare Queue — async, durable)
    │
    ▼
NORMALIZER (8-stage processing — Queue consumer)
    │
    ├── S1. ANALYZE
    │   │  Detects entity type from payload field patterns
    │   │  Reads: Supabase `tenant_spine_config` (schema resolution)
    │   │  Caches: Cloudflare KV `SCHEMA_CACHE` (5-min TTL) + in-memory (5-min TTL)
    │   │  Attaches: _entity_type, _resolved_schema to payload
    │   │
    ├── S2. CLASSIFY
    │   │  Assigns priority (deals = high, contacts = normal)
    │   │  Pure logic — no DB call
    │   │
    ├── S3. FILTER
    │   │  Drops entity types not in tenant's allowed schema
    │   │  Drops data older than 90 days (except accounts/contacts)
    │   │  Idempotency check: Cloudflare D1 `entity_signatures` (content hash)
    │   │  If filtered → message ack'd, processing stops
    │   │
    ├── S4. REFINE
    │   │  Normalizes source field names to canonical names
    │   │  Company → name, AnnualRevenue → arr, OwnerId → owner_id
    │   │  Splits composites (full name → first + last)
    │   │  Extracts cross-reference IDs
    │   │  Pure transformation — no DB call
    │   │
    ├── S5. EXTRACT
    │   │  Keeps only fields defined in tenant schema (from S1)
    │   │  Drops all unknown fields — no data leakage
    │   │  Logs dropped fields as _schema_pruned_fields
    │   │  Pure logic using schema resolved in S1 — no DB call
    │   │
    ├── S6. VALIDATE
    │   │  Type checks: emails match pattern, dates parse, numbers are numeric
    │   │  Required field checks per entity type
    │   │  Attaches _validation_errors or _validation_passed
    │   │  Pure logic — no DB call
    │   │
    ├── S7. SANITY
    │   │  Business rule validation:
    │   │    Deal amount < 0 → flag
    │   │    Health score outside 0-100 → flag
    │   │    Contact with no email AND no phone → flag
    │   │    Date in far future or before 2000 → flag
    │   │  Sanity score: starts 100, minus 10 per flag
    │   │  Score < 70 → _sanity_passed: false → goes to DLQ
    │   │  Optional: AI sanity check via OpenRouter for high-value entities
    │   │
    ├── S7.5. IDENTITY RESOLUTION (between S7 and S8)
    │   │  Only for: account, contact, lead, opportunity, vendor, student
    │   │  Generates signature: SHA of (email + domain + name + phone)
    │   │  Writes: Cloudflare D1 `entity_signatures` (INSERT OR IGNORE)
    │   │  Reads: Cloudflare D1 `entity_signatures` (match from different source)
    │   │  If match confidence >= 0.7:
    │   │    Writes: Cloudflare D1 `merge_candidates` (status: pending)
    │   │  NEVER auto-merges. Always pending for HITL review.
    │   │  Entity ALWAYS proceeds to S8 regardless of duplicates.
    │   │
    └── S8. SECTORIZE
        │  Writes to Spine via Spine-v2 Worker (Service Binding):
        │    POST https://spine/v1/spine/{entity_type}
        │    Body: { tenant_id, entities: [{ entity_type, name, source, source_id, data }], trace_id }
        │
        │  Spine-v2 Worker writes to Supabase:
        │    INSERT INTO spine.entities (...) ON CONFLICT (tenant_id, source, source_id) DO UPDATE
        │    Also: INSERT INTO {department}.{table} (schema-routed write, e.g. cs.account_master)
        │    Version incremented on every upsert
        │
        │  Enqueues downstream:
        │    → INTELLIGENCE_QUEUE: { tenant_id, entity_type, entity_id } (for Twin trigger evaluation)
        │    → SIGNAL_QUEUE: (optional, for real-time broadcast)
```

**Failure handling at every stage:**

- Stage error → retry with backoff: 30s, 60s, 90s (3 attempts)
- Max retries exceeded → DLQ_QUEUE with full context (stage, error, payload, trace_id)
- DLQ consumer writes to Supabase `normalization_errors` for dashboard visibility

---

### Flow B: Unstructured Data → Context (Spine + Knowledge)

**Sources:** Notion, Google Drive, Confluence, Gmail, Slack, SharePoint, Dropbox

**Path:**

```
Source System API
    │
    ▼
CONNECTOR → LOADER (same as Flow A)
    │
    ▼
PIPELINE_QUEUE → NORMALIZER (same 8 stages as Flow A)
    │
    │  At S5 (EXTRACT) and S8 (SECTORIZE):
    │  Sends content to KNOWLEDGE_QUEUE:
    │    { tenant_id, entity_type, entity_id, content, source_type: "spine_write", correlation_id }
    │
    │  S8 writes metadata to Spine (same as Flow A):
    │    Supabase spine.entities (document metadata, email metadata, meeting metadata)
    │
    ▼
KNOWLEDGE_QUEUE (Cloudflare Queue)
    │
    ▼
KNOWLEDGE SERVICE
    │  Receives content from queue
    │  Generates embeddings (Workers AI or external provider)
    │  Writes to Supabase:
    │    INSERT INTO context_extractions
    │      (tenant_id, entity_type, entity_id, content, embedding, source)
    │    This links the unstructured content to the entity in Spine
    │
    │  Documents, emails, PDFs stay intact and are connected to entities
    │  via context_extractions.entity_type + context_extractions.entity_id
```

**What goes where:**

- Document/email metadata → Supabase `spine.entities` (via Normalizer S8)
- Document/email content + embeddings → Supabase `context_extractions` (via Knowledge Service)
- File blobs (PDFs, images) → Cloudflare R2 (via Store Service), metadata in Supabase

---

### Flow C: AI Sessions → Knowledge (NEVER Spine, NEVER Entity 360)

**Sources:** ChatGPT, Claude, Gemini, Perplexity, Grok, MCP-based tools

**Path:**

```
AI conversation ends or user triggers save
    │
    ▼
FRONTEND calls: POST /api/v1/knowledge/sessions (via Gateway)
    │
    ▼
GATEWAY → KNOWLEDGE SERVICE
    │
    │  Writes session to Cloudflare D1 (edge buffer):
    │    INSERT INTO ai_sessions (tenant_id, session_id, messages, source_ai, created_at)
    │
    │  Triage Bot (Workers AI) processes the session:
    │    - Entity extraction (who/what is mentioned)
    │    - Sentiment analysis
    │    - Key fact extraction
    │    - Confidence scoring (0.0 — 1.0)
    │
    │  Writes triage result to Supabase:
    │    INSERT INTO ai_memories
    │      (tenant_id, conversation_id, memory_type, content, entity_type, entity_id,
    │       confidence, source, status)
    │    memory_type: decision | preference | insight | action | rule | fact
    │    status: 'pending' (awaiting human review) or 'approved' (if auto-approve rules match)
    │
    ▼
KNOWLEDGE HUB UI (Frontend — reads from Supabase direct)
    │  User sees pending items in Triage Inbox tab
    │  Reads: supabase.from("ai_memories").select("*").eq("status", "pending")
    │
    │  User actions:
    │    Approve → POST /api/v1/triage/approve (via Gateway)
    │    Reject → POST /api/v1/triage/reject (via Gateway)
    │    Edit → modify content, then approve
    │    Defer → leave as pending
    │
    ▼
ON APPROVE:
    │  Gateway → Knowledge Service:
    │    UPDATE ai_memories SET status = 'approved', approved_by = $user, approved_at = NOW()
    │
    │  Memory Consolidator (scheduled Cloudflare Worker, runs hourly/daily):
    │    Reads approved ai_memories
    │    Writes to Supabase:
    │      INSERT INTO consolidated_memories
    │        (tenant_id, entity_id, memory_type, content, confidence, source, approved_by)
    │
    │  consolidated_memories is the verified knowledge store.
    │  External AIs read from it via MCP connector (read-only).
    │  It does NOT feed into Entity 360.
    │  It does NOT write to Spine.
```

**The hard boundary:**

- AI sessions write to: D1 (buffer) → ai_memories (Supabase) → consolidated_memories (Supabase)
- consolidated_memories is a SEPARATE governed knowledge space
- Entity 360 does NOT read from consolidated_memories
- Spine tables are NEVER updated by Flow C
- External AIs get read-only access to consolidated_memories for grounding
- This keeps the Spine and Entity 360 clean, auditable, and free of AI-generated content

---

## ENTITY 360

Entity 360 is a read-only aggregate view. It assembles data from Flows A and B only.

```
Entity 360 = Truth (Spine — Flow A)
           + Context (context_extractions — Flow B)
           + Signals (signals table — generated by Think Service from Flows A + B)

Flow C does NOT feed Entity 360.
```

**How it assembles:**

- Spine-v2 Worker: `assembleEntity360(request)`
- Reads in parallel:
  1. Truth: `SELECT * FROM spine.entities WHERE spine_id = $id` (Supabase)
  2. Context: `SELECT * FROM context_extractions WHERE entity_id = $id` (Supabase)
  3. Signals: `SELECT * FROM signals WHERE entity_id = $id AND status = 'active'` (Supabase)
- Assembly time: < 200ms (parallel fetch)
- Cache: Cloudflare KV, 60-second TTL
- Every field carries source attribution (which connector, when synced)

**API:**

```
GET  /api/entity360/:id              — single entity, all layers
POST /api/entity360                  — single with layer selection
POST /api/entity360/batch            — multiple entities
GET  /api/v1/cognitive/twin/360/:id  — entity + Twin trigger insights
```

---

## COGNITIVE LOOP: THINK → ACT → GOVERN → REPEAT → ADJUST

### THINK

- Triggered by: INTELLIGENCE_QUEUE (after Normalizer S8 writes to Spine)
- Think Service calls Entity 360 assembler to get full picture
- Runs 10 Twin triggers against the assembled data
- Each trigger evaluates conditions and produces insights with:
  - What happened
  - Why it matters
  - What to do
  - What happens if ignored
  - Evidence chain (which data points, from which sources)
  - Confidence score (0.60 — 0.95)
- Writes insights to Supabase:
  ```sql
  INSERT INTO signals (tenant_id, entity_type, entity_id, signal_key, severity, title,
    what, why, action, risk_if_ignored, evidence_ref_ids, confidence)
  ```
- Max 3 insights per entity per day
- Signals feed back into Entity 360 (Signals layer) on next read

### ACT

- Twin Agent and connected tools execute approved workflows
- Agents live ONLY in ACT — not in truth formation, not in Spine writes
- Every action goes through Govern first

### GOVERN

- Hard HITL gate before any execution
- Policy engine: Supabase `policies` table defines rules per action type
- Approval workflow: pending → approved/rejected with reason
- Audit trail: every decision logged to Supabase `governance_audit_log`
- Evidence required before approval

### REPEAT

- Data refinement loop runs on Flows A and B ONLY
- Actions taken via ACT are re-ingested into the Spine
- Entity 360 stays current as new data flows in
- Twin re-evaluates triggers on updated data

### ADJUST

- Denied or edited actions update decision memory
- Twin learns from approval/rejection patterns
- Future proposals improve based on past decisions

---

## WORKSPACE READS

The frontend reads from Supabase directly. NOT through Gateway.

| View               | Supabase query                                                              | Table                 |
| ------------------ | --------------------------------------------------------------------------- | --------------------- |
| Accounts           | `supabase.from("entities").select("*").eq("entity_type", "account")`        | spine.entities        |
| Tasks              | `supabase.from("entities").select("*").eq("entity_type", "task_item")`      | spine.entities        |
| Contacts           | `supabase.from("entities").select("*").eq("entity_type", "contact")`        | spine.entities        |
| Calendar           | `supabase.from("entities").select("*").eq("entity_type", "calendar_event")` | spine.entities        |
| Signals            | `supabase.from("signals").select("*").eq("status", "active")`               | spine.signals         |
| Documents          | `supabase.from("context_extractions").select("*")`                          | context_extractions   |
| AI Memories        | `supabase.from("ai_memories").select("*")`                                  | ai_memories           |
| Verified Knowledge | `supabase.from("consolidated_memories").select("*")`                        | consolidated_memories |
| Audit trail        | `supabase.from("governance_audit_log").select("*")`                         | governance_audit_log  |
| Dashboard KPIs     | `supabase.rpc("get_department_projection", { dept })`                       | Stored function       |

RLS enforces tenant isolation. JWT carries tenant_id. No Worker needed for reads.

Realtime updates via Supabase Realtime subscriptions (postgres_changes).

---

## WORKSPACE WRITES

All writes go through Gateway. Never direct to Supabase from frontend.

| User action      | API call                        | Why Gateway                               |
| ---------------- | ------------------------------- | ----------------------------------------- |
| Create task      | POST /api/v1/workspace/entities | Validation + Spine write + audit          |
| Log note         | POST /api/v1/workspace/entities | Entity linking + audit                    |
| Approve triage   | POST /api/v1/triage/approve     | Govern check + memory write + audit       |
| Merge duplicates | POST /api/v1/identity/merge     | Govern approval + multi-table + audit     |
| Connect tool     | POST /api/v1/connectors/connect | OAuth flow + connector service            |
| Execute action   | POST /api/v1/act/execute        | Govern gate + multi-service orchestration |

---

## USER JOURNEY

```
Landing → Signup (Supabase Auth) → Onboarding
    │
    │  Choose department + industry
    │  → Supabase: INSERT INTO tenant_spine_config (department, industry, entity_types, priority_fields)
    │  → Schema activates
    │
    │  Connect first tool (OAuth)
    │  → Connector Worker → Supabase connectors table
    │  → Loader starts creamy load
    │  → PIPELINE_QUEUE → Normalizer S1-S8 → Spine
    │
    ▼
WORKSPACE RENDERS
    │  Frontend queries Supabase direct (RLS scoped)
    │  Progressive Hydration:
    │    B0: Empty workspace, onboarding prompts
    │    B1: Schema resolved, empty views with structure
    │    B2: Creamy load done (minutes), 30 days of data in Spine
    │    B3: Full load done, all history
    │    B4: Context linked (Flow B active)
    │    B5: Signals active (Twin triggers firing)
    │
    │  Cognitive AI layer works proactively:
    │    Twin evaluates triggers → signals appear
    │    User approves/dismisses → Twin learns
    │
    ▼
KNOWLEDGE HUB (separate from Entity 360)
    │  AI sessions stored in governed knowledge space
    │  Triage Inbox: pending AI memories for review
    │  Memories: approved verified knowledge
    │  Sessions: AI conversation history
    │  Topics: organized by subject
    │  Search: across all knowledge
    │
    │  This is Flow C territory. Separate from Spine and Entity 360.
```

---

## COMPLETE DB CALL INVENTORY

### Supabase (PostgreSQL — SSOT)

| Table                                     | Who writes                       | Who reads                                      | Flow               |
| ----------------------------------------- | -------------------------------- | ---------------------------------------------- | ------------------ |
| spine.entities                            | Normalizer S8 (via Spine Worker) | Frontend direct, Entity 360 assembler          | A, B               |
| cs.account_master (and other dept tables) | Normalizer S8 (via Spine Worker) | Frontend direct                                | A                  |
| context_extractions                       | Knowledge Service                | Frontend direct, Entity 360 assembler          | B                  |
| signals                                   | Think Service                    | Frontend direct, Entity 360 assembler          | Generated from A+B |
| ai_memories                               | Knowledge Service (triage)       | Frontend direct (Knowledge Hub)                | C                  |
| consolidated_memories                     | Memory Consolidator              | Frontend direct (Knowledge Hub), MCP read-only | C (approved)       |
| connectors                                | Connector Worker                 | Frontend direct                                | Setup              |
| governance_audit_log                      | Govern Worker                    | Frontend direct                                | All writes         |
| tenant_spine_config                       | Onboarding / Admin               | Normalizer S1                                  | Setup              |
| tenant_onboarding_state                   | Loader                           | Frontend direct                                | Setup              |
| normalization_errors                      | DLQ consumer                     | Admin dashboard                                | Failures           |
| policies                                  | Admin                            | Govern Worker                                  | Governance         |

### Cloudflare D1 (Edge operational)

| Table             | Who writes        | Who reads               |
| ----------------- | ----------------- | ----------------------- |
| entity_signatures | Normalizer S7.5   | Normalizer S7.5         |
| merge_candidates  | Normalizer S7.5   | Identity Resolution API |
| ai_sessions       | Knowledge Service | Triage Bot              |

### Cloudflare KV (Edge cache)

| Namespace        | Who writes       | Who reads     | TTL  |
| ---------------- | ---------------- | ------------- | ---- |
| SCHEMA_CACHE     | Normalizer S1    | Normalizer S1 | 5min |
| CONNECTOR_STATUS | Connector Worker | Gateway       | 5min |
| SIGNAL_CACHE     | Workflow Service | Gateway       | 60s  |
| RATE_LIMITS      | Gateway          | Gateway       | 60s  |
| SESSIONS         | Gateway          | Gateway       | 24h  |

### Cloudflare Queues

| Queue              | Producer                | Consumer                |
| ------------------ | ----------------------- | ----------------------- |
| PIPELINE_QUEUE     | Loader, Webhook Ingress | Normalizer              |
| KNOWLEDGE_QUEUE    | Normalizer S5/S8        | Knowledge Service       |
| INTELLIGENCE_QUEUE | Normalizer S8           | Think Service           |
| SIGNAL_QUEUE       | Think Service           | Workflow Service        |
| DLQ_QUEUE          | Any stage on max retry  | DLQ consumer → Supabase |

### Cloudflare R2

| Usage      | Who writes    | Who reads                |
| ---------- | ------------- | ------------------------ |
| File blobs | Store Service | Frontend (presigned URL) |

### Cloudflare Durable Objects

| DO             | Purpose             | Writes to Supabase?        |
| -------------- | ------------------- | -------------------------- |
| SignalStreamDO | WebSocket broadcast | No (ephemeral)             |
| PresenceDO     | User status         | No (ephemeral)             |
| HITLGateDO     | Approval state      | Yes (governance_audit_log) |

---

## INTEGRATION BEST PRACTICES

### Idempotency

- Content hash: SHA-256(tenant_id + entity_type + source + normalized_content)
- Stored in D1 entity_signatures
- Check before processing: if exists and version not newer → skip

### Retry

- 3 attempts with exponential backoff: 30s → 60s → 90s
- After 3 → DLQ_QUEUE

### Dead Letter Queue

- Full context: stage, error, payload, trace_id, timestamp, attempt count
- Written to Supabase normalization_errors
- Replayable via admin API

### Version tracking

- Monotonic version on spine.entities
- Upsert increments: version = version + 1
- Conflict resolution: highest version wins

### Trace correlation

- Every message carries trace_id (UUID)
- Flows through: Loader → Queue → Normalizer S1-S8 → Spine → Knowledge → Intelligence → Signal
- All logs and audit entries reference trace_id

---

_This is the founder's design. Entity 360 = Flows A + B + Signals. Flow C is separate governed knowledge. The Spine is clean of AI content. All code and docs must conform to this._
