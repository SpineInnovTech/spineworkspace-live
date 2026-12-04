# Cloudflare execution substrate × Spine product runtime

**Status:** CANON — 2026-10-05  
**Trace:** SPINE-OPS · SPINE-ARCH  
**Companion:** `SPINE_COMPOUNDING_ASSET.md`, `ADR-2026-10-03-01-workbench-cloudflare-workers-edge-bff.md`, `docs/operations/cloudflare-platform-strategy.md`

---

## One rule

```text
Cloudflare = infrastructure / execution substrate
Spine       = product / runtime / governance layer
```

Cloudflare provides **primitives**. Spine owns **business context, authorization, capability resolution, governance, reconciliation, continuity, and execution policy**.

**Hard engineering rule:**

```text
apps / domain
      → Spine abstractions
      → infrastructure adapters
      → Cloudflare bindings
```

Not: business logic calling Cloudflare SDKs directly everywhere.

Ports live in **`@spineworkspace/contracts/infrastructure`** (`WorkflowEngine`, `ModelGateway`, `ObjectStore`, `VectorIndex`, `EventLog`, `SqlStore`, …). Cloudflare bindings live in **`@spineworkspace/cloudflare-adapters`** (`createWorkflowEngineFromStep`, `createCloudflareModelGateway`, …). Domain agents and BFF code import ports only; **Rule R23** in `scripts/validate/check-architecture-boundaries.mjs` enforces this in CI strict mode.

---

## Workbench topology (settled)

```text
                    Internet
                       │
               Cloudflare Security
          WAF / Rate Limits / Bot / TLS
                       │
                       ▼
        workbench.spineworkspace.com
                       │
              WORKBENCH WORKER
       ┌───────────────┴────────────────┐
       │                                │
 Static Assets                     Edge BFF
 (React / Vite / Next export)          │
       │                                │
       └──────── browser ───────────────┘
                                    │
                             Service Bindings
                                    │
             ┌──────────────────────┼─────────────────────┐
             ▼                      ▼                     ▼
          One Access               Gateway              Context
                                    │
                                  Govern
                                    │
                                  Hermes
                                    │
                            Spine Runtime
```

UI framework stays **React/Vite/Next as chosen**; **where** compiled UI + BFF run is **Cloudflare** (Workers + Static Assets per ADR). Marketing-only surfaces may use **Pages** separately; product Workbench does not depend on Vercel/Netlify.

---

## Cloudflare capability → Spine role

| Cloudflare | Spine role | Decision |
|------------|------------|----------|
| **Workers + Static Assets** | Workbench, Edge BFF, APIs | **Core now** |
| **Durable Objects** | Bounded coordination (session, collab, approval room, presence) | **Core** — not one DO per org |
| **D1** | Lightweight operational stores | **Core** |
| **KV** | Config, routing, caches | **Core, bounded** |
| **R2** | Evidence, attachments, artifacts, large context | **Core** |
| **Queues** | Async ingestion, notifications, jobs | **Core** |
| **Workflows** | Durable steps, waits, retries, approvals | **Very important** — mechanism only |
| **Hyperdrive** | External Postgres/MySQL class DBs | **Where needed** |
| **AI Gateway** | Model routing, observability, cost, limits | **Core AI infra** |
| **Vectorize** | Governed embeddings / retrieval | **Core / near-term** |
| **AI Search** | Managed doc retrieval | **Evaluate vs Vectorize** |
| **Browser Run** | HCE: UI-only connectors, research | **Strong capability provider** |
| **Sandboxes** | Untrusted / generated code | **Strong Twin/HCE** |
| **Containers** | Python, MCP servers, native binaries | **Selective** |
| **Workers for Platforms** | Tenant/plugin isolation | **Marketplace future** |
| **Cloudflare Agents** | Durable agent primitive | **Optional — not architectural authority** |
| **K2** | Ordered durable event log | **Watch — beta; design `EventLog` port** |
| **Basin** | Analytics / telemetry warehouse | **GA — analytical plane** |
| **Artifacts** | Git-native runtime workspace storage | **Interesting — not GitHub replacement** |
| Access / WAF / Turnstile / Rate limiting | Perimeter | **Core** |
| CDN / DNS / SSL | Delivery | **Core** |

Do **not** adopt every Cloudflare product. Adopt where Spine abstractions need a binding.

---

## Workflows vs Spine runtime

```text
Cloudflare Workflow  = durable execution mechanism
Spine Runtime        = governance + semantic execution model
```

Spine pipeline (implemented *using* Workflows when appropriate):

```text
CapabilityIntent → Govern → Authorization → Workflow instance
  → prepare → request approval → WAIT → execute → observe → reconcile → promotion proposal
```

Workflow graphs are **generated from governed capabilities**, not invented by the LLM. Planner proposes; policy validates; approval freezes; then Cloudflare Workflow runs steps.

---

## Durable Objects — bounded domains

Good keys: `workspace:{id}`, `user-session:{id}`, `twin-session:{id}`, `collab:{docId}`, `approval-room:{executionId}`, `presence:{workspaceId}`, `stream:{interactionId}`.

Avoid: `1 organization = 1 giant Durable Object` (hot object, migration pain).

TenantBrain / participation patterns in repo align with **bounded coordination**, not canonical business truth (truth stays Fabric + governed writers).

---

## Execution router (future-facing)

```text
                Capability Router
                       │
       ┌───────────────┼────────────────┐
       │               │                │
       ▼               ▼                ▼
     Worker         Container        Sandbox
 fast trusted     heavy trusted     untrusted
 TS/JS logic      MCP / native      generated code
                       │
              Browser Run (UI-only / HCE)
```

API/MCP connectors remain preferred; Browser Run when no API/MCP/UI-only.

---

## Events and analytics

```text
Queues     = task delivery
K2*        = durable event backbone (when mature)
Workflows  = durable process execution
Basin      = analytical history (telemetry, audit analytics, usage)
```

Operational truth: D1 / Postgres / DO / Spine Fabric.  
Analytical history: Basin (not canonical customer record or active approval).

`*` K2 is beta — do not make production-critical paths depend on it yet; keep an `EventLog` adapter.

---

## AI layer

```text
Spine Twin → Model Router → AI Gateway → providers (+ Workers AI where fit)
```

**Spine Twin ≠ Cloudflare Agent.** Twin may use Agents SDK, AI SDK, Workflows, DO, or external models; the **Twin abstraction survives runtime replacement**.

---

## Truth and intelligence (Spine invariants)

From `SPINE_COMPOUNDING_ASSET.md` — intelligence does **not** write canonical truth directly.

Minimum lifecycle:

```text
Observed → Candidate → Linked → Proposed → Verified/Approved → Promoted → Canonical
```

Embeddings → **candidate links** → relationship resolver → accepted links (similarity ≠ relationship).

Bindings (conceptual): Connection, Capability, Entity, Context, Evidence, Authority, Execution, Projection.

Every material proposal carries **evidence**, **authority**, and **execution plan** — not bare “do this.”

Distinction:

- **Suggestion** — no executable consequence  
- **Proposal** — formal state-transition request  
- **AuthorizedExecutionCommand** — immutable post-govern/approval  

Approvals are **contextual decision surfaces** (hydrated customer/work/evidence), not bare notifications.

---

## Operating metabolism

```text
OBSERVE → CONNECT → UNDERSTAND → LINK → REASON → PROPOSE → GOVERN
  → APPROVE → EXECUTE → OBSERVE → RECONCILE → PROMOTE → LEARN → CONTEXT
```

Invariants:

1. No intelligence becomes truth without **provenance**.  
2. No proposal becomes action without **authority**.  
3. No action becomes truth until **effect is observed and reconciled**.

---

## Layer stack (reference)

```text
USER EXPERIENCE — Workbench, Twin, Work, Inbox, Approvals, Views
SPINE INTELLIGENCE — entity/relationship resolution, context assembly, evidence, proposals, reconciliation
SPINE RUNTIME — Govern, route, execute, observe, promote
CLOUDFLARE FORTRESS — edge security, Workers, state (D1/DO/KV/R2), events, Workflows, AI, execution (Browser/Sandbox/Container), Basin analytics
```

---

## Repo alignment (today)

| Canon | Code / ops |
|-------|----------------|
| Workbench Worker + BFF | `services/workbench/`, ADR-2026-10-03-01 |
| Gateway spine entry | `services/gateway/` |
| Govern / Hermes / capability | `services/govern`, `hermes`, `capability` |
| DO coordination | `iw-agent-runtime`, `intelligence`, … |
| Deploy | CircleCI `pages` \| `gateway` \| `services`; Wrangler profiles |
| Agent governance | `agent-staging-authority`, `POST /api/agents/execute` (BFF until full Workbench binding) |

**Next engineering themes:** Workflows for govern chains; AI Gateway on model router; adapter ports in contracts; Browser Run / Sandbox behind capability router; Basin for operational analytics; W4P only for marketplace phase.
