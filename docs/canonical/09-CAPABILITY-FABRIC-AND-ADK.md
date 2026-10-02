---
title: "Capability Fabric & ADK — Final Host-Federated Capability Architecture"
description: "Downstream implementation specification for host-federated capability discovery, the Capability Fabric contract, ConnectionBinding lifecycle, and Spine-governed execution."
---

# Capability Fabric & ADK

## Final Host-Federated Capability Architecture

**Class:** DOWNSTREAM IMPLEMENTATION SPECIFICATION

Per [`README.md`](README.md), only [`00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`](00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md) may redefine architecture. This document **implements and refines** the host-federation and Capability Fabric portion of `00`; it does **not** redefine canon and introduces no second architecture authority. Where it appears to name a new type, enum, or lifecycle, that is a _target specification_ the code should converge toward — not a competing definition of the product hierarchy, memory boundaries, authority model, or execution model, which remain governed by `00` and the ADRs under [`adr/`](adr/).

### Reconciliation with accepted ADRs

This specification is written to be consistent with, and is subordinate to, the following accepted decisions. Where wording differs, the ADR wins.

- **[ADR-2026-09-06-03 — Spine is the context authority (context envelope law)](adr/ADR-2026-09-06-03-spine-is-the-context-authority.md).** The federated capabilities described here execute only inside the **same server-resolved (or signed) Spine context envelope** that ADR-06-03 makes mandatory; the runtime must not mint it. This document's section 1 flow (assemble Spine business context → resolve intent → govern → execute → reconcile → update Spine) is the same two-directional `Spine → work → Spine` law. **Discovery is not execution** (section 5 lifecycle, section 8 rule 2) matches "context before capability." **No direct external writes** (section 8 rule 5) matches "every write is governed." **Same action path for human and AI** (section 8 rule 6) matches ADR-06-03's single governed path. **Provenance and derived-memory subordination** (section 8 rules 8 and 10) match ADR-06-03's `authority_order`: derived/model memory never outranks approved decisions, canonical records, or verified source state.
- **[ADR-2026-09-04-09 — Host-first capability routing](adr/ADR-2026-09-04-09-host-first-capability-routing.md).** The `ConnectionBinding` in section 4 is the same construct ADR-04-09 defines: it maps a **host connection ↔ canonical principal ↔ optional IW integration**, and it distinguishes **confirmed vs. declared** availability (a host declaring a capability is never proof of runtime access). Federation records permitted availability; it does not assume access to unrelated host-app connections.
- **[ADR-2026-09-06-01 — OmniRoute runtime containment](adr/ADR-2026-09-06-01-omniroute-runtime-containment.md)** and **[ADR-2026-09-06-02 — SpineWorkspace Runtime: vendored OmniRoute fork](adr/ADR-2026-09-06-02-spineworkspace-runtime-fork-vendored-omniroute.md).** The OmniRoute + Twin + invisible agentic plane in this document's sections 3 and 7 are an **internal, replaceable runtime behind an adapter** — never the perimeter, never the canonical authority. The customer-facing contract stays Spine's, not the runtime's, exactly as ADR-06-02/03 require.
- **[ADR-2026-09-03-01 — Local execution route scope](adr/ADR-2026-09-03-01-local-execution-route-scope.md).** The server-side fabric models **only the routes the server runtime actually operates** (`connector`, `mcp_pool`); **Local is a client-proximity path**, not a server adapter. **Important axis distinction:** this document's section 4 `transport` enum (`"mcp" | "host_api" | "native_oauth" | "local" | "a2a"`) describes **HOW a host exposes a capability** at discovery/binding time. That is a _different axis_ from the frozen server-side execution **route** set (`connector`, `mcp_pool`) stamped into the immutable `ExecutionPlan` and bound by `planHash`. Therefore `local`, `a2a`, `host_api`, and `native_oauth` appearing as `transport` values here **do not contradict** the frozen route set: a `transport` is the discovered exposure mechanism, a `route` is the governed server dispatcher. Any move to unify these axes is a founder decision (see the ADR below).

### Relationship to code today

This is a **specification of the target**, not a report of observed state. It deliberately makes no claim about what the current code implements. The measured delta between this target and the code — including the `CapabilityRoute` name collision (the section-4 object type here vs. the narrow `"connector" | "mcp_pool"` union in `packages/capability`), the `riskClass`/`transport` vocabulary differences, and any binding-lifecycle gaps — is tracked as evidence-only in the Phase 2 companion within [`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md). The freezing decision and the founder-only vocabulary questions are recorded in [`adr/ADR-2026-09-11-01-host-federation-boundary.md`](adr/ADR-2026-09-11-01-host-federation-boundary.md).

---

# SpineWorkspace / Spine Workspace

## Final Host-Federated Capability Architecture

**Product principle:** SpineWorkspace does not attempt to own, copy, or replicate every application connection inside AI hosts, IDEs, or external platforms. It connects to authorized hosts and providers, discovers the capabilities they explicitly expose, federates those capabilities through a governed Capability Fabric, and applies them to the customer's live business context in the Spine.

> **Your ecosystem underneath. Your work assembled on top.**

The customer experiences one operational workspace. Underneath, SpineWorkspace coordinates connected systems, host-provided tools, MCP servers, models, agents, workflows, policies, and continuity—without making the user manage an agent stack or a collection of disconnected tools.

## 1. Core architecture statement

> **SpineWorkspace federates authorized, host-exposed capabilities through ConnectionBindings and the Capability Fabric. The Spine supplies the canonical business context, governance constraints, provenance, and continuity used to select and safely execute those capabilities.**

The correct flow is: Connect host or provider → Discover what it legitimately exposes → Normalize exposed capabilities → Register ConnectionBindings → Publish governed capabilities to Capability Fabric → Assemble relevant Spine business context → Resolve a user or AI intent → Select an authorized execution route → Govern action → Execute → Reconcile outcome → Update Spine and continuity.

The product is neither: a generic MCP directory, a credential-copying integration hub, a collection of standalone AI agents, a dashboard that merely summarizes disconnected SaaS data, nor an AI chat interface that asks users to manually bring context. It is a self-organizing workspace: connected ecosystem data becomes governed business context, which becomes role-aware work, decisions, execution, evidence, and continuity.

## 2. The host federation boundary

Valid: A host can be connected when it provides an authorized integration, delegation, API, MCP, app, extension, or capability-discovery route. Host-exposed capabilities include MCP tools/resources/prompts, host app actions, explicitly exposed native tools, IDE/local tools registered by the user, and permitted agent-to-agent capabilities — each becoming a ConnectionBinding feeding the Capability Fabric. MCP provides a standard way for a client to connect to a server and enumerate what it exposes; it does NOT grant automatic access to every private connector, credential, extension, or internal capability of another host.

Not valid: No host connection is permission to inspect private host configuration, raw OAuth tokens held by the host, other connectors the host does not expose through a delegation interface, hidden plugins/proprietary skills/internal prompts/internal memory, local files/terminal/secrets without an explicit local capability grant, or arbitrary tools beyond granted scopes.

The rule to freeze: **Discover and federate all capabilities that each connected host legitimately exposes through an authorized integration/delegation interface.**

## 3. The complete architecture

[Full-loop diagram: MARKET/GTM ENTRY → MARKETPLACE + PACKAGE ACTIVATION → HOST CONNECTION + AUTHORIZATION (ChatGPT/Claude/Perplexity/Cursor/Kiro/local/native SaaS; no host credentials copied) → DISCOVERY + CONNECTION BINDING REGISTRY → CAPABILITY FABRIC → CONNECT/INGEST/CANONICALIZE → SPINE/KNOWLEDGE/MEMORY (Spine=shared business context, Knowledge=evidence, Memory=governed continuity, Agent Home=temporary runtime state, Fortress=append-oriented evidence) → CONTEXT COMPILER/BUSINESS CONTEXT (ActiveContextBundle) → SPINE WORKSPACE EXPERIENCE → TWIN/OMNIROUTE/INVISIBLE AGENTIC PLANE → GOVERNANCE/ACTION/EXECUTION → RECONCILIATION/EVIDENCE/CONTINUITY LOOP. Requested ≠ accepted ≠ observed ≠ verified ≠ completed.]

## 4. Capability Fabric contract

Separates a semantic capability from the routes through which it can be executed. Types:

type Capability = { id: string; semanticIntent: string; riskClass: "read" | "draft" | "internal_write" | "external_write"; inputSchema: object; outputSchema: object; evidenceRequirements: string[]; policyRefs: string[]; };

type ConnectionBinding = { id: string; tenantId: string; workspaceId: string; host: string; provider?: string; transport: "mcp" | "host_api" | "native_oauth" | "local" | "a2a"; authorizationStatus: "active" | "expired" | "revoked" | "degraded"; grantedScopes: string[]; discoveredAt: string; expiresAt?: string; capabilityVersion: string; health: "healthy" | "degraded" | "unavailable"; policyRefs: string[]; };

type CapabilityRoute = { capabilityId: string; connectionBindingId: string; routeId: string; toolOrActionName: string; transport: "mcp" | "host_api" | "native_oauth" | "local" | "a2a"; riskClass: "read" | "draft" | "internal_write" | "external_write"; requiresApproval: boolean; allowedRoles: string[]; allowedTaskTypes: string[]; estimatedCost?: string; latencyClass?: "fast" | "standard" | "slow"; };

The resolver evaluates business intent + entity/business context + tenant/workspace + user identity/role + task type/workflow state + policy/approval status + connector/host scope + tool risk class + health/availability + budget = eligible capability route. If no route is eligible, the product must clearly explain the gap (no authorized connector exposes it; user lacks permission; scope not granted; approval required; unhealthy/revoked; or no route satisfies policy/risk).

## 5. ConnectionBinding lifecycle

1. Discover 2. Normalize 3. Bind 4. Review (classify risk; default new/materially-changed WRITE capabilities to disabled) 5. Grant 6. Resolve 7. Execute (through original host/MCP/provider boundary) 8. Reconcile 9. Revoke (immediately on auth/scope/policy/health/connector change). Newly discovered capabilities must not auto-become executable merely because a host exposes them.

## 6. Spine's role

MCP/hosts answer "what can this connected environment expose?"; Capability Fabric answers "which authorized route can perform this task?"; Spine answers "what does this mean for this customer/project/team/decision/work?"; Context Compiler answers "what info/policies/evidence/memory/capabilities matter now?"; OmniRoute answers "which model/agent/route/tool scope?"; Governance answers "can this happen, under which approvals?"; Reconciliation answers "did the real-world outcome actually occur?". [Worked "Prepare an intervention plan for Acme" example: read-only reads + draft-not-send + internal plan; approval gate before customer-facing email; reconciliation confirms outcomes.]

## 7. AI architecture

AI embedded in the product loop (Connected truth → Explain → Detect → Recommend → Draft → Propose → Execute → Learn), each layer with a control boundary (read-only → recommendation-only → human review → governance required → approval/policy-gated → only verified content promoted). Model/host/specialist agent are replaceable implementation details. One shared Agent Home per workspace; Twin the sole user-facing orchestrator; specialists invisible via isolated run state and scoped capabilities.

## 8. Security and governance rules (mandatory)

1. No credential replication by default. 2. Discovery is not execution. 3. Default deny for new write capability (newly discovered write-capable tool, expanded input schema, elevated scope, or changed capability definition requires policy review before exposure). 4. Task-scoped capability surface. 5. No direct external writes (UI clicks and model outputs create Work/Action Intent, they do not call providers directly). 6. Same action path for human and AI. 7. Explicit external-write states (requested/approved/dispatched/accepted/observed/verified/failed/compensated tracked separately). 8. Provenance is mandatory. 9. Revocation is immediate. 10. Evidence, not hidden reasoning traces (do not persist raw model chain-of-thought as an enterprise data contract).

## 9. GTM to first value

Marketplace entry must lead directly to a completed customer work loop. Initial packages: Account Success Workspace, Founder/Business Ops Workspace, GTM/Growth Workspace — all reusing the same Spine, Context Compiler, Capability Fabric, governance, continuity, and AI runtime; varying by projection, connector bundle, role/job framing, and workflow — not a different platform per domain.

## 10. Final architecture law

Hosts and providers expose authorized capabilities. ConnectionBindings record their permitted availability. Capability Fabric federates and governs those capabilities. Spine supplies shared business context — meaning, state, evidence, continuity — without replacing source records. Context Compiler assembles what matters now. Twin coordinates invisible intelligence. OmniRoute selects eligible models/agents/execution paths. Governance authorizes effects. Connectors/MCPs/hosts/providers execute. Reconciliation verifies outcomes. Approved write-back re-ingests; the workbench refreshes from governed context.

Final product promise: SpineWorkspace connects to the AI hosts, MCP servers, and business systems you authorize; discovers the capabilities they explicitly expose; and assembles them into one governed workspace around your business context. Final technical promise: SpineWorkspace is a governed semantic and capability federation layer—not a host scraper, credential copier, generic MCP marketplace, or agent-management interface.
