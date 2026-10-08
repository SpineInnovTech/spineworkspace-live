# SpineWorkspace — Full End-to-End Locked Canon

**Status:** Canon established as the authoritative implementation source of truth; running-code conformance has not yet been validated.  
**Scope:** Repository-wide.  
**Authority:** Use this document as the architectural source of truth for implementation and review. Make existing repositories and runtimes conform to these ownership boundaries. Do not introduce competing architectural concepts. If existing code or documentation conflicts with this canon, identify the conflict and favor this canon unless the user explicitly changes it.  
**Lock discipline:** Do not expand this canon merely to add components. Change an architectural invariant or ownership boundary only when implementation validation exposes a conflict that requires resolution, or when the user explicitly revises the canon.

## Canon, implementation, and validation

Keep these three concerns distinct:

- **Canon:** architectural invariants, ownership boundaries, governance, the Spine model, runtime boundaries, and reuse rules.
- **Implementation:** repositories, services, schemas, adapters, configuration, and deployment that realize the canon.
- **Validation:** tests, static checks, runtime checks, and architecture reviews that prove the implementation conforms to the canon.

The existence of this document establishes architectural authority; it does not prove that the current implementation conforms. Do not describe the running system as finally locked or canon-compliant until implementation validation supplies evidence for every required conformance gate below.

## Canonical product definition

> **SpineWorkspace is a Spine-anchored Organizational Continuity Operating System that connects Humans, Organizations, and AI through one living business context.**

It provides one operational environment in which humans work, AI reasons, agents execute, existing tools/MCPs/AI ecosystems remain usable, organizational information becomes canonical business context, personal and AI continuity persist, capabilities are discovered and routed, consequential actions remain governed, and verified outcomes become future context.

The user experiences the **AI Workspace and its Workbenches**, not the underlying runtime topology.

## Fundamental doctrine

### One Spine

There is one **Spine Fabric**. It is not merely a database; it is the living memory, context, relationship, evidence, operational truth, and continuity fabric of the enterprise.

```text
                 SPINE
                   │
       ┌───────────┼───────────┐
       │           │           │
   ORGANIZATION   HUMAN        AI
       │           │           │
       └───────────┼───────────┘
                   │
             ONE CONTINUITY
                FABRIC
```

Personal contextual memory and AI continuity are governed scopes within the same Spine, never separate memory products.

### Responsibility boundary: operational vs cognitive

Classify a system or capability by asking:

> **Does it represent or mutate business truth, or does it produce cognition about business truth?**

- **Operational capabilities** own or maintain business reality. Examples: Salesforce, HubSpot, Jira, GitHub, Notion, Slack, ERP, and operational databases. Their outputs can establish operational facts only through governed ingestion and promotion.
- **Cognitive capabilities** reason, summarize, predict, recommend, research, or propose. Examples: ChatGPT, Claude, Perplexity, Gemini, AI agents, reasoning models, and AI-generated research. Their output is cognition and never automatically becomes operational truth.

Classification belongs to the **capability**, not the vendor. One provider may expose both operational and cognitive capabilities.

## One Spine, two canonical regions

The Spine is one living fabric with two semantically distinct regions:

```text
                    SPINE FABRIC
        ┌─────────────────────────────────┐
        │       COGNITIVE REGION          │
        │  Research, proposals,           │
        │  hypotheses, AI conversations,  │
        │  draft reasoning, continuity,   │
        │  and evidence                    │
        │──────── APPROVAL MEMBRANE ──────│
        │      OPERATIONAL REGION         │
        │  Accounts, contacts, deals,     │
        │  work, decisions, KPIs, and     │
        │  operational records            │
        └─────────────────────────────────┘
```

Unapproved or rejected cognition remains valuable continuity in the cognitive region. Approval is required only to cross into operational state.

### Spawn, never transform

A cognitive object never changes type merely because it is approved. Approval spawns a linked operational object while preserving the cognitive source.

```text
Proposal
   │
   └── Approval Edge ──► Work Item
```

Both records remain.

### Immutable provenance

Approval changes authority, never origin. Approved AI-derived records retain, at minimum where applicable:

```text
origin
approved_by
approved_at
approval_reason
confidence
source_evidence
```

Never make rented cognition indistinguishable from native operational truth.

## Two governance membranes

### Membrane A — Truth egress

```text
SPINE → Context → Policy → AI / external provider
```

Controls what organizational information an AI or external provider may see. Enforce tenant, identity, role, purpose, sensitivity, provider, scope, policy, and data minimization.

### Membrane B — Truth promotion

```text
AI → Cognitive Proposal → Approval → Operational Entity
```

Controls what AI-derived cognition may make operational. Both membranes are mandatory.

## Locked controlling runtime model

The live SpineWorkspace implementation must conform to **two joined runtime paths with one authoritative Spine**. This model controls runtime wiring, implementation review, conformance evidence, and demo scope. A discovery, model, agent, MCP, workflow, or successful provider response never replaces either path.

### Path 1 — reality ingestion

```text
External Source
    ↓
Authorized Connection
    ↓
Loader
    ↓
Normalizer
    ↓
Entity Resolution
    ↓
Governance / Promotion Evaluation
    ↓
SPINE
    ↓
Projection / Workbench
```

This is how authorized external reality becomes governed organizational knowledge. Discovery identifies what exists; it is not ingestion. Operational facts become canonical only after normalization, entity/business mapping, and governed promotion.

### Path 2 — cognition and execution

```text
Human / Host
    ↓
IW-One-Auth
    ↓
Workbench / Gateway
    ↓
SpineWorkspace Runtime (owned vendored OmniRoute fork)
    ↓
IW Business Context Spine Tools
    ↓
External Canonical Spine / IQ governed context assembly
    ↓
Governed Evidence Bundle returns to the Runtime
    ↓
Runtime-selected Model / Agent
    ↓
Twin Proposal
    ↓
Capability Fabric
    ↓
Plan Builder / Draft ExecutionPlan
    ↓
Governance / approval of that exact plan version
    ↓
Approved Immutable / Versioned ExecutionPlan
    ↓
Hermes
    ↓
Runtime Adapter / Tool
    ↓
External Provider / System
    ↓
Verification
    ↓
Reconciliation
    ↓
Loader
    ↓
Normalizer
    ↓
Governed Promotion Evaluation
    ↓
SPINE
    ↓
Projection invalidation / Workbench refresh
```

Spine Tools and the curated customer catalog run inside the owned SpineWorkspace Runtime, but canonical Spine data and authority remain outside it. The governed context boundary is `SpineWorkspace Runtime (owned vendored OmniRoute fork) → IW Business Context Spine Tools → External Canonical Spine / IQ governed context assembly → Governed Evidence Bundle returns to Runtime`. Models and agents reason only after that context boundary.

### Locked ownership boundary

| Layer | Canonical responsibility |
|---|---|
| **Spine** | Authoritative business truth and organizational, Human, and AI continuity. |
| **Loader** | Ingest reality from authorized sources and reconciled outcomes. |
| **Normalizer** | Convert heterogeneous source data into provider-independent canonical structures. |
| **Spine Tools** | Governed semantic interface between the Runtime and the external canonical Spine. |
| **SpineWorkspace Runtime / OmniRoute** | Owned runtime substrate for model, agent, MCP, tool, and capability routing; never truth authority. |
| **Capability Fabric** | Discover authorized capabilities and resolve enterprise-owned capability identities to executable sources. |
| **Twin** | Reason over governed evidence and produce proposals; never execute. |
| **Governance** | Decide authority, policy, approval, and promotion. |
| **ExecutionPlan** | Immutable/versioned representation of the exact approved work. |
| **Hermes** | Coordinate approved execution; never perform arbitrary external mutation itself. |
| **Runtime Adapters / Tools** | Perform actual authorized external operations. |
| **Verification / Reconciliation** | Establish what actually happened and produce the outcome that re-enters ingestion. |
| **Workbench** | Human-facing operational interface and projection; never truth authority. |

### Mandatory closed-loop invariants

```text
Models do not own truth.
Agents do not own truth.
MCPs do not own truth.
OmniRoute does not own truth.
Workbench does not own truth.

SPINE OWNS TRUTH.
```

The converse is also mandatory: **Spine does not execute arbitrary work.** Consequential execution follows:

```text
Twin Proposal
  → Capability Fabric
  → Plan Builder / Draft ExecutionPlan
  → Governance / approval of that exact plan version
  → Approved Immutable / Versioned ExecutionPlan
  → Hermes
  → Runtime Adapter / Tool
  → External Provider / System
```

Capability Fabric may expose authorized capability availability before reasoning, but concrete execution resolution occurs after a Twin proposal and before Governance/ExecutionPlan authorization. Hermes coordinates; adapters and tools execute.

Every meaningful result must complete:

```text
External Provider / System
  → Verification
  → Reconciliation
  → Loader
  → Normalizer
  → Governed Promotion Evaluation
  → Spine
  → Projection / Workbench refresh
```

A successful API call, model response, agent response, MCP response, tool response, or workflow completion is not canonical business reality. **The return path is mandatory.**

## Canonical end-to-end architecture

```text
                         SPINEWORKSPACE
                              │
             ┌────────────────┼────────────────┐
             │                │                │
          SPINE           RUNTIME          WORKBENCH
       Business truth     Owned vendored       Human
       and continuity     OmniRoute fork       interface
             │                │                │
             │         ┌──────┼──────┐         │
             │         │      │      │         │
             │       Models Agents   MCP       │
             │                │                │
             │         Authorized catalog      │
             │         + IW Spine Tools        │
             │                │                │
             └────────────────┼────────────────┘
                              │
                   Governed context and action
```

The Runtime owns composition, interaction, and routing. The external canonical Spine owns truth, continuity, durable business context, and canonical policy/approval/provenance records. Governance is the decision boundary that evaluates those facts and authorizes or denies action and promotion. The Workbench is the Human-facing projection over that system.

Canonical AI/agent execution path:

```text
Human / Host
   ↓
IW-One-Auth
   ↓
Workbench / Gateway
   ↓
SpineWorkspace Runtime (owned vendored OmniRoute fork)
   ↓
IW Business Context Spine Tools
   ↓
External Canonical Spine / IQ governed context assembly
   ↓
Governed Evidence Bundle returns to Runtime
   ↓
Runtime-selected Model / Agent
   ↓
Twin Proposal
   ↓
Capability Fabric
   ↓
Plan Builder / Draft ExecutionPlan
   ↓
Governance / approval of that exact plan version
   ↓
Approved Immutable / Versioned ExecutionPlan
   ↓
Hermes
   ↓
Runtime Adapter / Tool
   ↓
External Provider / System
   ↓
Verification
   ↓
Reconciliation
   ↓
Loader
   ↓
Normalizer
   ↓
Governed Promotion Evaluation
   ↓
Spine
   ↓
Projection / Workbench refresh
```

## Component ownership and runtime boundaries

### 1. Provider Adapter Layer — connect

Provider adapters connect external systems using OAuth, APIs, webhooks, polling, MCP, CSV, email, or another supported acquisition mechanism. Transport is abstracted behind the conceptual lifecycle:

```text
connect()
discover()
fetch()
normalize()
sync()
webhook()
disconnect()
```

The adapter lifecycle's `normalize()` operation means provider transport shaping and emission into the canonical ingestion boundary; it never replaces the canonical Normalizer, Entity Resolution, Governance/Promotion Evaluation, or governed Spine writer.

Adapters do not own canonical business context.

### 2. Loader Runtime — acquire and ingest

Mission: **universal acquisition and ingestion runtime**.

```text
External Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance / Promotion Evaluation → Spine → Projection / Workbench
```

Loader handles acquisition, ingestion, batching, incremental loading, streaming, retry, idempotency, source metadata, and provenance. Loader is not the canonical store.

### 3. Normalization Engine — create canonical meaning

Convert heterogeneous provider structures into canonical SpineWorkspace semantics. Examples:

```text
Salesforce Account → Account
HubSpot Company → Account
Slack message → Conversation / Evidence / Relationship
AI research → Cognitive Evidence / Proposal
```

Provider schemas must not determine the internal business model after normalization.

### 4. Adaptive Spine — own business truth and continuity

Mission: **maintain the living canonical business context and continuity of the enterprise**.

The Spine owns canonical entities, relationships, timelines, operational memory, cognitive memory, knowledge, evidence, signals, decisions, business context, continuity, policies, and semantic indexes.

Logical stores may include operational, knowledge, memory, relationship, timeline, signals, policy, and semantic stores. They may use different physical technologies but remain architecturally one Spine.

> **No provider, AI model, agent, workflow, or Workbench owns canonical organizational truth. Adaptive Spine owns it.**

### 5. IQ Hub — assemble governed evidence

Mission: **transform Spine context into an Evidence Bundle suitable for reasoning**.

IQ Hub performs context assembly, semantic and operational retrieval, relationship traversal, permission filtering, evidence ranking, confidence handling, context compression, and prompt/context construction.

Its Evidence Bundle can contain canonical entities, timelines, memory, knowledge, signals, semantic matches, policies, and confidence/evidence metadata. Twin reasons over this bundle rather than directly querying physical databases.

### 6. Twin — reason and propose

Mission: **reason over governed business context**.

Twin performs analysis, reasoning, planning, recommendations, prediction, decision support, conversation, and proposal generation. Twin does not own canonical truth, storage, retrieval, authorization, or execution. Twin proposes; it never directly changes reality.

### 7. Governance — authorize

Mission: **control authority and execution**.

Governance evaluates identity, authority, scope, policy, risk, evidence, confidence, compliance, and approval requirements.

Gate 1 — pre-proposal governance:

```text
Authority + Scope + Policy
    → ALLOW_PROCEED | REQUIRE_PRE_APPROVAL | DENY
```

Gate 2 — post-proposal governance:

```text
Risk + Evidence + Confidence + Approval Requirement
    → AUTO_APPROVE | REQUIRE_HUMAN_APPROVAL | DENY
```

> **Confidence can increase trust in a proposal. Confidence never grants authority.**

Gate 1 is enforced during Spine Tool/context assembly before governed evidence reaches an external model or agent. Gate 2 is the post-proposal Governance/approval boundary shown explicitly before the approved immutable/versioned ExecutionPlan. The top-level path does not collapse or remove either gate.

### 8. Plan Builder — produce an approvable plan

A proposal is not an execution instruction. Governance approves the exact draft plan version; only the approved, immutable/versioned `ExecutionPlan` may leave the boundary for Hermes.

```text
Twin Proposal
  → Capability Fabric / Capability Resolution
  → Plan Builder / Draft ExecutionPlan
  → Governance / approval of that exact plan version
  → Approved Immutable / Versioned ExecutionPlan
  → Hermes
```

Every controlling, canonical, federation, proof, observability, and closed-loop consequential-execution sequence must render `Plan Builder / Draft ExecutionPlan → Governance / approval of that exact plan version → Approved Immutable / Versioned ExecutionPlan` explicitly. No shorthand may omit the draft-plan boundary. The approval UI and policy decision bind to concrete plan content and version, never an ambiguous AI response.

### 9. Capability Fabric — resolve business intent

Mission: **resolve business intent into an executable capability**.

The canonical unit is a `Capability`, not a provider. The Fabric can resolve to a native connector, MCP, AI provider, agent, API, workflow, local execution, or another capability provider.

Example:

```text
gmail.read
  sources:
    - ChatGPT
    - Claude
    - Native Gmail
    - MCP
```

The enterprise/Spine registry owns canonical capability identity. Providers are execution sources.

Conceptual capability registry:

```text
Capability
  ├── Plane: operational | cognitive
  ├── Sources
  ├── Permissions
  ├── Policies
  ├── Health
  ├── Cost
  ├── Evidence requirements
  └── Promotion policy
```

### 10. MCP Pool — federate MCP capabilities

MCP Pool owns MCP registration/discovery metadata, provider/resource manifests, health, routing/invocation metadata, and MCP federation. It must not become another organizational database or the enterprise capability resolver.

> **MCP Pool federates MCP registrations, manifests, health, and routing metadata; Capability Fabric resolves enterprise capabilities; Spine owns organizational context.**

### 11. OmniRoute — supply the existing AI ecosystem

OmniRoute is the runtime substrate inside the accepted owned SpineWorkspace Runtime. Use it for generic model routing, agent routing, MCP infrastructure, AI provider infrastructure, agent templates, build modes, extensions, workflows, superpowers, and existing agent capabilities where it already provides them.

```text
SpineWorkspace Runtime (owned vendored OmniRoute fork)
  → Authorized catalog / IW Business Context Spine Tools
  → External Canonical Spine / IQ governed context assembly
  → Governed Evidence Bundle returns to Runtime
  → Runtime-selected Model / Agent
  → Twin Proposal
  → Capability Fabric resolves executable source
```

Capability Fabric may expose authorized capability availability to the Runtime before reasoning; after the Twin proposal it resolves the requested enterprise capability to a concrete execution source. Neither use grants authority: Governance and the immutable/versioned ExecutionPlan remain mandatory.

> **Spine owns business reality. OmniRoute supplies the AI ecosystem that operates against it.**

Do not build a second generic router or AI ecosystem in SpineWorkspace.

### 12. SpineWorkspace Continuity — federate capabilities and continuity

The Continuity Bridge is the federation gateway connecting ChatGPT, Claude, Kiro, Perplexity, Gemini, Hermes, Twin, MCP ecosystems, and native capabilities to SpineWorkspace.

It owns runtime federation, capability exposure, context transfer, Bridge-boundary policy enforcement, normalized result exchange, and emission of attributable audit/continuity events. It exchanges continuity but never owns or durably preserves canonical continuity; governed Spine writers preserve it in the Spine. It is not a connector database and never exchanges raw credentials or provider sessions.

> **The Bridge federates capabilities, not credentials.**

### 13. IW Business Context Spine Tools — expose business meaning

Expose a semantic business interface into Spine, not physical storage details.

Examples:

```text
retrieve_verified_context
prepare_account_brief
resolve_customer_risk
get_my_continuity
get_prepared_work
```

AI and users should not need to understand D1, KV, R2, vector stores, embeddings, caches, provider schemas, or pipeline tables.

### 14. Hermes — coordinate approved execution

Freeze Hermes scope as:

```text
RECEIVE → RESOLVE RUNTIME → VALIDATE → ROUTE → DISPATCH → TRACK → REPORT
```

Hermes does not resolve semantic capabilities, assemble continuity, make governance decisions, select AI models, mutate Spine directly, reconcile provider state, or own AI reasoning.

Required separation:

```text
Twin Proposal
  → Capability Fabric
  → Plan Builder / Draft ExecutionPlan
  → Governance / approval of that exact plan version
  → Approved Immutable / Versioned ExecutionPlan
  → Hermes
  → Runtime Adapter / Tool
  → External Provider / System
  → Verification
  → Reconciliation
  → Loader
  → Normalizer
  → Governed Promotion Evaluation
  → Spine
  → Projection / Workbench refresh
```

### 15. Projection Engine, AI Workspace, and Workbenches — human runtime

AI Workspace is the human runtime where the operating system becomes usable. It is not another CRM, dashboard, ChatGPT clone, MCP client, or the Spine itself.

Workspace surfaces continuity, entity views, evidence, actions, approvals, Twin interaction, capability execution, memory, timelines, integrations, governance, workflows, and role/domain Workbenches.

Workbenches may include Customer Success, Sales, Marketing, Finance, Engineering, Product, Operations, Executive, Governance, Connector, Twin, Memory, Timeline, and Capability.

Each Workbench composes:

```text
Fields
+ Operational Data
+ Memory
+ Business Context
+ Authorized Capabilities
+ AI Continuity
+ Actions
```

Every Workbench uses the same Spine. Only the projection changes. A Workbench is never a source of truth or a separate domain database.

## Continuity assembly

```text
Request
  → Identity Resolution
  → Tenant Resolution
  → Compiled Configuration
  → Role / Responsibility
  → Active Context
  → Spine Network
  → Memory Fetch
  → Knowledge Retrieval
  → Work State
  → Continuity Assembly
  → Continuity Bundle
```

The AI receives the governed bundle and need not know how it was physically assembled.

## Host-connected MCP federation

Avoid N×M point-to-point integrations between every AI host and every MCP/capability.

```text
AI hosts / authorized runtime clients
  → Host Connection
  → Authorized Discovery
  → Normalize metadata / register source / ConnectionBinding
  → Capability Fabric
  → Authorized capability availability
```

This chain ends in authorized capability availability—not execution or ingestion. Discovery directly establishes neither canonical Spine truth nor canonical continuity; persistence requires a governed cognitive writer with provenance and never a direct Spine write. A governed context read follows `SpineWorkspace Runtime (owned vendored OmniRoute fork) → IW Business Context Spine Tools → External Canonical Spine / IQ governed context assembly → Governed Evidence Bundle returns to Runtime`. Consequential work rejoins the locked cognition/execution path at `Twin Proposal → Capability Fabric → Plan Builder / Draft ExecutionPlan → Governance / approval of that exact plan version → Approved Immutable / Versioned ExecutionPlan → Hermes → Runtime Adapter / Tool → External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh`.

Required sequence:

1. Connect host.
2. Authenticate and authorize.
3. Discover only what the host legitimately exposes.
4. Normalize capability metadata.
5. Register capability sources.
6. Bind authorized consumers.
7. Expose through the governed capability layer.

This is capability federation, not credential copying. Use reusable `ConnectionBinding` relationships.

## AI provider federation

Authorized capabilities from multiple providers form one capability universe without sharing credentials among providers.

```text
Capability consumer
  → Authorized non-consequential read / cognitive request
  → Continuity Bridge
  → Capability Fabric
  → Authorized Source
  → Normalized result bound to business context
  → Consumer / Cognitive Evidence
```

This abbreviated federation path is read/cognition-only: a non-consequential result directly establishes neither canonical Spine truth nor canonical continuity. Persisting it as cognitive evidence or continuity requires a governed cognitive writer with provenance and never a direct Spine write. Consequential work rejoins at `Twin Proposal → Capability Fabric → Plan Builder / Draft ExecutionPlan → Governance / approval of that exact plan version → Approved Immutable / Versioned ExecutionPlan → Hermes → Runtime Adapter / Tool → External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh`.

For example, Claude can invoke an authorized `gmail.read` source without receiving ChatGPT's Gmail credentials. ChatGPT can invoke authorized GitHub capability without receiving Claude's credentials.

## Model and agent doctrine

Model selection belongs to OmniRoute/the AI runtime and may consider task, capability, context length, quality, latency, cost, availability, subscriptions, API-key availability, and tenant policy.

Business context must not depend on one model. GPT, Claude, Kimi, Qwen, Gemini, Perplexity, and other models can consume the same governed Spine context when authorized.

Agents are runtime participants with role-specific boundaries, not separate business-context systems. Twin reasons and proposes only; Hermes coordinates approved work; Runtime Adapters/tools perform external operations. Other agents may reason or request authorized capabilities but may not bypass Governance, the approved ExecutionPlan, or the mandatory return path. Existing Claude, Kimi, Cursor, Devin, Kiro, Hermes, and Twin integrations consume governed continuity/context according to their role. Do not recreate their internal machinery in SpineWorkspace.

## Execution and outcome reconciliation

Canonical consequential-execution path:

```text
Twin Proposal
  → Capability Fabric
  → Capability Contract / executable source
  → Plan Builder / Draft ExecutionPlan
  → Governance / approval of that exact plan version
  → Approved Immutable / Versioned ExecutionPlan
  → Hermes
  → Runtime Adapter / Tool
  → External Provider / System
  → Verification
  → Reconciliation
  → Loader
  → Normalizer
  → Governed Promotion Evaluation
  → Spine
  → Projection / Workbench refresh
```

Execution technology is replaceable: MCP, REST, GraphQL, API, workflow, queue, scheduled job, local execution, n8n, Cloudflare Workflows, or another authorized runtime. The business capability identity remains stable.

Execution never ends the loop:

```text
External Provider / System
  → Verification
  → Reconciliation
  → Loader
  → Normalizer
  → Governed Promotion Evaluation
  → Spine
  → Projection / Workbench refresh
```

A successful API call is not automatically canonical truth. Promotion considers capability promotion policy, execution status, evidence, sync state, source ownership, and canonical-state policy, producing exactly one of:

```text
PROMOTE
HOLD
REJECT
NO_OP
```

## The IW-Loop

```text
PATH A — REALITY INGESTION
External Source
  → Authorized Connection
  → Loader
  → Normalizer
  → Entity Resolution
  → Governance / Promotion Evaluation
  → Spine
  → Projection / Workbench

PATH B — COGNITION, EXECUTION, AND RETURN
Human / Host
  → IW-One-Auth
  → Workbench / Gateway
  → SpineWorkspace Runtime (owned vendored OmniRoute fork)
  → IW Business Context Spine Tools
  → External Canonical Spine / IQ governed context assembly
  → Governed Evidence Bundle returns to Runtime
  → Runtime-selected Model / Agent
  → Twin Proposal
  → Capability Fabric
  → Plan Builder / Draft ExecutionPlan
  → Governance / approval of that exact plan version
  → Approved Immutable / Versioned ExecutionPlan
  → Hermes
  → Runtime Adapter / Tool
  → External Provider / System
  → Verification
  → Reconciliation
  → Loader
  → Normalizer
  → Governed Promotion Evaluation
  → Spine
  → Projection / Workbench refresh
```

This is the closed organizational learning loop. Work, decisions, execution, and outcomes create continuity; valuable context must not disappear when a session ends.

## Universal user interaction grammar

```text
THINK
  Ask Your Twin
  Assign Your Twin
  Get Prepared Work

ACT
  Get Available Actions
  Prepare Action
  Get Action Plan
  Approve Action

PRESERVE
  Store in Spine
```

These are user-intent labels, not direct storage or execution routes. `Store in Spine` means submit cognition/continuity through the governed writer and applicable promotion policy; it never means a Workbench, model, agent, or tool writes canonical state directly. SpineWorkspace resolves `Context → Capability → Governance → Execution` without requiring the user to understand the runtime mechanism.

## IW-One-Auth and ConnectionBinding

Goal: **one last authentication to the total connected ecosystem**.

```text
User → IW-One-Auth → Identity → Tenant → Role → Grants → Connected Ecosystem
```

One SpineWorkspace identity plus authorized provider bindings, capability grants, and policy creates one governed access experience while preserving every downstream provider's authorization boundary.

A `ConnectionBinding` represents the reusable authorization relationship among:

```text
Tenant
Workspace
Principal
Provider
Scopes
Consent
Grants
Health
Freshness
Authorized Consumers
```

Reuse bindings where policy permits rather than creating unnecessary OAuth relationships for each consuming surface.

## Discovery doctrine

Discovery is never automatic ingestion.

Correct:

```text
DISCOVER
  → CLASSIFY
  → NORMALIZE
  → SUGGEST
  → CONSENT / AUTHORIZATION
  → BIND
  → USE
```

Forbidden:

```text
Discover → Copy credentials → Copy everything → Make canonical
```

Host discovery exposes only what an authorized connected host legitimately delegates.

## Native and federated capabilities

Both models coexist.

- **Native:** SpineWorkspace owns the authorized provider connection and uses Path A exactly: `External Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance / Promotion Evaluation → Spine → Projection / Workbench`. The Provider Adapter implements the authorized connection/acquisition boundary but never replaces Loader or later stages. Prefer native connectivity for continuous synchronization, canonical operational truth, enterprise governance, deterministic ingestion, and enterprise-controlled connectivity.
- **Federated:** another ecosystem owns the connection and SpineWorkspace uses `Host capability/MCP → Continuity Bridge → Capability Fabric` for authorized discovery and capability access. Discovery and non-consequential results directly establish neither canonical Spine truth nor canonical continuity; persistence requires a governed cognitive writer with provenance and never a direct Spine write. Any consequential operation rejoins Path 2 at `Twin Proposal → Capability Fabric → Plan Builder / Draft ExecutionPlan → Governance / approval of that exact plan version → Approved Immutable / Versioned ExecutionPlan → Hermes → Runtime Adapter / Tool → External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh`. Do not duplicate the connection unnecessarily.

## Build/reuse boundary

### SpineWorkspace-owned differentiated components

Build and own:

```text
IW-One-Auth
Loader
Normalizer
Adaptive Spine
Business Context Spine Tools
Continuity Bridge
Capability Framework/Fabric
IQ Hub
Governance
Plan Builder
Projection Engine
AI Workspace
Workbenches
IW-Loop
Business Context
Business KPI models
Continuity
Promotion
Canonical data model
Enterprise capability registry
ConnectionBinding policy model
```

### Reuse existing ecosystem where suitable

Prefer and integrate:

```text
OmniRoute
MCP infrastructure and servers
AI models and provider subscriptions
Claude / ChatGPT / Kiro / Perplexity / Gemini
Cursor / Devin / Hermes
Existing agents and templates
Build modes / gstack / workflows
Extensions / superpowers
Provider APIs
Existing execution runtimes
```

> **Use before build. Integrate before duplicate. Federate before recreate.**

### Explicitly forbidden duplication

Do not build:

```text
A second model router
A second generic MCP ecosystem
A second agent marketplace
A second AI IDE
A second generic workflow engine
Duplicate provider integration where federation works
A separate personal-memory application
A separate AI-memory database
A provider-specific business-context layer
A connector-per-Workbench architecture
Raw provider-session sharing
```

## Business context is the linking layer

The same Spine context links Human, Organization, and AI.

- Human sees role, work, accounts, continuity, and responsibilities.
- Organization owns accounts, customers, KPIs, decisions, work, relationships, and operational history.
- AI receives relevant governed business context, evidence, continuity, knowledge, relationships, current work, policies, and capabilities.

All originate from one Spine.

Users and AI interact with work, context, Twin, capabilities, actions, approvals, and continuity—not D1, KV, R2, Vectorize, pgvector, Redis, embeddings, Loader internals, sync internals, promotion queues, MCP registry internals, provider implementation, or connection storage.

## Immutable architectural laws

1. **One Spine.** There is one living Spine Fabric.
2. **Spine owns truth.** No provider, model, agent, workflow, or Workbench owns canonical organizational truth.
3. **Everything operational enters through ingestion.** Operational information follows External Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance / Promotion Evaluation → Spine → Projection / Workbench.
4. **Cognitive memory is still memory.** AI proposals, reasoning, research, and rejected ideas may persist in the cognitive region.
5. **Promotion approval is governed and durably recorded in Spine.** Governance makes the authority decision; Spine preserves the policy, approval, provenance, and linked cognitive/operational records. The operational promotion membrane is between cognitive and operational regions.
6. **Provenance never disappears.** Approval never launders origin.
7. **Spawn, never transform.** Approval creates a linked operational object; it does not mutate the cognitive source into one.
8. **Capability belongs to the enterprise.** The enterprise owns canonical capability identity; providers are execution sources.
9. **Classify the capability, not the vendor.** Operational/cognitive classification belongs to each capability.
10. **Continuity Bridge federates capabilities.** It never exchanges raw credentials or provider sessions.
11. **Leverage OmniRoute.** Do not rebuild generic AI, model, agent, or MCP routing that OmniRoute already supplies.
12. **Twin reasons.** Twin never directly executes.
13. **Governance authorizes.** No consequential execution bypasses Governance.
14. **Hermes coordinates.** Hermes is not a second reasoning or capability-resolution engine.
15. **Execution returns to Spine.** Every meaningful outcome follows External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh.
16. **Workbenches are projections.** No Workbench becomes a parallel source of truth.
17. **Context precedes cognition.** AI operates from governed Evidence/Continuity Bundles.
18. **Business context links Human, Organization, and AI.** Spine is the shared contextual foundation.
19. **Connect once, federate where possible.** Do not recreate an integration when an authorized host already exposes the capability.
20. **Existing ecosystem first.** Use existing tools, agents, models, MCPs, and runtimes wherever they satisfy the requirement.

## Running-code conformance gates

Before calling the implementation finally locked or canon-compliant, validation evidence must show that the running code enforces every gate below:

1. **Spine authority:** Spine remains the authority for canonical business context; no provider, model, agent, workflow, Workbench, bridge, or registry becomes a competing source of organizational truth.
2. **Canonical ingestion:** operational information enters through `External Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance / Promotion Evaluation → Spine → Projection / Workbench`; no operational writer bypasses this path.
3. **Unified continuity:** Human, Organization, and AI continuity remain governed scopes within the one Spine rather than separate memory products or stores with independent authority.
4. **OmniRoute reuse:** SpineWorkspace leverages OmniRoute for existing generic model, agent, AI-provider, and MCP routing instead of recreating those facilities.
5. **Federated connectivity:** MCP Pool federates only MCP source-registration metadata, manifests, health, and routing/invocation metadata; the enterprise/Spine registry owns canonical capability identity, and Capability Fabric performs enterprise capability resolution. Host-connected federation reduces duplicate N×M connectivity through authorized discovery and reusable bindings.
6. **Semantic Spine interface:** IW Business Context Spine Tools expose business semantics and governed context rather than physical storage, retrieval, embedding, cache, or provider-schema internals.
7. **Bridge boundary:** Continuity Bridge exchanges authorized capabilities, context, normalized results, and continuity without becoming another data silo, credential store, source of truth, or owner/durable preserver of canonical continuity; persistence requires governed Spine writers.
8. **Provider-independent capabilities:** Capability Framework/Fabric resolves enterprise-owned capability identities independently of execution provider, with plane classification applied to each capability rather than each vendor.
9. **Execution responsibility:** Twin proposes, Capability Fabric resolves, Plan Builder drafts the exact ExecutionPlan version, the Governance / approval of that exact plan version gate authorizes that draft, the approved immutable/versioned ExecutionPlan gates Hermes, Hermes coordinates execution, and Runtime Adapters/tools execute. No component bypasses these ownership boundaries.
10. **Governed promotion and provenance:** cognitive-to-operational promotion follows the defined approval membrane, preserves immutable origin/evidence/approval metadata, and spawns linked operational records rather than transforming cognitive records.
11. **Closed outcome loop:** meaningful execution outcomes follow `External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh`; transport success alone never establishes truth.
12. **Existing ecosystem first:** usable tools, agents, models, MCPs, workflows, gstack capabilities, extensions, superpowers, provider APIs, and execution runtimes are reused or federated rather than rebuilt.

Validation may use automated tests, architecture/static checks, runtime traces, schema constraints, policy tests, and focused code review. Each gate requires concrete evidence; the absence of a known violation is not proof of conformance. Reject or redesign implementation that violates an immutable law.

## Governing implementation principle

> **SpineWorkspace does not compete with the connected AI/tool ecosystem by rebuilding it. It provides the Spine, business context, continuity, governance, and federation layer that makes the existing ecosystem operate as one connected organizational environment.**

## Canonical statement

> **SpineWorkspace connects the Human, the Organization, and AI through one living Spine Fabric. Reality enters through External Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance / Promotion Evaluation → Spine → Projection / Workbench. Cognition and execution follow Human / Host → IW-One-Auth → Workbench / Gateway → SpineWorkspace Runtime (owned vendored OmniRoute fork) → IW Business Context Spine Tools → External Canonical Spine / IQ governed context assembly → Governed Evidence Bundle returns to Runtime → Runtime-selected Model / Agent → Twin Proposal → Capability Fabric → Plan Builder / Draft ExecutionPlan → Governance / approval of that exact plan version → Approved Immutable / Versioned ExecutionPlan → Hermes → Runtime Adapter / Tool → External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh. Spine alone preserves canonical operational and cognitive continuity; the Runtime supplies the authorized model/agent/tool ecosystem without becoming truth authority.**
>
> **We do not rebuild the ecosystem. We connect it, federate it, govern it, and give it business meaning through Spine.**
