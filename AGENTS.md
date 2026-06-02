# AGENTS.md — integratewise-live Agent Protocol

> Last updated: 2026-06-01
> Version: 2.1.0
> Supersedes: All prior versions (April 2026 and earlier)
> Authority: Nirmal (Founder) + Hermes (Operator)

---

## STOP. READ THIS BEFORE ANY ACTION.

This is a production codebase. Four rebuilds have already been lost to agent-caused consolidation failures. Every decision here was made deliberately. Do not reorganize, consolidate, delete, or restructure anything without explicit instruction from Nirmal.

The master reference for all architecture decisions is:
`IntegrateWise - Memory/AGENTS.md`

Read that file. This file is the codebase-specific addendum.

---

## HARD RULES — NEVER VIOLATE

```
1. DO NOT TOUCH integratewise-live product codebase without explicit instruction.
   Every file, every service, every route was placed deliberately.
   Do not "clean up", "reorganize", or "consolidate" anything.
   Four rebuilds were lost to this exact mistake.

2. DO NOT write credentials, tokens, API keys, IPs, or account IDs
   into any file, comment, doc, or log.

3. DO NOT deploy to production without explicit instruction.
   Use wrangler deploy only when told to.
   ALWAYS run: unset CLOUDFLARE_API_TOKEN before any wrangler command.
   OAuth session (connect@integratewise.ai) is the correct auth.

4. DO NOT write to Firestore as canonical state.
   Firestore (integratewise-4a649) = v0/GCP ops monitoring only.

5. DO NOT use Python anywhere in this codebase.
   TypeScript/Node.js only. No exceptions.

6. DO NOT write to Supabase directly.
   All writes: CF Worker → CF MCP Worker → Supabase.
   CF MCP Worker is the ONLY Supabase credential holder.
```

---

## ARCHITECTURE LOCKED — MAY 25, 2026

### What This Codebase Is

integratewise-live is the engine. 22+ Cloudflare Workers. Every service is real.

```
services/
  pipeline      ← Normalizer (8-stage) + Spine write. THE ONLY Supabase credential holder.
  think         ← Twin reasoning, memory injection, session persistence
  govern        ← HITL, Act, triage bot, approval queue
  knowledge     ← KB ingestion, org memory, knowledge search
  loader        ← Universal intake membrane
  act           ← Action execution post-approval
  connector     ← 30+ tool connectors (temporary bridge layer)
  connector-sync← Sync orchestration
  webhook-ingress← External events entry point
  intelligence  ← Schema AI (pending deployment)
  continuity    ← Session continuity (migrating to Supabase)
  workflow      ← n8n workflow triggering
  billing       ← Stripe + Razorpay
  tenants       ← Tenant management
  gateway       ← API gateway, rate limiting, auth
  spine-v2      ← DEPRECATED (consolidated into pipeline in v3.6)
  agents        ← DEPRECATED (consolidated into intelligence in v3.6)
  mcp-connector ← MCP protocol server (12 tools: kb.*, figma.*)
  l2            ← Entity 360, cognitive overlay types
  store         ← KV/D1 operations
  admin         ← Admin utilities
  hermes        ← Hermes agent service binding

packages/
  connectors/   ← 30+ connector implementations
  types/        ← Shared TypeScript types
```

---

## DATA ARCHITECTURE (LOCKED MAY 25, 2026)

```
REMOVED PERMANENTLY:
  CouchDB — gone. No references belong anywhere in this codebase.

CURRENT MEMORY SCHEMA (Supabase memory.*):
  conversational_memory   Twin chat sessions. Role: user|assistant|system.
  org_memory              Promoted institutional knowledge. governance_state: staging|approved|published.
  personal_memory         Behavioral patterns. Category: preference|behavior|context|decision.
  All tables: RLS enabled. tenant_id isolation. pgvector for similarity.

CORE MEMORY SUBSTRATE DUAL-WRITE SYNCHRONIZATION (AXIOM LOCKED JUNE 1, 2026):
  All applications, tools, and AI agents within the IntegrateWise ecosystem access a SINGLE
  Core Memory Substrate (IntegrateWise - Memory filesystem + Supabase DB).
  Every memory promotion, learning, or system state write MUST write simultaneously to:
  1. Supabase DB (for live, relational queries, real-time sync, pgvector similarity searches).
  2. Filesystem Vault (permanent, persistent, offline markdown/text structure).
  The system maintains this dual-write alignment to preserve fully organized corporate memory.

CLOUDFLARE LAYER:
  D1 (integratewise-spine-cache)  Read-only Spine mirror. ID: ed1f534a-df1e-4783-8a74-8d6d70d067ff
  KV (CACHE)                      Hot entity cache. TTL 60-300s. ID: 18aa20dfeb304f0ba592d9070964dd31
  KV (SIGNAL_CACHE)               Signal cache. ID: 747166a3165444d1a9c9c8c54abbd93a
  KV (METRICS)                    Metrics. ID: e80ee409f5be4bf8a9556c0917c113e2
  Queues: pipeline-process, knowledge-ingest, accelerator-trigger, intelligence-events, ops-dlq, signals
  Durable Objects: Folder Watcher (pending), HITL sessions, schema generation jobs

WORKER URLs (account: connect-a1b):
  https://integratewise-pipeline.connect-a1b.workers.dev
  https://integratewise-mcp-connector.connect-a1b.workers.dev
  Pattern: https://integratewise-<service>.connect-a1b.workers.dev
  Reference: docs/operations/CF_WIRE_STATUS.md for full live URL table.
```

---

## FIVE CONNECTIONS TO BUILD (BRIDGE PHASE)

```
Connection 1: Memory → Live
  packages/connectors/memory-repo (does not exist yet)
  integratewise-memory filesystem → Flow B → Neon knowledge_documents

Connection 2: Folder Monitor → Live
  services/folder-watcher (does not exist yet — Durable Object)
  chokidar on ops Mac → CF Queue → webhook-ingress → pipeline

Connection 3: CouchDB → Supabase (internal migration)
  services/continuity and services/think: rewrite to Supabase
  Tables: conversational_memory, org_memory, personal_memory
  spine_ingest_log: idempotency for Flow A

Connection 4: Live → integratewise-ops
  No new backend. Wire existing REST API to ops controller board.

Connection 5: Live → BrandDocumentations → integratewise-docs
  Publication pipeline: org_memory WHERE governance_state = approved
  → transform → GitHub API → BrandDoc → sanitize → docs
```

---

## THE FOUR FOUNDING PIECES (AUGUST 2025 — IMMUTABLE)

These are the axioms. Do not redesign. Do not replace. Do not route around.

```
LOADER        Universal intake membrane. Receives any source, any format.
              MCP-native from first byte. Tracks provenance. Never reasons.

NORMALIZER    Eight-stage cognitive pipeline.
              LLM-in-the-loop at stages 2, 3, 4, 6.
              Output is MCP tool calls — not JSON blobs.
              Normalization paid ONCE per entity. Compounding begins.

SPINE         Context substrate across all connected tools.
              Entity Resolution: one Person across HubSpot + Jira + Gmail.
              Relationship Graph: exists nowhere else.
              Signal Layer: change → Think → HITL → Act → signal → loop.
              Fortress: CF MCP Worker is the only key holder.

TRAIT DETECTION + RESOURCE TYPE RESOLUTION
              18 core traits. 7 canonical resource types.
              Object identity by nature, not label.
              HubSpot Contact = Salesforce Lead = Jira Reporter = same Person.
              Any new tool: trait detection → resource type → schema → pool → neutralized.

EXECUTION BOUNDARY & PLAYBOOK HAND-OFF (AXIOM LOCKED JUNE 1, 2026):
  IntegrateWise does NOT provide a centralized execution surface for customer workflows.
  Running custom workflows and heavy third-party executions on our servers is cost-prohibitive.
  Boundary: The Twin analyzes context and hands off a functional PLAYBOOK (JSON) to the user.
  The customer's local agent/client receives the playbook and executes it on their own environment.
  Exception: IntegrateWise's own self-hosted setup (we control both the engine and our local mac/ops machines).
```

---

## REVENUE CONTEXT & CUSTOMER ZERO MANDATE (JUNE 1, 2026)

```
THE CORE MANDATE: We are moving toward becoming CUSTOMER ZERO.
We run IntegrateWise to operate, monitor, and synchronize IntegrateWise itself.
Every surface we keep (v1-portfolio-hire, book of projects, ops, docs, memory) is
a real-world operational node of our own company running on our own engine.

Track 1 (7 days — wedge):
  HubSpot + Jira connected → Entity 360 → daily at-risk brief
  HITL approval → Twin with session memory → one surface → first customer

Track 2 (parallel — full architecture):
  All five connections, IWShell, Schema AI, full backend memory dual-writes

We build what we need to run our own business today. High-confidence, production-grade.
```

---

## REPO STATUS (JUNE 1, 2026)

```
integratewise-live                   ACTIVE — product workspace monorepo (this repo)
integratewise-ops                    ACTIVE — Vue3 operations controller board
integratewise-marketing              ACTIVE — external marketing repo (integratewise-marketing)
integratewise-docs                   ACTIVE — public documentation site
IntegrateWise - Memory               ACTIVE — filesystem memory substrate
IntegrateWise Folder Monitor         ACTIVE — folder monitor tool
v1-portfolio-hire                    ACTIVE — founder portfolio
org-mem.bookofprojects-integratewise ACTIVE — view projection of memory
v0-realistic-design-main             ACTIVE — latest realistic design previews (V0)
extension                            ACTIVE — image creation extension
chat-vue-main                        ACTIVE — AI chatbot templates & chat app
n8n                                  ACTIVE — n8n sync & pipelines workflow
```

**NEVER delete any of the active operational repositories listed above.**

---

## WRANGLER AUTH — CRITICAL PITFALL

```
CLOUDFLARE_API_TOKEN in ~/.iw/secrets.env OVERRIDES the OAuth session.
Before ANY wrangler command: unset CLOUDFLARE_API_TOKEN
OAuth session: connect@integratewise.ai
Account: IntegrateWise (a1bbbb12a32cdbb68dd170b09fe8b5f3)
Account subdomain: connect-a1b

Correct pattern:
  unset CLOUDFLARE_API_TOKEN
  wrangler deploy --env production
```

---

_This file is a hard prerequisite. Read it before every session in this repo._
_When in doubt — halt. Ask Nirmal. Do not assume._
