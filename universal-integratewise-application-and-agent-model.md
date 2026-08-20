# Universal IntegrateWise Application and Agent Model

**Status:** Reconciled target-state architecture amendment  
**Date:** 2026-08-11  
**Authority:** Subordinate to `INTEGRATEWISE_ARCHITECTURE_v2.2.md` until reviewed and landed on a branch based on current upstream `main`  
**Purpose:** Preserve the user-approved Universal Application Model, the proposed one-Twin/five-platform-agent model, and the accepted parts of the Master Execution Blueprint without carrying forward historical completion claims or authority conflicts.

## 1. Product promise

> **The Self-Organizing Workspace for human–AI collaborative work over the Adaptive Spine, empowered by One Auth Connectivity, the Capability Fabric, the Continuity Platform, and the IntegrateWise Loop.**

“Self-organizing” means the workspace can continuously discover, assemble, prioritize, project, recommend, simulate, prepare, execute when authorized, reconcile, learn, and reorganize around the active work. It does not mean uncontrolled autonomy. Provider mutations and canonical truth promotion remain bounded by identity, policy, Governance, evidence, receipts, reconciliation, and audit.

```text
Human or AI work
  → One Auth identity and delegated authority
  → host, tenant, workspace, role, department, industry and lifecycle context
  → connected-tool and MCP capability projections
  → Adaptive Spine and bounded Active Context
  → host-specific projection and contextual Twin
  → governed capability execution
  → provider acknowledgement and reconciliation
  → verified Spine, continuity and memory updates
```

## 2. Three reusable microfrontend compositions

The “three reusable microfrontends” model is a **UI composition model**, not a claim that the platform has only three runtime services or authorities. A frontend consumes their contracts and invokes the relevant composition when the lifecycle requires it; a public page or steady-state Work request does not synchronously render or traverse all three MFEs.

```text
INTEGRATEWISE SHARED UI COMPOSITIONS
│
├── 1. One Access
│     Identity, tenant/workspace selection, consent, grants, and secret-free
│     projections of host-controlled connections
│
├── 2. Onboarding and Activation
│     Configuration, discovery, mapping, readiness, activation, remediation,
│     and reactivation
│
└── 3. Platform Control Board
      Management and observation of Spine, context, capabilities, MCP,
      models, agents, memory, pipelines, Governance, receipts and operations
```

All IntegrateWise frontends still consume the four shared runtime capabilities frozen by architecture v2.2:

```text
Auth + Connectors + MCP + Platform
```

These are compatible statements:

- **Three microfrontends** describe reusable user-interface compositions.
- **Four shared runtime capabilities** describe the minimum common platform services every frontend consumes.

One Access may display connection projections, but it never receives or owns raw provider credentials when the host connector authority or approved external vault owns them. An identity provider such as Descope is not automatically the credential vault.

Onboarding is a lifecycle. It is required for initial configuration, material configuration drift, missing consent, reactivation, or remediation. It is not a synchronous page hop on every steady-state invocation.

`apps/platform` is the Platform Control Board user interface. It is not the Platform Kernel, canonical Spine, Governance authority, credential vault, agent runtime, or reconciliation writer.

## 3. Every other application is a host or projection

```text
Business hosts
├── Web / SpineWorkspace workbench
├── Customer Zero / Founder operator experience
├── Account Success
├── Sales Operations / RevOps
├── Business Operations
├── Business Intelligence
├── AI Workspace
└── Personal Workspace

Public hosts
├── Marketing
├── Documentation
├── Developer Portal
└── Partner Portal

Distribution hosts
├── MCP Marketplace
├── Plugin Marketplace
├── ChatGPT
├── Claude
└── other governed AI hosts
```

A first-party IntegrateWise host or projection may own presentation, navigation, bounded host-local state, and domain-specific work patterns. It may not create a competing IntegrateWise identity authority, connector registry, MCP registry, Capability Fabric, Governance truth, canonical business store, or Platform Memory authority. An external host retains its own identity and connector authority; One Auth establishes the trusted federation boundary and IntegrateWise stores only permitted projections and references.

The current registry declares 18 operational projection IDs and exact host mappings. That declaration is not proof that all 18 are deployed, bound, or implemented security authorities. A “14 product families” presentation may group or hide families, but it must not silently delete, alias, or merge four registered audience/policy namespaces based only on public marketing routes or a historical view count. Host consolidation requires an explicit versioned decision covering DNS, audience, permissions, entitlements, capability namespaces, Active Context, receipts, audit, and historical continuity.

### 3.1 Target SpineWorkspace host ownership

```text
www.spineworkspace.com          → public marketing presentation
auth.spineworkspace.com         → One Access presentation and auth bootstrap
connector.spineworkspace.com    → secret-free connection projection and management UI
mcp.spineworkspace.com          → governed MCP pool projection
marketplace.spineworkspace.com  → connector, MCP, plugin and capability marketplace
platform.spineworkspace.com     → Platform Control Board
admin.spineworkspace.com        → Platform Administration projection
<operational>.spineworkspace.com → role/department/industry/lifecycle Work projection
```

`connector`, `mcp`, `marketplace`, and `admin` are separately addressable platform projections, not new truth or policy authorities. They remain governed by the same One Auth, Platform Backend, Capability Management, Governance, credential-locality and audit contracts. Their exact deployment/app ownership must be generated from one versioned topology contract rather than duplicated across Vercel, Cloudflare, Gateway and frontend code.

### 3.2 Taxonomy, product family and projection authority are different layers

The twelve department keys proposed in the Master Execution Blueprint—`CUSTOMER_SUCCESS`, `REVOPS`, `SALES`, `MARKETING`, `PRODUCT_ENGINEERING`, `FINANCE`, `SERVICE`, `PROCUREMENT`, `IT_ADMIN`, `STUDENT_TEACHER`, `BIZOPS`, and `PERSONAL`—are a candidate **work taxonomy**, not a replacement for the registered operational projection IDs.

```text
product family / public solution
  ≠ department taxonomy
  ≠ exact host audience
  ≠ projection authority ID
  ≠ role-specific saved projection
```

One host family may contain multiple role × department × industry × lifecycle × phase projections. Several hosts may reuse one domain-view body while retaining separate queries, policies, capabilities, actions, receipts, audit and Active Context. No count such as 12, 14, 18, 174, 191, 222 or 316 is a completion claim unless the counted layer and exact IDs are stated.

## 4. Universal invocation model

### 4.1 Initial activation or material reconfiguration

```text
Host
  → One Auth
  → tenant, membership, workspace, role and delegated authority
  → Onboarding discovery and consent
  → host-controlled connection projections
  → schema/mapping proposals and validation
  → Capability Management and Governance
  → activation
  → Platform runtime
  → host-specific projection
```

### 4.2 Steady-state work

```text
Host
  → One Auth
  → trusted audience and principal context
  → current activation, connection-health and capability projections
  → Loader / Normalizer / Business Context / Spine Cache
  → lifecycle, phase and continuity composition
  → Projection Engine
  → host-owned presentation
  → direct permitted Tool Capability or contextual Twin-led work
```

### 4.3 Governed mutation

```text
User or Twin proposal
  → exact entity/work/owner context
  → Capability Resolver
  → Governance: allowed | approval_required | blocked
  → scoped approval artifact when required
  → Hermes or Product Package Orchestrator
  → secret-owning host / connector / provider / internal service
  → acknowledgement and evidence
  → Sync / Pipeline / canonical writer reconciliation
  → validated lifecycle transition
  → continuity, timeline and governed memory promotion
  → refreshed projection
```

Twin is not a mandatory hop for every execution. A user, workflow, or bounded background task may invoke a permitted Tool Capability directly. Governance is mandatory in every execution path.

## 5. Universal surface context

The original surface interface is retained but expanded so it can govern real work rather than only describe a screen.

```ts
interface IntegrateWiseSurfaceContext {
  access: {
    actorId: string;
    tenantId: string;
    workspaceId: string;
    hostId: string;
    sessionId: string;
    roles: string[];
    departments: string[];
    industry: string | null;
    permissions: string[];
    entitlements: string[];
    grants: string[];
    authorityVersion: string;
  };

  projection: {
    product: string;
    domain: string;
    viewId: string;
    role: string;
    department: string;
    industry: string | null;
    projectionVersion: string;
    fields: string[];
    limits: Record<string, number>;
  };

  lifecycle: {
    lifecycleId: string | null;
    stage: string | null;
    phase: string | null;
    objectiveId: string | null;
    workItemId: string | null;
  };

  spine: {
    schemaVersion: string;
    businessContext: unknown;
    entities: unknown[];
    relationships: unknown[];
    events: unknown[];
    kpis: unknown[];
    knowledge: unknown[];
    provenance: unknown[];
    freshness: unknown;
    uncertainty: unknown;
  };

  memory: {
    projectionVersion: string;
    items: unknown[];
    provenance: unknown[];
    promotionState:
      | "candidate"
      | "governed"
      | "canonical_reference"
      | "unavailable";
  };

  context: {
    activeContextVersion: string;
    selectedOwner: unknown | null;
    evidence: unknown[];
    entity360: unknown | null;
    formationState:
      | "not_formed"
      | "forming"
      | "partial"
      | "formed"
      | "degraded";
  };

  runtime: {
    connectedTools: unknown[];
    connectedAgents: unknown[];
    toolCapabilities: unknown[];
    cognitiveCapabilities: unknown[];
    contextualBindings: unknown[];
    unavailableBindings: unknown[];
    approvals: unknown[];
    featureAvailability: unknown[];
    activationVersion: string;
    healthEvaluatedAt: string;
  };

  governance: {
    policyVersion: string;
    decision: "allowed" | "approval_required" | "blocked" | null;
    approvalArtifactId: string | null;
  };

  continuity: {
    correlationId: string;
    returnState: unknown;
    timeline: unknown[];
  };

  execution: {
    capabilityVersion: string | null;
    runId: string | null;
    receiptId: string | null;
    reconciliationStatus: string | null;
  };

  navigation: {
    common: unknown[];
    work: unknown[];
    platform: unknown[];
    administration: unknown[];
  };
}
```

Browser input is a request, never authority. The trusted context is assembled server-side from One Auth, exact host audience, tenant membership, policy, activation, connection health, Capability Management, Spine and continuity state.

## 6. Projection completeness

A domain is not complete because a route exists or the repository builds. Each authorized role × department × industry × lifecycle × phase projection must provide enough operational depth for a real worker.

Every accepted view requires:

- an exact host, projection, view and version;
- an explicit role/department/industry policy;
- typed tables, boards, timelines, documents, charts or other domain views where appropriate;
- a real canvas contract and honest loading, empty, partial, stale, degraded, forbidden and error states;
- an Active Context assembly policy;
- canonical entity, relationship, evidence, freshness, provenance and uncertainty mappings;
- backend read queries and governed write commands;
- connected Tool Capabilities and MCP projections;
- contextual Skills, Agents, Workflows and Pipelines with versioned executable bindings;
- approvals, receipts, evidence, audit and reconciliation behavior;
- section/object/selection/canvas interaction slots rather than four global top-level buttons.

Donor applications provide design and domain vocabulary. Their shell, authentication, local truth, direct database clients, provider SDKs, mock data, fake Spine hooks, local storage, and direct mutation endpoints must not be ported.

Entity 360 is not a day-one record page. A Live Entity may exist with one resolved identity and honest provenance; Entity 360 forms only after multiple resolved entities and formation evidence satisfy policy.

### 6.1 Workbench presentation pattern, not a fixed chrome law

The Master Execution Blueprint's context header, KPI pulse, main operating surface, and optional Twin/Coworker rail are useful reusable layout zones. They are a presentation pattern, not a requirement that every domain render the same five blocks.

The proposed fixed, always-visible OODA action bar is rejected. Observe, Orient, Decide and Act are execution semantics, not four global buttons. Their affordances appear only at the owning section, record, selection, signal, proposal or canvas block, and only when the server-resolved binding, Active Context, lifecycle, capability, Governance result and concrete handler agree. `Approve` appears only for a specific proposal that requires the current principal's approval.

Table, board, calendar, timeline, canvas and Entity 360 are view modes only when supported by the exact domain contract. Entity 360 remains hidden or explicitly unformed until the multi-entity formation gate passes.

## 7. One Twin Orchestrator plus five bounded platform-agent families

The target platform-agent topology is:

```text
Twin Orchestrator
  ├── Schema Generator
  ├── Schema Orchestrator
  ├── Adaptive Auto-Tuner
  ├── Coworker
  └── Triage
```

Twin is not counted as one of the five worker-agent families. Domain/category agents may exist in addition to these five, but they are projection-scoped agents governed by the same contracts; they do not create parallel Twin, Governance, credential, capability, memory, or execution authorities.

Discovery remains a Product Package/platform capability and service responsibility. If an agent participates in discovery, it is a bounded worker of that capability rather than a sixth platform authority. The current standalone `DiscoveryAgent` must therefore be absorbed behind the Discovery capability contract or explicitly reclassified as a non-authoritative specialist.

### 7.1 Twin Orchestrator

Twin is responsible for:

- grounding intent in a server-assembled Active Context for Twin-led work;
- planning and decomposition;
- selecting and sequencing permitted cognitive agents;
- requesting effective cognitive and Tool Capabilities;
- supervising and correlating Twin-led work;
- explaining proposals, risks, approvals, execution status and reconciled outcomes;
- proposing continuity and memory updates.

Twin does not own:

- the Platform control plane;
- identity, membership, connector credentials or raw provider tokens;
- Governance decisions or human approval;
- unrestricted provider/tool execution;
- canonical Spine writes;
- outcome reconciliation or truth promotion;
- direct memory promotion;
- all workflows or every system execution.

Twin may supervise reconciliation and explain its result. Sync/Pipeline/canonical writers perform and attest reconciliation.

### 7.2 Schema Generator

Schema Generator turns technical source metadata and grounded business context into **candidates**:

- candidate entities, relationships, events, metrics and terminology;
- source-to-canonical field mappings and transforms;
- confidence, duplicate, collision and ambiguity findings;
- evidence and provenance requirements;
- a proposed schema version.

It never activates, publishes, migrates, or writes a canonical schema directly.

### 7.3 Schema Orchestrator

Schema Orchestrator manages the governed schema lifecycle:

```text
discovered
  → generated
  → mapped
  → contextualized
  → validated
  → reviewed
  → approved
  → activated
  → monitored
  → superseded or rolled back
```

It coordinates validation, lineage, source authority, compatibility, review, versioning and rollback plans. Activation and rollback occur only by invoking governed administrative Tool Capabilities through canonical writers.

### 7.4 Adaptive Auto-Tuner

Adaptive Auto-Tuner observes models, prompts, context limits, capability ranking, retries, caching, concurrency, cost, latency, workflows and schema thresholds. Its lifecycle is:

```text
observe → recommend → simulate → canary → govern → apply → monitor → rollback
```

It cannot self-declare risk or modify permissions/canonical truth. Even a policy-preauthorized low-risk change passes Capability Resolver, Governance, evidence, audit and rollback controls.

### 7.5 Coworker

Coworker is bounded by the current principal, role, category, workbench, objective and Active Context. It may gather permitted information, prepare briefs and drafts, maintain work continuity, and submit structured intents or work packages to Twin.

It never receives unrestricted tool access. It may request a governed capability or present its reconciled result only when the exact capability, owner, context, handler, policy and approval state permit it. Provider execution remains with the secret-owning runtime through Capability Resolver, Governance and Hermes/Product Package Orchestrator.

### 7.6 Triage

Triage classifies, deduplicates, enriches, prioritizes and routes user requests, messages, tickets, alerts, incidents, connector failures, agent failures, approvals, schema changes, deployments and discovery signals.

Triage may recommend risk, routing, affected entities, capabilities, agents and whether approval appears necessary. It does not decide `allowed`, `approval_required`, or `blocked`; Governance does. It does not control truth or memory promotion.

## 8. Cognitive and operational capability planes

The platform exposes two explicitly different semantics.

### Cognitive capability

Produces analysis, classification, plans, drafts, candidates, recommendations, simulations or proposals. It cannot itself establish operational truth or authorize a mutation.

### Tool capability

Reads or changes operational state under a typed, versioned contract containing side-effect class, input/output schema, provider/route reference, idempotency, policy, evidence, receipt and reconciliation behavior.

The two planes may share catalog infrastructure, but their records and projections must remain explicitly typed and must never be presented as one undifferentiated “action” list.

The Workbench renders cognitive recommendations separately from executable actions. An unapproved recommendation never appears as an executable Act item.

## 9. Two mandatory truth membranes

### 9.1 Truth Egress

Before evidence, context or data leaves the platform for a model, agent, MCP server, tool, provider or external host, the system enforces tenant, principal, host, field, purpose, lifecycle, policy, freshness, provenance and data-classification limits.

### 9.2 Truth Promotion

No model output, agent claim, provider response, memory item or optimistic client state becomes canonical truth without:

- exact source evidence and provenance;
- entity/relationship resolution;
- Triage classification where applicable;
- Governance and scoped approval where required;
- provider acknowledgement or internal execution evidence;
- reconciliation through Sync/Pipeline/canonical writers;
- audit and continuity updates.

## 10. Required ownership matrix

| Concern                                        | Authoritative owner                           | Explicit non-owner                                         |
| ---------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------- |
| Identity, membership, tenant/workspace binding | One Auth + tenant authority                   | apps/web, apps/platform, agents, browser headers           |
| Provider credentials                           | Host connector authority / approved vault     | One Access UI, Workbench, Twin, agents, projection records |
| Connection projection and grants               | Platform connector/capability contracts       | donor apps, local component state                          |
| Canonical business truth                       | Business Context / governed Spine writers     | Twin, agents, memory, UI                                   |
| Memory                                         | Platform Memory with governed promotion       | host repositories, Twin, Triage                            |
| Projection composition                         | Projection Engine                             | browser registry fallback                                  |
| Capability definition and resolution           | Capability Management / Resolver              | models, donor bindings, UI buttons                         |
| Execution decision                             | Governance                                    | Twin, Triage, agent confidence                             |
| Approval                                       | Authorized human or explicit policy artifact  | AI principal for human-required actions                    |
| Execution coordination                         | Hermes / Product Package Orchestrator         | Twin as unrestricted executor                              |
| Provider execution                             | Secret-owning host/connector/provider runtime | browser, Twin, donor component                             |
| Outcome reconciliation                         | Sync / Pipeline / canonical writers           | client optimistic state, Twin                              |
| Platform management presentation               | `apps/platform` / Platform MFE                | canonical backend ownership                                |

## 11. Current implementation reality at audited commit

Audited product checkout:

```text
branch: codex/end-state-projection-runtime
commit: 438a9a7bf9b0a5ebe6c4d6683fc5bbf771800808
actual upstream main reviewed separately: 99e3250b1950afda469814f3b51b85346f459d2f
```

The audited branch is not based on the current upstream main; no product code is changed by this document.

| Area                             | Current evidence                                                                                                                                                                        | Verdict                                                                                                                                                     |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Declared platform-agent topology | `packages/spine-schema/src/tenant-schema.ts` declares Twin + Schema Generator + Schema Orchestrator + Auto-Tuner + Coworker + Triage.                                                   | Target names exist as metadata, not as one integrated runtime.                                                                                              |
| Agent SDK runtime                | `services/iw-agent-runtime` registers/configures Twin + Discovery + one combined Schema Agent + Triage + Coworker + Auto-Tuner Durable Object classes.                                  | This is repository configuration, not live deployment proof; it does not match the declared one-plus-five topology, and Twin does not orchestrate the five. |
| Legacy Twin worker               | `services/twin-orchestrator` runs a five-minute Customer Zero loop, trusts/defaults tenant headers, fabricates an Admin actor and can auto-route directly to an act queue.              | Conflicts with One Auth, Governance and the bounded Twin contract.                                                                                          |
| Intelligence Twin                | `services/intelligence/src/agents/specialized/twin-orchestrator.ts` is another Twin that can call external MCP directly and contains a fallback credential.                             | Parallel Twin and direct execution/credential violation.                                                                                                    |
| Triage implementations           | Agent SDK Triage, Intelligence Triage, Knowledge triage and other triage-like flows coexist. Intelligence Triage can label its own result approved.                                     | Triage authority and contract are not consolidated.                                                                                                         |
| Agent registry                   | `services/agent-registry` initializes Triage, Twin, Hermes and System defaults, permits wildcard CORS, uses a default tenant and has no visible One Auth enforcement.                   | Registry is neither the one-plus-five contract nor a safe runtime authority.                                                                                |
| Gateway routing                  | `/api/v1/cognitive/twin` routes to `iw-agent-runtime`; `/api/v1/agents` routes to Intelligence; a `TWIN_ORCHESTRATOR` service binding is provisioned but unused by Gateway.             | Split control path.                                                                                                                                         |
| Direct Agent SDK path            | `/agents/*` is routed before the Hono middleware in `iw-agent-runtime`.                                                                                                                 | It bypasses this worker's repo-visible JWT/tenant middleware; no equivalent local authorization gate is proven.                                             |
| Platform Agents UI               | `apps/platform/app/(shell)/agents/page.tsx` statically declares seven core agents, eighteen domain Twins and subagents and fabricates a “Fleet Active” state.                           | Presentation is disconnected from runtime registry, deployment, health and Governance evidence.                                                             |
| Projection inventory             | The registry declares 18 IDs, 222 hand-written base views and 219 donor-catalog rows. `completeProjectionManifest` appends 94 catalog-only paths, producing 316 manifest/policy routes. | This is a route and policy inventory, not 316 implemented views. The completion helper mechanically expands runtime eligibility from catalog metadata.      |
| Projection bindings              | Exactly one of those 316 routes, `sales.pipeline`, has a reviewed runtime adapter with immutable donor provenance in the audited branch.                                                | View/agent/workflow completeness is not implemented. The other 315 routes must remain unavailable until individually reviewed and bound.                    |
| Binding enforcement              | Projection Engine assembles entities before React checks for the exact reviewed donor adapter.                                                                                          | An authorized but unbound route can read Spine and only then render “adapter unavailable”; the binding gate must move before all Spine/provider reads.      |
| Industry projection              | Gateway emits empty `industryRules` and the server overlay uses `industryScope: "all_authenticated"`.                                                                                   | Role × department is partially represented; industry-specific projection and execution policy are not implemented.                                          |
| One Access / connector runtime   | `apps/one-access` connector and marketplace APIs still return mock catalogs, while `apps/web` retains direct OAuth token persistence and browser `localStorage` auth.                   | The inherited One Access/connection model is target state, not production completion; raw credential and competing-auth seams still require retirement.     |

The root cause is **parallel scaffolding without a single versioned authority and call graph**. Schemas, static UIs, agent workers, intelligence agents, the metadata registry and the legacy Twin were added independently. Similar names created an appearance of completion while routing, identity, authority, execution and reconciliation remained different.

## 12. Required consolidation and landing sequence

Do not patch the currently audited branch in place. First reconstruct the implementation branch on current upstream `main` and preserve only reviewed commits.

1. **Land this as a versioned architecture amendment.** Keep v2.2 authoritative; add a focused `TWIN_AND_AGENT_RUNTIME.md` or architecture v2.3 change that freezes the one-plus-five topology and the two capability planes.
2. **Create one canonical agent contract package.** Define agent IDs, cognitive/tool capability declarations, input/output schemas, authority, context, lifecycle, evidence, receipt and health contracts.
3. **Choose one canonical runtime.** `services/iw-agent-runtime` is the leading consolidation candidate, not a runtime designated by v2.2. Select it only after an explicit ingress, tenancy, identity, storage, agent-call-graph and migration review. If selected, split Schema Generator and Schema Orchestrator, absorb/reclassify Discovery, and make Twin invoke bounded agents through typed internal ports.
4. **Retire parallel authorities.** Remove or turn the legacy `services/twin-orchestrator` and Intelligence Twin into compatibility adapters only after their safe behavior is migrated. Eliminate fallback secrets, hard-coded Customer Zero/Admin identity and direct act queues.
5. **Close ingress.** Route all agent/Twin requests through Gateway after One Auth. Ensure `/agents/*` cannot bypass the same trusted identity, tenant, workspace, host, role and policy checks.
6. **Separate registry from runtime.** Agent Registry owns versioned metadata, activation, deployment and health; it does not execute, govern or write truth. Its tenant context is always trusted and explicit.
7. **Implement the five bounded agents.** Each agent must be independently testable, tenant-isolated, context-bounded and incapable of self-approval, raw credential access or canonical writes.
8. **Wire Governance and execution.** Twin/agents emit cognitive results or proposals. Governance decides. Hermes/Product Package Orchestrator coordinates the authorized Tool Capability invocation. The secret-owning host, connector, provider or internal service executes. Reconciliation returns a signed receipt before projection refresh.
9. **Replace the static Platform fleet.** `apps/platform` reads the authoritative registry/runtime/health/receipt APIs and renders honest unavailable, unconfigured, degraded, pending, active, paused and failed states.
10. **Bind agents to accepted domain views.** A projection view exposes only server-resolved agent/cognitive/tool bindings valid for the current role, department, industry, entity, work, lifecycle, phase, connection health and policy. No manifest badge enables execution.
11. **Add cross-host acceptance gates.** Prove identical shared runtime behavior across all retained host audiences while Work projections, agent availability and capabilities vary only by trusted context.
12. **Remove completion theater.** A route, label, declared agent, build, HTTP 200 or mock card never counts as complete without a working authenticated call, bounded context, Governance result, receipt, reconciliation and honest UI state.

## 13. Non-negotiable acceptance tests

- Exactly one canonical Twin runtime is reachable through Gateway.
- Exactly five platform-agent family IDs resolve: Schema Generator, Schema Orchestrator, Adaptive Auto-Tuner, Coworker and Triage.
- Category/domain agents cannot bypass Twin for Twin-led work, and direct Tool Capability paths remain legal without Twin when policy permits.
- Missing or malformed One Auth context, tenant/workspace, exact host audience, agent activation, capability version, connection health or policy fails before any agent, model, provider, memory or Spine access.
- Twin and every agent reject direct credential input and cannot read raw provider secrets.
- Twin, Triage and every agent fail tests that attempt self-approval, direct provider mutation, direct canonical write, direct memory promotion or forged execution success.
- Schema Generator emits candidates only.
- Schema Orchestrator activation and rollback require governed administrative Tool Capabilities and receipts.
- Auto-Tuner changes require explicit policy, simulation/canary evidence, audit and rollback.
- Coworker is constrained by the current role, projection, objective, owner and Active Context.
- Triage recommendations cannot determine the Governance result.
- Cognitive recommendations and executable actions remain visually and semantically distinct.
- Tool execution produces evidence and a receipt; canonical state changes only after reconciliation.
- Platform Agents UI renders live registry, activation, health, version and receipt data—never static “active” claims.
- Each accepted domain view has exact versioned Skills, Agents, Workflows, Pipelines, mappings and Tool Capability bindings; unbound routes perform zero Spine or provider reads and render honestly unavailable.

## 14. Supersession rules

This document deliberately rejects the following historical statements:

- “Twin is the Platform control plane.”
- “Only Twin may coordinate every execution.”
- “Twin reconciles directly into Spine or promotes memory.”
- “Triage controls approval or truth promotion.”
- “Schema Orchestrator directly activates schemas.”
- “Low-risk means Auto-Tuner may bypass Governance.”
- “AI agents may grant human-required approval.”
- “Only three shared runtime capabilities exist.”
- “Platform repo owns all backend authorities.”
- “One Access owns host provider credentials.”
- “Every request must synchronously traverse all three MFEs.”
- “A fixed global OODA bar is the canonical interaction model.”
- “Entity 360 exists on day one because a route or tab is present.”
- “The twelve department keys replace registered host/projection authorities.”
- “A provider response or ActionReceipt is canonical business truth before reconciliation.”
- “Canonical Spine truth is written directly to D1 by Twin.”
- “Four operational projection authorities may be deleted because marketing routes overlap.”
- “14 domains / 174 views / static agent counts prove product completeness.”

The accepted concise model is:

> **One Access binds identity and authority. Onboarding activates configuration. Platform services own shared governed capabilities. Projection Engine assembles the work surface. Twin plans and supervises Twin-led cognitive work. The five bounded platform-agent families produce proposals, classifications, recommendations and prepared work. Governance authorizes. Capability Resolver selects the typed operation. Hermes or the Product Package Orchestrator coordinates execution. The secret-owning host or provider executes. Sync/Pipeline/canonical writers reconcile. Spine records verified truth. Continuity and Memory update only through governed promotion.**

## 15. Disposition of the Master Execution Blueprint attachment

Source: `8ba984b2-603a-467b-8470-a55ede702632/pasted-text.txt`, 238 lines, SHA-256 `f72adfe0e828a0521518fb45f4e1c68324be704a23d43f5e5a3ac553c57d39b5`.

| Attachment lines | Disposition            | Canonical reading                                                                                                                                                                                                                                                                                                |
| ---------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 9–43             | Accept with correction | Three reusable MFEs are shared UI compositions. Initial activation, reconfiguration and steady-state work are separate paths; not every request traverses every MFE. The referenced `apps/ops` owner does not exist in the audited checkout; operational hosts currently project through the shared web runtime. |
| 45–57            | Target-state only      | App names and routes are proposed deployment ownership. `apps/one-access` is not proven to own all auth/connector/discovery/marketplace routes, and `apps/platform` renders the control board but does not own Platform Backend authorities.                                                                     |
| 59–74            | Accept with correction | Connection projections are secret-free. Identity providers are not assumed credential vaults, and Twin does not directly invoke provider mutations.                                                                                                                                                              |
| 76–98            | Accept with correction | One Twin plus five bounded platform-agent families is the target topology. Twin is not the central Platform control plane.                                                                                                                                                                                       |
| 100–123          | Accept with correction | The collaboration flow is valid until approval/execution. Governance validates approval; a governed administrative Tool Capability and canonical writer activate schema; Twin never writes canonical D1 truth.                                                                                                   |
| 125–143          | Accept with correction | Cognitive and Tool Capability semantics remain separately typed. Provider output is evidence or source state, not automatic canonical truth.                                                                                                                                                                     |
| 145–149          | Accept with correction | Truth Egress and Truth Promotion are required. Human approval is conditional on the Governance decision, and Triage does not own promotion.                                                                                                                                                                      |
| 151–168          | Accept with correction | OODA semantics map to governed capabilities. A receipt proves an execution event; reconciled state establishes canonical business truth.                                                                                                                                                                         |
| 170–184          | Accept with correction | Platform owns canonical IntegrateWise Memory. First-party UI owns ephemeral/bounded noncanonical state; external hosts retain host-local state without silently promoting it into IntegrateWise truth.                                                                                                           |
| 186–201          | Target-state only      | Context, KPIs, operating surface and Twin/Coworker rail are reusable layout zones. Entity 360 is maturity-gated.                                                                                                                                                                                                 |
| 202–204          | Reject                 | A fixed global OODA bar contradicts the explicit contextual-interaction requirement.                                                                                                                                                                                                                             |
| 206–208          | Target taxonomy only   | Twelve department keys may classify work but do not replace exact host/projection authorities.                                                                                                                                                                                                                   |
| 210–225          | Accept with completion | Common, Work, Platform and Administration are the stable information architecture; the complete v2.2 Platform module inventory remains authoritative.                                                                                                                                                            |
| 227–232          | Target-state only      | Developer, Customer Zero and External are entitlement profiles, not identities or trusted browser roles.                                                                                                                                                                                                         |
| 234–237          | Accept with correction | Governance is mandatory. Triage and Twin are optional participants depending on the path; Hermes/orchestrator coordinates, the secret-owning runtime executes, and writers reconcile.                                                                                                                            |

This attachment therefore has the final verdict **ACCEPT WITH CORRECTIONS**. It expands the product expression but does not supersede architecture v2.2, prior explicit user corrections, or verified executable evidence.

## 16. Evidence index

### Attached requirement sources

| Source                                                 | Integrity                                                                  | Material requirement                                                                                                                                                                                                                           |
| ------------------------------------------------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e5b080f6-a8dd-40e6-bb10-36b2c7d1c212/pasted-text.txt` | SHA-256 `77f10546edb06637201f8844d4942aca6544fff483cea802228781745becf669` | User-approved product promise, shared Common/Work/Platform shape, deep-excavation requirement, host-controlled connectors, and the explicit “save this” request for the Universal Application Model.                                           |
| `92bd0a06-98ff-4061-bcf3-ebd875d59780/pasted-text.txt` | SHA-256 `85c63b19f45022bc8b0974b4dcb7a258b35a6ef40acdaa41183d66cc5f5651a6` | One Twin plus five platform-agent families; cognitive/tool capability planes; truth egress/promotion membranes; and the later bounded execution model that supersedes its own over-broad opening claims.                                       |
| `8ba984b2-603a-467b-8470-a55ede702632/pasted-text.txt` | SHA-256 `f72adfe0e828a0521518fb45f4e1c68324be704a23d43f5e5a3ac553c57d39b5` | Compact Master Execution Blueprint; accepted for three-MFE composition, inherited connections, one-plus-five agent topology, dual capability planes, memory boundary and shared navigation, with the line-addressed corrections in section 15. |

### Canonical architecture comparison

- Upstream commit `99e3250b1950afda469814f3b51b85346f459d2f`, `docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md:50-66`: identity, credentials, truth, memory, projection, capability, Governance, execution and reconciliation ownership.
- The same document at `:89-110`: every frontend shares Auth + Connectors + MCP + Platform.
- The same document at `:114-135`: role/department/industry/entity/subdomain/lifecycle/phase projections and bounded Twin.
- The same document at `:168-197`: mandatory Governance and execution states.
- The same document at `:251-299`: runtime sequence and non-authoritative Twin/agent invariants.

### Audited implementation evidence

- `packages/spine-schema/src/tenant-schema.ts:224-260`: declares the requested Twin plus five names.
- `services/iw-agent-runtime/src/index.ts:1-24` and `services/iw-agent-runtime/wrangler.toml:48-92`: executable runtime instead registers Discovery, one combined Schema Agent, Triage, Coworker and Auto-Tuner.
- `services/iw-agent-runtime/src/index.ts:34-41`: per-user Twin is the only subordinate runtime explicitly resolved by application code; no corresponding Twin-to-five orchestration call graph is present.
- `services/iw-agent-runtime/src/index.ts:50-97` versus `:609-618`: Hono JWT/tenant middleware exists, but `/agents/*` is dispatched before that Hono application.
- `services/gateway/src/index.ts:195-235`: `/api/v1/agents` and `/api/v1/cognitive/twin` target different services.
- `services/gateway/src/index.ts:585-646`: cognitive Twin traffic is rewritten to `iw-agent-runtime`.
- `services/gateway/src/index.ts:140,420`: `TWIN_ORCHESTRATOR` is declared/mapped; no Gateway request path consumes it.
- `services/twin-orchestrator/src/index.ts:72-101,274-330`: legacy endpoints/default identity and the Customer Zero scheduled loop.
- `services/twin-orchestrator/src/proposals.ts:38-83`: direct auto-approval/act-queue path.
- `services/intelligence/src/agents/specialized/twin-orchestrator.ts:179-250`: parallel Twin directly calls external MCP and contains a fallback credential.
- `services/intelligence/src/agents/specialized/triage.ts:76-96`: Intelligence Triage converts its own model result into `approved`.
- `services/agent-registry/src/index.ts:20-166`: incompatible default taxonomy, wildcard CORS and no visible One Auth enforcement.
- `apps/platform/app/(shell)/agents/page.tsx:56-148,470-506`: static seven-agent core inventory and fabricated `Fleet Active (28/28 Agents)` state.

This evidence index describes the audited commits only. It is not deployment proof and does not convert planned interfaces, route names, workers, or UI labels into completed capabilities.
