# AGENTS.md — integratewise-live Agent Protocol

> Last updated: 2026-06-09
> Version: 2.3.0
> Supersedes: All prior versions (April 2026 and earlier)
> Authority: Nirmal (Founder) + Hermes (Operator)

**Ecosystem map (all repos):** `ECOSYSTEM.md` in this repo
**Live task list:** `IntegrateWise - Memory/TASK_LIST.md`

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
   Deployment pipeline: preview first, then promote to prod. No direct prod deployment.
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

## ARCHITECTURE LOCKED — JUNE 2, 2026 (v3.6 Consolidated)

### What This Codebase Is

integratewise-live is the engine. 25 Cloudflare Workers & packages. Every service is real.

```
services/
  pipeline      ← Active Spine Writer (Stage 1-8 Normalizer consolidated. ONLY Supabase credential holder).
  connector     ← Active Intake & Storage (Loader + MCP-Connector + Store consolidated).
  intelligence  ← Active Mind (Think + Act + Govern + Specialized Agents consolidated. Sandboxed from raw DB).
  knowledge     ← Active KB ingestion, org memory, knowledge search & publication.
  gateway       ← Active API gateway, JWT verification, tenant-isolation resolution, and rate limiting.
  connector-sync← Active Sync orchestration (Delta background pollers).
  webhook-ingress← Active Webhook intake membrane (receives Nango/Stripe events).
  folder-watcher← Active Durable Object-backed filesystem event monitor & debouncer.
  continuity    ← Active Session continuity memory edge caching (conversational, org, personal).
  workflow      ← Active workflow orchestration triggers (Cloudflare Workers/Queues, NOT n8n).
  billing       ← Active Stripe + Razorpay subscription integration.
  tenants       ← Active Tenant boundaries and RBAC mapping.
  l2            ← Active Entity 360 & high-order cognitive overlay schemas.
  hermes        ← Active Hermes agent runtime utility.
  admin         ← Active admin endpoints and migration control panel.

  -- DEPLOYED JUNE 9, 2026 --
  MCP OAuth 2.0             ← Live. RS256 JWTs, D1 client registry, refresh tokens, scope enforcement.
                               Endpoint: https://mcp.integratewise.ai (POST / = MCP protocol)
                               OAuth: /oauth/authorize, /oauth/token, /oauth/revoke
                               Discovery: /.well-known/oauth-authorization-server
                               Grant types: authorization_code, client_credentials, refresh_token
                               Gateway proxy: auth.integratewise.ai/oauth/* → MCP connector

  -- CONSOLIDATED / DEPRECATED IN v3.6 --
  normalizer    ← DEPRECATED (Merged into pipeline)
  spine-v2      ← DEPRECATED (Merged into pipeline)
  think         ← DEPRECATED (Merged into intelligence)
  govern        ← DEPRECATED (Merged into intelligence)
  act           ← DEPRECATED (Merged into intelligence)
  agents        ← DEPRECATED (Merged into intelligence)
  loader        ← DEPRECATED (Merged into connector)
  mcp-connector ← DEPRECATED (Merged into connector)
  store         ← DEPRECATED (Merged into connector)

packages/
  types/        ← Shared Zod & static TypeScript contracts (e.g., MorningContext)
  connectors/   ← 30+ connector adapters
```

---

## DATA ARCHITECTURE (LOCKED JUNE 2, 2026)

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

DATA DECOUPLING & ACTIVE MEMORY PLANE:
  The active operational Memory Plane of IntegrateWise is hosted entirely on Cloudflare
  Edge infrastructure (D1 databases, KV namespaces, and Cloudflare AI Search).
  The Twin Orchestrator (Mind) is sandboxed from raw DB connections and reads memory
  edge-locally from D1/KV/AI Search (MorningContextBuilder).
  Supabase remains the Fortress database of record for permanent synchronization, but is
  never directly exposed to or queried by reasoning loops.
  All writes go CF Worker first -> updates Supabase via CF MCP Worker -> propagates back to D1/KV.

CLOUDFLARE LAYER:
  D1 (integratewise-spine-cache)  Read-only Spine & Memory mirror. ID: ed1f534a-df1e-4783-8a74-8d6d70d067ff
  KV (CACHE)                      Hot entity cache. TTL 60-300s. ID: 18aa20dfeb304f0ba592d9070964dd31
  KV (SIGNAL_CACHE)               Signal cache. ID: 747166a3165444d1a9c9c8c54abbd93a
  KV (METRICS)                    Metrics. ID: e80ee409f5be4bf8a9556c0917c113e2
  AI_SEARCH                       Continuity Ledger AI Search index (namespace: default)
  Queues: pipeline-process, knowledge-ingest, accelerator-trigger, intelligence-events, ops-dlq, signals
  Durable Objects: Folder Watcher (active), HITL sessions, schema generation jobs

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
  services/folder-watcher (active Durable Object, macOS monitor bridge pending)
  chokidar on ops Mac → CF Queue → webhook-ingress → pipeline

Connection 3: Continuity + Intelligence → Supabase Memory
  services/continuity and services/intelligence: DONE (Supabase memory tables live)
  Tables: conversational_memory, org_memory, personal_memory
  CouchDB: REMOVED PERMANENTLY. No references.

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
```

**NEVER delete any of the active operational repositories listed above.**

---

## MCP OAUTH 2.0 (DEPLOYED JUNE 9, 2026)

```
  Server URL: https://mcp.integratewise.ai (POST / for MCP protocol, GET / for info)
  OAuth Discovery: https://mcp.integratewise.ai/.well-known/oauth-authorization-server
  Token Endpoint: https://mcp.integratewise.ai/oauth/token
  JWKS: https://mcp.integratewise.ai/.well-known/jwks.json

  Grant Types: authorization_code, client_credentials, refresh_token
  Scopes: mcp:tools, mcp:resources, tenant:read, tenant:write, memory:read, memory:write
  Token Format: RS256 JWT (1hr access, 30d refresh)

  Client Registry: D1 oauth_clients table (integratewise-spine-cache)
  Refresh Tokens: D1 oauth_refresh_tokens (hashed, rotated on use)
  Scope Enforcement: per-tool filtering in oauth-scopes.ts

  Gateway Integration: auth.integratewise.ai proxies /oauth/* to MCP connector via service binding.
  Gateway validates tokens at edge for mcp.integratewise.ai traffic, enriches headers, forwards.

  Any MCP-compatible AI client (ChatGPT, Claude, Cursor, Kiro, Perplexity) connects via standard OAuth 2.0.
  18 tools exposed: kb.*, memory.*, spine.*, signal.*, proposal.*, search.*
```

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

## MCP SERVER AUTHENTICATION — NATIVE OAUTH 2.0 (DEPLOYED JUNE 9, 2026)

The MCP server implements native OAuth 2.0 (RFC 6749). No more "does not implement OAuth" errors.

```
Endpoint: https://mcp.integratewise.ai

OAuth Discovery:
  https://mcp.integratewise.ai/.well-known/oauth-authorization-server
  https://mcp.integratewise.ai/.well-known/oauth-protected-resource
  https://mcp.integratewise.ai/.well-known/jwks.json

Grant Types:
  authorization_code  — Interactive browser consent (AI clients: Claude, ChatGPT, Cursor, Kiro)
  client_credentials  — Machine-to-machine (headless, no browser)
  refresh_token       — 30-day rotation, SHA-256 hashed in D1

Token Format: RS256 JWT (1-hour TTL)
  Claims: iss, aud, sub, tenant_id, role, scope, exp, iat
  Key pair: services/gateway/src/lib/jwt.ts (PUBLIC_JWK + DEFAULT_PRIVATE_JWK)

Scopes: mcp:tools, mcp:resources, tenant:read, tenant:write, memory:read, memory:write
Scope Enforcement: Tool-level gating in services/mcp-connector/src/lib/oauth-scopes.ts

Client Registry: D1 table oauth_clients (integratewise-spine-cache)
  Validates: client_id, client_secret_hash, redirect_uris, allowed_scopes, grant_types

Auth Cascade (verifyAuth in mcp-connector):
  1. Service binding (cf-worker header) → Admin
  2. Cloudflare Access JWT → Member
  3. IntegrateWise OAuth JWT (iss contains "integratewise.") → role + scope from token
  4. Triage Bot API key → TriageBot + Admin
  5. MCP Connector API key → Admin
  6. Supabase JWT → tenant from claims

Gateway Integration:
  auth.integratewise.ai/oauth/* → proxies to MCP connector (CONNECTOR service binding)
  mcp.integratewise.ai → Gateway validates JWT at edge, enriches headers, forwards to connector

Client Configuration (any MCP client):
  Server URL:    https://mcp.integratewise.ai
  Authorize URL: https://mcp.integratewise.ai/oauth/authorize
  Token URL:     https://mcp.integratewise.ai/oauth/token
  Scope:         mcp:tools mcp:resources
```

---

_This file is a hard prerequisite. Read it before every session in this repo._
_When in doubt — halt. Ask Nirmal. Do not assume._
