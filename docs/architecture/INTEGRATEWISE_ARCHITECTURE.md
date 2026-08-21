<!--
  Provenance
  ----------
  This document is the reconciled architecture authority restored at the path
  AGENTS.md declares. Its content is the "Spine Workspace — Canonical Product &
  Runtime Manual", version 1.1, dated 20 August 2026, owner IntegrateWise.

  Immutable source:  docs/architecture/archive/spine-workspace-canonical-manual-v1.1-2026-08-20.pdf
  Source SHA-256:    7106ba508488d1fbbff2dfb91b583882ac34c129c15be9cb6a23962dd1ee8ecc
  Extracted:         2026-08-21, text reconstructed from the PDF content streams.

  The prose, tables and contracts below are verbatim. A small number of
  box-drawing characters in the ASCII diagrams did not survive extraction; the
  PDF above is authoritative for those figures and for nothing else.

  This document became active canon through ADR 009, which records the storage
  authority decision it settles. Do not edit it to resolve a disagreement —
  raise an ADR against it, as CLAUDE.md requires.
-->

# Spine Workspace — Canonical Product & Runtime Manual

**Version:** 1.1
**Date:** 20 August 2026
**Owner:** IntegrateWise
**Status:** Canonical. Supersedes the formulations listed in §26.

**Changes in v1.1.** Added Part II (§28–§40): the canonical runtime chain, the storage
authority freeze, the twenty-one core services, command/event/outbox/projection
contracts, the universal record envelope, role workbenches, the four flows, the
STOP-SHIP rules, the go-live sequence, the conflict resolution register and the contract
appendix. Extended the gap register (§24) and the superseded list (§26). §5 now carries
the verbatim storage authority statement.

---

## 0. Document control

This is the single authoritative document for what Spine Workspace _is_, how it is
_packaged_, how it _runs_, what _owns what_, and what "done" means.

### 0.1 Book of Record

`spine-schema-canonical.md` — "implementation baseline, Version 1.0, Date: August 6,
2026" — is the **Book of Record**. It is the most recent authoritative statement of the
service, command, event, projection and storage contracts, and it settles disputes
between earlier documents. Its contracts are frozen in Part II.

Where the Book of Record omits product doctrine that Part I states (the shared Agent
Home, Twin's authority boundary, Fortress retention governance), **omission is not
permission**. Part I governs product doctrine; the Book of Record governs contracts.
Every point of friction between them is resolved explicitly in §39.

### 0.2 Inputs consolidated and frozen

| Input                                                                                         | Contribution retained                                         |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Runtime Provisioning / Package Activation / Host-Controlled Execution / Subdomain IA Contract |
| Packaging, activation, host projection, subdomain + sidebar contract, data-state rules        |
| Self-Organizing Workspace / Context Assembly model                                            | Product definition, surface-over-ecosystem                    |
| positioning, context assembly mechanism                                                       |
| Spine-as-base architecture                                                                    | Dependency direction, Spine Cache vs Operational Spine, write |
| model                                                                                         |
| Fortress / four-plane revision                                                                | Five ownership invariants, Agent Home, Fortress audit plane,  |
| compliance posture                                                                            |
| Shared Agent Home doctrine                                                                    | One Agent Home, Twin as sole user-facing orchestrator         |
| `nirmal-it90/integratewise-live-platform` (repo audit, main @ 2026-07-21)                     | Real app/package/                                             |
| service inventory, frozen contracts, gap register                                             |
| `architecture/` project docs (38 files, ~12.9k lines)                                         | Prior IA, schema, positioning, OODA,                          |
| DNS/Vercel topology                                                                           |
| **`spine-schema-canonical.md` (Book of Record, 2026-08-06)**                                  | 21 services, command/event/                                   |

outbox contracts, projection DTO, reconciliation states, storage authority, four boundaries, nine
flows, 18 STOP-SHIP rules, 7 go-live phases, 19 acceptance criteria (§28–§32, §37, §38) |
| **Role/Workbench Mapping Package + Spine Documentation Pack v1.1** | Canonical runtime chain,
universal record envelope, projection compiler order, 18-stage adaptive expansion algorithm, 12
role workbenches, capability/governance/flow contracts (§28, §33–§35, §40) |
| **Production-readiness report (2026-08-20)** | CI and E2E defects (G-12, G-13); its storage
diagnosis is superseded — see §29, R-01 |
| **`IntegrateWise_Master_Index.md`** | Flows A–D, projection/view registries, named doctrines,
per-role templates, lifecycle matrix (§32.5, §36) |
| **905-document historical corpus + 7 ADRs** | Connection binding, two-gate execution,
marketplace separation, memory promotion; most content retired — see §26, §39 |

Rule of precedence:

> **this document > Book of Record (`spine-schema-canonical.md`) > Spine Documentation
> Pack v1.1 contracts > `docs/doctrine` and ADRs in the monorepo > prior architecture
> markdown > any generated agent report.**

A generated agent report — including a production-readiness audit — never outranks a
frozen contract. It is evidence about the code, not authority over the design.

---

## 1. Product identity

**Product:** Spine Workspace — _The Self-Organizing Workspace_
**Company / platform:** IntegrateWise — governed infrastructure for human + AI
operational continuity.

Canonical statement:

> Spine Workspace continuously gathers and assembles context from your connected
> ecosystem into the views, knowledge, capabilities and AI assistance you need for
> the work in front of you.

Short forms:

- _Your ecosystem underneath. Your work assembled on top._
- _One Auth. One Spine. Every surface._
- _Stop taking work to AI. Let AI come to the work._

Doctrine line:

> **One Workspace. One Spine. One shared Agent Home. One Twin. Many invisible capabilities.**

UX rule:

> Users work with their business. Twin carries continuity. Agents operate backstage.
> The system surfaces outcomes, evidence, decisions and required human attention —
> not agent machinery.

**Positioning guardrail:** we do not replace the ecosystem. Salesforce stays CRM,
GitHub stays engineering truth, Drive stays document storage, Slack stays
communication, the finance system stays finance. Spine Workspace sits above them and
assembles the operating context.

The product equation:

```
Connected Ecosystem → Spine → Context Assembly → Self-Organizing Workspace
                          → Human + AI Work → Governance → Continuity → Spine
```

---

## 2. The workspace is an assembled view of the work

The workspace is **not** a collection of applications. It is a projection.

The user should never have to think "I need Salesforce, then Slack, then Drive, then
Jira, then a chat model." They think: _"I need to understand this customer,"_
_"prepare this renewal,"_ _"what needs my attention today,"_ _"why is this project
blocked."_

```
                         USER
                          │
                 "What am I doing now?"

                          │
                          ▼

┌───────────────────────────────�

          │   SELF-ORGANIZING WORKSPACE   │
          │  Views · Docs · Tasks · KPIs  │
          │  Knowledge · Twin · Actions   │

└───────────────┬───────────────┘

                          │
                  CONTEXT ASSEMBLY
                          │

┌───────────────────┼────────────
───────�
  WHO/ROLE           WORK/GOAL            ENTITY
   HISTORY            RELATIONS            SIGNALS
   KNOWLEDGE          CAPABILITIES         PERMISSIONS

└───────────────────┼────────────
───────┘
                          ▼
                    ADAPTIVE SPINE
                          │
                 UNDERLYING ECOSYSTEM
   CRM · Email · Docs · GitHub · Finance · Slack · Support · Product
```

### 2.1 Views are projections, not applications

There is no Founder App, Sales App, CS App, Finance App. There is one workspace, one
context model, one Spine, and many **views** over the same operational reality.

The same Account, viewed by two roles, assembles differently:

| Founder viewing Account | Technical Account Manager viewing the same Account |
| ----------------------- | -------------------------------------------------- |

| Revenue, health, open escalation, renewal, latest conversation, product adoption, decision
needed | Architecture, open incidents, adoption, technical blockers, support cases, commitments,
integration health, next technical action |

Same entity. Same Spine. Different assembled context.

**Prohibition:** do not build one generic dashboard and rename it per domain.

### 2.2 What "self-organizing" concretely means

The system continuously determines:

1. **What belongs on the surface** — relevant records, views, documents, signals, metrics,
   conversations, relationships.
2. **What should be connected** — Account ↔ Contact ↔ Opportunity ↔ Case ↔ Project ↔
   Conversation ↔ Decision ↔ Task.
3. **What should be visible now** — not everything the org knows; only what the present work
   requires.
4. **What capabilities should appear** — send email, create task, update CRM, open issue,
   prepare brief, draft response, request approval.
5. **What AI needs** — the same assembled context the human is working with.

---

## 3. The five ownership invariants

This is the most load-bearing section of the document. **Freeze it.**

| Plane               | Owns                                                                      | Must never become |
| ------------------- | ------------------------------------------------------------------------- | ----------------- |
| **Spine**           | Current canonical operational truth: entities, relationships, work state, |
| operational history | An agent runtime                                                          |
| **Knowledge**       | Documents, evidence, provenance structures, semantic retrieval            | Audit storage     |

|
| **Memory** | Governed durable continuity | An agent scratchpad |
| **Agent Home** | Agent runtime, runs, jobs, plans, working state, checkpoints | Truth |
| **Fortress** | Verifiable history of decisions, actions, governance and execution | Operational
state |

Supporting, non-authoritative:

| Layer               | Role                                                              |
| ------------------- | ----------------------------------------------------------------- |
| **Context Store**   | Compiled / materialized runtime context bundles                   |
| **Spine Cache**     | Fast operational projection of the currently relevant Spine slice |
| **Cache (general)** | Disposable optimization                                           |

Two corollary rules:

- **Spine Cache is not the memory system.** It is a projection for speed and
  hydration. It may back optimistic UI. It is never the authoritative write store.
- **Cache is speed, not truth.**

An agent hypothesis such as _"Acme may be at renewal risk because usage fell"_ must
not become Spine truth by proximity. The path is:

```
Agent Home / working state → Proposal → Governance / verification → Spine or Memory
```

---

## 4. Plane architecture

```
                           USER
                            │
                  ┌──────────────────�
                 │  SPINE WORKSPACE │
                  │ EXPERIENCE PLANE │
                  │ Work · Awareness │
                  │      · Canvas    │
                  └────────┬─────────┘
                           │ intent / interaction
�����������
� INVISIBLE INTELLIGENCE BOUNDARY
�����������
�
                           │
                 ┌────────────────────�
                │   AGENTIC PLANE    │
                 │   ONE AGENT HOME   │
                 │ Twin (orchestrator)│
                 │ Runs · Jobs · Plans│
                 │ Skills · Workflows │
                 │ Tools/MCP · Models │
                 │ Checkpoints · Sched│
                 └─────────┬──────────┘
                           │ governed action
                 ┌────────────────────�
                │    GOVERNANCE      │
                 │  Policy · HITL     │
                 └─────────┬──────────┘

              ┌────────────┼────────────�
             ▼            ▼            ▼
           SPINE       KNOWLEDGE      MEMORY
       current truth    evidence    continuity
              └────────────┼────────────┘
                           ▼
                    CONTEXT COMPILER
                           ▼
                     Agent / Human
                           │ events / actions
                           ▼
                ┌─────────────────────�
               │      FORTRESS       │
                │ append-oriented     │
                │ tamper-evident      │
                │ retention-governed  │
                │ audit/evidence log  │
                └─────────────────────┘
```

Dependency direction: **everything operates against the Spine.** Spine is the base,
not a peer service sitting beside Platform, MCP, Cache and Orchestrator.

Runtime components that _create_ the workspace — Loader, Normalizer, Discovery,
Business Context, Capability Fabric, ADK, Orchestrator — are the runtime, not the
workspace:

| Component             | Responsibility                                                               |
| --------------------- | ---------------------------------------------------------------------------- |
| **Loader**            | Gets source information into the system                                      |
| **Normalizer**        | Transforms heterogeneous source data into consistent Spine structures        |
| **Discovery**         | Understands connected systems, data, available operations                    |
| **Business Context**  | Interprets Spine data in business terms                                      |
| **Capability Fabric** | Resolves what can be done with the connected ecosystem                       |
| **ADK**               | AI/agent development and execution primitives                                |
| **Orchestrator**      | Decides what context, intelligence and capability participate in the current |
| work                  |
| **Continuity**        | Keeps the Spine current through time                                         |

---

## 5. Spine definition and storage clarification

**No single database is the Spine.** The Spine is the logical operational backbone
containing: entities, relationships, work state, events, signals, history, memory
references, evidence references, decisions, governance records, execution state,
reconciliation outcomes, continuity.

| Substrate                           | Role in V0                                                                |
| ----------------------------------- | ------------------------------------------------------------------------- |
| D1                                  | Per-tenant operational Spine substrate                                    |
| Neon                                | Control-plane authority                                                   |
| R2                                  | Object/evidence storage                                                   |
| KV                                  | Fast lookups, routing, flags                                              |
| Vectorize                           | Semantic retrieval                                                        |
| Durable Objects                     | Live agent/session coordination (e.g. `TWIN_AGENT` holding active working |
| context per tenant_user)            |
| Queues                              | Async pipelines, outbox, audit ingestion                                  |
| AI Search / Workers AI / AI Gateway | Model access and retrieval                                                |

```
Spine is the logical continuity layer.
D1 is one operational substrate.
Cache is speed, not truth.
```

**Storage authority, verbatim from the Book of Record:**

> "Neon controls the tenant. A dispatched tenant runtime Worker operates the tenant. Its
> bound D1 database holds the V0 operational Spine. The Spine contract governs both."
>
> "Neon does not serve normal Workbench operational projections."
>
> "D1 is not treated as a disposable cache in V0."

This settles a contradiction that runs through the historical document set. See §29 for
the full freeze and its consequences, including why the 2026-08-20 audit's demand for a
Neon canonical writer is superseded.

The browser must never directly access D1, Neon, R2, KV, Queues, provider APIs, OAuth
providers, connector SDKs, or MCP servers. The frontend consumes projections only.

---

## 6. Context assembly contract

Every assembled surface is produced from an explicit bundle, not an ad-hoc query pile.

```
Trigger (user click / signal / schedule / agent run)
   │
   ▼
Context Compiler
   │
   ▼
ActiveContextBundle
   ├── bundle_id
   ├── entity_refs
   ├── knowledge_refs
   ├── memory_refs
   ├── evidence_refs
   ├── policy_refs
   ├── capability_refs
   ├── freshness
   └── content_hash
   │
   ├──► Workspace surface (human)
   ├──► Agent run (Twin / specialist)
   └──► Fortress (by reference + hash)
```

**Rule:** Fortress captures context **by reference plus snapshot hash**, not by
duplicating the operational database on every run. The bundle only needs to establish:
_this exact governed context was the basis for this execution._

Human and AI operate over the _same_ bundle. That is what makes "let AI come to the
work" architecturally true rather than a slogan.

---

## 7. Agent Home doctrine

### 7.1 Shared Agent Home Doctrine (frozen)

> Each Spine Workspace workspace has **one** governed Agent Home. Twin is the primary
> orchestrator and continuity-bearing intelligence within that Home. Specialist agents
> operate inside the shared Home using isolated run state, scoped context and governed
> capabilities; they do not create separate user-visible homes or competing identities.

Rejected: `twin_home` / `sales_home` / `cs_home` / `finance_home` …

That reproduces exactly the tool-clutter problem we are removing. Agents are
**capabilities, not destinations**.

```
workspace
└── agent_home        (one)
    ├── twin          (orchestrator)
    └── specialists   (invisible)
```

### 7.2 Isolation without product noise

Isolation is achieved by namespacing inside the single Home, not by multiplying Homes:

```
Agent Home
├── shared/    workspace context · policies · knowledge · capabilities · model registry
├── twin/      orchestration state · continuity
└── runs/
    ├── run_001/ { sales-specialist, research-specialist }
    ├── run_002/ { finance-specialist }
    └── run_003/ { cs-specialist, support-specialist }
```

Specialists get isolated working state, scoped permissions, separate model policies,
individual tool access, distinct checkpoints and their own instructions — inside one
workspace-level Home.

### 7.3 Agent taxonomy

Agents are not 1:1 with departments.

- **Orchestrator** — Twin
- **Domain** — sales, CS, finance, engineering, marketing, support, revops, …
- **Functional** — research, planning, knowledge curator, data analyst, compliance
- **Operational** — integration operator, incident responder, sync monitor, deployment operator
- **Ephemeral specialist** — spawned for a run, scoped capabilities, disposable working state

### 7.4 Twin's authority boundary

- Twin is the **sole user-facing orchestrator**.
- Twin **coordinates**; it does not own infrastructure or canonical data.
- Twin is **not** a synchronous bottleneck. A reconciliation agent, sync agent, schema
  agent, monitoring agent or scheduled automation may execute without Twin sitting in
  the path. Their outputs surface through Twin **or** through the appropriate
  workspace projection — never as competing agents.

```
Agent Home
├── Platform    owns runtime guarantees
├── Governance  owns policy
├── Spine       owns operational truth
├── Knowledge   owns evidence
├── Memory      owns continuity
└── Twin        coordinates agent activity
```

### 7.5 No agent-management UI for normal users

Prohibited navigation shape:

```
Agents
 ├── Twin
 ├── Sales Agent

 ├── CS Agent
 └── …
```

That is agent-management software. Twin appears **contextually**. The Agent Home sits
underneath everything and is a platform/admin concern, not a user destination.

Worked example — founder asks _"What's happening with Acme?"_

Internally: research specialist gathers evidence, CS specialist evaluates health,
finance specialist checks billing exposure, sales specialist evaluates expansion.

Externally the user sees one intelligence:

> Acme needs attention. Renewal is in 31 days, usage has declined 24%, and two invoices
> remain overdue. I've prepared the account brief and recommended three actions.

The user is never required to know four agents participated.

---

## 8. Fortress — audit and evidence plane

**Fortress is not a second source of truth alongside Spine.** It is the
append-oriented, tamper-evident, retention-governed record of what happened to,
through, and around the system. It is _not_ "agent logging" — it sits underneath
humans, agents and workflows alike.

```
                    FORTRESS
                       ▲
             ┌─────────┼─────────�
          Human     Agent    Workflow
             └─────────┼─────────┘
                    Actions
```

### 8.1 Common event envelope

```ts
AuditEvent {
  id
  workspaceId

  actor: {
    type: "human" | "agent" | "workflow" | "system"
    id: string
    delegatedBy?: string
  }

  runId?
  workflowId?

  eventType
  action
  source

  contextSnapshotRef?

  approvalRef?

  outcome
  verification

  occurredAt

  previousHash?
  hash
}
```

### 8.2 Agent decision record

```ts
AgentDecisionRecord {
  runId
  agentId

  trigger
  objective

  contextSnapshotRef

  modelProvider
  model
  modelVersion?

  decisionSummary
  rationaleSummary

  confidence?

  proposal?

  approval { required, policy, approver, decision }

  action
  result
  verification

  startedAt
  completedAt

  previousHash
  recordHash
}
```

### 8.3 Decision trace, not chain-of-thought — PROHIBITION

**Do not persist raw model chain-of-thought as an enterprise persistence contract.**
No `reasoning_chain` field. No "full reasoning chain" storage.

Auditability requires: inputs + context + evidence + **observable reasoning summary** +
decisions + actions + approvals + outputs + verification. It does not require hidden
internal reasoning tokens, and establishing them as a retained enterprise record
creates privacy, contractual and vendor-coupling liabilities without a governance
benefit.

### 8.4 Retention is governed, not "immutable forever"

Replace _INSERT only / no UPDATE / no DELETE ever_ with **append-oriented,
tamper-evident, retention-governed**.

```
Audit Event
  ├── immutable event payload / hash
  ├── classification
  ├── tenant
  ├── retention policy
  ├── legal hold
  ├── PII references
  └── deletion / redaction policy
```

Cryptographic evidence that an event occurred can be preserved without retaining
sensitive raw content forever. Different records legitimately carry different privacy,
contractual, legal, jurisdictional, PII-classification and tenant retention
requirements.

### 8.5 Do not transactionally couple business writes to audit writes

Prohibited: "agents and humans write to both databases."

```
Action
  │
  ▼
Governance
  │
  ▼
Command
  ├──────────► Operational mutation ──► Spine
  │
  └──────────► Audit event ──► Audit Stream ──► Fortress
```

Or event-sourced:

```
Spine mutation → Domain Event → Audit Ingestion → Fortress
```

This keeps operational activity governed by an explicit failure policy instead of
turning every request into a distributed two-database transaction.

### 8.6 Compliance posture — accurate claims only

State what Fortress _provides_, not what regulation supposedly _mandates about our
topology_.

Fortress provides capabilities for: traceability, auditability, integrity
verification, governance evidence, incident reconstruction, policy enforcement and
compliance support.

Verified regulatory facts:

- **EU AI Act Article 12** requires that high-risk AI systems "shall technically allow
  for the automatic recording of events (logs) over the lifetime of the system," with
  logging capabilities enabling traceability appropriate to the intended purpose
  article/12/)).
- **EU AI Act Article 19** requires providers to keep the Article 12(1) logs "to the
  extent such logs are under their control … for a period appropriate to the intended
  purpose of the high-risk AI system, of at least six months, unless provided otherwise
  in the applicable Union or national law, in particular in Union law on the protection

  of personal data"
  article/19/)).

- **NIST AI RMF** "is intended for voluntary use" — a risk-management framework, not a
  regulation mandating an append-only database architecture
- **ISO/IEC 42001** specifies an AI _management system_ — governance, risk,
  accountability, monitoring, continual improvement. It does not prescribe a database
  cen/adc675e8-4669-4965-b4c1-c8f724832217/en-iso-iec-42001-2026)).

**Forbidden claim:** "the EU AI Act requires our exact Fortress architecture," or that
Articles 10/30 mandate tamper-proof undeletable complete reasoning trails.

---

## 9. Write model and governed action flow

### 9.1 The workspace never writes directly to source tools

The workspace writes **intent/state into the Spine**. The Spine drives synchronization
through the appropriate capability.

```
USER / AI
   │  update · create · modify · approve · complete · decide
   ▼
ACTION / WORK INTENT
   ▼
OPERATIONAL SPINE
   current work state · user intent · entity context · pending actions ·
   decisions · provenance · AI proposals · approval state · execution state ·
   continuity history
   │
   ├──► SPINE CACHE  (fast working context / optimistic UI)
   ▼
CAPABILITY FABRIC   "How can this action happen?"
   │   MCP · Native API · Webhook · Workflow · Flow · Agent
   ▼
ACTUAL TOOL   (Salesforce / Slack / GitHub / Drive / Coda / Finance / …)
   ▼
ACK / EVENT / WEBHOOK
   ▼
LOAD + NORMALIZE
   ▼
RECONCILE
   ▼
SPINE
   ▼
CONTINUITY
   ▼
WORKSPACE RE-ASSEMBLES ITSELF
```

### 9.2 Three classes of write

| Class                                                               | Example                                                  | Authority |
| ------------------------------------------------------------------- | -------------------------------------------------------- | --------- |
| **1 — IntegrateWise-native work**                                   | note, decision, working document, AI proposal, approval, |
| workspace configuration, personal context, memory, continuity state | **Spine is authoritative**                               |

|
| **2 — External-system work** | Salesforce opportunity stage, HubSpot contact, GitHub issue,
Slack message, Jira ticket, invoice | Spine holds operational intent + continuity; **the external
tool remains authoritative for its domain record** |
| **3 — Derived context** | "customer at risk", "renewal confidence 61%", "commitment overdue",

"usage declining", "project appears blocked" | Signal → context → Twin reasoning →
proposal. Nothing is pushed automatically |

Class 2 forces a distinction the system must represent explicitly:

```
"Nirmal requested that stage = Closed Won"     �

     "Salesforce confirmed stage = Closed Won"
```

**Provider acceptance is not completion.** Completion means the intended outcome was
verified or compensated.

### 9.3 Governed action path

```
User or Twin intent
→ Twin prepares proposal
→ Capability resolved
→ Policy checked
→ Approval requested if required
→ Execution through authorized connector / tool / workflow
→ Provider acceptance recorded
→ Reconciliation verifies actual outcome
→ Spine updates continuity
→ Source systems synchronize
→ Fortress records the trace
→ Workbench projection refreshes
```

Actions cannot execute directly from UI clicks or AI suggestions.

### 9.4 Same path for humans and AI

```
Human:  User → Workspace → Intent → Spine → Capability → Tool → Reconcile → Spine
AI:     Twin → Proposal → Spine → Approval/Policy → Intent → Capability → Tool →
Reconcile → Spine
```

Only the _origin of intent_ differs. There is **no special autonomous write path for
AI**. Human work and AI work are first-class events in the same continuity model.

### 9.5 Safe proactivity

Because the Spine remembers what the user is working on, what changed, what is
unresolved, what AI already suggested, what the user ignored or approved, what happened
after execution, and which capabilities exist — Twin can be proactive without randomly
firing tools:

```
Salesforce webhook → Opportunity moved → Spine reconciles → relationship graph updates
→ renewal risk signal changes → Orchestrator evaluates relevance
→ "This affects Nirmal's current account review"
→ Twin: "Renewal moved by 30 days. Two commitments are unresolved. Prepare an updated plan?"
```

Relevance gate:

```
Orchestrator → relevance check → "Should I surface this?"
   NO  → remember
   YES → prepare insight → propose next action → Workspace
```

---

## 10. Packaging, activation, runtime

Three terms that must never collapse:

| Term         | Meaning                                                                   |
| ------------ | ------------------------------------------------------------------------- |
| **Plugin**   | Marketplace listing and installation entry point — how the product is     |
| _discovered_ |
| **Package**  | Versioned product definition and activation contract — what the platform  |
| _provisions_ |
| **Runtime**  | Tenant-bound active instance — what becomes _active_ for a tenant or host |

```
Plugin Marketplace listing
→ installs Spine Workspace Product Package
→ creates tenant/workspace runtime binding
→ enables Workbench projections
```

### 10.1 The Product Package declares

Product identity · version · supported hosts · supported routes and subdomains ·
Workbench shell · projection registry · connector requirements · capability
requirements · tool capability mappings · Twin surfaces · agents · workflows ·
pipelines · memory scopes · governance requirements · reconciliation requirements ·
activation flow · upgrade flow · deactivation flow · platform dependencies ·
admin surfaces.

**The Package declares what the product needs. The Platform decides what is permitted,
available, governed, executable and reconciled.** The Package owns no authority.

### 10.2 Activation runtime flow

```
Plugin Marketplace selection
→ Product Package activation
→ One Auth
→ tenant/workspace binding
→ host environment discovery
→ connector projection discovery
→ capability discovery
→ Spine hydration
→ role/department/industry projection
→ Agent Home provisioning
→ Workbench surface
→ Twin/OODA assistance
→ governed capability execution
→ reconciliation
→ continuity
```

The user experiences only:

```
Activate Workspace → confirm identity and workspace →
connect or inherit authorized tools → hydrate context → open the adaptive Workbench
```

---

## 11. Host-controlled AI environments

Spine Workspace can run inside or alongside host-controlled AI/work environments:
ChatGPT, Claude, Perplexity, enterprise AI hosts, future supported hosts.

The host may already have connected applications — Gmail, Calendar, Slack, GitHub,
Salesforce, HubSpot, Linear, Jira, Notion, Google Drive, Zendesk, Stripe.

**Spine Workspace must not copy host credentials into a separate uncontrolled app.**
It projects authorized host connections into one governed Workbench surface.

```
Host-controlled environment          Spine Workspace
  ├── Gmail                            └── projects permitted capabilities
  ├── Calendar                             into one adaptive Workbench
  ├── Slack
  ├── GitHub
  ├── Salesforce
  ├── Linear
  ├── Notion
  ├── Google Drive
  ├── Zendesk
  └── Stripe
```

If a host has ten connected applications, the user works across all ten permitted
applications from one place — subject to policy and capability grants.

The Workbench receives **no raw credentials**. It receives governed access via One
Auth, connector projections, capability resolution, MCP where applicable, platform
policy, approval rules and reconciliation.

The host remains the host. The connector remains governed. The workspace receives only
the permitted projection.

### 11.1 Missing connector / cross-host flow

Never fake the data. Detect the missing context and route:

```
Missing app required
→ check connector marketplace
→ check host connector availability
→ check MCP availability
→ check agent-to-agent or host-to-host route
→ request user authorization if required
→ activate connector or capability
→ hydrate Spine context
→ refresh projection
```

If another host or agent holds the required context, exchange happens through governed
Spine-mediated communication (ADK / A2A / MCP patterns). **No host, agent or connector
may bypass One Auth, policy, capability governance, or reconciliation.**

---

## 12. Adaptive Workbench and OODA

Spine Workspace _is_ the Adaptive Workbench. It adapts to user role, department,
industry, current task, clicked line item, active record, active customer, active
project, connected systems, available capabilities, memory, policy, freshness and
backend projection state.

When the user clicks a task, request, record, notification, approval or line item, Twin
begins the loop:

```
Observe → Orient → Decide → Act

```

### 12.1 Worked example — refund request

Traditionally the user opens CRM, email, support tickets, billing, usage analytics,
contract records, policy documents, prior conversations, internal notes and approval
history, then manually determines who asked, why, what was said, whether a support
issue exists, whether billing was wrong, what policy allows, whether approval is
required, what response to send, and which systems to update.

In Spine Workspace the Workbench shows **Refund request available**. On click:

```
Twin observes the selected item
→ maps it to the active customer/account/request
→ checks permissions and policy
→ gathers context from the Spine
→ refreshes missing or stale context via pipelines/connectors/MCP
→ assembles the working surface
→ proposes the next action
```

The assembled surface presents: customer identity, account status, refund reason,
previous email thread, support tickets, billing history, usage signals, contract
references, policy references, internal notes, prior commitments, approval requirements,
recommended response, available actions.

The user then sends the email, updates the ticket, requests approval or triggers the
refund workflow **from the same surface** — through §9.3.

---

## 13. Domain and subdomain contract

Product domain: **spineworkspace.com**. Company/platform domain: **integratewise.ai**.

### 13.1 Public and shared subdomains

| Subdomain                        | Purpose                                            |
| -------------------------------- | -------------------------------------------------- |
| `www.spineworkspace.com`         | Public product marketing                           |
| `app.spineworkspace.com`         | Primary authenticated product runtime              |
| `auth.spineworkspace.com`        | One Auth entry                                     |
| `activation.spineworkspace.com`  | Workspace onboarding and activation                |
| `connector.spineworkspace.com`   | Connector operations                               |
| `marketplace.spineworkspace.com` | Plugin, connector and MCP marketplace              |
| `mcp.spineworkspace.com`         | Governed MCP boundary                              |
| `platform.spineworkspace.com`    | Platform control plane                             |
| `admin.spineworkspace.com`       | Administration surface, if separated from platform |
| `docs.spineworkspace.com`        | Documentation                                      |
| `brandstore.spineworkspace.com`  | Brand and asset system                             |
| `orgmemory.spineworkspace.com`   | Organizational memory surface                      |
| `changelog.spineworkspace.com`   | Product updates                                    |
| `blog.spineworkspace.com`        | Product/category content                           |
| `status.spineworkspace.com`      | System health                                      |

### 13.2 Projection subdomains

Each shares the **same Workbench shell**. Only the **Work** section changes.

```
founder · sales · marketing · finance · revops · operations · ops · product ·
engineering · productengineering · account-success · technical-account-success ·
business-intelligence · campaigns · knowledge-management · support · service ·
content · humanresources · legal · personal

```

(all `.spineworkspace.com`)

### 13.3 Canonical naming corrections (applied)

| Wrong                           | Canonical                       |
| ------------------------------- | ------------------------------- |
| One Access                      | **One Auth**                    |
| `onboarding.spineworkspace.com` | `activation.spineworkspace.com` |
| `blog..spineworkspace.com`      | `blog.spineworkspace.com`       |
| Knowlesdge Base                 | Knowledge Base                  |
| Brainstroming Sessions          | Brainstorming Sessions          |
| suppport                        | support                         |
| account success                 | `account-success`               |
| technical account success       | `technical-account-success`     |
| Dual-Database Spine             | Five ownership invariants (§3)  |
| Multiple Agent Homes            | One shared Agent Home (§7)      |
| L3 = OpenWebUI runtime          | Superseded — see §26            |

### 13.4 Alias resolution — must be explicit

| Ambiguous            | Resolution required                                |
| -------------------- | -------------------------------------------------- |
| `cs`                 | → `account-success` **or** `customer-success`      |
| `businessops`        | → `operations` **or** `business-intelligence`      |
| `ops`                | alias of `operations` **or** a separate projection |
| `productengineering` | merged **or** separate projection                  |
| `founderops`         | → `founder` **or** `operations/founder-ops`        |

**Do not silently create duplicate projection identities.**

---

## 14. Common sidebar contract

Every authenticated projection uses this identical shell.

```
Home

My Work
  Inbox · Tasks · My Queue · Approvals · Notifications · Recent Work · Favorites

Communications
  Activity Feed · Email · Calendar · Meetings · Chat · Calls · Documents Shared

Personal
  Notes · Knowledge Base · Brainstorming Sessions · Activity

Work
  Views · Canvas · Skills · Agents · Workflows · Twin · Operational Objects

Platform
  Integration Manager · Connector Marketplace · Activation Hub · Capability Manager ·
  MCP Pool · AI Models · Knowledge · Memory & Continuity · Automation · Pipelines ·
  Governance · Observability · Administration

Administration
  Organizations · Users · Roles · Permissions · Audit · Billing · Deployments ·
  API Keys · Security · Admin · Paywall
```

The shell is common. **Only Work changes per projection.**

Note on `Work → Agents`: this is the _builder/configuration_ surface for skills,

agents and workflows within a projection — it is not a per-agent destination list and
it is not the Agent Home (§7.5). For non-builder roles it should be permission-gated
out of view.

### 14.1 Section responsibilities

| Section  | Responsibility                                                                 |
| -------- | ------------------------------------------------------------------------------ |
| **Home** | Projection-independent operational workspace: personal dashboard, cross-domain |

aggregation, recent activity, priority ranking, personal KPIs, pending approvals, AI
recommendations, quick actions, continuity entry, personal Twin context, cross-projection
navigation |
| **My Work** | Personal execution surface: assigned, delegated, waiting-on-others, waiting-for-
me, tasks, goals, deliverables, follow-ups, approvals, SLA commitments, calendar-linked work,
Twin-assisted execution |
| **Inbox** | Unified operational inbox aggregating email, chat, CRM, tickets, comments,
mentions, notifications, AI follow-ups, connector events, workflow events, approval requests —
with priority scoring, deduplication, threading, AI summaries, suggested actions |
| **Tasks** | Universal task execution: manual, workflow, agent-generated, connector-generated,
scheduled, recurring, approvals, dependencies, SLA tracking, context-aware execution |
| **My Queue** | Dynamic queue from priority engine, OODA, signals, deadlines, dependencies, AI
prioritization, role, current context, business impact, attention management |
| **Approvals** | Human-in-the-loop governance: publishing, budget, connector, AI proposal,
write-back, customer, deployment, security, policy approvals; escalation workflows; full audit
trail |
| **Notifications** | Workspace event stream from connectors, pipelines, agents, skills,
workflows, governance, security, platform, workspace, Twin, human collaboration |
| **Recent Work** | Continuity surface: recently viewed entities, edited records, conversations,
workflows, approvals, Twin sessions, canvas work, documents, context, resumable work |
| **Favorites** | Pinned views, dashboards, accounts, campaigns, customers, reports, skills,
agents, workflows, documents, canvases, pipelines |

### 14.2 Communications

How information enters, leaves, and becomes evidence.

- **Activity Feed** — one chronological Spine timeline from CRM activity, emails, meetings,
  chats, deployments, customer interactions, agent activity, workflow execution, connector events,
  platform events.
- **Email** — multi-provider inbox, summaries, drafts, smart replies, CRM/entity linking, Twin
  memory, knowledge retrieval, workflow initiation, context gathering.
- **Calendar** — scheduling, availability, preparation, agendas, follow-ups, linked entities
  and workflows, context retrieval.
- **Meetings** — preparation, briefing, live assistance, recording, transcript, action
  extraction, decisions, follow-ups, memory promotion, workflow creation.
- **Chat** — Slack, Teams, Discord, internal chat, MCP messaging, AI conversations.
- **Calls** — preparation, live notes, transcript, CRM linking, entity extraction, tasks,
  decisions, follow-ups, memory updates.
- **Documents Shared** — Google Docs, Office, Notion, Coda, PDFs, internal documents with
  semantic indexing, context retrieval, version awareness, knowledge promotion.

### 14.3 Personal

The user's thinking, memory and continuity space.

- **Notes** — quick capture, linked entities, AI organization, tags, knowledge promotion, Twin
  context, search, continuity.
- **Knowledge Base** — canonical knowledge, policies, documentation, procedures, product/
  customer/organizational knowledge, semantic search, RAG context, source traceability.
- **Brainstorming Sessions** — whiteboards, structured thinking, AI ideation, Twin
  collaboration, decision capture, research, concept evolution, memory promotion.
- **Activity** — work history, AI activity, decisions, context switches, workflow
  participation, learning, memory evolution, workspace interactions.

### 14.4 Separation of concerns

| Section        | Answers                                  |
| -------------- | ---------------------------------------- |
| Home           | my operational context                   |
| Communications | how information enters and leaves        |
| Personal       | my knowledge and continuity              |
| Work           | my domain-specific operational workspace |
| Platform       | shared platform capabilities             |
| Administration | workspace and platform governance        |

The intelligence layer (Skills, Agents, Workflows, Twin, OODA) is **embedded inside
each domain projection**, not isolated in a separate product area.

---

## 15. Work projection contract

Work routes on: role · department · industry · workspace policy · permissions ·
available capabilities · connected systems · current context · projection freshness.

It is built from: Spine projections · views · canvas · tool capabilities · Twin
execution through OODA · skills · agents · workflows · pipelines · frontend/backend
mappings · operational databases · context gathering · Entity360 · continuity memory.

Every Work projection must include:

```
Views · Canvas · Skills · Agents · Workflows · Twin · Operational Objects ·
domain-specific pipelines · domain-specific mappings · domain-specific capabilities
```

**Acceptance bar:** each projection must contain enough operational depth for a user to
perform their complete job in the agentic era. Each role/domain projection needs its
own operational model — not a renamed generic dashboard.

---

## 16. Platform contract

Platform is the shared capability layer provided by `apps/platform`. It is **not
duplicated inside each projection**.

Platform provides: workspace activation · identity federation · connector lifecycle ·
capability registry · tool registry · MCP infrastructure · AI provider management ·
model routing · knowledge services · memory services · automation runtime · pipeline
orchestration · governance engine · policy enforcement · observability · platform
health · usage analytics · configuration management · feature flags · service discovery.

| Surface                                                       | Responsibility                                                           |
| ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Integration Manager**                                       | OAuth · credentials · sync · health · scopes · events ·                  |
| policies · write-back · diagnostics                           |
| **Connector Marketplace**                                     | Providers · templates · MCP/native/community connectors ·                |
| installation · configuration · ratings · documentation        |
| **Activation Hub**                                            | Identity · workspace · connectors · capabilities · initial sync ·        |
| Spine hydration · memory bootstrap · verification · readiness |
| **Capability Manager**                                        | Maps skills · tools · connectors · APIs · agents · workflows ·           |
| permissions · policies                                        |
| **MCP Pool**                                                  | Tool registry · MCP discovery · invocation · authentication · sessions · |
| context · security · monitoring                               |
| **AI Models**                                                 | Providers · routing · policies · costs · benchmarks · prompt versions ·  |
| safety · evaluation · observability                           |
| **Knowledge**                                                 | Indexing · semantic search · embeddings · documents · citations ·        |
| knowledge graph · retrieval · context assembly                |
| **Memory & Continuity**                                       | Personal · workspace · organizational · Twin memory · timeline ·         |

decisions · context · recall · promotion |
| **Automation** | Triggers · schedules · events · conditions · retries · dead-letter queues
· idempotency · human approvals · monitoring |
| **Pipelines** | Load · normalize · map · validate · enrich · synchronize · index ·
publish · observe |
| **Governance** | Policies · approvals · compliance · risk · audit · change control · AI
governance · connector governance |
| **Observability** | Logs · metrics · traces · health · costs · AI usage · connector
status · pipeline status · workflow execution · UX |

Administration must be permission-aware and expose only what the current user can
manage.

### 16.1 Capability, MCP and agent runtime

The Workbench does not call tools. It expresses intent.

```
Intent → capability resolution → policy check → approval if required →
tool capability selection → execution → provider acceptance → reconciliation →
projection refresh
```

Example resolution:

```
intent:  create_escalation
context: account = Acme, incident = INC-203, priority = high

resolves → target = Linear · adapter = MCP · operation = issue.create · policy =
approval_required
```

**MCP is a governed protocol boundary, not a bypass.** MCP requests still pass through
identity, tenant resolution, workspace context, capability resolution, policy,
approvals, execution, reconciliation and audit.

Agents and workflows operate inside the same governance model. They may prepare,
summarize, coordinate and propose. They do **not** self-authorize consequential actions.

---

## 17. Repository and application ownership

### 17.1 Repo responsibility split

| Product / package repo owns | Platform repo owns |
| --------------------------- | ------------------ |

| Workbench shell; common sidebar rendering; subdomain projection entry points; projection-
specific Work surfaces; views; canvases; Twin interaction surfaces; domain workflows; agent-
facing UI; product-scoped operational memory surfaces; local projection display state; approval
interaction UI; context display UI; stale/degraded/empty state rendering; domain UX | One Auth;
tenant authority; workspace authority; connector authority; marketplace authority; Gateway
contracts; capability registry; MCP infrastructure; AI model routing; governance engine; policy
enforcement; execution runtime; reconciliation runtime; canonical services; audit; observability;
platform administration; tenant runtime registry; secret-management boundaries |

**The product consumes projections. The platform owns authority.**

### 17.2 Canonical app ownership map

| App                    | Canonical responsibility                             | Public / runtime host |
| ---------------------- | ---------------------------------------------------- | --------------------- |
| `apps/marketing`       | IntegrateWise company + platform marketing           | integratewise.ai      |
| `apps/marketing-sites` | Spine Workspace product marketing + solution landers |

spineworkspace.com |
| `apps/web` | **Primary authenticated Spine Workspace runtime** | app.spineworkspace.com |
| `apps/workspace` | Shared workspace/projection runtime modules; consolidate into `apps/web`
where it duplicates shell ownership | internal package/app boundary |
| `apps/auth` | Authentication UI | auth.spineworkspace.com |
| `apps/one-access` | Identity/session/tenant runtime | backend identity boundary |
| `apps/one-access-console` | Identity administration | platform/admin only |
| `apps/activation` | Signup, onboarding, tenant activation | activation.spineworkspace.com |
| `apps/connector` | Integration Manager / connection lifecycle | surface via
platform.spineworkspace.com/integrations |
| `apps/platform` | Platform APIs / runtime services | backend control plane |
| `apps/platform-console` | Customer control plane UI | platform.spineworkspace.com |
| `apps/mcp-servers` | MCP protocol/runtime servers | mcp.integratewise.ai |
| `apps/docs` | Public technical/product documentation | docs.integratewise.ai |
| `apps/portfolio` | Internal IntegrateWise portfolio/initiative operations | private/internal |
| `apps/desktop` | Desktop client | distribution |
| `apps/mobile` | Mobile client | distribution |

**One authoritative workspace runtime.** `apps/workspace` is not a competing runtime.

### 17.3 Verified monorepo inventory

Audited from `nirmal-it90/integratewise-live-platform`, `main` @ 2026-07-21
(4,038 tracked paths).

**Packages (33):** `accelerators` · `adk` · `analytics` · `api` · `auth` · `bootstrap` ·
`coda-pack` · `config` · `connector-contracts` · `connector-utils` · `connectors` ·
`core` · `db` · `design-system` · `domain-shells` · `gateway-sdk` ·
`handoff-adapters` · `hermes-spine-memory` · `integratewise-mcp-tool-connector` ·
`integration-tests` · `knowledge-bank-ui` · `lib` · `projection-engine` ·
`provider-base` · `rbac` · `sdk` · `spine-entities` · `spine-schema-generator` ·
`tenancy` · `types` · `ui` · `webhooks` · `workbench-config`

**Services (34):** `act` · `admin` · `agent-registry` · `billing` · `connector` ·
`connector-sync` · `continuity` · `folder-watcher` · `gateway` · `govern` · `hermes` ·
`integration-management-mcp` · `intelligence` · `iw-agent-runtime` · `knowledge` ·
`l2` · `loader` · `mcp-connector` · `mcp-pool` · `normalizer` · `pipeline` ·
`provider-management-mcp` · `schema-ai` · `signals` · `spine` · `store` ·
`task-management` · `telemetry` · `tenants` · `think` · `twin-orchestrator` ·
`vercel-mcp` · `webhook-ingress` · `workflow`

Plane-to-code mapping:

| Plane                             | Primary code owners                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| Experience                        | `apps/web`, `packages/domain-shells`, `packages/ui`, `packages/design-system`,        |
| `packages/workbench-config`       |
| Context assembly                  | `packages/projection-engine`, `services/think`, `services/intelligence`               |
| Agentic                           | `services/iw-agent-runtime`, `services/twin-orchestrator`, `services/agent-registry`, |
| `packages/adk`                    |
| Governance                        | `services/govern`, `packages/rbac`                                                    |
| Spine                             | `services/spine`, `services/store`, `packages/spine-entities`, `packages/db`,         |
| `packages/spine-schema-generator` |
| Knowledge                         | `services/knowledge`                                                                  |
| Memory / Continuity               | `services/continuity`, `packages/hermes-spine-memory`, `services/hermes`              |

|
| Fortress | **no owner yet — see §24 G-04** |
| Pipelines | `services/loader`, `services/normalizer`, `services/pipeline`, `services/signals`,
`services/webhook-ingress`, `services/connector-sync` |
| Capability / MCP | `services/mcp-pool`, `services/mcp-connector`, `services/connector`,
`packages/connector-contracts`, `packages/connectors` |
| Gateway / tenancy | `services/gateway`, `services/tenants`, `packages/gateway-sdk`, `packages/
tenancy` |

**Frozen contracts:**

- `contracts/shared-workbench/v1.ts` — `SHARED_WORKBENCH_VERSION = "1.0.0"`, frozen
  2026-07-21, owned by `packages/projection-engine`. Every consumer imports this
  contract; **no consumer may define its own shape.** Change process: bump version,
  update `CHANGELOG.md`, update projection-engine types.
- `packages/workbench-config/src/roles.ts` — role definitions frozen from the Workbench
  Matrix (2026-07-17). `PLATFORM_MODULES` = `integrations` · `configuration` ·
  `activation` · `governance` · `continuity` · `network-graphs`.
- `marketplace/index.json` — 23 connectors: 20 operational, 3 cognitive (openai,
  anthropic, perplexity).

---

## 18. Operational state vs canonical state

The product may manage operational memory and working state. The platform owns
canonical authority. Synchronization is **explicit**.

```
Product operational state
→ command/event/projection contract
→ Platform authority
→ Spine canonical/operational update
→ outbox event
→ consumer processing
→ reconciliation
→ refreshed projection
→ Workbench update
```

The frontend must not directly mutate canonical records. The product must not invent
backend behaviour just because the UI compiles.

### 18.1 Memory scoping

The product may manage operational memory, agent memory, Twin memory, session memory,
user-facing continuity memory and working state — all **scoped and classified**.

Memory is **not automatically canonical truth.** Memory supports context recall, task
continuity, entity history, agent state, repeated user patterns and prior decisions.
Canonical business truth remains with source systems, platform services, Spine
contracts, governance, execution and reconciliation.

---

## 19. Cloudflare runtime model

```
Request
→ Platform Gateway
→ identity validation
→ tenant resolution
→ tenant runtime routing lookup
→ Workers for Platforms dispatch
→ tenant runtime Worker
→ static env.SPINE_DB binding
→ shared platform services
```

Rules:

- The Gateway derives tenant and authority **server-side**.
- Tenant runtime dispatch uses Workers for Platforms.
- Each tenant runtime Worker has a **static** D1 binding; the binding name stays stable
  (`SPINE_DB`).

- The frontend never binds or selects D1.
- D1 database IDs are **never** dynamically converted into bindings during a request.

Supporting infrastructure: Cloudflare Workers, Workers for Platforms, D1, R2, KV,
Queues, Durable Objects, AI Gateway / Workers AI, Cloudflare Access, Vercel
microfrontends, GitHub automation, identity providers, connector providers, model
providers, email providers, MCP servers, storage providers, secret managers.

This infrastructure supports the product. **It is not the public product story.**

### 19.1 Cloudflare Access and service calls

```bash
curl "$SPINE_URL/sync" \
  -H "CF-Access-Client-Id: $CF_ACCESS_CLIENT_ID" \
  -H "CF-Access-Client-Secret: $CF_ACCESS_CLIENT_SECRET" \
  -H "Authorization: Bearer $SPINE_SYNC_SECRET" \
  -H "Content-Type: application/json" \
  --data @payload.json
```

Rules: never inline real token values · spell it `Authorization` · service credentials
are backend-only · Access credentials never reach the Workbench frontend · every
service call validates tenant, workspace, schema, idempotency and policy.

---

## 20. Data state rules

Every projection must distinguish, and render distinctly:

```
loading · ready · partial · pending · empty · stale · degraded ·
unauthorized · forbidden · unavailable · offline · not configured
```

| State            | Meaning                                         |
| ---------------- | ----------------------------------------------- |
| `empty`          | backend returned zero records                   |
| `unavailable`    | backend could not be reached                    |
| `not configured` | required setup is missing                       |
| `stale`          | a prior projection exists but freshness expired |
| `degraded`       | only part of the projection resolved            |
| `unauthorized`   | no valid actor exists                           |
| `forbidden`      | the actor lacks access                          |

**Never replace failed backend data with fake successful data.** Fixtures must not
masquerade as live data in production. Do not hardcode route access locally when
Gateway/discovery projection should decide visibility.

---

## 21. Security rule — credentials

Any exposed API key, token, PAT, service secret, Cloudflare token, model key, bot
token, R2/S3 key, OAuth client secret, platform secret or provider credential **must be
treated as compromised**.

Before implementation continues: revoke exposed credentials · rotate all affected
secrets · remove secrets from docs, prompts, shell history, screenshots, logs, repo
files and commit history · replace real values with secret-manager references · run
secret scanning · redeploy affected services with new secrets.

Specifications may name required environment variables. They must never contain real
values. Use only this pattern:

```
CLOUDFLARE_API_TOKEN=<secret-manager-reference>
SPINE_SYNC_SECRET=<secret-manager-reference>
CF_ACCESS_CLIENT_SECRET=<secret-manager-reference>
GITHUB_PAT=<secret-manager-reference>
OPENROUTER_API_KEY=<secret-manager-reference>
R2_SECRET_ACCESS_KEY=<secret-manager-reference>
```

No frontend, model context, Workbench memory, documentation or prompt may contain real
secrets.

### 21.1 Open incident — rotation required (2026-08-20)

The working-document set supplied on 20 August 2026 contained live credential values in
plaintext. Under the rule above, all of the following are **compromised** and must be
revoked or regenerated. Values are deliberately not reproduced here.

| Item                          | Where it leaked                                              | Required action |
| ----------------------------- | ------------------------------------------------------------ | --------------- |
| Hugging Face PRO access token | `FULL_CONVERSATION_SUMMARY_2026-08-20.md` (two occurrences); |

reportedly also synced into `~/.hermes/.env`, `integratewise-live/.env`, `apps/web/.env.local`,
and a remote container `/home/user/.env` | Revoke the token, issue a new one, update every
location from a secret manager, purge the plaintext copies |
| Hugging Face OAuth **client secret** | `FULL_CONVERSATION_SUMMARY_2026-08-20.md` and
`INTEGRATEWISE_MASTER_EXPORT_2026-08-20.md` | Rotate the client secret. The app's scopes include
`write-repos`, `inference-api` and `jobs`, so this grants write access |
| Account **recovery codes** | `huggingface-recovery-codes.txt` (nine codes) | Regenerate the
code set. Recovery codes bypass MFA — this is the highest-severity item |
| Hermes Gateway configuration | Same working documents: `GATEWAY_ALLOW_ALL_USERS=true`,
`GATEWAY_WEBHOOK_ENABLED=true`, `--accept-hooks` on a fixed port | Not a credential but an open
door. `ALLOW_ALL_USERS` violates §2 of the STOP-SHIP rules (§37) and Zero Trust. Set to false
and bind webhooks to authenticated, signed ingress |
| SSH key paths, public key and fingerprint, account handle and personal email | Same working
documents | Lower severity. Confirm the private keys were never transmitted; rotate if in any
doubt |

These files must not be committed to any repository, attached to any model context, or
kept in a shared drive. Rotation is a precondition for Phase 6 (§38.1).

---

## 22. Definition of done

A successful build is not sufficient. The product is correct only when:

1. Plugin/package activation works.
2. Tenant/workspace binding works.
3. Host-controlled connector discovery works.
4. Connector projections work.
5. One Auth is authoritative.
6. Subdomain routing matches projection identity.
7. Every projection uses the common Workbench shell.
8. Only **Work** changes by projection.
9. Platform is shared through `apps/platform` — not duplicated per projection.
10. Connector access is governed.
11. MCP is not a bypass.
12. Twin acts through OODA and governance.
13. Source actions require capability resolution.
14. Provider acceptance is not displayed as completion.
15. Reconciliation verifies outcomes.
16. Memory and canonical state remain distinct.
17. Cache is not treated as truth.
18. Stale/degraded states are visible.

19. No fake live data appears in production.
20. No secrets are exposed.
21. Administration is permission-aware.
22. The frontend consumes projections only.
23. Backend authority is server-derived.
24. There is **one** Agent Home per workspace and **one** user-facing orchestrator.
25. Fortress records human, agent and workflow events under one envelope, by reference
    and hash, with no chain-of-thought persistence.
26. Retention, legal hold and redaction policy are enforced on audit records.

---

## 23. Implementation alignment checklist

Align across: package registry · plugin marketplace listing · activation flow ·
tenant/workspace binding · host environment discovery · connector projection registry ·
capability registry · MCP registry · projection registry IDs · subdomain routing ·
route configuration · sidebar navigation · shared shell components · `apps/platform`
exports · domain projection metadata · admin permission boundaries · Work projection
contracts · Gateway/discovery contracts · operational memory contracts ·
synchronization contracts · Agent Home schema · Fortress ingestion contract ·
stale/degraded state handling · secret-management boundaries.

---

## 24. Gap register — spec vs code

Findings from the 2026-08-20 audit. These are the open items between this document and
the code that could be inspected.

| ID       | Severity | Finding                                                                       | Required action |
| -------- | -------- | ----------------------------------------------------------------------------- | --------------- |
| **G-01** | High     | The canonical org repo `integratewise/integratewise-live` is **not readable** |

— the `integratewise` organization has OAuth App access restrictions enabled, returning HTTP 403. All code verification in §17.3 was performed against the accessible mirror `nirmal-it90/
integratewise-live-platform`. | Enable third-party app access for the org, or designate the
readable repo as canonical. Until then, no automated audit can be trusted as complete. |
| **G-02** | High | The accessible repo's `main` branch contains only 5 apps (`desktop`,
`marketing`, `mobile`, `portfolio`, `web`) versus the 16 apps in the canonical layout (§17.2).
`apps/marketing-sites`, `apps/workspace`, `apps/auth`, `apps/activation`, `apps/platform`, `apps/
platform-console`, `apps/connector`, `apps/one-access`, `apps/one-access-console`, `apps/mcp-
servers`, `apps/docs` are absent from that branch. | Confirm which repo/branch is canonical.
Reconcile or retire the mirror — two divergent app inventories is the single largest
correctness risk. |
| **G-03** | High | `apps/web` in the accessible repo is a **Vite** application (`index.html`,
`vite.config.ts`, `vite-plugins/`), while the prior implementation report describes Next.js route
work in `apps/marketing-sites/lib/site-contract.ts` and `apps/marketing/components/*`. The
reported 54-route validation cannot be verified against the audited tree. | Re-run route
validation against the canonical repo and record the result with a commit SHA. |
| **G-04** | High | **Fortress has no code owner.** No `fortress`, `agent-home` or `agent_home`
path exists anywhere in the 4,038-path tree. The audit plane is specification-only. | Create the
Fortress ingestion service + `AuditEvent`/`AgentDecisionRecord` schema and the Agent Home schema.
Until then, §8 is aspiration, not architecture. |
| **G-05** | Medium | Twin is implemented across `services/twin-orchestrator`, `apps/web/src/
components/l1/twin/`, `l2/insights/twin-insights-surface`, `shells/shared/TwinSidebar`,
`_deprecated/l2-removed/proactive-twin-panel` and `docs/architecture/TWIN_CONSTITUTION.md`.
Multiple surfaces, and one deprecated path still present. | Consolidate onto one Twin surface
contract; delete `_deprecated/l2-removed/`. |
| **G-06** | Medium | `packages/domain-shells` contains three parallel versions of one shell:
`account-success-shell.tsx`, `account-success-shell-v0.tsx`, `account-success-shell-
redesigned.tsx`. Only `sales-revops-workbench.tsx` exists under `workbenches/`. | Collapse to one
shell per projection. Build the remaining projection workbenches against the frozen
`SharedWorkbench` v1 contract. |
| **G-07** | Medium | Projection subdomains in §13.2 list 21 identities; `workbench-config/
roles.ts` and `domain-shells` cover materially fewer. Subdomain contract and projection registry

are out of sync. | Make the projection registry the single source; generate route + sidebar
config from it rather than maintaining lists by hand. |
| **G-08** | Medium | `marketplace/index.json` declares 23 connectors. The §11 host-projection
model requires Gmail, Calendar, Linear and host-inherited connectors; `linear` is absent from the
operational category. | Reconcile the connector catalogue with the host-projection requirement
set, and separate "native connector" from "host-projected capability" in the registry. |
| **G-09** | Medium | `packages/workbench-config/src/roles.ts` `PLATFORM_MODULES` (6 modules)
does not match the §16 Platform surface list (12 surfaces). | Align, or document the 6 as the V0
subset with an explicit roadmap for the remaining 6. |
| **G-10** | Low | Documentation is duplicated: 38 files in the project `architecture/` folder,
`docs/` in-repo, plus `IntegrateWise_Canonical_Product_and_Platform_Spec_v1.0_CLEAN.md`,
`SPEC_VS_CODE_GAP_ANALYSIS.md`, `CODEBASE_OVERVIEW.md`, `CODEBASE_STRUCTURE.md` and several
`*_COMPLETE.md` files at repo root. | Point them all at this document and delete or archive the
superseded ones. Root-level `*_COMPLETE.md` reports should not live beside canonical specs. |
| **G-11** | Low | Latest commit on the accessible repo is 2026-07-21; there are 30+ live
`claude/*`, `codex/*` and `copilot/*` branches. Substantial work is unmerged. | Merge or close.
An unmerged branch is not an implementation. |

### 24.1 Gaps added in v1.1

| ID       | Severity     | Finding                                                          | Required action |
| -------- | ------------ | ---------------------------------------------------------------- | --------------- |
| **G-12** | **Critical** | **CI reports green without running tests.** The 2026-08-20 audit |

reports that GitHub Actions is entirely disabled and that the Playwright suite has never
executed: `testDir: "./tests/playwright/suites"` collects `.ui.ts` / `.api.ts` files that do not
match Playwright's default pattern, so `npx playwright test --list` returns `0 tests in 0 files`
while `pnpm test:e2e` exits green. The audit calls this "vacuous green" and reports the suite
holds 123 tests. | Set `testMatch: "**/*.@(ui|api).ts"`, run and debug the collected suite, re-
enable Actions, and make E2E plus the governed-chain gate (PR #145) required on push and PR.
Until this is done, no readiness claim is admissible under §38.4 — and it is a new STOP-SHIP
condition (§37.1 rule 24). |
| **G-13** | High | Canonical writer state is unresolved. `services/pipeline/src/canonical/
canonical-writer.ts` writes `spine_entities` / `spine_relationships` / `spine_timeline` to D1 —
which §29 confirms is the correct target. But one source's remediation ledger claims a Neon
primary writer was implemented while its own status table still calls the writer a skipped
placeholder. | Read the writer at a named commit SHA and record: target substrate, completeness,
binding, and whether promotion has ever executed against a deployed tenant runtime. Do **not**
implement the Neon-writer remediation. |
| **G-14** | High | Hermes is orphaned from the core release profile. The core release script
reportedly does not publish Hermes, the Twin orchestrator, Loader, MCP Pool, provider/integration
management MCPs, or webhook ingress. Bindings to unpublished services are dependency gaps, not
runtime. | Publish the services the chain (§28) requires, or declare an explicit V0 subset with
the flows it cannot complete. Approval and execution are stop-ship while Hermes is orphaned. |
| **G-15** | High | Reconciliation has never been proven end to end against a live provider.
Existing evidence is local fixture and unit-test evidence only. | Execute one governed mutation
against a real provider in a deployed tenant and record the full state progression to `verified`
(§31.5), with the audit and evidence references. This is Phase 3 (§38.1) and nothing downstream
counts before it. |
| **G-16** | High | The projection registry does not cover all 21 projection identities, and the
12 role workbooks do not map onto them. | Declare aliases, merges/splits, missing workbooks and
deliberately unsupported identities per §35.3. Absence is not a decision. Supersedes and extends
G-07. |
| **G-17** | Medium | Governance vocabulary drift on public surfaces. The homepage uses "Allow /
Approve / Deny" instead of canonical `allowed \| approval_required \| blocked`, and `continuity-
home.tsx` is not started. | Correct the vocabulary, add a content vocabulary check to CI, and
complete the continuity surface. Two vocabularies for one governance model is two truths
(§37.4). |
| **G-18** | Medium | Fortress ingestion, the `AuditEvent` / `AgentDecisionRecord` schema, and
the two-gate execution check (§37.3) have no identified code owner. G-04 found no `fortress` or
`agent-home` path in the tree. | Assign owners and create the schemas. §8 and §37.3 are
specification-only until then. |
| **G-19** | Medium | Documents asserting "Neon is the canonical Spine" or "D1 is a cache" remain
in the repository and the historical corpus, where they can be picked up as implementation
references. | Correct or archive them. Add the frozen authority matrix (§29) as a CI-enforceable
boundary rule. |

| **G-20** | Low | Repository identity risk: the historical inventory contains duplicate and
split-ownership entries (`integrationwise-os` vs `integratewise-os`; personal and org copies of
`integratewise-webhooks`). | Verify against the current canonical repository, then consolidate.
Related to G-01 and G-02. |

---

## 25. Required report format after any implementation

Every implementation pass must report, with commit SHAs:

```
files changed
package registry changes
plugin/activation changes
routes added or updated
subdomains added or updated
sidebar mappings added or updated
projection registry entries added or updated
apps/platform exports added or updated
connector projection changes
capability registry changes
MCP changes
Agent Home / Fortress schema changes
memory/synchronization changes
naming fixes applied
aliases resolved
registry mismatches found
backend contract gaps found
unresolved domain conflicts
secrets removed or replaced with references
tests added or updated
build result
test result
```

A report that says "build passes" without the registry, projection and contract lines
is not a report.

---

## 26. Superseded formulations

The following are **retired**. Do not reintroduce them in code, docs, prompts or
marketing.

| Retired                                                                      | Replaced by                                                     |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------- |
| "Operational DB + Fortress DB = Dual-Database Spine"                         | Five ownership invariants (§3);                                 |
| Fortress is an adjacent audit/evidence plane, not half the Spine             |
| Multiple per-agent Homes (`twin_home`, `sales_home`, …)                      | One shared Agent Home per workspace                             |
| (§7.1)                                                                       |
| "All internal workers report strictly to Twin"                               | Twin is the sole _user-facing_ orchestrator;                    |
| specialists may be driven by workflows, events or runtime policy (§7.4)      |
| "Immutable forever / INSERT only / no DELETE ever"                           | Append-oriented, tamper-evident,                                |
| retention-governed (§8.4)                                                    |
| `reasoning_chain` / full chain-of-thought persistence                        | `decisionSummary` + `rationaleSummary`                          |
| + decision trace (§8.3)                                                      |
| "EU AI Act Articles 10/30 require our Fortress architecture"                 | Verified Article 12 / Article 19                                |
| language; NIST AI RMF voluntary; ISO/IEC 42001 is a management system (§8.6) |
| "Agents and humans write to both databases"                                  | Decoupled command → operational mutation +                      |
| audit stream (§8.5)                                                          |
| L3 = OpenWebUI runtime                                                       | IntegrateWise agent runtime + ADK (`services/iw-agent-runtime`, |
| `packages/adk`)                                                              |
| One Access                                                                   | One Auth                                                        |

| `onboarding.spineworkspace.com` | `activation.spineworkspace.com` |
| Spine Cache as memory system / write store | Spine Cache is a fast projection; Memory is a
distinct governed plane (§3) |
| Spine = D1 | Spine is the logical continuity layer; D1 is one substrate (§5) |
| "Builds successfully" as completion | Definition of done (§22) |
| **Neon or Fortress as the canonical Spine; D1 as a disposable cache** | **Neon is control-plane
authority; per-tenant D1 is the V0 operational Spine; Fortress is an adjacent audit/evidence
plane (§29)** |
| "Loader Runtime is the only canonical writer" (unqualified) | Sole canonical writer for
**external ingestion and promotion**; native work and reconciled outcomes use the governed write
boundary (§28.1) |
| Fourth boundary named "Execution" | Fourth boundary is **Flows** — ingestion, execution and
reconciliation (§28.2) |
| "Spine is the governed schema and cache" | Spine is the logical backbone; Spine Cache is a non-
authoritative projection (§5) |
| L1/L2/L3/L4 as user-facing navigation; OpenWebUI as the Twin runtime bridge | Projection-only
product views; IntegrateWise agent runtime + ADK (§32, R-10) |
| Separate execution and knowledge workspaces | One workspace, one shared Agent Home (§7.1,
R-11) |
| "IntegrateWise does not host an agent runtime" | It does — one shared Agent Home hosts Twin
and backstage specialists (§7) |
| Application-provided tenant identity; caller-supplied identity headers; copied or hydrated
tokens in connectivity records | One Auth derives tenant and membership server-side; opaque
revocable connector bindings with per-request capability resolution (§40.7, R-12) |
| "Fail open with realistic data" on projection failure | Explicit `STALE` or `FAILED` states;
never seed or demo data (§32.3) |
| Local React component registry / local role switcher / demo persona as view authority | Server-
issued, tenant- and RBAC-scoped projection descriptors from the Projection Engine (§32.4) |
| Direct Postgres `PATCH` / `INSERT` rows in role workbooks | intent → capability →
governance → execution → reconciliation (§35.5) |
| A user-facing "CSM Orchestrator" or any second user-facing agent | Twin is the sole user-facing
orchestrator (§7.4) |
| Clerk / Descope / Supabase as authoritative identity or storage | One Auth (§30); frozen
storage authority (§29) |
| "IntegrateWise Workbench" / "IW-Spine-Network" as product identity | Spine Workspace is the
product; those may survive only as channel or package names after explicit naming reconciliation
(R-20) |
| Confidence thresholds as approval authority | Confidence is evidence quality and grants no
authority (§37.4) |
| "TruthLayer memory" | Governed **Memory** plane (§3, R-30) |
| A "Hub" as a parallel control authority over reads, writes, connectors, agents and rendering |
Governance, Capability and Projection services (§30, R-28) |
| Universally immutable content-addressed render storage with no edits | Versioning and
integrity, under retention governance (§8.4, R-29) |
| "14 + 7 = 100% of navigation" | Rejected completeness claim; the 7 configuration tables are
candidate schema only (R-21) |
| Agent roster "100+ hours/week, \$1,700+/week saved" | Internally inconsistent; do not publish
(R-24) |
| `DEPLOYMENT_STATUS.md` production-readiness claim | `READINESS.md`'s conservative record;
evidence discipline in §38.4 (R-23) |

---

## 27. Final runtime summary

Spine Workspace is packaged as a marketplace plugin. The plugin activates a Product
Package. The Package binds to a tenant, workspace, or host-controlled environment. One
Auth establishes trust. The host-connected ecosystem is projected into the Workbench.
The Spine hydrates context. Role, department and industry projections assemble the Work
surface. One shared Agent Home hosts Twin and its invisible specialists. Twin observes
the user's work through OODA. Capabilities execute only through governance.
Reconciliation confirms reality. Fortress records what happened. The Spine preserves
continuity.

All subdomains share the same platform, auth, connector marketplace, projection,

integration, MCP and One Auth foundation.

The user experiences one adaptive Workbench.
The backend maintains authority.
The platform keeps the system governed.

> The Workspace expresses work. The Spine remembers and coordinates it. Capabilities
> execute it. The ecosystem confirms it. Continuity brings the result back into the
> Spine. Fortress proves it happened.

That is the runtime model for the Self-Organizing Workspace.

---

### Sources for §8.6 compliance claims

- EU Artificial Intelligence Act, Article 12 — Record-keeping: https://
  artificialintelligenceact.eu/article/12/
- EU Artificial Intelligence Act, Article 19 — Automatically Generated Logs: https://
  artificialintelligenceact.eu/article/19/
- NIST AI Risk Management Framework (AI RMF), NIST AI Resource Center: https://airc.nist.gov/
  airmf-resources/airmf/
- EN ISO/IEC 42001:2026 — AI Management System, standards catalogue: https://standards.iteh.ai/
  catalog/standards/cen/adc675e8-4669-4965-b4c1-c8f724832217/en-iso-iec-42001-2026

---

# PART II — FROZEN CONTRACTS

Part II was added in v1.1. It freezes the service, command, event, projection and
role-workbench contracts supplied by the Book of Record and the Role/Workbench Mapping
Package, and it records the reconciliation decisions that resolve their conflicts with
Part I.

Part I (§1–§27) states **what the product is**. Part II (§28–§40) states **the contracts
an implementation must satisfy**. Where Part II adds detail, it does not override Part I
doctrine; where a supplied source contradicted Part I, the resolution is recorded in
§39 and the loser is listed in §26.

---

## 28. Canonical runtime chain

The runtime is an ordered chain of eighteen layers. Every request, ingestion, proposal
and execution traverses it in order. Skipping a layer is a stop-ship defect (§37).

```yaml
version: 1.0.0
canonical_runtime_chain:
  - order: 1
    layer: 'External Ecosystem'
    responsibility: 'SaaS tools, databases, files, MCP servers, AI providers, internal APIs and
human-originated inputs.'
  - order: 2
    layer: 'One Auth-to-Ecosystem'
    responsibility: 'Identity, tenant, workspace, membership, role, consent, scopes, delegation
and policy context.'
  - order: 3
    layer: 'Integration Manager'
    responsibility: 'Connector definitions, connection lifecycle, discovery, mappings, webhook
subscriptions, health and sync policy.'
  - order: 4
    layer: 'Gateway'
    responsibility: 'Ingress validation, TenantGate, request identity, trace context, rate
limiting and routing.'

  - order: 5
    layer: 'Loader Runtime'
    responsibility: 'Sole outer ingestion/write runtime. Accepts inputs, routes Flow A/B/C/D,
invokes deterministic normalization or governed Triage, and calls internal governed writers.'
  - order: 6
    layer: 'Normalizer'
    responsibility: 'Deterministic parse, validate, map, resolve, deduplicate and prepare
functions. It does not reason about organizational memory.'
  - order: 7
    layer: 'Triage Runtime'
    responsibility: 'Adaptive classification and promotion runtime for AI-originated,
conversational and knowledge candidates. It cannot confer authority.'
  - order: 8
    layer: 'Governed Spine Writers'
    responsibility: 'Internal commit modules enforcing tenancy, schema, provenance, idempotency,
policy and atomic evidence writes.'
  - order: 9
    layer: 'Core Spine'
    responsibility: 'Stable logical schema spanning Operational Truth, Knowledge & Evidence, and
Memory & Continuity.'
  - order: 10
    layer: 'Projection Engine'
    responsibility: 'Sole Workbench composer. Resolves role, department, industry, connector
availability, active context, user preference and policy.'
  - order: 11
    layer: 'Adaptive User Workbench'
    responsibility: 'Tables, entity views, pages, databases, boards, queues, calendars,
timelines, documents, editable canvas, CRUD and contextual actions.'
  - order: 12
    layer: 'Twin'
    responsibility: 'Click-triggered contextual reasoning and proposal layer. Reads evidence and
capability context; never writes truth or self-approves.'
  - order: 13
    layer: 'Capability Fabric'
    responsibility: 'Resolves provider-neutral executable contracts and available routes.'
  - order: 14
    layer: 'Governance'
    responsibility: 'Owns authority, policy, approvals, delegation, risk posture and execution
eligibility.'
  - order: 15
    layer: 'Hermes'
    responsibility: 'Coordinates approved execution, retries, waits, verification and result
capture across providers.'
  - order: 16
    layer: 'Execution Providers'
    responsibility: 'API, MCP, agent, browser, workflow and human execution routes.'
  - order: 17
    layer: 'Sync & Reconciliation'
    responsibility: 'Re-ingests provider outcomes, compares expected and actual state, resolves
conflicts and closes continuity runs.'
  - order: 18
    layer: 'Workbench Rehydration'
    responsibility: 'Projection invalidation and refresh after canonical convergence.'
```

**Source:** `contracts/canonical_runtime_chain.yaml`, IntegrateWise Spine Documentation
Pack v1.1 (supplied in `IntegrateWise_Role_Workbench_Mapping_Package.zip`).

### 28.1 Reading of layer 5 — corrected

Layer 5 says Loader Runtime is the "sole outer ingestion/write runtime", and ADR-004 in
the supplied document set states that the Loader/Pipeline is the only path by which
canonical operational entities are written. **That is correct for external ingestion and
promotion only.** Read literally as "the only writer of every canonical change" it
contradicts the three write classes in §9.2.

Frozen reading:

> The Loader Runtime is the sole canonical writer for **external-source ingestion and
> promotion**. Native Spine-authoritative work (§9.2 class 1) and reconciled outcomes of
> external execution (§9.2 class 3) are written through the governed command/write
> boundary at layer 8. Nothing bypasses layer 8.

### 28.2 The four boundaries

The chain is grouped into four boundaries. Every surface, service and route belongs to
exactly one.

| Boundary    | Owns                                                                          | Chain layers |
| ----------- | ----------------------------------------------------------------------------- | ------------ |
| **Entry**   | Identity, tenant binding, consent, ingress validation, trace context, routing |
| 2–4         |
| **Product** | Workbench, projections, views, canvas, CRUD surfaces, Twin interaction        | 10–12        |

|
| **Platform** | Connectors, capability fabric, governance, MCP, marketplace, model access,
observability | 3, 13–14 |
| **Flows** | Ingestion, normalization, triage, governed writes, execution, reconciliation,
rehydration | 5–9, 15–18 |

The Book of Record names this fourth boundary **Flows**. Earlier drafts called it
_Execution_; _Flows_ is frozen, because the boundary covers ingestion and reconciliation
as well as execution.

### 28.3 The nine named flows

`Activation` · `Hydration and Sync` · `Work` · `Cognitive Proposal` · `Approval` ·
`Execution` · `Reconciliation` · `Memory Promotion` · `Projection Refresh`.

Each is defined in `contracts/flow_contracts.yaml` (§40.5). A tenant that cannot
complete all nine end to end is not live (§38).

---

## 29. Storage authority — frozen

This section closes the single largest contradiction across the supplied material.
Multiple documents assert Neon/Fortress as the canonical Spine with D1 as a disposable
cache. **That assertion is retired.** The Book of Record, dated 6 August 2026, is the
governing statement and is quoted verbatim:

> "Neon controls the tenant. A dispatched tenant runtime Worker operates the tenant. Its
> bound D1 database holds the V0 operational Spine. The Spine contract governs both."
>
> "Neon does not serve normal Workbench operational projections."
>
> "D1 is not treated as a disposable cache in V0."

**Source:** `spine-schema-canonical.md`, implementation baseline v1.0, 6 August 2026.

Consequences, frozen:

1. Per-tenant D1 is the **operational Spine substrate**, not a cache. §5 stands.
2. Neon is **control-plane authority** — tenancy, provisioning, entitlement, routing.
   It is not the operational read path for Workbench projections.
3. Fortress is an **adjacent audit and evidence plane** (§8). It is not the system of
   record for business state and must never be described as the SSOT.
4. Spine Cache (KV/edge) is a fast projection. Cache is speed, not truth.
5. The 2026-08-20 production-readiness audit classified
   `services/pipeline/src/canonical/canonical-writer.ts` writing `spine_entities` /
   `spine_relationships` / `spine_timeline` to D1 as a defect requiring a Neon writer.

   **That diagnosis is superseded by this section.** The writer targeting per-tenant D1
   is correct. What remains open is whether the writer is complete, bound and proven —
   see G-13.

6. Any migration, ADR, service or document asserting "Neon is the canonical Spine" or
   "D1 is a cache" must be corrected or retired before it is used as an implementation
   reference.

There is still one thing to get right that this section does not decide: whether a
D1-resident copy of memory, continuity or audit rows implies logical ownership. It does
not. Physical residency never confers logical ownership; ownership is fixed by the five
invariants in §3.

---

## 30. The twenty-one core services

Twenty-one services own the platform's logical surface. The list is closed for V0:
adding a twenty-second service requires an explicit amendment to this document.

| Service         | Owns                                                                           |
| --------------- | ------------------------------------------------------------------------------ |
| Identity        | Principals, sessions, membership, delegation                                   |
| Tenant          | Tenancy, workspaces, provisioning, entitlement                                 |
| Marketplace     | Plugin/package catalogue, install, publish gates                               |
| Integration     | Connector definitions, connections, discovery, mappings, webhooks, sync policy |
| Discovery       | Provider schema/event/tool/resource discovery and capability metadata          |
| BusinessContext | Department, industry, role and tenant context resolution inputs                |
| Projection      | Workbench composition, view registry, projection manifests, freshness          |
| Spine           | Canonical entity, relationship, timeline and state schema                      |
| Work            | Work items, queues, assignment, lifecycle                                      |
| Knowledge       | Documents, extraction outputs, linked knowledge records                        |
| Memory          | Personal, organizational and agent working memory; promotion gates             |
| Capability      | Provider-neutral capability contracts, manifests, routes                       |
| Governance      | Policy, authority, approval, delegation, risk posture, execution eligibility   |
| Execution       | Command dispatch, provider invocation, retry, wait, result capture             |
| Reconciliation  | Expected-vs-actual comparison, conflict resolution, compensation               |
| Continuity      | Runs, resumption, cross-session and cross-surface continuity                   |
| Evidence        | Evidence objects, provenance chains, snapshot hashes                           |
| Search          | Lexical and semantic retrieval indexes                                         |
| Notification    | Rules, routing, delivery, read state                                           |
| Audit           | Audit event ingestion, retention, tamper-evidence                              |
| Observability   | Traces, metrics, logs, health, SLOs                                            |

**Frozen isolation rule, verbatim from the Book of Record:**

> "No service reads another service's database tables directly."

Cross-service reads go through the owning service's contract. A join across two
services' tables is a stop-ship defect (§37).

### 30.1 Service boundary mapping

| Boundary      | Services                                                                      |
| ------------- | ----------------------------------------------------------------------------- |
| Entry         | Identity, Tenant                                                              |
| Product       | Projection, Work, Knowledge, Search, Notification                             |
| Platform      | Marketplace, Integration, Discovery, BusinessContext, Capability, Governance, |
| Observability |
| Flows         | Spine, Memory, Execution, Reconciliation, Continuity, Evidence, Audit         |

---

## 31. Command and event contracts

### 31.1 PlatformCommand

Every intent — human, agent, connector, MCP client or workflow — enters as a
`PlatformCommand`. There is no other write entry point.

```ts
interface PlatformCommand<TPayload> {
  commandId: string;
  commandType: string;
  tenantId: string;
  workspaceId?: string;
  actor: {
    actorId: string;
    actorType: "user" | "agent" | "system" | "mcp_client";
  };
  target?: { entityType: string; entityId: string };
  payload: TPayload;
  origin: {
    channel: "workbench" | "connector" | "mcp" | "workflow" | "agent";
    sourceId?: string;
    modelId?: string;
  };
  confidence?: number;
  requestedAt: string;
  idempotencyKey: string;
}
```

`actorType` and `origin.channel` are recorded separately and deliberately. An approved
agent proposal remains agent-originated. **Approval changes authority, not origin.**

`confidence` is evidence quality. It does not grant authority, and no confidence value
may substitute for an approval decision.

### 31.2 Idempotency ledger

```sql
processed_commands(
  command_id, command_type, actor_id, idempotency_key,
  payload_hash, status, result_ref, created_at, completed_at
)
```

A replayed `idempotencyKey` with a matching `payload_hash` returns the recorded
`result_ref` and performs no new effect. A replayed key with a _different_
`payload_hash` is rejected as a conflict, never executed as a new command.

### 31.3 PlatformEvent

```ts
interface PlatformEvent<TPayload> {
  eventId: string;
  eventType: string;
  eventVersion: number;
  tenantId: string;
  workspaceId?: string;
  aggregate?: { type: string; id: string };
  causationId?: string;
  correlationId: string; // required
  commandId?: string;
  actor?: { actorId: string; actorType: string };
  payload: TPayload;
  occurredAt: string;
  producer: string;
}
```

`correlationId` is required on every event. An event without it cannot be traced to the
intent that caused it, which makes reconciliation and audit unverifiable.

**Event families (closed for V0):**

```
tenant.*        connection.*    hydration.*     entity.*
relationship.*  work.*          signal.*        proposal.*
approval.*      capability.*    reconciliation.*
memory.*        continuity.*    evidence.*
projection.*    notification.*  audit.*
```

### 31.4 Transactional outbox

```sql
event_outbox(
  event_id, event_type, aggregate_type, aggregate_id, workspace_id,
  payload_json, payload_hash, status, attempt_count, created_at, published_at
)
```

Events are written to the outbox in the same transaction as the state change, then
published asynchronously. This is how §8.5 is satisfied: business writes are never
transactionally coupled to audit or downstream delivery, yet no event is lost.

### 31.5 Reconciliation states

```
pending → observing → partially_verified → verified
                    ↘ failed
                    ↘ compensation_required → compensated
                                            ↘ compensation_failed
```

Frozen: **provider acceptance is not completion.** A command reaches completion only at
`verified` or `compensated`. `compensation_failed` requires human attention and must
surface in the Workbench, not only in logs.

---

## 32. Projection contract

### 32.1 Request inputs

```
user_id, tenant_id, workspace_id, role, department, industry,
surface, view_id, active_entity_refs, time_window
```

All of these are **resolved server-side** from the authenticated principal and tenant
policy. The browser may request an authorized view; it may not assert role, department,
tenant or a broader scope. A caller-supplied identity header is a retired anti-pattern.

### 32.2 Response envelope

```
tenant, workspace, role, continuity, pulse, records, signals,
approvals, capabilities, twin_context, evidence_refs, memory_refs, freshness
```

Every response additionally carries contract version, trace/request id, permission
scope, generation time and provenance.

### 32.3 Freshness states

| State                                                                         | Meaning                                                          | Required behaviour                    |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------- |
| `CURRENT`                                                                     | Data is fresh within the view's policy                           | Normal render, all authorized actions |
| enabled                                                                       |
| `STALE`                                                                       | Permitted cache served; carries `stale_since` and `stale_reason` | Render with                           |
| visible staleness metadata; disable actions whose safety depends on freshness |
| `FAILED`                                                                      | No permitted cache and no live data                              | Render an explicit failure state      |

**Absolute rule.** A `FAILED` projection renders a failure. It never renders seed, demo,
sample or fixture data. Never replace failed backend data with fake successful data.

The earlier "fail open with realistic data" rule from the Projection Constitution is
retired.

### 32.4 Projection compiler resolution order

```
global base
  → department/domain overlay
  → industry overlay
  → role overlay
  → connector availability
  → tenant override
  → user preference
  → active context
  → governance filter
  → compiled Workbench
```

The order is exact. The governance filter is **last** — nothing downstream of it can
re-add a capability, record or signal the policy removed.

The Projection Engine is the **sole Workbench composer**. No frontend component, local
role switcher, hardcoded route table or demo persona may compose or widen a view.

### 32.5 Registries

```sql
projection_manifests(...)   -- what a projection contains and depends on
view_registry(...)          -- layout: grid | kanban | calendar | timeline | chart | detail
```

The projection registry is the single source for routes, sidebar entries and subdomain
identities. Route config and sidebar config are **generated** from it. Maintaining them
by hand is what created G-07.

---

## 33. Universal record envelope

Every canonical record carries this envelope. Domain fields are additive to it, never a
replacement for it.

```yaml
id: uuid
record_type: canonical type key
tenant_id: uuid
workspace_id: uuid | null
lifecycle_state: draft | active | archived | soft_deleted
version: integer
schema_version: semver
owner_ref: user/team/entity | null

origin_type: human | connector | system | twin_proposal | agent | workflow
source_system: provider-neutral key
source_record_id: string | null
source_connection_id: uuid | null
observed_at: timestamp | null
effective_at: timestamp | null
created_at: timestamp
updated_at: timestamp
created_by: actor_ref
updated_by: actor_ref
sync_state: local_only | pending | in_sync | conflict | error
classification: public | internal | confidential | restricted
metadata: object
```

**Source:** `docs/04_RECORD_ENVELOPE_PROVENANCE_AND_EVIDENCE.md`, Spine Documentation
Pack v1.1.

Note `lifecycle_state: soft_deleted` and `version`. This is the concrete form of §8.4:
append-oriented, tamper-evident and retention-governed — **not** "immutable forever, no
DELETE ever". Deletion obligations under data-protection law are satisfiable; audit
integrity is preserved by versioning and tamper-evidence, not by refusing to delete.

`sync_state: conflict` is a first-class state. A record in conflict must be visible as
such in the Workbench and must not be silently overwritten by either side.

---

## 34. Stable identity across projections

Verbatim, and frozen:

> "An account, document, task, decision, commitment, person, project, contract or
> execution has one canonical identity. Role projections may rename fields, change
> ordering, hide sensitive data, add derived metrics or expose different actions, but
> cannot duplicate truth by department."

**Source:** `docs/22_ROLE_DEPARTMENT_AND_PERSONAL_PROJECTIONS.md`, Pack v1.1.

And on the workbooks that define the role projections:

> "The uploaded role workbooks define sections, click mappings, CRUD surfaces,
> documents, backend chains and acceptance tests. They are projection references; their
> generic tuple fields do not supersede the canonical entity/domain specifications in
> this pack."

**Source:** `docs/15_ADAPTIVE_USER_WORKBENCH_RUNTIME.md`, Pack v1.1.

A workbook is a projection reference. It is not a schema and it is not permission to
create a department-local table.

---

## 35. Role workbenches

### 35.1 One template, many projections

Verbatim:

> "Every department workbench is the SAME structural template. What changes is the data,
> the entity types, the capabilities, and the signals."

**Source:** `refrences/file12s/DEPARTMENTAL_WORKBENCH_UI.md`.

This is the positive form of the prohibition in Part I: do not build one generic
dashboard and rename it for every domain, and equally, do not fork the shell per
department. One structural template, composed differently per projection.

### 35.2 The twelve workbook roles

| Workbook role       | Department          | Dominant operational object |
| ------------------- | ------------------- | --------------------------- |
| Founder             | Executive           | Company                     |
| Customer Success    | Customer Success    | Account                     |
| Sales               | Sales               | Opportunity                 |
| Support             | Support             | Ticket                      |
| Project Management  | Project Management  | Project                     |
| Marketing           | Marketing           | Campaign                    |
| Business Operations | Business Operations | Process                     |
| Technology          | Technology          | Service                     |
| Human Resources     | Human Resources     | Employee                    |
| Finance             | Finance             | Invoice                     |
| Legal               | Legal               | Contract                    |
| Personal            | Personal            | Personal Task               |

**Source:** `IntegrateWise_Definitive_Role_Workbench_Mapping_Master.xlsx` and the twelve
`IW_Workbench_Role_*.xlsx` workbooks.

### 35.3 Coverage against the twenty-one projection subdomains — OPEN

The twelve workbooks do not cover the twenty-one projection identities in §13.2. This
**partially** closes G-07; it does not close it. Per §13.4, aliases must be explicit and
duplicate projection identities must never be created silently.

The following must be declared in the projection registry before any per-role config is
frozen:

| Decision required                                                    | Identities affected                                                    |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Alias to an existing workbook role                                   | `ops`, `operations` → Business Operations? `service` →                 |
| Support? `humanresources` → Human Resources?                         |
| Merge or split                                                       | `revops` vs Sales; `account-success` vs `technical-account-success` vs |
| Customer Success; `product` vs `engineering` vs `productengineering` |
| New workbook required                                                | `business-intelligence`, `campaigns` vs Marketing, `content` vs        |
| Marketing, `knowledge-management`                                    |
| Deliberately unsupported in V0                                       | to be declared explicitly, not left absent                             |

An identity that is neither aliased, defined nor explicitly unsupported is a registry
defect. Absence is not a decision.

### 35.4 Per-row definition of done

Verbatim, for each row of each role workbook:

> source and canonical fields exist; tenant-gated read projection is real; edit/action
> capability exists; policy/authority is enforced; configured provider/native effect is
> observed; reconciliation closes; acceptance evidence is attached.

### 35.5 Explicit non-completion states

Verbatim. Any one of these means the row is **not** done:

> mock data only; direct UI-to-database reads; Twin output without evidence; capability
> button with no route; provider call without reconciliation; generic tuple list without
> complete domain fields; copied Coda/Notion page not linked to canonical records; unit
> tests without full vertical proof.

**Source (35.4–35.5):** `docs/26_IMPLEMENTATION_SEQUENCE_AND_ACCEPTANCE.md`, Pack v1.1.

The role workbooks contain rows that specify direct Postgres `PATCH`/`INSERT` calls.
Those rows are **not** frozen in that form. Every mutating row compiles to
intent → capability → governance → execution → reconciliation (§9.3). A workbook row is
a statement of required outcome, not a permitted transport.

---

## 36. The four flows

Four flows carry material into the Spine. They are not four products and not four
pipelines with independent authority — they are four entry classes that converge on the
same governed writers at chain layer 8.

### 36.1 Flow A — Structured data

Connector-sourced records with a known schema. Deterministic path: discover → map →
validate → resolve identity → deduplicate → write. No model reasoning is involved in
promotion. Conflicts set `sync_state: conflict`; they do not pick a winner silently.

### 36.2 Flow B — Unstructured data

Files, documents and attachments land in R2 and traverse eight stages:

```
1 Ingest    2 Parse    3 Classify   4 Extract
5 Enrich    6 Route    7 Govern     8 Promote
```

Stages 1–5 produce candidates. Stage 7 is where authority is applied and stage 8 is where
a candidate becomes a canonical record. **Triage may classify, redact, deduplicate, link,
quarantine and stage. It cannot decide that material becomes organizational truth.**

### 36.3 Flow C — AI-related

Model and agent output: proposals, summaries, extractions, drafts, decisions.

**Flow C is not an ingestion flow.** Its output is evidence and proposal, never direct
canonical truth. To become canonical, Flow C output must pass through the governed
command path (§9.3) or the memory promotion gate (§36.5) like any other intent. AI
material permanently retains origin, model/agent identity, confidence, evidence,
approval history and timestamps.

### 36.4 Flow D — Platform

Tenancy, provisioning, entitlement, connector lifecycle, capability registration, policy,
catalogue publication. Flow D writes control-plane records in Neon and platform registry
state; it does not write tenant business entities.

### 36.5 Memory promotion gate

| Memory scope           | Durability             | Promotion requirement                             |
| ---------------------- | ---------------------- | ------------------------------------------------- |
| Agent working memory   | Ephemeral, run-scoped  | Not durable. Lives in Agent Home.                 |
| Conversational context | Evidence               | Referenced, not promoted                          |
| Personal memory        | Durable, user-bounded  | User scope only; never widens to the organization |
| implicitly             |
| Organizational memory  | Durable, tenant-scoped | Explicit triage + classification + promotion      |
| gate                   |

Verbatim from the Book of Record: **"Memory is context, not operational truth."**

Provenance is preserved across promotion, and promotion state is explicit. Conversational
or agent context never becomes organizational memory as a side effect of being mentioned.

---

## 37. STOP-SHIP rules

Verbatim from the Book of Record §21. Do not release if any of the following is true:

1. The Product reads D1, Neon, or provider SDKs directly.
2. Tenant authority is accepted from the frontend.
3. A tenant runtime can access another tenant's D1.
4. A connector must be reconnected for each surface.
5. Twin can approve its own proposal.
6. AI output enters operational truth without governance.
7. Execution bypasses the governed command path.
8. Provider acceptance is displayed as completion.
9. Reconciliation history is overwritten.
10. Evidence can fail while the mutation succeeds.
11. Audit events can be silently dropped.
12. Cached projections appear current without freshness metadata.
13. MCP exposes internal engine operations.
14. Search can retrieve another tenant's context.
15. Mock data replaces a failed live projection without disclosure.
16. Customer Zero state is accessible from external tenant runtime.
17. Idempotent retries can create duplicate external actions.
18. Compensation is presented as successful completion.

**Source:** `spine-schema-canonical.md` §21.

### 37.1 Additions frozen in v1.1

19. A service reads another service's database tables directly (§30).
20. A projection is composed anywhere other than the Projection Engine (§32.4).
21. A projection identity exists in routing but is absent from the projection registry
    (§32.5, §35.3).
22. A capability's authority is checked only at composition time and not re-checked
    immediately before execution (§37.3).
23. A published MCP artifact names, routes to, or exposes the MCP Pool (§37.4).
24. CI does not actually execute the tests it reports as passing (§39, G-12).

### 37.2 Rule 10 — evidence failure policy

Rules 10 and §8.5 must be read together, because on their face they pull in opposite
directions: rule 10 says evidence cannot fail while the mutation succeeds, and §8.5 says
business writes must not be transactionally coupled to audit writes.

Frozen resolution:

- **Evidence reference creation is a precondition** of a material mutation. If the
  evidence record cannot be created, the command fails. This satisfies rule 10.
- **Fortress/audit delivery is decoupled and recoverable** through the transactional
  outbox (§31.4). Delivery latency or a Fortress outage does not fail the business write,
  and no event is lost. This satisfies §8.5.

The distinction is between _creating the evidence record_ (synchronous, blocking) and
_delivering the audit envelope_ (asynchronous, guaranteed).

### 37.3 Two-gate execution

Authority is evaluated twice:

1. **Composition gate** — may this capability be offered in this tenant, role and
   context at all? Determines what appears in the Workbench.
2. **Execution gate** — is this principal still authorized for this exact capability
   version, target and parameter digest, right now?

Both are required. A single check at composition time creates a time-of-check /

time-of-use bypass: a capability rendered while a user held a role can be invoked after
the role was revoked.

### 37.4 Approval authority — reconciled

The supplied documents disagree: one governance document requires explicit human approval
for every action and marks confidence-based auto-approval superseded; the normative
execution-capability contract permits a policy-preauthorized `allowed` mode.

Frozen resolution:

- **No model, agent or Twin may ever self-approve.** Absolute.
- **Confidence never grants authority.** Absolute. Confidence is evidence quality.
- Consequential and non-preauthorized actions require **scoped human approval**, bound
  to tenant, principal, capability version, target, parameter digest, expiry and trace.
- A **policy** may preauthorize a bounded low-risk capability, and only when the
  capability, target class, parameter constraints, identity, evidence and reconciliation
  requirements, expiry and audit rules are all satisfied. Preauthorization is a
  _policy_ decision made by a human in advance, not a runtime model judgement.

Canonical vocabulary is `allowed | approval_required | blocked`. Product and marketing
surfaces must use it. "Allow / Approve / Deny" is not the canonical vocabulary.

### 37.5 Marketplace separation

Three things are frequently conflated and are now frozen as distinct:

| Thing                        | Nature                          | Exposure                                 |
| ---------------------------- | ------------------------------- | ---------------------------------------- |
| **Public MCP Connector**     | External semantic boundary      | Public. Business-intent tools only.      |
| **MCP Pool**                 | Internal operator control plane | Never public. Never named in a published |
| artifact.                    |
| **Plugin / MCP Marketplace** | Distribution channel            | Public catalogue. Owns no runtime truth. |

|

A registry entry in the MCP Pool is **not** an access grant.

Public MCP tools express business intent — `prepare_account_brief`,
`retrieve_verified_customer_context`, `create_governed_followup`, `resolve_customer_risk`,
`execute_reconciled_update`. Loaders, normalizers, governance and execution internals,
private memory operations and raw CRUD are never public MCP tools. The tool count is
release-versioned: "19 tools" is a v1 certification count, not a permanent invariant.

Customer Zero exercises the **same public semantic interface** as external users. A
private internal route for our own tenant would make the public interface unproven.

A host plugin widget receives no credentials, no cookies and no DOM access to the host.
It may only invoke declared host-bridge or server tools.

---

## 38. Go-live sequence and acceptance

### 38.1 Seven phases

Verbatim from the Book of Record §20.

**Phase 1 — Contract Freeze.** "Freeze Neon schemas. Freeze D1 operational schemas.
Freeze command envelope. Freeze event envelope. Freeze Projection DTOs. Freeze service
ownership. Freeze reconciliation transitions. Freeze MCP v1 semantic tool set. Freeze
tenant runtime routing."

**Phase 2 — Runtime Provisioning.** "Create Neon tenant registry migrations. Implement
tenant provisioning Workflow. Create per-tenant D1 database. Apply baseline D1
migrations. Deploy tenant runtime Worker. Attach static SPINE_DB binding. Register

runtime in Neon. Warm KV routing lookup. Validate tenant dispatch."

**Phase 3 — Core Vertical Loop.** "Connector event → normalization → D1 Spine →
projection → Twin proposal → human approval → capability invocation → provider acceptance
→ reconciliation → verified D1 update → evidence → audit → memory proposal →
Workbench
refresh." — **"No secondary surface should be considered complete before this loop
works."**

**Phase 4 — Product Wiring.** "Replace frontend mock data with Projection API calls. Wire
tenant and workspace resolution. Wire Workbench tasks and approvals. Wire Twin context.
Wire capability invocation. Show reconciliation state. Show evidence and provenance. Add
live projection refresh. Add stale-state indicators. Prevent optimistic success before
verification."

**Phase 5 — Marketplace and Onboarding.** "Publish initial connector catalog. Implement
Connector Marketplace states. Implement tenant connection activation. Implement
host-projected connector discovery. Implement onboarding bootstrap. Implement first-use
hydration. Implement initial Twin brief. Publish plugin entry packages. Publish MCP v1
semantic tools."

**Phase 6 — Security and Reliability.** "Enforce server-derived tenant authority. Add
persisted idempotency. Add transactional outbox. Add immutable audit chain. Add evidence
signatures. Add retry and dead-letter handling. Add tenant-scoped search. Add D1
fleet-capacity monitoring. Add migration rollback procedures. Validate Customer Zero
isolation."

**Phase 7 — Release Verification.** "Tenant provisioning succeeds. Tenant dispatch
resolves correctly. Per-tenant D1 is isolated. Workbench loads through Projection API.
Connector activation works once per tenant. Hydration produces usable state. Twin
receives Spine context. Proposal and approval work. Execution passes through Governance.
Provider acceptance does not mark completion. Reconciliation verifies final state.
Evidence and audit are present. Memory promotion path works. Projection refresh reaches
the UI. MCP tools remain semantic and scoped. Customer Zero cannot leak into another
tenant."

Phase 6's "immutable audit chain" is read per §8.4 as append-oriented, tamper-evident and
retention-governed. Hash chaining and signature verification are retained; "immutable
forever" is not.

### 38.2 Acceptance criteria

Verbatim from the Book of Record §22. The baseline is operationally complete when:

- One Auth can create a tenant and provision its runtime.
- The Gateway dispatches requests to the correct tenant Worker.
- Every tenant Worker has its own bound D1 database.
- The Workbench opens before full historical hydration.
- Connector Marketplace supports native, wrapped, and host-projected connectors.
- A connector connected once is reusable across authorized surfaces.
- Workbench reads use ProjectionService only.
- Every mutation uses the governed command envelope.
- Every event includes correlation and causation metadata.
- Every durable mutation writes an outbox record atomically.
- AI proposals preserve origin, confidence, and evidence.
- Human approval is cryptographically attributable.
- Execution and reconciliation remain separate stages.
- The UI marks work complete only after verification.
- Memory improves continuity without replacing operational truth.
- MCP clients receive only semantic, tenant-scoped capabilities.
- Search is tenant-scoped.
- Audit and evidence are verifiable and retention-governed.
- Customer Zero and external tenants remain isolated.

### 38.3 The operating loop

```
External tool event
  → Integration and discovery
  → Normalization
  → Spine entity and relationship update
  → Projection invalidation
  → Twin context refresh
  → Signal or proposal
  → Human decision
  → Capability execution
  → Provider acceptance
  → Reconciliation
  → Verified Spine update
  → Evidence and audit
  → Memory promotion proposal
  → Live Workbench refresh
```

Compressed: **Tools → Spine → Workbench → Human/AI → Tools → Reconciliation →
Spine.**

### 38.4 Evidence discipline

No document proves deployment. Code, manifests, route tables, release plans, migration
files and green build badges are not evidence of a running system.

A readiness claim requires: a commit SHA, a deployed environment identifier, an
observed request trace, and the reconciliation outcome. Anything else is a plan.

---

## 39. Conflict resolution register

Every conflict found across the supplied material, and its frozen resolution. This
register is the authority for disputes; the losing formulation is listed in §26.

| ID                                                                | Conflict                                                                            | Resolution |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------- |
| **R-01**                                                          | Readiness audit says `CanonicalSpineWriter` writing to D1 is a defect and demands a |
| Neon writer. Book of Record and §5 make D1 the operational Spine. | \*\*Reject the Neon-writer                                                          |

remediation.** D1 is correct (§29). Keep the audit's CI-boundary recommendation, but have it
enforce the frozen authority matrix rather than a hard-coded Neon target. |
| **R-02** | Book of Record lists memory and continuity inside its D1 inventory, which reads as
ownership. | Physical residency is not logical ownership. Memory and Continuity are distinct
governed planes (§3); Agent Home owns runs, plans and working state. Do not freeze "D1 owns
memory/continuity". |
| **R-03** | Book of Record places audit in D1 and calls audit records "immutable". | Fortress is
the audit/evidence plane (§8), append-oriented, tamper-evident, retention-governed (§8.4).
Retain the outbox and hash-chain mechanics; retire the "immutable" framing. |
| **R-04** | "Evidence write failure stops the material command" vs "do not couple business
writes to audit writes". | Split the two operations — see §37.2. Evidence record creation
blocks; audit delivery is decoupled and recoverable. |
| **R-05** | Fourth boundary named "Flows" in the Book of Record, "Execution" in earlier drafts.
| **Flows** is frozen (§28.2). The boundary spans ingestion, execution and reconciliation, so
"Execution" understated it. |
| **R-06** | Book of Record calls the Spine "the governed schema and cache". | Retire the
compound phrasing. Spine is the logical operational backbone; Spine Cache is a fast projection
with no authority (§5). |
| **R-07** | Book of Record omits the shared Agent Home doctrine and Twin's authority boundary. |
Omission is not permission. §7 governs: one shared Agent Home, one user-facing Twin, backstage
specialists that may run without Twin in path. |
| **R-08\*\* | ADR-004 / chain layer 5: "Loader Runtime is the only canonical writer." | Correct
for external ingestion and promotion only. Native work and reconciled execution outcomes write
through the governed boundary at layer 8 (§28.1). |

| **R-09** | Multiple documents assert Neon/Fortress as canonical Spine, D1 as cache. | Retired
(§29). Historical implementation proposals, not product authority. |
| **R-10** | `LAYER_OWNERSHIP_AND_TWIN_RUNTIME.md` locks OpenWebUI as the L3/Twin runtime and
presents L1–L4 as user-facing navigation. | Retired entirely. IntegrateWise agent runtime +
ADK. L1–L4 are not user-facing navigation. |
| **R-11** | `PER_USER_VIEW.md` defines separate execution and knowledge workspaces;
`ARCHITECTURE_V2.md` says IntegrateWise hosts no agent runtime. | Retired. One workspace, one
shared Agent Home, projection-only product views. |
| **R-12** | `TWO_LAYER_CONNECTION_MODEL.md` and `API_REFERENCE.md` allow application-provided
tenant identity, caller-supplied identity headers, and copied/hydrated tokens in connectivity
records. | Retired as an implementation reference. One Auth derives tenant and membership server-
side; connector bindings are opaque, revocable, and capability-resolved per request. |
| **R-13** | Role workbook rows specify direct Postgres `PATCH`/`INSERT`. | Not frozen in that
form. Every mutating row compiles to intent → capability → governance → execution →
reconciliation (§35.5). |
| **R-14** | `03_ROLE_BASED_WORKSPACE_AND_VIEW_RESOLUTION.md` uses a local React component
registry, demo persona assignments and a local role switcher. | The rejection of a generic hard-
coded lens is correct; the local registry is not authoritative. Server-issued, tenant/RBAC-scoped
projection descriptors only (§32). |
| **R-15** | Projection Constitution's original "fail open with realistic data" rule. | Retired.
Explicit `STALE` or `FAILED` states (§32.3). Its corrected fallback section is retained. |
| **R-16** | Governance document requires human approval for everything; execution contract
permits policy-preauthorized `allowed`. | Reconciled in §37.4. No self-approval, no confidence-
as-authority, scoped approval for consequential actions, bounded policy preauthorization
permitted. |
| **R-17** | Marketplace contract's "all human approval, no threshold bypass" read as absolute. |
Too absolute as written; §37.4 governs. |
| **R-18** | 12 workbook roles vs 21 projection subdomains. | Partial closure of G-07 only.
Explicit alias, merge/split, new-workbook or unsupported decisions required per §35.3. |
| **R-19** | Historical roster containing a user-facing "CSM Orchestrator" agent. | Retired. Twin
is the sole user-facing orchestrator (§7.4). |
| **R-20** | Documents naming Clerk / Descope / Supabase as authoritative identity or storage;
"IntegrateWise Workbench" / "IW-Spine-Network" as product identity; Cloudflare as the exclusive
runtime. | Dated vocabulary. One Auth governs identity; Spine Workspace is the product; runtime
is Cloudflare plus Vercel (§19). Distribution branding may persist as a channel or package name
only after explicit naming reconciliation, and never renames the product. |
| **R-21** | "14 + 7 = 100% of navigation" claim in the platform configuration table set. | The
seven configuration tables (`connectors`, `connector_installations`, `mcp_pool`, `ai_models`,
`permissions`, `api_keys`, `notifications`) are a useful candidate schema. The completeness claim
is rejected. `notifications` is described as one table but specified as two logical stores
(rules, log); normalize before adoption. |
| **R-22** | Ecosystem companion's remediation ledger claims a Neon primary writer was
implemented while its own status table calls the canonical writer a skipped placeholder. |
Unresolved internal contradiction. Not a shipped-writer claim. Also moot under §29. |
| **R-23** | `DEPLOYMENT_STATUS.md` claims production readiness; `READINESS.md` states
operational readiness is not claimed. | `READINESS.md` is the conservative and correct record.
`DEPLOYMENT_STATUS.md` is not deployment evidence. |
| **R-24** | Agent roster claims "100+ hours/week" and "$1,700+/week" saved; the rows sum to 101
hours and $1,800. | Internally inconsistent. Do not publish either figure. The roster is a
candidate function catalogue, not a benefits claim and not a set of UI destinations or permission
grants. |
| **R-25** | Repository inventory contains duplicate and split-ownership entries
(`integrationwise-os` vs `integratewise-os`, personal vs org duplicates of `integratewise-
webhooks`). | Repository-identity risk. Verify against the current canonical repository before
any cleanup. Related to G-01 and G-02. |
| **R-26** | Account Intelligence Schema's 233 fields are all typed `Text`, and its Account
Master table carries MuleSoft-specific columns. | Supporting domain reference only, not platform-
wide canon. Type and normalize before implementation; strip vendor-specific columns or move them
to `metadata`. |
| **R-27** | Historical document inventory (251K across eight documents) read as proof of SOC 2
posture and completed documentation. | It is a planning inventory. It establishes no compliance
posture and no document existence without evidence (§38.4, §8.6). |
| **R-28** | "Hub" proposed as a control authority over read/write, connectors, agents and
rendering. | The control intent is right; a parallel "Hub" authority is not. Governance,
Capability and Projection already own it (§30). |

| **R-29** | Proposal for universally immutable SHA-256 content-addressed render storage with no
edits. | Versioning and integrity are adopted. Universal immutable render storage is not;
retention governance applies (§8.4). |
| **R-30** | Packaging document's "TruthLayer memory" wording. | Rename to governed **Memory**
(§3). No second truth authority. Commercial gating applies to Twin/capability depth, connector
volume and sync frequency, memory capacity and enterprise controls — never to baseline truth,
provenance, auditability, export, security or departmental data visibility. |

---

## 40. Contract appendix

The following contracts are frozen as supplied. They contain no credential values, and
must never be edited to contain them (§21).

### 40.1 `projection_response.schema.json`

Governs §32. Response fields: `tenant`, `workspace`, `role`, `continuity`, `pulse`,
`records`, `signals`, `approvals`, `capabilities`, `twin_context`, `evidence_refs`,
`memory_refs`, `freshness`. `freshness.status` ∈ `CURRENT | STALE | FAILED`; `STALE`
requires `stale_since` and `stale_reason`.

### 40.2 `canonical_event_envelope.schema.json`

Governs §31.3. `correlationId` required; `eventVersion` required; event type must match a
declared family.

### 40.3 `adaptive_spine_expansion_algorithm.yaml` — eighteen stages

The algorithm that runs whenever a connector, role, department, industry or entitlement
changes. It expands **semantic availability, source coverage, intelligence and
projection**. It does **not** fork the Core Spine and does not perform ad-hoc physical
schema mutation.

| Stage | Action                                                |
| ----: | ----------------------------------------------------- |
|     0 | Detect and scope the change                           |
|     1 | Bind identity, tenant, workspace and authority        |
|     2 | Classify connector category                           |
|     3 | Discover provider schema, events, tools and resources |
|     4 | Resolve semantic and domain extension bundles         |
|     5 | Register canonical mappings and source bindings       |
|     6 | Validate and activate Flow D bindings                 |
|     7 | Activate Flow A, B and C routes                       |
|     8 | Hydrate through Loader Runtime                        |
|     9 | Calculate the availability graph                      |
|    10 | Activate signals, metrics and composite scores        |
|    11 | Register and resolve capabilities                     |
|    12 | Invalidate hot state and projection dependencies      |
|    13 | Refresh retrieval and semantic indexes                |
|    14 | Compile the projection                                |
|    15 | Rehydrate active context and Twin context             |
|    16 | Rehydrate the Workbench incrementally                 |
|    17 | Contract, degrade and reconcile continuously          |

Stage 17 is why a lost or degraded connector does not break the Workbench: the projection
**contracts** — entities, signals, metrics and capabilities that are no longer available
are withdrawn with a visible reason, rather than rendering empty or stale-as-current.

Eligibility is gated separately for entities, fields, capabilities, signals and metrics.
A field that arrives from a provider is not automatically eligible for a projection.

**Multi-connector collision:** when two connectors supply the same logical entity, source
authority is resolved by declared source priority. Two connectors never create two
canonical identities for one real-world object.

### 40.4 `governance_policy.example.yaml`

Effect authorization is bound to tenant, capability, entity, payload hash and route, with
expiry and maximum uses. Confidence is evidence quality and does not grant authority.

### 40.5 `capability_manifest.example.yaml` and `flow_contracts.yaml`

`ToolCapability` declares: capability version, side-effect class, input and output
schemas, connector requirements, evidence policy, idempotency support.

An execution result persists: tenant, principal, capability and version, connector
binding, target, parameter digest, governance and approval evidence, executor,
timestamps, retry and telemetry data, audit reference, reconciliation outcome.

`flow_contracts.yaml` defines the nine flows in §28.3.

**Retry law.** An ambiguous mutation — where it is unknown whether the provider applied
it — must be **queried and reconciled before retry**, never blindly replayed. Work that
exhausts its retry budget is dead-lettered and escalated to human attention, not
silently dropped and not replayed indefinitely.

### 40.6 `customer_zero_manifest.yaml`

Customer Zero is a real tenant with real isolation: its own D1, runtime Worker,
connections, memory, policies, workflows, search indexes, audit stream and MCP grants. It
consumes the same public interfaces as any customer.

### 40.7 `ConnectionBinding`

A Gateway-owned connection binding must be tenant-bound, consented, scoped, revocable,
reusable by authorized consumers, and **fail closed**.

It retains: host and provider identifiers, tenant and principal binding, effective
capability grants, policy and schema-version binding, lifecycle state, health and
freshness, provenance and audit references.

It must **never** contain: host or provider credentials, session cookies, unrestricted
grants, or a duplicate OAuth authority.

Execution through a host-owned connection uses host mediation or a short-lived,
audience-bound lease carrying tenant, principal, capability, expiry, policy and
trace/idempotency context.

**Discovery is metadata and capability discovery.** It is not consent and it is not
credential transfer.

**Sources for Part II**

- `spine-schema-canonical.md` — implementation baseline v1.0, 6 August 2026 (Book of Record)
- `IntegrateWise_Role_Workbench_Mapping_Package.zip` → `refrences/
IntegrateWise_Spine_Documentation_Pack_v1_1/` (`docs/`, `contracts/`), twelve
  `IW_Workbench_Role_*.xlsx`, `IntegrateWise_Definitive_Role_Workbench_Mapping_Master.xlsx`,
  `IntegrateWise_Tenant_Linked_Views_v2.0/`
- `IntegrateWise-Spine-Workspace_-Comprehensive-Monorepo-Architecture-Governance-Alignment-and-
Production-Readiness-Report.pdf` — 2026-08-20 audit
- `IntegrateWise_Master_Index.md` — flows A–D, registries, doctrines, per-role templates,
  lifecycle matrix
- `New-Folder-With-Items.zip` — 905 documents, seven ADRs, historical contracts (triaged; most
  retired)
