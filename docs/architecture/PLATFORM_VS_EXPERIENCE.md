# Platform vs Experience — Architectural Separation for IntegrateWise

*An architectural doctrine for separating the IntegrateWise Platform from its user-facing Experiences so that "what we build" and "what the user sees" are designed, owned, and evolved independently.*

---

## 1. Purpose

This document establishes an architectural separation for IntegrateWise between:

- **The Platform** — the set of services, runtimes, engines, contracts, and capabilities that own business state and operational continuity.
- **The Experience** — the set of user-facing applications that consume the Platform to deliver outcomes to humans (and, where applicable, to agents).

The doctrine is operational. It sets ownership boundaries, names what each thing is and is not, defines the contracts that cross the boundary, and prevents a recurring class of architectural error.

The recurring error is using the word **Workbench** for both the architectural capability (e.g. "the Workbench runs the 8-stage pipeline") and the user-facing surface ("open the Workbench to see your deals"). Once both are named "Workbench", teams stop asking *who owns this*, *which level is the constraint*, *what version is this*, and *what does it depend on*. Architecture drifts. The Platform starts to look like the UI; the UI starts to look like the engine.

The fix is to reserve **Workbench** for the primary user Experience and reserve **Platform** for any architectural capability. The two then evolve along different cadences, on different teams, with different versioning semantics.

---

## 2. The doctrine

### 2.1 Platform Doctrine

> **IntegrateWise is a Business Continuity Platform.**
>
> It consists of independent platform services that manage identity, connectivity, continuity, intelligence, governance, execution, knowledge, and operational state.
>
> Each Platform exposes a versioned API and event surface and may be consumed by multiple Experiences. A Platform may be replaced in place without requiring Experience replacement. A Platform has no client-side rendering semantics.

### 2.2 Experience Doctrine

> **The User Workbench is the primary human Experience built on top of the IntegrateWise Platform.**
>
> It adapts itself to the user, role, context, permissions, and connected ecosystem.
>
> The Experience does not implement Platform logic.
>
> It consumes Platform capabilities through their public contracts.

### 2.3 Why two doctrines and not one

A single doctrine either under-claims the engineering depth (Experience-only) or under-claims the user value (Platform-only). Both happen in real markets: Windows reads as a Platform to enterprise architects; "the desktop" is what humans talk about. Saying either alone misses the other audience.

Two doctrines, paired, address both cleanly:

- The **Experience doctrine** ("One User, One Workbench") goes on the homepage, sales decks, onboarding.
- The **Platform doctrine** ("Business Continuity Platform") goes on architecture pages, partner briefs, RFP responses, federal-grade compliance talks.

Both are true at the same time.

---

## 3. The OS analogy in full

### 3.1 Windows as a model

```
Windows
───────
Kernel
Memory Manager
File System
Networking
Security
Drivers
Graphics
Scheduler

↓
Desktop
Explorer
Settings
```

A Microsoft engineer does not say "there is no file system because Explorer exists." A Windows user does not say "the Desktop is my file system." Both statements would be wrong. The two layers are real. They have different consumers. They evolve at different rates.

**Mapping to IntegrateWise:**

| OS | IntegrateWise |
|---|---|
| Kernel | Trust Platform (Identity, Tenant, Capability, Governance) |
| Memory Manager | Memory Platform + cache fabric |
| File System | Spine Platform (the only writer to canonical state) |
| Networking | Integration Platform + Connector Fabric + MCP Fabric |
| Security | Governance Platform + Audit / Observability |
| Drivers | Platform adapters (Connector adapters; SDK adapters) |
| Graphics | RENDER Platform (theme + projection engine) |
| Scheduler | Pipeline Platform + Signals Platform |
| **Desktop** | **User Workbench** |
| **Explorer** | **Entity 360 / Projections** |
| **Settings** | **Admin Console** |

### 3.2 What the analogy disallows

Three errors the analogy rules out structurally:

- **Treating Experiences as Platforms.** A UI surface is not an architectural capability; it may not own canonical state; it must not bypass APIs.
- **Treating Platforms as Experiences.** A capability without a stable public contract is a leaky abstraction; the Workbench will end up depending on a database column's behaviour because no API existed.
- **Confusing elevation with ownership.** A "Promoted To" link in a UI is a UX affordance; it is not a system-of-record endorsement. The Spine Platform owns elevation. The Workbench displays it.

---

## 4. The Platform

### 4.1 Platform catalogue

```
IntegrateWise Platform

├── Identity Platform
├── Tenant Platform
├── Integration Platform
├── Discovery Platform
├── Marketplace Platform
├── Schema Platform
├── Pipeline Platform
├── Spine Platform
├── Knowledge Platform
├── Memory Platform
├── Entity Platform
├── Intelligence Platform
├── Twin Platform
├── Governance Platform
├── Capability Platform
├── Automation Platform
├── Signal Platform
├── Projection Platform
├── Search Platform
├── Analytics Platform
├── Notification Platform
└── API Platform
```

Each is a first-class architectural capability. Each has its own API, event surface, owner, lifecycle, and consumption profile.

### 4.2 Platform definitions

| Platform | Owns | Primary state | Public contract |
|---|---|---|---|
| **Identity Platform** | Users, sessions, principals, OIDC/SAML, device signals | Identity records (anonymised at rest); session tokens | Identity API; Identity events |
| **Tenant Platform** | Tenant lifecycle, regional residency, plans, billing posture | Tenant records; tenant-scoped keys | Tenant API; tenant switching events |
| **Integration Platform** | Mechanics of connecting to external systems; adapter registry; transport (OAuth/MTLS/webhook) | Connection records; OAuth tokens; webhook secrets | Integration API; connection events |
| **Discovery Platform** | Finding available connectors, MCP servers, capabilities, templates | Indexed catalogue of providers, MCP servers, templates | Discovery API; discovery events |
| **Marketplace Platform** | Connector publishing, templating, packaging, version pinning | Connector manifests; published versions | Marketplace API; marketplace events |
| **Schema Platform** | Connecting-tools' data models into canonical types; reference data | Canonical type definitions; reference datasets | Schema API; schema events |
| **Pipeline Platform** | The 8-stage pipeline (Analyze → Classify → Filter → Refine → Extract → Validate → Sanity Scan → Sectorize) | Pipeline runs; per-stage logs; stage lineage | Pipeline API; pipeline events |
| **Spine Platform** | Canonical state (the only writer). Append-only history | Canonical entities; immutable history | Spine API; spine events |
| **Knowledge Platform** | Graph of concepts and entities; provenance of unstructured evidence | Knowledge graph nodes/edges; entity links | Knowledge API; knowledge events |
| **Memory Platform** | Short-term, long-term, and organisational memory | Memory records (encrypted, PII-aware) | Memory API; memory events subject to HITL |
| **Entity Platform** | The fusion / 360 view over Spine and Knowledge | Entity 360 projections (read-only) | Entity API; entity events |
| **Intelligence Platform** | LLM orchestration, retrieval, calibration, evaluation | Model registry; prompt library; calibration sets | Intelligence API; retrieval and cache events |
| **Twin Platform** | The Digital Twin proposer runtime; proposal lifecycle | Proposals; confidence scores; evidence refs; alternatives; reversibility | Twin API; proposal events |
| **Governance Platform** | Capability grants, policies (OPA/Cedar), HITL state machine, audit | Policies; capability grants; audit log | Governance API; governance events |
| **Capability Platform** | The unified capability layer: connectors, MCP, API wrappers; agent-tool surface | Capability descriptors; capability tokens | Capability API; capability events |
| **Automation Platform** | Triggers, recipes, schedules, action invocations | Recipes; runs; action logs | Automation API; automation events |
| **Signals Platform** | Real-time out of the pipeline and into Experiences; presence; pub/sub | Channel subscriptions; signal backlog | Signals API (WebSocket); signals events |
| **Projection Platform** | Read-side projections of canonical state, per-(tenant, surface) | Maintained projections; staleness metrics | Projection API; projection events |
| **Search Platform** | Hybrid (lexical + vector) search across Spine, Knowledge, Memory | Indexes; ranking models; facet sets | Search API; search events |
| **Analytics Platform** | Aggregations, derived metrics, time-series, cohort, explainability | Metric definitions; cohort tables; explanation logs | Analytics API; analytics events |
| **Notification Platform** | Multi-channel (in-app, email, Slack, Teams, push) | Notification definitions; delivery state | Notification API; delivery events |
| **API Platform** | The contract layer itself: API gateway, versioning, rate limiting, RBAC, idempotency | Rate-limit windows; API keys; contract versions | API gateway and IAM events |

### 4.3 Platform responsibilities

For every Platform, the following five responsibilities are mandatory:

1. **Own its canonical state.** No other component may write to its primary data store. Other Platforms depend on it via its public API.
2. **Expose a versioned API.** Every read, write, and subscribe operation has a contract. Semantic versioning is enforced. Old versions are supported for at least one major version cycle.
3. **Expose an event surface.** Other Platforms integrate via events, not by polling. Event schemas are versioned.
4. **Be operable.** Health, latency, error budget, saturation, freshness, drift, and queue depth are first-class metrics mapped to the Observability Platform. Each Platform is owned by one engineering team with an on-call rotation.
5. **Be replaceable.** Replacement is via API compatibility, not by deletion of upstream callers. The Spine Platform is the most important of these.

### 4.4 Inter-Platform contracts (the vertical rules)

A Platform may consume only Platforms at a strictly lower layer. The layer stack is:

```
Foundation                 API Platform · RENDER Platform · Runtimes · Data plane(s)
Connectivity + Behaviour   Integration · Connector Fabric · MCP Fabric
                           Capability Fabric · Automation · Signals
                           Notification · Discovery · Marketplace
Intelligence + Data        Twin · Memory · Knowledge · Spine · Pipeline
                           Schema · Search · Analytics · Entity (projection-only)
Trust + Observability      Identity · Tenant · Capability · Governance
                           Observability
Experiences (consuming)    Workbench · Admin Console · Marketplace UI · Studio*
                           Dashboards · Mobile · CLI · Slack · Teams · API
```

Two rules follow:

- **Layer-bounded dependencies.** A Platform subscribes only to the public contract of lower-layer Platforms. Direct database access to a peer's primary store is forbidden. Direct function calls bypassing a contract are forbidden.
- **Cycle detection.** No Platform may both consume and provide a contract to the same other Platform at the same layer. Cycles break observability and create feuds between teams; flatten them at signature change.

The layer rule is broken intentionally only by the **Trust + Observability** stratum: it consumes the whole stack and is consumed by the whole stack. Trust is a horizontal. So is Observability. They live in their own strata by intent, not by accident.

### 4.5 The Spine Platform as the only writer to canonical state

This rule is more important than any architectural pattern:

> **The Spine Platform is the only writer to canonical state.**
>
> Every other Platform writes only through the Pipeline Platform to the Spine, after Stage 8 approval.
>
> Flow C (AI) writes only via the Twin Platform, which emits proposals that the Governance Platform gates.

Three implications:

- The Spine Platform owns the only schema, the only audit log, and the only snapshotting discipline.
- All other "X-store-Y-optimisation" attempts must be either explicitly temporary caches (Projection Platform) or derived stores (Analytics Platform), never authoritative copies.
- "Pushback to source systems" is a governed action emitted via Twin Platform; it is never a write to the Spine.

---

## 5. The Experience

### 5.1 Experience catalogue

```
IntegrateWise Experiences

─ Humans ─

User Workbench           primary human Experience (tenanted, role-projected)
Admin Console            tenant, capability, billing posture, regional residency
Developer Portal         SDK, docs, sandbox tenants, runnable examples
Partner Portal           publishing connectors and templates to the Marketplace
Marketplace UI           browse, install, configure, pin, upgrade
Governance Console       policy authoring, capability grants, approval queues, audit
Twin Studio              low-code authoring of Twin proposals and evidence flows
Connector Studio         connector manifest authoring, OAuth wrapper design
Automation Builder       recipes, triggers, schedules
RENDER Studio            projection layouts, themes, tokens
Observability Dashboard  pipeline health, signals latency, freshness, drift

─ Agents ─

Agent Console            multi-agent runtime inspector
Twin Inspector           per-proposal evidence viewer and confidence drill-down

─ Channels ─

Mobile                   iOS, Android, push-notification-aware
CLI                      operator + admin
Slack                    ops + signals + approvals inside Slack CDW
Teams                    ops + signals + approvals inside Teams
Webhooks Receiver        inbound and outbound
API Console              curl-grade interaction
```

### 5.2 Experience definitions

| Experience | Consumes | Primary output |
|---|---|---|
| **User Workbench** | Entity, Twin, Signals, Projection, Search, Notification, Memory (read-only), Capability | Multi-projection view per (tenant, role, context) |
| **Admin Console** | Tenant, Capability, Governance, Identity, Integration, Marketplace | Operational configuration |
| **Developer Portal** | All Platform read paths, scaffolded tenants | Runnable examples and SDK references |
| **Partner Portal** | Marketplace, Integration, Schema, Governance | Published connectors and templates |
| **Marketplace UI** | Discovery, Marketplace, Capability | Browse, install, configure, pin, upgrade |
| **Governance Console** | Capability, Governance, Audit, Twin, Pipeline | Policy authoring and approval queues |
| **Twin Studio** | Twin, Intelligence, Governance, Memory, Knowledge | Twin proposal authoring and evidence flows |
| **Connector Studio** | Integration, Marketplace, Schema, Capability | Connector manifest authoring and OAuth wrapping |
| **Automation Builder** | Automation, Capability, Signals, Notification | Recipes and triggers |
| **RENDER Studio** | RENDER, Theme tokens, Projection | Layouts and themes |
| **Observability Dashboard** | Observability, Signals, Pipeline, Spine, all Platforms' metrics | Health, latency, drift view |
| **Agent Console** | Twin, Capability, Governance, Intelligence | Multi-agent runtime inspector |
| **Twin Inspector** | Twin, Governance, Knowledge, Memory | Per-proposal evidence viewer and confidence drill-down |
| **Mobile** | User Workbench subset (projection), Notification, Signals | Operator-grade mobile |
| **CLI** | API Platform, Tenant, Capability | Operator + admin |
| **Slack** | Signals, Notification, Governance, Capability | Ops + approvals inside Slack CDW |
| **Teams** | Signals, Notification, Governance, Capability | Ops + approvals inside Teams |
| **Webhooks Receiver** | All Platform outbound events, Capability | Inbound and outbound webhooks |
| **API Console** | API Platform | curl-grade interaction |

### 5.3 Experience responsibilities

Every Experience must satisfy the following five:

1. **Be replaceable.** New Experiences can be added; old ones can be deprecated; users migrate through the catalogue.
2. **Read only via Platform APIs.** No Experience may bypass a Platform's public contract to access canonical state.
3. **Emit user actions as Platform-graded events.** "User clicked X" is a Platform event, not a UI-side state mutation.
4. **Render through a single theming contract.** Themes (Individual, Corporate) are part of the RENDER Platform's contract, not per-Experience styling decisions.
5. **Be themable.** Theme switching is a token-level swap, not a fork.

### 5.4 What the Workbench is and is not

The **User Workbench** is one Experience among many. Its specifics:

- A **multi-projection view** that joins Entity, Knowledge, Memory, Twin, Signals, Search, Notifications, Automation, and (optionally) Analytics into one or more per-(tenant, role) projections.
- A **themable** application. The Individual and Corporate themes are visual contracts delivered by the RENDER Platform.
- **Drill-aware**: it always ends its drill-down at Entity 360 or a Proposal, never inside an external tool's UI.
- **HITL-aware**: every consequential path lands in Approvals (the Workbench UI is one of the upstream surfaces that emits approval work).
- **Memory-aware**: it consumes Memory but never writes to it directly (the Twin Platform and HITL always do).
- **Action-aware but never action-autonomous**: it forwards an approval to the Automation Platform and waits for the Signals Platform to confirm the loop closed.

What the Workbench **is not**:

- It is not an integration engine.
- It is not a database.
- It is not a pipeline runner.
- It is not the Spine.
- It is not the Twin.
- It is not the Authority.

It is a thin, opinionated projection over the Platforms.

---

## 6. The boundary rules

### 6.1 The boundary, in one diagram

```
┌────────────────────────── EXPERIENCES ───────────────────────────┐
│                                                                 │
│  User Workbench  ·  Admin Console  ·  Developer Portal          │
│  Partner Portal  ·  Marketplace UI  ·  Governance Console      │
│  Twin Studio  ·  Connector Studio  ·  Automation Builder       │
│  RENDER Studio  ·  Observability Dashboard                     │
│  Agent Console  ·  Twin Inspector                               │
│  Mobile  ·  CLI  ·  Slack  ·  Teams  ·  Webhooks  ·  API       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ Platform APIs (versioned, RBAC'd, tenant-bound)
                              │ Platform events (versioned, schema-registered)
                              │
┌────────────────────────── PLATFORM ──────────────────────────────┐
│                                                                 │
│  Connectivity+Behaviour   Integration · Connector Fabric        │
│                           MCP Fabric · Capability Fabric        │
│                           Automation · Signals · Notification  │
│                           Discovery · Marketplace              │
│                                                                 │
│  Intelligence+Data        Twin · Memory · Knowledge · Spine    │
│                           Pipeline · Schema                    │
│                           Search · Analytics · Entity          │
│                                                                 │
│  Trust+Observability      Identity · Tenant · Capability        │
│                           Governance · Observability           │
│                                                                 │
│  Foundation               API Platform · RENDER Platform        │
│                             Runtimes · Data plane(s)            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Allowed crossing edges

- **Experience → Platform:** reads (API call), subscriptions (event), actions (governed) — all with tenant scope, RBAC, idempotency.
- **Platform → Platform:** strictly layer-bounded and via a versioned contract; cycle detection enforced.

### 6.3 Forbidden crossing edges

- Experience → Experience direct dependency (only via a shared Platform API).
- Experience → Platform primary store (no direct DB access).
- Platform → Experience (no callback into UI logic).
- Two Platforms at the same layer exchanging events (must be flattened or through a single contract).

### 6.4 Edge ownership and contracts

Every cross-boundary edge has:

- An **owner team** (the producing Platform or Experience team).
- A **contract** (versioned OpenAPI for APIs; schema-registry record for events).
- A **SLO** (latency, availability, freshness, error budget).
- A **deprecation plan** (when v(N) lands, v(N-1) lives for how long).
- **Contract tests** in CI, breaking the build if the consumer would fail.

---

## 7. Naming conventions

| Layer | Naming convention | Example |
|---|---|---|
| Capability with runtimes and state | `<Capability> Platform` | `Spine Platform`, `Pipeline Platform`, `Twin Platform` |
| API/contract surface | `<Capability> API` | `Spine API`, `Twin API`, `Capability API` |
| Data store / engine | `<Capability> Engine` / `<Capability> Store` | `Spine Engine` (Postgres + RLS), `Knowledge Graph Engine` |
| Renderable UI console | `<Capability> Console` or `<Capability> Studio` | `Governance Console`, `Twin Studio`, `Connector Studio` |
| Primary end-user Experience | **User Workbench** (reserved term) | `User Workbench` only |
| Per-department / per-role UI fragment | `<Dept> Projection` (delivered through RENDER) | `Sales Pipeline Projection`, `CS Health Projection` |
| Theme / visual system | `<Theme Name>` | `Individual`, `Corporate` |
| Layer-bridging integration service | `<Flow> Fabric` | `Capability Fabric`, `Connector Fabric`, `MCP Fabric` |

**Contract rule.** Every Platform exposes a versioned API surface (with a contract test suite) and an event surface (with a schema registry). Every Experience reads only APIs/events — no Platform internal database is ever directly accessible to an Experience.

**Versioning rule.** Platforms evolve major↔minor:
- Breaking change → major API version; old Experiences remain on prior version until they migrate.
- New optional capability → minor; existing Experiences ignore it.

**Source-of-truth rule.** Each Platform owns one canonical store. Spines are the only writers to the SSOT store. The Twin never reads a raw store directly; it reads through projections.

---

## 8. What goes wrong without the separation

Five failure modes made likely by treating Workbench as both architecturally and experientially:

1. **UI creep into the engine.** A team edits a UI component to "fix" a pipeline. Two weeks later, the pipeline regression test fails because the contract has changed; pipeline architecture is now hostage to UI choices.
2. **Engine leak into the UI.** A team exposes a Platform-internal column on the Workbench because it was the path of least resistance. Now there is no API versioning for that column, and the Workbench's behaviour is locked to that column's existence.
3. **Capability duplication.** The Workbench grows its own private OAuth handler because it didn't know an Integration Platform capability existed. Cleanup is months-long.
4. **Trust violation.** The Workbench writes to the Spine directly because a CTA needs to be fast. Now state mutate-thee bypasses the Pipeline, and the doctrine collapses.
5. **Operational blindness.** Without the Observability stratum owned by a Platform, the Workbench team becomes the de-facto SRE for the whole stack. Burnout and quiet outages follow.

Each of these is structurally impossible when the boundary is enforced.

---

## 9. Adoption playbook

A practical sequence to land the doctrine inside an existing team and product.

### Phase 0 — Language lockdown
- Single vocabulary: Platform, Experience, Projection, Projection contract.
- Workbench means user Experience only.
- Update architecture pages, RFP decks, internal docs.

### Phase 1 — Inventory
- List current "Workbench-shaped" things.
- For each: place it on Platform or Experience side; if both, split it.
- Publish a mapping: feature ↔ Platform ↔ Experience ↔ owning team.

### Phase 2 — Contract definition
- For each Platform, declare its public API surface (versioned).
- For each Platform, declare its event surface (schema-registry entry).
- For each Experience, declare its read-side dependencies as a list of contract versions.

### Phase 3 — Boundary enforcement
- ESLint / custom linters forbid crossing forbidden edges.
- Platform DBs run on isolated credentials; only Platform teams hold the credentials.
- Contract test suite is CI-blocking per Platform.

### Phase 4 — Migration
- One canonical Projection per Experience; Experiences are rewritten to consume only projections.
- Internal Machinery (formerly inside the Workbench) is migrated to the appropriate Platform.

### Phase 5 — Telemetry
- Observability Platform owns cross-stack health.
- Each experience owns its own UX metrics.
- Boundary-crossing traffic is the union's most measured surface.

### Phase 6 — Public posture
- Marketing page shows the **User Workbench** as the user face.
- Architecture page shows the **Business Continuity Platform** as the architectural face.
- Partner briefs show the **Capability Fabric** as the integration face.

---

## 10. Worked examples

### 10.1 Sales AI proposes "Route new lead to AE Alex"

- **Twin Platform**: identifies proposal, computes confidence 0.78, lists evidence references and alternatives.
- **Governance Platform**: 0.78 ∈ review band → emits an Approval event.
- **Signals Platform**: push to Subscribers in <500 ms.
- **User Workbench**: receives Approval event, displays a Proposal Chip in the Sales Pipeline Projection with the same content (read-only).
- **Approval action**: a human clicks Approve.
- **Identity Platform**: confirms the human's identity and capability to approve.
- **Capability Platform**: issues a capability token scoped to the action.
- **Automation Platform**: routes to "Salesforce update + Slack DM" via the Capability Fabric.
- **Integration Platform**: invokes Salesforce + Slack API calls (Flow A).
- **Pipeline Platform**: receives events, runs the 8-stage pipeline.
- **Spine Platform (after Stage 8)**: writes the new owner into canonical state and emits a Spine event.
- **Projection Platform**: refreshes the Sales Pipeline Projection.
- **Signals Platform**: emits a "lead.routed" event.
- **User Workbench**: receives the signal; Pipeline Drawer animates the update.

What the Workbench did: render, accept a click, render again.
What it did *not* do: orchestrate, invoke, write, decide.

### 10.2 Support email arrives

- **Integration Platform**: receives an inbound webhook (e.g., Zendesk).
- **Pipeline Platform**: 8 stages execute on the payload.
- **Spine Platform**: canonical Ticket entity updated.
- **Knowledge Platform**: emails linked to Contact → Knowledge nodes (Flow B).
- **Twin Platform**: proposes "draft reply with KB links; escalate if sentiment-negative" with confidence 0.81.
- **Governance Platform**: gates review.
- **User Workbench (Support Projection)**: receives Approval event; renders Proposal.
- **Approval**: human accepts edits sends; Automation Platform routes reply.
- **Signals Platform**: confirms loop close.
- **Projection Platform**: ticket state refreshes.

The Workbench's role: receive, render, dispatch approval. That's all.

### 10.3 New connector onboarding

- **Discovery Platform**: detects MCP server `linear-mcp` (external).
- **Marketplace Platform**: receives a publish request from `linear-mcp`'s maintainer.
- **Connector Studio (Experience)**: maintainer authors manifest; previews the normalised schema; commits v0.1.0.
- **Integration Platform**: registers adapter; spins up capability descriptor.
- **Capability Platform**: surfaces Linear capabilities under one tenant's tenant.
- **Schema Platform**: maps Linear's Project ↔ canonical `Sprint` / `Task`.
- **User Workbench**: this is invisible — the integration Installation UI is the Marketplace UI Experience.

The connector integration ends up in the marketplace, not the Workbench. The Workbench sees only the resulting *data*.

---

## 11. Closing posture

- **"Workbench"** is reserved for the primary end-user Experience.
- **"Platform"** is the architectural term. Use it on architecture diagrams, RFP decks, partner briefs.
- **"Experience"** is the product term. Use it in product briefs, marketing, design systems.
- **"Projection"** is the bridging term. A projection is the unit of state delivered by a Platform to an Experience — versioned, RBAC'd, tenant-bound.
- **"Continuity"** is the doctrinal claim at the Platform level.
- **"One User, One Workbench"** is the doctrinal claim at the Experience level.

The two doctrines pair: **a Business Continuity Platform expressing itself to a human as a Workbench.**

---

*End of document.*
