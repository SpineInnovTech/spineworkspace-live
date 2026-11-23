---
title: SpineWorkspace Canonical Glossary — Ubiquitous Language
status: proposed
authority: human-approved-canonical (downstream of Founder Canon §32)
owner: SpineWorkspace
product: SpineWorkspace
version: 0.1.0
effective_date: 2026-09-04
last_reviewed: 2026-11-15
implementation_status: target-vocabulary
---

# 18 — Canonical Glossary (Ubiquitous Language)

This document freezes the load-bearing vocabulary of the SpineWorkspace operating model. Every
canonical document, ADR, gap-register entry and agent response must use these terms with exactly
these meanings. See [`01-SPINEWORKSPACE-OPERATING-MODEL.md`](01-SPINEWORKSPACE-OPERATING-MODEL.md)
for the integrated model.

**Locked definition (ADR-2026-09-28-01):** SpineWorkspace is a human–AI
work coordination environment centered on Business Context, with Spine
Fabric providing contextual business memory and operational continuity,
Spine Workbench providing the human operating surface, Spine Twin
providing the user's agentic operating surface, and Spine Runtime
providing governed connectivity, communication, capability and execution.

## Company, product and surfaces

| Term                  | Frozen meaning                                                                                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SpineWorkspace**   | The product and platform (`spineworkspace.com`). Compact form is canonical everywhere; "Spine Workspace" is informal prose only. (ADR-2026-09-28-01) |
| **Spine InnovTech Private Limited** | Parent company / organization name (display: **Spine InnovTech**) per accepted [ADR-2026-10-16-01](adr/ADR-2026-10-16-01-spine-innovtech-parent-company-name.md); **Spine InnovLabs** is superseded as a current parent name. |
| **IntegrateWise**      | Retired brand. Not the product, parent, or a live host (`integratewise.ai` is retired). |
| **Spine**             | The governed contextual / business operating layer underneath the workspace.                                                                         |
| **Spine Fabric**      | The context, truth, relationship, signal, and continuity fabric (see Context, memory and state).                                                       |
| **Spine Workbench**   | The human work surface — see **Human Workbench**.                                                                                                    |
| **Spine Twin**        | The context-aware AI counterpart — see **Twin**.                                                                                                     |
| **Spine Marketplace** | MCP / plugins / connectors / capabilities distribution surface.                                                                                      |
| **Spine Runtime**     | Governance, orchestration, execution, observe/reconcile plane.                                                                                       |
| **Human Workbench**   | Primary user-facing operating surface inside SpineWorkspace; role-projected, stable shell, adaptive work.                                           |
| **AI Workbench**      | AI-side operating environment hosting Twin and Spine Agents. The label "Twin Workbench" is retired.                                                  |
| **SharedWorkbench**   | The canonical, versioned projection contract produced only by the Projection Engine; Canvas and other renderers render it, never own it.               |
| **Platform Console**  | Operator/admin surface for the substrate; not a competing daily work destination.                                                                    |

## Entry, identity and access

| Term                       | Frozen meaning                                                                                                                                                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **OneAuth**                | The single host-controlled entry and trust boundary: resolves identity, org, workspace, host identity, roles, existing host connections, allowed connector projections, plugins, MCP capabilities, activation policy. Never copies provider credentials. |
| **Host**                   | A runtime in which the Workbench is deployed (ChatGPT, web, Slack, Microsoft, embedded, desktop, customer-hosted, marketplace, agent host). Both a rendering environment and an integration context.                                                     |
| **Host-native capability** | A read/action capability exposed by the active host under current user/workspace permissions; availability is `confirmed \| declared \| unknown`.                                                                                                        |
| **ConnectionBinding**      | Mapping between a host connection, a canonical principal, and an optional SpineWorkspace integration.                                                                                                                                                     |
| **Connector projection**   | A governed per-workload projection of a host-owned connection (read / sync / search / event / approved-write); carries scopes, approval requirements, retention, classification, rate limits, revocation state. Never a credential copy.                 |
| **Managed connector**      | An SpineWorkspace-owned connector used only as managed completion where host-native capability is absent; consented, scoped, mapping-activated, revocable.                                                                                                |

## Context, memory and state

| Term                                      | Frozen meaning                                                                                                                                                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Business Context Spine / Spine Fabric** | The tenant-scoped governed **shared business context** network — entities, relationships, events, metrics, commitments, lifecycle, decisions, work, evidence, knowledge, history, organizational memory. Not a database, not an ESB, not the CRM/ledger/ticket system of record.                             |
| **Shared Business Context**               | The stable picture humans and Twin work from after ingest, normalization, and governed promotion. Source applications remain authoritative for their domains; Spine assembles, governs, and projects context — it does not replace source records. Use this label on external diagrams instead of "operational truth." |
| **Fortress Spine**                        | The authoritative persistence layer of the Spine. Never directly exposed to hosts or agents; access is only through governed query/projection/cache paths.                                                             |
| **Spine Cache**                           | Read-optimized, policy-filtered, LLM-readable projection of the Spine; the default agent read surface; always rebuildable; never truth.                                                                                |
| **Organizational Memory**                 | Durable organization-owned memory that has passed the governed promotion boundary.                                                                                                                                     |
| **Personal Contextual Memory**            | User-bound personal work continuity; private by default; only the owner may cite it.                                                                                                                                   |
| **AI Continuity Memory**                  | Twin/agent working continuity across turns, model changes, sessions and handoffs; never canonical truth.                                                                                                               |
| **Spine Network**                         | The navigable relationship graph beneath the Workbench (entities, source identities, relationships, connections, capabilities, tools, documents, knowledge, memory, signals, decisions, actions).                      |
| **Continuity primitives**                 | Event · Entity · Relationship · Synthesis — the four root object types from which everything else derives.                                                                                                             |
| **State planes**                          | The eleven separated state boundaries: Business Context Spine, Personal Contextual Memory, AI Continuity Memory, Spine Cache, Knowledge, Blobs, Session Logs, Audit Logs, Sync State, Config State, Ephemeral Runtime. |
| **Effective Spine**                       | Mandatory Base Spine ∪ department ∪ industry ∪ role ∪ connector ∪ tenant ∪ contextual expansion — additive only.                                                                                                       |

## Connections, business identity and projection

Frozen by [ADR-2026-11-13-03](adr/ADR-2026-11-13-03-connection-fabric-and-account-entity-fabric.md)
and [ADR-2026-11-13-05](adr/ADR-2026-11-13-05-role-and-cross-domain-projection.md).

| Term | Frozen meaning |
| --- | --- |
| **Connection Fabric** | The platform primitive that unifies authorized access across tools: connection ownership, `ConnectionBinding`, workspace connections and the capabilities they expose. Answers "which systems can this workspace access?". Never carries a customer identity. |
| **Account/Entity Fabric** | The platform primitive that unifies business identity across tools: source records, entity resolution, the canonical account, its relationships and facts. Answers "which records are the same customer?". Never carries credentials or connection state. |
| **Provider account** | The account or container that belongs to an external tool (Salesforce org, HubSpot portal, Stripe account). Connectivity state; the `ExternalAccount` of document 28. Never a customer. |
| **Source business record** | One tool's own record of a customer (Salesforce Account, HubSpot Company, Stripe Customer). Kept and linked; never merged away. |
| **Canonical account** | The Spine account that Workbench, Twin and every projection address by `account_id`. Never addressed by a provider's id. |
| **Source link** | The recorded link between one source record and one canonical account, with its state (`confirmed`, `suggested`, `ambiguous`, `rejected`, `split_required`), evidence and confidence. Only a confirmed link supplies facts or takes a write. |
| **Account fact** | One value about an account from one source record, stored with its source and time. Facts are not merged into one account row. |
| **Domain projection** | The business-area lens: what business area is being worked in. Carried by `ProjectionManifest`. Not the `DomainProjection` coverage type in `projection-contracts`. |
| **Role projection** | The responsibility and authority lens of a role, in four layers: visibility, responsibility, capability, governance. |
| **Cross-domain projection** | Bounded context from other domains needed to complete the current Work. Named sections, capped by the role and the authority boundary; never another domain's whole workspace. |

## Work and coordination

| Term                      | Frozen meaning                                                                                                                                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Work**                  | The durable unit of human-AI coordination and handoff: work_id, objective, context references, owner, current executor, state, subtasks, evidence, commitments, proposals, authority envelope, capabilities, expected/actual outcome, handoff history, trace IDs. |
| **Work identity rule**    | No participating worker begins meaningful work without a Spine-derived authorized context and Work identity.                                                                                                                                                      |
| **Twin**                  | The user's contextual, human-facing AI co-worker inside the AI Workbench. One bounded Twin per user.                                                                                                                                                              |
| **Spine Agent**           | A governed AI worker with identity, tenant, purpose, owner, delegated authority, scopes, capability access, memory namespace, model profile, risk policy and audit identity; coordinates through shared Work state and evidence.                                  |
| **Coworker**              | The contextual companion between active Workbench use and the Twin: observes active work, gathers context, retrieves information, supports communication. Not a second authority.                                                                                 |
| **Active Context Bundle** | The assembled, policy-filtered context for one request: actor, host context, entities, relationships, continuity, commitments, signals, decisions, evidence, available actions, policy, completeness level (host-local / partial / canonical).                    |
| **Context Package**       | The bounded package an agent receives: tenant, work, purpose, entities, state, constraints, authority, allowed capabilities, evidence, freshness, sensitivity, expiry, provenance.                                                                                |
| **OODA**                  | Internal operating grammar (Observe → Orient → Decide → Act); user-facing primitives are Store in Spine / Ask Twin / Assign Twin / Approve Twin Action.                                                                                                           |

## Communication

| Term                     | Frozen meaning                                                                                                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Bridge**               | The governed communication substrate over which messages, context references, decisions, approvals, handoffs and execution signals move — always attached to Work, carrying authority context and provenance. Many interaction surfaces; one continuity substrate. |
| **ACP**                  | Agent Communication Protocol: agent ↔ agent / agent ↔ Twin governed work/context handoff. A transport, never an authority grant.                                                                                                                                   |
| **MCP**                  | AI ↔ tool/resource/capability interoperability mechanism. Interoperability only; never authority, never the product identity.                                                                                                                                      |
| **IW Spine Network MCP** | The hosted outward MCP boundary for external AI surfaces; Gateway-routed; governed proposals, no storage credentials.                                                                                                                                              |
| **MCP Pool**             | The inward tenant registry of approved external MCP servers/tools: runtime registration, routing, sessions, health, isolation.                                                                                                                                     |
| **Continuity Bridge**    | The distribution/access product for external AI hosts (ChatGPT, Claude, Perplexity, MCP clients, embedded apps, SDK/ADK, marketplaces, APIs) — governed context and capability access without making MCP the product.                                              |

## Execution and governance

| Term                              | Frozen meaning                                                                                                                                                                                                                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Capability Fabric**             | Provider-neutral registry/resolver for how authorized intent can be performed (tool-to-tool, memory, MCP, agent-to-agent, API, local, AI execution, browser, workflow, human).                                                                                                                       |
| **Capability**                    | What may be done: identity, version, category, inputs/outputs, authority scope, risk, evidence requirements, execution/sync modes, idempotency, compensation, observability. Cognitive Capability (understand/reason/generate/propose) is distinct from Tool Capability (read/write/invoke/execute). |
| **Governance**                    | The cross-cutting authority boundary. Outcomes: ALLOW · DENY · REQUIRE APPROVAL · DELEGATE / ALLOW WITH BOUNDED AUTHORITY. Confidence never grants authority.                                                                                                                                        |
| **Hermes**                        | Coordinator of approved execution: dispatch, retries, timeouts, recovery, evidence capture, verification and reconciliation workflows. Not the AI brain; never owns canonical truth.                                                                                                                 |
| **Outcome Event**                 | An observed provider result — not automatically verified business truth.                                                                                                                                                                                                                             |
| **Verification / Reconciliation** | Expected-vs-actual closure determining whether reality changed as intended; execution is complete only after both.                                                                                                                                                                                   |
| **ContinuityRun**                 | The traceable lifecycle from intent through context, capability, governance, execution, outcome, verification, reconciliation and rehydration; reconstructable via trace/approval/capability_run/execution/verification/reconciliation/continuity_run IDs.                                           |
| **Projection Engine**             | The sole composer of authorized versioned Workbench/context contracts. `Role × Department × Industry × Connector Category × Active Context × Policy`.                                                                                                                                                |
| **Triage**                        | Classifies, links, dedupes, detects conflicts/ambiguity, evaluates materiality/sensitivity/freshness/completeness, stages candidates, routes review. Doctrine: Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result.    |
| **Governed Spine Writer**         | The only path that commits canonical state, enforcing tenant scope, schema, policy, provenance, evidence, idempotency, atomicity.                                                                                                                                                                    |

## Retired and superseded vocabulary (never reintroduce)

| Retired term                                                                                                                             | Status / replacement                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| "Cognitive Twin"                                                                                                                         | **Twin**.                                                                                               |
| "Digital Twin" / `DigitalTwin` as product language                                                                                       | **Twin** (the legacy tenant-schema object name may persist in code only).                               |
| "Twin Workbench" (as a surface label)                                                                                                    | **AI Workbench** (ADR-2026-08-31-01); the deck QA tooling scans for it.                                 |
| "IQ Hub"                                                                                                                                 | **Personal** knowledge surfaces + Spine knowledge promotion; derived-intelligence plane per ADR-005.    |
| "Governor Slack", "AI-Relay Gateway", "Business OS"                                                                                      | January 2026 v11.0 marketing pack — superseded (ADR-2026-09-04-01 §F-3).                                |
| "Monolithic AI Orchestrator"                                                                                                             | Separated: Twin (cognition) · model routing · ADK · Capability Fabric · Governance · Hermes.            |
| "Spine database" as the product definition                                                                                               | The Spine is a logical contract; physical storage is a deployment ADR.                                  |
| Direct agent canonical writes; provider success as final truth; blank manually-built workspace as onboarding; MCP as the core data plane | All prohibited — see the twenty canonical laws.                                                         |
| "Operational truth" / "source of record" as **Spine column or pitch labels**                                                             | **Shared Business Context** — see [`docs/canon/SHARED-BUSINESS-CONTEXT-DIAGRAM.md`](../canon/SHARED-BUSINESS-CONTEXT-DIAGRAM.md). Never pitch Spine as the company brain or CRM replacement. |
| "Coworker" as a retired concept                                                                                                          | **Restored** as a distinct concept by ADR-2026-09-04-03 (contextual companion; not a second authority). |

## Reconciliation terms (2026-11-15)

Added with [ADR-2026-11-15-02](adr/ADR-2026-11-15-02-canonical-documentation-reconciliation.md) (PROPOSED).
Terms marked _proposed_ are not frozen until that ADR and the named decision are accepted.

| Term | Meaning |
| --- | --- |
| **Spine Intelligence Platform** | The headless, independently consumable business-context, integration, capability, continuity and governed-execution platform behind the Gateway. SpineWorkspace is its first-party consumer. |
| **Platform Console** | `apps/platform`: customer and authorized-administrator interface for Platform capabilities (ADR-2026-11-13-04). `apps/platform-console` is not a publication target. |
| **Agentic Home** | The existing Twin Home at `/intelligence/twin` in `apps/platform` (ADR-2026-11-13-01). |
| **Developer Studio** _(proposed, D-05)_ | Governed configuration, composition, testing, preview and release-preparation capability entered from Agentic Home. Not a separate application. See [`46-`](46-DEVELOPER-STUDIO-AND-AGENTIC-HOME.md). |
| **Business domain** _(proposed, D-01)_ | One of the 13 organizational areas (Executive & Strategy … Platform & Administration). Distinct from **domain shell**. |
| **Domain shell** | An implementation identity in `CANONICAL_DOMAIN_SHELL_IDS` with its Work menus, canvases and coordinator agents. |
| **Role level** _(proposed)_ | L1 individual contributor … L7 enterprise leadership; a projection input, never a permission ([`45-` §3.1](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md)). |
| **Super-role** _(proposed, D-04)_ | A governed composition of role projection contracts across domains. A request, never a grant; approvals accumulate, denials win ([`45-` §5](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md)). |
| **Domain coordinator** | A Spine Agent that coordinates a domain's agents under the one Twin. Replaces the "`<Domain>` Twin" labels found in code (G-48). |
| **Twin operating view** | The AI Workbench as seen by the signed-in user's Twin. Whether it may be labelled "Twin Workbench" in UI is decision **D-02**; until then the retirement above stands. |
| **Auto-Tuning** _(proposed, D-06)_ | UI and runtime tuning proposals produced from Learning Fabric signals, governed by risk class and approval mode ([`35-` §9](35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md)). Not an authority. |
| **Mandatory operating view** | A view that is never removed by projection, tuning or entitlement; it renders `setup-required`, `unavailable`, `empty` or `locked` instead ([`44-` §A.6](44-HUMAN-AND-AI-WORKBENCH-SPECIFICATION.md)). |
| **Memory doctrine (extended form)** | "Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes governed results." Equivalent to "Triage classifies. Governance authorizes. Governed Writers commit." — the Pipeline is the governed writer for promotion. |
