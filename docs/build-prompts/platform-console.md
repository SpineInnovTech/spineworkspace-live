# Spine Workspace Platform Console Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-support-apps` owns Platform Console source alongside other smaller applications. Retain its operator authorization and an explicit deployable app root/project where needed. The customer Platform is in `spineworkspace-platform`; Cloudflare operations stay in the services repository. Shared source location does not merge customer/operator permissions.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build and deliver Platform Console through Vercel. Read operational state and issue bounded recovery commands through the Cloudflare service owners under separate operator authority. Keep tenant-content access, access-policy administration and infrastructure release controls scoped to their existing owners.

Edition: consolidated component documentation  
Company: Spine InnovTech Private Limited  
Implementation identifier: SpineWorkspace  
Status: build specification derived from the prompts already supplied

## Purpose and implementation scope

Build the separately authorized Spine InnovTech operator surface. Own estate operations, tenant operational metadata, services, queues, registries, routing, data operations, execution diagnostics, continuity, tuning, security, environments, releases and capacity. Preserve acting operator identity and authorized target-tenant context. Customer tenant administration remains with Platform.

## Mandatory shared instructions

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), and the relevant rows of the [service map](service-map.md) with this document. This document is the complete component specification; shared files define cross-component obligations.

Follow the selected Lovable/Vercel/Cloudflare allocation in [Final stack](final-stack.md). Keep origins, service bindings, identities, stores and credential references in validated configuration and approved adapters. Vendor names in inherited source evidence describe that snapshot; the latest stack decision defines the target application/service allocation. Preserve the verified runtime until the corresponding reviewed cutover is complete; a setting change alone does not migrate identity or data.

Implement this document's owning surface. Neighboring surfaces and their journeys describe integration dependencies and shared acceptance conditions; follow their linked owner documents for their UI. Reuse existing authority, state writers, contracts and design-system components.

Source facts retain their original evidence scope. Reconcile routes, bindings and schemas with the implementation checkout, and distinguish source presence, configured environment and verified runtime. A desired route or directory is not evidence of a deployed service.

## Integration Manager, Spine Tools and Continuity Bridge handoffs

Add separately authorized Integration Manager diagnostics for host manifests, provider accounts, connection bindings, capability eligibility, synchronization, callbacks and dependency health. Use the same records as the customer Platform with an explicit operator scope. Read-only estate visibility does not confer tenant-content access, provider consent or access-policy mutation.

Add operational views for Spine Tools publication profiles and Continuity Bridge prepared/delivered exchanges, expiry, rejected resumes, stale revisions, unknown provider outcomes and reconciliation. A prepared projection is not delivered, and a package outcome is not necessarily canonical completion. Recovery acts through the original owner with tenant, account, Work, operation and attributable operator lineage.

Keep One Access Console responsible for grant/client/publication-audience policy. Keep private MCP Pool and internal management/continuity operations private. Follow [Integration Manager](integration-manager.md), [Spine Tools](spine-tools-mcp.md) and [Continuity Bridge](continuity-bridge-mcp.md) for exact operation mappings and acceptance gates; do not add an arbitrary infrastructure command surface.

## Copy-ready implementation instruction

Act as the responsible product engineer and systems architect for this component. Read the applicable repository instructions and the three shared documents linked above. Inspect the current implementation and produce a page/operation-to-service map before changing ownership. Implement the requirements below using the existing design system, typed adapters, verified identity and authorized service contracts. Keep source evidence separate from desired and runtime-verified state.

Resolve infrastructure through trusted configuration and approved adapters. Keep credentials and privileged service resolution on the server. Derive tenant, Workspace, principal, account/resource scope and grants from verified authority. Preserve the common Human/Twin context, exact-plan governance, provider readback and reconciliation boundaries. Use explicit unavailable or blocked states when a dependency is missing.

Complete the component's bounded end-to-end proof, relevant acceptance gates and a reviewable preview. Deliver implementation changes, configuration/schema compatibility decisions, the exact service map, meaningful verification evidence and remaining dependencies. Follow the existing release process; implementation scope does not itself establish production rollout, secret rotation, external messaging or new customer consent.

## Ownership and handoffs

| Owner | Handoff |
|---|---|
| [Platform](platform.md) | Tenant-facing configuration and administration |
| [One Access Console](one-access-console.md) | Access policy, client/grant operations and audience exposure |
| [MCP Marketplace](mcp-marketplace.md) | Shared catalogue publication and runtime compatibility |
| [Managed Connectors](managed-connectors.md) | Provider-account health, synchronization and revocation |

## Component delivery boundary

Own C01–C13. B01–B14 are customer-surface dependencies owned by Platform. Extend the shared operation manifest for the implemented controls and preserve its other owners. Cross-surface workflows and shared release gates remain visible for integration planning; this component task does not require rebuilding the other surfaces.

## Inspect the existing project before changing its structure

Read the repository instructions, package manager configuration, shared design system, host/route registry, API clients, authentication middleware, projection contracts, and existing Platform implementations.

Inspect these locations when present:

- apps/platform
- apps/platform-console
- apps/auth and apps/one-access
- apps/one-access-console
- apps/activation
- apps/connector
- apps/web
- shared UI, auth, tenancy, capability, projection, governance, and API-client packages
- Gateway, configuration, activation, integration, Spine, projection, Twin, governance, execution, and continuity services

Produce the explicit service ownership and wiring map required in the [shared service ownership map](service-map.md): every surface operation, app adapter, Gateway route/RPC, owning service/package, state writer, environment binding, return event and verification status. Reconcile the pinned baseline with the current checkout. Treat archived implementation reports as historical evidence.

Reuse substantive existing code. Preserve unrelated changes. Do not create a new app, database, auth service, or package merely because the existing implementation has a different name. Consolidate duplicate pages through explicit ownership and compatibility redirects; do not delete working applications before their replacement path is established.

Logical target ownership:

| Owner | Responsibility |
|---|---|
| apps/platform | Customer Platform Board |
| apps/platform-console | Internal Platform Console |
| apps/auth | Historical One Auth scaffold; reuse UI only after reconciling with the verified serving app and configured provider |
| Shared access services/packages | Identity exchange, tenant/workspace resolution, membership and authorization |
| Activation and connection modules | Reusable setup journeys consumed by Platform and onboarding |
| apps/web | Human and Twin Workbench |
| Existing shared services | Authoritative configuration, data, projections, policy, execution, and continuity |

If the existing deployment uses one application, implement clearly separated customer and operator route areas with independent server-enforced permissions. Separate domains or deployments are not themselves authorization controls. Reuse the established host registry; do not create DNS records or invent production URLs.

## Product model and non-negotiable architecture

Spine Workspace is a human–AI shared working environment centered on Business Context and Work.

The shared Platform supports every authorized domain. Account Success may be the first verification workflow; it must not define the product schema, navigation, or capability model.

Preserve these invariants:

1. One shared platform serves all authorized Workbenches.
2. One mandatory Base Spine defines the minimum operating contract.
3. Domain, department, industry, role, connector, and tenant extensions are additive and versioned.
4. The Projection Engine is the sole composer of the canonical SharedWorkbench/projection contract.
5. A frontend or BFF may render, authenticate, route, and adapt transport; it does not independently invent canonical business composition.
6. Every user has one bounded, dynamically role-aware Twin.
7. Human Workbench and Twin Workbench share Work, entities, evidence, approvals, outcomes, and continuity.
8. Twin and specialist agents use permission-filtered context supplied through authorized services. They receive no direct database credentials or unrestricted canonical access.
9. Twin may prepare, propose, delegate, and monitor. Governance establishes authority; Hermes and approved adapters execute.
10. Consequential external actions require the applicable approval bound to the exact plan, followed by provider readback and reconciliation.
11. Triage stages candidates. Governance decides. The canonical promotion pipeline publishes organizational memory.
12. Personal, conversational, agent, staging, and published organizational memory preserve distinct scope and lifecycle.
13. Managed hosts/providers retain their credentials. Do not copy host tokens or implement an independent OAuth connector estate.
14. Existing provider systems remain their systems of record; Spine preserves governed cross-system context, identity, relationships, history, and verified outcomes.
15. Current accepted storage ownership remains intact. Do not reinterpret historical D1/Neon documents as permission to introduce a second canonical writer.
16. Company branding is Spine InnovTech. Product branding is Spine Workspace. IntegrateWise is historical naming unless an existing identifier must remain for compatibility.

Use the current project stack and dependencies. Prefer existing TypeScript, React, UI primitives, routing, data-fetching, and validation patterns. In a greenfield UI builder, use its supported React/TypeScript setup and a typed adapter to the existing Platform APIs. Do not introduce Supabase, an independent login provider, provider SDKs in the browser, or Python into the product.

## Audience and authorization model

Platform Board serves authorized customer members and administrators. Platform Console serves separately authorized Spine InnovTech operators.

Resolve the effective access context on the server from verified identity and authoritative membership/policy:

- Principal and actor type.
- Delegated user where applicable.
- Tenant, organization, and workspace.
- Granted roles and responsibilities.
- Resource/account scope.
- Permissions and allowed capabilities.
- Host/client binding where relevant.
- Authentication assurance and session validity.
- Policy/configuration versions.
- Commercial entitlements.

Tenant ID, role, environment, account ID, or host name supplied by the browser is a requested context, not proof of authority. A business Account ID is not a tenant identifier.

A user can only select organizations/workspaces and role contexts already granted to them. Customer admin status does not confer internal operator access. Operator access does not grant blanket access to customer business content.

Enforce access in APIs, direct route loads, server-side projections, and action execution. Hiding a menu is only presentation. Deny unauthorized resource access and cross-tenant requests without revealing inaccessible data.

Commercial entitlement and security permission are separate checks. Paying for a capability does not grant authority to execute it.

For operator tenant inspection, retain both the acting operator identity and selected tenant context. Support access must be scoped, reasoned, time-bounded where applicable, and audited. Start with operational metadata; customer content access requires the existing explicit support authorization.

## Visual system and application shell

Use a restrained operational design in the current Ice Blue, Blue, and White brand. Reuse the official Spine logo if available; do not invent a biological-spine mark.

Suggested tokens, adapted to existing brand tokens:

- Application background: #F5FAFF
- Main surface: #FFFFFF
- Navigation surface: #EFF6FF
- Primary action: #2563EB
- Primary text: #142235
- Secondary text: #64748B
- Border: #DBE7F3

Use clear typography, consistent spacing, subtle borders, modest corner radii, readable tables, and accessible status indicators. Show text or icons alongside color. Avoid marketing heroes, decorative charts, oversized empty cards, excessive gradients, and ornamental animation.

Platform Board layout:

- Stable left sidebar, approximately 240–260 px expanded, with a collapsed icon mode.
- Header with organization/workspace selector, contextual search, Workbench switch, notifications, help, and account menu.
- Page title, purpose, breadcrumbs where useful, and permission-aware actions.
- Context/readiness banner when the workspace is partial, stale, or degraded.
- Main content with summaries, tables, detail pages, and contextual drawers.
- Data freshness, source, and last-verification metadata where material.

Platform Console uses the same design system with greater information density. Its header makes environment, operator identity, and tenant filter unmistakable. Production context must be visually explicit. A tenant filter never changes the operator's actual grants.

Responsive behavior:

- Sidebar becomes an accessible drawer on narrow screens.
- Tables offer priority columns, horizontal scrolling, and usable record details.
- Forms and drawers remain usable without desktop-width assumptions.
- Keyboard navigation, visible focus, labels, headings, dialog focus management, and screen-reader status text are required.

Render the structural shell immediately. Load protected navigation from a validated bootstrap/projection response. When authorization is unknown, keep restricted content unavailable. Provide bounded loading, timeout, retry, sign-in recovery, and access-denied states. Never leave the sidebar permanently displaying “Loading navigation…”.

## Navigation and routing rules

The route paths below are logical target routes within each application's own base path, not assertions about deployed endpoints. Map them to the established routing conventions and preserve valid deep links.

Operator navigation:

- Operations
- Tenants
- Configuration & Activation
- Services & Runtime
- Registries & Contracts
- Connections & Routing
- Data Operations
- Agents & Sentinels
- Execution & Continuity
- Tuning & Rollouts
- Security & Audit
- Environments & Releases
- Capacity & Commercial Operations

Use grouped navigation and progressive disclosure. Do not expose an undifferentiated list of internal service names to customers. Do not add duplicate “Admin”, “Settings”, or “Paywall” destinations.

Search must operate only over permitted resources. List/detail navigation must support refresh, direct links, back navigation, query-state preservation, and meaningful breadcrumbs. Context changes must invalidate tenant-specific caches and close or revalidate stale forms.

## Platform Console pages

### Operations — /overview, /incidents

Show service health, active incidents, affected tenants, blocked activation, queue pressure, failed executions, unverified outcomes, and recent changes.

Provide filters for environment, tenant, service, severity, time window, and correlation ID. Every operational summary drills into the supporting events or runs.

### Tenants — /tenants, /tenants/:id

Show provisioning/lifecycle state, active configuration, activation readiness, entitlements, usage, service placement metadata, health, and scoped support context.

Provision, suspend, restore, or change tenant limits only through existing operator capabilities with effect preview, required approval, and audit. Avoid exposing customer content by default.

### Configuration & Activation — /configuration, /activation

Inspect platform/environment configuration, tenant compilation results, version drift, failed activation steps, dependency failures, and rollback state.

Operators can diagnose and invoke authorized recovery. The Console must use the same configuration and activation services as the Board.

### Services & Runtime — /services, /queues, /schedulers

Show actual service dependencies, health probes, runtime versions, queues, consumers, dead letters, schedules, and capacity signals.

Expose safe diagnostics and policy-bound recovery actions. Do not manufacture status cards for integrations that have no operational endpoint.

### Registries & Contracts — /registries

Inspect versioned schema modules, domain packages, projections, capability definitions, tool contracts, event contracts, and compatibility constraints.

Support appropriate draft, validated, approved, active, deprecated, and retired lifecycle operations where APIs exist. Show package provenance, manifest/hash, schema compatibility, owner, and audit.

Publication/activation is a versioned controlled operation, not a direct browser update to a canonical registry table.

### Connections & Routing — /connections, /routing, /network/mcp

Inspect provider/adapter health, consent and revocation propagation, host bindings, capability routes, tool compatibility, and routing failures.

Keep provider account, connection route, credential owner, and capability identity distinct. Explain why a route is unavailable or ineligible. Diagnostic access does not authorize provider actions.

### Data Operations — /data, /data/reconciliation

Inspect ingestion, parsing, normalization, mappings, identity-resolution conflicts, freshness, indexing, projection invalidation, and promotion failures.

Provide lineage from source observation to canonical accepted state. Recovery uses governed existing commands. Do not permit arbitrary SQL or raw canonical writes from this UI.

### Agents & Sentinels — /agents, /sentinels

Show registered agents, manifest versions, purpose, authority envelope, allowed capabilities, permitted context scopes, model routing profile, health, assignments, and telemetry.

Sentinels observe authorized projections, evidence, health telemetry, and event ledgers. They raise signals; they do not independently repair systems or bypass approvals. Use event-driven or approved scheduled observation rather than a new source-polling silo.

Show Health, Drift, Security, Policy, Signal, and Cost watcher classes when supported. Clearly distinguish registered, enabled, reachable, active, and degraded states.

### Execution & Continuity — /executions, /continuity

Inspect Work-linked runs, approved plans, step attempts, checkpoints, approval waits, provider acknowledgements, readback, reconciliation, and closure.

Show ambiguous, partial, mismatched, failed, cancelled, and verified outcomes distinctly. Operators must not transform a technical receipt into business completion by changing a UI status.

### Tuning & Rollouts — /tuning, /rollouts

Show tuning candidates, policy evaluation, configuration diffs, deployment cohorts, observation windows, outcomes, acceptance/rejection, and rollback.

Limit runtime tuning to approved bounds. Permission, schema, governance, and institutional-memory changes require their own governed release paths.

### Security & Audit — /security, /audit

Show operator access, scoped support sessions, authentication failures, authorization denials, policy changes, key/signing metadata, and immutable administrative audit.

Show secret references and health only. Do not expose raw provider tokens or secret values. Audit views must be filtered and redacted according to operator scope.

### Environments & Releases — /environments, /releases

Show actual environments, build/release versions, service configuration, migrations, rollout health, and rollback references.

Preserve the established CircleCI and release/promotion policy. Do not introduce automatic production deployment on push or replace the existing CI system to complete a UI task.

Deployment actions require an existing supported capability and release authorization. This prompt alone does not authorize production deployment, DNS changes, destructive migrations, credential rotation, or removal of tenant data.

### Capacity & Commercial Operations — /capacity, /commercial

Show operational consumption, service budgets, tenant quotas, entitlement mismatches, and billing-integration health.

Customer billing data remains permission-filtered. Commercial adjustments use authorized workflows, with before/after values and audit.

## Shared interaction and component requirements

Reuse one design system and a small coherent set of reusable components:

- Organization/workspace selector and operator environment/tenant selector.
- Permission-aware navigation and action controls.
- Search/filter/sort/pagination toolbar.
- Data table with selectable columns and meaningful empty states.
- Entity/resource header and detail drawer.
- Status/freshness/coverage indicators.
- Connection card, capability card, and dependency inspector.
- Activation stepper and run timeline.
- Version diff, impact preview, and change history.
- Approval card with exact version and evidence.
- Execution timeline with verification/reconciliation state.
- Evidence viewer and source/provenance links.
- Scoped memory review and lifecycle badge.
- Tuning explanation and rollback comparison.
- Audit/correlation inspector.
- Inline form validation, error summary, and retry/recovery panel.

Define action behavior before adding buttons. A button must invoke a supported operation, navigate to a real destination, or be visibly disabled with a reason. A toast alone is not implementation.

Handle unsaved changes, stale versions, duplicate submissions, loading, cancellation, validation errors, access changes, and service failures. Do not optimistically render external mutations or memory publication as completed before server confirmation.

## Platform Console: page-to-service and operator-control map

Console uses the same service estate through a separately authorized operator audience. Every tenant-specific operation retains both acting operator and selected tenant. A customer admin API must not become an estate API merely because Console calls it.

| ID / page group | Read contract and service sources | Authorized operator command owner | Required evidence and return path |
|---|---|---|---|
| C01 Operations | Gateway readiness, telemetry, signals, service/run health and incident records | Existing incident owner for acknowledgement; failing service owner for a supported recovery | Incident → affected service/version → tenant/config/run → observed recovery; do not invent throughput or heartbeat data |
| C02 Tenants | tenants/admin operational inventory, activation and billing metadata | tenants/admin lifecycle commands under explicit operator authority | Lifecycle outcome, audit, affected grants and service readiness; customer content stays separately scoped |
| C03 Configuration & Activation | Existing configuration owner, onboarding-activation, runtime wiring and installation/step evidence | Configuration/activation owners with Govern for protected changes | Exact configuration, dependency, manifest and activation versions; rollback/resume uses original lineage |
| C04 Services & Runtime | Deployment registry/bindings, Gateway, telemetry, queue/scheduler observations and each service's health | Owning runtime's bounded retry/pause/resume command or established infrastructure workflow | Environment, revision, binding, queue/consumer, attempt and resulting health; no arbitrary infrastructure command box |
| C05 Registries & Contracts | Capability, agent, schema, projection, provider and event registries from existing services/packages | Each registry's explicit owner; Govern for governed changes | Version diff, compatibility, dependent surfaces, rollout status and conformance evidence |
| C06 Connections & Routing | connector, connector-sync, integration-management-mcp, mcp-pool, mcp-connector and provider-management-mcp | Respective managed connection/routing owner; user/provider consent remains with its actual owner | Selected route/host/connection references, grant, scope, health, routing version and affected capabilities |
| C07 Data Operations | pipeline, loader, normalizer, schema-ai, Spine and existing store/file runtime diagnostics | Pipeline/reconciliation owner for replay or repair; canonical publication remains with authorized writer | Source cursor, dedupe key, schema/mapping version, candidate/provenance, quarantine/DLQ state and resulting canonical version |
| C08 Agents & Sentinels | agent-registry, intelligence, iw-agent-runtime, twin-orchestrator, signals and telemetry | Registry/runtime owner changes bounded definitions or pauses supported execution; Govern authorizes applicable changes | Agent/version/tools/context bounds, run and signal provenance; Sentinels raise observations without independent corrective authority |
| C09 Execution & Continuity | Govern approvals, Hermes attempts/readback/reconciliation, continuity/session-logs and Twin run references | Govern/Hermes/continuity owners for supported cancel, resume or reconciliation commands | Original Work, plan hash, approval, attempt, provider receipt, observed state and closure |
| C10 Tuning & Rollouts | Configuration/projection versions, signals, telemetry and existing rollout owner | Govern plus config/projection/rollout owner | Cohort, baseline, expected effect, measured result, stopping condition and rollback version |
| C11 Security & Audit | One Access/access audit, Gateway authorization evidence, tenants/admin, Govern and service audit trails | Existing access/security owner for bounded revocation or policy change | Reason, actor, target, expiry where relevant, immutable audit and downstream revocation enforcement |
| C12 Environments & Releases | Environment bindings, deployment metadata, CircleCI/release evidence and approved deployment adapters | Existing release system; deployment-mcp only if its authorized integration is proven | Revision, target environment, approval/gates, rollout result and rollback; no implicit production deploy |
| C13 Capacity & Commercial Operations | telemetry, pipeline/queue load, service usage, billing and tenant entitlements | Billing/commercial owner or established capacity workflow according to authority | Meter provenance, period, tenant allocation, quota/entitlement versions and measured outcome |

## One Auth, Workbench, and channel handoffs

Use the currently verified identity/session flow selected by trusted server configuration and described in the One Access baseline. The inspected release uses Neon Auth; this is deployment evidence, not a provider hardcoded into product requirements. Preserve supported enterprise federation, invitations, workspace resolution, session renewal/revocation, step-up requirements, and validated return destinations.

Do not introduce Clerk, Supabase Auth, or another independent identity authority. Implement account settings or identity administration through existing services.

A Platform deep link from Workbench should retain the validated workspace and relevant Work/entity/connection reference. Returning to Workbench should restore useful context without carrying secrets or trusting URL parameters as grants.

Human Workbench and Twin Workbench receive capability availability, context freshness, configuration readiness, and approval updates through the shared contracts. Changing Platform settings should invalidate affected projections and trigger appropriate rehydration.

Host-first entry and web-first entry resolve the same principal and memberships. A host connection does not grant access to all of that host's private tools. Host-composed execution, supported delegation, and managed direct connections retain separate routes and evidence.

The Communication Bridge preserves Work/context references and provenance across supported channels. Any external approval must become an authenticated, tenant-scoped, version-bound approval event. A message or reaction alone cannot bypass Governance.

## Typed contracts and API adapter layer

Use existing versioned contracts as the transport authority. The following are required logical UI models, not a mandate to invent these exact endpoint names or duplicate backend tables.

| Contract | Minimum information |
|---|---|
| Bootstrap/access context | Principal, tenant, organization, workspace, granted roles, permissions, entitlements, host context, configuration/policy versions |
| Connected environment item | Provider/account identity, origin, owner, connection/binding references, authorization, scopes, capabilities, health, freshness, interaction/background availability |
| Workspace configuration | Scope, version, source-layer versions, declarative settings, validation, lifecycle, active version, rollback reference |
| Activation run | Run/step IDs, required dependencies, step state, timestamps, evidence, errors, retry eligibility, readiness criteria |
| SharedWorkbench/projection | Projection/version, authorized resource scope, views, data, available actions, approvals, provenance, freshness, coverage, tuning metadata |
| Capability descriptor | Identity/version, business intent, input/output schema, context dependencies, eligible routes, risk, policy/approval requirements |
| Work assignment | Work/task/assignment IDs, objective, assignee, capability, context reference, constraints, dependencies, expected outcome, evidence and escalation requirements |
| Proposal/action plan | Version/hash, actor, target, action parameters, credential owner/route, scope, preconditions, evidence, expected effect, expiry, approval requirement |
| Approval decision | Proposal/version, authenticated approver, authority, decision, policy version, timestamp, audit reference |
| Execution/outcome | Run/step/attempt IDs, approved plan, idempotency, provider receipt, observed state, verification, reconciliation, closure |
| Memory candidate/publication | Scope, Work/entity links, content revision, evidence, provenance, conflict/freshness, review state, promotion/publication reference |
| Tuning change | Scope/domain, before/after versions, diff, reason/evidence, expected outcome, risk, approval, cohort, measurement, rollback |
| Audit event | Actor, tenant, target, event, timestamp, correlation/causation, policy/approval references, redacted evidence |
| Operator support context | Acting operator, selected tenant, permitted resources/actions, reason, expiry, audit |

Build typed API adapters with runtime validation according to the project's existing conventions. Centralize loading, pagination, filtering, errors, mutations, and invalidation rather than scattering fetch calls and shape assumptions throughout pages.

Preserve appropriate tenant/workspace, actor, correlation, policy, version, and idempotency context. Trusted identity must come from the server, even where the client transmits an existing opaque reference.

Keep an endpoint-to-contract mapping linked to the mandatory operation manifest in the [shared service ownership map](service-map.md), with:
- Existing endpoint/service owner.
- Required request and response.
- Authorization requirement.
- Read versus command semantics.
- Supported states and errors.
- Implementation status: verified, integrated but unverified, missing, or blocked.

Do not guess an endpoint and interpret a successful generic HTTP response as a working integration. Do not rename backend concepts silently; adapt them explicitly.

Use existing session/token handling and CSRF/CORS mechanisms. Never put tokens in query strings or expose service credentials through frontend environment variables. In a trusted BFF, preserve actor, tenant, scope, and downstream policy enforcement.

## State, freshness, and failure behavior

Model separate dimensions separately:

1. Authentication and permission.
2. Configuration lifecycle.
3. Connection authorization and health.
4. Activation progress.
5. Data availability, freshness, and coverage.
6. Capability eligibility.
7. Proposal and approval lifecycle.
8. Execution and verification.
9. Memory review and publication.
10. Tuning rollout and measurement.

Do not collapse these into one “Connected”, “Active”, or “Success” badge.

Every data-backed surface must handle initial loading, ready, empty, partial, stale, degraded, not configured, authentication required, forbidden, unavailable, offline where supported, validation failure, and version conflict.

Show material timestamps such as data as-of, last successful sync, last health check, and last verification with clear labels. Do not imply live synchronization merely because a page renders.

Event subscriptions or the existing polling mechanism should refresh affected projections after configuration activation, scope changes, revocation, approvals, execution, reconciliation, memory promotion, and tuning changes. Use targeted invalidation rather than reloading everything.

On tenant/workspace changes, clear protected client state and revalidate outstanding operations. Browser history and cached responses must not leak data from the previous context.

Error messages should explain the failed operation, useful recovery, and a support/correlation reference. Redact sensitive internals from customer errors. Provide richer authorized diagnostics in Console.

## Governed changes and verified execution

Implement the shared command pattern for consequential operations:

1. Prepare the exact proposed change and show its material effect.
2. Resolve the actor, resource scope, capability, dependencies, and eligible route.
3. Evaluate current policy and approval authority.
4. Freeze the plan/version and bind approval to it.
5. Revalidate expiry, revocation, resource version, current authority, and required preconditions before execution.
6. Execute through the approved service/adapter with idempotency.
7. Record provider acknowledgement as an intermediate result.
8. Observe/read back the actual provider or service state.
9. Reconcile expected and observed effects.
10. Promote accepted outcomes through the proper writer, emit audit/events, and refresh projections.

A material change to target, provider, credential owner, route, transport, parameters, content, or approved scope invalidates the old approval where required by the contract. Do not silently choose a different route after approval.

Do not let model confidence, a browser click, an agent message, a role label, or an operator view manufacture authority.

Treat ambiguous provider outcomes as unresolved. Read back/reconcile before retrying an effect that may already have occurred. Cancellation of a local run does not prove that an external effect was reversed.

Personal low-risk settings can follow normal authorized preference writes. The approval model should reflect actual policy rather than forcing a human approval for every filter, tab, or draft keystroke.

## Required connected workflows

Implement and demonstrate these journeys with the appropriate actual service contracts.

### Journey A — First organization activation

One Auth → authorized organization/workspace → business profile → discover existing estate → Connected Tray → select allowed tools → managed consent → configuration validation → activation → hydration → usable projection → readiness evidence → return to Workbench.

The journey must resume after interruption and support partial activation.

### Journey B — Add or reconnect a tool

Inspect dependency need → open provider/account detail → managed connection or supported host delegation → verified scope/account binding → activate relevant capabilities → ingest permitted data → update coverage/projection → show what became usable.

Connecting a tool must not widen unrelated user or host permissions.

### Journey C — Change shared configuration

Edit draft → validate → preview diff/dependencies → required approval → activate exact version → observe runtime convergence → confirm verified state or show recovery/rollback.

### Journey D — Review organizational memory

Twin/source evidence → staged candidate → authorized review → version-bound decision → canonical promotion → retrieval/index update → published item visible to its permitted audience.

Rejected, deferred, or unapproved material must not appear as published truth.

### Journey E — Recover an operational failure

Console identifies affected tenant/service/run → inspect correlation and evidence → determine whether effect is known or ambiguous → authorized reconciliation/retry/rollback → observe result → update Board/Workbench state → close with audit.

### Journey F — Revoke access

Authorized revoke → invalidate grant/binding → disable dependent routes and actions → update projections → handle in-flight runs under policy → preserve history and provenance → display unresolved outcomes honestly.

### Journey G — Apply bounded tuning

Observe approved signals → create tuning candidate → evaluate policy → apply permitted reversible personal change or request shared-change approval → publish version → measure → retain or roll back → show explanation.

### Journey H — Workbench/Twin continuation

Human/Twin requests a capability using the shared Work context → Platform supplies eligible configuration/route/policy → approved execution completes and is reconciled → the same Work record, approval, and evidence update in all authorized surfaces.

## Fixtures, previews, and honest implementation status

Use real existing APIs when available. Do not enable fake sessions, mock authentication, generated tenant records, or hidden fallback data in the production experience.

Component fixtures and mocked contract tests may exist only in clearly isolated development/test contexts. They must not activate provider actions, create a bypass around One Auth, or become a fallback when live requests fail.

A frontend-only environment may display a designed empty or “service unavailable” state while its adapter is incomplete. Include the specific missing integration in the handoff. Do not present that screen as successfully integrated.

Do not seed invented customers, usage, revenue, connection health, invoices, agent activity, or completed runs into the live UI.

Use real logos/assets already provided or neutral labeled provider icons. Do not fabricate product screenshots or customer proof.

Persist authoritative records through their owning backend. Local storage is appropriate only for non-sensitive presentation preferences allowed by project policy; it is not a database for connections, permissions, approvals, activation, Work, or organizational memory.

## Implementation sequence

Work through these stages without stopping for routine confirmations:

1. Audit existing applications, routes, services, contracts, and UI components; resolve the the [shared service ownership map](service-map.md) service inventory and current environment bindings.
2. Establish the operation manifest, command/state ownership, validated bootstrap context, and stable Board/Console shells.
3. Implement shared typed adapters against the mapped app/Gateway/service contracts, state handling, permission behavior, and reusable components.
4. Complete one vertical path: connection discovery → configuration → activation → real readiness → Workbench handoff.
5. Add capability inspection, governance, execution evidence, and reconciliation.
6. Add Business Context, Knowledge/Memory, workflows, organization access, billing, and developer surfaces.
7. Complete Console diagnostics, registries, tenant lifecycle, agent/Sentinel views, and release visibility.
8. Add bounded tuning with explanations and rollback. Start shared/structural tuning in recommendation mode.
9. Verify meaningful flows, direct-route access, responsive behavior, and failure recovery.
10. Deliver the reviewable preview and precise implementation report.

Build in coherent increments using the existing stack. Do not rewrite all shared services or optimize every runtime before one end-to-end proof exists.

Make reversible implementation choices autonomously. Ask only when a real missing decision, credential, access boundary, or destructive/production operation blocks further authorized work. Complete everything else first.

## Meaningful verification and acceptance criteria

Use the project's existing verification tools. Add tests for consequential boundaries and regressions rather than tests that merely repeat markup or implementation details.

### Service mapping and integration

- Every implemented Board/Console action has an operation record linking its adapter, actual entrypoint, owner, state and return path.
- The chosen environment's bindings and caller/handler contracts support the first vertical workflow.
- Canonical projection composition, claims resolution, and governed dispatch use their recorded owners, including explicit compatibility seams.
- Preview/process-local state is not presented as a durable service integration.
- The observed outcome refreshes the authorized Board and relevant Human/Twin Workbench state.
- Unresolved prefixes, catch-all routing, missing permissions and unavailable dependencies remain explicit gaps.

### Access and isolation

- Unauthenticated protected routes use the canonical sign-in flow.
- Expired sessions have a recoverable path.
- A customer administrator cannot access operator APIs or Console routes.
- Tampering with tenant, workspace, account, role, environment, or host inputs cannot expand authority.
- Direct URL loads enforce the same permissions as navigation.
- Switching context does not reveal cached records from another tenant/workspace.
- Revoked access is enforced at execution, not merely after a future page reload.

### Configuration and activation

- Saved configuration is distinguishable from active configuration.
- A stale edit produces a visible conflict rather than overwriting a newer version.
- Activation resumes at the correct checkpoint.
- Failed or partial activation does not report full readiness.
- Required readiness evidence is inspectable.
- A successful connection changes actual capability/coverage state.

### Governance and execution

- Approval belongs to the exact proposal revision and authorized actor.
- Material plan changes cannot reuse the old approval.
- Duplicate submissions do not create duplicate external effects.
- Unknown external outcomes enter reconciliation.
- Provider acknowledgement alone is not shown as verified completion.
- Operator recovery preserves the original work/approval/audit lineage.

### Context and memory

- Missing data is explicitly unavailable/partial, not fabricated.
- Source freshness and coverage affect dependent actions and metrics.
- Revoking a connector disables dependent actions while preserving governed history.
- Pending/rejected/deferred memory does not appear in published-memory retrieval.
- Approved memory becomes retrievable only after successful canonical promotion.

### UI and behavior

- All navigation destinations exist and support direct links.
- No permanent loading-navigation state.
- No dead buttons or success-only toasts.
- Forms validate and preserve useful input after recoverable failures.
- List filters, sorting, pagination, details, and back navigation work.
- Permission-denied, empty, partial, stale, degraded, and unavailable states are readable.
- Critical flows work at desktop and narrow widths with keyboard access.
- Shared components look and behave consistently.

### Tuning and operations

- Personal changes have explanation and undo.
- Shared changes follow policy and versioning.
- Sentinels create bounded signals rather than independent corrective actions.
- Console traces link observed failures to affected tenants, configurations, runs, and outcomes.
- Rollback and retry controls are shown only when supported and authorized.

Run local static checks and meaningful integration/browser checks where available. For live external mutation tests, use only an explicitly authorized test environment, target, and exact operation. Do not send real messages or alter production records merely to prove a button works.

Record each gate as passed with evidence, failed, blocked, or not tested. Existing historical claims do not count as current verification.

## Definition of done and delivery report

The implementation is complete only when:

- Board and Console have clear audiences, ownership, and server-enforced access.
- Every required route has meaningful content and state behavior.
- Real operations use their owning shared services, with the the [shared service ownership map](service-map.md) manifest and page-to-operation coverage complete for the implemented scope.
- One Auth and Workbench handoffs preserve validated context.
- Connection, configuration, activation, freshness, approval, and verification states are distinct.
- Consequential changes use the governed command path.
- No independent auth, database, connector credential estate, or duplicate approval system has been introduced.
- The first integrated vertical path is demonstrated with current evidence.
- Missing services and unverified behavior are reported honestly.
- The code is maintainable within the existing repository and design system.

Return:

1. What was implemented and why.
2. Preview URL or verified local run instructions.
3. Route/audience ownership summary.
4. API/service integration matrix and machine-readable operation manifest, including state writers, per-environment bindings, event/closure paths, compatibility seams and current evidence status.
5. Important files changed.
6. Checks performed and observed results.
7. Remaining blockers with exact dependency, owner, and impact.
8. Any migration or production release work still requiring separate authorization.

Do not call the whole platform “production-ready” based only on UI rendering, a build passing, or successful mock responses.

Begin with the repository and contract audit, then implement the connected Platform experience through the stages above.

---

## Source context for this prompt

This prompt consolidates the user's current decisions, supplied architecture documents, and the pinned repository inspection documented in the [shared service ownership map](service-map.md). Version 1.1 adds complete service-directory responsibility mapping, all Board/Console page mappings, concrete transport evidence, state/return paths, known gaps and implementation gates. Source inspection is not live deployment verification. Current user requirements govern conflicts in older branding, hosting, connector ownership, role-specific Twin naming, or application inventories.

Primary inputs:

- Full Canonical Ontology and End-to-End Work Model: Business Context, Work Graph, Human/Twin surfaces, bounded context, governance, communications, and memory.
- Canonical Product and Architecture: mandatory Base Spine, shared platform responsibilities, stable shell, and sole Projection Engine ownership.
- Repository, Runtime and Contract Topology: frontend/backend dependency direction and versioned API families.
- Adaptive Workbench and Platform Auto-Tuning Specification: bounded adaptation, policy, measurements, and rollback.
- External Activation Architecture: Connected Tray, declarative configuration, activation verification, and managed external-user setup.
- Human Workbench and Agentic Workbench IA: complementary operating views over shared Work.
- Triage and Organizational Memory Canonical: candidate/review/promotion boundaries.
- Adaptive Spine Expansion Algorithm: provider-neutral extensions, availability, freshness, capability eligibility, and incremental projection updates.
- Host-Aware Continuity Runtime: host custody, validated capability availability, governed execution, and reconciliation.
- Agent Registry and Sentinels: registered bounded agents and observation-only watchers.

Relevant uploaded references:
- Core document pack: https://chatgpt.com/library?file_id=libfile_1ef59eed37648191babcc08a5e32403c&account_id=personal
- Full ontology: https://chatgpt.com/library?file_id=libfile_25158bde451481918fb699d8971b52dc&account_id=personal
- Adaptive expansion: https://chatgpt.com/library?file_id=libfile_e024e9a2d11c8191be4799b9c7ea3490&account_id=personal
- Host-aware runtime: https://chatgpt.com/library?file_id=libfile_5494f52a057481919f55617b6c4aa5a3&account_id=personal
- Agent registry: https://chatgpt.com/library?file_id=libfile_6c66950ee878819199f744cb34b37bec&account_id=personal

These references explain provenance; the actionable requirements are included in the prompt and do not depend on a builder having access to ChatGPT file links.

## Source documents and consolidation notes

This component is reorganized from the complete source specifications below. The latest instruction requiring infrastructure configuration overrides older provider-specific implementation wording. The early Platform identity assumption is aligned with the later verified One Access baseline. Original source numbering has been removed from headings; stable page, operation and acceptance identifiers are retained.

- [Platform and Platform Console](https://chatgpt.com/library?file_id=libfile_341c5dd804f88191b06ace386f4f2a41&account_id=personal)
- [One Auth and One Access](https://chatgpt.com/library?file_id=libfile_d1849e000ef881918f7b1fcc46e187bb&account_id=personal)
- [Connector Marketplace and Managed Connectors](https://chatgpt.com/library?file_id=libfile_ca4ae600a79081918aaad833105de9a5&account_id=personal)

[C_P1]: https://chatgpt.com/library?file_id=libfile_a47d3241936c81919cd527628dd61800&account_id=personal
[C_P2]: https://chatgpt.com/library?file_id=libfile_341c5dd804f88191b06ace386f4f2a41&account_id=personal
[C_P3]: https://chatgpt.com/library?file_id=libfile_d1849e000ef881918f7b1fcc46e187bb&account_id=personal
[C_P4]: https://chatgpt.com/library?file_id=libfile_3f4a503936fc8191b4ee3b4639eac986&account_id=personal
[C_P5]: https://chatgpt.com/library?file_id=libfile_a6204fcd36fc8191b2a8521f79dab589&account_id=personal
[C_C1]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/contracts/src/managed-connections.ts
[C_C2]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/managed-connection-intents.ts
[C_C3]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/lib/connect/registry.ts
[C_C4]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/lib/connect/runtime.ts
[C_C5]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/pipeline/src/canonical/connection-binding-store.ts
[C_C6]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/connector-ecosystem-reuse.ts
[C_C7]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/capability/src/binding-authority.ts
[C_C8]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/connected-ecosystem.ts
[C_C10]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/index.ts
[C_C11]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/connector/src/index.ts
[C_C12]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/loader/src/index.ts
[C_C13]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/connector-sync/src/index.ts
[C_C17]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/lib/connect/retired-route.ts
[C_C18]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/lib/services/connectors.ts
[C_C19]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/connector/components/marketplace.tsx
[C_C20]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/components/connectors/connector-catalog.tsx
[C_C21]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/app/api/v1/connections/provider-connect/route.ts
[C_C22]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/app/api/v1/connections/%5Bprovider%5D/route.ts
[C_V1]: https://vercel.com/docs/connect
[C_V2]: https://vercel.com/docs/connect/concepts/authentication
[C_V3]: https://vercel.com/docs/connect/concepts/installations
[C_V4]: https://vercel.com/docs/connect/concepts/project-links
[C_V5]: https://vercel.com/docs/connect/concepts/triggers
[C_V6]: https://vercel.com/docs/connect/ts-sdk-reference
