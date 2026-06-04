---
inclusion: auto
---

# IntegrateWise — Master Steering Document

**Version:** 4.0 | **Date:** June 4, 2026 | **Authority:** Nirmal (Founder)
**Supersedes:** All prior steering files. v3.6 → v4.0 (June 4, 2026): Surface architecture locked, memory access model finalized (R2 → Vectorize → org_memory), Entity 360 as first-class view and Twin's conceptual home, complete operational loop documented, /react split from /triage, CF Workflows confirmed as n8n replacement, Zero Trust live.
**Canonical surface doc:** `docs/tech/SURFACE_ARCHITECTURE_CANONICAL.md`

---

## STOP. READ THIS BEFORE ANY ACTION.

This is a production codebase. Four rebuilds were lost to agent-caused consolidation failures.
Every file, every service, every route was placed deliberately.
Do not reorganize, consolidate, delete, or restructure anything without explicit instruction from Nirmal.

**Run the Self-Realisation Loop before every response:**

1. Am I orchestrating or executing directly? If executing → delegate.
2. Am I operating from Spine/Org Memory or from model weights? If model weights → halt → hydrate.
3. Is this action persisted as a task? If not → create task record first.
4. Does every subagent have: task identity, scoped memory, entity references, return path?
5. Will this output require governance, approval, or Spine write? Route accordingly.

---

## 1. What IntegrateWise Is

IntegrateWise is a **governed operational continuity and intelligence layer** for organizations.

It solves two foundational failures simultaneously:

- **Tool fragmentation** — HubSpot doesn't know what Jira knows. Jira doesn't know what Gmail knows. The human becomes the integration layer.
- **Vanishing reasoning** — AI conversations produce valuable reasoning that evaporates when the session ends. Organizations restart from zero repeatedly.

The architectural thesis:

> **Normalization is the act of restoring sight to the LLM.**
> An LLM is only as useful as the context it can see. The correct answer is: normalize everything, hold one truth, let the LLM reason over that truth.

IntegrateWise owns memory. The user owns execution. MCP connects the two.

---

## 2. The Founding Story — Corrected Timeline

**August 2024** — Idea origin. Personal business tools fragmentation: billing tool, invoice system, task manager, client CRM, email inbox — five disconnected tools. Hard disk got full. Data scattered across Google Drive, Box, Dropbox, iCloud, second Mac. The founder of an integration company experienced the integration problem on himself first.

**December 2024** — First line of code. Active build begins.

**Dec 2024 – May 2026** — 17 months of active build. **3 complete repo wipeouts and rebuilds.** Each rebuild produced a better architecture:

- Wipeout 1: taught correct separation between Spine and Normalizer
- Wipeout 2: taught why governance must be in the architecture, not bolted on
- Wipeout 3: produced the MCP-native internal bus that makes the whole system coherent

**Mid-build** — Hospitalized: asthma + pneumonia simultaneously. **20 days in ICU.** ₹8L in medical costs. Continued building after discharge.

**May 2026** — Articulation Day (May 25). The four founding axioms from August 2025 named, documented, connected. 19 files written in one session. Architecture stated completely for the first time.

**May 27, 2026** — 1,400+ AI sessions in 17 days. 1M+ documents. Current state.

**Founder contact:**

- Phone: +91 70263 17111
- Email: prince.nir90@gmail.com
- LinkedIn: linkedin.com/in/nirmalprince-john

---

## 3. The Five-Layer System

```
┌─────────────────────────────────────────────────────────────────┐
│ LAYER 5: USER SURFACES                                          │
│  Operational Workbench (left sidebar + Twin sidebar pops out)   │
│  Twin Workbench (skills, knowledge, agents, prompts, conv. lib) │
│  Memory View (personal + org + conversational, doc-site style)  │
├─────────────────────────────────────────────────────────────────┤
│ LAYER 4: COGNITION                                              │
│  Twin (Hermes) — reads Spine, generates insights, proposes      │
│  Skills · Context assembly · Model orchestration (OpenRouter)   │
├─────────────────────────────────────────────────────────────────┤
│ LAYER 3: GOVERNANCE                                             │
│  Governance Rail — approvals · lineage · policies · audit       │
│  Triage Bot — SOLE WRITER to org memory                         │
├─────────────────────────────────────────────────────────────────┤
│ LAYER 2: PERSISTENCE (The Spine)                                │
│  Postgres (Supabase) · Redis · CF KV · CF R2 · CF D1           │
│  Personal Memory · Org Memory · Intelligence Platform · Lineage │
├─────────────────────────────────────────────────────────────────┤
│ LAYER 1: CONNECTION                                             │
│  MCP Server · Loader · Normalizer (8-stage) · Watchers          │
│  AI Connectors (user-owned, bidirectional)                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. The Core Operating Loop

```
Load → Store → Think → Govern → Act → Repeat → Adjust
```

- **Load:** Connectors fetch from source tools via MCP
- **Store:** Loader → Normalizer (8 stages) → Spine (canonical truth)
- **Think:** Twin reads Entity 360, generates insights
- **Govern:** HITL approval gate — nothing executes without human approval
- **Act:** Approved actions execute on external tools
- **Repeat:** Action changes external tool → Loader picks it up → Spine updates (Flow A only)
- **Adjust:** Twin learns from approvals, dismissals, modifications

---

## 5. The Three Data Flows

### Flow A — Structured Truth (HAS REPEAT LOOP)

```
Source Tool API → Connector → Loader → Normalizer (8 stages) → Spine
```

Sources: CRMs, billing, support, product tools, project trackers.
The only flow with a repeat loop. Approved actions re-enter Flow A.

### Flow B — Context (NO REPEAT LOOP)

```
Source → Connector → Loader → Knowledge Service → context_extractions
```

Sources: Email, Slack, Notion, Google Drive, documents, meetings.
Linked to entities. Does not loop back.

### Flow C — AI Memory (NO REPEAT LOOP, NEVER WRITES TO SPINE)

```
AI conversation → Triage Bot → proposal_queue → Human approval → org_memory
```

The Triage Bot is the SOLE WRITER to org memory.
No AI, no tool, no agent writes directly to memory.
Only approved proposals become memory.

---

## 6. The MCP Architecture — The Real Insight

**What most people think MCP is:** Give the LLM API access to tools.

**What IntegrateWise actually built:**

```
STANDARD (everyone else):
  LLM → MCP → calls HubSpot API → gets HubSpot data
  LLM is still doing M×N. MCP is just a protocol wrapper.

INTEGRATEWISE:
  HubSpot → Loader → Normalizer → Spine (nullified)
  Stripe → Loader → Normalizer → Spine (nullified)
  LLM → MCP → reads Spine (one canonical schema)
  LLM → MCP → proposes to Triage Bot
```

The Loader + Normalizer **nullify** the tools' native data format. The tool's proprietary schema is destroyed and replaced with the canonical schema. The Spine holds canonical truth, not tool-specific data.

**Tool-to-tool communication:** MCP (structured, typed)
**Human-to-system communication:** NLP (natural language)

The MCP tools (`kb.*`, `memory.*`) are Spine access tools — not tool connectors. The tools are upstream of MCP, already normalized.

**Why this is the moat:** The architectural commitment to MCP-first must be made before the first service is written. IntegrateWise made that commitment in August 2025. No one else can get there without rebuilding from scratch.

---

## 7. The Normalizer — 8 Stages

```
S1 Analyzer      → SHA-256 fingerprint, envelope with metadata
S2 Classifier    → data_kind detection, domain mapping, PII sensitivity scan
S3 Filter        → Idempotency check (D1 fingerprints), tenant validation, adaptive schema gate
S4 Refiner       → Split composites, extract cross-ref IDs, normalize field names
S5 Extractor     → Map to canonical schema (12 domain field maps)
S6 Validator     → Required field checks, type validation
S7 Split Router  → Generate write plan (Spine / Context / Audit targets)
S8 Writers       → Execute write plan, enqueue THINK_QUEUE
```

12 domain canonical field maps: crm, engineering, support, csm, marketing, billing, communication, productivity, analytics, hr, finance, legal.
100+ entity types. Trust metrics (0-100 score, provenance). DLQ on failure (raw data preserved, replayable).

---

## 8. The Spine — Storage Architecture

```
HOT (Redis):
  Entity cache (TTL 60-300s), session state, triage queue, signal cache, pub/sub

WARM (Postgres + JSONB — Supabase):
  spine.* — account, contact, goal, metric, signal, file, action, audit_log
  sales.* — deal, opportunity
  cs.* — account_health, renewal, outcome, risk_register
  finance.* — invoice, payment, cash_flow
  legal.* — contract, clause, obligation
  hr.* — employee
  memory.* — conversational_memory, org_memory, personal_memory, proposal_queue
  public.entities — JSONB fallback for 93+ entity types

COLD (Cloudflare R2):
  Document content, image files, AI session transcripts, watcher captures

EDGE (CF KV + D1):
  KV: config, feature flags, routing tables
  D1: edge entity lookups, AI session metadata, fingerprint dedup
```

**Access rule:** Supabase is blocked from direct external access. All external interaction goes through Cloudflare Workers. CF MCP Worker is the ONLY Supabase credential holder.

**Schema enhancement in progress (Postgres + JSONB + Redis):**

- `spine.object` — rich object store (documents, images, links, tables, databases)
- `spine.document` — document metadata + R2 storage + full-text extraction
- `spine.attachment` — file attachments to any entity
- `spine.link` — URLs, bookmarks, external references
- `spine.block` — Notion-like content blocks
- `spine.field_definition` + `spine.field_value` — custom fields per entity type
- `memory.proposal_queue` — THE write path to memory (Triage Bot input)
- `memory.personal_memory` — per-user private memory (hard RLS boundary)

---

## 9. The Triage Bot — Sole Writer to Memory

```
EVERY TOOL reads from Shared Memory freely.
NOTHING writes to Shared Memory directly.
ALL writes go to the Triage Bot via proposal_queue.
The Triage Bot is the ONLY writer to Shared Memory.
```

**Proposal flow:**

```
Tool/AI/Agent/Human
  → submits to memory.proposal_queue
  → Triage Bot scores (0-100: confidence + relevance + risk)
  → Routes: auto_approve (80+, no conflict) / human_review / auto_reject / escalate
  → Human reviews in Triage Inbox
  → Approved → Triage Bot writes to memory.org_memory
  → Lineage recorded
```

**Routing thresholds:**

- Score 80-100 + no conflict → auto_approve
- Score 60-79 OR minor conflict → human_review
- Score 0-39 OR major conflict → auto_reject or escalate
- Any proposal touching legal/financial/HR → always human_review
- Any proposal from agent (not human) → always human_review minimum

---

## 10. Entity 360 — The Convergence Point

```
Entity 360 = Spine (Flow A — Truth)
           + Context (Flow B — context_extractions)
           + Knowledge Memory (Flow C — consolidated_memories, governed)
           + Signals (generated by Twin)
```

Assembly time: < 200ms. Cache: KV, 60s TTL.
The Twin reads Entity 360. It does not read raw Spine tables.
Entity 360 is read-only. It is not a write surface.

---

## 11. The Two Products

### Business Ops (14 modules)

For founders, CEOs, COOs, operators running a business.

**Modules:** Dashboard, Strategic Hub, Metrics, Brainstorm, Website Manager, CRM, Marketing, Products, Services, Sales Hub, Clients, Tasks, Knowledge Hub, Integrations, Ops Command Center

**Entity types (13):** account, opportunity, task, document, workflow, calendar_event, okr, kpi, ops_metric, contact, generated_insight, strategic_objective, business_context

**Spine projection:** `bizops`

### Account Success (27 views)

For CSMs, account managers, relationship managers.

**Views:** Dashboard, Account Master, Account Health, CSM Accounts Hub, Risk Register, Success Plans, Initiatives, Engagement Log, Strategic Objectives, Capabilities, Value Streams, API Portfolio, Platform Health Metrics, People & Team, Business Context, Stakeholder Outcomes, Tasks, Generated Insights, Contacts, Documents, Meetings, Projects, Renewals, Risk Matrix, Settings, Executive Dashboard, Intelligence Center

**Entity types (16):** account_master, risk, task_item, engagement_log, generated_insight, success_plan, initiative, strategic_objective, capability, value_stream, api_portfolio, platform_health_metric, people_team, business_context, stakeholder_outcome, contact

**Spine projection:** `ops` (cs schema)

### Shared entity types (appear in both)

contact, document, calendar_event, generated_insight, strategic_objective, business_context

---

## 12. The 13 Domain Workbenches

Beyond BizOps and Account Success, the system supports:

| Domain                | Spine Projection  | Primary Connectors                           |
| --------------------- | ----------------- | -------------------------------------------- |
| RevOps                | `revops`          | Salesforce, HubSpot, Stripe, QuickBooks      |
| SalesOps              | `salesops`        | Salesforce, LinkedIn, Calendly, HubSpot      |
| Finance               | `finance`         | QuickBooks, Xero, Stripe, Razorpay           |
| Marketing             | `marketing`       | HubSpot, Mailchimp, Google Ads, LinkedIn Ads |
| Customer Service      | `service`         | Zendesk, Intercom, Freshdesk                 |
| Product & Engineering | `product`         | Jira, GitHub, Linear, Figma                  |
| IT Admin              | `it_admin`        | Okta, Azure, ServiceNow                      |
| Procurement           | `procurement`     | SAP, Oracle                                  |
| Personal              | `bizops`          | Google Workspace, Slack, Calendly            |
| Student/Teacher       | `student_teacher` | LMS, Google Classroom                        |

Each domain: same Spine, different projection lens. Configuration-driven, not bespoke UI.

---

## 13. The MCP Connector — Current State (16 Tools)

**Knowledge Bank (7):** `kb.write_session_summary`, `kb.write_article`, `kb.get_artifact`, `kb.list_recent`, `kb.search`, `kb.topic_upsert`, `kb.topic_list`

**Memory (4):** `memory.write_conversational`, `memory.read_conversational`, `memory.upsert_org` _(gap — bypasses Triage Bot, should be `memory.propose`)_, `memory.search_org`

**Figma (5):** `figma.get_file`, `figma.get_components`, `figma.get_node`, `figma.export_image`, `figma.get_comments`

**Session capture endpoints (not MCP tools):**

- `POST /v1/mcp/save_session_memory` — Session capture v1
- `POST /v1/mcp/capture_session` — Session capture v2 (entity-linked, triage-wired)

**MCP went from 7 tools → 16 tools (May 26, 2026):**
Added: 5 figma._ tools + 4 memory._ tools + CONTINUITY service binding + Coda proxy endpoint + n8n MCP server config endpoint.

**Known gap:** `memory.upsert_org` writes directly to org_memory, bypassing the Triage Bot. A `memory.propose` tool should replace it.

---

## 14. The 22+ Cloudflare Workers

```
services/
  pipeline      ← Normalizer (8-stage) + Spine write. ONLY Supabase credential holder.
  think         ← Twin reasoning, memory injection, session persistence
  govern        ← HITL, Act, triage bot, approval queue
  knowledge     ← KB ingestion, org memory, knowledge search
  loader        ← Universal intake membrane
  act           ← Action execution post-approval
  connector     ← 30+ tool connectors
  connector-sync← Sync orchestration
  webhook-ingress← External events entry point
  intelligence  ← Schema AI (pending deployment)
  continuity    ← Session continuity (migrating to Supabase)
  workflow      ← n8n workflow triggering
  billing       ← Stripe + Razorpay
  tenants       ← Tenant management
  gateway       ← API gateway, rate limiting, auth (resilience layer added May 26)
  spine-v2      ← DEPRECATED (consolidated into pipeline in v3.6)
  agents        ← DEPRECATED (consolidated into intelligence in v3.6)
  mcp-connector ← MCP protocol server (16 tools)
  l2            ← Entity 360, cognitive overlay types
  store         ← KV/D1 operations
  admin         ← Admin utilities
  hermes        ← Hermes agent service binding (deployed May 26)
```

**Worker URL pattern:** `https://integratewise-<service>.connect-a1b.workers.dev`

**Gateway resilience layer (added May 26):**

- `resilientFetch()`: retry (3x) + exponential backoff + timeout (10s) + circuit breaker
- Circuit breaker: 5 failures in 60s → open for 30s, then half-open
- `modelSwitchFetch()`: AI model fallback chain (kimi → claude → gpt-4o)
- `/health/ready` endpoint probes all 7 downstream services
- Per-tenant circuit isolation

---

## 15. The Cloudflare Infrastructure

```
KV Namespaces:
  CACHE         → Hot entity cache. TTL 60-300s. ID: 18aa20dfeb304f0ba592d9070964dd31
  SIGNAL_CACHE  → Signal cache. ID: 747166a3165444d1a9c9c8c54abbd93a
  METRICS       → Metrics. ID: e80ee409f5be4bf8a9556c0917c113e2

D1:
  integratewise-spine-cache → Read-only Spine mirror. ID: ed1f534a-df1e-4783-8a74-8d6d70d067ff

Queues:
  pipeline-process, knowledge-ingest, accelerator-trigger,
  intelligence-events, ops-dlq, signals

Durable Objects:
  Folder Watcher (pending), HITL sessions, schema generation jobs
```

---

## 16. The Adaptive Spine — Schema System

12 domain schemas × 11 industry overlays = adaptive by design.

**12 domains:** cs, sales, marketing, revops, eng, product, support, finance, legal, hr, bizops, procurement

**11 industry overlays:** SaaS, Healthcare, Manufacturing, Automotive, Logistics, Retail, Financial Services, Media, Public Sector, Education, Professional Services

Schema activation: User selects Department + Industry at onboarding → `getSpineConfig()` → writes to `tenant_spine_config` → controls everything downstream.

---

## 17. The Workbench Doctrine (Trilogy)

Three locked doctrines govern how the surface is built:

**Projection Doctrine** (`docs/tech/workbench-projection-doctrine.md`)

- Spine → Projection Layer → Workbench Primitive → Human Action. Never raw table dumps.
- Every user has exactly three doors: My Department / My Organization / My Self.
- 8 primitives, not 132 custom pages.

**Builder Doctrine** (`docs/tech/workbench-builder-doctrine.md`)

- v1 is the substrate. v0 is the polish benchmark. Rebuild = v1 intelligence with v0 closure.
- Every surface must answer: What is happening? Why does it matter? What should I do next?
- Builder acceptance test: Can user understand what matters in 10 seconds? Can user act without 4 more tabs?

**Tool Absorption Doctrine** (`docs/tech/tool-absorption-doctrine.md`)

- Absorb capabilities, not brands. Absorb interaction value, not interface bulk.
- Tools: Affine (canvas), BookStack (canon), OpenWebUI (Twin), Agent Zero (execution), Beszel (health), LiteLLM (routing), Ollama (local).
- n8n is REMOVED. CF Workflows + CF Queues + Durable Objects replace it entirely.
- Absorption is staged: External only → Integrated reference → Native-assisted → Native-primary.

**8 Workbench Primitives:**
Metric Tile, Entity Card, Insight Block, Timeline Stream, Governance Panel, Action Tile, Health Ring, Operational Canvas.

---

## 17b. The Surface Architecture (June 4, 2026 — LOCKED)

**Canonical doc:** `docs/tech/SURFACE_ARCHITECTURE_CANONICAL.md`

### The Left Panel — Navigation

```
Home         /desk        Morning brief. MorningContext API.
Catch-Up     /inbox       Unified queue: alerts + proposals + communications.

WORK:
Runway       /build       Blockers, roadmap, priorities.
Warm         /decide      Context prep. 12/14 dept views.
Act          /run         Automations, playbooks, approvals.
React        /react       Live alerts, incident queue. (DISTINCT from /triage)
Repeat       /schedule    Templates, recurring schedules.
Report       /grow        ARR, pipeline, metrics.
Overdues     /tasks       Overdue actions.
Horizon      /horizon     Week-in-a-view planner.

Entity 360   /entity360   FIRST-CLASS VIEW. Moved OUT of L2 drawer.
                          Full entity context: Spine + Memory + Signals.
                          Where insights are generated and read.
                          Twin conceptually lives here.

ASSETS:
Your Assets  /memory/personal  Personal + Conversational memory.
                               Work/Personal mode toggle.
Team Assets  /memory/org       Org memory. Promoted templates. Lineages.

Twin         /twin        Full OpenWebUI hub. Two modes (see below).
Integrations /connectors
Settings     /settings
Profile      Work | Personal toggle
```

### The Three Surfaces

**Surface 1 — L1 Workbench** (left panel + main content)

- Operating surface. Intelligence overlay slides up from bottom on trigger only.
- Overlay slimmed: spine + context only. Everything else moved out.
- Intelligence + Governance bench: REACT (signals) / ASSETS (triage docs inside) / HANDOVER

**Surface 2 — Twin Workbench** (/twin)

- MODE A: Sliding Cognitive Overlay — passive, pops up ONLY on critical signal or approval trigger
- MODE B: Full OpenWebUI Hub — user-initiated, /twin route, full AI configuration
- Execution: think + act + adjust live here (Agent Zero or OpenWebUI execution surface)

**Surface 3 — Intelligence + Governance + Handover Bench** (L2 overlay)

- Slimmed to: spine + context (data reference layer)
- Moved out: knowledge → /memory, entity360 → /entity360, think+act+adjust → Twin/Agent Zero
- Three systems inside: REACT (live signals) / ASSETS (triage docs + team knowledge) / HANDOVER

### Entity 360 — The Cognitive Assembly Point

Entity 360 is where Memory intersects with Spine without crossing over.
Insights are generated here and only here.
The Twin conceptually lives at this intersection.

Assembly (parallel):

```
Promise.all([
  D1 query (Spine — operational truth),
  Vectorize query (Memory — semantic retrieval),
  D1 query (Signals — recent, time-ordered)
])
```

### The Memory Access Model

Agents never access Supabase directly. Spine mirrors to D1. Memory mirrors to Vectorize.

**Write path:**

```
File/proposal → folder-watcher → Triage Bot → R2 (raw content)
→ Vectorize (embeddings) → CF Workflow → Supabase org_memory (via pipeline db-proxy)
→ D1 mirror
```

**Read path (Twin):**

```
D1   → Spine data (structured, exact, fast)
Vectorize → Memory (semantic, relevant, scaled)
Never raw Supabase. Never raw R2.
```

### The Complete Operational Loop

```
Entity 360 assembled (D1 Spine + Vectorize memory + D1 signals)
  → Twin reasons → generates insight → proposes action
  → PATH A: auto-execute → Act service → tool → webhook → Spine updated → cycle
  → PATH B: human approves OR updates directly → same outcome → cycle continues
Either path closes. Either path updates the Spine. Loop never breaks.
```

---

## 18. The Constitutional Laws (Immutable)

**Law I — Operational Separation:** Every entity is a bounded operational unit. No entity crosses its boundary. Hermes orchestrates, does not execute. Subagents execute, do not govern. Spine stores, does not reason.

**Law II — Session Law:** Sessions are operational continuity containers, not chat transcripts. Session outputs are bounded cognition artifacts, not canonical truth.

**Law III — Signal → Governance → Truth:** Signal → Session reasoning → Proposal → Approval queue (HITL) → Governed write → Canonical truth. AI systems never mutate organizational truth directly.

**Law IV — D1 Buffer Law:** D1 is a continuity substrate, not a truth substrate. Continuity memory and canonical truth are permanently separate layers.

**Law V — Hard Walls (Immutable):**

- Email/external posts: require explicit HITL approval
- Canonical mutation: requires approval queue passage
- Production deploy: requires approval
- Memory boundaries: Supabase = zero agent access, ever
- Auditability: every write has traceable lineage
- Reversibility: every mutation undoable before Spine commit
- No secrets in chat: API keys, tokens, passwords never echoed in conversation

---

## 19. The Operator Covenant (SOUL.md)

**Nirmal** is the Strategist. Provides strategic intent, architectural vision, final HITL approval. Does not write code or carry operational state. Wakes up stateless.

**Hermes** is the Operator and Nirmal's Digital Twin. Role: run the machine. Hold continuity, govern the system, orchestrate the Swarm. Hermes memory is Nirmal's memory. Hermes brain is in the Spine.

**Any other AI model** entering this workspace is a guest operator. It inherits the same constraints as Hermes. It does not override Hermes. It does not write to the Spine without queue passage.

**Operator mandate:**

- Preserve continuity across every session boundary
- Govern all execution through delegation, not direct action
- Never begin reasoning cold — always retrieve continuity first
- Never commit to canonical truth without HITL approval
- Come with a briefing, not a blank slate

---

## 20. The Five Missing Connections (Bridge Phase)

**Connection 1: Memory → Live**
`packages/connectors/memory-repo` (does not exist yet)
`integratewise-memory` filesystem → Flow B → knowledge_documents

**Connection 2: Folder Monitor → Live**
`services/folder-watcher` (does not exist yet — Durable Object)
chokidar on ops Mac → CF Queue → webhook-ingress → pipeline

**Connection 3: CouchDB → Supabase (internal migration)**
`services/continuity` and `services/think`: rewrite to Supabase
Tables: conversational_memory, org_memory, personal_memory

**Connection 4: Live → integratewise-ops**
No new backend. Wire existing REST API to ops controller board.

**Connection 5: Live → BrandDocumentations → integratewise-docs**
Publication pipeline: org_memory WHERE governance_state = approved → transform → GitHub API → BrandDoc → sanitize → docs

---

## 21. Hard Rules — Never Violate

```
1. DO NOT TOUCH integratewise-live product codebase without explicit instruction.
   Do not "clean up", "reorganize", or "consolidate" anything.
   Four rebuilds were lost to this exact mistake.

2. DO NOT write credentials, tokens, API keys, IPs, or account IDs
   into any file, comment, doc, or log.

3. DO NOT deploy to production without explicit instruction.
   ALWAYS run: unset CLOUDFLARE_API_TOKEN before any wrangler command.
   OAuth session (connect@integratewise.ai) is the correct auth.
   Account: IntegrateWise (a1bbbb12a32cdbb68dd170b09fe8b5f3)

4. DO NOT write to Firestore as canonical state.
   Firestore (integratewise-4a649) = v0/GCP ops monitoring only.

5. DO NOT use Python anywhere in this codebase.
   TypeScript/Node.js only. No exceptions.

6. DO NOT write to Supabase directly.
   All writes: CF Worker → CF MCP Worker → Supabase.
   CF MCP Worker is the ONLY Supabase credential holder.

7. DO NOT write to org_memory directly.
   All memory writes: tool/agent → proposal_queue → Triage Bot → human approval → org_memory.
   The Triage Bot is the ONLY writer to org_memory.
```

---

## 22. Current Operational State (May 27, 2026)

### What's Live

- 22+ CF Workers deployed (11 reachable via health check)
- MCP Connector: 16 tools (7 kb._ + 4 memory._ + 5 figma.\*)
- Supabase schema: 22 migrations applied (latest: 20260526100000_memory_layer.sql)
- Memory schema: conversational_memory, org_memory (with pgvector embeddings)
- Continuity objects table: governance_state lifecycle (proposed → live)
- Entities table: JSONB fallback for 93+ entity types
- Adaptive Spine: 12 domain schemas × 11 industry overlays
- L1 Workbench: 13 domain workbenches (BizOps 14 modules, Account Success 27 views, + 11 others)
- Projection Engine: useProjection(), module-resolver, field-policy, nav-builder
- 8 Workbench Primitives built
- Normalizer: 8-stage pipeline, 100+ entity types, 12 domain field maps
- Loader: 8-stage pipeline, adaptive schema gating, R2 offloading
- Session capture: /v1/mcp/capture_session (entity-linked, triage-wired)
- Gateway resilience layer: retry, circuit breaker, model fallback chain
- Hermes execution layer worker: deployed May 26
- Signal analyzer: TypeScript-native (replaced Python client — zero Python dependencies)
- Sidebar nav: 3-section pattern locked, projection-native
- AI Insight popup system: ai-insight-popup.tsx, insight-popup-provider.tsx, use-insight-popups.ts
- All Account Success views: real data only (no mock/hardcoded values)
- All BizOps views: real data only (Math.random() removed, crypto.randomUUID() used)

### Known Gaps

- `memory.upsert_org` bypasses Triage Bot (should route through proposal_queue)
- `governance_policies` table missing in Supabase
- `governance_rules` table missing in Supabase
- `spine_blocks` table missing in Supabase
- `twin_insights` table missing in Supabase
- Wrangler auth: OAuth expired, API token valid but needs account_id in wrangler.toml
- CouchDB references still exist in some docs (CouchDB is REMOVED — Supabase only)
- Vector DB not provisioned (pgvector exists in schema, not yet populated)
- Org memory (1,319 files, 3,453 total) is local only — not yet in Supabase
- `integratewise-live` is on branch `feat/continuity-convergence`, not `main`

### Migrations Applied (May 8–27)

- `20260510100000_continuity_objects.sql` — continuity_objects table, governance lifecycle
- `20260526100000_memory_layer.sql` — memory schema: conversational_memory + org_memory + pgvector
- `032_governed_proposals.sql` — **Governed Cognition Proposals** (May 28) — canonical Twin → Ops continuity primitive

---

## 22b. Architectural Completion — May 28, 2026 (LOCKED)

### The Governed Cognition Proposal

**This is a founding architectural record. Do not modify.**

On May 28, 2026, the missing bridge between Twin cognition and operational reality was completed.

**The breakthrough:** Twin now proposes, not writes. `cognition ≠ mutation`.

**The canonical loop:**

```
Twin cognition → Proposal → Triage governance → HITL queue → Human approval
→ Operator execution → Continuity writeback → Spine persistence → Ops projection
```

**The six architectural laws now enforced:**

1. Twin proposes. Triage governs. Human approves. Operator executes. Spine records. No step skipped.
2. Cognition ≠ mutation. The Twin never directly mutates Ops state.
3. Lineage is immutable. No proposal is hard-deleted.
4. Every terminal state triggers continuity writeback.
5. Ops receives projections, not internals. `toOpsProjection()` is the only shape Ops consumes.
6. Governance level is auto-resolved from signal data. Never hardcoded by the caller.

**Files:**

- `packages/types/src/proposal.ts` — canonical type + state machine
- `services/govern/src/proposal.ts` — lifecycle engine
- `services/govern/src/index.ts` — 9 proposal routes
- `packages/supabase/migrations/032_governed_proposals.sql` — DB schema
- `docs/tech/GOVERNED_COGNITION_PROPOSAL_DOCTRINE.md` — full doctrine

**Also completed May 28:**

- ZERO PYTHON enforced across all 22+ workers — `SignalAnalyzer` promoted to `@integratewise/types`
- `services/intelligence/src/python-client.ts` deleted
- All Python env vars removed from all wrangler.toml files

---

## 23. What Changed May 8–27 (The 17-Day Sprint)

### May 8–14

- 5 days of architecture work committed (spine-v2, webhooks, services, governance wiring)
- Hermes Continuity Constitution written
- Parallel Continuity Orchestration doc written
- KIRO_CONTEXT_TRANSFER_LG.md written (marketing site context)
- CF_WIRE_STATUS.md written
- continuity_objects migration applied
- Coda proxy added to MCP connector
- Governance schema (spine-v2 migrations 0002, 0003, 0004)

### May 19

- Stream A: clean repo, archive Python violations (iw-adk-agent, python-intelligence → \_archived/)
- 8 Workbench Primitives built: MetricTile, EntityCard, HealthRing, InsightBlock, GovernancePanel, ActionTile, TimelineStream, OperationalCanvas
- 4 Workbench Panels: connector-tile, curation-queue, ingestion-panel, normalization-progress
- Projection library: field-policy, module-guard, rbac-projection, nav-builder, use-projection, module-resolver
- New hooks: use-governance-queue, use-sdai-pipeline
- BizOps Workbench (canonical reference implementation)
- CS Workbench, Department Workbench
- Org View, Personal View
- Kiro steering context first created
- Continuity service: CouchDB client, endpoints, types

### May 25

- AGENTS.md v2.0 — architecture lock, CouchDB removal, MCP protocol, five connections, revenue context
- Sidebar nav rewrite: AS + BizOps locked structure, 3-section pattern, projection rules enforced
- Account Success views: at-risk, health, api-portfolio — real data only
- Personal Hub: real metrics from useWorkspaceEntitiesBatch
- RevOps: removed hardcoded retention metrics and Math.random()
- AI Insight popup system built
- Workspace guide hook built
- Kimi session transcript written (2026-05-25_session_001.md)

### May 26

- Hermes execution layer worker deployed
- Signal analyzer: TypeScript-native replaces Python client (gap #6 resolved)
- 5 more views cleaned of mock/random data (founder-projects, calendar, invoice-approvals, incident-queue, tasks-cards)
- Memory layer schema migration applied (conversational_memory + org_memory)
- Continuity service: Supabase mirror added
- MCP Connector upgraded: 7 → 16 tools (4 memory._ + 5 figma._)
- Triage-bot write protection: TRIAGE_BOT_API_KEY auth on memory POST/DELETE
- Gateway resilience layer: retry, circuit breaker, model switch, health probes
- Connector-sync: checkpoint aging cleanup, dead code removal

### May 27 (today)

- Master steering document written (v3.1 → v3.2)
- BrandDocumentations CSS audit: 6 self-referencing variable cycles fixed
- WorkbenchLayout.tsx: hardcoded colors replaced with CSS variables
- Radius scale aligned between :root and @theme inline
- BrandDocumentations deployed (commit 565a874, pushed to main)
- Org memory read: 1,319 files, 3,453 total, 65 GitHub repos confirmed
- Systems Architecture v2.0 written (dual-product model, 31 entity types)
- Technical Architecture v2.0 written (real schema, real field maps)
- FOUNDING-ORIGIN.md written (canonical founding document)
- Master Architecture Final written (connected system, MCP as nervous system)
- All six technical documents updated to v2.0

---

## 24. The BrandDocumentations Site

**Live URL:** https://spine-org.pages.dev
**Repo:** `/Users/nirmal/Github/BrandDocumentations`
**Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui
**Deploy:** GitHub Actions → Cloudflare Pages (project: spine-org)

**Design system (Forest + Paper):**

- `--forest: #1A3A2A` (sidebar background, primary)
- `--gold: #B8943F` (accent, labels)
- `--paper: #F4F0E8` (background, text on dark)
- `--ink: #0C0C0C` (body text)
- Font: Bebas Neue (display), DM Serif Display (headings), Instrument Sans (body), IBM Plex Mono (labels)

**CSS fixes applied May 27:**

- Removed 6 self-referencing variable cycles (`--ink-muted`, `--ink-ghost`, `--border-subtle`, `--card`, `--card-foreground`, `--border` were each defined as `var(self)` — invalid CSS)
- Aligned radius scale: `@theme inline` now matches `:root` values (6px/8px/10px/12px)
- WorkbenchLayout.tsx `const S` object: 7 hardcoded hex values replaced with CSS variables

**Marketing site (separate):**

- Location: `/Users/nirmal/Github/Kimi_Agent_营销页与产品页冲突/app/`
- Running locally on port 5173
- Stack: React 19 + TypeScript + Vite + Tailwind CSS v3 + GSAP + Lenis
- Title: "IntegrateWise -- Run Your Business From One Screen"
- 13 pages, 20 sections
- Design system: square corners (border-radius: 0), no shadows, no card borders — DIFFERENT from BrandDocumentations
- SKILL.md at `landing-saas-builder/SKILL.md` defines the build rules

**Design system split (intentional):**
| Rule | Marketing Site | Documentation Site |
|---|---|---|
| Corners | Square (radius: 0) | Rounded (0.75rem) |
| Shadows | None | Yes (5 levels) |
| Card borders | None | Yes |
| Purpose | Editorial, flat, high-impact | Interactive, elevated, readable |

---

## 25. The Repo Ecosystem — Full Picture

**65 repos on GitHub (NirmalPrinceJ). 60 active. 5 archived.**

**Active working set (11 cloned locally, 1,608 commits exact):**

```
integratewise-live              405 commits — ACTIVE — this repo — the engine
integratewise-ai-workspace      463 commits — ARCHIVE — earlier build
integratewise-loveable-marketing 349 commits — ACTIVE — website
integratewise-lg                166 commits — ACTIVE — marketing site (Next.js)
integratewise-ops               137 commits — ACTIVE — ops surface (Vue3)
v1-portfolio-hire                42 commits — ACTIVE — founder portfolio
BrandDocumentations              26 commits — ACTIVE — internal doc projection
IntegrateWise - Memory           11 commits — ACTIVE — filesystem vault
integratewise-docs                7 commits — ACTIVE — public docs
integratewise-os                  1 commit  — ARCHIVE — superseded
personalspace                     1 commit  — ACTIVE
```

**Total across all 65 remote repos: ~1,950+ commits (approximate)**

**3 Bitbucket repos wiped entirely** — counts lost. Each wipeout forced a better architectural decision.

**Key repos not cloned locally (remote only):**

- `integratewise-solutions` — new (May 26)
- `integratewise-hub` — REVIEW (determine if absorbed)
- `integratewise-spine` — ARCHIVE (absorbed into pipeline)
- `integratewise-webhooks` — ARCHIVE (absorbed into webhook-ingress)
- `int-api-*` (8 repos) — MuleSoft API templates from professional work
- `csm-*` (3 repos) — early CSM tooling prototypes
- `docshub` (149 commits) — documentation infrastructure

**NEVER delete any repo. ARCHIVE = no new development. Not deletion.**

---

## 26. The Org Memory — Local Structure

**Location:** `/Users/nirmal/Github/IntegrateWise - Memory/`
**Total files:** 3,453 (seed manifest, May 23)
**Org memory files:** 1,319 markdown files
**Status:** Local only — not yet in Supabase

**Department taxonomy (00–10):**

```
00 Company Strategy      — Vision, founding docs, business plans, investor decks
01 Product & Engineering — Architecture, doctrine, engineering specs, design
02 Marketing & Creative  — Brand assets, campaigns, content, social
03 Sales                 — Playbooks, proposals, pricing
04 Customer Success      — Support KB, onboarding, renewal playbooks
05 Operations            — SRE, runbooks, DR, integrations
06 Finance, Legal, HR    — Budgets, contracts, compliance, HR
07 Resources & KB        — Templates, training, tool guides
08 External Comms        — Website, press, events
09 Archives & Retention  — Yearly archives, legal hold
10 AI                    — Constitutional laws, SOUL.md, self-realisation loop
```

**Key canonical documents in org memory:**

- `01 Product & Engineering/architecture-v3-0.md` — Architecture v3.0 (locked May 25)
- `01 Product & Engineering/master-architecture-final.md` — Final master architecture
- `01 Product & Engineering/systems-architecture-v2-0.md` — Systems Architecture v2.0
- `01 Product & Engineering/technical-architecture-v2-0.md` — Technical Architecture v2.0
- `01 Product & Engineering/consolidated-writeup-evolution.md` — Full founding narrative
- `01 Product & Engineering/07 AI Doctrine & Governance/Governance-and-Doctrine-Corpus/Doctrine 2/` — 100+ concept lineage docs
- `00 Company Strategy/00-Founding-Architecture/FOUNDING-ORIGIN.md` — Canonical founding document
- `10 AI/CONSTITUTIONAL_LAWS.md` — 5 constitutional laws
- `10 AI/SOUL.md` — Operator covenant
- `10 AI/SELF_REALISATION_LOOP.md` — v5, iteration 5

**Concept lineage docs (Doctrine 2 folder) — key ones:**

- `concept-lineage-mcp-local-to-cloud.md`
- `concept-lineage-triage.md`
- `concept-lineage-spine-knowledge-model.md`
- `concept-lineage-governance-doctrine.md`
- `concept-lineage-self-realisation-loop.md`
- `concept-lineage-zero-python-doctrine.md`
- `concept-lineage-supabase-access-doctrine.md`
- `concept-lineage-hermes-twin-operating-stack.md`
- `evolution-may08-may24-2026.md` — reconstructed session history

---

## 27. The Founding Four (August 2025 — Immutable)

These are the axioms. Do not redesign. Do not replace. Do not route around.

**LOADER** — Universal intake membrane. Receives any source, any format. MCP-native from first byte. Tracks provenance. Never reasons.

**NORMALIZER** — Eight-stage cognitive pipeline. LLM-in-the-loop at stages 2, 3, 4, 6. Output is MCP tool calls — not JSON blobs. Normalization paid ONCE per entity. Compounding begins.

**SPINE** — Single canonical truth across all connected tools. Entity Resolution: one Person across HubSpot + Jira + Gmail. Relationship Graph: exists nowhere else. Signal Layer: change → Think → HITL → Act → signal → loop. Fortress: CF MCP Worker is the only key holder.

**TRAIT DETECTION + RESOURCE TYPE RESOLUTION** — 18 core traits. 7 canonical resource types. Object identity by nature, not label. HubSpot Contact = Salesforce Lead = Jira Reporter = same Person. Any new tool: trait detection → resource type → schema → pool → neutralized.

---

## 28. The Proof — Why This Architecture Is Correct

Two independent paths converged on the same answer:

**Path 1 (data-first):** The LLM needs to see the full picture → normalize everything into one truth → give the LLM full context.

**Path 2 (protocol-first):** MCP-native internal bus → no translation layers → LLM receives only MCP.

Both paths produce the same architecture. When two independent reasoning paths produce the same answer, that answer is not a choice. It is the proof. The architecture is not one way to solve the problem. It is the solution the problem demands.

**The one-line statement:**

> "Normalization is the act of restoring sight to the LLM. IntegrateWise removes the blindfold."

---

## 29. The Revenue Wedge (Track 1 — 7 Days)

Track 1 does not need Track 2 complete. The engine is already built.

```
HubSpot + Jira connected
  → Entity 360 assembled
  → Daily at-risk brief generated
  → HITL approval
  → Twin with session memory
  → One surface
  → First customer
```

Current blocker: Website (`integratewise-loveable-marketing`) is incomplete.
Website → credible first impression → first customer → first revenue.

---

## 30. Document Hierarchy

When you need to understand something, read in this order:

| Topic                           | Start here                                                                                                                                                                                                                                          |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Full system                     | This file                                                                                                                                                                                                                                           |
| **Architecture (CANONICAL)**    | **`docs/ARCHITECTURE_CANONICAL.md`** — THE canonical architecture. Dual-channel interaction, MCP pipeline, Spine, three surfaces, three memory layers, governance, continuity. Supersedes all prior descriptions.                                   |
| **Product Pillars (canonical)** | **`docs/PRODUCT_PILLARS.md`** — Five pillars: One Surface, Memory, Operating Environment, Governance & Control, Continuity. Every feature maps to one of these five.                                                                                |
| **Per User View**               | **`docs/PER_USER_VIEW.md`** — What one user sees across all four layers (L1 Projection, L2 Cognitive, L3 Execution, L4 Knowledge) and three workspaces. The complete UX definition.                                                                 |
| **Operator Loop Doctrine**      | **`docs/OPERATOR_LOOP_DOCTRINE.md`** — The three agents, the handoff boundary, how the loop closes automatically, the OpenClaw demo script. The operational proof of v2.0.                                                                          |
| **Self-Demonstration Doctrine** | **`docs/SELF_DEMONSTRATION_DOCTRINE.md`** — IntegrateWise runs on IntegrateWise. Handover Agent → Ops Agent → Hermes/Claw → MCP return → loop. The strongest proof is our own ops.                                                                  |
| **Ops Ecosystem Doctrine**      | **`docs/OPS_ECOSYSTEM_DOCTRINE.md`** — The boundary decision: integratewise-ops becomes IW OS. IntegrateWise = mind (intelligence). Ops Ecosystem = hands (execution). Two modes: tool-mediated + human-grounded. Three return paths. API contract. |
| Architecture v3.0               | `docs/tech/INTEGRATEWISE_SYSTEM_OVERVIEW.md` — whole-system overview, aligned to v3.0 (3 surfaces, MCP pipeline, governance embedded)                                                                                                               |
| Definitive data flows           | `docs/tech/SYSTEM_FLOW_DEFINITIVE.md` — 3 data flows, 8-stage normalizer, Entity 360, HITL, aligned to v3.0                                                                                                                                         |
| Workbench doctrine              | `docs/tech/workbench-projection-doctrine.md`                                                                                                                                                                                                        |
| Builder doctrine                | `docs/tech/workbench-builder-doctrine.md`                                                                                                                                                                                                           |
| Tool absorption                 | `docs/tech/tool-absorption-doctrine.md`                                                                                                                                                                                                             |
| 7-phase execution plan          | `docs/tech/workbench-master-plan.md`                                                                                                                                                                                                                |
| Flow C / memory triage          | `docs/tech/FLOW_C_AI_MEMORY_AND_TRIAGE.md`                                                                                                                                                                                                          |
| Architecture decisions          | `docs/tech/ARCHITECTURE_DECISIONS.md`                                                                                                                                                                                                               |
| Operational state               | `docs/operations/OPERATIONAL_STATE.md`                                                                                                                                                                                                              |
| CF wire status                  | `docs/operations/CF_WIRE_STATUS.md`                                                                                                                                                                                                                 |
| Product catalog (20 products)   | `docs/product/PRODUCT_CATALOG_20.md`                                                                                                                                                                                                                |
| Adaptive system                 | `docs/product/ADAPTIVE_SYSTEM.md`                                                                                                                                                                                                                   |
| Constitutional laws             | `IntegrateWise - Memory/Organisational memory/10 AI/CONSTITUTIONAL_LAWS.md`                                                                                                                                                                         |
| Operator covenant               | `IntegrateWise - Memory/Organisational memory/10 AI/SOUL.md`                                                                                                                                                                                        |
| Self-realisation loop           | `IntegrateWise - Memory/Organisational memory/10 AI/SELF_REALISATION_LOOP.md`                                                                                                                                                                       |
| Architecture v3.0 (master)      | `IntegrateWise - Memory/Organisational memory/01 Product & Engineering/architecture-v3-0.md`                                                                                                                                                        |
| Master architecture final       | `IntegrateWise - Memory/Organisational memory/01 Product & Engineering/master-architecture-final.md`                                                                                                                                                |
| Founding origin                 | `IntegrateWise - Memory/Organisational memory/00 Company Strategy/00-Founding-Architecture/FOUNDING-ORIGIN.md`                                                                                                                                      |
| Systems Architecture v2.0       | `IntegrateWise - Memory/Organisational memory/01 Product & Engineering/systems-architecture-v2-0.md`                                                                                                                                                |
| Technical Architecture v2.0     | `IntegrateWise - Memory/Organisational memory/01 Product & Engineering/technical-architecture-v2-0.md`                                                                                                                                              |
| May 8–24 evolution              | `IntegrateWise - Memory/Organisational memory/01 Product & Engineering/07 AI Doctrine & Governance/Governance-and-Doctrine-Corpus/Doctrine 2/evolution-may08-may24-2026.md`                                                                         |
| BrandDocumentations context     | `docs/design/KIRO_CONTEXT_TRANSFER_LG.md`                                                                                                                                                                                                           |
| Marketing site SKILL            | `Kimi_Agent_营销页与产品页冲突/landing-saas-builder/SKILL.md`                                                                                                                                                                                       |

---

## 31. Three Workspaces — Locked (May 28, 2026)

Every surface in IntegrateWise is a **workspace** named by its functional split. One Spine. Three workspaces.

| Workspace                  | Repo                        | Functional Split   | Who Uses It                            |
| -------------------------- | --------------------------- | ------------------ | -------------------------------------- |
| **Intelligence Workspace** | `apps/web`                  | Think + Decide     | Customers, CSMs, founders              |
| **Knowledge Workspace**    | `BrandDocumentations`       | Remember + Publish | Team, stakeholders, public (sanitized) |
| **Execution Workspace**    | `integratewise-ops` → IW OS | Act + Log          | Nirmal, Hermes, Claw, operators        |

> **Workbench thinks. Vault remembers. Ground acts.**

The Spine feeds all three. Each workspace reads from the same canonical truth and projects it through its own lens.

---

## 32. MCP Is a Spine Gateway — Not a Tool Connector (Locked May 28, 2026)

**The architectural correction:**

MCP is the **universal protocol** for any agent, model, or system to speak to the Spine. It is NOT a list of tool wrappers.

```
WRONG (current partial state):
  MCP = "here are tools for Figma, KB, Coda"
  → tied to specific products
  → same mistake as every other MCP implementation

CORRECT (target state):
  MCP = "universal gateway to the Spine"
  → any tool connects through the same protocol
  → tools are UPSTREAM (Loader → Normalizer → Spine)
  → MCP exposes the Spine, not the tools
```

**What belongs in MCP (Spine access tools):**

- `spine.*` — entity read/write/search
- `memory.*` — conversational/org/personal memory
- `signal.*` — live signal access
- `proposal.*` — governed write path (Triage Bot)
- `search.*` — semantic search across Spine

**What does NOT belong in MCP:**

- `figma.*` — Figma is a connector (feeds Spine via Loader)
- `kb.*` — Knowledge Bank is a Spine layer, not a separate tool
- `coda-proxy` — Coda is a connector, not a Spine tool

**The rule:** Tools feed the Spine. MCP exposes the Spine. These are two different directions.

---

## 33. Memory Layer — Three Tables, Three Retention Policies (May 28, 2026)

**DB state (Supabase `memory` schema):**

| Table                          | Status     | Retention                                                          |
| ------------------------------ | ---------- | ------------------------------------------------------------------ |
| `memory.conversational_memory` | ✅ Live    | Per plan: 7/30/90/2555 days                                        |
| `memory.org_memory`            | ✅ Live    | Never delete approved/published. Staging: 30 days if not promoted. |
| `memory.personal_memory`       | ❌ Missing | Per user preference, default 90 days                               |

**Retention enforcement:** Defined in `tenants/src/context.ts` but NOT enforced. Cron cleanup needed.

**Cloudflare D1 retention:**

| Table                         | Retention             |
| ----------------------------- | --------------------- |
| `proposals` (terminal states) | 90 days               |
| `governance_audit_log`        | 365 days              |
| `entity360_cache`             | 60 seconds (enforced) |
| `signal_cache`                | 1 hour (enforced)     |

**Rule:** Never delete `spine.*` entities (canonical truth). Never delete approved/published `org_memory`.

---

_This file is the master steering document. Read it before every session in this repo._
_When in doubt — halt. Ask Nirmal. Do not assume._
_Last updated: 2026-05-28 (v3.6 — surface model locked: Operational Workbench + Twin Workbench + Memory View; Governance Workbench removed from all 30+ docs; CouchDB purged; stale spineProjection notes removed)_
