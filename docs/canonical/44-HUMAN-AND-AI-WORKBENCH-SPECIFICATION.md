# 44 — Human Workbench and AI (Twin) Workbench Specification

**Class:** Downstream implementation specification. Explains and implements `00`, `07`, `UI-DOCTRINE.md`,
`42-` and the ADRs listed below. It does not redefine architecture.
**Status:** ACTIVE for Parts A and C; Part B naming subject to decision **D-02**.
**Date:** 2026-11-15 · **Describes commit:** `106d59ad` (`dev`)
**Governing decisions:** ADR-2026-08-31-01 (AI Workbench), ADR-2026-09-04-08 (AI bounded operational
sandbox), ADR-2026-09-04-12 (Projection Engine sole composer), ADR-2026-10-07-02 (route assembly),
ADR-2026-11-13-01 (Spine hub / projection spokes; work loop and agent contract), ADR-2026-11-13-05
(role and cross-domain projection), ADR-2026-11-15-02 (reconciliation, PROPOSED).
**Lineage:** archive `06_SPINEWORKSPACE_HUMAN_WORKBENCH_IA.md`, `07_SPINEWORKSPACE_AGENTIC_WORKBENCH_IA.md`
(record S-04). Every area named there is carried below and enumerated in
[`43-WORKBENCH-MASTER-REGISTRY.md`](43-WORKBENCH-MASTER-REGISTRY.md).

Status words in this document: **Verified** (code + test or route evidence cited), **Partial**,
**Disconnected**, **Missing**, **Deprecated**, **Not Assessed** — see `43-` §2.

---

## 0. One runtime, two operating environments

```text
                          SPINE FABRIC (hub — canonical business state)
                                       │
                        Canonical outbox → Projection Engine (sole composer)
                                       │
                         Projection Store → Projection Service
                                       │
                    ┌──────────────────┴──────────────────┐
                    │                                     │
             HUMAN WORKBENCH                        AI WORKBENCH
          (apps/web /workspace/*)        (Twin + Spine Agents; Twin Home in
                    │                     apps/platform /intelligence/twin,
                    │                     Twin facets in apps/web /workspace/twin)
             Human judgment                        Coordination
             Authority                             Delegation
             Relationship                          Governed execution
             Approval                              Monitoring
             Accountability                        Reporting
                    │                                     │
                    └──────────────── SHARED WORK ────────┘
                                       │
                      Governance / Hermes → provider → readback →
                      reconciliation → canonical promotion → audit
```

- One Workbench runtime (`apps/web`) and one shell. Domains, roles and hostnames are projection entry
  points, never separate products (ADR-2026-11-13-05 rule 7).
- One Twin. It adapts to the signed-in user's authorized role, domain, responsibilities, account
  scope, tools, models, goals and business context. Domain coordinators are Spine Agents, not Twins
  (conflict C-05, gap G-48).
- Both environments consume the same authorization (One Access) and business-context contracts.
  Neither reads raw Spine tables; the Twin never writes canonical truth.

---

## Part A — Human Workbench

### A.1 Purpose and boundary

The Human Workbench is the user's operational environment for understanding, deciding on and
progressing Work. It is a projection over shared organizational truth. It is **not** a departmental
database, a second source of truth, an integration console, an AI chat shell, or a set of dashboards.

### A.2 Shell law

| Rule                                                                                                        | Source                                                                 | Status                                                                       |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| One stable shell; fixed left rail; only **Work** adapts by domain/role                                      | `UI-DOCTRINE.md`, ADR-2026-11-13-05                                    | Verified — `SHARED_SHELL_NAV`, `domain-shell-ia.test.ts`                     |
| Navigation is server-resolved; the frontend renders the resolved contract and never branches on a domain id | ADR-2026-11-13-05 rule 5                                               | Partial — 22 literal domain comparisons remain in `apps/web` (G-45 item 5)   |
| A route receives one assembled projection                                                                   | ADR-2026-10-07-02                                                      | Verified for `/workspace/work/*`, `/workspace/twin` (`loadMyWorkProjection`) |
| Top mode bar: Workbench (Application Mode), Table, Canvas, Documents, Graph, Analytics, Automations, Twin   | `WORKBENCH_MODES` in `packages/workbench-config/src/product-routes.ts` | Verified (registration); runtime per mode Not Assessed                       |
| Blank-first: every domain surface renders empty until the user connects or creates live context             | `DOMAIN-SHELL-IA-FULL-PARITY-V2.md`                                    | Verified (lock + tests)                                                      |

**Application Mode** is the `workbench` mode: structured views (tables, boards, timelines, entity
pages, workflow and document views) composed from manifests. **Canvas Mode** is the `canvas` mode:
free composition of canvas blocks over the same projection (12 shared blueprints + 5 per domain). Both
read the same assembled projection; a canvas never becomes a second data plane (ADR-2026-10-24-01
boundary).

### A.3 Information architecture (complete)

The tree merges archive `06` §2, the founder instruction of 2026-11-15 and the code shell. Every leaf is
a registry row in `43-` §4. "Route" is the canonical route in `SHARED_SHELL_ROUTES`.

```text
HUMAN WORKBENCH
├── ORIENTATION
│   ├── Home (Daily Brief)            /workspace/home                 Verified route
│   ├── Today                         → Home Daily Brief section      Partial (no distinct surface; G-50)
│   ├── My Work                       /workspace/my-work              Verified route
│   ├── Inbox                         /workspace/inbox                Verified route
│   ├── Tasks                         /workspace/tasks                Verified route
│   ├── My Queue / Queues             /workspace/queue                Verified route
│   ├── Approvals                     /workspace/approvals            Verified route
│   ├── Notifications                 /workspace/notifications        Verified route
│   ├── Recent Work                   /workspace/recent-work          Verified route
│   └── Favorites                     /workspace/favorites            Verified route
├── COMMUNICATIONS
│   ├── Activity Feed  Email  Calendar  Meetings  Chat  Calls  Shared Documents
│   │                                 /workspace/communications/*     Verified routes (7)
├── PERSONAL
│   ├── Notes  Knowledge  Brainstorming  Activity                     Verified routes (4)
│   └── Saved Views                   /workspace/personal/bookmarks   Partial (bookmarks route; saved-view contract not assessed)
├── ORGANIZATIONAL MEMORY             (no /workspace group; G-50)
│   ├── Knowledge  Decisions  Policies  Processes
│   ├── Meeting Memory  Documents  Work History  Continuity
│   │                                 orgmemory projection manifest (20 views) exists;
│   │                                 reached only as internal host `orgmemory.*`  Disconnected
├── WORK (state lens over the user's Work)
│   ├── Active (ready, in_progress)                 WorkStatus      Partial
│   ├── Waiting (waiting_input)                     WorkStatus      Partial
│   ├── Needs Decision                              — no distinct state; maps to waiting_input  Missing (G-50)
│   ├── Needs Approval (waiting_approval)           WorkStatus      Partial
│   ├── Delegated (delegated_to_twin|agent)         HandoffState    Partial
│   ├── Blocked (blocked)                           WorkStatus      Partial
│   ├── Escalated                                   — no state       Missing (G-50)
│   └── Completed (completed, verified)             WorkStatus      Partial
├── BUSINESS DOMAINS (Work region; server-resolved per role)
│   ├── Sales  Marketing  Account Success  Technical Account Success  Finance  RevOps  … (13 shells; 45- §2)
│   ├── Organization-specific domains → tenant-defined via Configuration Fabric tenant views   Missing
│   └── 13 domain shells × My Work / My Team / My Organization / domain canvases
│                                     /workspace/work/{domain}/…      Verified registration (416 views + 65 canvases)
├── WORK SURFACES (modes)
│   ├── Application Mode (workbench)  Tables · Boards · Timelines · Entity View · Workflow View · Document / Knowledge View
│   └── Canvas Mode (canvas)          12 shared blueprints + 5 domain canvases per domain
├── PLATFORM (permission-gated)       Integrations Manager · Connector Marketplace · Activation Hub ·
│                                     Capability Manager · Pipelines · Observability   → apps/platform
├── ADMINISTRATION (permission-gated) Organizations · Users · Roles · Permissions · Audit · Billing ·
│                                     Deployments · Security                           /admin (tenant admin)
└── PROFILE / SETTINGS                /workspace/profile, /workspace/settings
```

The Work state lens is computed from `WorkStatus` and `HandoffState` in
`packages/spine-schema/src/work.ts`. Adding `needs_decision` and `escalated` is a schema change and
needs its own ADR; until then they are **Missing**, not hidden.

### A.4 Interaction model

```text
USER SEES WORK → CURRENT STATE → CONTEXT → WHAT CHANGED → WHAT NEEDS ATTENTION
→ WHAT THE TWIN RECOMMENDS → WHAT THE HUMAN MUST DECIDE → WHAT HAPPENS NEXT
```

**Primitive affordances** (`38-` §6.2): Store in Spine · Ask Twin · Assign Twin · Approve Twin Action.
**Operating semantics** layered on them (archive `06` §5): Store, Ask, Decide, Approve, Reject,
Redirect, Consult, Delegate, Verify, Continue. Only Approve reaches Hermes and a provider; Ask and open
clicks are read or read-plus-proposal; Assign creates a proposal-only run. Delegation goes through the
governed assignment layer (HandoffState), never a direct agent call from the browser.

### A.5 Active context drawer

Entity · Current State · Related Work · Relevant History · Communications · Decisions · Evidence ·
Policies · Risks · Dependencies · Twin Context. Each is a projection section; the Workbench owns none
of these records. Cross-domain sections come from the Spine hub, never from another domain's
projection (ADR-2026-11-13-05 rule 8).

### A.6 View availability (mandatory vs optional)

| View class                      | Examples                                                                                                                   | When its data source is unavailable                                                                                                                                               |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Mandatory operating view**    | Home, My Work, Tasks, Queue, Approvals, Notifications, Communications group, Work state lens, the domain's My Work landing | Always rendered. Shows `setup-required` (no connection), `unavailable` (source down) or `empty` (connected, no records). Never removed by projection, Auto-Tuning or entitlement. |
| **Domain view**                 | Every My Work / My Team / My Org view in the domain shell                                                                  | Rendered when the role's projection includes it. Coverage-driven label per `PROJECTION-COVERAGE-CANON.md` (e.g. "Account Overview" until "Account 360" is substantiated).         |
| **Optional view**               | Personal canvases, saved views, analytics boards                                                                           | May be hidden by the user or collapsed by Auto-Tuning (with a "What changed" record).                                                                                             |
| **Entitlement-gated view**      | Views with `requiredEntitlements`                                                                                          | Rendered as an upgrade/locked state, never silently dropped (`47-` §4).                                                                                                           |
| **Authorization-withheld view** | Not visible to the role                                                                                                    | Omitted; the composition result records it in `withheld[]` with a reason (`projection-composition.ts`).                                                                           |

### A.7 Acceptance criteria

1. Projects shared Spine state; no departmental copy.
2. Active context is assembled around Work.
3. Role, domain, responsibility and authority change the projection; the shell does not change.
4. AI receives sandbox context, not canonical access.
5. Consequential actions traverse Governance.
6. Communications stay linked to Work.
7. Source outcomes return through reconciliation before the Workbench shows them as done.
8. Published Organizational Memory is visibly distinct from candidates.
9. A documented view never disappears because its source is disconnected (A.6).

---

## Part B — AI Workbench and the Twin operating view

### B.1 Naming

Architecture name: **AI Workbench** (ADR-2026-08-31-01). It hosts the one **Twin** and governed Spine
Agents. "Twin Workbench" — used by the founder brief and by `apps/platform/app/(shell)/twin/page.tsx`
metadata — is treated here as the user-facing label of the AI Workbench as seen by the signed-in
user's Twin, pending **D-02**. It is never a second environment or a per-domain environment.

### B.2 Entry points (as built)

| Surface                           | Route                             | Owner           | Status                                                                                |
| --------------------------------- | --------------------------------- | --------------- | ------------------------------------------------------------------------------------- |
| Twin Home (Platform Agentic Home) | `/intelligence/twin`              | `apps/platform` | Verified route + test (`page.test.tsx`); renders delegation model and work-link state |
| Twin agents                       | `/intelligence/twin/agents`       | `apps/platform` | Verified route                                                                        |
| `/twin`                           | redirects to `/intelligence/twin` | `apps/platform` | Verified                                                                              |
| My Twin (17 facets)               | `/workspace/twin?tab={facet}`     | `apps/web`      | Verified route; `CANONICAL_17_FACETS` in `twin-projection-surface.tsx`                |
| AI Home chat shell                | PR #810 (open)                    | `apps/platform` | Not merged — Not Assessed                                                             |
| Daily Brief                       | `/workspace/home`                 | `apps/web`      | Human surface; not replaced (ADR-2026-11-13-01)                                       |

### B.3 Information architecture (complete)

Archive `07` §2 operating areas, the founder's Twin list, and the 17 code facets. Facets are the
capability/configuration lens; operating areas are what the Twin is doing now.

| Operating area              | Leaves                                                                                           | Code facet(s) / surface                                                                             | Status                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Twin Home**               | Brief, goals and priorities, pending proposals, recent results                                   | `/intelligence/twin`                                                                                | Partial                                  |
| **Current Work**            | Active Work, Assigned Work, Waiting Work, Escalations                                            | facet `workflows` (legacy `active-work`)                                                            | Partial (no Escalations state; G-49)     |
| **Context and Continuity**  | Active Context, Related Entities, Relevant Memory, Communications, Decisions, Policies, Evidence | facets `knowledge`, `memory`, `continuity`, `connected`                                             | Partial                                  |
| **Goals and Priorities**    | Goals, objectives, KPIs in scope                                                                 | `TwinGoal` contract (`@spineworkspace/contracts`)                                                   | Partial                                  |
| **Reasoning / OODA**        | Intent, Orientation, Plan, Alternatives, Recommendation                                          | facet `proposals`                                                                                   | Missing as an inspectable surface (G-49) |
| **Work Allocation**         | Human, Twin, Coworker, Domain Agent, Specialist Agent, Workflow, System                          | facet `handoff`; `HandoffState`                                                                     | Partial                                  |
| **Agent Work**              | Delegated, In Progress, Blocked, Completed, Failed                                               | facet `agents` (legacy `agent-fleet`), `/intelligence/twin/agents`                                  | Partial                                  |
| **Capability Execution**    | Capability, Tool Binding, MCP, API, Workflow, Pipeline, ADK                                      | facets `capability`, `mcp`, `workflows`, `automation`, `skills`, `plugins`, `api-keys`, `ai-models` | Partial                                  |
| **Communication**           | User chat, Slack, Email, Approval request, Agent communication                                   | facet `handoff`; PR #810 chat shell                                                                 | Partial                                  |
| **Evidence / Results**      | Evidence, Receipts, Results, Errors, Reconciliation                                              | facet `executions`                                                                                  | Partial                                  |
| **Exceptions and Recovery** | Missing Context, Ambiguous Outcome, Policy Block, Approval Required, Escalation, Recovery        | facet `governance` (policy block, approval)                                                         | Missing as a grouped surface (G-49)      |

### B.4 Lifecycle

Archive lifecycle mapped to the accepted sixteen-stage loop and the nine `ContinuityRunStage` values
(ADR-2026-11-13-01):

| Archive stage                         | Loop / ContinuityRun stage                                                       |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| Understand, Contextualize             | ingress (stages 1–4, no run) → `intent`, `context_assembly`                      |
| Triage, Allocate, Plan / Propose      | `capability_selection`                                                           |
| Delegate                              | agent dispatch under the agent contract (`packages/types/src/agent-contract.ts`) |
| Execute through governed capabilities | `governance` → `execution` (provider acknowledgement only)                       |
| Verify                                | `outcome` → `verification` → `reconciliation`                                    |
| Report                                | `canonical_refresh`, Twin Home rehydration                                       |
| Adapt                                 | stage 16: next run's intent; Learning Fabric signal (ADR-2026-11-13-02)          |

OODA (Observe → Orient → Decide → Act) runs inside the Twin. HTTP success is not completion.

### B.5 Context boundary

Canonical Spine → Context Assembly → permission, purpose, freshness, relevance → AI operational sandbox
→ Twin. The Twin never queries canonical Spine directly (ADR-2026-09-04-08). Agent memory namespaces may
not be `org_memory`, `personal_memory` or `conversational_memory` (ADR-2026-11-13-01 rule 4).

### B.6 Agent hierarchy, assignment and completion

```text
USER → TWIN (orchestration boundary)
        ├── Coworker      ├── Triage          ├── Domain coordinators (Spine Agents)
        ├── Specialist    ├── Research        ├── Workflow agents
        └── External agents (via MCP / ACP)
```

ACP carries work and context handoff; it never creates authority. Every assignment carries: Work id,
task id, objective, assignee, capability, authority envelope, context reference, constraints,
dependencies, expected outcome, evidence requirement, escalation condition. Every result carries:
status, result, evidence, actions taken, errors, confidence, attribution, timestamp, recommended next
step. The Twin validates results against Work and Spine context before reporting completion.
`disabled`/`retired` agents receive no new assignment (agent contract).

### B.7 Human intervention

The Twin stops and asks when authority is insufficient, policy requires approval, context is
materially ambiguous, risk exceeds threshold, the external outcome is ambiguous, reconciliation fails,
or the judgment is human-owned.

### B.8 Not autonomous truth

Working memory, plans, drafts, temporary context, tool results and workflow state stay in the AI
Workbench. None becomes organizational truth without Triage → Governance → Pipeline promotion.

### B.9 Acceptance criteria

1. One Twin per user session; role-aware, never role-named.
2. Sandbox context only.
3. Twin is the orchestration boundary; agents are bounded workers under the agent contract.
4. ACP is communication, not authority; capabilities are separate from tool implementations.
5. Consequential execution traverses Governance; completion requires verification and
   reconciliation where applicable.
6. Results return to the Twin; Organizational Memory promotion stays outside the Twin.

---

## Part C — Platform lifecycles seen from the Workbench

### C.1 Single authorities (no duplicates)

| Authority                               | Owner (code)                                                                              | Canon                                              | Status                        |
| --------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------- |
| One Auth (product login)                | Neon Auth via `services/gateway/src/lib/jwt.ts`                                           | ADR-2026-11-03-01; Descope = host-credential scope | Verified (ADR evidence)       |
| One Access                              | `services/one-access`, gateway principal resolution                                       | `docs/canon/ACCESS_AND_PROFILES.md`, `29-`         | Not Assessed here             |
| Gateway                                 | `services/gateway`                                                                        | ADR-2026-11-04-01 (only coupling between tiers)    | Verified (ADR contract table) |
| Integration Manager / Connection Fabric | `services/integration-management-mcp`, `services/connector`, `managed_connection_intents` | ADR-2026-11-13-03, ADR-2026-11-15-01, `41-`        | Partial                       |
| Spine Fabric (hub)                      | `services/spine`, `services/pipeline`                                                     | ADR-2026-11-13-01, `30-`                           | Not Assessed here             |
| Projection Engine                       | `packages/projection-engine`, `services/projection`                                       | ADR-2026-09-04-12                                  | Partial (G-45)                |
| Capability Registry / Resolver          | `packages/capability`, `services/capability`                                              | `09-`, ADR-2026-09-04-09                           | Not Assessed here             |
| MCP / Spine Network                     | `services/mcp-connector`, `services/mcp-pool`, `apps/mcp-servers`                         | `33-`, ADR-2026-10-10-01                           | Not Assessed here             |
| Twin                                    | `services/twin-orchestrator`, `services/iw-agent-runtime`                                 | ADR-2026-09-19-01, ADR-2026-11-13-01               | Partial                       |
| Governance / Hermes                     | `services/govern`, `services/hermes`                                                      | ADR-2026-09-04-10, -11                             | Not Assessed here             |
| Organizational Memory                   | D1 `org_memory`                                                                           | ADR-2026-09-16-01                                  | Not Assessed here             |
| Billing and entitlements                | `services/billing`, gateway rewrite `/api/v1/billing/entitlements/*`                      | `47-`                                              | Partial                       |

### C.2 Integration lifecycle

Discovery → Authorization → Binding (Connection Fabric record in Spine; broker Composio / Vercel Connect
/ host-managed; Nango frozen) → Activation → Authorized read → Normalization (Loader/Normalizer) →
Pipeline → Spine Context → Canonical outbox → Projection. Connection identity and customer identity stay
separate (ADR-2026-11-13-03).

### C.3 Governed action lifecycle

Proposal → Plan freeze → Approval → Revalidation → Provider execution (Hermes) → Readback →
Reconciliation → Canonical promotion → Audit. A write starts from the canonical account and resolves to a
source record and connection before Governance; resolution fails closed.

### C.4 Memory doctrine

**Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin
consumes governed results.** (Equivalent to the Founder Canon line "Triage classifies. Governance
authorizes. Governed Writers commit."; see `18-`.) Candidates live in `staging`; only `approved` entries
are Organizational Memory (ADR-2026-09-16-01).
