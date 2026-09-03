# IntegrateWise Ecosystem Map

> Version: 1.3.0 | Date: 2026-09-03 | Authority: Nirmal (Founder)
> This file exists in every repo. Any agent reading it immediately knows the full ecosystem.

---

## STOP — READ THIS IF YOU ARE IN ANY INTEGRATEWISE REPO

You are inside one node of a connected ecosystem. This file tells you what the other repos are, what they do, and how they relate to this one. **Do not treat this repo as isolated.**

---

## The Canonical Authority Chain (single source of truth)

Architecture authority, agent laws, and governance rules live in the **backend engine repo**:

```text
GOAL.md                                  ← standing intent (frozen)
docs/canonical/FOUNDER-CANON-2026-08-31.md   ← authority (Founder Canon v6.0.0)
docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md  ← in-tree canon statement
docs/canonical/adr/                      ← architecture decisions
apps/web/public/docs/architecture/       ← canonical-companions + evidence docs
```

All paths relative to: `/Users/nirmal/Github/integratewise-live`

**Precedence:** Founder Canon > in-tree canon statement > ADRs > companions/evidence docs > this map. Where this map conflicts with those documents, **they win and this map is corrected.**

> ⚠️ **BROKEN POINTER (fix pending):** the previous master reference
> `/Users/nirmal/Github/IntegrateWise - Memory/AGENTS.md` does not exist at
> that path (the memory repo is at `iw-evolutional-memory`). Until the Memory
> repo publishes its AGENTS.md, the authority chain above is the only
> architecture authority. The Memory repo governs *organizational memory
> content* — it is not an architecture authority.

**Frozen invariants every agent must honor (evidence-backed, do not reopen):**

1. **Route binding:** transport is part of the approved plan — no post-approval substitution, tamper-evident.
2. **Twin never writes:** Twin reads, reasons, proposes. Governance decides. Governed writers commit.
3. **Ack ≠ done:** provider acceptance is not a verified outcome; reconciliation required.
4. **Degraded ≠ empty:** an unavailable source is surfaced, never rendered as an empty "all clear."
5. **Lenses never authority:** nine-planes/three-fabrics are explanatory only; the Founder Canon chain wins.
6. **Language law:** TypeScript everywhere. No Python. No exceptions.

---

## Repo Registry

| Repo | Role | Stack | Status |
|------|------|-------|--------|
| `integratewise-live` | **Backend engine + architecture authority** — 25 Cloudflare Workers. Pipeline, Intelligence, Gateway, Knowledge, Connector, Capability, Govern, Hermes. 86-test Customer Zero gate; route-binding invariant frozen; MCP Pool governed route live. | TypeScript, Cloudflare Workers, Next.js 16 | PRODUCTION |
| `Business Intelligence` | **BI Hub frontend** — TanStack Start. My Desk · Decide · Build · Grow · Run · Twin Workbench · Memory View. FINAL BI surface. | TypeScript, TanStack Start, Vite, Bun | ACTIVE |
| `Account Success & TAM` | **Account Success frontend** — TanStack Start. Account 360, TAM signals, renewal risk, inbox, tasks, twin surface. | TypeScript, TanStack Start, Vite, Bun | ACTIVE |
| `iw-evolutional-memory` | **Organisational memory repo** — org memory, conversational memory, policy docs, brand assets. Content authority, NOT architecture authority. Not a deployable app. | Markdown, JSON | CANONICAL-CONTENT |
| `integratewise-ops` | **Ops platform** — Vue 3 dashboard + 3 deployed CF Workers (ops-memory-pipeline, ops-ai-bridge, iw-agent-runtime) + VPS operations stack. Memory pipeline is the **triage writer to conversational_memory (working plane L1–L3 — not a canonical write path)**. AI bridge routes inference and AI Search. iw-agent-runtime is TwinAgent (Cloudflare Agent). | TypeScript, Vue 3, Cloudflare Workers, Vite | ACTIVE |
| `integratewise-docs` | **Public documentation** — governed projection of org memory. Published subset of canonical truth. | TypeScript/docs framework | PLANNED |
| `org-mem.bookofprojects-integratewise` | **Book of Projects / Evolution public surface** — published projection, EvolutionPage.tsx with Book of Records. Front door. | React, TypeScript | ACTIVE |
| `integratewise-business-intelligence-hub` | **Deprecated** — superseded by `Business Intelligence` repo. Do not build here. | — | DEPRECATED |

---

## Architecture in One View

```
┌─────────────────────────────────────────────────────────────────┐
│                    HUMAN SURFACES (Frontends)                   │
│                                                                 │
│  Business Intelligence   Account Success & TAM   integratewise-ops │
│  (BI Hub — main app)     (CSM / Account 360)     (Ops + Workers) │
│         ↓                        ↓                    ↓        │
├─────────────────────────────────────────────────────────────────┤
│              MCP GATEWAY  (integratewise-live/gateway)          │
│         JWT auth · tenant isolation · rate limiting             │
├─────────────────────────────────────────────────────────────────┤
│              CLOUDFLARE WORKERS (integratewise-live)            │
│                                                                 │
│  pipeline   connector   intelligence   knowledge   governance   │
│  capability  govern(+hermes)  mcp-pool  marketplace-install     │
│     ↓           ↓            ↓             ↓           ↓       │
├─────────────────────────────────────────────────────────────────┤
│  Cloudflare Edge (OPERATIONAL SPINE SUBSTRATE)                  │
│  D1 spine_vault · KV (hot cache) · R2 (raw docs) · Vectorize   │
│  DO (Folder Watcher, HITL sessions) · Queues (all async work)  │
├─────────────────────────────────────────────────────────────────┤
│         NEON POSTGRES (Fortress relational plane)               │
│  org_memory · conversational_memory · personal_memory · spine   │
│  memory_kpi · fortress audit mirror                             │
│  Synced on every approved write. NOT the default query path —   │
│  D1/CF Edge remains the operational query substrate.            │
│  Credentials: FORTRESS_DATABASE_URL — Worker secrets held ONLY  │
│  by governed pipeline/gateway workers in integratewise-live.    │
└─────────────────────────────────────────────────────────────────┘

    MEMORY REPO                  ORG-MEM / BOOK OF PROJECTS
    Governs memory content       Published projection surface
    (not deployed)               (front door / evolution page)

    OPS WORKERS (integratewise-ops/workers/)
    ops-memory-pipeline    — triage writer, sole path to Neon conversational_memory (L1-L3 working plane)
    ops-ai-bridge          — AI Gateway + AI Search routing
    iw-agent-runtime       — TwinAgent (Cloudflare Agent, per-user stateful)
```

**Storage authority note (Founder Canon §5.3):** the Business Context Spine is
the canonical *logical* authority. `D1 spine_vault` is the operational Spine
substrate under a deployment ADR; physical placement must not redefine product
semantics. Cache is speed, never truth.

---

## Recent Architecture Updates (2026-09-03)

### Memory Architecture Enhancements
- **Business Context Integration**: Memory tables now contain meaningful business data (goals, objectives, KPIs, impact) instead of just metadata
- **KPI Memory Layer**: Dedicated `memory_kpi` table with measurable business state (current_value, target_value, variance, trend, forecast) — *provenance: Supabase memory schema; migration source to be registered in `integratewise-live` sql-migrations for the record*
- **Causal Evidence Chains**: Evidence now contains actual observations and causal impact on KPIs
- **Founder Canon Alignment**: Measurable business state approach instead of metadata-only architecture

### Causal Chain Support
```
Business Context → KPI → Measurement → Evidence → Interpretation → 
Risk/Forecast → Work → Action → Outcome → KPI measurement
```

### Governed Execution Layer (integratewise-live, frozen 2026-09-03)
- **Route-binding invariant**: approved plan's route is the route that executes; tamper-evident
- **MCP Pool governed route**: `mcp_pool` route implemented + tested; Pool-side governance inherited
- **Action Ledger**: safest-first precedence; degraded ≠ empty; `awaiting_reconciliation` honesty
- Evidence: `apps/web/public/docs/architecture/CAPABILITY_ROUTING_EVIDENCE.md`

### OmniRoute Integration
- Local model access configured for development
- MCP server integration for routing through multiple model providers

---

## Entity 360 — Where Twin Lives

```
D1 spine_vault (operational Spine substrate)
                              ↓
                      Entity 360 (assembled at CF edge from D1 + KV + Vectorize)
                              ↑
ops-memory-pipeline: session turns → Triage Bot → KV CONVERSATIONAL

Twin reads ONLY from Entity 360 (D1 + KV + Vectorize).
Twin NEVER writes to Supabase or D1 directly.
All writes: Twin proposes → Triage Bot governs → pipeline writes D1 → mirror to Supabase.
```

---

## Write Law (non-negotiable)

```
EVERY TOOL reads from Shared Memory.
NOTHING writes to Shared Memory directly.
ALL writes go to the Triage Bot.
The Triage Bot is the ONLY writer to Shared Memory.
```

**Write-class clarification (per Governed Action contract):** the Triage Bot
writes the *working/staging* memory plane (Neon conversational_memory, L1–L3).
Canonical organizational truth (L7–L8) is written only by the governed
pipeline writers in `integratewise-live` after verification and
reconciliation. These are different planes with different authorities.

**Storage ruling (2026-09-03, founder):** the Fortress relational plane is
**Neon Postgres** (FORTRESS_DATABASE_URL worker secrets in
`integratewise-live`). Supabase references in earlier map versions are
legacy/migrated. D1 spine_vault remains the operational query substrate at
the CF edge; Neon is the control-plane/fortress store per Founder Canon §5.3
(physical placement under deployment ADR — see `NEON_TUNNEL_ENDPOINT` /
`NEON_DATABASE_URL` in the monorepo wrangler config).

---

## Language Law

TypeScript everywhere. No Python. No exceptions.
Cloudflare Workers · TanStack Start · Vue 3 · Bun · Vite.
Known violation: `hermes-runner/main.py` — must be rewritten as a TypeScript Cloudflare Worker.

---

## This File

This file is propagated to every repo (currently: `integratewise-ops`, `integratewise-live`). If you update it in one repo, propagate to all.
Do not diverge it. It is the ecosystem's shared map — subordinate to the Canonical Authority Chain above.
