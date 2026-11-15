# SpineWorkspace Universal Enterprise Capability Contract

## 1. Purpose and authority

This document establishes the **enterprise operating-system acceptance contract** for
SpineWorkspace. It extends the
[Canonical All-Domain Workbench Refinement Specification](spineworkspace-live-workbench-refinement-spec.md)
from screen and route coverage into complete, governed departmental operation.

Source authority for the repository mappings in this contract:

- Source repository: `SpineInnovTech/spineworkspace-live`
- Audited branch: `dev`
- Audited commit: `ce1e95553a7cb87ddec971c5a71a0a00850fcf71`
- Source repository disposition: read-only
- Curated source audit:
  [SpineWorkspace-Live Component Inventory and Wiring Matrix](spineworkspace-live-component-wiring-matrix.md)
- Machine-readable evidence: [`inventory/`](inventory/)

The repository audit proves source candidates and selected route/test evidence. It does not prove a
deployed service, production persistence, or end-to-end completion. Paths marked as candidates in
this document must be confirmed with the owning team before they become implementation authority.

### 1.1 Acceptance target

The target is not twelve finished dashboards. The target is:

> **One governed enterprise operating environment with twelve configurable departmental
> compositions, a shared Human Workbench, one role-aware Twin, and a headless-capable Spine
> Intelligence Platform.**

A domain with complete L0-L5 screen coverage but without operational records, action authority,
execution, reconciliation, and readback remains `PARTIAL`.

### 1.2 Product-status rule

SpineWorkspace and its Platform surfaces are the product, not a disposable prototype, design
preview, demo shell, or parallel reference application. All implementation work must advance the
same product architecture and acceptance contracts defined here.

Incomplete behavior remains part of the product backlog and must render a truthful product state:
`unconfigured`, `restricted`, `unavailable`, `stale`, `malformed`, or `CONTRACT_REQUIRED`. It must
not be excused as prototype behavior or simulated with plausible operational data.

Accordingly:

- customer-facing UI must not carry prototype, mockup, specimen, or design-preview labels;
- fixtures and examples must not appear as tenant records, metrics, conversations, tasks, receipts,
  approvals, or provider outcomes;
- disconnected controls are disabled or route to a truthful setup/access requirement;
- local interaction state is not presented as durable execution, approval, consent, or persistence;
- every completed feature must identify its retained owner, authorization, persistence, readback,
  and evidence path;
- source-level and visual completion remain `PARTIAL` until the required runtime acceptance passes.

### 1.3 Status vocabulary

| Status              | Meaning                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `EXISTING`          | Curated source, route/contract evidence, and focused tests identify an active owner. This is not deployed acceptance.             |
| `PARTIAL`           | Reusable behavior exists, but its universal contract, authority, persistence, domain coverage, or end-to-end proof is incomplete. |
| `CONTRACT_REQUIRED` | The canonical owner, payload, authorization, persistence, or readback contract is absent or contradictory.                        |

Inventory labels such as `CANDIDATE_FROM_API_PATH` and `SOURCE_REFERENCE_ONLY` remain preliminary
evidence and must not be elevated to `EXISTING` without owner review.

### 1.4 Production feature acceptance

Build integrity does not establish production readiness. A feature is complete only when every
required layer passes:

| Layer            | Completion requirement                                   |
| ---------------- | -------------------------------------------------------- |
| UI               | Functional screen with truthful states                   |
| Identity         | Verified One Auth session                                |
| Authorization    | One Access enforcement, including domain switching       |
| Backend          | Identified and connected retained service                |
| Persistence      | Durable state in the correct authoritative system        |
| Execution        | Real operation, governed where required                  |
| Readback         | Independently verified outcome                           |
| Evidence         | Auditable result and provenance                          |
| Failure handling | Denied, unavailable, stale, failed and recovery states   |
| Testing          | Automated contract, security and end-to-end verification |

No feature status may exceed its least-complete required layer.

## 2. Canonical operating model

```text
SpineWorkspace — Enterprise Operating Environment
  Human Workbench · Twin Workbench · Departmental Compositions
  Native · Connected · Automated

Shared Enterprise Capability Layer
  Records · Work · Documents · Forms · Processes · Automation
  Collaboration · Analytics · AI

Spine Intelligence Platform
  One Auth · One Access · Configuration Manager · Spine Fabric · Integration · MCP
  Memory · Governance · Observability
```

### 2.1 Product boundary

- **Spine Intelligence Platform** is the shared, governed operating foundation.
- **SpineWorkspace** is the first-party business operating environment built on the Platform.
- **Human Workbench** is the shared runtime for ordinary business execution.
- **Twin Workbench** is the single role- and domain-aware AI counterpart.
- **Departmental compositions** provide schemas, terminology, lifecycle rules, views, metrics,
  permissions, and capability bindings. They are not separate applications or backends.
- **Platform Console** owns tenant configuration, policy, integration administration, and evidence.
  It is not an everyday departmental Workbench.
- **Headless consumers** may use the same capabilities through governed APIs, Spine Network MCP,
  Marketplace applications, or customer-owned applications.

SpineWorkspace must not become an alternative platform authority. It consumes Platform contracts
through the Gateway and renders policy-filtered projections.

### 2.2 Shared Platform core for every user

Every authenticated SpineWorkspace user receives the **Platform** group as a fixed part of the
shared shell. The capability registry may describe the complete Platform estate, but ordinary
navigation exposes only everyday experiences and server-authorized abstract projections:

1. Home, Agentic Home, and Agent Task Manager;
2. authorized Marketplace discovery;
3. My Connections, capability discovery, and connected AI hosts;
4. authorized Business Context and Knowledge & Memory; and
5. personal Settings and Help.

Tenant-administrative and operational modules belong in **Platform Console**, including Integration
Manager, Activation Manager, Configuration Manager, MCP Management, Secret Key Console, Memory
Console administration, Spine Fabric administration, Governance administration, runtime operations,
and Administration. The **Internal Operator Console** remains a separate estate and is never
projected into ordinary customer navigation.

“Core” means each capability has a stable product identity and contract. It does **not** require a
sensitive destination to appear in every user's navigation and never grants configuration,
mutation, administration, credential, or execution authority.

The server-issued Platform projection determines whether a module renders as:

- **available** — the user can perform the granted actions;
- **read-only** — the user can inspect permitted status, catalog, or evidence;
- **request access** — the module is part of the Platform but requires an entitlement, approval, or
  tenant configuration;
- **unconfigured** — the tenant has not connected or activated the required owner;
- **restricted** — policy forbids disclosure of the module or resource;
- **unavailable** — the retained owner cannot currently be reached.

Restricted resources may be omitted when even their existence is sensitive. A fixed registry is a
product information-architecture rule, not an authorization bypass.

#### 2.2.1 Canonical Platform module contract

| Module                     | Universal user projection                                                                                                            | Capability-gated actions                                                                                                                          | Retained owner candidates                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Marketplace**            | Browse authorized Connector, MCP, and Plugin listings; inspect requirements, publisher, scopes, availability, and installation state | Request/install, consent, bind organization/workspace, change scopes, publish, certify, revoke                                                    | Marketplace installation, Connector, MCP, One Access                         |
| **Integrations Manager**   | View permitted connections, sync/readiness state, provider requirements, and user-owned authorization requests                       | Create connection intents, authorize providers, configure mappings, manage sync, rotate/revoke bindings                                           | `services/connector`, `services/connector-sync`, Integration Manager         |
| **Activation Manager**     | View personal/workspace readiness, dependencies, activation progress, and resulting capability state                                 | Configure, validate, activate, pause, resume, promote, reconcile, or roll back where supported                                                    | Activation owner, Gateway, capability services                               |
| **Configuration Manager**  | View simplified route readiness, available capabilities, configuration requests, and policy-safe failures                            | Resolve and administer versioned data, integration, capability, tool, model, projection, workflow, context, fallback, and tenant routes           | Configuration authority; Gateway and retained runtimes enforce and execute   |
| **MCP Management Console** | View MCP servers and tools available to the user, granted scopes, health, and connection status                                      | Register clients/servers, manage hosts, scopes, policies, installations, and revocation                                                           | `apps/mcp-servers`, `services/mcp-pool`, `services/mcp-connector`            |
| **Secret Key Console**     | View only authorized credential metadata, ownership, scope, expiry, and status; secret values remain concealed                       | Create, one-time reveal, rotate, revoke, and manage secret references with an explicit credential capability                                      | Retained key/credential owner, One Access, secret store                      |
| **Agentic Home**           | Full conversational AI and agent workspace over authorized models, agents, tools, files, knowledge, memory, and business context     | Create/configure agents, invoke governed tools, run multi-step work, manage shared assets, and approve/execute according to separate capabilities | Intelligence, agent runtime/registry, Twin, MCP, Memory, Govern/Hermes       |
| **Memory Console**         | Search and inspect permitted personal and business memory, provenance, scope, freshness, and retention state                         | Stage, promote, correct, supersede, forget, export, or change policy where granted                                                                | Knowledge, Memory, Continuity                                                |
| **Agent Task Manager**     | View human and agent Work, plans, assignments, dependencies, approvals, progress, evidence, and outcomes                             | Create/assign Work, start or stop runs, approve/reject, retry, escalate, reconcile, or close                                                      | Task Management, Work owner, agent runtime, Govern/Hermes                    |
| **Spine Fabric**           | Explore policy-filtered entities, relationships, Work, signals, KPIs, provenance, freshness, and lineage                             | Create/update native records, propose connected mutations, manage permitted relationships, or request correction                                  | Spine, Context, Projection, Pipeline                                         |
| **Spine Network MCP**      | Discover the user's permitted Spine Network tools/resources, installation state, client context, and usage evidence                  | Connect a client, grant/revoke scopes, invoke tools, or manage an installation according to policy                                                | MCP Connector/Pool, Gateway, Marketplace installation                        |
| **Administration**         | User-appropriate organization, membership, policy, billing, security, audit, or support summary only where disclosure is granted     | Tenant administration requires explicit administrative capabilities; operator controls remain a separate context                                  | One Access, Tenants, Governance, Billing; operator estate remains restricted |
| **Settings**               | Personal profile, preferences, notifications, accessibility, locale, session, connected-app, and Workbench defaults                  | Workspace, domain, developer, security, or organization settings require their corresponding capabilities                                         | Profile/settings owner, One Auth, One Access, domain configuration owners    |

There is one customer **Administration** destination in Platform Console. It must not create
duplicate “Admin” products or conflate tenant administration with internal operator control.

#### 2.2.2 Agentic Home acceptance

Agentic Home is the general-purpose AI workspace and must provide an Open WebUI-style breadth of
experience without copying Open WebUI's authority model or creating a second Twin. Its full suite
includes:

- new, continuing, branched, searched, pinned, archived, exported, and shared conversations;
- model, agent, and authorized specialist selection with capability and availability disclosure;
- streaming responses, stop/regenerate, editing, retry, citations, reasoning/trace summaries where
  policy permits, and clear failure states;
- multimodal prompts and governed file/document upload;
- prompt, artifact, template, skill, tool, and knowledge-library discovery;
- authorized web, enterprise search, Spine Fabric context, memory, MCP tools, and connected data;
- agent creation/configuration, versioning, evaluation status, instructions, tool grants, knowledge
  bindings, and sharing subject to policy;
- multi-agent plans, durable agent tasks, progress, dependencies, budgets, approvals, interruption,
  resumption, and handoff to Agent Task Manager;
- personal versus business memory controls, provenance, promotion, correction, retention, and
  forgetting;
- proposal, approval, governed execution, reconciliation, receipt, and readback;
- conversation and generated-artifact access controls, audit, retention, safety, and usage policy;
- voice and other supported interaction modes where an authorized runtime is available.

Agentic Home, the one role-aware Twin, and specialized agents have distinct responsibilities:

- **Agentic Home** is the broad user-controlled AI and agent workspace.
- **Twin** is the single persistent, role- and active-domain-aware organizational counterpart.
- **Specialized agents** are governed capabilities selected or delegated through Agentic Home or
  Twin; they are not independent Workbench identities.

#### 2.2.3 Baseline versus elevated authority

The following baseline is available to every authenticated user, subject to tenant configuration
and resource policy:

- browse permitted Marketplace listings;
- inspect their own connections, activation state, MCP availability, key metadata, tasks, memory,
  Fabric context, Spine Network availability, and settings;
- use Agentic Home with the models, agents, tools, data, memory, and budgets granted to them;
- request access or activation where the organization permits requests.

The following always require an explicit capability and are never granted merely because the module
is core:

- tenant-wide connector, activation, MCP, memory, Fabric, agent, or policy administration;
- credential creation, one-time reveal, rotation, export, or revocation;
- Marketplace installation, publication, certification, consent, or scope changes;
- organization membership, role, access, billing, retention, security, or audit administration;
- approval, external mutation, agent execution, or automation beyond the user's action grants;
- internal operator, infrastructure, fleet, cross-tenant, raw trace, or deployment control.

### 2.3 Operating modes

Every operational process and record type declares exactly one persistence authority and one or
more supported execution modes:

| Mode          | Meaning                                                           | Authority rule                                                                                                                             |
| ------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Native**    | Spine owns the canonical record and lifecycle.                    | A named Spine service persists the record and supplies revisioned readback.                                                                |
| **Connected** | An external provider remains the system of record.                | Spine stores bindings, projections, policy, provenance, and synchronization state; provider truth is not silently duplicated as canonical. |
| **Automated** | Spine coordinates execution across native and/or external owners. | Workflow and execution services own orchestration; each mutation still resolves to its retained system of record and reconciles afterward. |

A projection cache, search index, Canvas draft, Twin memory, or analytics aggregate is never the
canonical system of record unless its owner contract explicitly says so.

### 2.4 One governed execution path

All first-party and headless mutations use the same logical path:

```text
authenticated principal
→ tenant/workspace membership
→ active domain and resource scope
→ resource, field, action and capability policy
→ retained owner
→ proposal or command
→ approval where required
→ idempotent execution
→ provider/owner reconciliation
→ immutable evidence and receipt
→ projection invalidation and independent readback
```

UI availability, Marketplace installation, MCP discovery, agent recommendation, workflow
eligibility, and domain visibility do not grant mutation authority.

### 2.5 Platform lifecycle completion

The capability architecture is frozen at the logical level. The following concerns extend existing
owners; they do not create eight new products or automatically add sidebar destinations:

| Capability                                  | Required contract                                                                                                                       | Primary owner                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| **Connector identity and binding registry** | Bind a provider installation to an explicit user, workspace, or organization owner and capability scope without storing provider tokens | Integration Manager                |
| **Data governance and lifecycle**           | Classification, consent, residency, retention, legal hold, export, deletion, and lineage                                                | Spine Fabric + Governance          |
| **Event and change management**             | Webhooks, CDC, polling, deduplication, ordering, retries, replay, quarantine, and dead-letter recovery                                  | Integration Manager + Pipelines    |
| **Schema and contract registry**            | Provider schemas, canonical entities, mappings, compatibility, migration, and version negotiation                                       | Capability Registry + Spine Fabric |
| **Tenant provisioning and lifecycle**       | Create, migrate, suspend, restore, export, and delete tenants and workspaces with evidence                                              | Administration + One Access        |
| **Metering, quotas, and entitlements**      | Connector/token usage, model and agent budgets, storage, limits, billing, and enforcement                                               | Billing + Platform Runtime         |
| **Resilience and disaster recovery**        | Durable queues, retry/compensation, backup, restore, failover, recovery objectives, and disaster exercises                              | Platform Runtime + Operations      |
| **Developer experience**                    | Service identities, API keys, SDKs, webhooks, sandbox, contract docs, and safe test fixtures                                            | Platform Console + Gateway         |

Connector provisioning, credential authorization, binding ownership, capability activation, route
selection, business-data retrieval, normalization, and governed execution remain separate lifecycle
states.

Connector bindings use one of three explicit scopes:

- `user` — only the verified owner;
- `workspace` — authorized members under workspace policy; or
- `organization` — delegated enterprise installation and resource policy.

A personal binding is never promoted to shared scope. Shared installations never imply unrestricted
access. Background work uses an explicit service or installation identity, not user impersonation.

Production completion requires three cross-platform proofs:

1. **Read:** authorized connector → route resolution → real owner read → Spine Fabric projection.
2. **Write:** proposal → current authority and binding revalidation → Hermes execution → independent
   provider readback and reconciliation.
3. **Continuity:** provider, model, credential adapter, or host replacement preserves the capability
   contract, authorization, provenance, and business continuity.

## 3. Universal capability envelope

Every shared capability request must resolve the following server-side context:

```ts
interface EnterpriseCapabilityContext {
  requestId: string;
  correlationId: string;
  idempotencyKey?: string;

  principalId: string;
  sessionId: string;
  sessionAssurance: string;

  tenantId: string;
  workspaceId: string;
  organizationId: string;

  surface:
    | "platform"
    | "platform-console"
    | "human-workbench"
    | "twin-workbench"
    | "api"
    | "mcp"
    | "marketplace-app";

  activeDomain: string;
  projectionId: string;
  scope: {
    kind: "personal" | "team" | "organization";
    teamId?: string;
  };

  resourceType?: string;
  resourceId?: string;
  workId?: string;
  capabilityId?: string;
  actionId?: string;

  policySnapshotId: string;
  consentRevision?: string;
  sourceOwner: string;
  operatingMode: "native" | "connected" | "automated";
}
```

Rules:

- The Gateway derives or verifies authoritative identity and scope values.
- Client headers and route parameters are requests, not authority.
- Field filtering occurs before projection delivery.
- A context that cannot resolve an active domain, policy snapshot, retained owner, or operating mode
  fails closed.
- Headless channels receive the same scope and policy evaluation as SpineWorkspace.
- Evidence binds the resulting action to this envelope without exposing secrets.

## 4. One Access Workbench rule

### 4.1 Fundamental rule

There is one Human Workbench runtime and one Twin. One Access determines which departmental
compositions a principal may see, whether the principal may switch the active composition, and
which actions are allowed inside each composition.

Role labels are defaults or policy inputs, not grants. `Founder`, `Business Owner`, `CEO`,
`Department Head`, `Manager`, `Employee`, `Contractor`, and `Platform Administrator` must never be
interpreted by frontend code as authority.

### 4.2 Default access model

| User category              | Domain switching                | Default Workbench access                                       |
| -------------------------- | ------------------------------- | -------------------------------------------------------------- |
| Founder / Business Owner   | Enabled when explicitly granted | All organizational domains covered by verified authority       |
| CEO / Authorized Executive | Conditional                     | Domains granted by executive policy                            |
| Department Head            | Conditional                     | Own department and explicitly delegated domains                |
| Manager                    | Restricted                      | Assigned domain plus approved cross-functional access          |
| Employee / Standard User   | Disabled                        | Assigned domain Workbench                                      |
| External Contractor        | Disabled                        | Limited assigned domain and resource scope                     |
| Platform Administrator     | Not automatic                   | Administrative privilege does not imply business-domain access |

Domain visibility, switching, field visibility, and action authority are independent decisions. A
principal may switch to or read a domain without being able to create, update, approve, or execute
within it.

### 4.3 Workbench access contract

```ts
interface WorkbenchAccess {
  tenantId: string;
  workspaceId: string;
  userId: string;

  assignedDomain: string;
  accessibleDomains: string[];
  canSwitchDomain: boolean;
  activeDomain: string;

  domainPermissions: Record<
    string,
    {
      canRead: boolean;
      canCreate: boolean;
      canUpdate: boolean;
      canApprove: boolean;
      canExecute: boolean;
    }
  >;

  policySnapshotId: string;
  issuedAt: string;
  expiresAt: string;
}
```

This is the minimum projection contract. Resource, field, relationship, environment, host,
capability, and record-level conditions remain independently enforceable.

### 4.4 Backend enforcement

One Access and the trusted Gateway must enforce that:

1. `canSwitchDomain` is an explicit capability, not a role-name comparison.
2. `assignedDomain`, `accessibleDomains`, and `activeDomain` are valid for the current tenant and
   workspace membership.
3. A requested domain belongs to `accessibleDomains`.
4. `activeDomain` never changes tenant, workspace, principal, or session identity.
5. Every query, field, record, relationship, action, and capability is re-evaluated for the active
   domain and current policy snapshot.
6. Cross-domain reads and mutations use the intersection of all relevant grants.
7. Twin receives the authorized active-domain context and cannot widen it.
8. Domain-sensitive reads, switches, approvals, and mutations produce auditable events.
9. Grant revocation invalidates cached projections, navigation, Twin context, and active streams.
10. Platform administration never grants business-domain access implicitly.

### 4.5 Workbench behavior

The domain switcher belongs in the Human Workbench header. It does not belong in Platform Console.

For a principal with `canSwitchDomain`:

- choices come only from the server-issued authorized Workbench registry;
- selection updates Work navigation, Home, Application Mode, Canvas context, goals, KPIs, and Twin
  context as one transaction;
- stale data from the previous domain is cleared before the new projection renders;
- a denied or expired switch restores the last authorized context and displays a restricted state;
- switching is reflected in the URL or server-owned session state without making that value a grant.

For a principal without `canSwitchDomain`:

- no switch control is rendered;
- the assigned Workbench opens directly;
- an attempted direct route to another domain is denied server-side;
- delegated cross-domain resources may be linked only when policy explicitly permits them.

Account Success, Technical Account Success, Business Operations, and future specialized
compositions are registry entries, not separate login destinations.

### 4.6 Repository ownership

| Concern                                                | Current repository evidence                                                                              | Target authority                | Status                     |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------- |
| Principal/session                                      | `apps/auth`; Gateway auth/session routes                                                                 | One Auth + Gateway              | `EXISTING` source evidence |
| Domain grants                                          | `packages/workbench-config/src/domain-access.ts`; One Access capability/grant routes                     | One Access                      | `PARTIAL`                  |
| Role/projection mapping                                | `packages/workbench-config/src/work-profile.ts`                                                          | Workbench projection policy     | `PARTIAL`                  |
| Domain composition registry                            | `packages/workbenches`; projection registry under `packages/workbench-config`                            | Authorized Workbench registry   | `PARTIAL`                  |
| Projection assembly                                    | `packages/projection-contracts`; `packages/projection-engine`; `apps/web/lib/projection-route-loader.ts` | Projection service + Gateway    | `EXISTING` source evidence |
| Human Workbench shell                                  | `apps/web/components/workbench`; active Work route                                                       | Human Workbench runtime         | `PARTIAL`                  |
| Domain switch capability and atomic context transition | No canonical audited contract                                                                            | One Access + projection service | `CONTRACT_REQUIRED`        |

## 5. Universal enterprise capability matrix

The matrix names the intended shared owner. Domain packages consume these contracts and must not
fork their storage or enforcement.

| Primitive                            | Shared repository owner candidates                                                                                                   | Canonical API/contract family                                                                             | Authorization model                                                                      | Persistence authority                                                                                 | Modes               | Consuming domains                                     | Status                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------- | --------------------------------------------- |
| **Records and relationships**        | `services/spine`, `services/context`, `services/projection`; `packages/projection-contracts`; pipeline entity routes                 | Versioned record/entity CRUD, relationship traversal, provenance, lifecycle, projection invalidation      | Tenant/workspace + active domain + resource/field/action policy                          | Native: named domain record owner; Connected: provider; Spine owns projection/binding only            | N/C/A               | All 12 + specialized compositions + headless          | `CONTRACT_REQUIRED` universal CRUD owner      |
| **Work and tasks**                   | `services/task-management`; Work owner contracts; `apps/web/app/api/spine/work`; Workbench API proxy                                 | Work item CRUD, assignment, state transition, dependency, escalation, event stream                        | Domain + scope + assignee/team + action capability                                       | Task/Work service for native Work; external task owner when connected                                 | N/C/A               | All                                                   | `PARTIAL`                                     |
| **Documents and files**              | Knowledge/memory candidates; Canvas components; design-system document primitives                                                    | Document metadata/content revisions, attachment references, collaboration, retention, provenance          | Domain/resource + field/content + sharing + retention policy                             | Named document/media owner; external repository when connected; Canvas draft is not canonical         | N/C/A               | All                                                   | `CONTRACT_REQUIRED` durable owner             |
| **Forms and intake**                 | Workbench template instances; workflow/pipeline candidates                                                                           | Versioned form schema, submission, validation, conditional fields, conversion to record/Work              | Form publication + submitter + field policy + resulting action policy                    | Form/submission owner; target record retains resulting business truth                                 | N/C/A               | All                                                   | `CONTRACT_REQUIRED`                           |
| **Processes and lifecycles**         | `services/workflow`, `services/pipeline`; domain manifests                                                                           | Versioned state machine, transition preconditions, SLA, approval binding, process instance                | Domain + transition/action + record state + policy snapshot                              | Process service owns orchestration state; record owner owns business state                            | N/C/A               | All                                                   | `PARTIAL`                                     |
| **Automation and schedules**         | `services/workflow`, pipeline services, schedulers, Hermes/Govern execution                                                          | Trigger, condition, DAG, schedule, retry, compensation, run status, reconciliation                        | Capability grant + environment + connector/tool scope + approval policy                  | Workflow service owns definitions/runs; target owner owns mutations                                   | A, plus N/C targets | All                                                   | `PARTIAL`                                     |
| **Approvals and governed execution** | `services/govern`, `services/hermes`; approval and receipt routes                                                                    | Proposal, immutable plan, decision, execution, reconciliation, receipt verification                       | Approver eligibility + separation of duties + action policy + current revision           | Govern owns decision evidence; Hermes/executor owns execution ledger; target remains system of record | N/C/A               | All                                                   | `EXISTING` family, `PARTIAL` all-domain proof |
| **Collaboration**                    | Workbench activity/components; task and notification candidates                                                                      | Comment/thread, mention, handoff, activity, presence, subscription                                        | Resource visibility + participation/comment capability + field redaction                 | Named collaboration owner; no frontend-local canonical thread                                         | N/C/A               | All                                                   | `CONTRACT_REQUIRED`                           |
| **Notifications and inbox**          | Workbench events stream; task/approval surfaces                                                                                      | Notification, preference, delivery, acknowledgement, escalation, deep-link context                        | Recipient + resource visibility + channel policy                                         | Notification service owns delivery/read state; source owner owns triggering event                     | N/C/A               | All                                                   | `CONTRACT_REQUIRED`                           |
| **Goals, KPIs and reporting**        | Spine/context/projection services; domain KPI manifests; telemetry/billing sources                                                   | Metric semantic definition, source, scope, time window, freshness, target, provenance, unavailable reason | Domain/scope + metric/field policy; aggregates must resist inference                     | Retained metric source; projection/analytics stores derived views with lineage                        | N/C/A               | All                                                   | `PARTIAL`                                     |
| **Search and knowledge**             | `services/knowledge`, context/Fabric and memory candidates                                                                           | Authorized search, retrieval, citation, indexing status, deletion/retention propagation                   | Query-time tenant/domain/resource/field policy; source ACL intersection                  | Source system remains canonical; index is derived and deletable                                       | N/C                 | All + Twin + headless                                 | `PARTIAL`                                     |
| **Twin and AI execution**            | `services/twin-orchestrator`, `services/twin-local`, `services/intelligence`, `services/iw-agent-runtime`, `services/agent-registry` | Context envelope, conversation, recommendation, plan/DAG, tool invocation, evaluation, handoff            | Active-domain context + model/agent/tool/data capability + approval requirements         | Twin owner persists conversation/plan state; business records and memory retain separate owners       | N/C/A               | All through one Twin                                  | `PARTIAL`                                     |
| **Memory and continuity**            | `services/knowledge`, `services/continuity`, memory packages                                                                         | Retrieve, stage, promote, review, supersede, expire, provenance and continuity delivery                   | Personal/business boundary + purpose + domain/field + retention + promotion policy       | Memory/continuity owner; source records are referenced, not replaced                                  | N/C/A               | All + Twin + headless                                 | `PARTIAL`                                     |
| **Integration and connectors**       | `services/connector`, `services/connector-sync`, `services/integration-management-mcp`; Integration Manager                          | Catalog, connection intent, OAuth/broker flow, binding, sync, health, revoke, reconciliation              | Tenant/workspace + provider + credential custody + requested/granted scopes              | Provider owns external truth; connector owner stores bindings and secret references                   | C/A                 | All + Console + headless                              | `PARTIAL`                                     |
| **MCP and headless tools**           | `apps/mcp-servers`, `services/mcp-pool`, `services/mcp-connector`; Gateway                                                           | OAuth discovery, client/install binding, tools/list, invocation, evidence, revoke                         | Verified client + principal + organization/tenant/workspace + scopes + capability policy | Underlying capability owner; MCP stores registration/installation state only                          | N/C/A               | API/MCP/Marketplace/customer apps                     | `PARTIAL`                                     |
| **Audit, lineage and evidence**      | Govern/Hermes, Spine Fabric/context, telemetry/session logs                                                                          | Append-only event/evidence envelope, lineage, policy revision, receipt, retention/export                  | Auditor/read capability; sensitive payload redaction; tenant isolation                   | Named audit/evidence ledger; source owner retains business record                                     | N/C/A               | All + Console + headless                              | `PARTIAL`                                     |
| **Observability and operations**     | `services/telemetry`, `services/session-logs`, deployment services                                                                   | Health, trace correlation, SLO, failure classification, operational incident linkage                      | User summary vs tenant-admin vs operator projection                                      | Telemetry/observability owner                                                                         | N/C/A               | Platform, Console, operator; limited Workbench status | `PARTIAL`                                     |

`N`, `C`, and `A` mean Native, Connected, and Automated. Supporting a mode requires the mode-specific
acceptance in section 8; a label in a manifest is not sufficient.

## 6. Required primitive contracts

### 6.1 Records

Every domain record type declares:

```ts
interface RecordTypeContract {
  recordType: string;
  domain: string;
  schemaVersion: string;
  sourceOwner: string;
  operatingMode: "native" | "connected" | "automated";
  externalType?: string;
  identityStrategy: string;
  lifecycleId: string;
  allowedRelationships: string[];
  fieldPolicyId: string;
  retentionPolicyId: string;
  searchPolicyId: string;
  supportedActions: string[];
}
```

Required behavior:

- create, read, update, lifecycle transition, archive/retire, and relationship management where
  permitted;
- stable canonical identity plus external identifiers and provenance;
- optimistic concurrency or equivalent revision protection;
- pagination, filtering, sorting, and authorized aggregate semantics;
- independent readback after mutation;
- explicit unavailable, stale, conflict, restricted, and deleted states;
- no silent provider-to-Spine authority transfer.

### 6.2 Work

A Work item is the shared execution and accountability primitive. It is not a replacement for every
domain record.

Minimum fields:

```text
work id, tenant, workspace, domain, source owner
title, description, type, priority, state, outcome
requester, owner, assignees, accountable party, watchers
record/entity links, parent/child/dependency links
due time, SLA, escalation and recurrence
process/workflow instance, approval and execution references
evidence, activity, created/updated/completed timestamps
```

Assignment does not grant record access. A user must have both Work visibility and permission for
each linked resource/action.

### 6.3 Documents and Canvas

Canvas document, database, and graph modes are projections over the same authorized context.

- Draft isolation must include tenant, workspace, principal, active domain, projection, scope,
  selected entity, and Work ID.
- Durable collaboration requires revisioning, conflict handling, sharing, retention, and
  cross-device readback.
- Database mode is not a shadow system of record.
- Graph mode does not expose relationships filtered from the underlying projection.
- Converting a Canvas artifact into a record, task, workflow, or external document invokes the
  corresponding governed capability.

### 6.4 Forms

Forms are versioned declarative inputs to records, Work, processes, or governed commands.

- Published submissions bind to the exact schema and policy revision.
- Hidden fields are not accepted from an untrusted client.
- Conditional fields do not bypass server validation.
- File inputs use the governed document/media path.
- Submission success is not process completion; resulting record and Work readback must be linked.

### 6.5 Processes, workflows, and automation

Domain packages define business semantics; the shared workflow owner executes them.

```ts
interface ProcessDefinition {
  processId: string;
  domain: string;
  version: string;
  appliesTo: string[];
  states: string[];
  transitions: Array<{
    transitionId: string;
    from: string[];
    to: string;
    capabilityId: string;
    approvalPolicyId?: string;
    automationId?: string;
  }>;
  slaPolicyId?: string;
  escalationPolicyId?: string;
}
```

Definitions and in-flight instances are versioned separately. Editing a definition must not
silently reinterpret an existing execution. Automated steps require idempotency, retry eligibility,
bounded backoff, compensation or operator resolution, and reconciliation.

### 6.6 Collaboration and notification

- Comments, mentions, documents, decisions, and handoffs inherit the resource's policy.
- Notification payloads contain only information the recipient may currently access.
- A revoked grant invalidates deep-link access even if an old notification remains.
- Handoffs record sender, recipient, scope, expected outcome, acknowledgement, and completion.
- Delivery and read status are not evidence that the business action completed.

### 6.7 Measurement

Every KPI uses the existing refinement specification's metric contract:

```text
metric id + semantic definition + source owner + projection/scope
+ time window + unit/currency + freshness
+ numerator/denominator where applicable + threshold policy
+ provenance/evidence + unavailable reason
```

Goals additionally declare owner, contributors, baseline, target, check-in cadence, linked metrics,
linked Work, confidence, status rules, and time horizon. A metric cannot be shown as operational
when its source is unbound, unauthorized, stale beyond policy, or semantically incompatible.

### 6.8 AI, Twin, memory, and search

- One Twin follows the user across authorized domain compositions.
- A domain switch replaces Twin's active context; it does not merge unauthorized prior context.
- Retrieval is policy-filtered at query time and includes citations and provenance.
- Model output is untrusted until validated against the capability contract.
- Recommendations and plans do not imply approval or execution.
- Memory promotion is explicit, scoped, reviewable, and reversible according to retention policy.
- Agent tools use the same capability authorization and execution path as human-initiated actions.

## 7. Department composition contract

Each canonical domain and specialized composition must publish a versioned manifest containing:

```ts
interface DepartmentComposition {
  domainId: string;
  aliases: string[];
  displayName: string;
  compositionVersion: string;

  recordTypes: string[];
  workTypes: string[];
  documentTypes: string[];
  forms: string[];
  processes: string[];
  automations: string[];
  goals: string[];
  metrics: string[];
  reports: string[];
  searchSources: string[];
  twinProfile: string;

  roles: string[];
  fieldPolicies: string[];
  capabilities: string[];
  views: string[];

  operatingModes: Record<string, "native" | "connected" | "automated">;
  sourceOwners: Record<string, string>;
}
```

Manifests configure the shared primitives. They must not contain credentials, client-trusted grants,
hardcoded production metrics, frontend-owned canonical records, or independent execution logic.

### 7.1 All-domain consumption matrix

Legend: `R` required for operational acceptance; `C` composition-specific but required where the
domain declares the process; `S` stricter domain policy required.

| Domain                        | Records | Work | Docs | Forms | Process/automation | Collaboration | Metrics/goals | Twin/search | Governance |
| ----------------------------- | ------: | ---: | ---: | ----: | -----------------: | ------------: | ------------: | ----------: | ---------: |
| Executive & Strategy          |       R |    R |    R |     C |                  R |             R |             R |           R |          R |
| Sales & Pipeline              |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Revenue Operations            |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Customer Success              |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Customer Support              |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Marketing & Demand Generation |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Finance & Billing             |       R |    R |    R |     R |                  R |             R |             R |           R |          S |
| Operations & Process          |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Product & Adoption            |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Engineering & Delivery        |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| People & Talent               |       R |    R |    R |     R |                  R |             R |             R |           R |          S |
| Legal & Compliance            |       R |    R |    R |     R |                  R |             R |             R |           R |          S |
| Account Success               |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Technical Account Success     |       R |    R |    R |     R |                  R |             R |             R |           R |          R |
| Business Operations           |       R |    R |    R |     R |                  R |             R |             R |           R |          R |

This table does not require each composition to recreate an ERP, CRM, HRIS, document suite, or
ticketing system. It requires a usable, governed projection over the declared system of record with
supported actions and consistent readback.

### 7.2 Operational completeness record

Every domain must maintain a capability ledger with one row per supported business process:

| Field            | Required content                                      |
| ---------------- | ----------------------------------------------------- |
| Process          | Stable domain process ID and version                  |
| Business outcome | Observable completion condition                       |
| Record authority | Native owner or connected system of record            |
| Mode             | Native, Connected, or Automated                       |
| Human roles      | Requester, owner, accountable party, approver         |
| Work             | Work types, states, SLA, escalation                   |
| Inputs           | Forms, documents, source events                       |
| Actions          | Capability IDs and retained executors                 |
| Automation       | Trigger, workflow version, failure/compensation path  |
| Intelligence     | Search sources, Twin behavior, tool constraints       |
| Measurement      | Goals, KPIs, reports and freshness                    |
| Governance       | Resource, field, action, approval, retention policies |
| Evidence         | Audit event, reconciliation, receipt and readback     |
| Acceptance       | Authenticated test references and deployment evidence |

No process may be marked complete while any authority, operating mode, executor, or readback field
is unresolved.

## 8. Mode-specific acceptance

### 8.1 Native

A native capability is complete only when:

1. a named Spine service owns canonical persistence;
2. schemas and lifecycle revisions are versioned;
3. authorized create, read, update, transition, archive/retire, and relationship operations work;
4. conflicts and idempotent retries are handled;
5. audit, lineage, retention, search, analytics, and deletion propagation are defined;
6. independent readback survives reload and a second authorized client.

### 8.2 Connected

A connected capability is complete only when:

1. the external system of record is declared;
2. connection, account, tenant/workspace, and external identity bindings are verified;
3. requested and granted scopes are visible without exposing credentials;
4. field ownership, directionality, freshness, and conflict rules are explicit;
5. supported actions execute through the retained provider path;
6. provider reconciliation and readback update the Spine projection;
7. disconnect, reauthorization, degradation, and deletion behavior are defined;
8. Spine does not claim canonical truth while the provider is unavailable.

### 8.3 Automated

An automated capability is complete only when:

1. trigger, workflow, action, and target owner versions are fixed for the run;
2. every step carries the enterprise capability envelope;
3. human approval and separation-of-duty policy are enforced where required;
4. retries are idempotent and bounded;
5. partial failure has compensation, pause, or operator-resolution behavior;
6. each target mutation reconciles with its retained owner;
7. progress, failure, denial, and completion are distinct states;
8. evidence and receipts link back to Work, records, and the initiating goal or process.

## 9. Headless parity

The Platform is consumable through SpineWorkspace and headless channels. This does not mean every
channel returns an identical presentation payload.

Required parity:

- same principal, tenant, workspace, active-domain, resource, field, action, and capability policy;
- same source owner and operating mode;
- same proposal, approval, execution, reconciliation, and receipt semantics;
- same idempotency and audit requirements;
- same revocation behavior;
- equivalent record and Work readback.

Allowed projection differences:

- UI-oriented labels, layout metadata, and navigation;
- channel-specific pagination or streaming;
- MCP tool schemas and API DTOs adapted from one canonical capability contract;
- user, administrator, and operator evidence depth.

Forbidden:

- a headless bypass around One Access;
- MCP or API tools with broader actions than the Workbench;
- synthetic tenants, workspaces, organizations, or principals;
- client-provided active domains accepted without server verification;
- secrets or raw provider credentials in discovery, status, audit, or readback.

## 10. Operational acceptance dimensions

Every domain is evaluated against all nine dimensions:

| Dimension     | Required proof                                  |
| ------------- | ----------------------------------------------- |
| Records       | Create, read, update and lifecycle management   |
| Ownership     | Assignment, responsibility and accountability   |
| Process       | Forms, states, transitions and approvals        |
| Execution     | Tasks, workflows, automation and escalation     |
| Integration   | Native, connected or automated operation        |
| Intelligence  | Authorized search, Twin and AI capabilities     |
| Collaboration | Comments, documents, notifications and handoffs |
| Measurement   | KPIs, goals, reporting and audit history        |
| Governance    | Permissions, lineage, retention and evidence    |

Status rules:

- `EXISTING` requires authenticated deployed proof for the declared mode, not a screen or source
  path alone.
- `PARTIAL` applies when the experience is usable but any required dimension lacks real execution,
  authority, readback, or evidence.
- `CONTRACT_REQUIRED` applies when the owner, system of record, mode, authorization, persistence,
  or execution path is unresolved.
- A domain's overall status cannot exceed its least-complete required dimension.

## 11. Revised completion gates

### Gate 1 — Shared operating primitives

Reusable records, Work, documents, forms, workflows, collaboration, reporting, search, and AI
contracts have named owners, versioned DTOs, policy hooks, persistence authority, and state models.

### Gate 2 — All-domain compositions

Every canonical and specialized composition declares its operational schemas, views, lifecycles,
actions, goals, permissions, systems of record, operating modes, and capability ledger.

### Gate 3 — Human and Twin Workbenches

Application Mode, Canvas Mode, and one role-aware Twin use the same authorized active-domain
context. Domain switching and denial behave consistently across all three.

### Gate 4 — Native / Connected / Automated

Each supported process declares a persistence authority and passes the acceptance criteria for its
operating mode. Mixed-mode processes declare authority at every step.

### Gate 5 — Governed business execution

Real actions prove authorization, approval where required, idempotent execution, reconciliation,
receipt, independent readback, projection refresh, and audit evidence.

### Gate 6 — Shared Platform integration

All domains and headless channels consume the same underlying Platform capability owners. No domain
forks identity, access, connectors, workflow, Twin, memory, governance, or observability.

## 12. Required acceptance suites

### 12.1 One Access and domain switching

1. Founder with an explicit switch capability receives only authorized domains.
2. Founder can switch domains without changing tenant, workspace, or principal.
3. Founder read access does not imply create, update, approve, or execute.
4. Executive and Department Head switching follows delegated policy rather than role text.
5. Standard user has no selector and a direct ungranted domain route fails closed.
6. Contractor is restricted by domain, resource, field, and action policy.
7. Platform Administrator cannot enter a business domain without a separate grant.
8. Switching clears old navigation, records, metrics, Canvas context, streams, and Twin context.
9. Forged domain headers, query values, route segments, and stale cached profiles fail closed.
10. Revocation during a session invalidates the active projection and consequential actions.
11. Cross-domain Twin work uses the intersection of all domain and resource grants.
12. Domain switch and subsequent sensitive actions are auditable.

### 12.2 Universal primitive conformance

For each primitive:

1. all consuming domains use the same versioned contract family;
2. the retained owner and persistence authority are identifiable from the response;
3. loading, empty, unconfigured, restricted, unavailable, malformed, stale, conflict, and ready
   states are not conflated;
4. resource and field filtering occurs before delivery;
5. create/update/transition operations enforce current policy and revision;
6. denial produces no target mutation or execution receipt;
7. successful mutation is idempotent and independently readable;
8. audit and lineage link request, policy, owner, execution, and resulting revision;
9. headless and SpineWorkspace paths produce equivalent governed outcomes;
10. tenant, workspace, domain, and source-owner boundaries survive adversarial tests.

### 12.3 Domain operational acceptance

For every canonical domain and specialized composition:

1. at least one high-value process proves each required operational dimension;
2. every declared record type has an owner and mode;
3. Work ownership, accountability, SLA, and escalation are usable;
4. forms and lifecycle transitions lead to real records and Work;
5. collaboration and notification preserve resource policy;
6. metrics and goals have source-bound provenance and freshness;
7. authorized search and Twin use domain-correct context;
8. one consequential action completes through approval, execution, reconciliation, receipt, and
   reload readback;
9. unavailable providers produce truthful degraded states rather than fabricated completion;
10. no frontend fixture, local-only draft, or hardcoded KPI appears as operational truth.

## 13. Current gaps and implementation blockers

The following remain `CONTRACT_REQUIRED` or `PARTIAL` based on the audited source:

1. one canonical universal record CRUD and lifecycle contract;
2. a durable shared document/media owner and collaborative Canvas persistence;
3. versioned forms and submission ownership;
4. a single collaboration/comment and notification owner;
5. an explicit One Access `canSwitchDomain` capability and atomic context-switch contract;
6. one authorized Workbench registry covering canonical and specialized compositions;
7. domain capability ledgers for all twelve domains and specialized compositions;
8. formal People, Legal, and native Product manifests;
9. per-process systems of record and Native/Connected/Automated declarations;
10. all-domain retained-owner execution and independent readback evidence;
11. uniform headless parity tests across API, MCP, Marketplace app, Human Workbench, and Twin;
12. deployed acceptance evidence beyond source-level routes, mocks, and in-process tests.

These gaps must not be filled with frontend fixtures, role-name checks, local storage presented as
durable state, aliases presented as native behavior, or duplicate domain backends.

## 14. Implementation sequence

1. Ratify this contract and assign code owners for each `CONTRACT_REQUIRED` primitive.
2. Add the One Access Workbench access DTO, domain-switch capability, policy evaluation, audit
   event, and adversarial test suite.
3. Freeze the authorized Workbench registry and canonical/specialized composition aliases.
4. Define the universal record, Work, document, form, process, collaboration, notification, metric,
   search, Twin, and evidence DTO families.
5. Select one retained persistence owner per primitive and document connected-system authority.
6. Implement one reference vertical slice proving Native, Connected, and Automated behavior through
   the same capability envelope.
7. Produce capability ledgers for all twelve domains plus Account Success, Technical Account
   Success, and Business Operations.
8. Bind Human Workbench Application/Canvas modes and Twin to the same active-domain context.
9. Expand domain-by-domain only through shared primitives and retained owners.
10. Verify headless parity, cross-tenant denial, revocation, reconciliation, retention, and
    observability before declaring production acceptance.

No separate departmental application runtime, frontend-owned business database, role-name
authorization shortcut, or second Twin is authorized by this contract.
