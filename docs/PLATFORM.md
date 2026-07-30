# IntegrateWise — Platform Architecture

> **Scope.** The governed runtime: the Spine and its two stores, the Spine
> Network, composition and projection, the capability taxonomy, agents, triage
> and memory promotion, governance, execution, environments.
> The product surface is [`PRODUCT.md`](PRODUCT.md); the flow is
> [`LOGICAL_VIEW.md`](LOGICAL_VIEW.md); acquisition is [`MARKETPLACE.md`](MARKETPLACE.md).
>
> **Authority.** Derived view. Doctrine is
> [`architecture/ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md) and
> [`architecture/TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md`](architecture/TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md).
> Live wiring status is
> [`architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md`](architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md).

---

## 1. What the platform is

> **The IntegrateWise platform is the governed Spine Network that discovers
> tools, agents, data and capabilities; normalizes relevant operational context
> into the Spine; compiles the User Workbench; coordinates approved execution;
> and preserves continuity.**

### Layer → customer meaning

| Layer                                | What it means to a customer                                   |
| ------------------------------------ | ------------------------------------------------------------- |
| **User Workbench**                   | The product where the user works                              |
| **Twin**                             | The contextual co-worker inside the Workbench                 |
| **Spine**                            | The organization's connected operational truth                |
| **Spine Network**                    | Connected tools, software, agents, resources and capabilities |
| **Projection Engine**                | Compiles what this user should see and use now                |
| **Capability Fabric**                | Resolves _how_ an intended action can be performed            |
| **Governance**                       | Determines authority, risk and approval                       |
| **Hermes**                           | Coordinates approved execution                                |
| **Loader, Normalizer, Triage, Sync** | Invisible data and convergence infrastructure                 |

**One platform rule above all:** everything enters through the **Gateway**.
Internal services are not public endpoints. The browser never touches a
database, a Worker, or a provider directly. Deployment target is **Cloudflare**
(Workers + Pages).

## 2. The two Spine stores — Fortress vs Operational

|                 | **Fortress Spine (Canonical)**                                                                                                                                  | **Operational Spine**                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Backing**     | Neon Postgres — project `Data-Spine`                                                                                                                            | Cloudflare D1 `integratewise-spine-cache`, KV, Vectorize        |
| **Written by**  | **Only** Pipeline promotion / Governed Spine Writers                                                                                                            | Derivation, hydration, caching                                  |
| **Holds**       | Governed entity state, typed relationships, version history, lifecycle events, evidence links, approvals, audit, **promotion records**, canonical change outbox | Projections, hot context, receipts, idempotency, semantic index |
| **Never holds** | Short-lived UI state, browser-owned truth, raw provider credentials, unreviewed AI memory as truth                                                              | A second source of truth                                        |
| **Read by**     | Promotion, governed writers                                                                                                                                     | **User-facing views read here**                                 |

> **Rebuildable ≠ authoritative.** The Operational Spine can always be rebuilt
> from the Fortress. It can never become a second truth store. Ageing never
> creates promotion authority.

## 3. Spine composition (how truth becomes a Workbench)

_"Spine composition" is a naming convention adopted here for the sequence
already implemented across the Projection Engine and Spine service; it is not
yet a term in the frozen docs._

```
Fortress entities + relationships + events + evidence + memory
  → scope filter        (tenant · actor · role · department · lifecycle)
  → policy filter       (RBAC · field policy · authority)
  → readiness overlay   (coverage · freshness · degradation)
  → capability overlay  (what can be done here, by whom)
  → context overlay     (active work context, continuity)
  → SharedWorkbench     ← the single composition output
```

**Rule:** _no package except the Projection Engine produces a `SharedWorkbench`_,
and composition happens **server-side**. The browser receives one compiled,
versioned object and renders it — it does not resolve tenant configuration,
entitlements, schema or role projection itself.

`SharedWorkbench` must carry: identity · context · navigation · surfaces ·
entities · relationships · **views · pages · canvases** · capabilities ·
governance · twin · readiness · provenance.

## 4. The Spine Network (a graph, not a list)

The connected environment is modelled as nodes and edges — not as a flat
integration list.

**Node kinds:** `system` · `connector` · `mcp-server` · `agent` · `model` ·
`resource` · `human` · `service-identity`

Each node carries: status (`active` / `degraded` / `disconnected`) · authority
source · capabilities · entity types produced · entity types consumed · health ·
provenance.

**Edge kinds:** `connected-through` · `exposes-capability` · `produces-data` ·
`consumes-context` · `delegates-to` · `synchronizes-with` · `authorized-by`

This lets the platform answer: which tools are connected · which agents are
active · what each system can do · which data it contributes · what authority it
holds · which other systems it can work with · which route executes a capability
· what happens when a node goes down.

> _"Spine Fabric" is not a term in this repository._ Where it is used
> conversationally it maps to **Spine Network** (the connected graph) plus the
> **Capability Fabric** (resolution of how an action executes). Kept distinct
> deliberately: one describes _what is connected_, the other _how work executes_.

## 5. Capability taxonomy — Cognitive vs Tool

Capabilities are not one undifferentiated set. The distinction drives governance.

|                | **Cognitive Capability**                                              | **Tool Capability**                                              |
| -------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Does**       | Reasons, interprets, summarizes, drafts, ranks, embeds, retrieves     | Performs an operation in a system of record                      |
| **Effect**     | Produces _candidates_ — proposals, drafts, signals, memory candidates | Produces _external mutation_ — a message sent, a record changed  |
| **Backed by**  | Models via the provider-agnostic router; `intelligence`, Twin runtime | Connectors, MCP servers, provider APIs via the Capability Fabric |
| **Catalogue**  | The **3 cognitive** connectors (OpenAI, Anthropic, Perplexity)        | The **20 operational** connectors                                |
| **Governance** | Output must pass **Triage**; may never write canonical truth directly | Requires an **approval token**; audited                          |
| **Reversible** | Yes — a proposal can be discarded                                     | Often **not** — hence the hard gate                              |

Both resolve through the Capability Fabric. Neither bypasses Governance.

## 6. Capability Fabric — 55 internal capabilities

| MCP                          | Capabilities                                                 |
| ---------------------------- | ------------------------------------------------------------ |
| `provider-management-mcp`    | **15** — `provider.*`, `apps.*`, `connections.*`, `oauth.*`  |
| `integration-management-mcp` | **28** — `connectors.*`, `sync.*`, `webhooks.*`, `schemas.*` |
| `task-management`            | **12** — `tasks.*`                                           |

The **MCP Pool** resolves capability → target, enforces tenant/actor governance,
checks health, resolves versions, then routes. **The Pool is Customer Zero /
Platform only and is never published.**

## 7. Agents — Twin, orchestration, registry, and the A2A boundary

| Component                                   | Responsibility                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Twin runtime** (`iw-agent-runtime`)       | Per-tenant/user Twin; conversation, proactive surfacing, TenantBrain state                       |
| **Twin orchestrator** (`twin-orchestrator`) | Reasoning, proposals, proactive monitoring, coordination, workflow engine                        |
| **Agent registry** (`agent-registry`)       | Which agents exist, what they can do                                                             |
| **Capability resolver** (in `mcp-pool`)     | Given intent + context, resolves target: internal binding, remote MCP upstream, or another agent |

### Agent-to-agent must not be peer-to-peer

Tools and agents **do not** talk directly, and **never** receive unrestricted
Spine access. The only path:

```
Tool / Agent intent
  → Capability Fabric
  → authority + scope resolution
  → SCOPED context bundle        ← minimum relevant context only
  → Governance
  → Hermes
  → execution provider
  → outcome + evidence
  → re-ingestion
```

The platform shares the **minimum relevant context**: permitted entities and
fields, the evidence required for the task, the approved capability, the
execution lineage. **It never shares the organization's whole memory.**
Collaboration through shared organizational context stays controlled, auditable
and tenant-safe.

## 8. Triage and memory promotion

**Triage** classifies by **relevance and impact** (`gateway/src/memory-governance.ts`).
Every Twin output — reflection, proposal, learning, voice turn — is a _signal_
emitted through the governed memory pipeline (`emitTriageInput`). **No direct
writes to canonical truth.**

```
signal → TRIAGE (relevance · impact)
       → operational memory        (scope: personal | org; TTL; rebuildable)
       → accumulation
       → PROMOTION (Hermes, governed, requires authority)
       → Fortress Spine + promotion record
```

Memory has both **scope** (`personal` / `org`) and **type**, and is governed —
never promoted by volume or age alone.

## 9. Governance is a hard gate

No approval token → no external mutation. Any capability with outside effect goes
`prepare_action` (immutable plan) → `approve_action` (authorization), fully
audited. Model choice, provider choice and agent delegation never bypass it.

## 10. Model- and provider-agnostic execution

Model ids are namespaced `provider/model` behind one interface: `@cf/*` →
Cloudflare Workers AI (free, no key); `openrouter|anthropic|openai|x-ai/*` →
OpenRouter. Selection is config-driven with an **explicit, reported** fallback
chain — never a silent substitution. Provider names never appear in app logic;
keys are Secrets Store bindings.

## 11. Canonical runtimes (one deployable owner per responsibility)

Activation · Integration · Loader · **Normalization / Triage** · Adaptive Spine ·
**Projection Engine** · Twin · Capability · Governance · **Hermes execution** ·
Sync / Reconciliation.

Packages may stay internally modular, but each lifecycle responsibility should
have exactly one deployable owner. Where several services currently overlap on
one responsibility, that is convergence debt — tracked in the wiring ledger.

## 12. Services in the release lane

Deployed by **one** path — `Release Core Workers`, manually dispatched,
test-first, dependency-ordered, **gateway always last**:

```
pipeline → connector → mcp-connector → connector-sync → knowledge → continuity
→ intelligence → workflow → provider-management-mcp → integration-management-mcp
→ spine → mcp-pool → twin-orchestrator → iw-agent-runtime → webhook-ingress
→ gateway
```

Order is not cosmetic: a Worker must be deployed **before** anything that binds
it, or the dependent deploy fails on a dangling reference.

## 13. Local-first convergence

Every mutation carries a full lifecycle:

```
local state → outbox record → sync policy → provider attempt
→ outcome event → verification → reconciliation → final Spine state
```

## 14. How a frontend connects

1. **Build time** — one variable: `NEXT_PUBLIC_IW_API_URL` (server SSOT: `PLATFORM_API_BASE_URL`).
2. **Bootstrap (public, pre-auth)** — `GET /api/v1/platform/client-config`: base URL, auth provider, **publishable** keys, flags, runtime profile. Never secrets.
3. **Auth** with the returned provider.
4. **First authed call** — `GET /api/v1/workspace/discovery`.
5. **All data** via the Gateway; capabilities via `resolve → prepare immutable plan → approve`.

## 15. Runtime profiles and environments

Profiles: **Development → Customer Zero → Customer Production**, promotion
one-way, each fully isolated (tenant, credentials, Pool, queues, evidence, audit).

Surfaces: local `dev`, demo `test`, live `prod` (`production` is an alias only).
**Test and prod must never share** KV, Queues, D1, R2, Vectorize, Durable
Objects, secret stores or service bindings.

```bash
pnpm check:binding-isolation   # shared / unusable / prod-in-test bindings
pnpm release:check -- --environment test
pnpm release:deploy -- --environment test --service core --dry-run
```

Production additionally requires `--confirm-production`, `CLOUDFLARE_API_TOKEN`, and CI.

## 16. Public surfaces (and the one that is not)

| Surface                     | Audience                 | Contract                          |
| --------------------------- | ------------------------ | --------------------------------- |
| **IW-Spine-Network MCP**    | Users / external clients | Exactly the **19 IW Spine Tools** |
| **IW-Spine-Network Plugin** | Users, inside an AI host | MCP-backed app + launch path      |
| **MCP Pool**                | **Internal only**        | 55 capabilities — never published |

Public catalogue: `/api/v1/platform`, `/packages`, `/services`, `/endpoints`,
`/openapi.json`. It may describe Gateway contracts but must never reveal Worker
bindings, service addresses, credentials or tenant connection details.

## 17. Secrets

All secrets are Cloudflare Secrets Store bindings — never in code, never in a
committed `.env`. Server env access goes through `packages/config` (the SSOT); no
service reads `process.env` ad hoc.
