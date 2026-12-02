# Spine Workspace Platform Build Prompt

## Completeness revision — 5 November 2026

This edition defines **42 explicit Platform page contracts in nine navigation groups**, with the corresponding target operation catalogue. It replaces the earlier fourteen broad navigation groups as the primary build scope. B01–B14 remain compatibility/coverage identifiers; the crosswalk below preserves their requirements. IM01–IM12 remain Integration Manager view identifiers under the same Platform ownership.

The earlier material established architecture and broad journeys but left several modules without buildable screen/action/service contracts. This revision makes model routing, agents/delegation, skills/packages, sentinels, Base Spine/schema releases, mappings/identity resolution, data quality, retrieval, memory, continuity, operating-model metrics/goals, commercial controls and lifecycle/offboarding explicit. It also resolves the outdated one-application fallback and separates customer configuration releases from operator infrastructure deployment.

**Evidence status:** this is an expanded build specification and documentation audit. Page routes and operation IDs are targets. The current implementation, configured environments and live behavior have not been re-inspected or tested in this revision. Existing source references are pinned historical evidence, not current deployment claims. Use [platform-page-manifest.json](platform-page-manifest.json) for the specification ledger and fill actual handlers/evidence during implementation. See [platform-completeness.md](platform-completeness.md) for the audit and release coverage rules.

The scope is complete against the decisions and supplied materials consolidated here; this does not assert that every feature is implemented or that unknown future requirements are settled. Unavailable owner contracts become named implementation blockers, not fake functionality or silently omitted pages.

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-platform` owns the standalone Vercel customer Platform project. Integration Manager, customer Connector/MCP marketplaces and Activation Hub are canonical modules/routes here. Build independently from Workbench and support apps; consume versioned Cloudflare contracts and configured cross-application links. Operator consoles remain in the supporting-apps repository.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build and deliver this customer Platform application through Vercel. Its tenant/configuration/administrative operations use the authoritative Cloudflare services. Integration Manager and related Platform areas share the same connection/access/configuration owners. A thin application adapter may support rendering/session transport; business authority stays with the Cloudflare service owner.

Edition: expanded Platform implementation contract — 42 pages / nine groups  
Company: Spine InnovTech Private Limited  
Implementation identifier: SpineWorkspace  
Status: specification expanded; current implementation and deployment remain unverified

## Purpose and implementation scope

Build the standalone tenant-scoped customer Platform: the administrative control surface through which an authorized customer defines how Spine Workspace should operate, connects its permitted estate, activates verified capabilities, governs data/AI/automation, observes actual outcomes and manages its lifecycle. The customer performs daily business work in the separate Lovable Workbench; Platform configures and operates its shared foundation.

Complete the 42 page contracts, their service-backed commands, lifecycle/error states, cross-app handoffs and evidence gates below. Use one shared Base Spine, one dynamically role-aware Twin, source-backed Business Context and the existing authority/writer per concern. Integration Manager, customer marketplaces and Activation Hub are modules of this Platform application. Dedicated module documents provide deeper behavioral requirements, not additional repositories or competing state stores.

Internal runtime deployment, cross-tenant operations, raw infrastructure topology, secret administration, global publisher trust/quarantine and operator incident response belong to Platform Console. Personal identity/session controls belong to One Access; login and secure entry belong to One Auth. Canonical business approvals retain the verified Workbench approval contract. Customer-facing metadata and links may appear here without transferring their authority.

## Mandatory shared instructions

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), and the relevant rows of the [service map](service-map.md) with this document. This document is the complete component specification; shared files define cross-component obligations.

Follow the selected Lovable/Vercel/Cloudflare allocation in [Final stack](final-stack.md). Keep origins, service bindings, identities, stores and credential references in validated configuration and approved adapters. Vendor names in inherited source evidence describe that snapshot; the latest stack decision defines the target application/service allocation. Preserve the verified runtime until the corresponding reviewed cutover is complete; a setting change alone does not migrate identity or data.

Implement this document's owning surface. Neighboring surfaces and their journeys describe integration dependencies and shared acceptance conditions; follow their linked owner documents for their UI. Reuse existing authority, state writers, contracts and design-system components.

Source facts retain their original evidence scope. Reconcile routes, bindings and schemas with the implementation checkout, and distinguish source presence, configured environment and verified runtime. A desired route or directory is not evidence of a deployed service.

## Integration Manager, Spine Tools and Continuity Bridge handoffs

Add [Integration Manager](integration-manager.md) as the dedicated customer control surface for the connected estate. Its IM01–IM12 pages cover hosts/assets, provider accounts, bindings/consumers, capability routes, mappings, sync/events, activation, health/recovery, continuity, usage/impact and audit. Reuse the existing Platform shell and current connection records; implement a route registry entry rather than duplicating account state in each marketplace.

Marketplace setup opens the corresponding Integration Manager record. Access changes go to One Access; desired configuration stays with Configuration Manager; achieved readiness stays with Activation Hub. The manager composes these owners and links to their exact blocking steps. Display connected, discovered, authorized, executable, ingestible, persistent, resumable and verified state separately.

Expose [Spine Tools](spine-tools-mcp.md) connection/profile information and [Continuity Bridge](continuity-bridge-mcp.md) Work/checkpoint state through their existing authorized owners. Prove one host completing a governed action and resuming the same Work before broad cross-host features. The Platform UI must not publish internal management tools or approve an action through an MCP call.

## Copy-ready implementation instruction

Act as the responsible product engineer and systems architect for this component. Read the applicable repository instructions and the three shared documents linked above. Inspect the current implementation and produce a page/operation-to-service map before changing ownership. Implement the requirements below using the existing design system, typed adapters, verified identity and authorized service contracts. Keep source evidence separate from desired and runtime-verified state.

Resolve infrastructure through trusted configuration and approved adapters. Keep credentials and privileged service resolution on the server. Derive tenant, Workspace, principal, account/resource scope and grants from verified authority. Preserve the common Human/Twin context, exact-plan governance, provider readback and reconciliation boundaries. Use explicit unavailable or blocked states when a dependency is missing.

Complete the first bounded end-to-end proof, then all in-scope page/operation acceptance gates and a reviewable preview. The first proof establishes integration viability; it does not close the remaining catalogue. Deliver implementation changes, configuration/schema compatibility decisions, the exact service map, meaningful verification evidence and remaining dependencies. Follow the existing release process; implementation scope does not itself establish production rollout, secret rotation, external messaging or new customer consent.

## Ownership and handoffs

| Owner | Handoff |
|---|---|
| [Platform Console](platform-console.md) | Shared-service estate and internal operations |
| [One Access](one-access.md) | Effective identity, membership, consent and grants |
| [Activation Hub](activation-hub.md) | Evidence-backed configuration activation |
| [Connector Marketplace](connector-marketplace.md) and [Managed Connectors](managed-connectors.md) | Discovery/setup and connection runtime |
| [Twin Workbench](twin-workbench.md) | Shared business context and Work continuation |

## Component delivery boundary

Own PL01–PL42 in `spineworkspace-platform`. B01–B14 are retained coverage aliases, not fourteen finished screens. C01–C13 remain separately authorized operator dependencies owned by Platform Console. IM01–IM12 map to canonical pages below; do not create duplicate data stores or independent versions of those pages.

Maintain the shared operation manifest for every visible read, command and cross-app continuation. Each operation must identify one actual authoritative handler/writer or a named blocker. Existing neighboring applications can satisfy shared journeys; building this component does not authorize rebuilding their UI or moving their authority into Platform.

Each page may contain list, detail, configuration and history states. The catalogue count is 42 module/page contracts, not a promise of exactly 42 browser URLs or 42 services. Permission-aware navigation shows only the appropriate groups and destinations, with progressive disclosure for advanced administration.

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

| Target repository | UI or service ownership | Historical source inputs, when present |
|---|---|---|
| `spineworkspace-platform` | Standalone Vercel customer Platform, Integration Manager, customer marketplaces and Activation Hub | `apps/platform`, reusable customer setup/connector/activation UI |
| `spineworkspace-workbench` | Standalone Lovable Human/Twin Workbench, Application/Canvas, canonical human review UX | `apps/web` frontend and relevant workbench UI |
| `spineworkspace-support-apps` | Smaller Vercel One Auth/One Access UI, operator consoles and supporting docs | `apps/auth`, `apps/one-access`, `apps/platform-console`, `apps/one-access-console` |
| `spineworkspace-services` | Cloudflare authoritative services and versioned frontend-safe contracts | Existing service/package source; existing backend repository may remain during extraction |

Historical paths identify reusable inputs; they are not required final paths. If the source currently serves several surfaces from one application, retain functioning routes during a reviewed extraction, establish independent project builds and compatible redirects, and migrate customer Platform to its own repository/project. A shared application is a migration starting point, not the requested final architecture. Domains and deployments never replace server authorization. Resolve cross-app origins from the configured registry; production DNS changes follow the established release policy.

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

Use the following nine navigation groups. Page IDs are stable specification identifiers, not role names, deployment units or service names. Routes are logical targets within the application base path. Map them to actual routing conventions, preserve valid deep links with explicit redirects, and record each resulting route in the implementation ledger.

| Navigation group | Required page contracts |
|---|---|
| Overview | PL01 Platform Overview; PL02 Administrative Activity & Notifications |
| Organization & Access | PL03 Organization & Operating Model; PL04 Workspaces & Business-Account Scopes; PL05 Teams, Members & Invitations; PL06 Roles & Effective Access; PL07 Security & Enterprise Access |
| Connections & Hosts | PL09 Integration Manager; PL10 AI Hosts & Connected Estate; PL11 Connections, Provider Accounts & Consumer Bindings; PL12 Connector Marketplace; PL13 MCP Marketplace; PL14 Activation Hub; PL15 MCP Pool & Capability Routing |
| Capabilities & AI | PL16 Capability Manager; PL17 AI Models & Model Routing; PL18 Agents & Delegation; PL19 Skills, Plugins & Domain Packages; PL20 Sentinel Signals & Monitoring Rules; PL21 Adaptive Tuning |
| Data & Continuity | PL22 Business Context & Coverage; PL23 Base Spine & Schema Releases; PL24 Mappings & Identity Resolution; PL25 Data Quality & Provenance; PL26 Knowledge & Retrieval; PL27 Memory & Review; PL28 Continuity & Handoffs; PL39 Goals, Objectives & Metric Definitions |
| Automation | PL29 Automations & Workflows; PL30 Pipelines & Hydration; PL31 Schedules, Events & Run History |
| Governance | PL32 Policies & Controls; PL33 Administrative Changes & Approvals; PL34 Audit & Evidence |
| Operations & Commercial | PL35 Health & Observability; PL36 Usage, Budgets & Limits; PL37 Billing & Subscription; PL38 Data Lifecycle, Export & Retention |
| Developer & Configuration | PL08 Environments & Configuration Releases; PL40 APIs, Service Identities & Webhooks; PL41 Spine Tools & Host Publication; PL42 Application Settings & Support |

The shell supports authorized organization/workspace/environment context, scoped search, breadcrumb/back navigation, Workbench switch, notifications, help and personal identity handoff. Environment selection must be both configured and authorized. Account scope remains explicit where an operation affects a business account or provider account. Hide whole destinations only where policy requires; otherwise explain an unavailable dependency or insufficient permission without disclosing protected metadata.

Search/filter/sort/pagination state must survive list/detail/back navigation. Direct links must bootstrap and authorize correctly. Context switching clears or rekeys protected caches and revalidates stale forms, approvals and operations. Never duplicate Settings, Admin or Paywall destinations. Advanced views can be tabs within a module; every specified experience must still have a stable authorized deep link.

### Universal page contract

Every PL page below includes its own purpose, data/view contract, required controls, owner families, lifecycle/return, failure and acceptance evidence. Apply these shared rules to every page:

1. **Audience and authority:** show read-only content only when allowed; derive command permissions from verified server authority. Organization admin, domain owner, integration manager, knowledge reviewer, developer and billing admin are audience examples, not hardcoded roles. Distinguish read, configure, approve, execute, export and recover.
2. **View model:** use an owner-supplied validated versioned contract, durable IDs, bounded pagination and permitted source/freshness metadata. A browser can arrange an administrative summary but cannot compose a competing canonical SharedWorkbench or resolve canonical business truth.
3. **Controls:** each visible control must be navigation, local presentation, read or command. Record its exact effect, validation, required grants, owner and return. Commands have schema validation, resource version/preconditions, durable idempotency when applicable, attribution and truthful success/error behavior.
4. **Detail and editing:** provide meaningful list/detail/empty states, dependent-resource links, version/history, material timestamps and fields appropriate to the page. Forms handle unsaved changes, server validation and conflicts. Destructive/material changes show target, impact and applicable approval before submission.
5. **Asynchronous closure:** return a durable operation/run reference for work that outlives the request. Observe actual service state through the existing event/subscription or bounded polling contract. Show queued/accepted separately from verified completed. Honor cancellation semantics of the owner.
6. **Failure and recovery:** cover loading/timeout, empty, denied, expired session, missing dependency, partial, stale, unavailable, validation error, version conflict and unresolved effect. Include a safe next step and correlation reference. Do not substitute fixtures, silent retries or broad credential fallback.
7. **Isolation:** authorize direct loads, search, filters, aggregates, exports, event subscriptions, browser caches and downstream service calls. Recheck authority at effect dispatch and artifact download. Events cannot disclose inaccessible resource details.
8. **Completion:** read and command wiring, state transitions, denial/revocation, recovery and return to the affected Workbench/context must have current evidence. A route that renders is not sufficient. Missing runtime contracts remain blocking gaps.

### Page and operation manifest

[platform-page-manifest.json](platform-page-manifest.json) contains all 42 pages, their proposed read/control operation IDs, owner families, scope fields, lifecycle and failure contracts, dependencies and delivery waves. The target IDs are documentation keys, not claims of live APIs or permission identifiers. Actual route, Gateway/service handler, state writer, environment binding, request/response schema, required grants, emitted events and invalidation fields are deliberately unresolved until verified against the implementation checkout. Do not treat null fields as usable defaults.

Split composite operations into their actual read/command handlers when necessary; retain parent page/intent traceability and add records for every generated UI control. Local-only filter/tab controls may be grouped separately, but must not be used to conceal a business command. New operations inherit the same authority and evidence requirements.

## Platform page catalogue — PL01–PL42

All owner keys resolve through the logical-owner table later in this document and the detailed [service map](service-map.md). Logical page routes and aliases are proposed; concrete service endpoints must be discovered and verified, never constructed from these labels. Delivery waves express dependency order, not exclusion from full scope.

### Overview

#### PL01 — Platform Overview

**Logical route:** `/overview`  
**Read owners:** TENANT, ACTIVATION, CONNECTION, CAPABILITY, CONTEXT, TELEMETRY, GOVERN  
**Authority:** Read scoped operational summaries; each linked change requires its own owner permission.

**Screen and data contract.** Readiness, connection health, usable and blocked capabilities, context coverage/freshness, pending administrative decisions, usage/limits and active configuration. Needs-attention rows include affected resource, severity, evidence age, owner and next permitted step. Every total opens the matching filtered records.

**Required controls** (in addition to `PL01.read_view`):

- `PL01.open_attention` — Open the exact blocking record; navigation via TENANT.
- `PL01.open_workbench` — Continue in the authorized Workbench; navigation via PROJECTION.

**Lifecycle and return.** Owner outcomes invalidate only affected summary sections. Render each section independently with its as-of time; a ready shell is not proof of ready services.

**Failure and recovery.** A partial summary keeps valid sections readable and identifies unavailable owners. Zero must mean a measured zero, not a failed request.

**Required acceptance evidence.** One failed summary source leaves the remaining sections usable; the connection count matches the authorized filtered list and its last verified time.

**Dependencies:** PL03, PL04, PL09, PL14, PL16, PL22, PL33, PL36. **Delivery wave:** 1.

#### PL02 — Administrative Activity & Notifications

**Logical route:** `/activity`  
**Read owners:** AUDIT, TELEMETRY, CONFIG  
**Authority:** Read only permitted administrative events; personal preferences do not alter organization policy.

**Screen and data contract.** Activity/notification inbox with event category, affected workspace/resource, actor, time, severity, read state and correlation reference. Detail links to the owning change, failure or approval. Filter by time, workspace, category and state; redact inaccessible targets.

**Required controls** (in addition to `PL02.read_view`):

- `PL02.mark_read` — Persist a personal read or acknowledgment state; command via CONFIG.
- `PL02.update_preferences` — Set supported personal notification preferences; command via CONFIG.
- `PL02.open_event` — Open the authorized owning record; navigation via AUDIT.

**Lifecycle and return.** Operational events become scoped notifications. Acknowledging a notice changes its read state only; resolution remains with the original incident/run owner. External notification delivery is an explicitly configured service operation.

**Failure and recovery.** Delayed delivery, duplicate events and inaccessible/deleted targets remain explainable. Do not display another principal’s sensitive payload through an old notification.

**Required acceptance evidence.** A repeated event is deduplicated; read state survives reload; acknowledgment leaves an unresolved execution unchanged; revoked targets cannot be reopened.

**Dependencies:** PL34, PL35, PL42. **Delivery wave:** 1.

### Organization & Access

#### PL03 — Organization & Operating Model

**Logical route:** `/organization`  
**Read owners:** TENANT, CONFIG  
**Authority:** Organization profile and operating-model administration under effective organization scope.

**Screen and data contract.** Profile, industry, product/service/consulting or mixed operating models, operating units, domains, responsibilities, vocabulary and model-template versions. Show which proposed capabilities, workflow templates, entity extensions, goals and metric definitions follow from each selection. A business model is persisted configuration, not a cosmetic tag.

**Required controls** (in addition to `PL03.read_view`):

- `PL03.save_profile` — Save a validated organization-profile revision; command via TENANT.
- `PL03.prepare_model` — Prepare an operating-model/template change and impact diff; command via CONFIG.
- `PL03.activate_model` — Submit the exact model version to governed activation; command via ACTIVATION.

**Lifecycle and return.** Draft model → schema/template validation → applicable approval → activation → derived configuration and availability. Existing entities and history retain their identifiers; changing business model never silently deletes data or grants roles.

**Failure and recovery.** Missing source coverage, incompatible template/schema versions and mixed-model conflicts produce explicit blockers. Domain categories are extensible; there is no hardcoded thirteen-domain ceiling.

**Required acceptance evidence.** Configure a product and a service operating unit with different source-backed metrics and workflow requirements; both use the same Base Spine, authority and single Twin contract.

**Dependencies:** PL04, PL08, PL19, PL23, PL39. **Delivery wave:** 1.

#### PL04 — Workspaces & Business-Account Scopes

**Logical route:** `/workspaces`  
**Read owners:** TENANT, ACCESS, CONTEXT  
**Authority:** Workspace lifecycle and business-resource scope administration; account visibility derives from authoritative grants.

**Screen and data contract.** Workspace list with owner, environment, operating model, lifecycle and coverage. Detail tabs: profile, members, business accounts, capabilities, dependencies and lifecycle. Distinguish organization/tenant, workspace, canonical business Account ID, external provider account and connection binding; never join them by display name.

**Required controls** (in addition to `PL04.read_view`):

- `PL04.create_workspace` — Create a workspace using the supported tenant lifecycle; command via TENANT.
- `PL04.update_workspace` — Save a versioned workspace profile; command via TENANT.
- `PL04.prepare_scope` — Preview a business-account scope change; command via ACCESS.
- `PL04.archive_workspace` — Submit an authorized archive with dependency handling; command via TENANT.

**Lifecycle and return.** Lifecycle changes publish membership/configuration invalidation and preserve governed historical references. Scope changes reauthorize reads, queued work and effective capabilities; offboarding follows PL38.

**Failure and recovery.** Protect required owners; expose unresolved dependencies or active work before archive. An inaccessible business account must not leak existence through filters/counts.

**Required acceptance evidence.** A user granted workspace A/account X cannot access workspace B/account Y through selectors, direct routes, IDs, search or cached responses; archive survives reload without deleting evidence.

**Dependencies:** PL05, PL06, PL22, PL38. **Delivery wave:** 1.

#### PL05 — Teams, Members & Invitations

**Logical route:** `/organization/members`; related/compatibility targets: `/members`, `/teams`  
**Read owners:** ACCESS, TENANT  
**Authority:** Member/team administration and explicit invitation authority; self-declared onboarding roles confer no grant.

**Screen and data contract.** Teams, memberships and invitations with principal, team, workspace, role/scope, status, inviter, expiry and last verified access. Member detail shows assignment sources and dependencies. Invitation preview includes actual recipient, exact role/workspace/account scope and delivery action.

**Required controls** (in addition to `PL05.read_view`):

- `PL05.create_team` — Create or update a scoped team; command via ACCESS.
- `PL05.send_invitation` — Send an explicitly confirmed invitation through the approved service; command via ACCESS.
- `PL05.change_membership` — Change a membership with impact and policy checks; command via ACCESS.
- `PL05.revoke_invitation` — Revoke a pending invitation; command via ACCESS.
- `PL05.suspend_member` — Suspend a member and propagate affected access; command via ACCESS.

**Lifecycle and return.** Pending → accepted/expired/revoked invitations and active/suspended membership remain separate. Membership changes invalidate sessions/grants as required, recheck delegated work and protect the last required owner.

**Failure and recovery.** Show invitation delivery failure separately from created state; retry only with the original idempotency/recipient. Role assignment conflicts or an owner-protection block preserve the current membership.

**Required acceptance evidence.** An invitation cannot escalate beyond the inviter’s authority; revoked/expired links fail; suspending a member prevents a subsequent action even in an already-open session.

**Dependencies:** PL04, PL06, PL07. **Delivery wave:** 1.

#### PL06 — Roles & Effective Access

**Logical route:** `/organization/roles`; related/compatibility targets: `/roles`  
**Read owners:** ACCESS, GOVERN  
**Authority:** Separate access inspection, role definition, assignment and access-review permissions.

**Screen and data contract.** Roles and supported permission sets; effective-access inspector for principal, workspace, business account, resource, client/host and operation. Explain inherited and direct grants, conditions, policy version, expiry, commercial prerequisites and denial reasons without disclosing inaccessible policies.

**Required controls** (in addition to `PL06.read_view`):

- `PL06.inspect_access` — Evaluate a scoped access question without creating a grant; read via ACCESS.
- `PL06.prepare_role` — Prepare a role or assignment diff; command via ACCESS.
- `PL06.submit_access_change` — Submit a policy-authorized access change; command via ACCESS.
- `PL06.review_access` — Record an authorized access review; command via ACCESS.

**Lifecycle and return.** Evaluate authoritative policy at read and dispatch; successful changes propagate through access events and affected projections. Role names and entitlements are display inputs, never authorization logic.

**Failure and recovery.** Deny overrides and separation-of-duties constraints remain effective. Outdated policy versions require refresh; no fallback to a broader role or operator identity.

**Required acceptance evidence.** Prove one allowed and one denied operation on the same resource under different grants, and show revocation taking effect without waiting for a browser refresh.

**Dependencies:** PL04, PL05, PL32, PL34. **Delivery wave:** 1.

#### PL07 — Security & Enterprise Access

**Logical route:** `/organization/security`; related/compatibility targets: `/security`  
**Read owners:** ACCESS, TENANT  
**Authority:** Tenant security administration through supported identity-provider and access contracts; personal credentials stay in One Access.

**Screen and data contract.** Verified organization domains, supported SSO settings, authentication assurance, tenant session policy, approved host/client access and access-review status. Provisioning/SCIM appears only when the existing provider and backend support it; otherwise show an explicit dependency. Link personal sessions and recovery to One Access.

**Required controls** (in addition to `PL07.read_view`):

- `PL07.prepare_security` — Prepare a tenant security-policy change; command via ACCESS.
- `PL07.verify_domain` — Request supported domain verification; command via ACCESS.
- `PL07.configure_sso` — Submit supported SSO/provisioning configuration; command via ACCESS.
- `PL07.revoke_scope` — Revoke a scoped session/client grant with impact evidence; command via ACCESS.

**Lifecycle and return.** Verify domain/identity prerequisites and safe administrator access before activating an enforcement change. Persist only supported non-secret configuration/reference metadata in Platform; identity operations retain the approved provider owner.

**Failure and recovery.** Show incomplete verification, unsupported enterprise features, failed federation and lockout-prevention blockers. A registered domain alone must not enroll every matching user.

**Required acceptance evidence.** An invalid SSO change cannot strand the last required administrator; a revoked client loses eligible access while the audit retains the initiating actor and reason.

**Dependencies:** PL05, PL06, PL32, PL40. **Delivery wave:** 1.

### Connections & Hosts

#### PL09 — Integration Manager

**Logical route:** `/integrations`  
**Read owners:** CONNECTION, CAPABILITY, ACTIVATION, CONTEXT, CONTINUITY, TELEMETRY  
**Authority:** Read the authorized connected estate; lifecycle commands delegate to their exact access, connection, configuration or activation owner.

**Screen and data contract.** Connected Tray and dependency overview: hosts/assets, provider accounts, bindings, consumers, capability routes, ingestion, activation, continuity and affected Work. Cards expose connected, discovered, authorized, executable, ingestible, persistent, resumable and verified independently. Reuse IM01–IM12 as scoped views/deep links.

**Required controls** (in addition to `PL09.read_view`):

- `PL09.inspect_impact` — Calculate the authorized downstream impact of a proposed change; read via CONNECTION.
- `PL09.open_binding` — Open the canonical connection/binding record; navigation via CONNECTION.
- `PL09.open_blocker` — Continue at the exact consent/configuration/activation blocker; navigation via ACTIVATION.

**Lifecycle and return.** Compose source-owner records and dependency references without creating a second connection registry. Marketplace setup, Workbench setup requests and host discovery all converge on the same identity/binding records.

**Failure and recovery.** A discovered tool without grant or supported route remains discoverable only. Missing authority or an ambiguous provider-account match blocks reuse; connectivity alone never marks background ingestion ready.

**Required acceptance evidence.** The same installation opened from either marketplace and Workbench resolves to one Integration Manager binding; disconnect impact lists dependent workflows, metrics, context and unresolved Work.

**Dependencies:** PL10, PL11, PL12, PL13, PL14, PL15, PL24, PL28, PL30, PL34, PL35, PL36. **Delivery wave:** 1.

#### PL10 — AI Hosts & Connected Estate

**Logical route:** `/integrations/hosts`; related/compatibility targets: `/hosts`  
**Read owners:** CONNECTION, MCP_PUBLIC  
**Authority:** Host binding/discovery authority per principal and workspace; visibility is limited to what the supported host protocol exposes.

**Screen and data contract.** Host/client bindings, ownership, environment, declared/observed assets, manifest version, visibility limits, last discovery, consent and transport health. Detail separates public Spine Tools connection, host-native assets, delegated managed connections and unsupported observations.

**Required controls** (in addition to `PL10.read_view`):

- `PL10.discover_host` — Run an authorized supported discovery operation; command via CONNECTION.
- `PL10.refresh_manifest` — Refresh versioned host metadata with provenance; command via CONNECTION.
- `PL10.connect_host` — Start the canonical managed host/client authorization; navigation via ACCESS.
- `PL10.detach_host` — Submit a scoped host detachment with dependency review; command via CONNECTION.

**Lifecycle and return.** Observation records retain origin, timestamp, version and confidence class. Establishing host identity or seeing a manifest does not create provider grants, credential access, persistence permission or a consumer binding.

**Failure and recovery.** No host discovery support yields unknown/not exposed, not an empty proof. Expired manifests, unavailable transports and revoked bindings fence dependent eligibility.

**Required acceptance evidence.** Discover one host within its actual capabilities; prove an unexposed native connector cannot be invoked or counted as ingestible merely because Spine Tools connected.

**Dependencies:** PL07, PL11, PL41. **Delivery wave:** 1.

#### PL11 — Connections, Provider Accounts & Consumer Bindings

**Logical route:** `/connections`; related/compatibility targets: `/connections/:id`, `/integrations/bindings`  
**Read owners:** CONNECTION, ACCESS, SYNC  
**Authority:** Connection lifecycle and consumer grant permissions scoped to the exact provider account, workspace, principal and resources.

**Screen and data contract.** List provider/account ID, display label, credential custodian, origin, host, environment, scope, consumers, lifecycle, capabilities, interactive/background mode, sync and verification times. Detail tabs: overview, accounts/scope, bindings/consumers, capabilities, data/sync, consent, health, activity and dependencies.

**Required controls** (in addition to `PL11.read_view`):

- `PL11.connect` — Start or reuse an eligible managed connection intent; command via CONNECTION.
- `PL11.bind_consumer` — Request a specifically scoped consumer binding; command via ACCESS.
- `PL11.reconnect` — Resume managed reauthorization for the same account; command via CONNECTION.
- `PL11.pause` — Pause eligible new work and report in-flight outcomes; command via CONNECTION.
- `PL11.resume` — Resume after current prerequisite checks; command via CONNECTION.
- `PL11.revoke` — Revoke binding/access with explicit downstream impact; command via CONNECTION.
- `PL11.resolve_duplicate` — Resolve a verified duplicate reference without losing lineage; command via CONNECTION.

**Lifecycle and return.** Managed hosts/providers keep credentials. Store non-secret authoritative account/binding references. Pause/revoke rechecks consumers, queued work, context disclosures and caches; retained canonical history follows policy. Duplicate resolution requires stable identities and reviewed consequences.

**Failure and recovery.** Expired consent, scope loss, ambiguous account identity and unavailable verification are distinct. An unknown write effect stays under the original execution owner for reconciliation.

**Required acceptance evidence.** Two similarly named provider accounts remain separate; reuse succeeds only with eligible scope; revocation prevents new execution and shows affected resources without erasing prior evidence.

**Dependencies:** PL04, PL06, PL09, PL14, PL15, PL30. **Delivery wave:** 1.

#### PL12 — Connector Marketplace

**Logical route:** `/marketplace/connectors`; related/compatibility targets: `/marketplace`  
**Read owners:** CATALOG, INSTALLATION, CONNECTION  
**Authority:** Catalog visibility, installation and connection permissions are evaluated separately.

**Screen and data contract.** Searchable provider catalog by business purpose, source objects, supported capabilities, managed custody, interaction/background support, verified compatibility and plan requirements. Detail shows requested scopes, setup prerequisites, supported account reuse, sync/write/readback limitations and versions. My Connections opens PL11.

**Required controls** (in addition to `PL12.read_view`):

- `PL12.inspect_provider` — Read provider/version requirements and verified support; read via CATALOG.
- `PL12.start_setup` — Create or resume a supported connector installation/setup; command via INSTALLATION.
- `PL12.select_account` — Continue with an eligible managed account; navigation via CONNECTION.
- `PL12.request_access` — Request missing access through its owner; navigation via ACCESS.

**Lifecycle and return.** Catalog available → installation selected → account authorized/bound → configured → activated → verified usable. Update/remove paths retain binding history and dependency impact. Display catalog coverage separately from runtime proof.

**Failure and recovery.** Unsupported provider, unverified adapter, missing plan, missing authority and failed activation have different explanations. No seeded connected logos or simulated OAuth success.

**Required acceptance evidence.** A catalog entry can be browsed without being connected; completing setup opens the same durable PL11 record and only the capabilities whose checks actually passed.

**Dependencies:** PL09, PL11, PL14, PL16. **Delivery wave:** 2.

#### PL13 — MCP Marketplace

**Logical route:** `/marketplace/mcp`  
**Read owners:** CATALOG, INSTALLATION, MCP_POOL, ACCESS  
**Authority:** Tenant MCP discovery/install/use authority; public publisher, quarantine and global trust changes remain operator functions.

**Screen and data contract.** MCP servers/tool bundles with publisher evidence, exact version, transport/auth requirements, tool/resource/prompt schemas, requested scopes, data boundaries, package dependencies and support status. Installation detail distinguishes protocol connected, authorized, policy-eligible, callable and outcome-verifiable.

**Required controls** (in addition to `PL13.read_view`):

- `PL13.inspect_manifest` — Inspect a versioned manifest and permission demand; read via CATALOG.
- `PL13.install` — Install an allowed version with scoped consent; command via INSTALLATION.
- `PL13.prepare_upgrade` — Preview version/schema/scope changes; command via INSTALLATION.
- `PL13.disable_installation` — Disable or remove the tenant installation after dependency review; command via INSTALLATION.
- `PL13.open_routing` — Inspect its permitted semantic route eligibility; navigation via MCP_POOL.

**Lifecycle and return.** Pin approved versions and manifests; materially changed schemas or scopes revalidate consent/policy/configuration. Internal Pool routing remains private. Ratified public Spine Tools contracts retain their own publication gate.

**Failure and recovery.** Incompatible transport/schema, changed publisher evidence, revoked grant or unverified outcome support blocks the affected capability. Arbitrary URL entry must not create an unrestricted invocation route.

**Required acceptance evidence.** Install an allowed manifest, reject an unauthorized tool call, and show an upgrade requiring broader scope awaiting renewed authority rather than silently inheriting access.

**Dependencies:** PL07, PL11, PL14, PL15, PL16, PL41. **Delivery wave:** 2.

#### PL14 — Activation Hub

**Logical route:** `/activation`; related/compatibility targets: `/activation/runs/:id`  
**Read owners:** ACTIVATION, CONFIG, CONNECTION, INTAKE, PROJECTION  
**Authority:** Start/retry/cancel activation only for the authorized configuration, scope and service-owned steps.

**Screen and data contract.** Resumable activation runs with exact desired version, prerequisites, step state, timestamps, evidence, failure and next allowed action. Stages cover identity/workspace, discovery, selection, consent, validation, connection, route/channel binding, permitted hydration, canonical persistence, projection and verification.

**Required controls** (in addition to `PL14.read_view`):

- `PL14.start` — Start activation of an eligible immutable configuration version; command via ACTIVATION.
- `PL14.retry_step` — Retry a failed eligible step with its original lineage; command via ACTIVATION.
- `PL14.cancel` — Request cancellation and inspect actual in-flight status; command via ACTIVATION.
- `PL14.resume` — Resume a durable activation run; command via ACTIVATION.

**Lifecycle and return.** Desired, active and observed states stay separate. Partial readiness identifies usable capabilities and missing dependencies. Step owners return evidence to the coordinator; a user returns to the same run after interruption.

**Failure and recovery.** Show revoked prerequisite, unsupported step, failed verification and rollback-required state. A canceled local coordinator cannot imply reversal of an external effect. Customers are not asked to provision cloud infrastructure.

**Required acceptance evidence.** Interrupt and resume activation without duplicating effects; a deliberately failed persistence/projection check prevents full readiness while preserving verified completed steps.

**Dependencies:** PL08, PL09, PL11, PL15, PL23, PL30. **Delivery wave:** 1.

#### PL15 — MCP Pool & Capability Routing

**Logical route:** `/integrations/routes`  
**Read owners:** CAPABILITY, MCP_POOL, CONNECTION, ACCESS  
**Authority:** Inspect tenant-eligible routes; permitted routing preferences use versioned configuration and current policy.

**Screen and data contract.** Capability-to-route matrix with semantic/version, provider account, binding, credential custodian, execution mode, schema compatibility, required grants, current eligibility/rejection reason, health and readback support. Separate tenant preferences from global adapter inventory and operator routing infrastructure.

**Required controls** (in addition to `PL15.read_view`):

- `PL15.inspect_eligibility` — Resolve eligibility for a specific actor/resource/capability; read via CAPABILITY.
- `PL15.prepare_preference` — Prepare a supported scoped routing-preference diff; command via CONFIG.
- `PL15.validate_route` — Request a safe policy-authorized route validation; command via CAPABILITY.
- `PL15.open_plan` — Inspect the pinned route on an existing exact plan; navigation via GOVERN.

**Lifecycle and return.** Configuration and grants determine candidate routes before preparation. Approved plans pin their material route/account/custody context; any material reroute requires re-preparation and applicable approval. Pool is an internal implementation owner.

**Failure and recovery.** Denial is terminal for that request. Unknown external effects are reconciled on the original lineage; do not fail over the same write to a different provider/account/route.

**Required acceptance evidence.** A denied route cannot fall back to broader credentials; changing the binding or material route invalidates the plan authority; an uncertain write cannot execute again through a healthy alternate route.

**Dependencies:** PL06, PL08, PL11, PL13, PL16, PL32. **Delivery wave:** 1.

### Capabilities & AI

#### PL16 — Capability Manager

**Logical route:** `/capabilities`; related/compatibility targets: `/capabilities/:id`  
**Read owners:** CAPABILITY, CONFIG, GOVERN  
**Authority:** Capability inspection, tenant enablement and capability change permissions are separate from execution rights.

**Screen and data contract.** Semantic capabilities by business intent, version, input/output schema, required context, eligible roles/scopes, routes, dependencies, risk, policy, expected effect and verification. Status distinguishes usable, approval required, read-only, degraded, missing dependency and unavailable. Explain why an action is not available.

**Required controls** (in addition to `PL16.read_view`):

- `PL16.inspect` — Resolve a capability and its dependency reasons; read via CAPABILITY.
- `PL16.prepare_enablement` — Prepare tenant enablement/configuration change; command via CONFIG.
- `PL16.validate` — Validate compatibility, prerequisites and expected evidence; command via CAPABILITY.
- `PL16.open_governed_plan` — Continue to the canonical plan/approval workflow; navigation via GOVERN.

**Lifecycle and return.** Versioned registry → authorized configuration → activation → current eligibility → plan → approval → execution/readback/reconciliation. Enabling a capability does not grant users its authority.

**Failure and recovery.** Missing schemas, readback, grants or context are distinct blockers. Hide capability existence entirely when policy requires; never expose internal management tools through a generic test button.

**Required acceptance evidence.** An enabled capability is still denied to an ungranted principal; its expected effect and evidence contract match the executed plan and verified Work outcome.

**Dependencies:** PL06, PL08, PL15, PL22, PL32. **Delivery wave:** 1.

#### PL17 — AI Models & Model Routing

**Logical route:** `/ai/models`  
**Read owners:** MODEL, CONFIG, TELEMETRY  
**Authority:** Read approved provider/model metadata and change scoped inference routing under current policy; model access grants no business execution authority.

**Screen and data contract.** Approved provider/model profiles, supported modalities/context/tool features, data-handling policy, configured region where supported, task routes, fallback policy, budgets, latency/error/usage evidence and evaluation results. Credential references and commercial entitlement come from approved owners. Host app subscriptions and API entitlement remain distinct.

**Required controls** (in addition to `PL17.read_view`):

- `PL17.prepare_route` — Prepare a versioned task-to-model routing change; command via CONFIG.
- `PL17.validate_model` — Validate an approved adapter using authorized bounded input; command via MODEL.
- `PL17.evaluate` — Run an authorized evaluation against a fixed dataset/version/budget; command via MODEL.
- `PL17.activate_policy` — Submit the exact routing/data-policy version for activation; command via ACTIVATION.

**Lifecycle and return.** Registry metadata and supported contracts drive options; never hardcode model IDs, prices, capacity or capabilities. Apply task-specific policy and budgets before inference; approved inference fallback cannot broaden data access or reroute an uncertain external action.

**Failure and recovery.** Unavailable provider, unsupported feature, exhausted budget and failed policy/evaluation remain explicit. Existing pricing unknown means unknown, not an invented cost.

**Required acceptance evidence.** A disallowed model or region cannot receive scoped data; a changed task route uses the new active version while the audit records the actual provider/model and usage without secrets.

**Dependencies:** PL08, PL18, PL26, PL32, PL36. **Delivery wave:** 2.

#### PL18 — Agents & Delegation

**Logical route:** `/ai/agents`  
**Read owners:** AGENT, CAPABILITY, GOVERN  
**Authority:** Agent registration/configuration/delegation under the original actor’s bounded authority; no agent can self-grant.

**Screen and data contract.** The single role-aware Twin’s configuration plus registered specialist agents, versions, purposes, allowed capabilities, context/memory scopes, delegated Work, budgets, expiration, escalation and run evidence. Separate observer, proposer and governed executor roles without creating multiple role-named Twins.

**Required controls** (in addition to `PL18.read_view`):

- `PL18.prepare_agent` — Prepare a supported agent-definition/version change; command via AGENT.
- `PL18.set_bounds` — Set allowed tools, contexts, delegation bounds and budgets; command via AGENT.
- `PL18.pause_delegation` — Pause eligible new delegated work; command via AGENT.
- `PL18.inspect_assignment` — Inspect a Work assignment and its original authority; read via AGENT.
- `PL18.open_run` — Continue to the canonical Work/run record; navigation via WORKFLOW.

**Lifecycle and return.** Agent version and assignment bind Work/objective, context reference, expected outcome, tools, time/cost bounds and escalation. Govern authorizes consequential plans; Hermes or approved adapter executes. Changes revalidate affected queued delegations.

**Failure and recovery.** Expired/revoked principal or binding fences work. Missing context, recursion limits, budget exhaustion and unsupported runtime produce bounded failures with human escalation.

**Required acceptance evidence.** A specialist cannot exceed the delegator’s resource scope or approve its own plan; pausing/revoking delegation prevents subsequent dispatch while preserving completed outcome evidence.

**Dependencies:** PL06, PL16, PL17, PL27, PL31, PL32, PL36. **Delivery wave:** 2.

#### PL19 — Skills, Plugins & Domain Packages

**Logical route:** `/extensions`  
**Read owners:** CATALOG, CONFIG, SCHEMA  
**Authority:** Install/configure approved package versions within tenant policy; package installation does not grant tool, data or infrastructure authority.

**Screen and data contract.** Catalog and installed packages covering domains, skills, plugins, workflow templates and supported view/metric extensions. Detail exact package/version, publisher/source evidence, Base Spine compatibility, requested scopes, added schemas/views/metrics, dependencies and upgrade/removal impact.

**Required controls** (in addition to `PL19.read_view`):

- `PL19.inspect_package` — Inspect versioned manifest and compatibility; read via CATALOG.
- `PL19.prepare_install` — Prepare package installation with scope/dependency diff; command via CONFIG.
- `PL19.prepare_upgrade` — Prepare exact-version upgrade and migration requirements; command via CONFIG.
- `PL19.prepare_removal` — Prepare deactivation/removal and retained-data impact; command via CONFIG.

**Lifecycle and return.** Validate package contract, policy and schema compatibility before activation. Additive extensions share access, canonical writers, governance and projection. Uninstall disables future use while retaining required lineage and handling dependent Work.

**Failure and recovery.** Unknown publisher evidence, incompatible Base Spine, unresolved migrations or unsupported plugin execution remain blocked. Instructions inside an imported package cannot change authority.

**Required acceptance evidence.** An additive domain package can register a supported schema/view/metric without new auth or database ownership; removal reports dependent workflows and avoids deleting historical context.

**Dependencies:** PL03, PL08, PL16, PL23, PL39. **Delivery wave:** 2.

#### PL20 — Sentinel Signals & Monitoring Rules

**Logical route:** `/ai/signals`  
**Read owners:** SIGNAL, CONFIG, TELEMETRY  
**Authority:** Configure observation rules and acknowledge signals within permitted data scope; monitoring authority does not authorize corrective effects.

**Screen and data contract.** Signal rules, source/time windows, thresholds or approved evaluation definitions, context freshness requirements, severity, suppression/deduplication, routing and owner. Signal detail shows evidence, observed time, confidence/limitations, affected Work/resources and proposed next step.

**Required controls** (in addition to `PL20.read_view`):

- `PL20.save_rule` — Save a versioned supported monitoring rule; command via SIGNAL.
- `PL20.activate_rule` — Activate after policy and source-readiness checks; command via SIGNAL.
- `PL20.acknowledge` — Acknowledge a signal without closing its underlying condition; command via SIGNAL.
- `PL20.pause_rule` — Pause future evaluations with an audit reason; command via SIGNAL.

**Lifecycle and return.** Authorized observations → bounded signals → triage/proposal → normal governed action if needed. Sentinel evaluation and suppression retain versions and evidence; notifications use PL02 preferences and supported routing.

**Failure and recovery.** Stale/missing sources produce insufficient evidence rather than a false healthy state. Duplicate signals merge under explicit deduplication; suppression cannot erase audit or trigger a write.

**Required acceptance evidence.** A threshold breach generates an evidence-linked signal but no external mutation; a stale feed marks its evaluation incomplete and cannot assert that risk is absent.

**Dependencies:** PL22, PL25, PL31, PL32, PL35. **Delivery wave:** 2.

#### PL21 — Adaptive Tuning

**Logical route:** `/adaptation`; related/compatibility targets: `/adaptation/changes/:id`  
**Read owners:** CONFIG, PROJECTION, SIGNAL, TELEMETRY  
**Authority:** Personal reversible preferences and governed shared/structural tuning have separate authority.

**Screen and data contract.** Tuning proposals with affected scope/view, before/after version, evidence, rationale, expected metric, observation window, risk, approval, rollout cohort, measured result and rollback. Explain why the UI/configuration changed and provide supported restoration.

**Required controls** (in addition to `PL21.read_view`):

- `PL21.save_personal` — Apply a permitted reversible personal preference; command via CONFIG.
- `PL21.prepare_shared` — Prepare an evidence-backed shared tuning proposal; command via CONFIG.
- `PL21.submit_shared` — Submit shared/structural change through normal policy; command via GOVERN.
- `PL21.restore` — Restore a supported prior configuration with current validation; command via CONFIG.

**Lifecycle and return.** Proposal → policy/approval where needed → versioned rollout → measurement → retain/restore. Projection Engine remains sole SharedWorkbench composer; personalization cannot add data or action authority.

**Failure and recovery.** Missing measurement baseline, incompatible view contract, insufficient evidence or failed rollout remains explicit. Keep navigation and required controls stable during adaptation.

**Required acceptance evidence.** A personal layout change survives reload and can be undone; a proposed shared permission/schema/memory change cannot take effect through the personalization endpoint.

**Dependencies:** PL08, PL20, PL32, PL35, PL39. **Delivery wave:** 3.

### Data & Continuity

#### PL22 — Business Context & Coverage

**Logical route:** `/context`; related/compatibility targets: `/context/sources`  
**Read owners:** CONTEXT, INTAKE, PROJECTION  
**Authority:** Inspect only permitted canonical entities, relationships and coverage; administrative visibility is not blanket business-content access.

**Screen and data contract.** Business entity types, scoped entity references, relationship coverage, source coverage, freshness, conflicts, available fields/metrics and dependency reasons. Drill from workspace/domain/business account to provenance and affected capabilities/Workbench views. Operational administration links to Workbench for actual business work.

**Required controls** (in addition to `PL22.read_view`):

- `PL22.inspect_coverage` — Inspect coverage and unavailable-field/metric reasons; read via CONTEXT.
- `PL22.inspect_dependencies` — Trace a permitted context dependency; read via CONTEXT.
- `PL22.open_workbench` — Open the authorized entity/Work context; navigation via PROJECTION.
- `PL22.request_hydration` — Request eligible source hydration through its owner; command via INTAKE.

**Lifecycle and return.** Discoverable → mapped → hydrating → active/stale/degraded/superseded are availability states, not grants. Canonical changes and source freshness update the appropriate SharedWorkbench projection via Projection Engine.

**Failure and recovery.** Missing data stays unavailable; incomplete coverage is visible. Cross-provider references avoid double counting; users cannot infer hidden account contents through aggregate drilldowns.

**Required acceptance evidence.** Trace one displayed field and metric to actual source/version/time; remove one required source and show the dependent capability/metric becoming partial or unavailable without inventing zero.

**Dependencies:** PL23, PL24, PL25, PL30, PL39. **Delivery wave:** 1.

#### PL23 — Base Spine & Schema Releases

**Logical route:** `/context/schemas`  
**Read owners:** SCHEMA, CONFIG, CONTEXT  
**Authority:** Inspect the mandatory Base Spine; author supported additive extensions and submit schema releases only with schema/policy authority.

**Screen and data contract.** Base and extension schemas with namespace, entity/relationship/field definition, types, constraints, classification, owner, version, compatibility, source bindings and affected contracts. Release detail includes structural diff, validation, migration/backfill requirements, affected projections/packages and rollback/forward-repair feasibility.

**Required controls** (in addition to `PL23.read_view`):

- `PL23.save_extension` — Save a validated extension draft; command via SCHEMA.
- `PL23.validate_release` — Check compatibility and downstream migration impact; command via SCHEMA.
- `PL23.submit_release` — Submit exact schema version through governed release; command via SCHEMA.
- `PL23.inspect_migration` — Inspect approved migration/backfill evidence; read via INTAKE.

**Lifecycle and return.** Suggested/draft → validated → approved → service-owned migration/activation → verified canonical compatibility. Schema AI may suggest mappings/fields; only approved owners execute structural change. Base contract remains mandatory and versioned.

**Failure and recovery.** Breaking contract, namespace conflict, incomplete backfill or unsupported rollback blocks release. Connector installation never sends physical DDL or creates a second canonical store.

**Required acceptance evidence.** An additive field passes compatible writer/projection checks; a breaking removal is blocked until its approved migration and affected consumers are accounted for.

**Dependencies:** PL08, PL19, PL24, PL30, PL32. **Delivery wave:** 2.

#### PL24 — Mappings & Identity Resolution

**Logical route:** `/context/mappings`; related/compatibility targets: `/integrations/mappings`  
**Read owners:** INTAKE, SCHEMA, CONTEXT  
**Authority:** Mapping authoring and identity-resolution decisions require scoped source access and canonical change authority.

**Screen and data contract.** Source object/field, canonical target, transform/version, type validation, classification, preview sample authorization, mapping lifecycle, source priority and lineage. Identity-resolution worklist shows stable external IDs, candidate matches, conflict evidence, survivorship/merge rules, related accounts and affected Work.

**Required controls** (in addition to `PL24.read_view`):

- `PL24.save_mapping` — Save a versioned mapping draft; command via INTAKE.
- `PL24.validate_sample` — Validate an authorized bounded sample without publication; command via INTAKE.
- `PL24.submit_mapping` — Submit approved mapping activation/backfill; command via INTAKE.
- `PL24.resolve_identity` — Submit an evidenced match/merge or supported split correction; command via CONTEXT.

**Lifecycle and return.** Preview candidates → review mapping/identity decision → activate exact version → process through loader/normalizer/pipeline → canonical writer → lineage/projection refresh. Automated matches require configured thresholds/rules and preserve reviewable provenance.

**Failure and recovery.** Ambiguous matches, type changes, transform errors and schema drift quarantine affected records. Display-name equality never merges business or provider accounts; unsupported undo is not advertised.

**Required acceptance evidence.** Two sources resolve one authorized entity through stable identifiers with complete lineage; an ambiguous match stays separate and an invalid transform cannot publish canonical records.

**Dependencies:** PL11, PL22, PL23, PL25, PL30. **Delivery wave:** 1.

#### PL25 — Data Quality & Provenance

**Logical route:** `/context/quality`  
**Read owners:** INTAKE, CONTEXT, TELEMETRY  
**Authority:** Read permitted quality/evidence metadata; source repairs and canonical corrections use their own governed owners.

**Screen and data contract.** Freshness/completeness/validity/conflict/deduplication issues with source, entity/field, severity, first/last observation, affected metrics/capabilities, owner and evidence. Detail traces provider record/event → mapping version → accepted canonical revision → derived projection, including superseded and quarantined candidates.

**Required controls** (in addition to `PL25.read_view`):

- `PL25.assign_issue` — Assign/acknowledge an existing quality issue; command via INTAKE.
- `PL25.request_reprocess` — Request bounded eligible reprocessing of identified input; command via INTAKE.
- `PL25.prepare_correction` — Prepare a supported source/canonical correction with evidence; command via CONTEXT.
- `PL25.export_lineage` — Request a redacted scoped lineage export; command via AUDIT.

**Lifecycle and return.** Track detection, diagnosis, proposed repair, verified reprocessing and actual resolution. Acknowledge is not repair; repair evidence refreshes affected availability and dependent metrics.

**Failure and recovery.** Source outage, invalid data and stale transform versions have separate recovery paths. Never turn absent observations into zero or backfill synthetic business values to make a chart green.

**Required acceptance evidence.** Quarantine a malformed source record, show its downstream impact, repair under the correct owner and verify lineage through the new canonical revision without losing the original observation.

**Dependencies:** PL22, PL24, PL30, PL34, PL39. **Delivery wave:** 2.

#### PL26 — Knowledge & Retrieval

**Logical route:** `/knowledge`  
**Read owners:** KNOWLEDGE, INTAKE, ACCESS  
**Authority:** Collection/source administration and retrieval are bounded by current source/resource ACLs and publication state.

**Screen and data contract.** Collections and authorized source documents with origin, owner, classification, ACL/scope, revision, ingestion/chunk/index status, freshness, citations and retention. Supported retrieval configuration covers approved embeddings/index references, search policy, filters and evaluation evidence; no raw infrastructure secrets.

**Required controls** (in addition to `PL26.read_view`):

- `PL26.add_source` — Register an authorized supported knowledge source; command via KNOWLEDGE.
- `PL26.request_index` — Request eligible ingestion/reindex of a specific version; command via KNOWLEDGE.
- `PL26.evaluate_retrieval` — Evaluate bounded retrieval with authorized examples; command via KNOWLEDGE.
- `PL26.remove_source` — Prepare source removal and index/cache invalidation; command via KNOWLEDGE.
- `PL26.search` — Search with current resource permissions and citations; read via KNOWLEDGE.

**Lifecycle and return.** Source admitted → processed → indexed → verified retrievable for its permitted audience. Publication is separate from ingestion. Index, embedding and cache updates retain revision and deletion/ACL invalidation evidence.

**Failure and recovery.** Pending index, changed ACL, stale source, missing citation or unsupported retrieval feature stays explicit. Experimental RAG tools remain unavailable unless the ratified capability contract enables them.

**Required acceptance evidence.** Retrieve a citation to the authorized revision; revoke its resource ACL and prove subsequent search/context assembly cannot return the document or cached excerpt.

**Dependencies:** PL07, PL11, PL25, PL27, PL38. **Delivery wave:** 2.

#### PL27 — Memory & Review

**Logical route:** `/memory`; related/compatibility targets: `/memory/review/:id`  
**Read owners:** MEMORY, KNOWLEDGE, GOVERN, CONTEXT  
**Authority:** Read/review/publish only within the explicitly granted memory scope; customer administration alone does not open private memory.

**Screen and data contract.** Separate personal, conversational, agent, organizational staging and organizational published collections. Review detail includes exact content revision, proposed audience/scope, related Work/entities, sources, evidence, freshness, conflict, supersession and reviewer authority. Personal lifecycle controls hand off to the authorized owner.

**Required controls** (in addition to `PL27.read_view`):

- `PL27.review_candidate` — Prepare a version-bound approve/reject/defer/repair decision; command via GOVERN.
- `PL27.promote_approved` — Request canonical promotion of an approved eligible candidate; command via MEMORY.
- `PL27.supersede` — Submit an evidenced supersession under current policy; command via MEMORY.
- `PL27.inspect_publication` — Read publication and governed retrieval status; read via KNOWLEDGE.

**Lifecycle and return.** Candidate → reviewed → approved/rejected/deferred → promotion pending → published or failed. Govern decides; the canonical promotion writer publishes; retrieval/index completion is observed before claiming availability. Scope promotion never happens automatically from a chat or host observation.

**Failure and recovery.** Conflicting revision/evidence, private scope, failed promotion or indexing lag blocks published status. Rejection/defer does not erase history and cannot enter published organizational retrieval.

**Required acceptance evidence.** A rejected candidate is absent from published search; an approved one becomes visible only after promotion and index evidence, and only to the approved audience.

**Dependencies:** PL06, PL26, PL28, PL32, PL38. **Delivery wave:** 2.

#### PL28 — Continuity & Handoffs

**Logical route:** `/continuity`; related/compatibility targets: `/integrations/continuity`  
**Read owners:** CONTINUITY, ACCESS, CONNECTION, PROJECTION  
**Authority:** Inspect/resume/share continuity only with current source and destination authority; host connection is not consent to all history.

**Screen and data contract.** Scoped Work/session/checkpoint references, source/target host and binding, context revision/digest, permitted scope, expiry, delivery state, unresolved actions and resume eligibility. Separate UI launch session, bounded context projection, delivery exchange, durable checkpoint and approved execution package.

**Required controls** (in addition to `PL28.read_view`):

- `PL28.inspect_boundary` — Inspect permitted context and intended destination; read via CONTINUITY.
- `PL28.prepare_handoff` — Prepare an authorized bounded context transfer; command via CONTINUITY.
- `PL28.deliver_handoff` — Use a supported approved delivery adapter; command via CONTINUITY.
- `PL28.resume_work` — Resume the same Work after current-authority and causal checks; command via CONTINUITY.
- `PL28.revoke_handoff` — Revoke/expire an eligible handoff through its owner; command via CONTINUITY.

**Lifecycle and return.** Prepared, delivered, acknowledged and verified are separate evidence. Checkpoints preserve accepted Work/revision and unresolved operations without becoming authority snapshots. Resume rechecks grant, binding, freshness, expiry and idempotency; return verified outcomes to the same Work.

**Failure and recovery.** Unsupported scope/transport, missing receipt, stale checkpoint or revoked target remains blocked. Do not transfer hidden reasoning, private transcripts or secrets by default; a stored preparation log does not prove delivery.

**Required acceptance evidence.** Complete and resume one host’s Work without repeating its accepted external effect; revoke target access and reject the same checkpoint; only then verify supported cross-host transfer.

**Dependencies:** PL07, PL10, PL11, PL27, PL31, PL33, PL41. **Delivery wave:** 2.

#### PL39 — Goals, Objectives & Metric Definitions

**Logical route:** `/context/metrics`; related/compatibility targets: `/goals`  
**Read owners:** CONFIG, CONTEXT, PROJECTION, SIGNAL  
**Authority:** Metric/goal authoring and target assignment under business-resource scope; values come from authorized source-backed computation.

**Screen and data contract.** Metric registry and goal templates by product/service/consulting or mixed operating model, domain, team and account. Definitions include numerator/denominator or approved formula, source fields, identity/deduplication rule, unit/currency, window/timezone, aggregation, owner, version, freshness/coverage, missing-data rule, baseline and target. Show dependency and outcome links.

**Required controls** (in addition to `PL39.read_view`):

- `PL39.save_definition` — Save a schema-valid metric definition draft; command via CONFIG.
- `PL39.validate_metric` — Validate formula, source availability and bounded sample calculation; command via CONTEXT.
- `PL39.publish_definition` — Activate an eligible versioned metric definition; command via CONFIG.
- `PL39.set_goal` — Create/change a goal target and accountability under policy; command via CONFIG.

**Lifecycle and return.** Operating-model templates propose definitions; source mappings and current permissions determine computability. Publish approved definitions to canonical metric/projection contracts. Target changes retain history and applicable approval; business users track progress in Workbench.

**Failure and recovery.** Missing denominator, mixed currencies, stale source, overlapping accounts or incompatible periods produce explicit unavailable/partial/error states. A product/service selection must never fabricate revenue, utilization or project margin.

**Required acceptance evidence.** Prove a product metric and a service metric from documented source fields and windows; removing a required input makes the metric unavailable/partial and retains its definition and last valid as-of value.

**Dependencies:** PL03, PL22, PL24, PL25, PL32. **Delivery wave:** 2.

### Automation

#### PL29 — Automations & Workflows

**Logical route:** `/automations`  
**Read owners:** WORKFLOW, CAPABILITY, GOVERN  
**Authority:** Workflow definition, scheduling and run authority are scoped separately; every effect rechecks the original current authority.

**Screen and data contract.** Definitions/versions, owner, trigger, input schema, Work objective, allowed capabilities, source/account bindings, approval gates, dependencies, expected evidence, schedule, run history and cost bounds. Use supported templates and structured steps; arbitrary-code execution requires an already approved runtime contract.

**Required controls** (in addition to `PL29.read_view`):

- `PL29.save_definition` — Save a validated workflow draft; command via WORKFLOW.
- `PL29.validate_definition` — Validate schema, bindings, policy and budget; command via WORKFLOW.
- `PL29.activate_definition` — Activate an eligible approved definition version; command via WORKFLOW.
- `PL29.pause_definition` — Pause future scheduling with in-flight disclosure; command via WORKFLOW.
- `PL29.retire_definition` — Retire with dependency/retention handling; command via WORKFLOW.

**Lifecycle and return.** Draft → validated → approved where required → active → paused/retired. Pin version on each run; bind consequential actions to exact prepared plans. Definition approval alone is not blanket approval for arbitrary future targets/parameters.

**Failure and recovery.** Unavailable dependency, revoked owner, changed schema or unsupported step blocks dispatch. Suspension distinguishes future triggers from effects already executing.

**Required acceptance evidence.** A scheduled workflow starts with its pinned version and current grants; revoking its connection prevents its next effect; editing the definition cannot alter an already approved plan silently.

**Dependencies:** PL11, PL16, PL18, PL31, PL32, PL36. **Delivery wave:** 2.

#### PL30 — Pipelines & Hydration

**Logical route:** `/pipelines`  
**Read owners:** INTAKE, SYNC, SCHEMA  
**Authority:** Source ingestion/persistence and replay/backfill authority are independently checked; interactive tool access is insufficient.

**Screen and data contract.** Source pipelines and hydration jobs with account, allowed objects/fields, mapping/schema version, cursor/watermark, last source time, lag, volume, quality, checkpoint, quarantine and downstream canonical/projection status. Detail stages show admission, normalization, validation, identity resolution, canonical write and projection.

**Required controls** (in addition to `PL30.read_view`):

- `PL30.start_hydration` — Start an authorized bounded hydration/backfill; command via INTAKE.
- `PL30.pause_pipeline` — Pause eligible new intake with checkpoint preservation; command via INTAKE.
- `PL30.resume_pipeline` — Resume from a current authorized checkpoint; command via INTAKE.
- `PL30.replay_input` — Replay identified eligible input with deduplication; command via INTAKE.
- `PL30.inspect_quarantine` — Inspect a permitted failed-record sample and repair path; read via INTAKE.

**Lifecycle and return.** Authenticity/source scope → durable admission → idempotent normalization → valid canonical write → projection/retrieval update. Queue acceptance is intermediate. Preserve at-least-once delivery expectations with consumer deduplication and service-owned checkpoints.

**Failure and recovery.** Schema drift, invalid records, source quota/authorization loss and stalled projection have distinct states. Unknown action effects are execution reconciliation, not generic ingest replay.

**Required acceptance evidence.** Replay the same admitted event without duplicating canonical business facts; one invalid record is quarantined with provenance while a pipeline checkpoint and authorized valid records persist.

**Dependencies:** PL11, PL14, PL23, PL24, PL25, PL31. **Delivery wave:** 1.

#### PL31 — Schedules, Events & Run History

**Logical route:** `/runs`; related/compatibility targets: `/schedules`, `/events`  
**Read owners:** WORKFLOW, SYNC, EXECUTION, TELEMETRY  
**Authority:** Inspect permitted runs; scheduling/retry/cancel/reconcile requires its exact operational owner and current original-scope checks.

**Screen and data contract.** Run list by workflow/pipeline/capability, actor/account, version, trigger, timezone, scheduled/start/end times, status, attempt and correlation. Detail timeline includes checkpoint, approval wait, provider acknowledgment, readback, reconciliation, canonical publication and evidence. Schedule editor covers timezone, daylight-saving behavior, misfire and concurrency policy.

**Required controls** (in addition to `PL31.read_view`):

- `PL31.configure_schedule` — Save supported schedule/concurrency policy; command via WORKFLOW.
- `PL31.retry_safe_step` — Retry an eligible non-ambiguous failed step; command via WORKFLOW.
- `PL31.request_cancel` — Request cancellation and observe real resulting state; command via WORKFLOW.
- `PL31.request_reconcile` — Request authoritative readback for an unknown effect; command via EXECUTION.
- `PL31.open_work` — Continue in the same Work record; navigation via PROJECTION.

**Lifecycle and return.** Differentiate queued, running, awaiting approval, acknowledged, verification pending, reconciled, mismatch, failed, canceled and unknown. Durable attempt/idempotency/causation identifiers survive recovery and UI reconnects.

**Failure and recovery.** A timeout or missing callback produces unknown/pending verification, not failed-with-safe-retry. Repeated trigger events and overlapping schedules follow explicit deduplication/concurrency rules.

**Required acceptance evidence.** An acknowledged but timed-out write enters reconciliation; retry is unavailable until its effect is resolved; the final provider readback updates the original Work and audit lineage.

**Dependencies:** PL14, PL29, PL30, PL33, PL34, PL35. **Delivery wave:** 1.

### Governance

#### PL32 — Policies & Controls

**Logical route:** `/governance/policies`  
**Read owners:** GOVERN, ACCESS, CONFIG  
**Authority:** Policy read, author, simulation and publish permissions remain distinct; separation-of-duties and non-self-approval rules apply.

**Screen and data contract.** Supported policies for approval, action risk, delegation, data scope/handling, model routing, retention, spending and required assurance. Detail scope, precedence, version, conditions, approvers, effective dates and dependencies. Simulation reports decisions/explanations for authorized cases without producing authority.

**Required controls** (in addition to `PL32.read_view`):

- `PL32.save_policy` — Save a schema-valid policy draft; command via GOVERN.
- `PL32.simulate_policy` — Evaluate an authorized case without execution authority; read via GOVERN.
- `PL32.submit_policy` — Submit an exact policy diff with impact and approval rules; command via GOVERN.
- `PL32.publish_policy` — Publish the eligible approved version through its owner; command via GOVERN.

**Lifecycle and return.** Draft → validated/simulated → approved where applicable → effective policy. Recompute eligibility and pending-plan validity when material policy changes; pin decisions to versions without exempting dispatch from current revocation.

**Failure and recovery.** Unsupported expressions, conflicting precedence, absent approver and attempted self-escalation block publication. A policy preview must never masquerade as an active grant.

**Required acceptance evidence.** Simulation produces no grant or effect; a published restriction blocks the next affected dispatch and marks a formerly prepared plan as requiring reevaluation.

**Dependencies:** PL06, PL08, PL17, PL18, PL33, PL38. **Delivery wave:** 2.

#### PL33 — Administrative Changes & Approvals

**Logical route:** `/governance/requests`  
**Read owners:** GOVERN, EXECUTION, CONFIG  
**Authority:** Read permitted proposals and review under verified human authority; exact consequential action approval uses the established Workbench approval contract.

**Screen and data contract.** Queue by type/scope/risk/owner/expiry/status. Detail immutable plan/hash/version, exact target/account/route/custody, parameters/diff, preconditions, evidence, affected resources, approver policy, decision and execution/readback/reconciliation status. Use the same approval ID everywhere.

**Required controls** (in addition to `PL33.read_view`):

- `PL33.prepare_change` — Prepare an exact administrative change through its originating owner; command via GOVERN.
- `PL33.open_review` — Open the verified human review continuation; navigation via GOVERN.
- `PL33.withdraw` — Withdraw an eligible pending request; command via GOVERN.
- `PL33.inspect_outcome` — Inspect the same plan’s execution and verification evidence; read via EXECUTION.

**Lifecycle and return.** Prepared → approval pending → approved/denied/expired → execution → provider/service readback → reconciliation → accepted publication. Where embedded Platform review is supported, it must use the same verified interactive contract; until proven, route to Workbench. MCP cannot assert human presence.

**Failure and recovery.** A material plan/route/account change invalidates old authority. Denial remains terminal. Approval, dispatch acceptance and verified outcome are distinct; no alternate record or approval shortcut.

**Required acceptance evidence.** The plan displayed in Platform and Workbench has the same ID/hash; approving an older revision cannot execute a newer diff; provider acknowledgment alone cannot close the request as verified.

**Dependencies:** PL08, PL15, PL31, PL32, PL34. **Delivery wave:** 1.

#### PL34 — Audit & Evidence

**Logical route:** `/audit`  
**Read owners:** AUDIT, GOVERN, EXECUTION  
**Authority:** Tenant audit read/export and business-evidence visibility are separately scoped and redacted.

**Screen and data contract.** Search/filter by actor, workspace, resource/account, action, decision, time, correlation/causation, plan/approval/run and configuration/policy versions. Detail trace spans original actor, delegated identity, exact change, service transition, provider observation and canonical acceptance. Exports specify scope, time window and destination.

**Required controls** (in addition to `PL34.read_view`):

- `PL34.trace` — Read a permitted correlated evidence chain; read via AUDIT.
- `PL34.request_export` — Create a policy-authorized redacted evidence export; command via AUDIT.
- `PL34.download_export` — Obtain the eligible short-lived scoped export; read via AUDIT.

**Lifecycle and return.** Authoritative owners emit attributable events; the UI cannot edit or erase audit through ordinary settings. Record incomplete traces explicitly; preserve configured retention/legal holds and link canonical evidence rather than copying secrets into logs.

**Failure and recovery.** Delayed/missing event sources show gaps; unauthorized targets are redacted. Expired export, revoked requester and overbroad scope prevent download even if the file was previously prepared.

**Required acceptance evidence.** Trace one exact action from preparation to verified outcome; a scoped export excludes another tenant and a newly revoked principal cannot reuse its old download authorization.

**Dependencies:** PL06, PL31, PL33, PL38. **Delivery wave:** 1.

### Operations & Commercial

#### PL35 — Health & Observability

**Logical route:** `/health`  
**Read owners:** TELEMETRY, SIGNAL, CONNECTION, INTAKE, EXECUTION  
**Authority:** Tenant-safe health read and supported scoped recovery; raw cross-tenant infrastructure control stays in Platform Console.

**Screen and data contract.** Health by connection, activation, capability, pipeline, projection, knowledge index and continuity path. Show sync lag, freshness, failure/reconciliation age, impacted Work, time range, measured unit, last verified time and scoped incident status. Link symptom to dependency and permitted recovery.

**Required controls** (in addition to `PL35.read_view`):

- `PL35.inspect_incident` — Read an authorized incident/diagnostic summary; read via TELEMETRY.
- `PL35.open_recovery` — Open the exact service-owned recovery action; navigation via EXECUTION.
- `PL35.request_support` — Prepare a redacted support handoff with reason/scope; command via TENANT.

**Lifecycle and return.** Measured owner states drive status; technical process health is separate from tenant business readiness. Recovery outcomes update affected records and projections; operator actions retain original tenant/resource/plan constraints.

**Failure and recovery.** Missing telemetry is unavailable, not healthy. Do not expose internal service names, secret bindings, unrelated tenants or raw customer payloads in default health screens.

**Required acceptance evidence.** A healthy API with stale ingestion is shown as degraded business readiness; an issue links to its affected metric/capability and a real scoped recovery path.

**Dependencies:** PL09, PL14, PL25, PL28, PL31, PL34. **Delivery wave:** 1.

#### PL36 — Usage, Budgets & Limits

**Logical route:** `/usage`  
**Read owners:** TELEMETRY, BILLING, CONFIG  
**Authority:** Usage visibility, budget management and billing authority are separate; spending limits never grant action permission.

**Screen and data contract.** Measured usage by approved dimensions: workspace, provider/account, model, capability, workflow and agent. Display unit/window, measured versus estimated cost, price/version when known, reset period, budget owner, alert threshold, hard/soft limit, current reservations and metering delay. Avoid exposing inaccessible individual activity.

**Required controls** (in addition to `PL36.read_view`):

- `PL36.save_budget` — Save a supported scoped budget/limit policy; command via CONFIG.
- `PL36.set_alert` — Configure a supported usage alert threshold; command via CONFIG.
- `PL36.inspect_meter` — Inspect permitted usage/metering evidence; read via TELEMETRY.
- `PL36.open_plan` — Open current commercial limits and billing controls; navigation via BILLING.

**Lifecycle and return.** Trusted service metering drives counters and billing; browsers never supply billable truth. Enforce documented preflight reservation/runtime limit behavior and release/reconcile reservations after attempts. Estimates and final charges stay distinguishable.

**Failure and recovery.** Delayed counters, unknown prices or unavailable meters are visible. Budget exhaustion prevents new eligible work per policy while in-flight/unknown effects remain accurately tracked.

**Required acceptance evidence.** A service-reported limit blocks new eligible work without creating extra privileges; duplicate delivery of a usage event does not double-charge the authoritative ledger.

**Dependencies:** PL17, PL18, PL29, PL32, PL37. **Delivery wave:** 2.

#### PL37 — Billing & Subscription

**Logical route:** `/billing`  
**Read owners:** BILLING, TENANT  
**Authority:** Commercial administrator access only for plan, billing contacts, seats, invoices and supported provider-portal actions.

**Screen and data contract.** Current plan/entitlements, seats, consumption, billing period, invoice/payment status, billing contact, supported billing portal and cancellation/renewal state. Preview price/quantity/proration and affected capabilities before a supported plan or seat change; disclose when a calculation is unavailable.

**Required controls** (in addition to `PL37.read_view`):

- `PL37.open_portal` — Create an authorized supported billing-portal continuation; command via BILLING.
- `PL37.preview_change` — Preview a supported subscription/seat change; read via BILLING.
- `PL37.submit_change` — Submit the explicitly confirmed commercial change; command via BILLING.
- `PL37.update_contact` — Save authorized billing-contact information; command via BILLING.

**Lifecycle and return.** Billing provider/service records and verified callbacks drive subscription state. Plan changes recompute entitlements without creating security grants. Downgrade previews account for active workloads and retention obligations; cancellation differs from deletion.

**Failure and recovery.** Payment pending/failed, provider unavailable and webhook lag remain explicit. Never simulate invoices, paid state, checkout or successful cancellation.

**Required acceptance evidence.** Use provider-authoritative test records to verify a plan change and callback idempotency; an ordinary member cannot open another organization’s billing portal or approve a charge.

**Dependencies:** PL06, PL34, PL36, PL38. **Delivery wave:** 2.

#### PL38 — Data Lifecycle, Export & Retention

**Logical route:** `/data-lifecycle`  
**Read owners:** TENANT, MEMORY, KNOWLEDGE, CONTEXT, AUDIT  
**Authority:** Scoped export, retention-policy, offboarding and deletion authority; applicable approval, holds and current consent enforced by owners.

**Screen and data contract.** Lifecycle policies by data class/source/scope: operational observations, canonical business history, knowledge/indexes, personal/conversational/agent memory, checkpoints, audit and exports. Show retention basis, configured location/residency metadata where supported, holds, deletion requests, dependencies and fulfillment evidence. Distinguish source disconnect, archive, export, erasure and organization closure.

**Required controls** (in addition to `PL38.read_view`):

- `PL38.prepare_export` — Prepare an authorized scoped data export; command via TENANT.
- `PL38.prepare_retention` — Prepare a versioned retention-policy change; command via CONFIG.
- `PL38.prepare_offboarding` — Preview revocation/archive/deletion impacts and holds; command via TENANT.
- `PL38.submit_lifecycle` — Submit an exact authorized lifecycle request; command via TENANT.
- `PL38.inspect_fulfillment` — Inspect per-owner fulfillment and residual exceptions; read via TENANT.

**Lifecycle and return.** Requested → validated/approved → owner-specific fulfillment → verification → completed/partial/blocked. Propagate accepted deletion/ACL changes through stores, retrieval/indexes, caches and continuity references. External provider records and retained backups follow their actual supported policies; disclose limits.

**Failure and recovery.** Legal/contractual holds, unresolved effects, unsupported erasure or incomplete downstream confirmation prevent a false complete status. Disconnect does not imply deleting canonical history.

**Required acceptance evidence.** Offboard one authorized test workspace: fence new work, revoke grants, preserve required evidence and prove requested data becomes unavailable in search/resume; report any retained/blocked class explicitly.

**Dependencies:** PL07, PL11, PL26, PL27, PL28, PL32, PL34, PL37. **Delivery wave:** 3.

### Developer & Configuration

#### PL08 — Environments & Configuration Releases

**Logical route:** `/configuration`; related/compatibility targets: `/configuration/versions/:id`, `/environments`  
**Read owners:** CONFIG, ACTIVATION  
**Authority:** Tenant configuration authoring, validation and activation; infrastructure release authority belongs to Platform Console.

**Screen and data contract.** Authorized workspace environments, active/desired/observed versions, drafts, structured editors, validation, dependency diff, approval, release history and rollback references. Tabs cover sources/scopes, packages, models, memory, capabilities/routes, sync, retention and approval settings. Advanced JSON uses the same schema and policy.

**Required controls** (in addition to `PL08.read_view`):

- `PL08.save_draft` — Save a configuration draft with optimistic concurrency; command via CONFIG.
- `PL08.validate_draft` — Validate the exact draft and dependencies; command via CONFIG.
- `PL08.prepare_release` — Freeze a release diff and required approvals; command via CONFIG.
- `PL08.activate_release` — Start activation of the approved configuration version; command via ACTIVATION.
- `PL08.prepare_rollback` — Prepare a supported rollback or compensating change; command via CONFIG.

**Lifecycle and return.** Draft → validated → approved where required → activation → observed convergence. Promote versioned configuration between authorized environments with environment-specific references and explicit data/grant rebinding. Never copy credentials or production data as a configuration promotion.

**Failure and recovery.** A stale edit conflicts; missing bindings block activation; partial convergence remains partial. Rollback feasibility must account for schema/data/provider effects rather than assuming reversal.

**Required acceptance evidence.** Two concurrent edits cannot silently overwrite each other; saved draft stays inactive; environment promotion resolves its own references and reports an unmet prerequisite accurately.

**Dependencies:** PL03, PL07, PL14, PL23, PL32. **Delivery wave:** 1.

#### PL40 — APIs, Service Identities & Webhooks

**Logical route:** `/developer`; related/compatibility targets: `/developer/api`  
**Read owners:** ACCESS, CONNECTION, INTAKE, AUDIT  
**Authority:** Developer metadata read, service-principal/client/grant management and webhook administration are distinct scoped permissions.

**Screen and data contract.** Versioned API docs/contracts; registered clients/service principals with audience, scope, owner, expiry, usage and revocation; webhook subscriptions with supported event/schema, validated destination, signature-key reference, delivery attempts, retry/deduplication and disable state. Distinguish inbound provider admission from tenant outbound subscriptions.

**Required controls** (in addition to `PL40.read_view`):

- `PL40.create_identity` — Create an authorized service identity/client with bounded scope and expiry; command via ACCESS.
- `PL40.revoke_identity` — Revoke a specific identity/grant and inspect propagation; command via ACCESS.
- `PL40.configure_webhook` — Configure a supported validated webhook subscription; command via CONNECTION.
- `PL40.retry_delivery` — Retry an eligible delivery using its original event identity; command via CONNECTION.
- `PL40.inspect_contract` — Read versioned API/event schema and permitted diagnostics; read via AUDIT.

**Lifecycle and return.** Backend validates destinations, current credentials/grants, supported event types and authenticity; deliveries are durable and deduplicated by original event identity. Secret material appears only in an explicitly supported one-time creation/rotation flow and is never logged or recovered as plaintext.

**Failure and recovery.** Untrusted destinations, invalid signatures, expired clients, unsupported schemas and revocation stop relevant operations. No generic browser proxy or arbitrary internal MCP invoke. Key rotation is an explicit supported change, never an automatic test fix.

**Required acceptance evidence.** A scoped service identity cannot cross account/tenant boundaries; forged or replayed inbound events cannot duplicate a business effect; revoking a subscription/identity prevents new permitted delivery/use.

**Dependencies:** PL06, PL07, PL11, PL30, PL34. **Delivery wave:** 2.

#### PL41 — Spine Tools & Host Publication

**Logical route:** `/developer/mcp`  
**Read owners:** MCP_PUBLIC, ACCESS, CAPABILITY, CONTINUITY  
**Authority:** Manage tenant-approved host/client exposure; global public tool publication and internal management dispatch remain separately authorized operator responsibilities.

**Screen and data contract.** Approved public Spine Tools profile/version, allowed semantic tools, supported resource/prompt features, client/host bindings, audiences/scopes, protocol/transport compatibility, usage, consent and connection instructions from configured endpoints. Show tenant availability separately from globally ratified contract and experimental candidates.

**Required controls** (in addition to `PL41.read_view`):

- `PL41.inspect_profile` — Read the exact approved public tool profile and schemas; read via MCP_PUBLIC.
- `PL41.configure_exposure` — Prepare a tenant tool/audience exposure change under existing policy; command via ACCESS.
- `PL41.connect_host` — Start the canonical host-client consent/connection flow; navigation via ACCESS.
- `PL41.verify_connection` — Run an authorized bounded public-contract compatibility check; command via MCP_PUBLIC.
- `PL41.open_continuity` — Inspect the associated authorized Work/checkpoint; navigation via CONTINUITY.

**Lifecycle and return.** Public semantic tools delegate to existing Work/context/knowledge/capability owners. Preparation creates no external effect; human approval uses canonical verified Workbench continuation. Bridge transports only permitted context and outcome evidence; private Pool/provider/management operations stay private.

**Failure and recovery.** Public/internal schema mismatch, unsupported transport, missing current grant or unratified experimental tool blocks exposure. A host-supplied human_present flag never substitutes for interactive human approval.

**Required acceptance evidence.** Compare client/server public manifests and invoke a permitted read; reject an internal management tool and host-only approval attempt; inspect the same Work and permission-filtered outcome in Workbench.

**Dependencies:** PL07, PL10, PL13, PL15, PL16, PL28, PL33. **Delivery wave:** 2.

#### PL42 — Application Settings & Support

**Logical route:** `/settings`  
**Read owners:** CONFIG, TENANT, ACCESS  
**Authority:** Personal settings, organization defaults and scoped support access use separate authority; support inspection requires explicit supported authorization.

**Screen and data contract.** Locale/timezone/accessibility preferences, permitted organization defaults, supported branding, configured app links, help/versioned docs and support cases. Support handoff shows reason, permitted diagnostic scope, duration/expiry, acting identity and what evidence will be shared. Direct users to One Access for personal credentials/sessions.

**Required controls** (in addition to `PL42.read_view`):

- `PL42.save_preferences` — Save permitted non-sensitive personal preferences; command via CONFIG.
- `PL42.prepare_defaults` — Prepare a versioned shared-default change; command via CONFIG.
- `PL42.create_support_case` — Submit an explicitly chosen redacted support case; command via TENANT.
- `PL42.grant_support` — Grant a supported time-bounded support scope after review; command via ACCESS.
- `PL42.revoke_support` — Revoke an active support grant; command via ACCESS.

**Lifecycle and return.** Versioned settings update only their intended scope. Cross-app continuations resolve configured origins and validated one-time context references; no tokens in query strings. Customer and operator identities remain attributable separately.

**Failure and recovery.** Unsupported customization/support API is unavailable; expired or revoked support grants cannot read content. Failed handoffs retain safe return navigation and do not widen user role.

**Required acceptance evidence.** A preference survives reload without affecting another user; a shared default follows policy; an expired support grant and tampered cross-app return target are rejected.

**Dependencies:** PL02, PL06, PL07, PL08, PL34. **Delivery wave:** 3.

## Coverage aliases and canonical destinations

Preserve the original B01–B14 coverage identifiers and applicable service requirements. They now map to the detailed PL contracts below; multiple entries can satisfy one broad category. The older route names remain aliases only where compatible with the actual deployed route registry.

| Legacy group | Expanded canonical pages |
|---|---|
| B01 Overview | PL01, PL02 |
| B02 Organization & Access | PL03, PL04, PL05, PL06, PL07, PL38, PL39, PL40 |
| B03 Connected Environment | PL09, PL10, PL11, PL12, PL13, PL15, PL24, PL41 |
| B04 Configuration | PL08, PL17, PL33 |
| B05 Activation Hub | PL14 |
| B06 Capabilities & Extensions | PL12, PL13, PL15, PL16, PL17, PL18, PL19, PL20, PL23 |
| B07 Business Context | PL03, PL04, PL22, PL23, PL24, PL25, PL30, PL39 |
| B08 Knowledge & Memory | PL26, PL27, PL28, PL38 |
| B09 Automation & Pipelines | PL18, PL28, PL29, PL30, PL31 |
| B10 Governance | PL06, PL32, PL33, PL34 |
| B11 Adaptation | PL20, PL21 |
| B12 Health & Usage | PL02, PL20, PL25, PL31, PL34, PL35, PL36 |
| B13 Billing & Settings | PL08, PL36, PL37, PL38, PL42 |
| B14 Developer Access | PL07, PL10, PL13, PL15, PL28, PL40, PL41, PL42 |

### Integration Manager view crosswalk

Integration Manager remains the connected-estate entry and coordinator. Its twelve view areas reuse these canonical Platform pages with an integration/account filter and breadcrumb. A user can navigate from the manager into the same binding, mapping, run or evidence record used elsewhere. Do not implement parallel copies of record state.

| Existing Integration Manager ID | View | Canonical Platform page(s) |
|---|---|---|
| IM01 | Overview | PL09 |
| IM02 | Hosts and connected estate | PL10 |
| IM03 | Connections and accounts | PL11 |
| IM04 | Bindings and consumers | PL11 |
| IM05 | Capabilities and routes | PL15, PL16 |
| IM06 | Data mappings | PL24 |
| IM07 | Sync and events | PL30, PL31 |
| IM08 | Activation and dependencies | PL14 |
| IM09 | Health and recovery | PL11, PL31, PL35 |
| IM10 | Continuity | PL28 |
| IM11 | Usage and impact | PL09, PL36 |
| IM12 | Audit and changes | PL08, PL34 |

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

## One Auth, Workbench, and channel handoffs

Use the currently verified identity/session flow selected by trusted server configuration and described in the One Access baseline. The inspected release uses Neon Auth; this is deployment evidence, not a provider hardcoded into product requirements. Preserve supported enterprise federation, invitations, workspace resolution, session renewal/revocation, step-up requirements, and validated return destinations.

Do not introduce Clerk, Supabase Auth, or another independent identity authority. Implement account settings or identity administration through existing services.

A Platform deep link from Workbench should retain the validated workspace and relevant Work/entity/connection reference. Returning to Workbench should restore useful context without carrying secrets or trusting URL parameters as grants.

Human Workbench and Twin Workbench receive capability availability, context freshness, configuration readiness, and approval updates through the shared contracts. Changing Platform settings should invalidate affected projections and trigger appropriate rehydration.

Host-first entry and web-first entry resolve the same principal and memberships. A host connection does not grant access to all of that host's private tools. Host-composed execution, supported delegation, and managed direct connections retain separate routes and evidence.

The Communication Bridge preserves Work/context references and provenance across supported channels. Any external approval must become an authenticated, tenant-scoped, version-bound approval event. A message or reaction alone cannot bypass Governance.

## Logical service owners and actual implementation mapping

The table identifies responsibility families and pinned source anchors; it does not prescribe one Worker per row or certify that every desired handler exists. Frontend surfaces deploy through Vercel, while authoritative backend operations use the selected Cloudflare service runtime and existing configured dependencies. Keep secrets, service bindings, provider IDs, model IDs and concrete origins outside UI literals.

| Logical owner key | Responsibility | Pinned implementation anchors — verify against checkout | Required seam |
|---|---|---|---|
| TENANT | Tenant/workspace administration | services/tenants; services/admin; existing tenant lifecycle contracts | Resolve customer commands separately from operator administration. |
| ACCESS | Identity, membership, consent and effective access | Gateway authoritative access handlers; services/one-access; existing access/tenancy packages and approved identity provider | The pinned Gateway compatibility authority must be traced; do not assume a separately called One Access Worker. |
| CONFIG | Versioned desired/effective configuration | Existing Gateway configuration modules; packages/config-fabric, packages/config, packages/workbench-config | Concrete persistence writer and activation interface must be resolved per operation; a package is not a deployment. |
| ACTIVATION | Activation coordination and readiness evidence | Gateway onboarding-activation; services/marketplace-installation; existing activation/step owners | Coordinator owns run/checkpoint; individual services own their steps. The existing handler alone does not prove full lifecycle implementation. |
| CONNECTION | Connected estate, account and binding lifecycle | services/connector; services/integration-management-mcp; managed connection intents/registry; canonical connection-binding store | One authoritative writer per record; internal management adapter does not become a public tool API. Managed hosts/providers retain credentials. |
| SYNC | Incremental source synchronization | services/connector-sync; approved connector/event adapters | Map cursor, authorization, event admission and checkpoint writers explicitly. |
| CATALOG | Versioned catalog and package metadata | Existing platform/capability/provider registries; Gateway catalog contracts | Select the actual authoritative registry per kind; static fixtures are not a live catalog. |
| INSTALLATION | Tenant installation lifecycle | services/marketplace-installation; dedicated Gateway marketplace handlers | Installation status is distinct from connection/grant and verified readiness. |
| CAPABILITY | Semantic capabilities and route eligibility | packages/capability; dedicated Gateway capability handlers; approved integration registry; services/capability where wired | The directory has no proven direct Gateway binding in the pinned inventory; resolve dispatch by operation. |
| MCP_POOL | Private MCP inventory and eligible routing | services/mcp-pool; Gateway workbench-mcp-pool/approved internal handlers | A scoped customer read/configuration facade does not expose raw Pool invocation. |
| MCP_PUBLIC | Ratified public Spine Tools interface | services/mcp-connector; approved public Gateway/host adapter; packages/spine-network | Prove selected ingress, public allowlist, parity and current grants; internal provider/continuity tools remain separately authorized. |
| MODEL | Approved inference/provider adapter and evaluation | Approved existing provider/model adapters; services/ai-provider-mcp and provider-management-mcp where actually wired | Model registry, task routing, evaluation and metering handlers must be verified; directory presence does not establish availability. |
| AGENT | Agent definitions, bounded runtime and delegation | services/agent-registry; services/iw-agent-runtime; intelligence; twin-orchestrator; existing Work contracts | Pinned /api/v1/agents routes to INTELLIGENCE; prove delegation to registry/runtime instead of assuming URL ownership. |
| SIGNAL | Observation rules and bounded signals | services/signals; existing Sentinel contracts and telemetry/configuration owners | Signals are observations/proposals and cannot authorize external corrective actions. |
| SCHEMA | Base Spine contracts and governed schema releases | Existing Base Spine/schema contracts; approved canonical writer; configuration; schema-ai suggestions | Identify release/migration authority explicitly. Suggestion services and browsers cannot write physical schemas. |
| INTAKE | Admission, normalization, mapping and canonical intake | services/loader; normalizer; pipeline; webhook-ingress; folder-watcher; approved canonical writers | Pinned /api/v1/loader targets CONNECTOR despite a separate LOADER declaration; trace actual handler and writer. |
| CONTEXT | Canonical entities, identity, provenance and metric inputs | services/spine; context-fetch; existing canonical/context and supported metric contracts | One canonical writer; trace metric computation owner before shipping live values. No browser canonical composition. |
| PROJECTION | Canonical SharedWorkbench composition | packages/projection-engine and projection-contracts through the canonical Gateway projection handler | Sole SharedWorkbench composer; the services/projection directory is not proof of the authoritative serving path. |
| KNOWLEDGE | Authorized knowledge ingestion/retrieval/index lifecycle | services/knowledge; approved intake/index dependencies; current ACL and retrieval contracts | Source admission, publication, indexing and authorized retrievability have distinct evidence. |
| MEMORY | Scoped memory staging and canonical promotion | Knowledge/triage interfaces; services/pipeline memory-review; Govern; approved Spine publication writer; scoped session owners | Each scope retains its owner; approval alone does not publish or widen private memory. |
| CONTINUITY | Scoped boundaries, checkpoints and Work continuation | services/continuity; MCP connector context-boundary; approved Work/handoff contracts; Gateway UI handoff | UI launch, prepared projection, delivery receipt and execution package are different objects. |
| WORKFLOW | Workflow/schedule/Work orchestration | services/workflow; existing Work/task contracts; task-management where wired; approved schedulers | BFF dispatch and canonical Work ownership require per-operation tracing; no second Work store. |
| GOVERN | Policy, exact-plan approval and execution authority | services/govern; dedicated Gateway capability/approval/handoff handlers | Human approval must use the verified interactive contract; customer or host claims cannot manufacture it. |
| EXECUTION | Approved attempts, readback and reconciliation | services/hermes; approved managed/host adapters; existing source verification owners | Original plan/account/route lineage remains fixed for uncertain effects; verified outcomes publish through canonical owner. |
| AUDIT | Attributable scoped audit/evidence and exports | Existing audit/admin contracts plus owner-generated governance, execution and lifecycle evidence | Choose the real audit/export persistence owner; metadata permission does not confer customer-content access. |
| TELEMETRY | Tenant-safe operational measures and metering | services/telemetry; signals; sync/pipeline/execution observations; billing meter integration | Distinguish internal operator telemetry from authorized tenant views and trusted commercial records. |
| BILLING | Commercial subscriptions, invoices and entitlements | services/billing and its approved provider integration/callbacks | Provider-authoritative commercial state; entitlement remains separate from security permission. |

For each PL operation, trace `UI control → typed client/optional Vercel session adapter → actual authorized Gateway handler → service/package owner → current policy/grant → durable writer → event/readback → affected projection`. Record the actual source revision, environment and evidence. One logical function may span several existing services; name one primary command/writer for the durable transition and list its dependencies. If no handler exists, implement it under the established owner or identify the blocker explicitly. Do not make a static registry, generic HTTP 200 or a declared binding stand in for proof.

The full 42-row UI/read/command/return table is maintained in [service-map.md](service-map.md) and the per-operation JSON. Existing B01–B14 maps remain historical responsibility coverage and are superseded in page granularity by PL01–PL42, not discarded.

### Required change-impact graph

Represent authorized dependency references across provider account → connection/binding → consumer grant → capability/route → workflow/agent/knowledge source → mapping/schema/context/metric → Workbench view/Work/checkpoint. This is a logical dependency read model over current owners, not a mandate for a new graph database.

A material scope, account, schema, route, model-data policy, package or configuration change must preview the affected resources and revalidate the appropriate pending work. Pin consequential approvals to exact material inputs; reevaluate current authority at dispatch. If an external effect may have occurred, retain original lineage and reconcile before considering another attempt. Never interpret a new healthy route as permission to repeat an uncertain write.

### Required lifecycle objects and distinctions

| Object | Required identity/version and authority distinction |
|---|---|
| Organization / tenant / workspace | Stable identifiers and authoritative membership; browser selection is a request |
| Business Account / provider account / binding | Canonical business entity versus external credential/account context versus approved consumer association; preserve all three |
| Configuration / schema / package / metric definition | Immutable version, desired/active/observed state, dependency validation and recorded release |
| Host observation / installation / grant | Observation establishes evidence, installation establishes lifecycle, grant establishes authority; none substitutes for another |
| Work / exact plan / approval / execution attempt | Shared durable Work, exact material proposal, authorized decision and original attempt/evidence lineage |
| Knowledge document / memory candidate / publication | Source and ACL, staged proposal and approved canonical publication with retrieval readiness |
| Checkpoint / handoff projection / delivery / UI launch | Durable continuation reference, scoped payload, transport receipt and short-lived navigation continuation remain distinct |
| Usage event / meter / budget / invoice | Measured event, authoritative aggregate, policy limit and provider-backed commercial record remain distinct |

Use the existing schema names where available. Every record identifies scope, version, owner, timestamps, provenance, lifecycle and applicable retention. Secret values and hidden reasoning are not fields of customer administrative projections.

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

Customer health or an authorized Console incident identifies the affected tenant/resource/run → inspect permitted correlation and evidence → determine whether effect is known or ambiguous → authorized reconciliation/retry/rollback → observe result → update Board/Workbench state → close with audit.

### Journey F — Revoke access

Authorized revoke → invalidate grant/binding → disable dependent routes and actions → update projections → handle in-flight runs under policy → preserve history and provenance → display unresolved outcomes honestly.

### Journey G — Apply bounded tuning

Observe approved signals → create tuning candidate → evaluate policy → apply permitted reversible personal change or request shared-change approval → publish version → measure → retain or roll back → show explanation.

### Journey H — Workbench/Twin continuation

Human/Twin requests a capability using the shared Work context → Platform supplies eligible configuration/route/policy → approved execution completes and is reconciled → the same Work record, approval, and evidence update in all authorized surfaces.


### Journey I — Operating model to useful business metrics

Choose product/service/consulting or mixed operating units → inspect proposed templates → validate Base Spine/extensions → map actual sources and identity → validate metric formula/unit/window/coverage → activate definition and goal → verify the source-backed value in the authorized Workbench. A business model selection without this result does not satisfy the operating-model requirement. Example templates may include product adoption/retention and service utilization/project margin; they are optional definitions whose actual source and accounting semantics must be configured, not fabricated values.

### Journey J — Safe model and agent change

Inspect approved provider/model contract → set task/data/budget constraints → evaluate with authorized fixed inputs → activate configuration → bind specialist delegation to the current actor/Work → prepare a bounded proposal → obtain applicable canonical approval → observe actual execution/evidence and metering. Revoke the original grant and prove further dispatch is denied.

### Journey K — Schema or package change with continuity

Inspect exact schema/package version and compatibility → preview mappings, metric, workflow, knowledge and Workbench impacts → approve supported release → apply service-owned migration/backfill → verify accepted canonical records/projection → resume existing Work under current authority. A failed backfill must remain partial; a structural rollback must not claim to undo already completed provider effects.

### Journey L — Source deletion and organization offboarding

Preview affected connections, grants, automations, context, memory, retrieval indexes, checkpoints, exports, billing and retained evidence → validate policy/holds and exact authorization → execute owner-specific steps → revoke further eligibility and stale access → verify each fulfillment result → show completed, retained, blocked and unsupported classes. Cancellation, disconnection, archive and deletion are separate operations.

### Journey M — One-host Tools and Bridge proof

Connect an authorized host → verify public tool profile/current scope → read permitted context → prepare an exact Work action → open the verified human Workbench review → execute through the approved original route → read back and reconcile → publish the accepted outcome → checkpoint → resume the same Work without replay. Then test a revoked checkpoint and an internal-tool/host-approval denial. Cross-host delivery is an additional proof requiring a supported target adapter and real receipt.

### Journey N — Full tenant administration lifecycle

Create authorized organization/workspace and team → enforce least necessary scope → connect managed sources → configure/activate → monitor health/usage/limits → handle a real failure and unknown effect → review evidence → change a package/configuration safely → export/offboard under policy. Cover the page/operation catalogue across representative audiences; one happy-path administrator session cannot establish full isolation or completeness.

## Fixtures, previews, and honest implementation status

Use real existing APIs when available. Do not enable fake sessions, mock authentication, generated tenant records, or hidden fallback data in the production experience.

Component fixtures and mocked contract tests may exist only in clearly isolated development/test contexts. They must not activate provider actions, create a bypass around One Auth, or become a fallback when live requests fail.

A frontend-only environment may display a designed empty or “service unavailable” state while its adapter is incomplete. Include the specific missing integration in the handoff. Do not present that screen as successfully integrated.

Do not seed invented customers, usage, revenue, connection health, invoices, agent activity, or completed runs into the live UI.

Use real logos/assets already provided or neutral labeled provider icons. Do not fabricate product screenshots or customer proof.

Persist authoritative records through their owning backend. Local storage is appropriate only for non-sensitive presentation preferences allowed by project policy; it is not a database for connections, permissions, approvals, activation, Work, or organizational memory.

## Implementation sequence and delivery waves

Work through the following order without treating later waves as optional scope. Parallel UI construction is reasonable once source ownership and contract versions are explicit. Dependencies are contracts/readiness gates, not necessarily page-build dependencies; mutual references do not require circular service ownership.

1. **Source and contract audit:** identify the current branch/revision, repository instructions, actual routes/handlers/writers, configured environments, existing design system and each unresolved manifest field. Classify historical paths as reuse/extraction inputs. Confirm independent frontend project builds and versioned client-safe contracts.
2. **Wave 1 — Foundation and first vertical proof:** build the stable customer Platform shell, verified bootstrap/context/access, organization/workspace and scoped connections; configuration, activation, routing/capability eligibility, context/mappings/intake, run/approval evidence, audit and tenant health. Complete one real connection → activation → usable Workbench flow and its denial/revocation case before expanding broadly.
3. **Wave 2 — Complete the operational catalogue:** finish marketplaces, model/agent/package/signal controls, schema releases, data quality, knowledge/memory/continuity, workflows, policies, metrics/goals, usage/billing and developer/Spine Tools management. Reuse dedicated module prompts and their authority boundaries.
4. **Wave 3 — Close lifecycle and adaptation:** complete bounded tuning, lifecycle/export/retention/offboarding, support/defaults and all remaining page-specific failures/recovery. Verify shared/structural changes through normal policy and safe rollback/forward-repair behavior.
5. **Closure and review:** fill page/operation evidence, test the meaningful authorization and failure boundaries, confirm all required routes and controls, reconcile cross-app outcomes, document exact blockers, and deliver the complete reviewable preview and release evidence. Respect CircleCI and the established production promotion process; pushing code does not itself authorize production.

The first vertical proof is an integration checkpoint. Full Platform scope is complete only after the entire required catalogue and journeys meet their evidence gates. A blocked API, placeholder screen, disabled future feature or untested command cannot be counted as done. If a delivery is intentionally partial, list every excluded page/operation and its impact and obtain the product owner’s explicit scope decision before calling that reduced release complete.

Platform Console diagnostics are dependency handoffs in this task. Resolve the contracts and useful customer-facing recovery, and report any operator-owned blocker with an owner; do not silently absorb C01–C13 into this repository. Keep service implementation within its backend source boundary. Use the approved environment and test targets for external effects, with no secret rotation merely to satisfy verification.

Make reversible implementation choices autonomously. Where an actual missing decision, credential, access boundary or separately controlled release blocks further work, complete all independent authorized work and present a concrete reviewable result with the exact blocker.

## Meaningful verification and acceptance criteria

Use the project's existing verification tools. Add tests for consequential boundaries and regressions rather than tests that merely repeat markup or implementation details.

### Service mapping and integration

- Every implemented Platform read, command and continuation has an operation record linking its adapter, actual entrypoint, owner, state and return path.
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
- Customer diagnostics and authorized operator handoffs link observed failures to the permitted tenant/resource, configurations, runs and outcomes.
- Rollback and retry controls are shown only when supported and authorized.

Run local static checks and meaningful integration/browser checks where available. For live external mutation tests, use only an explicitly authorized test environment, target, and exact operation. Do not send real messages or alter production records merely to prove a button works.

Record each gate as passed with evidence, failed, blocked, or not tested. Existing historical claims do not count as current verification.


### Full-catalogue closure gates

Maintain a release matrix for PL01–PL42 and every implementation operation. Track UI, read wiring, command wiring, actual authority/writer mapping, positive outcome, denial/revocation, failure/recovery, cross-app projection return and release status independently. Each cell is passed with dated revision/environment evidence, failed, blocked or not tested. Specification presence is not a passing cell.

- All nine groups and 42 page contracts have authorized meaningful views and supported direct links. Hidden-for-permission does not mean missing implementation.
- Every action resolves to its actual owner, schema, state writer, policy, environment and evidence return. A declared directory, SDK function, configured binding or generic successful response cannot satisfy runtime proof.
- Operating model configuration changes real templates/metric requirements; prove at least one product and one service/mixed-model definition without fixed-domain assumptions or invented values.
- Model routing, bounded agent delegation, package/schema compatibility, knowledge ACL/deletion, memory promotion and current-authority continuity each meet their specific page proof.
- Billing and limits use trusted service/provider records; export/offboarding verify downstream fulfillment and disclose retained/unsupported cases.
- Two distinct tenant/resource scopes prove direct-route, search, event, download and cache isolation. Customer roles cannot call operator APIs. Service identities, agents and hosts remain bounded by their current grants.
- The independent Platform checkout builds without the Lovable Workbench or support-app source. Cross-app URLs/contracts use approved configuration and compatible versions.
- All named blockers have an owner, exact missing dependency, affected operations and recovery/decision path. Report partial scope as partial; blocked or not tested is never counted as pass.

Do not add broad repetitive tests for every visual label. Use shared component/contract coverage plus page-specific meaningful outcome, authorization, versioning, idempotency and lifecycle cases. Validate external effects only against explicitly authorized test targets. Stop repeating tests once a concrete gate has sufficient evidence.

## Definition of done and delivery report

The implementation is complete only when:

- Customer Platform and its operator/auth/Workbench dependencies have clear source ownership and server-enforced boundaries.
- All 42 required page contracts and their routes/controls have meaningful service-backed content, lifecycle and failure behavior, with per-operation closure evidence.
- Real operations use their owning shared services, with the [shared service ownership map](service-map.md) manifest and page-to-operation coverage complete for the implemented scope.
- One Auth and Workbench handoffs preserve validated context.
- Connection, configuration, activation, freshness, approval, and verification states are distinct.
- Consequential changes use the governed command path.
- No independent auth, database, connector credential estate, or duplicate approval system has been introduced.
- The first integrated vertical path and every applicable full-catalogue acceptance gate are demonstrated with current evidence; remaining exclusions are explicit and cannot be represented as complete.
- Missing services and unverified behavior are reported honestly.
- The code is maintainable within the standalone Platform repository, shared design system and versioned backend contracts.

Return:

1. What was implemented and why.
2. Preview URL or verified local run instructions.
3. Route/audience ownership summary.
4. API/service integration matrix and completed machine-readable page/operation manifest, including actual handlers, state writers, per-environment bindings, event/closure paths, compatibility seams and current evidence status for all PL01–PL42 requirements.
5. Important files changed.
6. Checks performed and observed results.
7. Remaining blockers with exact dependency, owner, and impact.
8. Any migration or production release work still requiring separate authorization.

Do not call the whole platform “production-ready” based only on UI rendering, a build passing, or successful mock responses.

Begin with the repository and contract audit, then implement the connected Platform experience through the stages above.

---

## Source context for this prompt

This prompt consolidates the user's current decisions, supplied architecture documents, and the pinned repository inspection documented in the [shared service ownership map](service-map.md). The earlier version added service-directory responsibility mapping and broad B01–B14/C01–C13 group mappings. This completeness revision expands customer Platform to PL01–PL42 with concrete page/control contracts, lifecycle coverage, source-owner families and a machine-readable implementation ledger. Source inspection is not live deployment verification. Current user requirements govern conflicts in older branding, hosting, connector ownership, role-specific Twin naming, or application inventories.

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


## Additional supplied attachment and current precedence

The supplied [01-platform-board(1).md](https://chatgpt.com/library?file_id=libfile_e8a91961448c8191a25847f0d7f853cc&account_id=personal) was used as a comparison baseline. It describes the customer control surface and broad functions but does not replace this expanded catalogue. Its historical `apps/platform`/shared-frontend instruction and thirteen-domain wording are superseded by the user’s separate Platform project decision and domain-agnostic extension model. This revision preserves the original source file and updates the master `platform.md` build contract.

Latest user decisions control deployment allocation and repository separation. Pinned source facts control what was actually observed at that revision. New logical page/operation names describe desired implementation. A builder must not resolve a conflict by inventing a current runtime fact.
