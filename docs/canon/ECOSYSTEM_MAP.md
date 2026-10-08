# Ecosystem Map — What Exists After SpineWorkspace

**Status:** OPERATIONAL MAP — downstream of `docs/canonical/`
**Answers:** _"After SpineWorkspace, what exists, how does it work together,
and what does each part own?"_
**Mandatory architecture map:** [`../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md)
(YAML / EffectiveConfig boot-first, flows A–D, linking, entry, execution — read after `00`).
**Companion:** root [`ECOSYSTEM.md`](../../ECOSYSTEM.md) (repo registry,
four-plane infrastructure, Write Law, Language Law — propagated to every repo).

---

## The total ecosystem

```text
SpineWorkspace Ecosystem
│
├── Product Layer
│   ├── SpineWorkspace
│   ├── Adaptive Workbench (Human Workbench)
│   ├── Role / department / industry projections (apps/web/components/l1)
│   ├── Home, My Work, Communications, Personal (fixed common surfaces)
│   ├── Inbox, Tasks, Queue, Approvals, Continuity
│   ├── Account 360 and Entity 360
│   └── Twin-assisted execution (AI Workbench)
│
├── Spine Authority Layer
│   ├── Business Context
│   ├── Account / entity graph (spine.account = root anchor)
│   ├── KPI definitions and evaluation
│   ├── Signals
│   ├── Work
│   ├── Decisions / evidence / outcomes
│   ├── Projections
│   └── Reconciliation
│
├── Platform Capability Layer
│   ├── One Access (OneAuth) — identity, session, tenant/workspace/role
│   ├── Tenant / workspace / role administration
│   ├── Connector lifecycle
│   ├── Capability registry
│   ├── Tool registry
│   ├── MCP Pool
│   ├── Model and provider management
│   ├── Knowledge and memory (Memory Fabric, promotion)
│   ├── Automation and pipelines
│   ├── Governance / approvals / audit
│   └── Observability / health / usage
│
├── Ecosystem Connection Layer
│   ├── Plugin Marketplace (distribution: the product ships as a plugin
│   │   deployed onto host-controlled environments — ChatGPT, Claude,
│   │   Perplexity — see docs/canon/HOST_DISTRIBUTION_MODEL.md)
│   ├── OmniRoute (vendored runtime fork — ADR-2026-09-06-02)
│   ├── Host-controlled connectors / host MCP servers
│   ├── Managed capability providers (Pipedream, Composio, …)
│   ├── IW-native adapters (exceptional compatibility path only)
│   ├── External MCP servers
│   ├── Agent-to-agent routes
│   ├── Connector Marketplace
│   └── Plugin Marketplace
│
├── Agent and Continuity Layer
│   ├── Shared Agent Home
│   ├── Twin (proposes; never writes canonical Spine; never self-approves)
│   ├── Skills, Agents, Workflows
│   ├── SpineWorkspace Continuity (Work handoff, checkpoints, resume context)
│   ├── Development Work
│   └── Evidence / handoff / resume
│
├── Delivery and Infrastructure Layer
│   ├── Cloudflare Workers (edge plane: DNS, WAF, CDN, Workers, R2,
│   │   Pipelines, AI Gateway, Vectorize, Workers AI)
│   ├── Vercel / frontend delivery
│   ├── PostgreSQL — Neon dev / DigitalOcean prod (canonical relational Spine)
│   ├── DigitalOcean agent plane (AI SDK Agent Runtime, MCP servers,
│   │   long-running workers, Docker, Valkey)
│   ├── D1 / KV / Queues / outbox / workflow engine (edge state — NOT
│   │   disposable cache; see ADR-2026-09-15-01 storage authority map)
│   ├── secrets and configuration
│   ├── CI/CD, migrations, release gates
│   └── observability
│
└── Four Access Profiles
    ├── Base / Platform Owner
    ├── Development Environment
    ├── Customer Zero
    └── External Customer
```

## Who owns what — the authority chain

| Authority                                     | Owns                                                                                                   | Never owns                                                                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine**                                     | Canonical business context, Work, projection inputs, KPI/Signal evaluation, reconciled state, evidence | Raw provider credentials; direct client authority                                                                                      |
| **One Access (OneAuth)**                      | Identity, session, tenant/workspace/role/profile resolution, trusted claims                            | Business truth; tool execution                                                                                                         |
| **Capability Plane** (`packages/capability/`) | `CapabilityIntent` resolution, bound-capability selection (host → managed → IW-native)                 | Provider details leaking into Work/Twin/Spine contracts                                                                                |
| **IW MCP Gateway**                            | Controlled agent/tool entry: session, protocol validation, filtered tool surface                       | Arbitrary tool authority                                                                                                               |
| **IW MCP Pool**                               | Tool registry, discovery, policy-aware routing                                                         | Customer domain authority                                                                                                              |
| **SpineWorkspace Continuity**                      | Work handoff, checkpoints, evidence references, resume context                                         | Canonical business-record ownership                                                                                                    |
| **Connector Marketplace**                     | Packages, connector templates, activation/request flow                                                 | Raw credential access; automatic action                                                                                                |
| **OmniRoute**                                 | External host/tool/provider route selection                                                            | Spine authority; direct user bypass                                                                                                    |
| **Hermes**                                    | Governed dispatch, retries, outcome collection                                                         | Self-authorization                                                                                                                     |
| **Govern**                                    | Authority, risk, approval evaluation, policy enforcement                                               | Execution itself                                                                                                                       |
| **Workbench (browser)**                       | Rendering authorized projections only                                                                  | Business Context, credentials, raw connections, KPI computation, signal generation, governance decisions, external execution authority |

## Infrastructure is architecture

The infrastructure below is part of the software system, not deployment
detail. Agents must treat it as load-bearing:

- **Identity infrastructure** → One Access, token/session validation,
  tenant/workspace/role resolution.
- **Capability infrastructure** → MCP Gateway, MCP Pool, capability registry,
  tool registry.
- **Connection infrastructure** → connectors, OAuth lifecycle, OmniRoute,
  host bindings, external MCP.
- **Continuity infrastructure** → memory, Work handoffs, trace/evidence links,
  agent checkpoints.
- **Runtime infrastructure** → Workers, Vercel, Postgres (Neon/DO), D1/KV/R2,
  queues, outbox, DLQ, workflow engine. D1 is the V0 operational Spine
  substrate — never a disposable cache. Governed memory lives
  promotion-gated across D1/KV (+Neon refs); evidence/audit (Fortress)
  is append-oriented across R2 (+Neon refs).
- **Retrieval infrastructure** → Vectorize (semantic), AI Search
  (full-text), per-tenant search indexes on the agent plane.
- **Governance infrastructure** → policy, approval, reconciliation, audit,
  observability.
- **Delivery infrastructure** → repositories, CI/CD, migrations, release
  gates, deployment records.

Four-plane split (founder ruling 2026-09-03, ADR-2026-09-03-04):
**Edge = Cloudflare. Durable application + agent runtime = DigitalOcean.
Canonical relational Spine = PostgreSQL. AI/retrieval = Cloudflare.**
Cloudflare is the public front door; PostgreSQL, Valkey, and internal agent
services are never exposed directly to the Internet.

## Invariants an agent must not break

- Route binding is frozen; the Twin never writes; ack ≠ done; degraded ≠
  empty; lenses are never authority; TypeScript everywhere (no Python).
- Capability-First Connectivity Canon: business intent is
  transport-independent; Spine requests capabilities, never connectors;
  resolution order host-controlled → managed provider → IW-native;
  authorization failure is terminal — never bypassed through resolver
  fallback.
- Write Law: every tool reads shared memory; nothing writes shared memory
  directly; all writes go through Triage → governed pipeline writers.
- The browser renders only authorized projections.
- `l1/` → `apps/platform` dependency direction is fixed
  (`docs/canonical/UI-DOCTRINE.md`).

## Measured state (evidence, not aspiration)

`docs/canonical/PHASE-1-RUNTIME-INVENTORY-EVIDENCE-2026-09-11.md` (SHA
`d4203ef`) and `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`
record what is actually deployed and bound. Material implementation exists;
runtime conformance is not proven; several Workers are deployment-declared
with zero bindings. Check the catalog's Status column before assuming any
service is live.
