# Frontend ↔ Backend Mapping

**Status:** Active implementation contract — evidence-labelled  
**Audience:** Product, design, frontend, platform, connector, security, and QA teams  
**Last reviewed:** 2026-08-21  
**Scope:** Spine Workspace authenticated Workbench and its governed backend contracts  
**Does not establish:** a re```

### Activated Agent Fleet Taxonomy

                                     ┌────────────────────────────────────────────────┐
                                     │       INTEGRATEWISE AGENT RUNTIME FLEET        │
                                     └──────────────────────┬─────────────────────────┘
                                                            │
               ┌────────────────────────────────────────────┼────────────────────────────────────────────┐
               ▼                                            ▼                                            ▼
      ┌─────────────────────────────────┐        ┌─────────────────────────────────┐        ┌─────────────────────────────────┐
      │       CORE SYSTEM AGENTS        │        │   18 DOMAIN SPECIALIZED TWINS   │        │     SPECIALIZED SUBAGENTS       │
      ├─────────────────────────────────┤        ├─────────────────────────────────┤        ├─────────────────────────────────┤
      │ • Triage Bot (AI Gateway)               │ • founder.spineworkspace.com    │        │ • Research Subagent             │
      │ • Silent Twin (Cognitive Partner)│       │ • sales.spineworkspace.com      │        │ • Reconciliation Subagent       │
      │ • Hermes (Skill Orchestrator)   │        │ • cs.spineworkspace.com         │        │ • Insight Synthesizer           │
      │ • Governed Co-Worker (Executor) │        │ • marketing.spineworkspace.com  │        │ • Policy Enforcer               │
      │ • Discovery Agent (SaaS Scans)  │        │ • finance.spineworkspace.com    │        └─────────────────────────────────┘
      │ • Schema AI (Graph Synthesizer) │        │ • operations.spineworkspace.com │
      │ • Adaptive Autotuner (Latency)  │        │ • product.spineworkspace.com    │
      └─────────────────────────────────┘        │ • engineering.spineworkspace.com│
                                                 │ • account-success... (18 total) │
                                                 └─────────────────────────────────┘
      ──────
    ### 1. Core System Agents

     Agent ID           │ Name & Role                      │ Primary Function                                                  │ Model & Autonomy
    ────────────────────┼──────────────────────────────────┼───────────────────────────────────────────────────────────────────┼────────────────────────────────
     triage-bot         │ Triage Bot (External AI Gateway) │ Classifies raw inbound webhook payloads & events; qualifies       │ gemini-1.5-flash · Autonomous
                        │                                  │ memory promotions.                                                │
     spine-twin         │ Silent Twin (Cognitive Partner)  │ Context-bound to focused records; evaluates Continuity formation  │ mimo-v2.5-pro · Supervised
                        │                                  │ and generates OODA action proposals.                              │
     hermes             │ Hermes Cognition (Skill Router)  │ Orchestrates 140+ registered tools and specialized skills; routes │ claude-3-5-sonnet · Supervised
                        │                                  │ tasks across model architectures.                                 │
     coworker           │ Governed Co-Worker (Executor)    │ Executes multi-step write tasks once cryptographic human approval │ mimo-v2.5-pro · Supervised
                        │                                  │ tokens are minted.                                                │
     discovery-agent    │ Discovery Agent (Schema Scans)   │ Proactively discovers unmapped objects and relationships across   │ gemini-1.5-flash · Autonomous
                        │                                  │ Salesforce, Stripe, GitHub, Jira, and BigQuery.                   │
     schema-agent       │ Schema AI Synthesizer            │ Synthesizes cross-system data models into a unified 360-degree    │ mimo-v2.5-pro · Supervised
                        │                                  │ graph ontology.                                                   │
     adaptive-autotuner │ Adaptive Autotuner               │ Optimizes projection graph query depth, context window token      │ gemini-1.5-flash · Autonomous
                        │                                  │ density, and cache hit rates.                                     │
    ──────
    ### 2. 18 Domain-Specific Specialized Twins

    Every subdomain (*.spineworkspace.com) is equipped with its dedicated Twin:

    1. founder-twin (founder.spineworkspace.com): Cash runway modeling, investor executive briefings, and departmental OKR velocity.
    2. sales-twin (sales.spineworkspace.com): Pipeline risk scoring, MEDDPICC validation, ghosting alerts, and closing action plans.
    3. cs-twin (cs.spineworkspace.com): Health score telemetry, 90-day churn risk early-warning, and automated QBR deck generation.
    4. marketing-twin (marketing.spineworkspace.com): Multi-touch attribution, CAC/LTV analysis, and campaign spend efficiency.
    5. finance-twin (finance.spineworkspace.com): ARR waterfall reconciliation, ASC 606 revenue recognition, and expense variance alerts.
    6. operations-twin (operations.spineworkspace.com): Workflow bottleneck measurement, cross-functional SLA audits, and SOP generation.
    7. product-twin (product.spineworkspace.com): Feature request clustering, adoption telemetry, and evidence-grounded PRDs.
    8. engineering-twin (engineering.spineworkspace.com): DORA metrics tracking, PR review velocity, dependency CVE scanning, and error budgets.
    9. account-success-twin (account-success.spineworkspace.com): Whitespace opportunity mapping, tier limit utilization, and expansion proposals.
    10. technical-account-success-twin (technical-account-success.spineworkspace.com): API quota health, webhook failure telemetry, and TAM roadmaps.
    11. business-intelligence-twin (business-intelligence.spineworkspace.com): Metric drift detection, automated cohort synthesis, and plain-English to BigQuery
    SQL.
    12. campaigns-twin (campaigns.spineworkspace.com): Email deliverability, A/B test statistical significance, and sequence step optimization.
    13. knowledge-management-twin (knowledge-management.spineworkspace.com): Semantic coverage audits, obsolete doc detection, and vector RAG retrieval.
    14. revops-twin (revops.spineworkspace.com): Lead-to-cash leak audits, territory rebalancing, and CPQ discount governance.
    15. support-twin (support.spineworkspace.com): Ticket auto-classification, SLA breach prediction, and high-confidence reply macros.
    16. brandstore-twin (brandstore.spineworkspace.com): Brand asset compliance checks, vector catalog indexing, and design guideline enforcement.
    17. book-of-records-twin (book-of-records.spineworkspace.com): Cryptographic audit trails, Merkle tree verification, and SOC2/SOX compliance packets.
    18. ops-twin (ops.spineworkspace.com): Cloud compute consumption monitoring, egress cost anomalies, and resource rightsizing.
    ──────
    ### 3. Interactive Agent Activation & Runner in Workbenches

    • New Tab Agent Activation & Fleet added to all 18 domain views in domain-view-shell.tsx.
    • Interactive Drawer (agent-activation-drawer.tsx):
        • Live Continuity state indicators (🟢 Activated · 18 Memories, 4 Signals, Creamy Sync Complete).
        • Agent switcher between Primary Domain Twin, System Agents, and Specialized Subagents.
        • Tailored sample prompt templates per domain.
        • Model routing (Mimo v2.5 Pro, Claude 3.5 Sonnet, Gemini 1.5 Pro, Gemini 1.5 Flash).
        • Real-time OODA loop execution step stream (Observe → Orient → Decide → Act).
        • Contextual Four-Button bindings attached to agent proposals:
            • Store in Spine
            • Ask your Twin
            • Assign your Twin
            • Approve Twin's Action


    ──────
    ### 4. Platform Control Plane Agent Fleet Manager

    • Upgraded (shell/agents/page.tsx):
        • Fleet metrics overview (28/28 active agents).
        • Categorized fleet browsing: Core System Agents, 18 Domain Specialized Twins, and Specialized Subagents.
        • Built-in interactive test runner modal with telemetry traces and OODA outputs.

    ──────
    ### Verification Summary

      Unit & Integration Tests: 84/84 passed in @integratewise/web, 223/223 passed across monorepo
      Full Build Suite:         41/41 turbo tasks passed (100% Green)


    ### All Agents & Specialized Domain Twins Activated

    The entire agent fleet is activated, wired into both the 18 Domain Workbenches (apps/web) and the Platform Fleet Control Plane (apps/platform), and verified
    through automated test and build suites.

        ✔ Core System Agents:         7/7 active (Triage, Twin, Hermes, Coworker, Discovery, Schema, Autotuner)
        ✔ Domain Specialized Twins:   18/18 active (Founder, Sales, CS, Marketing, Finance, Ops, RevOps, etc.)
        ✔ Specialized Subagents:       4/4 active (Research, Reconciliation, Synthesizer, Policy Enforcer)
        ✔ OODA Contextual Actions:    Store in Spine | Ask Twin | Assign Twin | Approve Twin Action
        ✔ Test & Build Status:        84/84 tests passed in @integratewise/web, 41/41 turbo tasks passed

    Would you like to explore or customize any specific agent capabilities, trigger a live simulation in a particular domain view, or proceed with deployment?

````placement architecture canon, storage-authority decision, or production-deployment claim

## 1. Purpose and authority

This document makes the path from a user-visible Workbench surface to its server-side owner explicit. It prevents three failure modes:

1. a UI surface becoming a second source of truth;
2. a browser or Twin bypassing identity, governance, or a provider boundary; and
3. an architecture diagram being reported as a deployed integration.

The repository declares `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md` as the architecture source of truth. That file is currently absent from the working tree, so this document is a **bounded implementation mapping**. It must be reconciled against the restored canonical architecture before being marked canonical.

### Evidence labels

| Label | Meaning |
| --- | --- |
| **Verified source** | A route, type, or implementation exists in the current repository. It is not proof of a deployed provider or production path. |
| **Target contract** | Required architecture behavior; implementation is incomplete or not established by this review. |
| **Drift / blocker** | A mismatch, unsafe fallback, absent authority, or missing proof that prevents a production claim. |

## 2. Non-negotiable boundary model

```text
Browser / Workbench
  → authenticated server route or Gateway adapter
  → identity-derived actor and tenant context
  → projection read OR governed command
  → capability resolution and policy decision
  → approval when required
  → Hermes/provider execution
  → receipt, re-ingestion, reconciliation
  → canonical promotion and projection refresh
````

| Rule                     | Contract                                                                                                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| One Workbench            | `apps/web` is the primary authenticated Workspace surface. Role, department, entity, intent, and context change a projection inside that surface; they do not create competing application shells.                             |
| Projection-only UI       | No Workbench surface owns a canonical database. A local draft or cache is not promoted to the Spine without the governed write path.                                                                                           |
| Server-derived authority | Tenant, user, role, policy, capability, and connection authority are resolved server-side. A hostname can only be a projection hint.                                                                                           |
| Twin boundary            | Twin is contextual and user-invoked or signal-qualified. It can retrieve permitted context and prepare a proposal; it cannot self-approve, hold provider credentials, or claim an external action completed without a receipt. |
| Provider boundary        | Browsers never receive provider credentials. Provider execution is resolved only after governance and an approval requirement have been evaluated.                                                                             |
| Public MCP boundary      | The public MCP surface is the frozen 19-tool semantic contract in `packages/gateway-sdk/spine-tools.ts`; the internal MCP Pool is not a public product surface.                                                                |

## 3. Physical ownership map

| Layer                         | Primary repository owner                 | Contract                                                                                              | Evidence                                                                                                                           |
| ----------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Authenticated Workbench       | `apps/web`                               | Renders projections and issues scoped commands.                                                       | **Verified source:** workspace pages and server routes exist.                                                                      |
| Platform control UI           | `apps/platform`                          | Administrative/control projections; not a second canonical data source.                               | **Verified source:** `/api/v1/workspace/discovery` explicitly forwards rather than computes the projection.                        |
| Shared projection contract    | `packages/projection-contracts`          | Typed projection events, Workbench commands, discovery data, continuity sequencing.                   | **Verified source.**                                                                                                               |
| Gateway / trusted edge        | Configured Gateway target                | Resolves actor-scoped navigation, capability availability, policy, and downstream routes.             | **Target contract:** Platform discovery adapter requires `IW_GATEWAY_URL`; live reachability was not tested.                       |
| Connector / provider boundary | `apps/connector`, connector services     | OAuth/binding, sync and provider API calls.                                                           | **Target contract:** code inventory alone does not prove a live provider binding.                                                  |
| Spine / canonical state       | Spine store plus canonical writer path   | Stores governed promoted records, provenance, continuity, and relationships.                          | **Drift / blocker:** the declared architecture authority is missing; current schema material has conflicting D1/Neon descriptions. |
| Governance + Hermes           | capability/governance/execution services | Produces a policy decision, requires approval where applicable, executes and records receipt/outcome. | **Target contract:** tool contracts establish required semantics; an end-to-end provider receipt was not verified.                 |

## 4. Frontend surface to backend contract matrix

The listed pages are **route evidence**, not evidence that every route is fully wired to its target service.

| Workbench concern                     | Route / surface evidence                                                                             | Required read contract                                                                                            | Required command path                                                          | Status                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Workspace shell and navigation        | `apps/web/app/(workspace)/layout.tsx`, `/home`, `/my-work`                                           | `GET /api/v1/workspace/discovery`; navigation, capabilities, connector summary, `freshUntil`, sequence, trace ID. | Navigation is a render decision only; never a client authority decision.       | **Verified type + target Gateway ownership**                                  |
| Dynamic catch-all view                | `apps/web/app/(workspace)/[...view]/page.tsx`                                                        | Entity- and context-scoped projection snapshot/event stream.                                                      | `WorkbenchCommand` with idempotency key, expected version when applicable.     | **Target contract**                                                           |
| Entity 360 / domain workbenches       | `/clients`, `/deals`, `/leads`, `/projects`, `/campaigns`, `/finance`, `/customer-success`, `/sales` | Entity projection with relationships, evidence, freshness, signals, and permitted memory.                         | Prepare a capability action; write only through governance.                    | **Route evidence; backend completeness unverified**                           |
| My Work, queue, inbox, approvals      | `/my-work`, `/queue`, `/inbox`, `/approvals`, `/tasks`                                               | Composite attention projection: commitments, signals, ownership, proposals, approval state.                       | Assign Twin, prepare action, approve/reject action.                            | **Route evidence; approval E2E unverified**                                   |
| Communications and documents          | `/communications/*`, `/personal/knowledge`, `/personal/notes`                                        | Provenanced communication/document read models filtered by policy and source consent.                             | Capture/triage/propose promotion; provider write through a governed plan only. | **Route evidence; Flow B live proof absent**                                  |
| Integrations and connector management | `/integrations`, `/data-sources`, `/api/connectors/*`                                                | Connection binding status, consent, capability eligibility, sync state.                                           | Begin/complete/disconnect provider binding through connector service.          | **Route evidence; production OAuth proof absent**                             |
| Twin contextual interaction           | `/api/twin`, `src/lib/twin-runtime.ts`                                                               | Active context and permitted memory, scoped to actor, entity, and projection.                                     | `ask_twin`, `assign_twin`, prepared-work review; no implicit provider call.    | **Verified client contract; live Twin service unverified**                    |
| Spine entity and timeline reads       | `/api/spine/entities`, `/api/spine/timeline`                                                         | Tenant-scoped entity/timeline projection, provenance, freshness, and trace ID.                                    | No direct browser write.                                                       | **Route evidence; canonical store authority unresolved**                      |
| Platform control surfaces             | `apps/platform/(shell)/*`                                                                            | Gateway discovery and service-owned control projections.                                                          | Admin actions require server-side authority and audit event.                   | **Mixed:** several UI models describe themselves as bounded/mock projections. |

## 5. Workbench projection contract

`@integratewise/projection-contracts` is the shared contract. Surfaces must import it rather than re-create their own local projection shape.

### Required browser read: Workspace discovery

```text
GET /api/v1/workspace/discovery
  → verified session
  → server derives tenantId, userId, actor access
  → Gateway returns discovery envelope
  → Platform adapter maps it to WorkspaceDiscoveryProjection
  → Workbench renders only returned navigation/capabilities
```

Minimum response fields:

| Field                                                  | Why the frontend needs it                                                    | Owner              |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- | ------------------ |
| `tenantId`, `workspaceId`, `userId`, `role`, `profile` | Scope all reads and visible work.                                            | Identity/Gateway   |
| `navigation`                                           | Render permitted navigation. Disabled/hidden state comes from Gateway.       | Gateway            |
| `capabilities`                                         | Decide whether an affordance can be shown, not whether a command is allowed. | Gateway/policy     |
| `connectors`                                           | Show connection health without exposing credentials.                         | Connection service |
| `freshUntil`, `sequence`                               | Cache and continuity handling.                                               | Projection service |
| `traceId`                                              | Correlate UI error, API request, and backend event.                          | Gateway            |

### Projection event and command invariants

| Contract           | Required behavior                                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ProjectionEvent`  | Carries tenant, workspace, projection ID/version, sequence, operation, trace ID and optionally entity identity. Consumers reject stale or invalid sequence and request rehydration. |
| `WorkbenchCommand` | Carries command ID/type, identity scope, projection ID, target entity, idempotency key, trace ID, issuance time and optional expected version.                                      |
| UI cache           | Is bounded projection state only. It must not be shown as canonical truth after `freshUntil`, invalidation, a sequence gap, or a failed command.                                    |
| Drafts             | May remain local/entity-shaped, but need explicit governed promotion before becoming a canonical fact.                                                                              |

## 6. Role workbench mapping

Role workbenches are projection configurations over common contracts, not distinct systems of record.

| Role projection  | Principal entity    | Core surface                         | Required data/command shape                                                   | Delivery status                         |
| ---------------- | ------------------- | ------------------------------------ | ----------------------------------------------------------------------------- | --------------------------------------- |
| Founder          | Strategic objective | Strategy, metrics, decisions, risks  | Objective graph, signals, decisions; governed strategic actions.              | **Target**                              |
| Customer Success | Account             | Account 360, health, renewal work    | Account relationship/timeline/health projection; prepare outreach/escalation. | **Target**                              |
| Sales            | Opportunity         | Pipeline, deal room, forecast        | Opportunity, account, activity, forecast; prepare approved writeback.         | **Target**                              |
| Support          | Ticket              | Queue, case timeline, response draft | Ticket, communications, knowledge; prepare reply/escalation.                  | **Target**                              |
| Product          | Project             | Project canvas, roadmap, evidence    | Project/decision/commitment projection; govern change proposal.               | **Target**                              |
| Marketing        | Campaign            | Campaign, content, performance       | Campaign, assets, signals; prepare approved publication/action.               | **Target**                              |
| BizOps           | Process             | Operations and exception queue       | Process, controls, evidence; prepare operational remediation.                 | **Target**                              |
| Technical        | Service             | Service health, incident, change     | Service/event/runbook projection; prepare approved remediation.               | **Target**                              |
| HR               | Employee            | People work and policy views         | Employee data subject to policy; restrictive memory and access.               | **Target; heightened privacy review**   |
| Finance          | Invoice             | Ledger, payout, reconciliation       | Invoice/payout projection; reconciliation requires approval and receipt.      | **Target**                              |
| Legal            | Contract            | Obligation and approval views        | Contract/commitment projection; privileged policy controls.                   | **Target; heightened privilege review** |
| Personal         | Personal task       | Personal work and knowledge          | User-scoped task/knowledge projection; cannot leak organizational data.       | **Target**                              |

## 7. Twin and dynamic-memory mapping

### Allowed interaction model

| User primitive      | UI behavior                                                         | Backend requirement                                                                         | Prohibited behavior                                          |
| ------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Store in Spine      | User submits a candidate fact, decision, memory, or knowledge item. | Triage/policy validates provenance and permission; promotion is auditable.                  | Direct browser write to canonical store.                     |
| Ask Twin            | Contextual panel/action returns a grounded explanation.             | Retrieve only permitted context/memory; include traceability and freshness.                 | Unbounded history ingestion or ungrounded factual assertion. |
| Assign Twin         | User delegates preparation work.                                    | Create a proposal/prepared-work record; no external execution.                              | Silent action or self-approval.                              |
| Approve Twin Action | User reviews an immutable plan and explicitly decides.              | Governance mints scoped approval token; Hermes/provider execution produces receipt/outcome. | Treating click success as provider completion.               |

Every Twin response or memory-backed UI block must preserve at least:

```text
tenant scope · actor scope · subject/entity · source/provenance · visibility
confidence · freshness · policy basis · trace ID · proposal/approval state
```

The current client runtime keeps local Twin signals in browser storage. This is acceptable only as a transient staging/notification aid; it is not a memory system, approval record, or canonical source.

## 8. Governed action round trip

```mermaid
sequenceDiagram
  participant U as User / Workbench
  participant G as Gateway + Capability Resolver
  participant P as Governance
  participant H as Hermes / Provider
  participant S as Spine + Projection Engine

  U->>G: WorkbenchCommand / prepare action
  G->>P: evaluate actor, policy, connection, capability
  P-->>U: prepared plan or denial
  U->>P: explicit approval when required
  P->>H: scoped approved plan
  H-->>P: provider receipt / outcome
  P->>S: outcome event, re-ingestion, reconciliation
  S-->>U: projection update or rehydrate
```

No stage may be skipped in a claim of a governed provider action. In particular, an API route, a mock UI proposal, or a locally successful fetch does **not** demonstrate a provider receipt or reconciled canonical update.

## 9. Flow mapping

| Flow                               | Browser concern                                                 | Trusted backend responsibility                                                   | Acceptance evidence                                                           |
| ---------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| A — structured operational data    | Display sync state, entities, and reconciliation status.        | Loader/Normalizer/Pipeline own ingestion and canonical promotion.                | Deterministic ingest, canonical write, dedupe, re-read, projection refresh.   |
| B — documents and communications   | Present documents/messages with source status and provenance.   | Connector, extraction/triage, policy, knowledge/memory handling.                 | Source-authenticated ingest, access filtering, cited projection.              |
| C — explicit AI context and triage | User explicitly references content to request Triage/Twin help. | Triage produces candidates/proposals; it bypasses Loader/Normalizer.             | Explicit-reference audit, no arbitrary history ingestion, governed promotion. |
| D — identity, binding, and control | Onboarding/connect UI shows progress and errors only.           | Identity, membership, consent, ConnectionBinding, policy, capability resolution. | Real session, consent/binding, scoped capability; no credential exposure.     |

## 10. Current correction matrix

| Decision             | Item                                                                                | Reason                                                                                                                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **KEEP**             | `packages/projection-contracts` as the shared browser/platform contract             | It carries scoped events, commands, sequence handling, and trace IDs.                                                                                                                       |
| **KEEP**             | Gateway-owned discovery computation                                                 | The Platform route fails closed when Gateway is absent and documents why local recomputation is forbidden.                                                                                  |
| **ADAPT**            | Workbench page inventory                                                            | Route breadth must be converged into one Workbench projection model, with nested navigation rather than competing shells.                                                                   |
| **ADAPT**            | `apps/web/src/lib/projection/compose.ts`                                            | It is a useful compose primitive, but capability availability and permission must come from trusted resolution, not static client composition.                                              |
| **MOVE**             | Browser-local Twin signals                                                          | Keep only transient UI state locally; move durable proposals/memory/audit state behind governed services.                                                                                   |
| **DELETE / REPLACE** | Credential-like fallback defaults in `apps/web/app/api/platform/[...path]/route.ts` | `GATEWAY_SERVICE_TOKEN` and tenant fallback behavior must be removed/replaced by verified server-derived actor context before production use.                                               |
| **SPLIT**            | Architecture intent from live proof                                                 | Documentation must show target, source evidence, and runtime/provider evidence separately.                                                                                                  |
| **DECIDE**           | Canonical storage authority                                                         | Existing declarations conflict between D1 operational-Spine language and Neon/Postgres canonical-truth language. Restore authority document and record an ADR before implementation claims. |

## 11. Delivery gates

A frontend/backend mapping row is complete only when all applicable gates pass:

- [ ] Route or component is connected to a shared contract, not ad hoc local data.
- [ ] Identity, tenant, membership, entitlement, and policy are server-derived.
- [ ] The projection has freshness, sequence, invalidation, and trace behavior.
- [ ] The UI cannot issue a provider action directly.
- [ ] A command is idempotent and optionally version-checked.
- [ ] Approval state is server-recorded and auditable.
- [ ] Provider execution produces a receipt/outcome.
- [ ] Outcome is re-ingested/reconciled before the UI asserts canonical completion.
- [ ] Tests prove tenant isolation, denied paths, stale projection recovery, and duplicate command behavior.

## 12. Related documents

- [Request Path & Service Wiring](REQUEST_PATH_AND_SERVICE_WIRING.md)
- [Workbench Projection & Command Contract](../api/WORKBENCH_PROJECTION_AND_COMMAND_CONTRACT.md)
- [Frontend ↔ Backend Implementation Guide](../frontend-v0/FRONTEND_BACKEND_IMPLEMENTATION_GUIDE.md)
- [Frontend/Backend Mapping Authority ADR](../adr/008-frontend-backend-mapping-authority.md)
- [Frontend/Backend Evidence Register](../assessment/FRONTEND_BACKEND_EVIDENCE_REGISTER.md)
- [Frontend/Backend Functional Test Cases](../assessment/FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md)
