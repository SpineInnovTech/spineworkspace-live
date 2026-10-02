> From: https://chatgpt.com/c/6a6fb247-88e4-83ee-b8c4-0ea3672990c7

# you asked

message time: 2026-08-03 02:40:29

You’ve spotted a genuine problem, and it’s deeper than wording: there are actually two different 8-stage pipelines in your source docs, and they describe two different things. Conflating them is the real inconsistency.

Here’s what the sources actually say:

- Ingest → Parse → Extract → Normalize → Deduplicate → Link → Score → Write — this is the canonical data/normalizer pipeline (“never changed since Phase 2”). It’s how a raw record becomes a canonical Spine entity. This is the Loader → Normalizer → Spine Writer flow.

- Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote — this is the mental-model / Continuity-Loop pipeline from the Superhuman “8-stage Pipeline” doc. It includes Govern (HITL) and Promote — i.e. the governance/promotion path, not just normalization.

---

# chatgpt response

Exactly. The fix is **not to choose one pipeline and delete the other**. The fix is to name them as separate layers and define how they compose.

## 1. Canonicalization Pipeline

**Purpose:** Convert a raw source record into a canonical Spine entity.

**Flow:**

`Ingest → Parse → Extract → Normalize → Deduplicate → Link → Score → Write`

**System boundary:**

`Loader → Normalizer → Spine Writer`

This pipeline handles:

- Source ingestion
- Schema interpretation
- Field extraction
- Canonical normalization
- Duplicate resolution
- Entity and relationship linking
- Confidence scoring
- Persistence into the Spine

Its output is a **written canonical entity, fact, event, or relationship**.

This should remain the authoritative technical pipeline for the data plane.

---

## 2. Continuity and Promotion Pipeline

**Purpose:** Move information from raw intake through interpretation, governance, routing, and promotion into trusted organizational continuity.

**Flow:**

`Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote`

This pipeline handles:

- Information-type classification
- Contextual enrichment
- Destination and capability routing
- Human-in-the-loop governance
- Trust or lifecycle decisions
- Promotion into a higher-order knowledge, memory, workflow, or operational state

Its output is a **governed and promoted continuity object**, not merely a normalized record.

This is better understood as the control-plane or lifecycle pipeline.

---

## How they relate

The normalization pipeline is a **technical subflow inside the broader Continuity Loop**, not an alternative version of it.

A more accurate composite model is:

```text
Continuity Loop
│
├── Ingest
├── Parse
├── Classify
├── Extract
│
├── Canonicalize
│   ├── Normalize
│   ├── Deduplicate
│   ├── Link
│   ├── Score
│   └── Write
│
├── Enrich
├── Route
├── Govern
└── Promote
```

Some stages may execute asynchronously or in a different order depending on the object type, but conceptually:

- **Canonicalization establishes identity and truth.**
- **Enrichment adds context.**
- **Routing determines where the object belongs or what capability should process it.**
- **Governance determines whether it is permitted or trusted.**
- **Promotion changes its lifecycle status or operational significance.**

## Documentation rule

The phrase **“8-stage pipeline” should never appear unqualified**.

Use these names consistently:

- **8-stage Canonicalization Pipeline**
- **8-stage Continuity and Promotion Pipeline**

And reserve **“never changed since Phase 2”** specifically for:

`Ingest → Parse → Extract → Normalize → Deduplicate → Link → Score → Write`

That removes the apparent contradiction without rewriting either source’s actual architecture.

---

# you asked

message time: 2026-08-03 02:43:46

Architecture Reference
MONDAY, AUGUST 3 2026
SpineWorkspace
Final Architecture
SpineWorkspace is an Operational Continuity Platform: a persistent memory layer beneath the SaaS stack and above the models, where foundational models are rented intelligence and enterprise business context is owned infrastructure. Verified against the canonical freeze of 2026-07-27 and the operational-continuity architecture. It solves three failures at once — context fragmentation, AI amnesia, and shadow automation — with one control plane (Auth × Spine), a governed ingress pipeline, and managed MCP. The invariant everywhere: the Spine holds truth, the Projection Engine shapes each view, the Continuity Loop keeps it current, the Twin surfaces evidence on demand, and the Evidence Chain makes every intelligence traceable. Data flows inward asynchronously to build context; actions flow outward only through a human approval gate, then reconcile. The frontend never owns truth, holds credentials, or marks an action complete before reconciliation. Diagrams below map the problem, the system, the flows, the pipeline, and the user loop.

Organization / Tenant
Workspace
Mandatory Base Spine · canonical truth
Projection Engine · sole Workbench composer
Adaptive Workbench
Twin · contextual, per-object, evidence-first
Governed Capability Execution · HITL
Outcome · Sync · Reconciliation
Organizational continuity
Fig. 1 — Core product hierarchy. Each layer flows down into governed execution and reconciliation; outcomes loop back as organizational continuity.

I. The Problem & The Control Plane

1. Three structural failures
   Enterprise context is fragmented across dozens of SaaS silos, and unanchored AI makes it worse. Each app is an isolated database of record, so staff act as manual middleware — cross-referencing and copy-pasting to reconstruct history. Bolting LLMs on introduces three failure modes:

Systemic amnesia: every session is isolated; the model must be re-briefed on account history and past decisions.
Hallucination: without governed access to real operational data, agents rely on probability and produce confident errors.
Shadow automation: autonomous agents writing directly to SaaS apps create compliance risk, data corruption, and unauditable actions.
SpineWorkspace answers all three by being an Operational Continuity Platform — a persistent memory layer beneath the SaaS apps and above the models. Foundational models are rented intelligence; enterprise business context is owned infrastructure.

2. Problem → solution
   Fig. 3 — Fragmented tools and amnesiac AI on the left; the owned continuity layer that resolves them on the right.

Before
Salesforce
Slack
Zendesk
GitHub
Jira
Email
isolated silos · manual middleware
Unanchored LLM
Amnesia · loses context
Hallucination · ungrounded
Shadow automation ·
unaudited writes
After
SaaS apps (unchanged)
Continuity Layer (owned)
Persistent memory · governed access
Human-gated execution
Rented model (swappable)
Owned context ≠ rented intelligence
The compounding enterprise moat 3. Control Plane = Auth × Spine
Identity authentication intersects the state engine directly — one control plane, not siloed auth per module. A single sign-on (Descope) establishes the trust perimeter; one authentication propagates roles, department, workspace, and permission scopes across every connected tool. The unified Spine is the single source of truth across four entity types in one lifecycle: Human Goals (intent, rules, directives), AI Proposals (drafts, recommendations), Joint Outcomes (approved executions), and System Signals (telemetry from connected tools). L2 Twin intelligence "kills hallucination" by reasoning only over verified Spine data; L3 Memory "kills amnesia" by preserving history even as employees leave and tools are swapped.

One Auth · identity, tenant, scopes, scoped grants · the trust perimeter
Connected tools
Salesforce, Slack, GitHub…
Ingress pipeline
Loader → Normalize → Signal
Unified Spine
Goals · Proposals ·
Outcomes · Signals
Twin (L2)
reasons over Spine
Workbench
proposal cards
Approval Gate
human sign-off (HITL)
Execution workers
write-back to tools
write-back
Re-ingest → verify → reconcile → memory + audit
Memory (L3)
durable history
Fig. 4 — System map. Data flows inward asynchronously to build context; actions flow outward only through the human approval gate, then reconcile back into the Spine.

II. The Governing Invariants

1. Mandatory Base Spine, additive-only
   Frozen
   Every tenant starts from the same minimum operating contract; role, department, industry, connector, and tenant context may only extend it. Effective Spine = Mandatory Base Spine ∪ department ∪ industry ∪ role ∪ connector ∪ tenant ∪ contextual expansion. No expansion may delete mandatory entities/fields, create a connector-specific physical model, redefine identity/provenance/governance semantics, bypass the governed write path, or treat incomplete provider data as permission to shrink the model. Everything the user sees is a projection over this Spine — no surface owns its own database.

2. Connections are inherited, not owned
   Frozen
   SpineWorkspace never creates duplicate provider connections and never distributes raw credentials. The Capability Fabric makes one Spine the center: every connector authenticates once to the Spine, so a host's connected apps become accessible without re-auth. Connections stay owned by an approved authority (Vercel team, tenant account, Descope, enterprise vault); SpineWorkspace stores only a reference, provider/authority identity, tenant ownership, granted scopes, capability availability, health, expiry, and authorized hosts — then issues short-lived scoped grants.

3. Twin is not the source of truth
   Frozen
   The Twin observes, orients, retrieves, reasons, plans, proposes, prepares, and monitors — it does not own canonical state, self-approve, mutate providers outside the governed path, or write institutional memory without triage/promotion. It is a context-aware intelligence layer that activates per-object on click (not a persistent sidebar chat), reads all Spine layers simultaneously, surfaces structured evidence with confidence, and closes when the user moves on. Every Twin output shows its evidence; provenance is never overwritten.

4. Capabilities never bypass governance; HITL at the boundary
   Frozen
   Capabilities resolve through the Capability Fabric, are checked by Governance, orchestrated by Hermes/Execution, and closed through outcome events, verification, and reconciliation. Every AI-proposed write that touches canonical truth requires human approval (HITL) at the Govern stage; approved writes permanently carry approval_id, approved_by, origin, and confidence. Governance is risk-based, not type-based, and applies uniformly across UI, API, automation, pipelines, agents, and direct tool calls.

5. Deterministic vs. adaptive; ack ≠ closure
   Frozen
   Deterministic parsing/normalization stays deterministic; adaptive classification/synthesis stays proposal-oriented; a provider 200 is not success. The Loader/Triage owns canonical promotion — provider adapters, agents, and UI never become canonical truth directly. Every outcome is re-ingested, verified, reconciled, and re-projected before the Workbench shows a canonical result.

6. Stable shell, adaptive work zone
   Frozen
   Global navigation and the minimum operating structure remain stable; only the work zone adapts. Adaptation happens through navigation entitlements, default route/view, projection selection, fields and layouts, view composition, capability placement, memory surfacing, and density — never by silently redefining the product taxonomy or erasing required controls.

III. One Auth + Connectors (Universal Layer)

1. Not bound to the platform
   Correction
   One Auth + Connectors is the universal identity, connection, discovery, and capability-access layer — consumable by any host, not just apps/platform. Consumers: apps/web, apps/platform, Twin Orchestrator, platform agents, ChatGPT, Claude, MCP clients, plugin hosts, external applications, customer systems, agent runtimes. This is what makes "one auth" technically true: every repo calls the same layer for shared access to data and products-as-projections.

2. Universal surfaces
   These surfaces are host-neutral so any host platform can adopt them.

/auth, /marketplace, /connectors, /discovery, /grants, /hosts, /activity.
/capabilities, /capability-matrix, /connected-tool-matrix, /tool-capability-matrix.
/spine with business context and the connected/tool-capability matrices. 3. Central Auth Portal + Connector Broker
Descope hosted login with an approved client registry, plus a broker that issues scoped grants — not credentials.

Portal: hosted Descope flow validates client_id and redirect_uri against a registry (exact match, no wildcards, no open redirects); issues a short-lived authorization code.
Broker: reads team connections server-side (e.g. Vercel API); issues RS256 JWT grants scoped to explicit providers (e.g. ["stripe","openai"]) with short expiry; stores grant metadata for revocation.
Shared access: already-connected providers grant scoped access to new projects without re-authenticating with the provider.
Public vs protected: marketplace is browsable unauthenticated; managing grants, assigning access, or revoking requires auth. 4. Host-first discovery cascade
The activation host becomes the first node in the tenant's Spine Network; the Discovery Engine unifies all connected sources. If a host (ChatGPT, Claude) already has 50 connected apps, the Integration Manager treats the host as a canonical source and the ADK orchestrator discovers → unifies → deduplicates → shares. The same provider from different hosts is never auto-merged. Discovery yields descriptors, never credentials — descriptors grant no execution authority.

5. Auth vs. connector separation
   Identity auth (who you are) and connector auth (what you've connected) stay separate concerns. Identity/session/tenant/role live in the header + profile block; the Connected Tools tray handles integration connectors only. Bindings split by layer: router-based for internal routing/shell selection; configuration-based (connector catalog, OAuth configs, feature flags, deployment targets) for everything external users configure.

The Spine holds shared business context, the Projection shapes what each user sees, the Continuity Loop keeps it current, the Capability Fabric makes it extensible, the Twin surfaces evidence when the user needs it, and the Evidence Chain makes every piece of intelligence traceable to its original source.

The mental model in one sentence
IV. Tenant Spine & Business Context

1. The Spine must stay generic
   The Spine schema is domain-neutral; development is a first-class domain pack, not the assumed shape. No tenant is assumed to have accounts, opportunities, tickets, repositories, deployments, campaigns, or invoices. All domain entities are tenant-defined, imported, generated, or mapped. Bands: **Shared Business Context**, Knowledge & Evidence, Memory & Continuity. (Retired label: ~~Operational Truth~~.)

2. MCP Spine incorporates the Tenant Spine
   The schema-related (MCP) Spine directly incorporates the tenant Spine schema. When a tenant imports a schema — e.g. a development tenant — it imports the tenant schema with its business context. Business context and business KPIs are primary: they cannot be hardcoded and must be prepared for arbitrary shapes.

3. Spine contents
   The Spine holds meaning, not just records. Generic + tenant + source schemas, entity types/entities, relationships, events, business context/knowledge/processes/objectives/KPIs, capability bindings, agent bindings, schema mappings, lineage, memory, operational state. R2 holds blobs; the Spine holds references.

4. The operating sequence
   Intent flows through full context before it ever touches a tool. Intent → tenant context → business context → entity context → KPI context → knowledge context → capability resolution → policy evaluation → execution → Spine reconciliation → memory + audit.

Ingest · Bind Tenant / Identity
Flow Router
A · Structured Operational
Deterministic Normalize
B · Unstructured Context
Parse / Chunk / Provenance
C · Cognitive Continuity
Adaptive Triage → Promotion
D · Platform
Bind A / B / C
Governance · HITL
Core Spine
Governed writers · canonical truth
Projection Engine → Workbench
Fig. 2 — Four flows, one Spine. A and B normalize deterministically; C passes through adaptive triage and HITL before any memory write; D binds the platform. All converge on the Core Spine, then project.

V. Adaptive Engine, Continuity Loop & Evidence

1. The adaptive triad
   Adaptation expands availability and projection; it never forks the Core Spine or mutates physical schema ad hoc. Adaptive Spine (canonical continuity, extended through versioned additive expansions), Adaptive Workbench (the operational hub of every department as a projection family), and Adaptive AI (Twin + intelligence + capability discovery + Auto-Tuning). The effective Spine is recompiled from Core Spine + role + department + industry + connector category + active context + policy whenever any input changes.

2. Connector installs change the schema, by category
   The category decides the fields, not the tool name — Zendesk and Freshdesk both activate the Support module. Install resolves the primary category → activates the semantic/domain extension bundle → registers canonical mappings and source bindings (no ad hoc ALTER TABLE) → arms pipeline document types and signal detectors → recalibrates composite scores (inactive dimensions excluded, weights normalized to 100%) → invalidates hot state → re-embeds → recompiles projections. Unmapped provider fields are quarantined. Multi-connector collisions retain provenance and source priority; nothing is double-counted. Schema changes are versioned with a 30-day rollback window; after 30 days fields are permanent even if the connector is removed.

3. The Continuity Loop
   The system's heartbeat, running continuously in the background — not a cron job. Two 8-stage pipelines operate at different layers and must not be conflated. The normalizer write-path turns a raw record into a canonical Spine entity: Ingest → Parse → Extract → Normalize → Deduplicate → Link → Score → Write. The continuity processing path governs promotion: Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote. The full loop wraps them: Observe → Understand (normalize + process) → Propose → Govern (HITL) → Execute → Writeback (bidirectional) → Evidence → Remember (memory proposed, HITL before write) → Organize → Learn. Each cycle closes with more context than the last: the Twin reasons better, projections sharpen, the user does less work.

3a. The ingestion pipeline
Fig. 5 — Ingestion by runtime worker. The Loader → Normalizer → Spine Writer segment is the normalizer write-path (Ingest → Parse → Extract → Normalize → Deduplicate → Link → Score → Write); the Signal → Twin → Approval Gate segment is the continuity processing path (Classify → Enrich → Route → Govern → Promote). Data flows inward to the Spine; the Approval Gate holds all outbound actions until a human signs off.

Webhook Ingress / Loader
Ingest · buffer raw payload
Normalizer
Parse · Extract · Normalize
Dedup · Link · Score
Spine Writer
Write · persist canonical entity
Signal Detector
Classify · Enrich · Route
Twin Orchestrator
synthesize proposal
Approval Gate (HITL)
Govern → Promote · frozen until review
Approve
execute · write-back API
Reject
archive · feedback
Provider API
acknowledged
Re-ingest → Verify → Reconcile
acknowledgement is not closure
3b. Managed MCP ingestion, not direct binding
Directive
MCP is re-classified strictly as an internal ingestion protocol — direct external-serving MCP connectors are decommissioned. Unmanaged point-to-point LLM↔server binding fails on token overhead (full schemas every turn), security (prompt injection, confused-deputy across tenants), and connection exhaustion at scale. All MCP traffic routes through two services: the ContinuityBridgeGateway (terminates STDIO/HTTP/SSE transports, enforces SSO-claim auth, logs telemetry, isolates tools behind the enterprise boundary) and the SpineConnectionPool (managed stateful channels, session lifecycle, request multiplexing, graceful failover, and dynamic schema-payload truncation before context reaches the model). This is the same boundary as the internal MCP Pool: it discovers, registers, resolves, routes, and audits — it never executes providers, holds credentials, or writes canonical memory.

Hard rule
No AI-originated canonical write is complete without a corresponding evidence link — the write and the link are atomic. source_links ties every entity to the raw source that created or updated it (with confidence, primary flag, deep link to page/slide/timestamp); intelligence_evidence ties every AI output (signal, health score, Twin recommendation) to the exact source chunks that produced it, with retrieval scores and whether each chunk was actually used. Every entity carries a source badge; every AI output shows confidence and provenance, never overwritten.

5. Auto-Tuning control plane
   The system compresses the journey from blank state to an optimized working state, within explicit policy bounds. Two coordinated domains: a Workbench/UI tuner (default view, field order, capability placement, notification ranking, focus modes) and a Spine/Runtime tuner (hydration sequence, cache policy, projection precompute, capability routing, model selection, retry policy). Every change follows OBSERVED → CANDIDATE → EVALUATED → POLICY_CHECKED → PROPOSED/AUTO_APPROVED → DEPLOYED_TO_COHORT → MEASURED → ACCEPTED/ROLLED_BACK → LEARNED. Low-risk changes auto-apply (visible in a "What changed" log, reversible); shared and structural changes need user or governance approval. Prohibited: deleting mandatory fields, granting permissions, lowering governance thresholds, enabling direct Twin writes to canonical truth, or bypassing the Projection Engine. Tunes the profile and versioned projection config — never canonical data.

VI. Twin Orchestrator & Agents

1. The Twin Orchestrator
   The central intelligence and coordination layer — not another chatbot. It owns intent interpretation, context resolution, agent + capability selection, connection-grant resolution, execution planning, delegation, approval coordination, run supervision, failure handling, result reconciliation, memory updates, and user explanation. Flow: request → Triage → resolve tenant + business context → governed plan → delegate bounded work → agents/capabilities execute → Twin validates and reconciles → Spine, KPIs, memory, audit update. Every agent run stays synchronized with the Twin.

2. Five bounded platform agents
   Twin + Triage face the user
   Five agents run under the Twin; only Twin and Triage communicate with the user — the other three are owned but never user-facing. Users interact with Twin (and, through it, Triage); they never talk to Schema Generator, Schema Orchestrator, or the Auto-Tuner directly.

Twin (communicator + orchestrator): the single user-facing reasoning layer; interprets intent, resolves context, plans, delegates, and explains. Runs on rented cognition over verified Spine data.
Triage (communicator + router): classifies, prioritizes, enriches, and routes incoming work (requests, emails, tickets, alerts, failures, conflicts, approvals, deploy/discovery events); surfaces to the user through the Twin/Workbench.
Schema Generator (internal): inspects sources, detects entities/relationships/events, generates schema + mapping proposals with confidence scores — proposes, never activates.
Schema Orchestrator (internal): owns the schema lifecycle — discovery, comparison, mappings, business-context/KPI/capability binding, breaking-change detection, review/approval, activation, rollback.
Adaptive Auto-Tuner (internal): tunes model selection, prompts, tool ordering, retries, memory retrieval, thresholds, caching, cost under Observe → Recommend → Simulate → Canary → Approve → Apply → Monitor → Roll back; high-impact changes require approval. 3. Category-specific business agents
Beyond the five, business agents are always category-specific — there is no unrestricted generic agent. Each declares entity access, knowledge access, KPI relationships, capability assignments, policies, and runtime. Examples: Sales (Account Research, Opportunity Qualification, Forecast Review); Engineering (PR Review, Incident Triage, Deployment Verification); Finance (Revenue Reconciliation, Invoice Review, Cash Forecast); Customer Success (Account Health, Renewal Risk, Escalation). All run under Twin supervision.

4. Capability model & mandatory business context
   A capability is far more than a tool name, and no capability runs on raw data alone. Each declares provider, connection requirement, input/output schema, entities read/written, business processes/objectives, related KPIs, required scopes/permissions, risk, approval requirements, supported hosts/agents, and environment availability. Effective access = declared capability ∩ tenant availability ∩ inherited connection scope ∩ user/agent permission ∩ host compatibility ∩ environment policy ∩ risk policy ∩ approval policy. Business context, terminology, and KPIs are mandatory and cannot be hardcoded: every operation resolves tenant → business context → entity → KPI → knowledge → capability → policy before execution.

VII. Repository Topology & Ownership Split

1. Three surfaces, one system
   The product must feel like one operating system, not three apps or twelve dashboards.

apps/platform: the complete platform control plane — Twin Orchestrator, five agents, Tenant Spine, business context/KPIs/knowledge, Configuration/Activation/Discovery, Capability + Agent management, Memory, Governance, Deployments, Observability.
apps/web: public marketing + the authenticated business application (Customer Zero tenant, role-based workbenches, marketplace projections, Twin interface).
One Auth + Connectors: the universal layer every repo calls. 2. Microfrontends
Three invokable microfrontends; other surfaces invoke them, as separate deployments where possible.

# Microfrontend Role

1 Auth + Connectors Universal identity, grants, discovery, matrices
2 Onboarding Login / signup / onboarding
3 Platform All platform features (control plane)
Composed surfaces: platform + web, platform + ops (each a microfrontend if not a separate deployment); plus Web (4), Marketing (5), Documentation (6), Ops.

3. Inherited vs. owned
   Load-bearing
   apps/web inherits platform contracts and owns its own memory.

Inherited from platform: authentication, connectors, projections, Spine schema, business context, KPIs, capability registry + matrices, host grants, policies, platform + admin feature availability. Admin/platform UI renders in apps/web but as inherited/federated modules (route slots, launch cards, embedded previews) — never a duplicated control plane.
Owned by the repo: agentic memory, personal memory, operational memory, workbench layout preferences, notifications, personal activity. 4. Customer Zero & role-scoped access
Customer Zero is the full tenant-admin view — it sees everything; every other user sees a role-scoped sidebar. Customer Zero is SpineWorkspace operating SpineWorkspace: the first fully configured internal tenant on the same platform, with visibility across all departments, Platform, and Administration (the "tail admin" view). Standard users get the same shell but pruned by Role × Department × Industry: Home, My Work, Communications, Personal, Work (their routed views only), and Platform/Administration only when their role permits. The company is modelled by recurring lifecycle events, not only departments — departments and roles are participants and projections over those lifecycles. The half-baked Customer Zero app should surface the complete UI shells, then be ported into apps/web + shared UI packages.

VIII. The Role Workbench (apps/web)

1. One shell, department projections
   A single configurable shell renders role-aware department workbenches — a department is a projection family, not a separate app. Canonical departments: Account Success, Sales, Business Ops, Revenue Ops, Finance, Admin, Engineering, Product Dev, Service, Customer Support (Customer Zero is the top view, running SpineWorkspace on SpineWorkspace). Personal is a navigation layer (Home, My Work, Communications, Personal Knowledge), not a department. Selecting a workspace changes the projection, not the shell — same platform, different lens.

2. Projection-driven, resolved server-side
   The Projection Engine is the sole Workbench composer; the frontend receives only the projected shape and never touches a table. A ProjectionRequest (user, role, department, industry, workspace, surface, optional view) returns a ProjectionResponse (entities, KPIs, signals, capabilities, twin_context, memory_refs). Resolution order: global base → department overlay → industry overlay → role overlay → connector/data availability → tenant override → user preference → active context → governance filter → compiled Workbench. Role, field, connector, and capability access are decided in that compile, never inside JSX. Each role projection defines primary entities, a 4-metric KPI strip, default + available views, capabilities, approval boundaries, signal subscriptions, Twin context, and memory scope.

3. Sidebar and shell
   A stable shell with a projection-filtered sidebar; the sidebar is a role-aware surface selector, not navigation. Home; My Work (Inbox, Tasks, My Queue, Approvals, Notifications, Recent Work, Favorites); Communications (Activity Feed, Email, Calendar, Meetings, Chat, Calls, Documents Shared); Personal Knowledge (Notes, Knowledge Base, Brainstorming Sessions, Activity); Work (routed by Role × Department × Industry, View 1…N); Platform; Administration; and Me (profile, preferences, connected accounts) at the bottom. Communications wraps Gmail/Slack rather than replacing them — every message is ingested, entity-linked, and made searchable before it renders. Global header: logo, tenant, workspace, active department + role, environment badge, global search, command palette, notifications, Twin, profile.

3a. Inline CRUD & tool capabilities — never leave the workbench
UI requirement
To do a task, update a record, or send an email, the user must never jump to the source tool. The workbench is active, not a passive dashboard: every eligible record supports full CRUD and inline capabilities (Call, Email, Task, Approve, Update stage, Reconcile) directly on the surface. This is the differentiator between departments — the layout is constant, but the entities, KPIs, views, and capabilities change per Role × Department × Industry.

Act in place: add/edit/complete a task, update a pipeline stage, draft and send a mail, approve a request — all without opening Salesforce, Gmail, or Jira.
Capabilities are contextual: the available actions on a record are resolved by the connected-tool + capability matrix for that entity, not hardcoded buttons.
Governed write-back: the action writes to the Spine → governance/HITL where required → the source tool via write-back, then reconciles; the row shows "Pending Sync," never "Saved," until confirmed.
Multi-source records: expanding a record (e.g. an invoice) shows its auto-linked source rows (Stripe + QuickBooks + Razorpay) unified by the Pipeline — the user acts on the canonical entity, not on each tool. 4. OODA grammar, honest execution
One universal human–AI grammar governs the Twin interaction model; execution shows its full lifecycle. Observe = Store in Spine (governed write); Orient = Ask Your Twin (read context); Decide = Assign Your Twin (give an objective); Act = Approve Twin's Action (authorize a governed proposal). These are contextual on each eligible object, not four permanent buttons — and the Workbench still exposes normal deterministic product controls alongside them. Canonical actions display draft → prepared → approval_required → approved → queued → executing → provider_acknowledged → reingesting → verifying → reconciling → confirmed. Optimistic edits show "Pending Sync," never "Saved," until reconciled.

Select object
signal or user
Ask Twin
Orient
Assign Twin
Decide
Twin prepares
proposal card
Governance
risk / policy
Approve
human (HITL)
Hermes executes
provider write-back
Reconcile → Spine
verify · memory · audit
Confirmed
projection refresh
next OODA cycle ↻
reject → archive
Fig. 6 — The OODA user flow. The human holds exclusive execution authority at the Approve step; nothing reaches a provider without it, and nothing shows as confirmed until reconciliation.

IX. Hard Constraints

1. Versioning & reliability
   Non-negotiable
   Immutable published versions; idempotency everywhere. Drafts and published versions are separate; dependencies resolve to explicit versions before activation; runtime records exact versions used; promotion never rebuilds the artifact. Side-effecting ops carry idempotency keys; queue messages carry tenant + trace context; timeouts, circuit breakers, bounded retries, and DLQ handling are defined; distributed workflows tolerate retries. Connector-aware routing runs independently at each connector node.

2. Identity, authorization & tenancy
   Non-negotiable
   Deny-by-default RBAC + ABAC + capability-based authorization; tenant context propagates through async execution. Descope is the canonical identity provider; users have globally stable IDs (email is not a primary identifier); disabled users lose access immediately. Decision inputs: principal, org, role, resource, action, environment, capability, data classification, connector, model, location, time, risk, policy version. Long-running workflows revalidate access before protected side effects; a valid signed cookie never preserves revoked permissions; cross-tenant access is denied by default; no default-tenant fallback.

3. Secrets, audit & observability
   Non-negotiable
   No plaintext secrets anywhere; append-only tamper-evident audit; a correlation ID on every execution. Secrets never appear in config, logs, traces, prompts, or audit payloads — connections store references, not credentials. Audit is append-only and separate from diagnostic logs; each event carries actor/action/resource/org/timestamp/outcome/correlation-ID; agent actions identify both the initiating principal and the executing service; exports are tamper-evident. A globally unique correlation ID propagates across services, connectors, agents, models, and MCP tools — this is what makes the reconciliation loop debuggable.

4. Data governance & memory discipline
   Non-negotiable
   Classification and provenance travel with data; residency is evaluated before routing; retention propagates everywhere. Deletion and retention policies propagate to derived indexes, caches, memory, and logs; deleted or revoked knowledge leaves future retrieval. Memory has explicit ownership and scope; cognitive outputs are transient by default; inferred memory is distinguishable from user-confirmed facts; expired memory is never reintroduced from stale indexes; retrieval respects current permissions, not write-time permissions; memory never crosses tenant boundaries.

5. Frontend boundary & CI gates
   Non-negotiable
   One SDK boundary, enforced in CI — not by convention. Frontends never touch canonical DBs, KV, R2, Vectorize, Durable Objects, queues, provider APIs/credentials, Hermes, or the internal MCP Pool. Every non-client write uses a command contract with idempotency key, correlation ID, and expected canonical version. Builds fail on: raw fetch() outside the SDK; DB/provider imports; multiple API base URLs; a direct Spine URL; cache keys missing tenant/workspace; optimistic final state on canonical writes; approval UI missing evidence or action scope; exposed internal MCP Pool tools; and premature success on reconciliation-dependent actions.

X. Control Plane & Distribution

1. Platform control-plane surfaces
   apps/platform manages the full control plane under six domains. /twin and /agents/_ (the five agents); /spine/_ (schema, business-context, kpis, knowledge, mappings, lineage); /configuration, /activation, /discovery, /capabilities, and the three matrices; /memory, /deployments, /governance, /approvals, /observability, /agent-communication, /tool-executions, /data-sharing. Domains: business semantics, integrations/capabilities, intelligence, continuity, governance, operations.

2. Connector-aware routing (cross-cutting)
   Hard constraint
   Routing is a shared service used by Configuration, Integration, Activation, Discovery/Schema agents, Pipeline/Automation runtimes, MCP Pool, and model routing. Deterministic for the same inputs; never silently switches connector versions; enforces residency and policy; excludes unhealthy targets; resolves credentials only after a route is authorized; caches invalidate on any config/health/policy/version change.

3. MCP Pool is internal-only
   Dogfooding
   The Pool contains exactly four things: MCP server, IW-Spine-Network, ADK registry, Capability Resolver. It may discover, register, resolve, route, evaluate, observe, audit. It may not store credentials, invoke provider primitives, bypass Governance, mutate canonical truth, or become a customer-facing dependency. This separates the public IW-Spine-Network semantic surface from the internal Pool.

4. Two paths, sealed profiles
   Switching distribution paths is a surface change, not a re-platforming — one tenant, one Spine. Plugin Marketplace (host-led on ChatGPT/Claude/Perplexity) vs. MCP Marketplace (standalone Workbench, host as thin client). A profile changes exposure only — never architecture, tenant, Spine, policy, or authority chain. ChatGPT ships a sealed nine-tool surface; Claude/Perplexity lists are profile-contract work; the richer vocabulary stays behind the internal Hermes profile. Continuity travels via tenant/context/proposal/trace IDs, not the transcript.

XI. Build Order & Definition of Done

1. Current state
   Reality check
   Auth + integration + connections are cleared; the workbench app shell is the active build. The platform + OAuth connector infrastructure prompts are done. In spineworkspace-live: apps/web (shell, routes, workbench), apps/platform (minimal), apps/one-access (scaffold), the figma design tokens, three scaffolded microfrontend packages. Known blocker: an ESLint pre-commit hook (JSON parse EOF) failing commits; the MCP Pool control board must consume Gateway admin endpoints before showing production indicators.

2. Phased build order
   Contracts first, then operational UI, then network visualization, then workbench integration.

Phase 1 — Contracts & shell: workspace route + switcher, projection-driven sidebar, Home, My Work, Twin drawer, command palette; freeze discovery/config/activation/capability/event/Spine schemas.
Phase 2 — Operational UI: Configuration Manager, Activation Manager, Discovery Engine, Capability Explorer + Matrix.
Phase 3 — Network visualization: Spine Network, Agent Communication, Tool Execution Graph, Data Sharing Map, Entity Lineage.
Phase 4 — Workbench integration: contextual capability dock, invocation, agent delegation, approval cards, execution inspector, memory provenance.
Phase 5 — Cross-repo SDK: ship @spineworkspace/\* packages so channel repos consume, never copy. 3. Definition of done
A surface is complete only when the full loop is proven end-to-end. Frontend interaction → SDK request → Gateway → platform service → canonical/operational state → response/event → rendered final state. Owner declared, contract versioned, read/write authority declared, all loading/empty/error/stale states present, tenant isolation tested, verified across development and Customer Zero before external release.

XII. Supersession Ledger

1. Resolved decisions
   Current
   Where source docs conflicted, these are the current calls — they override earlier framings.

Topic Superseded Current
Identity provider Clerk (in "One Full Description") Descope only
Agent model "Twin only" (Phase-6 lineage) Twin + Triage are the user-facing communicators/orchestrators; Schema Generator, Schema Orchestrator, Auto-Tuner + category agents are owned but internal — users never talk to them
Access model Per-profile Dev/Zero/External split Customer Zero = full tenant-admin view (sees all); every other user gets the same shell, role-scoped by Role × Department × Industry
Pipeline stages One "8-stage pipeline" conflating two paths Two distinct 8-stage pipelines: normalizer write-path (Ingest → Parse → Extract → Normalize → Deduplicate → Link → Score → Write) and continuity processing path (Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote)
Governance thresholds Qualitative HITL only ≥0.85 auto-approve · 0.60–0.84 HITL queue · <0.60 reject
Historical lineage CSM Cockpit · 7 agents · Supabase · 974-field schema Workbench · Twin+Triage · D1 · 4 GTM entities 2. Still open
Unverified
Two items remain the honest gap between "locked architecture" and "live GTM."

The memory.propose write path — the specific call that closes the LOOP; open until wired.
CF API token — the deployment gate for wrangler deploy. Readiness stays Unverified until evidence and stop-ship gates pass.
Customize Report

Aa
Exposure

Aa
Arial

Aa
SF Pro

Made with Dia

---

# chatgpt response

I’m checking this as a consistency review rather than a wording pass. The architecture is substantially aligned now, but a few remaining conflicts are still load-bearing.

This is now substantially coherent, and the two pipelines are correctly separated. However, it is **not yet safe to label “Final Architecture”** because six remaining statements conflict with the governing invariants.

## 1. Mandatory HITL conflicts with confidence-based auto-approval

The report says:

- Every AI-proposed canonical write requires human approval.
- Nothing reaches a provider without human approval.
- The human holds exclusive execution authority.
- Yet the supersession ledger says: `≥0.85 auto-approve`.

Those cannot all be true globally.

### Required decision

Confidence must never substitute for authorization. Restrict the thresholds to low-risk, non-canonical, reversible recommendations:

```text
Governance decision policy

AI-originated canonical writes:
Mandatory HITL regardless of confidence.

External provider side effects:
Mandatory explicit human authorization regardless of confidence.

Deterministic reconciliation:
May complete automatically when it verifies an already approved action and
carries the original approval_id.

Low-risk, reversible, non-canonical changes:
May use confidence thresholds:
≥0.85 policy auto-approval
0.60–0.84 HITL review
<0.60 reject
```

The supersession ledger should therefore say:

```text
Governance thresholds
Superseded: Global confidence-based approval
Current: Confidence affects recommendation handling only. AI-originated
canonical writes and provider side effects always require human authorization.
Low-risk reversible non-canonical changes may auto-apply within policy.
```

This is the most important correction.

---

## 2. The Workbench must not write canonical truth before approval

The Inline CRUD section currently says:

> the action writes to the Spine → governance/HITL → the source tool

That implies the canonical Spine changes before governance. It contradicts the frozen rules that the Loader/Triage owns canonical promotion and that unapproved AI output cannot mutate truth.

The sequence should be:

```text
Workbench action
→ command/proposal record
→ policy and governance evaluation
→ human authorization where required
→ execution worker
→ provider write
→ provider acknowledgement
→ re-ingestion
→ verification
→ reconciliation
→ canonical Spine mutation
→ projection refresh
```

Before reconciliation, the Spine may contain an immutable **proposal, command, approval, execution, or pending-outcome record**, but the target canonical entity must not be shown as changed.

Replace:

> the action writes to the Spine → governance/HITL where required → the source tool via write-back

With:

> the action creates a governed command or proposal record without mutating the target canonical entity. After authorization, execution writes to the provider. The resulting provider event is re-ingested, verified, and reconciled before the canonical Spine entity changes. Until then, the Workbench shows Pending Sync.

For a direct human CRUD action, the explicit click can constitute authorization when the user has seen the final scope and evidence. An AI-prepared action still requires a distinct approval step.

---

## 3. The continuity pipeline diagram drops one of its eight stages

The report defines the continuity pipeline as:

`Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote`

But Figure 5 maps it as:

`Classify → Enrich → Route → Govern → Promote`

`Extract` is missing, while `Ingest` and `Parse` appear only in the normalizer path.

There are two valid models. The document must select one.

### Recommended model: artifact reuse

The pipelines remain logically distinct, but the continuity processor can reuse provenance-linked artifacts created by the normalizer:

```text
Normalizer write-path
Ingest → Parse → Extract → Normalize → Deduplicate → Link → Score → Write

Continuity processing path
Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote

When both operate on the same source event, continuity Ingest, Parse, and Extract
may consume the immutable raw envelope, parsed representation, and extracted
artifacts produced during normalization. Reuse does not collapse the two
pipelines or make their lifecycle semantics identical.
```

Then revise the Figure 5 description:

> The Loader, parser, and extractor produce reusable provenance-linked artifacts. The normalizer consumes them for canonicalization, while the continuity processor consumes them for classification, enrichment, routing, governance, and promotion.

Without this explanation, Figure 5 still visually suggests that the continuity pipeline has only five stages.

---

## 4. “Promote” is being conflated with outbound execution

Figure 5 places:

`Approval Gate → Govern → Promote → execute → provider`

But `Promote` belongs to the continuity lifecycle; it should not mean “call the provider.”

Define it explicitly:

```text
Promote means advancing an information object into an authorized lifecycle
state—for example promoted knowledge, confirmed memory, an approved proposal,
an actionable signal, or another governed continuity object.

Promote does not itself invoke a provider.

External execution occurs only in the Execute stage of the enclosing
Continuity Loop after the relevant proposal has been governed and authorized.
```

The resulting composition becomes:

```text
Continuity processing
Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote

Enclosing operational loop
Observe → Understand → Propose → Govern → Execute → Writeback
→ Evidence → Remember → Organize → Learn
```

A proposal may be promoted to `approved_for_execution`; Hermes then executes it. Those are separate state transitions.

---

## 5. Twin must not own verification or reconciliation

The Twin Orchestrator section currently says:

> Twin validates and reconciles → Spine, KPIs, memory, audit update

That gives the Twin authority which the earlier invariants deny. Reconciliation must be deterministic infrastructure, not model-owned cognition.

Use:

```text
The Twin interprets intent, prepares plans, delegates bounded work, supervises
runs, and explains results. Execution workers perform authorized side effects.
The Verification and Reconciliation services re-ingest provider outcomes,
compare expected and observed state, and submit governed canonical writes.
The Twin consumes and explains the reconciled result but does not commit it.
```

Corrected flow:

```text
Request
→ Triage
→ context resolution
→ governed plan
→ bounded delegation
→ human authorization
→ Hermes execution
→ provider acknowledgement
→ re-ingestion
→ Verification Service
→ Reconciliation Service
→ governed Spine Writer
→ projection, KPI, memory, and audit updates
→ Twin explanation
```

This preserves the rule that rented intelligence never owns enterprise truth.

---

## 6. The MCP statements still describe two different exposure models

The report says:

- MCP is strictly an internal ingestion protocol.
- Direct external-serving MCP connectors are decommissioned.
- MCP Marketplace is a distribution path.
- IW-Spine-Network is a public semantic surface.
- The Pool includes an MCP server.
- The ContinuityBridgeGateway terminates external transports.

This is resolvable, but the current wording makes “MCP is internal-only” too broad.

### Correct boundary

```text
MCP is a managed interoperability protocol, not a direct provider-binding
architecture.

External hosts may connect to an SpineWorkspace-managed MCP gateway. They never
connect directly to provider-specific MCP servers and never receive provider
credentials or unrestricted provider primitives.

The ContinuityBridgeGateway is the externally reachable protocol edge.
It authenticates hosts, terminates transports, applies tenant and policy
boundaries, constrains schemas, and forwards authorized requests internally.

The SpineConnectionPool and internal MCP Pool are private runtime
infrastructure. They manage sessions, discovery, capability resolution,
routing, multiplexing, telemetry, and failover. They do not own credentials,
execute provider primitives, or mutate canonical truth.

Provider execution remains behind Governance and Hermes.
```

Therefore replace:

> MCP is re-classified strictly as an internal ingestion protocol

With:

> MCP is re-classified as a managed interoperability and ingestion protocol. External MCP access terminates at the SpineWorkspace gateway; direct host-to-provider MCP binding is prohibited.

This keeps the MCP Marketplace valid without reopening unmanaged point-to-point connectivity.

---

## Smaller corrections

Figure 4 should use component names consistently:

```text
Loader → Normalizer → Spine Writer → Signal Detector
```

not:

```text
Loader → Normalize → Signal
```

The phrase:

> Signal → Twin → Approval Gate segment is the continuity processing path

should become:

> The continuity processor consumes the ingested and extracted event artifacts, then performs Classify → Enrich → Route → Govern → Promote. The Twin may synthesize a proposal during this processing, but the Twin is not itself the pipeline.

Also, “Governance is risk-based, not type-based” should not imply that high confidence can waive a mandatory boundary. Better:

> Governance evaluation is risk- and policy-based, while certain boundaries—AI-originated canonical writes, external side effects, permission changes, and structural schema activation—remain mandatory-HITL classes.

## Final architectural composition

The architecture should resolve to this:

```text
SOURCE INGESTION

Provider / Host / File / Event
→ Loader
→ immutable raw envelope + provenance


CANONICALIZATION DATA PLANE

Ingest
→ Parse
→ Extract
→ Normalize
→ Deduplicate
→ Link
→ Score
→ Write
→ Canonical Spine entity


CONTINUITY CONTROL PLANE

Ingest
→ Parse
→ Classify
→ Extract
→ Enrich
→ Route
→ Govern
→ Promote
→ Governed continuity object


ACTION PLANE

User intent or promoted proposal
→ command/proposal record
→ policy evaluation
→ human authorization where required
→ Hermes execution
→ provider acknowledgement
→ re-ingestion
→ verification
→ reconciliation
→ governed canonical write
→ evidence + audit
→ projection refresh
→ memory proposal/promotion


INTELLIGENCE PLANE

Twin reads verified Spine state
→ reasons and proposes
→ delegates bounded agents
→ supervises execution
→ explains reconciled outcomes

Twin never becomes the canonical writer, execution authority,
credential holder, or reconciliation authority.
```

Once these six corrections are made, the document can credibly carry the title **Final Architecture**. The two-pipeline inconsistency itself is now fixed; the remaining work is primarily about preserving authority boundaries across governance, execution, reconciliation, and MCP exposure.

---

# you asked

message time: 2026-08-03 03:15:22

Two Open Items

1.The memory.propose write path — the specific call that closes the loop; still open until wired.
2.CF API token — the deployment gate for wrangler deploy.

---

# chatgpt response

These should be framed as **implementation-readiness gaps, not unresolved architecture decisions**.

**Document Title: **

## Two Open Implementation Items

The architecture is locked. Two operational dependencies remain before the implementation can be considered fully live and deployment-ready.

### 1. `memory.propose` write path

The specific governed call that proposes durable memory has not yet been wired end to end.

This path must complete:

`Twin or Triage → memory.propose → policy evaluation → evidence validation → HITL where required → memory promotion → Spine write → audit event → projection refresh`

Until this is implemented and verified, the Continuity Loop does not fully close at the **Remember** stage. Cognitive output must therefore remain transient and must not be represented as durable institutional memory.

**Completion evidence:**

- `memory.propose` contract is versioned.
- Tenant, principal, scope, provenance, confidence, and retention are included.
- Evidence links are written atomically with the memory record.
- Approval requirements are enforced.
- Rejected and expired proposals cannot enter retrieval.
- Promotion, audit, retrieval, revocation, and deletion are tested end to end.

**Status:** Open — functional closure gate.

### 2. Cloudflare API token

A valid Cloudflare API token is still required for `wrangler deploy`.

The token must be stored through the approved secrets mechanism and scoped only to the required Cloudflare account, Workers, D1, R2, KV, Queues, or related deployment resources. It must never be committed to source control, written to configuration files, or exposed in logs.

Until authenticated deployment succeeds and the deployed services pass readiness checks, production deployment status remains **Unverified**.

**Completion evidence:**

- Token is provisioned with least-privilege scopes.
- CI or the authorized deployment environment can access it securely.
- `wrangler deploy` succeeds against the intended account and environment.
- D1 migrations and resource bindings are verified.
- Health, tenant isolation, observability, rollback, and stop-ship checks pass.

**Status:** Open — deployment gate.

The supersession or status ledger should therefore distinguish **Architecture: Locked** from **Operational Readiness: Unverified pending these two gates**.

---

# you asked

message time: 2026-08-03 03:15:52

That API token ill provide it off

---

# chatgpt response

Then the Cloudflare token should be recorded as an **externally supplied deployment prerequisite**, not an implementation gap.

**Document Title: **

### 2. Cloudflare API token

The Cloudflare API token will be supplied separately through an approved secure channel. It must not be shared in documentation, chat, source control, configuration files, or logs.

Until the token is securely provisioned and `wrangler deploy` succeeds, production deployment readiness remains **Unverified**.

**Status:** Pending secure token provision — deployment prerequisite.

That leaves `memory.propose` as the only open product implementation item.

---

# chatgpt response

The uploaded `final-architecture.html` already contains the corrected status:

- `memory.propose` remains the **functional closure gate**.
- The Cloudflare API token is recorded as a **deployment prerequisite supplied separately through an approved secure channel**, with production readiness remaining unverified until `wrangler deploy` and readiness checks succeed.

The document is titled **SpineWorkspace Final Architecture**.

---

# you asked

message time: 2026-08-03 03:25:48

IV. Still Open 8. What still needs a call
Decide
Content / brand / knowledge vs. docs / internal-docs / blog — the product-domain versions and the content-route versions still blur; confirm which name lives where.
Revenue vs. RevOps — the earlier model nested Sales + Finance under "Revenue"; now you have separate sales and revops subdomains. Confirm whether Finance/Revenue is folded into RevOps or is its own domain.
Cross-domain auth — one sign-in shared across subdomains, or independent auth per subdomain?
Pricing — per-domain pricing (each subdomain sells itself) or one plan spanning domains?

---

# chatgpt response

I’m checking these four “still open” calls against the locked architecture so we can separate genuinely unresolved product decisions from items already superseded.

Three of the four calls are already resolved in the current document. I’m isolating the pricing language because that is the only one that may still be genuinely open.

This “Still Open” section is stale. The current architecture already resolves the first three items:

- **Content, Brand, Marketing, and Knowledge Management** are external product domains with domain-scoped workbenches. **Docs, internal-docs, blog, change-log, and portfolio** are content surfaces without a product shell or projection selector.
- **Sales and Revenue Ops are separate external domains. Finance is a separate Customer-Zero-only internal domain**, so Finance should not be folded into RevOps.
- **Authentication is shared across subdomains.** Identity is singular; the subdomain selects the projection, and entering another product domain triggers additive onboarding rather than a separate account or permission escalation.

The source establishes domain-specific pricing surfaces but does not explicitly settle the billing model. The architecture-consistent commercial decision is: **one tenant subscription and billing relationship, with domain-specific modules and entitlements**.

Use this replacement:

**Document Title: **

## IV. Resolved Product-Domain Decisions

### 8. Product naming, domain ownership, authentication, and pricing

**Current**

These decisions are no longer open. Product subdomains select domain-scoped projections within one platform, while owned content surfaces remain separate from the role Workbench.

#### Content, Brand, Marketing, and Knowledge

`content`, `brand`, `marketing`, and `knowledge` are featured product domains.

Each renders the complete product funnel:

`domain landing page → domain packaging and pricing → shared login/signup → domain-scoped Workbench`

Their functional meanings are:

- **Content:** content operations, production workflows, editorial planning, distribution, and performance.
- **Brand:** brand governance, assets, guidelines, approvals, consistency, and brand intelligence.
- **Marketing:** campaign, audience, channel, attribution, and marketing-operations workflows.
- **Knowledge:** Knowledge Management as a core service and user-facing domain, including governed organizational knowledge, retrieval, evidence, and continuity.

`docs`, `internal-docs`, `blog`, `change-log`, and `portfolio` are owned content and publication surfaces. They do not represent product domains, do not select role projections, and do not render the Workbench.

The names must not be used interchangeably:

- Product capability and Workbench domain: `content`, `brand`, `marketing`, `knowledge`
- Public documentation: `docs`
- Restricted company documentation: `internal-docs`
- Editorial publication: `blog`
- Product release history: `change-log`
- Company or founder showcase: `portfolio`

#### Sales, Revenue Ops, and Finance

Sales, Revenue Ops, and Finance remain distinct domains.

- **Sales** owns pipeline execution, account and opportunity workflows, qualification, forecasting inputs, and seller activity.
- **Revenue Ops** owns cross-functional revenue-process design, routing, lifecycle governance, data quality, funnel instrumentation, forecasting operations, and coordination across go-to-market functions.
- **Finance** owns accounting, invoicing, reconciliation, cash, financial controls, reporting, and financial planning.

Revenue is an umbrella business lifecycle and KPI family, not a separate routable product domain.

Finance is not folded into Revenue Ops. Revenue Ops may consume Finance-approved signals and KPIs through the Spine, but it does not inherit Finance authority, controls, or canonical ownership.

Sales and Revenue Ops are externally available product domains. Finance remains a Customer-Zero-only domain until it is explicitly approved and packaged for external release.

#### Cross-domain authentication

All SpineWorkspace subdomains use one Descope identity and one tenant-aware authentication control plane.

A user does not create separate accounts for Sales, RevOps, Content, Knowledge, or other product domains. The authenticated principal, organization, tenant, and globally stable user ID remain unchanged across subdomains.

The subdomain selects the initial projection:

`authenticated identity + subdomain + role + department + industry + tenant policy → compiled Workbench`

Visiting another product subdomain initiates additive domain onboarding when the user is not already entitled to that domain. It does not create another identity, duplicate the tenant, merge role scopes, or grant elevated permissions.

Customer Zero is the only identity context entitled to every external and internal domain by default. All other users remain role-scoped within every domain they acquire.

#### Pricing and commercial entitlement

SpineWorkspace uses one tenant subscription and billing relationship across the platform, with domain-specific packaging, modules, and entitlements.

Each featured product subdomain may present its own pricing page and sell itself as the customer’s entry point. Purchasing through a domain does not create an independent account, tenant, contract architecture, or isolated billing system.

The commercial model is:

`Base platform subscription + entitled domain modules + usage or capacity allowances`

The base platform covers the shared architectural foundation:

- One Auth and tenant control
- Mandatory Base Spine
- Projection Engine
- Continuity Loop
- Evidence Chain
- Governance and approval infrastructure
- Shared connector and capability infrastructure
- Core observability, audit, and administration

Domain modules activate the relevant projection families, semantic extensions, capabilities, agents, KPIs, workflows, and connector mappings.

Additional domains are added to the same tenant subscription. Commercial bundles may package multiple domains together, but entitlements remain explicit at the domain and capability levels.

Customer-Zero-only domains are internal operating surfaces and are not separately priced or sold until promoted into the external product catalogue.

**Decision:** One platform, one identity, one tenant, and one billing relationship—commercially packaged through domain-specific entry points and additive domain entitlements.

This leaves the architecture with only the two operational readiness items: `memory.propose` and secure Cloudflare token provision.

---

# chatgpt response

I’m validating the revised domain, auth, pricing, and open-item sections in the new file, then checking that the HTML structure still closes correctly.

The domain/auth/pricing revisions are present and internally consistent. I found one remaining document defect: the Evidence Chain block has a missing opening `<article>`/label wrapper, leaving an extra closing `</article>` and `</div>`.

The updated **SpineWorkspace Final Architecture** file now includes the resolved product-domain decisions.

Confirmed:

- Product domains and content surfaces are explicitly separated.
- Sales, Revenue Ops, and Finance are distinct; Finance is not folded into RevOps.
- All subdomains share one Descope identity and tenant-aware control plane.
- Pricing is one tenant subscription with domain modules and usage/capacity allowances.
- The only remaining operational dependencies are `memory.propose` and secure Cloudflare token provision.

## One remaining HTML defect

The Evidence Chain item is missing its opening `<article>` and `<div class="item-label">` structure. The file currently moves directly from the closed MCP article to the `Hard rule` badge, producing one unmatched `</article>` and one unmatched `</div>`.

Replace that transition with:

```html
        </article>

        <article class="report-item">
          <div class="item-label">
            <h3 class="item-title">4. Evidence Chain</h3>
            <span class="item-badge">Hard rule</span>
          </div>
          <div class="item-body">
            <p><strong>No AI-originated canonical write is complete without a corresponding evidence link — the write and the link are atomic.</strong> ...
            </p>
          </div>
        </article>
```

After this correction, the opening and closing `<article>` and `<div>` counts balance. Architecturally, the document is now consistent; the remaining issue is only this markup repair.

---

Powered by [AI Exporter](https://saveai.net)
