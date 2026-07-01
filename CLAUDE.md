# IntegrateWise — IW Continuity Bridge Agent Guide

> **Platform Constitution v1.0 — FROZEN** | Architecture v3.8.0 | Last updated June 27, 2026
> This document is constitutionally frozen. Future work adds connectors, capabilities, runtimes, projections, or products — not new architectural layers.
> **Founder & CEO:** Nirmal Prince J | IntegrateWise LLP | Bengaluru, India
> **Authority:** This guide must stay consistent with the constitutional doctrine in
> `IntegrateWise - Memory/Intake/AGENTS.md`. If anything here conflicts with a locked
> DECISION there, the constitutional doc wins — fix this file.
>
> **v3.8.0 additions over v3.7 (June 19, 2026):**
> DECISION 24 — 24-hour product completion mandate (all de-Supabase + D1 routing + CZ verification).
> DECISION 25 — Mandatory session-prep + spine audit pipeline for all agents (audit-spine-*.jsonl).
> DECISION 26 — CF AI Gateway is the primary inference contract; no direct model calls in workers.
> DECISION 27 — Agent MCP surfaces and permissions locked (mcp.integratewise.ai scope enforcement).

## Repository Overview

This is the **IntegrateWise** unified monorepo (`integratewise-live`). The product is the **IW Continuity Bridge** — the shared, normalized, governed memory across every AI, tool, and session, built on the Spine and powered by governed AI.

> **Identity rule (v3.7, 2026-06-12):** The product name is **IW Continuity Bridge**. It is NOT an OS, NOT a platform, NOT a tool — a bridge gives every AI and tool one continuous, governed context. The Spine is the adaptive intelligence layer underneath (synonyms: Adaptive Spine, Unified Intelligence Layer). Never say "IntegrateWise OS", "Cognitive OS", or "we are a platform" in code, comments, or docs. ("Knowledge Workspace" may be used as a plain-language descriptor, but the product name is Continuity Bridge.)

**Infrastructure (LOCKED — v3.7, June 12 2026):** **100% Cloudflare** (Workers + Pages + Queues + D1 + KV + R2 + Vectorize + AI Search + Durable Objects). The product has **no Supabase, no dual-write, no CouchDB, no n8n, no OpenWebUI, no VPS.** Auth is CF Gateway credential auth (RS256 JWT), not Supabase. Twin runs entirely in Cloudflare (`services/iw-agent-runtime`). Deployment is Cloudflare-only — repo connected to GitHub; push to main triggers Pages + Workers; `wrangler deploy --config wrangler.toml` for workers. Secrets in Cloudflare Dashboard. **Ops-plane exception:** IntegrateWise's own operations (Customer Zero) may use Hostinger/VPS — that is internal ops, never the product. ⚠️ **Migration note:** ~71 files still reference Supabase (legacy); it is being removed — do not add new Supabase usage.

### Data Architecture (v3.7 — Cloudflare-only, see AGENTS.md DECISION 22)

- **Cloudflare is the single plane.** D1 + KV + R2 + Vectorize + AI Search + Durable Object SQLite hold all state. The app and Twin read **projections assembled from the Spine (D1)** — never raw tool tables, never an ETL copy.
- **No Supabase, no dual-write.** The "Supabase fortress" and "CF → CF MCP Worker → Supabase" write-path are RETIRED (DECISION 22). Single source of truth lives in Cloudflare. (Legacy Supabase code is being migrated off.)
- **CouchDB: permanently removed (May 2026).** Firestore: v0/GCP monitoring only, never a truth or write target.
- **MCP is the internal protocol** (DECISION 3). The Normalizer emits MCP tool calls, not JSON blobs. The connector layer is temporary scaffolding that shrinks as tools adopt MCP natively.
- **Neon / Supabase** appear in legacy code/env only — do **not** treat them as primary DBs. Single source of truth for infra: **`docs/INFRASTRUCTURE_MAP.md`**.

**The four founding pieces (IMMUTABLE, August 2025):** Loader → Normalizer → Spine → Trait Detection + Resource Type Resolution. 18 core traits, 7 canonical resource types. Connectors are neutralized into IW resource types, never tool-specific objects.

**App domain:** **https://app.integratewise.ai** — Next.js app (`apps/web`, package `@integratewise/os`) with signup/auth/login (Descope), onboarding, and workspace. API traffic goes through the Gateway. Marketing lives in the external `integratewise-marketing` repo.

## Codebase Structure

```
integratewise-live/
├── apps/
│   ├── web/                 # Next.js app `@integratewise/os` (THE frontend — onboarding + workspace + app shell)
│   ├── desktop/             # Placeholder
│   └── mobile/              # Placeholder
├── services/                # Cloudflare Workers (gateway + consolidated downstream)
│   ├── gateway/             # API Gateway — routes ALL requests, JWT verify, tenant isolation,
│   │                        #   CORS, rate limit, AND D1-direct workspace/projection reads
│   ├── pipeline/            # Active Spine Writer — Normalizer + spine-v2 + direct-write,
│   │                        #   writes the Cloudflare Spine (legacy Supabase write-path being removed). Owns ${domain}_data tables.
│   ├── connector/ , mcp-connector/ , connector-sync/  # Intake/Loader + MCP connector + sync
│   ├── intelligence/        # The Mind — Think + Act + Govern + agent runtimes
│   ├── knowledge/           # KB ingestion + org-memory dual-write/search
│   ├── bff/ (legacy stream-gateway role) , l2/ , webhook-ingress/ , continuity/
│   ├── govern/ , act/ , think/ , loader/ , normalizer/ , store/   # Pre-consolidation workers (reference)
│   └── iw-agent-runtime/ , twin-orchestrator/ , folder-watcher/ , tenants/ , billing/ , admin/
├── packages/                # Shared packages (types, db, rbac, connectors, …)
├── docs/                    # Code-derived docs (README, API_ROUTES, GETTING_STARTED, ARCHITECTURE)
├── scripts/                 # Deployment & utility scripts
├── public/                  # Static assets + proof recordings (public/proof/)
├── pnpm-workspace.yaml      # Monorepo workspace definition
├── turbo.json               # Turborepo pipeline config
└── package.json             # Root package
```

> **Consolidation note (DECISION 16, June 2026):** the active edge workers consolidate into
> **gateway, pipeline, connector, intelligence, knowledge**. Older single-purpose workers
> (loader, normalizer, spine-v2, think, act, govern, store) remain in-tree for reference but
> their behavior is absorbed into the consolidated services.

## Architecture

> **Canonical reference:** Platform Architecture v1.0 (FINAL) — "INTEGRATEWISE CONTINUITY BRIDGE"
> Subtitle: *The Continuity Platform for Humans, AI, Agents and Connected Systems*
> Prior L0–L7 user layer model is still valid for UI surfaces; the 16-component model below is the full platform view.

**16-Component Platform Architecture (v1.0 FINAL):**

| # | Component | What it does |
|---|-----------|-------------|
| 0 | **Tenant Lifecycle** | Voice/Clerk → Tenant Record (D1) → Schema AI → Connector (Nango) → Schema AI payload → Spine Hydration → First Entity written |
| 1 | **Customer Ecosystem** | All connected tools: CRM, Comms, Engineering, Finance, Support, Productivity, Data & AI, Storage, Custom APIs |
| 2 | **Surface Layer** | Frontends — disposable, replaceable, white-labelable. Five surface archetypes: Adaptive Workbench · Projection Applications · Embedded Experiences · Partner Applications · White-label Experiences. (Implementation choices — hosting, framework — are a separate operations document.) |
| 3 | **Gateway Layer** | ONE Worker: `integratewise-gateway`. 10 contract endpoints. Auth: API Keys (external) + JWT (internal). Rate limit / quotas. |
| 4 | **Identity & Organization** | Orgs · Tenants · Users · Roles & Permissions · API Keys · Service Identities |
| 5 | **Continuity Bridge** | Connect & Sync: Connector Pool (Nango) · OAuth & Token Vault · MCP Pool (Servers) · Discovery Catalog · Sync & Webhooks · Change Capture · Normalization Engine · Schema AI |
| 6 | **Adaptive Spine** | System of Record: Canonical Schema (the heart — defines every entity type, field, and relationship) · Entity360 Canonical Entities · Relationships Graph · Signals (Events & State) · Goals & Outcomes · Metrics & KPIs · Lineage & Audit Links |
| 7 | **Context Assembly** | Intelligence Fabric: Entity Resolution · Memory Retrieval · Relationship Traversal · Tool Retrieval · Capability Discovery · Prompt Assembly · Context Window · Context Window Optimization · Evidence Retrieval |
| 8 | **Adaptive Memory** | Boundaries & Ownership: Personal (user-owned, private) · Work (team/project, scoped) · Organization (org-wide, institutional) · AI/Twin (model & agent memory) · Relationship (people, accounts, interactions) |
| 9 | **Capability Engine** | What can be done — business capability domains: Customer Success · Sales · Finance · Operations · Productivity · Executive · Architecture · Developer |
| 10 | **Governance Layer** | Approval & Control: Proposal Engine · Approvals (HITL) · Policies & Rules · Confidence Scoring · Evidence & Justification · Audit & Lineage · Escalation Rules · Versioning & History |
| 11 | **Capability Runtime** | Execution Layer — what "runtime" means is execution context per capability type. Runtimes: MCP Runtime (Tool Servers) · ADK Runtime (Agent Dev & Orchestration) · Workflow Runtime (Plans, Flows, Automations) · Agent Runtime (Execution & Coordination) · Event Runtime (reactive event processing) · Scheduled Runtime (cron, alarms, deferred jobs). Execution providers: Tool · Event · Queue · Scheduler · External Provider |
| 12 | **Projection Engine** | Orchestrates how every capability appears for a given context. Six responsibilities: Capability Resolution · Layout Composition · Navigation Composition · Widget Composition · Command Composition · Permission Resolution. Reads from Projection Registry (layer 13) as its configuration. |
| 13 | **Projection Registry** | Configuration for the Projection Engine — lens definitions: SaLens · CS Lens · Finance Lens · Executive Lens · Architecture Lens · Governance Lens · Personal Lens · Developer Lens. Every capability projected differently per role, device, and surface. |
| 14 | **Registry Layer** | Discovery & Catalog: Connector Registry · MCP Registry · Tool Registry · Capability Registry · Skill Registry · Agent Registry · Provider Registry · Endpoint Registry · Schema Registry · Schema & Governance Policies |
| 15 | **Continuity Engine** | The Lifecycle — 7 stages: 1. Memory Intake (everything observed becomes observation) → 2. Classification (what kind of signal?) → 3. Validation (evidence, confidence, policy-compliant?) → 4. Promotion (human approval if needed) → 5. Memory Store (persisted institutional memory) → 6. Continuity Graph (everything connected with meaning) → 7. Memory Decay (not everything lives forever — observations expire, decisions live long, hypotheses versioned, noise discarded) |
| 16 | **Data & Infrastructure** | Durable & Owned: D1 (Spine DB, canonical truth, ACID, partitioned, append-only) · Durable Objects (twin state, workflows, coordination) · KV (sessions, cache, hot projections, entity views, aggregates) · R2 (files, artifacts, raw events, workflow data, audit logs) · Vectorize (embeddings, semantic index, hybrid search, RAG foundation) · AI Search (docs, full text, quick retrieval) · Queues (events, ingest jobs, async workflows, retries, DLQ) |
| 17 | **Endpoint Registry** | Living contract registry — in Spine Cache (KV) + D1. The canonical source consumed by: Gateway · Projection Engine · Agents · SDKs · Documentation · Tests · Marketplace · Client generators. Columns: Path & Method · Service Owner · Auth Type · Version · Description · Status · Surface Access · When · Change Summary |

**Gateway Contract Primitives (Layer 3 — 10 platform capabilities):**
Entity · Memory · Twin · Signals · Insights · Predictions · Handoff · Stream · MCP · Health.
*The Gateway exposes platform capabilities, not backend implementation. Each primitive maps to one surface contract; routing to downstream workers is an internal concern.*

**Continuity Engine Lifecycle:** INTAKE → CLASSIFY → VALIDATE → PROMOTE → STORE → GRAPH → DECAY

**Govern is a HARD GATE:** No approval token (`x-approval-token`) = No execution. No exceptions.

**Cross-Cutting (Always On):** Security (WAF/Rate Limit, DDoS, TLS, Secrets CF, Zero Trust) · Observability (Logs, Metrics, Traces, Alerts, Audit Trails) · Reliability (Idempotency, Retries, DLQ, Backpressure) · Compliance (Audit & Lineage, Data Retention, Field Level Security, Encryption, Tenant Isolation)

**Nango (Credential Wall):** OAuth tokens per tool + org · Per-tenant/per-tool isolation · Refresh/rotation/revocation · Proxy requests to external APIs

**Locked Decisions (v3.8.0):**

*Architectural — rarely change; define what the platform is:*
- **DECISION 22** — 100% Cloudflare product plane (D1/KV/R2/Vectorize/AI Search/DO). No Supabase, no n8n, no OpenWebUI, no VPS in the product.
- **DECISION 23** — Product name = IW Continuity Bridge. "Knowledge Workspace" is a plain-language descriptor only.
- **DECISION 26** — CF AI Gateway is the primary inference contract. No direct model calls in workers.
- **DECISION 27** — Agent MCP surfaces and permissions locked at `mcp.integratewise.ai` with scope enforcement.

*Operational — may evolve; define how the platform is built right now:*
- **DECISION 24** — 24-hour product completion mandate (de-Supabase migration, D1 routing, Customer Zero verification).
- **DECISION 25** — Mandatory session-prep and spine audit pipeline for all agents (audit-spine-*.jsonl per session).

### Dashboard data path (D1-direct projections — "first victory")

The workspace never loads a full dataset to render. It reads a **creamy ≤5 slice** so a fresh
dashboard is never empty:

- `useHydrateProjection(dept)` → `GET /api/v1/workspace/projection/:dept` → **gateway D1-direct**
  (`services/gateway/src/workspace-spine.ts`).
- `useWorkspaceEntitiesBatch([...])` → `POST /api/v1/pipeline/entities/batch` and counts →
  **gateway D1-direct**, reading the Spine domain partitions `${domain}_data`
  (`decide_data | build_data | grow_data | run_data | cross_data`).
- The Normalizer (`services/pipeline` → `writeToEntityCache`) writes entities into the SAME
  `${domain}_data` partitions via `getDomainForType()`. The gateway reader mirrors that mapping
  so reads and writes never split-brain. These are **projections from the Spine, not ETL.**

## Key Files for Agents

### Frontend (`apps/web` — Next.js, package `@integratewise/os`)

- `app/layout.tsx` — root layout; Descope `<AuthProvider>`
- `middleware.ts` — Descope `authMiddleware` (public routes + `/login` redirect)
- `lib/descope-auth.ts` — server auth facade (`getSession`/`requireAuth`/`requireUser`/`getUserRole`)
- `components/gateway-provider.tsx` — session token → API client wiring
- `lib/customer-zero/` — IW-CUSTOMER-ZERO model: IntegrationManager, adapters, activation, `spine/` (Entity360 + resolving ingestion pipeline)
- `app/api/v1/customer-zero/activate/route.ts` — activation endpoint (signup → enable → hydrate)

### Backend (`services`)

- `services/gateway/src/index.ts` — Gateway router: JWT verify, tenant isolation, CORS, route map, D1-direct intercepts
- `services/gateway/src/workspace-spine.ts` — D1-direct Spine schema hydration + projections + connector catalog
- `services/gateway/src/auth.ts` — credential auth (`/api/v1/auth/login|signup|update`)
- `services/pipeline/src/index.ts` — Normalizer write path, `${domain}_data` reads/writes, `getDomainForType`
- `services/gateway/wrangler.toml` — service bindings to downstream Workers

## API Route Map (gateway `ROUTES` + intercepts)

All routes go through the Gateway. Workspace/projection and dashboard entity reads are served
**D1-direct by the gateway** (bypassing the Supabase-backed BFF); the rest proxy to downstream Workers.

| Route                                                      | Handler / Worker                             |
| ---------------------------------------------------------- | -------------------------------------------- |
| /api/v1/auth/\*                                            | gateway (`auth.ts`) — credential auth        |
| /api/v1/workspace/\*                                       | **gateway D1-direct** (`workspace-spine.ts`) |
| /api/v1/pipeline/entities[/batch\|/counts]                 | **gateway D1-direct** (Spine partitions)     |
| /api/v1/pipeline/\* (other)                                | PIPELINE (`integratewise-pipeline`)          |
| /api/v1/connector/\*, /api/v1/loader/\*                    | CONNECTOR (`integratewise-mcp-connector`)    |
| /api/v1/intelligence/\*, /api/v1/brainstorm                | INTELLIGENCE (`integratewise-intelligence`)  |
| /api/v1/knowledge/\*                                       | KNOWLEDGE (`integratewise-knowledge`)        |
| /api/v1/cognitive/twin\|brain                              | AGENT_RUNTIME (`iw-agent-runtime`)           |
| /api/v1/analytics, /api/v1/cognitive/hitl\|evidence\|audit | BFF (`integratewise-bff`)                    |
| /api/v1/tenants, /api/v1/billing, /api/v1/support          | internal tenants/billing/support             |

## Auth (two roots today — convergence pending)

**Web app (`apps/web`):** Descope (`@descope/nextjs-sdk`) — `AuthProvider` in `app/layout.tsx`,
`authMiddleware` in `middleware.ts`, server facade in `lib/descope-auth.ts`. Session tokens come
from `useSession()` / `session()`.

**Gateway (`services/gateway`):** verifies its own RS256 JWT (issuer `auth.integratewise.ai`,
audience `app.integratewise.ai`), resolves the tenant, and forwards enriched headers downstream.

⚠️ The gateway does **not** yet accept Descope tokens — the two auth roots are unreconciled
(open decision: token exchange vs. gateway trusting Descope JWKS). MCP clients use native
OAuth 2.0 on `mcp.integratewise.ai` (DECISION 17).

| Header            | Required | Purpose                             |
| ----------------- | -------- | ----------------------------------- |
| Authorization     | Yes      | Bearer JWT (gateway-issued)         |
| x-tenant-id       | Resolved | Tenant isolation (from JWT/profile) |
| x-view-context    | No       | Domain context (e.g. CTX_CS…)       |
| x-idempotency-key | Writes   | Prevent duplicates                  |
| x-approval-token  | Actions  | Govern gate token                   |

## Quick Start

```bash
# Install dependencies
pnpm install

# Dev (frontend)
pnpm --filter @integratewise/os dev

# Build
pnpm build

# Deploy frontend — push to main; Cloudflare Pages (connected to GitHub) auto-builds and deploys

# Deploy a Worker (e.g. gateway) — set secrets in Cloudflare, then from the service dir:
npx wrangler deploy --config wrangler.toml
```

> **Scope guard:** Product feature, backend, and web-app work happens in `integratewise-live`.
> `integratewise-ops` is execution/VPS/memory-pipeline tooling only — do not drift there for
> product work. Follow the Agent Continuity Protocol (read lineage + latest handoff, update
> KANBAN, write a handoff, emit triage input) in `IntegrateWise - Memory/Intake/AGENTS.md`.

---

**Last Updated:** June 27, 2026
**Architecture Version:** 3.8.0 (June 2026 state — includes DECISIONS 24–27)
