# SpineWorkspace Live — Git-to-Runtime Conformance Program

**Status:** Active implementation-validation program; not architecture canon and not proof of runtime conformance.  
**Scope:** Repository implementation, deployed services, integrations, state planes, and end-to-end runtime behavior.  
**Canonical authority:** `spineworkspace-locked-canon.md` (v2 — Final Canonical Architecture; supersedes v1, preserved as `spineworkspace-locked-canon-v1.md`). This program validates implementation against that canon; it must not expand or reinterpret the canon merely to accommodate existing code.

#[[file:spineworkspace-locked-canon.md]]

## Purpose

The SpineWorkspace architecture is substantially frozen. The implementation is not considered canon-compliant, production-ready, or generally available until concrete Git and runtime evidence proves the frozen architecture end to end.

> **Architecture completeness is not production readiness. Documented boundaries are not enforced boundaries. Code presence is not runtime proof.**

The active objective is to turn the frozen architecture into a continuously verified runtime while integrating OmniRoute without creating another competing context, memory, governance, or execution layer.

## Evidence-source distinction

Never combine evidence from different repositories, commits, deployments, or environments as if they described one runtime.

### Local validation target captured 2026-09-11

```text
Logical repository: spineworkspace/spineworkspace-live
Branch: main
Git SHA: d4203efaf9997c5162d374a330febd295a58046f
Commit: Merge pull request #168 from spineworkspace/gaps/wave2-continuity-agent-planes
Commit timestamp: 2026-09-11T17:21:21+05:30
Deployment SHA: UNVERIFIED
Runtime environment: UNVERIFIED
```

### User-audited comparison baseline

```text
Repository: NirmalPrinceJ/spineworkspace-live-7d
Reported SHA: 39d4807
Reported commit: docs: freeze canonical SpineWorkspace architecture and release model
Reported freeze date: 2026-08-01
```

The comparison baseline supplies useful hypotheses and historical evidence, including materially present Loader, Normalizer, Spine, Projection, Workbench, lifecycle, capability, governance, Hermes, and testing surfaces. It is **not proof** that the local target or any deployed environment has identical code or behavior.

Re-run every implementation and runtime claim against the exact local/deployment SHA before assigning a passing status. In particular, the reported absence of OmniRoute integration in the comparison repository does not establish its presence or absence in the newer local target.

## Claim and maturity vocabulary

Use only these evidence-qualified states:

1. **Documented** — architecture or contract exists in current documentation.
2. **Code present** — implementation surface exists at the exact audited SHA.
3. **Statically verified** — build, type, schema, dependency, or architecture checks pass.
4. **Runtime verified** — behavior is demonstrated in a named environment with traceable evidence.
5. **Production certified** — required positive, negative, failure, recovery, security, and reconciliation scenarios pass under production-like conditions.

Never promote a claim merely because a historical report, archived test result, UI flow, mock route, interface, or deployment script exists.

Until the canonical acceptance test passes, release posture remains:

```text
Customer Zero / Controlled Beta
```

Public GA and production readiness are not established.

## Governing implementation principle

> **SpineWorkspace does not compete with the connected AI/tool ecosystem by rebuilding it. It provides the Spine, business context, continuity, governance, and federation layer that makes the existing ecosystem operate as one connected organizational environment.**

Implementation priority is runtime truth, not additional architectural concepts or unrelated feature breadth.

## Active execution mandate — Account Follow-Up Loop

The architecture center is frozen. The active product milestone is:

> **Account Follow-Up Loop — Controlled Beta Certification**

This milestone narrows the generic two-path acceptance test below to one customer outcome; it does not replace, reorder, or weaken either locked runtime path. Until this milestone passes, platform work must prioritize improving, securing, observing, or certifying this loop. Do not expand model, host, MCP, agent, connector, marketplace, infrastructure-layer, or architecture-document breadth unless it removes a demonstrated blocker or addresses urgent security risk.

### Locked product slice

| Dimension | Controlled-beta target |
|---|---|
| **Buyer** | Account Success operator |
| **Recurring job** | Identify an account needing attention, understand why, complete a governed follow-up, and preserve the verified outcome. |
| **Primary source** | One real CRM connection with a tenant-scoped `ConnectionBinding`. |
| **Workspace** | Spine-backed Account 360 and My Queue. |
| **Initial action** | Create one non-destructive CRM follow-up task. |
| **Verification** | Provider read-after-write, webhook, or scheduled poll followed by reconciliation. |
| **Customer-visible outcome** | The verified task and updated account context appear in Account 360 and My Queue with provenance, approval, execution, evidence/audit, and continuity records. |

GitHub is an acceptable fallback only when it materially accelerates the first certification and the reason is recorded in the evidence package. CRM remains the preferred target because it proves the Account Success wedge, including account identity, ownership, risk/context, follow-up work, and customer-operating continuity.

The base Workbench must remain useful from governed Spine state when model routing is unavailable. AI may explain, prepare, draft, and propose; it must not be required merely to display trustworthy account state, provenance, queue state, approvals, or verified outcomes.

### Mandatory attributable certification trace

Every trace and artifact must bind to one exact release, environment, tenant/workspace, account, principal, proposal, plan version/hash, approval, execution, provider object, reconciliation result, and final projection state.

Release attribution precedes both runtime paths:

```text
Exact Git SHA + source-tree hash
  → Build/package artifact identity
  → Named Customer Zero / test / staging environment
  → Deployed service versions, routes, bindings, migrations, policy/catalog versions
  → Correlated runtime evidence
```

Path A proves the real account context:

```text
Real CRM Source
  → Authorized Connection / tenant-scoped ConnectionBinding
  → Loader
  → Normalizer
  → Entity Resolution
  → Mapping Plane + canonical validation
  → Governance / Promotion Evaluation
  → Spine
  → Account 360 / My Queue projection
```

`Mapping Plane + canonical validation` is an implementation substage between entity resolution and governed promotion; it never replaces the canonical Normalizer, Entity Resolution, Governance / Promotion Evaluation, or Spine writer boundaries.

Path B proves cognition, governed action, verification, and return:

```text
Account Success operator
  → IW-One-Auth
  → Account 360 / My Queue / Gateway
  → SpineWorkspace Runtime (owned vendored OmniRoute fork)
  → IW Business Context Spine Tools
  → External Canonical Spine / IQ governed context assembly
  → Governed Evidence Bundle / ActiveContextBundle returns to Runtime
  → Runtime-selected Model / Agent
  → Twin Proposal
  → Capability Fabric
  → Plan Builder / Draft ExecutionPlan
  → Governance / approval of that exact plan version
  → Approved Immutable / Versioned ExecutionPlan
  → Hermes
  → Runtime Adapter / Tool
  → External CRM Provider / System
  → Provider acknowledgement
  → Verification by webhook, poll, or read-after-write
  → Reconciliation
  → Loader
  → Normalizer
  → Governed Promotion Evaluation
  → Spine
  → Continuity + audit/evidence record
  → Account 360 / My Queue refresh
```

The Runtime Adapter / Tool and External CRM Provider / System remain separate nodes. Provider acknowledgement is dispatch evidence only:

```text
Provider ACK ≠ Verified outcome
```

The Workbench may show `submitted` or `verification pending` after acknowledgement. It may show `completed` only after independent observation and reconciliation establish the intended provider state and the governed return path updates Spine.

### Release evidence manifest

Before customer-workflow testing, create a machine-verifiable, sanitized release manifest containing:

- Git commit SHA and source-tree hash.
- Build/package artifact identity and digest.
- Environment name and region.
- Deployment timestamp and operator identity.
- Deployed Worker/application/service versions.
- Routes/domains and internal service-binding inventory.
- Applied Canon/database migration versions.
- D1, Neon, R2, KV, Queue, Durable Object, and other binding names plus environment associations—never secret values.
- Enabled feature flags and policy, capability-catalog, connector, and provider-configuration versions.
- Auth issuer/audience and supported binding/grant types without credentials.
- Endpoint and dependency health evidence.
- Exact test commands/results and skipped-test classification.
- E2E probe identifiers, correlation/trace IDs, and redacted trace references.
- Rollback target, procedure, and exercised result.

No claim may inherit deployment evidence from another SHA, artifact, repository, environment, or historical report.

### Security and binding entry gates

Before production-like CRM data enters the certification environment:

- Rotate known exposed or credential-shaped literals through the approved secret-management workflow; never place replacement values in Git, evidence, logs, or chat.
- Demonstrate redaction in application logs, Worker errors, telemetry, queue/DLQ payloads, provider errors, and audit records.
- Prove required bindings for the CRM connector, Gateway, Loader/Pipeline, Spine, Governance, Hermes, Runtime Adapter, verification/reconciliation worker, and Workbench in the selected environment.
- Derive tenant, workspace, principal, role, and grants from validated identity and policy context. Inbound headers may not override JWT-derived scope.
- Classify CRM follow-up creation as a low-risk but still policy-governed capability.
- Require the exact plan version/hash to bind target account, task content, owner, due date, execution route, policy reference, idempotency key, and verification criteria. Material mutation invalidates approval.
- Expose business operations only through IW Business Context Spine Tools; prohibit raw D1, KV, vector, provider-schema, or direct-storage tools from bypassing the semantic and governance boundaries.
- Keep Continuity Bridge as federation, MCP Pool as MCP metadata/manifests/health/routing, and Capability Fabric as the enterprise capability resolver. No process-local or duplicate catalog may become certification authority.
- Authenticate and authorize every mutation boundary; explicitly exclude or remediate legacy, optional-auth, direct-D1, scratch, and unbound runtime paths.

A blocker may be explicitly excluded from the first slice only when the exclusion is documented, enforced in the deployed environment, and cannot bypass a mandatory path or security boundary.

### Stage proof requirements

#### Connect → Understand

Use one controlled CRM account with a known external source ID. Evidence must prove:

- The authorized connection is tenant/workspace scoped and revocable.
- The external source ID resolves to exactly one canonical Account, or ambiguity fails safely and is recorded.
- Initial/incremental sync, duplicate input, reconnect, stale input, partial sync, and replay behavior are observable.
- Canonical account, owner, source freshness, and provenance are visible in Account 360.
- My Queue contains a real traceable signal or work item; fixture-only and UI-simulated state do not pass.
- The operator can identify why attention is needed from source-linked evidence.
- Account 360 and My Queue read Spine-backed projections and do not become parallel truth stores.

#### Decide → Act

Twin's initial role is bounded to governed preparation and proposal:

```text
Governed account evidence
  → Evidence-backed suggestion
  → Twin Proposal
  → Capability Fabric
  → Plan Builder / Draft ExecutionPlan
  → Governance / approval of that exact plan version
  → Approved Immutable / Versioned ExecutionPlan
  → Hermes
  → Runtime Adapter / Tool
  → External CRM Provider / System
```

Governance must bind approval to the exact plan content and version/hash. Twin cannot execute, Hermes cannot authorize or semantically resolve the capability, and the Runtime Adapter cannot dispatch an unapproved, modified, stale, expired, cross-tenant, or policy-denied plan.

#### Verify → Remember

After dispatch, evidence must prove:

```text
External CRM Provider / System
  → Provider task ID / acknowledgement
  → Verification by webhook, poll, or read-after-write
  → Reconciliation
  → Loader
  → Normalizer
  → Governed Promotion Evaluation
  → Spine
  → Continuity + audit/evidence record
  → Account 360 / My Queue refresh
```

The final user-visible state must identify the account, assigned owner, provider object, verification time, and continuity rationale. If verification is incomplete or ambiguous, the honest state is `submitted`, `uncertain`, or `verification pending`—never false completion.

### Controlled-beta acceptance matrix

| Scenario | Required system behavior | Required certification evidence |
|---|---|---|
| Valid follow-up creation | Create one task for the intended account and owner, then mark complete only after reconciliation. | Provider object ID, request/correlation IDs, verification observation, reconciled Spine record, refreshed Workbench. |
| Unauthorized user | Deny before capability execution. | Policy decision, denied audit event, and proof of no provider call. |
| Unapproved action | Keep proposal/plan pending and do not dispatch. | Plan/approval state plus proof of no Hermes provider invocation. |
| Stale or changed plan | Reject changed, expired, or hash/version-mismatched content. | Version/hash mismatch event and proof of no dispatch. |
| Duplicate dispatch | Produce one logical external task for one idempotency key. | One provider task or deterministic duplicate resolution plus canonical idempotency record. |
| Timeout | Enter uncertain/pending-verification state rather than false success. | Timeout classification, retry/recovery record, and eventual reconciliation result. |
| Non-2xx provider response | Preserve actionable redacted failure and do not report success. | Provider failure record and retry/compensation policy outcome. |
| Ambiguous provider outcome | Enter reconciliation-required state until independently resolved. | Poll/webhook/read-after-write observations and terminal resolution. |
| Replay or duplicate webhook | Do not create a duplicate canonical outcome. | Event identity, deduplication/idempotency decision, and resulting canonical record. |
| Cross-tenant attempt | Prevent Tenant B from reading or acting on Tenant A context or provider objects. | Denied trace and proof of zero cross-tenant reads, writes, or provider calls. |
| Reconciliation recovery | Safely converge after a temporary provider or platform outage. | Retry/recovery trace and final reconciled projection. |
| Continuity handoff | Show correct rationale and open/completed state to an authorized later session or user. | Context-bundle reference, work state, timeline, provenance, and audit/evidence records. |

Passing the happy path alone is insufficient. Every row requires positive or negative runtime evidence tied to the same attributable release family and named environment.

### Milestone completion gate

**Account Follow-Up Loop — Controlled Beta Certification** is complete only when all conditions hold:

- One real authorized CRM source and tenant-scoped `ConnectionBinding` are used.
- One real Account is ingested, normalized, entity-resolved, governed, and rendered from Spine in Account 360.
- My Queue shows real traceable work or a signal for that account.
- IW Business Context Spine Tools return a governed Evidence Bundle / ActiveContextBundle with provenance and scope.
- Twin creates an evidence-backed proposal but does not execute.
- A Human approves the exact draft plan version, content, and hash, producing the Approved Immutable / Versioned ExecutionPlan that Hermes receives.
- Hermes coordinates one real non-destructive CRM follow-up action through an authorized Runtime Adapter.
- The provider outcome is independently observed and reconciled; acknowledgement alone is not accepted.
- Spine, continuity, evidence/audit history, Account 360, and My Queue converge on the verified outcome.
- Every acceptance-matrix scenario passes with correlated, sanitized evidence.
- Every assertion maps to the exact Git SHA, artifact, deployment, configuration version, tenant/workspace, and trace.

Until all conditions pass, status remains `Customer Zero / Controlled Beta`; this milestone does not establish general availability or production certification.

### Final operating rule

For every proposed platform change, ask:

> **Does this improve, secure, or certify the Account Follow-Up Loop?**

If no, defer it unless it is urgent security remediation. Progress is measured by one repeatable customer outcome—connect, understand, decide, act, verify, and remember—not by component count, model/provider breadth, agent count, MCP catalog size, or additional architecture documents.

## Single canonical acceptance test — two joined paths, one loop

The next stage has one controlling acceptance test composed of both locked runtime paths. They must share one tenant/workspace, one real business scenario, one authoritative Spine, and correlated evidence; proving either path alone is insufficient.

### Path A — reality ingestion

```text
REAL EXTERNAL SOURCE
        ↓
AUTHORIZED CONNECTION
        ↓
LOADER
        ↓
NORMALIZER
        ↓
ENTITY RESOLUTION
        ↓
GOVERNANCE / PROMOTION EVALUATION
        ↓
SPINE
        ↓
PROJECTION / WORKBENCH HYDRATION
```

### Path B — cognition, execution, and mandatory return

```text
REAL HUMAN / AUTHORIZED HOST
        ↓
IW-ONE-AUTH
        ↓
WORKBENCH / GATEWAY
        ↓
SPINEWORKSPACE RUNTIME (OWNED VENDORED OMNIROUTE FORK)
        ↓
IW BUSINESS CONTEXT SPINE TOOLS
        ↓
EXTERNAL CANONICAL SPINE / IQ GOVERNED CONTEXT ASSEMBLY
        ↓
GOVERNED EVIDENCE BUNDLE RETURNS TO RUNTIME
        ↓
RUNTIME-SELECTED MODEL / AGENT
        ↓
TWIN PROPOSAL
        ↓
CAPABILITY FABRIC
        ↓
Plan Builder / Draft ExecutionPlan
        ↓
Governance / approval of that exact plan version
        ↓
Approved Immutable / Versioned ExecutionPlan
        ↓
HERMES
        ↓
RUNTIME ADAPTER / TOOL
        ↓
REAL EXTERNAL SYSTEM / EXECUTION PROVIDER
        ↓
VERIFICATION
        ↓
RECONCILIATION
        ↓
LOADER
        ↓
NORMALIZER
        ↓
GOVERNED PROMOTION EVALUATION
        ↓
SPINE
        ↓
PROJECTION INVALIDATION / WORKBENCH REHYDRATION
```

A pass requires coherent correlated traces across both paths, including the mandatory return from changed external reality to refreshed Spine-backed Workbench state. Separate component demos, discovery results, model/tool responses, transport success, or independent traces do not constitute an end-to-end pass.

Start with exactly one real source connector, one real business scenario, one consequential governed action, and one real execution provider. Add a second connector only if needed to prove federation or reconciliation. Do not scale connector, agent, model, or marketplace breadth before both paths pass as one loop.

## Mandatory conformance gates

The running implementation must prove all gates from the canon:

1. **Spine authority** — canonical business context is owned only by Spine.
2. **Canonical ingestion** — operational state follows `External Source → Authorized Connection → Loader → Normalizer → Entity Resolution → Governance / Promotion Evaluation → Spine → Projection / Workbench`; no stage or governed writer may be bypassed.
3. **Unified continuity** — Human, Organization, and AI continuity are governed scopes of one Spine.
4. **OmniRoute reuse** — existing generic model, agent, provider, and MCP routing is leveraged rather than recreated.
5. **Federated connectivity** — MCP Pool federates only MCP source-registration metadata, manifests, health, and routing/invocation metadata; the enterprise/Spine registry owns canonical capability identity, and Capability Fabric performs enterprise capability resolution.
6. **Semantic Spine interface** — IW Spine Tools expose business meaning, never storage implementation.
7. **Continuity Bridge boundary** — the Bridge exchanges governed context, capabilities, normalized results, and continuity but never owns or durably preserves canonical continuity; persistence requires governed Spine writers.
8. **Provider-independent capabilities** — enterprise capability identities and plane classification are independent of provider sources.
9. **Execution responsibility** — Twin proposes; Capability Fabric resolves; Plan Builder drafts the exact ExecutionPlan version; the Governance / approval of that exact plan version gate authorizes that draft; the approved immutable/versioned ExecutionPlan gates Hermes; Hermes coordinates; Runtime Adapters/tools execute.
10. **Governed promotion and provenance** — cognitive-to-operational promotion uses approval, immutable provenance, and spawn-not-transform semantics.
11. **Closed outcome loop** — every meaningful execution outcome follows `External Provider / System → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection / Workbench refresh`; transport success alone never establishes truth.
12. **Existing ecosystem first** — usable models, agents, MCPs, workflows, gstack capabilities, extensions, superpowers, provider APIs, and runtimes are reused or federated.

Every gate needs positive and negative evidence. The absence of a known violation is not a pass.

## Phase 1 — Establish an exact Git-to-runtime baseline (P0)

Capture a machine-verifiable manifest before testing behavior:

```text
repository and remote
git branch and SHA
submodule/package/workspace SHAs
deployment SHA and artifact digest
environment name and region
service inventory and versions
routes and public/internal endpoints
database/schema migration versions
queues, workflows, schedules, and consumers
object/blob/cache/vector stores
MCP endpoints and manifests
auth issuer, audience, grants, and binding types
secret/binding names (never secret values)
AI providers and configured access modes
OmniRoute version, endpoint, routes, and health
connector/provider bindings
observability backend and sampling policy
```

Required baseline checks:

- Demonstrate that the deployed artifact maps to the audited Git SHA.
- Prove service, queue, database, storage, auth, MCP, and provider health.
- Identify mocked, simulated, demo, fallback, local-only, and disabled paths.
- Identify configuration drift between local, preview, staging, and production-like environments.
- Classify EC2/SpineSpace explicitly as development/build/test, auxiliary runtime, or customer-controlled execution. It must not become a second source of truth or an accidental core platform layer.
- Confirm long-running organizational execution is server-side; a Mac or developer workstation may be a thin control/development surface but not a required execution host.

## Phase 2 — Prove source-to-Spine-to-Workbench (P0)

For one real connector:

```text
External Source
→ Authorized Connection (Connect → Authenticate → Discover → Consent / authorize → Bind)
→ Loader
→ Normalizer
→ Entity Resolution
→ Governance / Promotion Evaluation
→ Spine
→ Projection / Workbench
```

Evidence must show:

- Discovery is real, not a timer, animation, hard-coded count, fixture, or mocked response.
- Discovery and non-consequential results directly establish neither canonical Spine truth nor canonical continuity; persistence requires a governed cognitive writer with provenance and never a direct Spine write.
- Credentials remain within their authorization boundary; no secret or provider session is copied.
- Loader retry, idempotency, batching/incremental semantics, provenance, and failure behavior are observable.
- Normalizer emits canonical provider-independent meaning.
- Entity resolution is deterministic or records explainable confidence/ambiguity.
- Only governed Spine writers, after promotion evaluation, can establish canonical operational state.
- Projection reads Spine-owned state and Workbench does not become a parallel store.
- Reconnect, duplicate webhook/event, stale source, partial failure, and replay behavior are tested.

## Phase 3 — Prove Spine Tools and OmniRoute integration (P0)

Required request/context boundary:

```text
SpineWorkspace Runtime (owned vendored OmniRoute fork)
   ↓
Authorized customer catalog / IW Business Context Spine Tools
   ↓
External Canonical Spine / IQ governed context assembly
   ↓
Governed Evidence Bundle returns to the Runtime
   ↓
Runtime-selected Model / Agent
   ↓
Twin Proposal
```

Spine Tools, agents, model/MCP routing, and the curated catalog run inside the owned Runtime. Canonical business truth, continuity, policy/approval/provenance records, and durable governance state remain in the external Spine. Governance—not the Runtime, Spine Tools, or storage layer—is the decision boundary that evaluates policy and authorizes or denies action and promotion. The governed context boundary is `SpineWorkspace Runtime (owned vendored OmniRoute fork) → IW Business Context Spine Tools → External Canonical Spine / IQ governed context assembly → Governed Evidence Bundle returns to Runtime`.

IW Spine Tools must expose business semantics such as:

```text
get_account_context
get_customer_context
get_work_context
get_business_kpi
get_commitments
get_recent_decisions
get_continuity
get_available_capabilities
prepare_action
get_evidence
```

They must not expose storage-oriented contracts such as:

```text
get_d1_row
read_kv
query_vector
get_embedding
read_internal_pipeline_table
```

Prove that:

- The owned SpineWorkspace Runtime uses the vendored OmniRoute fork for existing model/agent/MCP routing; SpineWorkspace does not contain a competing generic router.
- Model selection remains below the business-context layer.
- Governed context is portable across authorized models/agents.
- Truth egress applies tenant, identity, role, purpose, sensitivity, provider, scope, and minimization policy before external cognition sees data.
- Tool responses include evidence/provenance and business binding, not detached provider text.
- The Runtime/OmniRoute substrate does not become canonical memory, business context, policy authority, Loader/Normalizer, or Spine.

### Model routing policy

Model routing should evaluate:

```text
Task
→ Required capability
→ Context length
→ Quality requirement
→ Latency
→ Privacy / sensitivity
→ Availability
→ Cost
→ Subscription / API-key / local availability
→ Tenant policy
→ OmniRoute
→ Model
```

Prove fallback, provider outage, policy denial, context-size, and cost/latency behavior. Do not hard-code one model as the business-context owner.

## Phase 4 — Prove governed execution and closed-loop reconciliation (P0)

Required chain:

```text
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

A successful HTTP/API response is insufficient. Evidence must show the intended provider state exists and the reconciled canonical state is correct.

Prove that:

- Twin cannot directly execute or write canonical truth.
- Capability implementations cannot bypass Governance or mutate Spine directly.
- Governance decisions are identity-, tenant-, role-, scope-, risk-, policy-, evidence-, and authority-aware.
- Governance and any required approval are bound to the exact immutable/versioned ExecutionPlan content that Hermes receives; modified or stale plans fail closed.
- Hermes receives only authorized plans and owns waits, retries, dispatch tracking, and result capture—not semantic resolution or authority.
- Outcome ingestion is idempotent and correlated to proposal, approval, plan, execution, provider result, and canonical records.
- Promotion produces `PROMOTE`, `HOLD`, `REJECT`, or `NO_OP` according to policy.
- Proposal and evidence remain cognitive records; approval spawns linked operational records and never launders origin.
- Failure, timeout, retry, duplicate dispatch, uncertain provider result, compensation, and manual reconciliation paths are tested.

## Phase 5 — Prove host capability federation and continuity (P0/P1)

For each candidate host—initially ChatGPT, Claude, Perplexity, Kiro, and Cursor—establish only what the host legitimately exposes:

```text
tools
MCP servers/resources
agents
skills/plugins/extensions
permissions and scopes
delegable capabilities
non-delegable capabilities
health/freshness
subscription/API constraints
```

Required discovery/binding lifecycle:

```text
Connect host
→ Authenticate / authorize
→ Discover
→ Classify
→ Normalize metadata
→ Suggest
→ Consent
→ Register source
→ Bind authorized consumers
→ Expose authorized capability availability through the Runtime / Capability Fabric
```

This lifecycle ends in authorized availability—not invocation, ingestion, canonical Spine truth, or canonical continuity. Persistence requires a governed writer with provenance and never a direct Spine write.

Invocation must then split explicitly:

```text
Authorized non-consequential read / cognitive request
→ SpineWorkspace Runtime / Continuity Bridge
→ Capability Fabric
→ Authorized source
→ Normalize result
→ Bind result to business context
→ Consumer / Cognitive Evidence
```

This read/cognition path performs no consequential external mutation. Discovery and non-consequential results directly establish neither canonical Spine truth nor canonical continuity; persistence requires a governed cognitive writer with provenance and never a direct Spine write.

```text
Consequential intent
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

Do not copy credentials, clone sessions, scrape undisclosed capability, or assume that a host exposes every capability to third parties.

The target topology is federation:

```text
Hosts / Agents
   ↓
Authorized host connection
   ↓
Discovery + ConnectionBinding
   ↓
SpineWorkspace Runtime MCP metadata / source registry
   ↓
Capability Fabric
   ↓
Authorized capability availability
```

The Runtime registry holds only MCP metadata/source registrations. Canonical capability identity remains enterprise/Spine-owned, and Capability Fabric alone resolves that identity to an authorized source. This is not a new ChatGPT×MCP, Claude×MCP, Kiro×MCP, and Perplexity×MCP N×M matrix, and it is not a shortcut around either locked runtime path.

## Business-context binding requirement

Every result must be bound to canonical business meaning where applicable.

Correct:

```text
Perplexity research
→ Customer: Acme
→ Account: ACME-001
→ Topic: renewal risk
→ Source evidence
→ Cognitive proposal
```

Insufficient:

```text
Perplexity → unbound text
```

The binding must record tenant, workspace, principal/agent, entity/work context, capability, provider source, purpose, evidence, timestamps, confidence, and promotion status as applicable.

## Mandatory authorization and isolation tests (P0)

Prove denial and audit behavior for at least:

```text
Tenant A attempts Tenant B access
User A attempts User B private continuity access
Role A attempts Role B-only action
Agent invokes a restricted capability
AI requests a restricted field
AI requests prohibited truth egress
Unapproved proposal reaches execution
Modified/stale ExecutionPlan reaches Hermes
Expired/revoked ConnectionBinding is invoked
Provider result attempts direct canonical write
Cognitive record attempts type transformation
```

Each scenario must fail closed, emit a traceable policy/audit event, avoid unintended provider or Spine mutation, and disclose no restricted content.

## P1 implementation work after the P0 loop

Only after the controlling E2E path is demonstrably viable:

1. Replace or quarantine mocked/demo routes, simulated discovery, fixture-backed critical paths, and local-only fallbacks.
2. Enforce state-plane ownership for Spine, Knowledge, Memory, Cache, Blobs, Session, Audit, Sync, Configuration, and ephemeral runtime.
3. Find and eliminate forbidden paths such as `UI → database`, `Twin → database`, `Agent → database`, `Capability → direct Spine mutation`, and `Provider → canonical truth`.
4. Certify the initial 8–12 connector candidates incrementally; activate only one or two for the first proof.
5. Verify queues/workflows/workers support long-running server-side execution independent of a developer Mac.
6. Define provider failover, backpressure, retries, timeout, dead-letter, recovery, and reconciliation service levels.
7. Classify EC2/SpineSpace as subordinate infrastructure unless a future explicit canon revision assigns it a product role.

## P2 observability and automated canon enforcement

Produce one distributed trace across the cognition/execution path and correlate its outcome to the reality-ingestion path:

```text
Human / Host
→ IW-One-Auth
→ Workbench / Gateway
→ SpineWorkspace Runtime (owned vendored OmniRoute fork)
→ IW Business Context Spine Tools
→ External Canonical Spine / IQ governed context assembly
→ Governed Evidence Bundle back to Runtime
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

Carry, where applicable:

```text
tenant_id
workspace_id
user_id
principal_id
agent_id
model_id
capability_id
proposal_id
approval_id
execution_plan_id
execution_id
connection_binding_id
correlation_id
trace_id
```

Never log secrets or unrestricted sensitive payloads.

Add automated architecture/conformance checks for:

```text
Twin direct writes
UI direct database/Spine access
ungoverned execution
provider-specific canonical fields
missing tenant/workspace scope
missing authority decision
missing immutable provenance
missing approval/plan linkage
missing verification
missing reconciliation
raw credential/session exchange
unbound cognitive results
```

A canon violation is implementation debt or a release blocker—not an implicit architectural change.

## Evidence package required for each gate

A passing gate should link to sanitized, reproducible evidence:

- Exact repository, branch, SHA, deployment SHA, environment, and timestamp.
- Relevant code paths and contracts.
- Configuration/binding names without secret values.
- Commands or test identifiers and complete pass/fail results.
- Correlated logs/traces with IDs.
- Input, normalized representation, policy decision, execution plan, provider result, reconciliation result, and final Spine/projection state where applicable.
- Positive, negative, failure, retry/recovery, and isolation cases.
- Named owner and unresolved risks.

Use a matrix with one row per gate:

| Gate | Git evidence | Static evidence | Runtime evidence | Negative/failure evidence | Status | Blocker/owner |
|---|---|---|---|---|---|---|
| Spine authority | — | — | — | — | UNVERIFIED | — |
| Canonical ingestion | — | — | — | — | UNVERIFIED | — |
| Unified continuity | — | — | — | — | UNVERIFIED | — |
| OmniRoute reuse | — | — | — | — | UNVERIFIED | — |
| Federated connectivity | — | — | — | — | UNVERIFIED | — |
| Semantic Spine interface | — | — | — | — | UNVERIFIED | — |
| Bridge boundary | — | — | — | — | UNVERIFIED | — |
| Provider-independent capabilities | — | — | — | — | UNVERIFIED | — |
| Execution responsibility | — | — | — | — | UNVERIFIED | — |
| Promotion/provenance | — | — | — | — | UNVERIFIED | — |
| Closed outcome loop | — | — | — | — | UNVERIFIED | — |
| Existing ecosystem first | — | — | — | — | UNVERIFIED | — |

Do not mark a row PASS while any required evidence column is absent.

## Stop/go criteria

### Continue as Customer Zero / Controlled Beta when

- Any mandatory gate remains unverified or failed.
- Deployment SHA cannot be mapped to Git SHA.
- Critical behavior depends on mocks/simulation.
- Isolation, authority, approval, verification, or reconciliation lacks negative testing.
- Either locked path lacks a correlated trace, or the execution outcome is not correlated through the mandatory return to refreshed Spine-backed Workbench state.

### Expand connector/model/agent breadth only when

- The single canonical acceptance test passes in a production-like environment.
- All P0 isolation and authority cases fail closed.
- Outcome verification and reconciliation are repeatable.
- Operational ownership and rollback/recovery are documented and exercised.

### Consider production certification only when

- All 12 conformance gates have complete evidence.
- Required SLO, security, data-governance, disaster-recovery, and operational-readiness criteria are separately satisfied.
- No core path relies on a developer workstation, demo route, simulated discovery, or undocumented manual repair.

## Immediate execution order

```text
1. Inventory exact Git, artifact, deployment, configuration, binding, migration, and rollback state in the release evidence manifest.
2. Close or enforce exclusions for credential, redaction, identity-scope, mutation-authentication, binding, direct-storage, and duplicate-catalog blockers.
3. Select one real CRM connection, one tenant/workspace, one controlled Account, one Account Success operator, and one non-destructive follow-up-task capability.
4. Prove Real CRM Source → Authorized Connection / tenant-scoped ConnectionBinding → Loader → Normalizer → Entity Resolution → Mapping Plane + canonical validation → Governance / Promotion Evaluation → Spine → Account 360 / My Queue.
5. Prove Account Success operator → IW-One-Auth → Account 360 / My Queue / Gateway → SpineWorkspace Runtime (owned vendored OmniRoute fork) → IW Business Context Spine Tools → External Canonical Spine / IQ governed context assembly → Governed Evidence Bundle / ActiveContextBundle returns to Runtime → Runtime-selected Model / Agent → Twin Proposal.
6. Prove Twin Proposal → Capability Fabric → Plan Builder / Draft ExecutionPlan → Governance / approval of that exact plan version → Approved Immutable / Versioned ExecutionPlan → Hermes → Runtime Adapter / Tool → External CRM Provider / System.
7. Prove External CRM Provider / System → acknowledgement → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → continuity + audit/evidence record → Account 360 / My Queue refresh.
8. Run every controlled-beta acceptance-matrix scenario, including tenant isolation, stale-plan denial, duplicate/idempotency, timeout, non-2xx, ambiguity, replay, recovery, and continuity handoff.
9. Package correlated, sanitized evidence and assign PASS, FAIL, or UNVERIFIED to every milestone condition without inheriting claims from another release or environment.
10. Expand connector, host, model, agent, MCP, marketplace, or platform breadth only after this milestone passes, unless urgent security remediation or a demonstrated certification blocker requires it.
```

Do not start unrelated feature expansion before steps 1–9 certify the Account Follow-Up Loop against the locked runtime model.
