# IntegrateWise OS Architecture Overview

> **Source of Truth**: This document + `CLAUDE.md`
> **Architecture Version**: v3.6 (LOCKED)
> **Philosophy**: Workspace-First Cognitive Operating System
> **Last Updated**: March 2026

IntegrateWise OS is organized into four distinct layers (L0 to L3) that separate operational truth from cognitive intelligence and human work surfaces.

---

## Infrastructure Split (Sacred Rule)

**Supabase is the ACTUAL DB (source of truth):** auth, profiles, spine schema/observations, entities, actions, audit_log, decision_memory, extraction_feedback, connector tokens, normalization_errors.

**Cloudflare is the OPS DB (operational/edge):** D1 for analytics (conversion_events, funnel_sessions, daily_aggregates), KV for rate limits/session state, R2 for raw files, Queues for pipelines, Vectorize for embeddings.

**Supabase project:** `hrrbciljsqxnmuwwnrnt.supabase.co`
**App domain:** `https://app.integratewise.ai`
**Marketing:** `https://integratewise.ai` (separate repo)

---

## The Canonical Model (L0 → L3)

### Layer Summary

* **L0 — External Reality**: External systems (CRM, Email, Slack) + onboarding + auth.
* **L1 — Workspace Layer**: Pure human work surface (Tasks, Goals, Docs). No AI noise.
* **L2 — Cognitive Layer**: Intelligence, reasoning, and evidence-grounded AI agents.
* **L3 — Platform Layer**: Supabase (actual DB) + Cloudflare Workers (ops), governed services.

Everything converges through evidence — but nothing collapses into a single blob.

### Canonical Layer Flows

Three flows define how layers interact:

| Flow | Meaning | Examples |
| ---- | ------- | -------- |
| **L0 → L1** | External reality and onboarding feed the workspace. | Signup → Auth (Supabase PKCE) → onboarding (role, connectors, hydration) → user lands in L1. Connectors + pipeline populate Spine → L1 projections/views (dashboard, modules). |
| **L0 → L3 → L0** | External events hit the platform and the result returns to the entry point. | OAuth callback (L0) → Gateway → Tenants (L3) → token stored in Supabase → redirect back to app (L0). Webhook from CRM (L0) → L3 ingestion → pipeline → L3 stores data; L0 hydration/UI state updates. |
| **L1 → L2 → L3** | Workspace actions go through the cognitive layer to the platform. | User in L1 opens Evidence or Pending Review → L2 (cognitive UI) → L3 (BFF, Think, Govern). Read: L1 requests data → L2 (signals, situations, overlay) → L3 (Think, Spine, Knowledge) → response to L2 → L1. Approve/Reject in L2 → L3 (Govern, Act queue, audit). |

* **L0 → L1**: Entry and data readiness into the workspace (one-way into L1).
* **L0 → L3 → L0**: Round-trip through the platform (auth, webhooks, callbacks).
* **L1 → L2 → L3**: User work and intelligence; L2 is the cognitive surface, L3 is the backend.

### Core Data Flows

* Flow A — Structured Truth (SSOT / Spine): Tools → Loader → Normalizer (8 phases) → Store → Spine → Workspace
* Flow B — Unstructured Context (Docs / Slack / Email): Content → Loader → Normalizer → Context Store → Spine → Extract → Knowledge Space
* Flow C — AI Memory (Chats via MCP): AI Chats → AI Connector & MCP → Triage Bot → Session Summary → Update & every decision → Workspace

### Core Cognitive Layers

* MCP Connector — structured AI ↔ OS write bridge (governed)
* Think Layer — insight + proposal generation (read-only)
* Act Layer — governed execution engine (write path)
* Adjust Layer — correction + learning loop
* Governance Layer — identity, permissions, policy, audit, vault
* Workspace Layer (L1) — user operating surface (work-first)

---

## Actual Flow (End-to-End)

```
① Landing → Sign up / Login → Auth (Supabase PKCE) → Onboarding Phase
② Onboarding → Who / Why → Profile & Schema Selection → Adaptive Spine & Profile
③ Connectors (HubSpot, Salesforce, Airtable, Coda, Notion, Gmail, Outlook, file uploads)
       ↓ (Flow A, Flow B, Flow C)
   AI Loader / AI Normalizer (8 Phases)
       ↓
   Adaptive Spine → User Credentials → Cloudflare (for ops) ← Store → Supabase (actual DB)
       ↓
   Workspace Layer (L1)
       ↓
   Cognitive L2: Think / Act / HITL / Govern / Configure / Adjust
```

---

## Technology Stack

### Frontend

* Vite + React 18 SPA (React Router)
* TypeScript
* Tailwind CSS v4
* Radix UI (headless components) + Lucide icons
* Command UI (⌘K) + multi-workspace navigation

### Compute & Orchestration (Cloudflare)

* Cloudflare Workers (service plane)
* Durable Objects: HITLGate, SignalStreamDO, PresenceDO, RoomDO, MemoryConsolidator
* Cloudflare Queues (async pipelines)
* Cloudflare Workflows (durable long-running orchestration)

### Actual DB — Supabase PostgreSQL (Source of Truth)

* Auth (PKCE, Google SSO, GitHub SSO)
* Profiles, tenants, workspaces
* Spine: entities, relations, audit history, observations
* Actions, action_proposals, decision_memory
* Connectors (OAuth tokens, status)
* Audit log, extraction_feedback
* Normalization errors (DLQ)
* Knowledge metadata

### Ops DB — Cloudflare (Edge/Operational)

* D1 — analytics (conversion_events, funnel_sessions, daily_aggregates), spine read-cache
* R2 — raw files, artifacts, extracted representations
* Vectorize — embeddings + semantic retrieval index
* KV — rate limits, session state, feature flags, config

### Secrets

* Doppler (189+ secrets) — syncs to Workers and local dev
* `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` in every Worker via Doppler
* Frontend: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

---

## Product Truth Statement

### Phase 1 (Shipped)

* L0 onboarding + hydration buckets
* L1 workspace + bag modules (Pure View)
* L2 overlay shell + Evidence + Intelligence Overlay + minimal Governance/Config
* L3 services: Auth (Supabase), Tenants, Spine (Supabase PG), Store, Loader, Normalizer, Knowledge (Vectorize), Views, Evidence, Govern
* Analytics: GA4 + Mixpanel + conversion points
* SEO: structured data, Open Graph, canonical links

### Phase 2 (Current)

* AI session memory plane (Spaces, Sessions, Summaries, Consolidation)
* MCP writes + Agent proposals
* Workflows + Approvals + Act execution
* Think Layer signals engine
* Analytics backend (D1 + BFF Worker)
* Real-time stream (SignalStreamDO, WebSocket/SSE)
* Flow C context-to-truth backend
* Pipeline hardening (structured error codes, stage metrics)

### AI Inference (policy-driven)

* Workers AI for edge inference
* OpenAI + Anthropic via AIMasterConnector (packages/connectors/src/ai/)
* Brainstorm (Claude via OpenRouter) in Think service
* Used only through governed services; never bypassing policy/audit

---

## Layer 1 — Workspace OS Layer (User Operating Surface)

### Purpose

The primary working environment. Not AI-first. Work-first.

### Responsibilities

* Daily work surfaces: tasks, meetings, docs, projects, accounts, pipeline, risks
* Entity workspaces (Account/Project/Deal/Ticket/Person)
* Action center + approvals
* Execution logs + status
* Intelligence surfaces woven into work UI (without turning the UI into "a chatbot")

### Data Sources (Read)

The workspace reads through the unified read plane:

* Spine (Flow A) — truth entities/relations/timelines (Supabase PostgreSQL)
* Knowledge (Flow B) — documents + retrieved context (Vectorize + R2)
* Memory (Flow C) — summaries + decisions + user preferences (Supabase)
* Signals/Think outputs — situations, anomalies, risk flags
* Audit/Evidence — provenance and lineage (Supabase audit_log)

### Writes (User-driven only)

Users can write:

* entity edits (through governed mutation services)
* approvals / rejections
* corrections / overrides
* annotations / confirmations

The workspace never writes directly to Knowledge or Memory.
All writes are routed through the correct service boundary for governance + audit.

### Cognitive UI Surfaces (inside L1)

* Intelligence Overlay — Think, HITL Queue, Spine View, Govern View
* Evidence Drawer — "Reasoning lineage" for any insight/proposal/action
* Signal Strip — real-time event ticker from connected tools
* ⌘K Command Palette — global search across Truth + Context + Knowledge

---

## Flow A — Truth & Signal Plane (Operational SSOT)

### Purpose

Normalize real-world operational activity into canonical structured truth.

### A1 — Edge Gateway (Ingress)

Responsibilities:

* webhook ingestion
* signature verification
* tenant resolution
* idempotency enforcement
* rate limiting + abuse protection (KV-backed, per-route limits)

Input: CRM, support, billing, product analytics, calendar, comms streams.
Output: A normalized Event Envelope with tenant + scope + provenance fields.

### A2 — AI Loader + AI Normalizer (8-Stage Pipeline)

The 8 stages in `services/loader/src/pipeline-stages.ts`:

1. **Analyzer** — classify incoming data shape
2. **Classifier** — detect PII sensitivity (email, phone, SSN patterns)
3. **Filter** — deduplication via D1 fingerprints (tenant-scoped)
4. **Refiner** — schema mapping → canonical model
5. **Extractor** — pull entities, relations, signals
6. **Validator** — validate against Spine schema
7. **Sanity Scan** — cross-reference consistency
8. **Sectorizer** — route to correct Spine sector/domain

Each stage emits structured error codes (`PIPE_S1_001`, etc.) and timing metrics to METRICS KV.

### A3 — Adaptive Spine (Canonical Truth Store)

**Storage: Supabase PostgreSQL** (D1 is read-cache only)

Responsibilities:

* SSOT entities + relations
* state history + timelines
* relationship graph
* signal logs (raw + normalized)
* adaptive schema registry (`spine_field_observations`, `spine_completeness`)

Write Rules — only written by:

* Normalizer service (pipeline output)
* Act layer (governed execution only)

Every write must include:

* origin_context_id
* actor_id + actor_type (human/agent)
* evidence pointers when applicable

### A4 — Signal Layer

Derived signals:

* anomalies
* threshold breaches
* lifecycle transitions
* churn/expansion markers
* risk flags

Feeds the Think layer. Never directly executes actions.

---

## Flow B — Knowledge & Context Plane (Unstructured → Retrievable Context)

### Purpose

Turn unstructured artifacts into searchable, evidence-grounded context.

### B1 — Document Ingestion

Sources:

* PDFs, docs, contracts, notes
* email exports
* meeting transcripts
* uploads via workspace
* synced connectors

### B2 — Processing Pipeline

Responsibilities:

* parsing + extraction
* chunking
* embedding
* structure detection
* metadata + entity linking

Stores:

* raw in R2
* metadata in Supabase (knowledge tables)
* vectors in Vectorize

### B3 — Hierarchical Chunking (Anti-fragmentation)

Each chunk stores:

* chunk text
* local summary
* section summary
* document summary
* parent/child linkage
* anchors to original document offsets

This prevents "RAG drift" and improves provenance.

### B4 — Knowledge Bank

Responsibilities:

* semantic retrieval
* evidence bundling
* topic organization
* entity linking

Read by:

* Think Layer (context builder)
* Evidence Drawer (provenance + lineage)

Rule: Knowledge Bank does not mutate Spine. It is context, not truth.

---

## Flow C — AI Memory (Chats via MCP)

### Purpose

Capture AI chat sessions via AI Connector & MCP → Triage Bot → Session Summary → Supabase + Knowledge Bank.
Persist as structured, queryable memory linked to SSOT entities via `entity_id`.

### C0 — Spaces (where memory lives)

Memory is always written into a Space:

* Personal Space
* Team Space
* Account Space
* Project Space
* Topic/Subtopic Space

All sessions have:

* tenant/workspace/user identity
* scope references (account_id/project_id/etc.)
* topic/subtopic
* time range
* evidence links

### C1 — AI Connector & MCP (Ingress for AI writes)

Responsibilities:

* receive AI tool writes
* schema validate
* identity bind (no anonymous writes)
* capability check (RBAC + policy)
* write session summaries + memory objects
* create origin_context_id and evidence pointers

Rejects:

* unauthenticated/anonymous writes
* out-of-scope writes
* privileged mutation attempts

### C2 — Session Summary Layer (Immutable)

The atomic reasoning unit per session:

* decisions, insights, risks, proposals
* evidence refs
* references to Spine entities and documents
* summary embeddings for retrieval

Append-only (never rewritten).

### C3 — Memory Objects (Structured artifacts)

Granular artifacts: preferences, decisions, commitments, assumptions, strategies, "what we learned".

Lifecycle: active → superseded → archived

These objects are queryable and reused in future contexts.

---

## MCP — AI ↔ OS Actuation Bridge (Controlled Write Path)

### Purpose

Provide a controlled structured write path from AI systems into IntegrateWise OS.

### Allowed Writes

* session summaries
* memory objects
* annotations
* proposals
* follow-up tasks (policy gated)

### Never Allowed

* direct Spine mutation (without Act + governance)
* deletes
* permission changes
* financial mutations
* policy modifications

### Identity Binding (Mandatory)

Every write includes identity + scope fields for:

* permission checks
* audit narrative
* impersonation enforcement
* model attribution/scoring

---

## Think Layer — Insight & Proposal Engine (Read-only cognition)

### Purpose

Converge Flow A + B + C into a Decision Context and produce proposals.

### Inputs

* Truth signals (Flow A — Supabase Spine)
* Knowledge context (Flow B — Vectorize + R2)
* Memory + summaries (Flow C — Supabase)

### Context Builder (Decision Context Object)

Builds a structured context bundle:

* entity focus
* timeline + recent deltas
* evidence bundle (documents/chunks/tool events)
* memory stack (prior decisions/preferences)
* anomaly markers + risk flags
* summary layers (daily/topic/domain)

### Cognitive Twin

Responsibilities:

* interpret and correlate signals
* detect risk/opportunity
* generate insights
* propose actions
* explain reasoning with evidence

Constraint: Think is read-only. It cannot execute or mutate.

---

## Act Layer — Governed Execution Engine (Write path)

### Purpose

Execute approved actions safely with policy + audit enforcement.

### Act Agent (Executor)

Executes:

* tool calls via connectors (CONNECTOR service binding)
* workflow triggers
* communications
* controlled updates via service endpoints

### Act Bridge (Safety wrapper)

Responsibilities:

* translate proposal → tool payload
* permission check (RBAC)
* impersonation check
* guardrail enforcement
* execution logging
* immutable audit linking

### Power Rule (Non-negotiable)

Agent power ≤ initiating user power. Always enforced.

### Execution Modes

* Manual (human-run)
* Assisted (AI proposes, human approves)
* Autonomous (policy gated, auditable, reversible)

Every execution produces:

* execution record
* audit narrative (Supabase audit_log)
* evidence bundle pointer
* outcome written back to Spine via PIPELINE

---

## Adjust Layer — Correction & Learning Loop (Self-healing)

### Purpose

Convert user overrides into learning signals and system improvements.

### Correction Events

Captured when:

* insight rejected
* proposal rejected
* execution reversed
* user overrides agent edits
* evidence deemed insufficient

### Effects

Adjusts:

* proposal ranking
* retrieval weighting
* autonomy eligibility
* topic rewrite priority
* agent confidence calibration
* signal thresholds (policy controlled)

These changes trigger: re-indexing, memory consolidation, summary rewrites (versioned).

---

## Summary Aggregation Layer (Memory compaction + durable knowledge)

### Layers

* Session summary — immutable
* Daily summary — rebuildable
* Topic summary — versioned rewrite
* Domain summary — supersession-only rewrite

### Rewrite Rules

* Session: never rewrite
* Daily: rebuild allowed
* Topic: versioned rewrite
* Domain: supersession only

This prevents memory drift and supports governance/audit.

---

## Governance Layer — Identity, Guardrails, Vault, Audit

### Vault

* tenant-scoped secrets
* agent-scoped access
* rotation support
* connector credential isolation

### Guardrails

Policy checks: monetary, scope, frequency, compliance + risk rules, approvals required conditions.

### Adapter Boundary

* Server adapters (elevated, audited)
* Client adapters (restricted, masked)

### RBAC + Field/Row Masks

Enforced across: views, evidence access, retrieval context, action execution.

---

## L3 — Backend Services (21 Services → 6 Deployed Workers)

### All 21 Services (Complete Inventory)

| # | Service | Purpose | DB / Storage | Consolidation |
| - | ------- | ------- | ------------ | ------------- |
| 1 | **gateway** | Root router — routes ALL requests to downstream Workers, JWT + RBAC + rate limits | Supabase, KV | **Deployed** (includes admin, billing, tenants internally) |
| 2 | **connector** | Mega-worker: webhooks, polling, MCP tool server, file uploads | Supabase, D1, KV, R2, Queues | **Deployed** (merges loader + mcp-connector + store) |
| 3 | **intelligence** | Mega-worker: signal analysis, action execution, policy validation, agent orchestration, cognitive-brain | Supabase, D1, Queues | **Deployed** (merges think + act + govern + agents) |
| 4 | **pipeline** | Mega-worker: 8-stage normalizer + Spine SSOT writes. ONLY service with Spine write credentials | Supabase, D1, KV, Queues | **Deployed** (merges normalizer + spine-v2) |
| 5 | **knowledge** | Semantic search, doc chunking, embeddings, memory consolidation (MemoryConsolidator DO) | Supabase, D1, R2, KV, Vectorize, DOs | **Deployed** (includes iq-hub) |
| 6 | **workflow** | BFF: workspace APIs, analytics (D1), HITL approvals, real-time stream (WebSocket/SSE) | Supabase, D1, KV, DOs, Queues | **Deployed** (aka integratewise-bff) |
| 7 | **webhook-ingress** | Real-time webhook reception from HubSpot, Salesforce, Stripe, GitHub; broadcasts to Stream Gateway | Supabase, KV, Queues | **Standalone** |
| 8 | **hubspot-sync** | Universal multi-provider connector sync (HubSpot, Salesforce, Stripe, GitHub, Gmail, Outlook); scheduled + on-demand | Supabase, KV, Queues | **Standalone** |
| 9 | **l2** | L2 cognitive layer: AI-derived signals, recommendations, decision recording | KV | **Standalone** (simple insights cache) |
| 10 | **act** | Executes approved actions via write-back to connectors (intelligence-act queue consumer) | Supabase, D1 | Consolidated INTO intelligence |
| 11 | **think** | Signal analysis, situation detection, inference on normalized data (intelligence-events queue consumer) | Supabase, D1, Queues | Consolidated INTO intelligence |
| 12 | **govern** | Policy engine & approval gate (HARD GATE): validates actions against policies, DLQ consumer | Supabase | Consolidated INTO intelligence |
| 13 | **agents** | Agent colony orchestration: multi-turn AI agent conversations via Workflows | Supabase, D1, Workflows | Consolidated INTO intelligence |
| 14 | **loader** | Webhook reception + connector polling (cron every 5min); data ingestion trigger | Supabase, D1, KV, Queues | Consolidated INTO connector |
| 15 | **mcp-connector** | MCP tool server: tool discovery, invocation, session capture (Flow C) | Supabase, D1, KV, Queues | Consolidated INTO connector |
| 16 | **store** | File uploads, R2 storage, processing pipeline, version management | Supabase, D1, R2 | Consolidated INTO connector |
| 17 | **normalizer** | 8-stage pipeline: Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity → Sectorizer | Supabase, D1, KV, Queues | Consolidated INTO pipeline |
| 18 | **spine-v2** | SSOT reads/writes (Supabase PostgreSQL truth), D1 edge cache for hot entity projections | Supabase, D1, KV | Consolidated INTO pipeline |
| 19 | **tenants** | Multi-tenant context resolution, tenant CRUD, OAuth token management, invitation system, SSO config | Supabase, KV | Consolidated INTO gateway |
| 20 | **admin** | Full CRUD API for tenant management, user management, system health | Supabase | Consolidated INTO gateway |
| 21 | **billing** | Subscription management, usage tracking, Stripe/RazorPay integration | Supabase, D1, KV | Consolidated INTO gateway |

### Consolidation Map (v3.6)

```text
21 services → 6 deployed Workers + 3 standalone

┌─ gateway ─────────────────────────────┐
│  ├─ admin (internal)                  │
│  ├─ billing (internal)                │
│  └─ tenants (internal)                │
└───────────────────────────────────────┘

┌─ connector ───────────────────────────┐
│  ├─ loader (webhooks, polling)        │
│  ├─ mcp-connector (MCP tool server)   │
│  └─ store (R2 files)                  │
└───────────────────────────────────────┘

┌─ intelligence ────────────────────────┐
│  ├─ think (signals → proposals)       │
│  ├─ act (execute approved actions)    │
│  ├─ govern (policy hard gate)         │
│  └─ agents (agent colony workflows)   │
└───────────────────────────────────────┘

┌─ pipeline ────────────────────────────┐
│  ├─ normalizer (8-stage pipeline)     │
│  └─ spine-v2 (Supabase SSOT + D1)    │
│  ⚠ ONLY service with Spine write creds│
└───────────────────────────────────────┘

┌─ knowledge (standalone) ──────────────┐
│  ├─ iq-hub (org learning)             │
│  └─ MemoryConsolidator DO             │
└───────────────────────────────────────┘

┌─ workflow / BFF (standalone) ─────────┐
│  ├─ workspace APIs                    │
│  ├─ analytics (D1)                    │
│  ├─ HITL approvals (HITLGate DO)      │
│  └─ stream (SignalStreamDO, Presence) │
└───────────────────────────────────────┘

Standalone: webhook-ingress, hubspot-sync, l2
```

### Gateway Route Table

| Route | Downstream | Worker |
| ----- | ---------- | ------ |
| `/api/v1/connector/*`, `/api/v1/connectors/*` | CONNECTOR | integratewise-connector |
| `/api/v1/pipeline/*`, `/api/v1/cognitive/spine` | PIPELINE | integratewise-pipeline |
| `/api/v1/intelligence/*`, `/api/v1/brainstorm`, `/api/v1/agents/*`, `/api/v1/cognitive/think`, `/api/v1/cognitive/act`, `/api/v1/cognitive/govern`, `/api/v1/cognitive/signals` | INTELLIGENCE | integratewise-intelligence |
| `/api/v1/knowledge/*`, `/api/v1/cognitive/memories` | KNOWLEDGE | integratewise-knowledge |
| `/api/v1/workspace/*`, `/api/v1/analytics`, `/stream/*`, `/api/v1/cognitive/hitl`, `/api/v1/cognitive/evidence`, `/api/v1/cognitive/audit` | BFF | integratewise-bff (workflow) |
| `/api/v1/l2` | L2 | integratewise-l2 |
| `/webhooks/*` | WEBHOOK_INGRESS | integratewise-webhook-ingress |
| `/api/v1/billing`, `/webhooks/billing` | INTERNAL_BILLING | (inside gateway) |
| `/admin` | INTERNAL_ADMIN | (inside gateway) |
| Connector OAuth (`authorize`, `callback`, `disconnect`, `status`) | INTERNAL_TENANTS | (inside gateway) |

### Durable Objects (5 total)

| DO | Worker | Purpose |
| -- | ------ | ------- |
| HITLGate | workflow (BFF) | Approval gate coordination |
| SignalStreamDO | workflow (BFF) | Real-time signal broadcast (WebSocket/SSE) |
| PresenceDO | workflow (BFF) | User presence tracking |
| RoomDO | workflow (BFF) | Collaboration rooms |
| MemoryConsolidator | knowledge | Memory consolidation coordination |

### Queues

| Queue | Producer | Consumer |
| ----- | -------- | -------- |
| `PIPELINE_QUEUE` | loader (connector) | normalizer (pipeline) |
| `intelligence-events` | think signals | intelligence |
| `intelligence-act` | approved actions | intelligence (act) |
| `ops-dlq` | governance failures | intelligence (govern) |
| `signals` | signal events | intelligence |
| `knowledge-ingest` | doc uploads | knowledge |

### Database Distribution

| Store | Role | What lives there |
| ----- | ---- | ---------------- |
| **Supabase PostgreSQL** | Actual DB (source of truth) | auth, profiles, entities, relations, audit_log, actions, action_proposals, decision_memory, connectors (OAuth tokens), extraction_feedback, normalization_errors, knowledge metadata |
| **Cloudflare D1** | Ops DB (edge cache) | analytics (conversion_events, funnel_sessions, daily_aggregates), spine read-cache, insights cache |
| **Cloudflare R2** | File storage | raw uploads, extracted artifacts, doc representations |
| **Cloudflare Vectorize** | Embeddings | chunk embeddings, semantic retrieval index |
| **Cloudflare KV** | Config + state | rate limits, session state, feature flags, oauth state, metrics, consolidator locks |
| **Durable Objects** | Stateful coordination | HITL gate, signal stream, presence, rooms, memory consolidator |

---

## Connector → Data Flow Pipeline (Full Audit)

### Connector Service (services/connector — Consolidated Worker)

Merges: loader + mcp-connector + store.

| Path Pattern | Handler |
| ------------ | ------- |
| `/health` | Health check |
| `/mcp/*`, `/tools/*`, `/sessions/*` | mcp-connector |
| `/files/*`, `/upload/*` | store |
| Default | loader |

### Loader Endpoints (inside connector)

| Endpoint | Method | Purpose |
| -------- | ------ | ------- |
| `/webhooks/:tool` | POST | Webhook ingestion → PIPELINE_QUEUE |
| `/api/v1/connector/ingest` | POST | Manual CSV/JSON ingestion |
| `/api/v1/connector/list` | GET | List connectors from Supabase |
| `/api/v1/connector/oauth/init/:tool` | POST | OAuth initiation (stub — HubSpot only, placeholders) |
| `/api/v1/connector/oauth/callback` | GET | OAuth callback (no token exchange) |
| `/api/v1/connector/status/:provider` | GET | Connector status |
| `/api/v1/connector/disconnect/:provider` | POST | Disconnect provider |

### Tenants Service (services/tenants — inside gateway)

Full OAuth implementation routed via gateway:

| Endpoint | Method | Purpose |
| -------- | ------ | ------- |
| `/v1/connectors/:provider/authorize` | POST | OAuth initiation with real credentials |
| `/v1/connectors/:provider/callback` | GET | OAuth callback with token exchange |
| `/v1/connectors/:provider/disconnect` | POST | Disconnect + revoke |
| `/v1/connectors/:provider/status` | GET | Connection status |
| `/v1/connectors/list` | GET | List all connectors |

Supports: HubSpot, Salesforce, Slack, GitHub, Google, Notion. Stores tokens in Supabase `connectors` table.

### Webhook Ingestion (services/webhook-ingress)

| Provider | Endpoint | Signature Verify | Pipeline | Broadcast |
| -------- | -------- | ---------------- | -------- | --------- |
| HubSpot | `/webhooks/hubspot` | Yes (X-HubSpot-Signature) | `forwardToPipeline` → PIPELINE_QUEUE | Yes → BFF |
| Salesforce | `/webhooks/salesforce` | Certificate-based (TODO) | `forwardToPipeline` → PIPELINE_QUEUE | Yes → BFF |
| Stripe | `/webhooks/stripe` | Yes (Stripe-Signature) | `forwardToPipeline` → PIPELINE_QUEUE | Yes → BFF |
| GitHub | `/webhooks/github` | Yes (X-Hub-Signature-256) | `forwardToPipeline` → PIPELINE_QUEUE | Yes → BFF |

All webhook data enters the 8-stage pipeline via `PIPELINE_QUEUE` binding.

### Connector Packages (packages/connectors/src/)

| Category | Providers | Status |
| -------- | --------- | ------ |
| CRM | HubSpot, Salesforce | Real API: contacts, companies, deals, SOQL, CRUD |
| Communication | Slack, Gmail, Outlook | Real API |
| Productivity | Notion, Airtable, Coda | Real API |
| Project Management | GitHub, Jira, Linear, Asana | Real API |
| Support | Zendesk, Freshworks, Intercom | Real API |
| Accounting | Stripe, QuickBooks, Zoho Books | Real API |
| E-commerce | Shopify | Real API |
| Analytics | Mixpanel, Google Analytics, Segment | Real API |
| AI | OpenAI, Anthropic | Real API |

Catalog (`catalog.ts`) lists 30+ connectors. Used by domain-master/orchestrator, not by loader HTTP endpoints.

### Provider Wiring Matrix

| Provider | OAuth | Sync | Pipeline | Workspace |
| -------- | ----- | ---- | -------- | --------- |
| HubSpot | Stub in loader; full impl in tenants (routed via gateway) | webhook-ingress: broadcast + pipeline queue | Yes via PIPELINE_QUEUE | Via pipeline → spine |
| Salesforce | Same as HubSpot | Same | Same | Same |
| Stripe | Same | Same | Same | Same |
| GitHub | Same | Same | Same | Same |
| Slack | Not in loader OAuth map | MCP handler exists | Via MCP only | Via MCP only |
| Notion | Tenants has it (routed) | MCP handler exists | Via MCP only | Via MCP only |

### Onboarding → Connector Flow

1. User selects connectors from ESSENTIAL_CONNECTORS (hubspot, salesforce, notion, slack, asana, linear)
2. Selection stored in `selectedConnectors` state
3. On "Get Started", `onComplete` called with `connectors: { crm?, task?, workspace? }`
4. **Gap**: Choices passed to parent only — no OAuth redirect triggered during onboarding

### Frontend IntegrationsHub (integrations-hub.tsx)

* Calls `connector.listOAuth()` when `VITE_API_BASE_URL` is configured
* Connect button calls `connector.authorize(provider)` → redirects to OAuth URL
* Falls back to mock data when API is not configured
* OAuth callback page at `/oauth/callback/:provider` handles token exchange redirect

### Known Gaps (Phase 3)

* Loader OAuth (`initiateOAuth`) only supports HubSpot with placeholder credentials — use tenants service instead
* Onboarding does not trigger `connector.authorize()` on connector selection
* Manual sync returns 501 — use webhook-driven and scheduled sync
* Cron polling logic (every 5 min) is TODO in loader
* Provider handlers in `handlers/` are used by MCP tool invocations, not by HTTP webhooks

---

## Cognitive Loop — Fully Wired

### End-to-End Chain

```text
FLOW A (Connectors → Spine) + FLOW B (Docs → Knowledge) + FLOW C (AI → Knowledge)
          │                           │                           │
          └───────────────────────────┼───────────────────────────┘
                                      ▼
                           ┌─────────────────────┐
                           │    ENTITY 360        │  Flow A + B meet here
                           │  Spine + Knowledge   │  POST /knowledge/search
                           │  + Signals + Context │
                           └──────────┬──────────┘
                                      ▼
                           ┌─────────────────────┐
                           │       THINK          │  SignalEngine + fusion (A+B+C)
                           │  Signals → Situations│  Creates action_proposals
                           │  → Proposed Actions  │
                           └──────────┬──────────┘
                                      ▼
                           ┌─────────────────────┐
                           │       GOVERN         │  Hard Gate: no token = no execution
                           │  Act calls /v1/check │
                           └──────────┬──────────┘
                                      ▼
                           ┌─────────────────────┐
                           │     HITL QUEUE       │  Supabase `actions` table
                           │  + HITLGate DO       │  Unified source of truth
                           │  pending_approval    │
                           └──────────┬──────────┘
                                      │
                         ┌────────────┴────────────┐
                         │ APPROVE                  │ DENY
                         ▼                          ▼
               ┌──────────────────┐      ┌──────────────────┐
               │       ACT        │      │      ADJUST       │
               │  Real connector  │      │  Write to         │
               │  write-back via  │      │  decision_memory  │
               │  CONNECTOR       │      │  + notify Think   │
               │  service binding │      │  (rejection       │
               │                  │      │   feedback)       │
               └────────┬─────────┘      └──────────────────┘
                        ▼
               ┌──────────────────┐
               │      REPEAT      │
               │  Act → PIPELINE  │──→ Re-ingest → Think picks up
               │  write (closes   │    new signals from updated Spine
               │  the loop)       │
               └──────────────────┘
               ┌──────────────────┐
               │     EVIDENCE     │  audit_log → Evidence panel
               │  Every step logs │  entity_id linked, source attribution
               └──────────────────┘
               ┌──────────────────┐
               │    AI AGENTS     │  6 agent types via MCP
               │  CONNECTOR +     │  KNOWLEDGE + PIPELINE
               │  service bindings│  Can execute tools via connectors
               └──────────────────┘
```

### What Was Fixed (Phase 2)

| Link | Before | After |
| ---- | ------ | ----- |
| HITL | Two systems (DO + actions table), never synced | Intelligence writes to BOTH — actions table is unified source of truth |
| Act | Simulated execution, no connector call | Real connector write-back via CONNECTOR binding, updates actions table |
| Repeat | Loop broken — Act never re-ingested | Act writes result to PIPELINE → Spine updates → Think picks up new signals |
| Adjust | No-op after rejection | Rejection → decision_memory learning signal + Think notification |
| Entity 360 | Knowledge call used wrong HTTP method | Fixed to POST with proper body `{ query, entity_id, entity_type }` |
| Agents | No MCP/connector bindings | Added CONNECTOR, KNOWLEDGE, PIPELINE service bindings |

---

## Documents Plane (Docs are first-class OS objects)

### What a "Doc" is

A Doc is a context object with: doc_id, tenant_id, workspace_id, space_id, object_scope, topic/subtopic, source, provenance, evidence_links[]. Always linkable to Spine entities and AI sessions.

### Ingestion Sources

User uploads (PDF, DOCX, images, CSV), email threads, meeting transcripts, contracts, Slack/Teams exports, connector syncs (Drive/Notion/Confluence/Jira/Zendesk attachments).

### Storage

* R2 → raw binary + extracted artifacts
* Supabase → doc metadata, pointers, ACL, space bindings, entity links
* Vectorize → chunk embeddings + retrieval index
* Evidence store → immutable "which chunk was used when" references

### Processing Lifecycle

1. Create doc_id + metadata record (Supabase)
2. Store raw file (R2)
3. Extract text/structure (parser/OCR)
4. Chunk hierarchically (document → section → chunk)
5. Embed + index (Vectorize)
6. Bind to spaces, topics/subtopics, entity refs (Spine links)
7. Emit evidence pointers for retrieval + audit

---

## AI Chats as First-Class Data

### What an AI Chat is

A session object, not transient UI text. Includes: full transcript, immutable session summary, extracted structured artifacts (decisions, insights, action items, risks), evidence pointers to docs and truth, Space + scope bindings.

### Write Path (No silent writes)

AI chat writes happen only through governed services:

```
Workspace UI / Agents → AI Connector & MCP → Triage Bot → Session Summary → Supabase + Evidence
```

Writes include: chat_session, chat_messages, session_summary (immutable), memory_objects (structured), evidence_refs. Each write includes origin_context_id and actor identity.

Never allowed: chat writes directly to Spine, deletes, permission changes, hidden tool actions.

### Memory Access Contract

**Who can read (RBAC + Space rules):** Must have Space access, entity scope access, field/row masks allow it, governance policy allows it.

**3 read modes:**

1. **User browsing** (Knowledge Space) — sessions by Space, summaries, evidence, timeline
2. **Context injection** (work surfaces) — retrieves relevant sessions from same space_id + object_scope, injects only what's permitted via RBAC masks
3. **Agent reasoning** (Think/Act) — context builder respects scope + policy, evidence bundling shows provenance

Agents cannot "invent memory." They can only reference stored artifacts.

### Memory Consolidation

* Session summary: immutable (never rewrite)
* Daily summary: rebuildable
* Topic summary: versioned rewrite
* Domain summary: supersession-only

---

## Unified Evidence Rule

Any insight/proposal/action must be able to answer:

* Which Spine entities were referenced?
* Which docs/chunks were used?
* Which past sessions/memory objects influenced this?
* Which fields were masked?
* Who approved execution?
* What changed (diff + outcome)?

That's the enforcement that prevents reasoning drift.

---

## End-to-End System Flow

```
External Signals → Flow A → Loader → Normalizer (8 phases) → Spine (Supabase)
Documents → Flow B → Loader → Knowledge Bank (Vectorize + R2)
AI Sessions → Flow C → AI Connector & MCP → Triage Bot → Session Summary → Supabase

A + B + C → Think → Proposals
Proposals → Governance (Hard Gate) → HITL Queue
Approved → Act → Connector write-back → PIPELINE → Spine updated → Think picks up
Denied → Adjust → decision_memory → Think notified
Every step → audit_log → Evidence
```

---

## Final System Properties

IntegrateWise OS is:

* workspace-first
* context-rich
* AI-augmented
* audit-safe
* permission-safe
* rewrite-capable
* self-correcting

No ghost actions. No reasoning drift. No silent AI writes.

---

## Auth Headers (v3.5)

| Header | Required | Purpose |
| ------ | -------- | ------- |
| Authorization | Yes | Bearer JWT (Supabase PKCE) |
| x-tenant-id | Yes | Tenant isolation |
| x-view-context | No | Domain context (CTX_CS, CTX_SALES, etc.) |
| x-idempotency-key | Writes | Prevent duplicates |
| x-approval-token | Actions | Govern gate token |

---

## Progressive Hydration Buckets

| Bucket | What it enables | L1 Modules unlocked |
| ------ | --------------- | ------------------- |
| B0: Identity + Workspace | tenant/user/roles, basic nav | Home (fixed) |
| B1: Manual Core Objects | Projects, Tasks, Notes, Docs metadata | Projects, Tasks, Notes |
| B2: Document Context | uploads to R2 + metadata, light extraction | Docs |
| B3: Knowledge Index | chunking + embeddings (Vectorize), topics | Knowledge Space |
| B4: External Tool Sync | CRM/Support/Calendar/Slack entities | Accounts, Contacts, Meetings, Calendar, Pipeline, Team |
| B5: Health Metrics | account health scaffolds, computed metrics | Risks, Analytics, Expansion |
| B6: Governance Readiness | approvals config + audit trails | Action gating |
| B7: Automation Readiness | workflows + agents allowed | Think/Act phased |

Feature Bag Registry gates which modules are available based on hydration level + plan + role.

---

```mermaid
flowchart TD

%% =========================================================
%% IntegrateWise OS — L0 + L1 + L2 + L3
%% Supabase (actual DB) + Cloudflare (ops DB)
%% =========================================================

subgraph L0["L0: Onboarding & Auth"]
L0A["Auth (Supabase PKCE)<br/>Google SSO, GitHub SSO"]
L0B["Context Capture<br/>role, department, goals"]
L0C["Data Seed<br/>manual forms + CSV"]
L0D["Connectors (OAuth)<br/>HubSpot, Salesforce, Notion, etc."]
end

subgraph L1["L1: Workspace (Pure View — No AI)"]
L1NAV["Shell + Nav<br/>Home + drag/drop modules"]
L1UI["Modules: Projects, Accounts,<br/>Tasks, Docs, Calendar, Pipeline, etc."]
L1DELTA["Real-time updates<br/>SSE/WebSocket"]
end

subgraph L2["L2: Cognitive Layer (Sellable Overlay)"]
L2THINK["Think View<br/>signals + situations"]
L2HITL["HITL Queue<br/>pending approvals"]
L2EVID["Evidence + Audit"]
L2GOV["Govern + Config"]
L2MEM["Memory + Knowledge"]
end

subgraph L3["L3: Platform (Supabase + Cloudflare Workers)"]
GW["Gateway Worker<br/>JWT + RBAC + rate limits"]
SPINE["Spine Worker<br/>→ Supabase PostgreSQL"]
INTEL["Intelligence Worker<br/>Think + Act + Govern + Agents"]
KNOW["Knowledge Worker<br/>Vectorize + R2 + Memory"]
BFF["BFF Worker<br/>Workspace + Analytics + HITL + Stream"]
CONN["Connector Worker<br/>Loader + MCP + Store"]
end

subgraph STORAGE["Storage"]
SUPA["Supabase PostgreSQL<br/>entities, auth, audit, actions,<br/>connectors, decision_memory"]
D1["Cloudflare D1<br/>analytics, edge cache"]
R2["Cloudflare R2<br/>raw files"]
VEC["Cloudflare Vectorize<br/>embeddings"]
KV["Cloudflare KV<br/>rate limits, flags"]
end

L0A --> GW
L0D --> CONN
L1UI --> BFF
L2THINK --> INTEL
L2HITL --> BFF
L2EVID --> BFF
L2GOV --> INTEL
L2MEM --> KNOW

GW --> SPINE
GW --> INTEL
GW --> KNOW
GW --> BFF
GW --> CONN

SPINE --> SUPA
INTEL --> SUPA
KNOW --> VEC
KNOW --> R2
BFF --> D1
BFF --> SUPA
CONN --> SUPA
CONN --> R2
```
