# Spine Workspace One Access Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-support-apps` owns the One Access UI. Group it with the smaller access/support applications and record its actual app/project boundary. Current membership, consumer/resource grant and revocation authority remain in Cloudflare services. Workbench and Platform call those same contracts through their independent releases.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build and deliver One Access through Vercel. Authoritative membership, consumer/resource grants, host consent and revocation operations remain with the Cloudflare access owner and the approved identity integration. Both frontend families consume those same decisions.

Edition: consolidated component documentation  
Company: Spine InnovTech Private Limited  
Implementation identifier: SpineWorkspace  
Status: build specification derived from the prompts already supplied

## Purpose and implementation scope

Build the signed-in personal access-management surface: identity, memberships, effective roles and resource scope, sessions, AI hosts, applications, connected-tool access, capability access, requests/consent, security and activity. Account setup, sync and organization-wide integration management hand off to Platform and Managed Connectors.

## Mandatory shared instructions

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), and the relevant rows of the [service map](service-map.md) with this document. This document is the complete component specification; shared files define cross-component obligations.

Follow the selected Lovable/Vercel/Cloudflare allocation in [Final stack](final-stack.md). Keep origins, service bindings, identities, stores and credential references in validated configuration and approved adapters. Vendor names in inherited source evidence describe that snapshot; the latest stack decision defines the target application/service allocation. Preserve the verified runtime until the corresponding reviewed cutover is complete; a setting change alone does not migrate identity or data.

Implement this document's owning surface. Neighboring surfaces and their journeys describe integration dependencies and shared acceptance conditions; follow their linked owner documents for their UI. Reuse existing authority, state writers, contracts and design-system components.

Source facts retain their original evidence scope. Reconcile routes, bindings and schemas with the implementation checkout, and distinguish source presence, configured environment and verified runtime. A desired route or directory is not evidence of a deployed service.

## Integration Manager, Spine Tools and Continuity Bridge handoffs

Show host/client consent, connection consumer grants, target context access, storage/memory permission and execution approval as distinct permissions. Integration Manager references these effective grants; it cannot create authority by changing discovered metadata or connection status. A host connected to Spine does not automatically disclose its other connectors or private conversation history.

Revocation propagates to new tool calls, route eligibility, new context release, pending deliveries and continuity resume according to each owner's lifecycle. Previously disclosed data cannot be recalled, and already dispatched effects require bounded reconciliation. Do not silently substitute another account, actor or host when a grant is denied or revoked.

Link personal access records to the exact [Integration Manager](integration-manager.md) binding and [Continuity Bridge](continuity-bridge-mcp.md) Work/exchange reference. [Spine Tools](spine-tools-mcp.md) filters discovery by scope and rechecks authority at invocation. Required human action approval remains the verified interactive Workbench flow, even when the originating host actor has an approval role.

## Copy-ready implementation instruction

Act as the responsible product engineer and systems architect for this component. Read the applicable repository instructions and the three shared documents linked above. Inspect the current implementation and produce a page/operation-to-service map before changing ownership. Implement the requirements below using the existing design system, typed adapters, verified identity and authorized service contracts. Keep source evidence separate from desired and runtime-verified state.

Resolve infrastructure through trusted configuration and approved adapters. Keep credentials and privileged service resolution on the server. Derive tenant, Workspace, principal, account/resource scope and grants from verified authority. Preserve the common Human/Twin context, exact-plan governance, provider readback and reconciliation boundaries. Use explicit unavailable or blocked states when a dependency is missing.

Complete the component's bounded end-to-end proof, relevant acceptance gates and a reviewable preview. Deliver implementation changes, configuration/schema compatibility decisions, the exact service map, meaningful verification evidence and remaining dependencies. Follow the existing release process; implementation scope does not itself establish production rollout, secret rotation, external messaging or new customer consent.

## Ownership and handoffs

| Surface | Ownership |
|---|---|
| [One Auth](one-auth.md) | Entry, verified session and continuation |
| [One Access](one-access.md) | User-facing identity and access management |
| [One Access Console](one-access-console.md) | Separately authorized access operations |
| [Platform](platform.md) | Organization, configuration, installation and activation |
| [Platform Console](platform-console.md) | General operator operations and releases |

## Component delivery boundary

Own A01–A12. E01–E10 and O01–O11 remain mapped integration dependencies owned by One Auth and One Access Console. Extend the shared operation manifest for the implemented controls and preserve its other owners. Cross-surface workflows and shared release gates remain visible for integration planning; this component task does not require rebuilding the other surfaces.

## Product boundaries and ownership

| Surface or responsibility | What it owns | Relationship to One Access |
|---|---|---|
| One Auth | User-facing identity entry and safe continuation | Uses the configured identity provider and shared session/authority contracts |
| One Access | Personal access visibility, scoped management, consent and host/client grants | Shows who the actor is, where they belong, what they may access, why, and for how long |
| One Access Console | Operator identity/access lifecycle, registry inspection, policy/grant diagnostics and publication controls | Uses separately authorized operator APIs; tenant admin is not operator authority |
| Platform Board | Tenant organization administration, connected environment, configuration, activation, billing, governance and operations | Reuses access components; owns full organization/member administration and connector setup journeys through their existing services |
| Platform Console | Overall estate operations, tenant lifecycle, services, releases and commercial operations | Deep-links to specialized access operations while retaining operator and selected-tenant context |
| Human/Twin Workbench | Shared Business Context and Work, domain projections and governed actions | Consumes the same validated access context; Twin receives no broader access than its permitted delegation |
| Managed host/provider | Custody of its provider credentials and supported connection authorization | One Access records scoped references and consent/grant evidence |
| Govern / Hermes | Action authorization and approved execution | A login, membership, host grant or tool publication does not replace action policy and approval |
| Spine / canonical writer | Canonical business entities, Work, provenance and published memory | One Access controls permitted access; it does not become a business-truth writer |

The full connector marketplace, sync controls, activation pipelines, billing and tenant-wide administration remain with Platform. One Access can display related access status and reuse their setup modules or deep links. Avoid independent copies of those workflows and stores.

One Access Console's publication controls concern the allowed exposure of capabilities to an audience or host. Publication does not itself grant a user access, establish runtime readiness, or authorize execution.

## Current repository baseline and provider decision

Source baseline: **SpineInnovTech/spineworkspace-live**, commit **94e93a1e124790dd3226dec4278fc0b074cb1b54**, inspected for this prompt on 5 November 2026. This is source/configuration evidence, not live deployment certification.

A material correction to older Descope-first documents is required:

- The inspected apps/web session exchange validates **Neon Auth** credentials.
- services/gateway/src/identity-principal.ts resolves product sessions through Neon Auth and fails closed when its configuration is absent; Descope is not its fallback.
- The current runtime ownership document identifies Neon Auth as the retained identity provider for this release.
- apps/auth is explicitly documented as a legacy Descope UI scaffold.
- apps/one-access still contains mock authentication behavior and older Descope-oriented documentation.
- Descope-named types/exports remain in several places as compatibility names; their names do not establish the active identity provider.

**Build against the current verified identity/session contract and preserve the selected release provider. Do not migrate back to Descope, add a second provider, or move an auth domain merely because an older architecture document or package name suggests it.** One Auth and One Access are product boundaries; their user-facing names do not depend on a vendor.

If the user explicitly chooses a provider migration later, treat it as a separate, reviewable migration covering subjects, linked identities, memberships, sessions, client grants, callbacks, rollback and cutover evidence. Do not silently dual-accept issuers or create duplicate user identities.

Read the current checkout and runtime ownership evidence again before implementation. If it has advanced, update the baseline and integration map rather than preserving stale file assumptions.

### Concrete application and runtime ownership

| Repository location | Observed role at baseline | Build requirement |
|---|---|---|
| apps/web | Current product sign-in/onboarding and verified session exchange | Reuse its actual auth transport and safe post-auth destination behavior; preserve working consumers |
| apps/auth | Legacy One Auth UI scaffold and historical identity screens | Reuse appropriate UI after auditing; do not deploy it as a second identity authority |
| apps/one-access | Identity/access app scaffold with APIs that include mocks and redirects | Implement the One Access experience and replace unsafe/fabricated API behavior through shared owners |
| apps/one-access-console | Operator access/host/capability scaffold with fixture-backed pages | Replace fixtures with operator-authorized contracts and real command/readback behavior |
| apps/platform | Tenant management and reusable connection/access setup | Share membership/connection ownership and use contextual handoffs |
| apps/platform-console | General internal operator console | Reuse operator identity and scoped support context; avoid another operator account system |
| services/gateway | Verified API entry, membership resolution, auth routing, named authority/audience entrypoints | Preserve the server-enforced authority boundary and actual environment bindings |
| services/one-access | Separate authority/audience resolver implementation in source | Reconcile with Gateway-hosted authority; do not independently extend two equal authorities |
| packages/auth, packages/rbac, packages/tenancy, packages/types | Shared contracts and access utilities with some legacy naming | Reuse tested semantics; align comments/contracts with the selected issuer and actual membership owner |
| packages/one-access-ui and existing auth MFE packages | Shared UI primitives and entry/connection components | Reuse useful components; audit provider assumptions and fixture dependencies first |

Application directories do not prove host ownership. Use the established host/route registry and deployment configuration. The inspected runtime map assigns the auth custom domain to Gateway and product login to Web; verify any planned frontend relocation before changing routing.

## Inspect before implementing

Read repository instructions, current-runtime ownership, release policy, package manager/lockfile, installed auth SDK versions, route registry, shared design system, auth/session handlers, Gateway principal and membership code, authority/audience entrypoints, MCP OAuth/resource handlers, and affected tests.

Produce an internal inventory with:

- Current URL, hosting application, frontend adapter and actual backend operation.
- User/tenant/operator audience and permission evaluator.
- Identity issuer, expected audience, session transport and scope binding.
- Membership and grant authority, persistence and revocation behavior.
- Shared versus compatibility implementation.
- Existing fixture/mock behavior and safe replacement.
- Source-wired, environment-declared and runtime-verified evidence separately.

Audit the whole path from UI action to persisted outcome and subsequent read. Do not assume an API redirect returns JSON, an exported client method has a server handler, or a successful build proves authentication.

Use the current React/TypeScript stack and existing UI/data-fetching/validation conventions. A UI builder must connect through typed adapters to these services. Do not introduce Supabase, browser-side database access, a new password database, a new OAuth connector estate, or custom cryptography. No Python in the product.

## Authority model and invariants

### Distinct concepts

| Concept | What it establishes | What still needs independent evaluation |
|---|---|---|
| Authentication | Verified actor identity and authentication assurance | Membership and permissions |
| Tenant/workspace membership | An active relationship to an organization/workspace | Resource/action permissions and scope |
| Work profile | Role, department, industry and preferred work context | Security role assignment |
| Role/permission binding | Permitted operations within an explicit scope | Host/client audience, policy and current resource constraints |
| Host/client grant | A specific client may act within delegated scope | Provider consent, current capability readiness and action approval |
| Provider consent | A managed provider/host connection has authorized scopes | Spine Workspace membership and governance |
| Commercial entitlement | A feature is included or within quota | Security permission |
| Capability discovery/publication | A tool or capability is described/exposed to an eligible audience | A usable runtime binding and authority for an invocation |
| Action approval | An authorized decision for an exact governed proposal | Current execution preconditions, readback and reconciliation |

Enforce authorization server-side and at the resource/action boundary. UI visibility is presentation. Actor, selected tenant, workspace, Account ID, role, host name, request header or query parameter from the client is requested context, never proof of authority.

A valid identity without active membership receives no tenant privileges. Explicit organization creation or invitation acceptance may establish membership through their authorized, idempotent lifecycle; merely calling a read endpoint must not auto-join an existing tenant.

Do not infer organization ownership or operator status from an email suffix, display name, requested work role, hostname, or tenant selector. Professional roles such as Founder, Sales or Customer Success personalize work only within already granted security authority.

### Stable identifiers and scope

Preserve stable principal identity and explicit issuer/subject mapping. Email is a mutable contact attribute; account linking requires verified ownership and collision handling.

Represent tenant, organization, workspace, membership, principal, client, host binding, connector/provider, provider account, connection, grant, session, role binding and business resource as distinct identifiers. Record any existing alias explicitly.

A business Account ID is a resource scope, not a tenant ID. Resource filters, authorized domains, department/team scope and field policies must be typed and enforced. Department identifiers must not be mistaken for literal field identifiers without a documented resolver.

Resolve the complete active membership set. Zero memberships means a create/join/request-access journey. One eligible membership may be selected according to the existing policy. Multiple memberships require a valid explicit or previously verified selection; never choose the first database row silently.

### Human, machine and delegated actors

Distinguish human principals, service principals, registered clients and delegated agents. A host credential is not a human session. Machine actors require their own scoped grant, audience and lifecycle.

Delegated execution retains both the original human and the acting agent/client. A host connection or broad model capability cannot widen the user's effective authority. Exactly one role-aware product capability is called Twin; do not introduce separate role-specific identity products.

Operator authority is separately granted and checked. An operator's tenant inspection retains the operator identity, selected tenant, reason, permitted resource/actions and expiry where applicable. Customer content access requires the applicable support authorization.

## Information architecture and visual system

Use the Spine InnovTech / Spine Workspace brand, official logo, Ice Blue/Blue/White base, accessible contrast and existing typography/components. Avoid biological imagery and decorative security metrics.

One Auth is a focused entry flow with clear progress, recovery and a safe return destination. One Access is a compact management shell. Console uses denser tables, filters, change previews and evidence drawers.

Shared shell elements:

- Product/surface label and clear user versus operator context.
- Verified organization/workspace selector when relevant.
- Search scoped to authorized resources.
- Notifications for access decisions, consent changes and security events.
- Avatar/profile menu, session state, support link and safe sign-out.
- Breadcrumbs and stable detail links preserving authorized context.
- Clear freshness, source, status, expiry and last-verified labels.

Public entry pages must not wait for protected navigation. One Access must not remain in “Loading navigation” while the user lacks a session or membership.

Navigation groups:

| One Access | One Access Console |
|---|---|
| Overview; Profile & Linked Identities | Overview; Principals & Memberships |
| Organizations & Workspaces; My Roles & Permissions | Identity Providers & Federation; Hosts & Clients |
| Sessions & Devices; AI Hosts | Grants & Access Reviews; Permission Matrices |
| Applications & Clients; Connected Tool Access | Discovery & Connection Authorization; Capability Publication |
| Capability Access; Requests & Consent | Sessions & Revocation; Audit & Diagnostics |
| Security; Activity | Environment & Change Control |

Routes specified below are target UI routes relative to the owning surface, not assertions about current DNS or API paths. Preserve existing routes through explicit redirects or shared components where appropriate. Avoid duplicate pages whose commands write to different owners.

## One Access self-service pages

The signed-in One Access shell serves the person in a selected authorized context. Show personal identity and session data separately from organization-managed policy. Each detail view needs a safe direct link, source/freshness, permissions, useful empty/error states and an authoritative read after a mutation.

| ID / page | Required content and interactions | Command owner and resulting state |
|---|---|---|
| A01 Overview — /overview | Identity summary; active organization/workspace; current work profile; sessions; host/app grants; pending consent/access requests; security actions requiring attention. Every metric links to a real filtered list. | Read through access/bootstrap projections. Route actions to their actual lifecycle owners. No fabricated “security score” or green readiness summary. |
| A02 Profile & Linked Identities — /profile, /profile/identities | Display name and supported profile settings; linked issuer identities; verified contact status; add/remove identity where supported. Explain impact before removing a sign-in method. | Identity provider owns identity/contact verification. Existing profile owner owns work preferences. Require supported reauthentication and preserve recovery/last-method constraints. |
| A03 Organizations & Workspaces — /organizations, /workspaces | Authorized membership list, role/scope, lifecycle state, selected context, invitation status. Switch context; accept valid invitations; leave only through the supported lifecycle. Link organization administration to Platform. | tenants/admin/membership owner. Server validates every selection and membership change; enforce last-owner and organization policy constraints. |
| A04 My Roles & Permissions — /permissions | Effective security roles, work profile, domain/resource scope, inherited versus direct grants, expiry, policy version and safe explanations. Support “Why can/can't I do this?” and access requests. | Read from the authoritative evaluator. Role changes go to the established admin/request process. Choosing a work profile cannot elevate authority. |
| A05 Sessions & Devices — /sessions, /sessions/:id | Current session, other recognized sessions/devices, client, created/last-used/expiry timestamps, assurance where available. Sign out current session; revoke selected or other sessions when supported. | Identity/session owner plus app-session invalidation. State exactly which sessions/grants each action affects and show authoritative enforcement/readback. |
| A06 AI Hosts — /hosts, /hosts/:id | Registered host/client, linked identity, selected tenant/workspace, allowed scopes, grant status, consent source, expiry, last verification and supported capabilities. Connect, reconnect or revoke through existing flows. | Host/client grant owner and managed authorization flow. Revocation invalidates dependent discovery/actions; provider account disconnection is a separately described operation. |
| A07 Applications & Clients — /applications, /applications/:id | First-party and approved third-party client grants; audience/resource, scopes, duration, last use and publisher. Manage personal client access; show service-principal/API credential controls only where permitted. | Existing client/grant owner. Secrets are created/displayed only through supported protected flows; stored values are never echoed by listing APIs. |
| A08 Connected Tool Access — /tool-access, /tool-access/:id | Provider and provider-account identity, host-mediated versus direct managed connection, connection reference, granted/required scopes, consent owner and authorization state. Link full setup/sync management to Platform. | connector/managed host owns provider authorization; One Access manages the related user/client delegation. Display partial revocation honestly if one side has not confirmed it. |
| A09 Capability Access — /capabilities, /capabilities/:id | Authorized capability catalogue; domain/resource scope; required grants; separate discovery, permission, runtime availability, data readiness and approval conditions. Explain the next permitted step. | Existing capability policy/registry and Gateway. A grant change recomputes eligibility; any real invocation uses Govern/Hermes and the normal Workbench contract. |
| A10 Requests & Consent — /requests, /consents, /consents/:id | Requested versus granted scope, purpose, requester/application, approver, expiry, decision history and current state. Request access, approve/deny only where authorized, withdraw or revoke supported grants. | Existing membership/client/consent lifecycle. Access approval is recorded separately from an action proposal approval in Govern. |
| A11 Security — /security | Provider-supported sign-in methods, verification/recovery status, assurance policy, recent sensitive changes and available recovery actions. Explain policy-managed restrictions. | Configured identity provider and access policy owner. Unconfigured MFA/passkey/SSO features remain explicit, not simulated. |
| A12 Activity — /activity | Own sign-in, session, selection, grant, consent, revocation and access-decision events; filters by date/client/context; safe detail and correlation reference. | Authorized audit read model. Redact tokens, hidden resource data and other users' activity. Export only if supported and permitted. |

### Shared detail panel

For a session, client, host, connection grant or permission assignment, use a consistent panel:

- Identity of the actor, client/host and selected tenant/workspace.
- Granted resource/actions and material constraints.
- Who granted it, under which policy/consent, and when.
- Current lifecycle state, expiry, last use and last verification.
- Dependencies and the exact impact of revocation or change.
- Available actions filtered by current server authority.
- History and a support/correlation reference.

Do not imply a session device list is a complete hardware inventory. Display only verified provider/application metadata, with unknown values shown as unknown.

### Revocation and sign-out semantics

Define these separately: sign out this application, end the provider session, revoke another session, sign out all applicable devices, revoke a host/client grant, disconnect a provider account, remove membership, and suspend an actor.

A successful command acknowledgment must not immediately claim global enforcement unless the relevant authorities confirm it. Record the effective time, propagation state, supported maximum stale-authorization window and any residual access class. New requests must recheck the affected authority; high-risk pending actions must revalidate before effect dispatch.

Do not revoke unrelated provider consent when the user only signs out of one application. A compromised-identity recovery workflow may deliberately fan out further, with explicit scope and the proper operator/user authority.

## Typed access contracts

Reuse existing versioned transport contracts. The names below are required logical models, not instructions to create duplicate tables or arbitrary endpoints.

| Contract | Required information |
|---|---|
| VerifiedPrincipal | Stable principal, verified issuer/subject mapping, human/service/delegated type, assurance and session reference |
| AccessContext | Active membership, tenant/organization/workspace, security roles, permissions, authorized domains/resources, typed field policies, client/host binding and policy/version references |
| WorkProfile | Role/responsibility preferences, department, industry and relevant business-model context, with source and revision; separate from security roles |
| Membership | Principal, organization/workspace scope, role bindings, lifecycle, source/invitation and version |
| ClientRegistration | Client identity/type, issuer/resource relationship, registered callbacks, allowed scopes, environments, owner and status |
| HostBinding | Host type and instance, associated client, actor/tenant/workspace binding, supported capabilities, grant references and verification evidence |
| AccessGrant | Grantor/grantee, client/host, resource/actions/scopes, tenant/workspace, constraints, policy/consent references, lifecycle, expiry and revocation |
| ConsentRequest/Decision | Verified requester, requested versus approved scope, purpose, target context, decision actor, transaction, expiry and audit |
| SessionSummary | Opaque session reference, actor/client, created/last-used/expiry, assurance, current-session flag and lifecycle; no credential |
| CapabilityAccess | Capability/version, authorized scope, required grants, publication, runtime/data readiness, action approval requirement and safe reasons |
| AccessChange | Expected version, exact proposed diff, scope/impact, policy/review result, command ID, idempotency and authoritative outcome |
| RevocationResult | Target authority and resource, accepted/effective time, enforcement/propagation state, remaining dependencies and evidence |
| AccessAudit | Actor/delegation, tenant/workspace, client/resource, operation, decision/reason code, policy version, time, correlation and redacted evidence |
| ContinuationIntent | Opaque transaction reference, registered destination, initiating client, requested context, expiry and replay protection |

AccessContext is a server-derived contract. A browser may hold a redacted display view but cannot issue authoritative claims by editing it. Downstream services verify the actual session/assertion and enforce their resource policies.

Favor fine-grained action/resource scope and versioned policy over a universal superuser boolean. Avoid bloating bearer tokens with all entity IDs or stale long-lived permission lists. Resolve bounded resource access through the existing authority mechanisms.

## State and interaction behavior

Model identity, membership, context selection, session, host grant, provider consent, capability publication, runtime readiness and action approval as independent dimensions.

Every data-backed page supports loading, ready, empty, partial, stale, not configured, authentication required, forbidden, expired, unavailable, retrying, version conflict and pending propagation where relevant.

Key requirements:

- Validate before submission; retain non-secret input after recoverable errors.
- Reauthentication returns to the pending operation only after fresh authorization and version checks.
- Membership/context switching clears protected cached data and active subscriptions.
- A request scoped to a former tenant cannot complete into the new tenant's view.
- Stale edits produce a version conflict with a safe reload/compare path.
- Destructive or access-expanding controls show exact scope and impact using the product's normal confirmation/review pattern.
- Mutation controls show pending state, block accidental duplicates and read back the authoritative result.
- Toasts summarize actual outcomes; they do not replace persistent lifecycle state.
- Errors include safe recovery and correlation. Operator diagnostics may expose additional authorized detail; customer errors must not reveal other tenants.
- Keyboard access, focus restoration, accessible labels, validation summaries and responsive layouts work throughout entry and management flows.

## Mandatory service ownership and wiring map

Map each E, A and O page above to concrete read and command operations. For every action, record:

**Surface and actor → app adapter/BFF → authenticated Gateway or provider operation → owning runtime/package → authoritative state → audit/event/readback → refreshed access context and affected surface.**

Separate code presence, declared environment wiring and runtime verification. Missing operations remain explicit work items assigned to their existing owner.

### Service and package responsibility matrix

Responsibilities below are required integration assignments. Where the exact operation is unverified, resolve it before enabling the control. Do not deploy every listed package as an independent service.

| Existing owner | One Access responsibility | Main consumers / boundary |
|---|---|---|
| Selected Neon Auth integration | Current product identity, supported sign-in/recovery methods, provider sessions and verified subject | E01–E03, A02/A05/A11, O03/O09; use the configured provider through the existing SDK/server adapter |
| apps/web auth/session handlers | Current product session exchange, safe browser session and post-auth continuation | E02/E04/E09, A05; reuse when relocating/rebuilding entry UI |
| services/gateway | Credential verification, trusted actor/context, API dispatch and protected internal assertions | Every protected operation; reject caller-forged identity/scope |
| Gateway identity-principal.ts and shared verifier | Verify current product issuer and map its stable principal | All protected surfaces; provider failure cannot trigger another issuer or mock fallback |
| Gateway request-authority, membership/profile and domain-grant modules | Active membership, selected tenant/workspace, domain/resource authority | E04–E06, A03/A04/A09, O02/O06; current source uses D1 tenant_users in membership paths |
| Gateway named AuthorityResolver / AudienceResolver | Configured projection-authority/audience entrypoints in the inspected root/prod binding map | Workbench and approved projection calls; verify selected environment and implementation |
| services/one-access | Separate source implementation of authority/audience resolution | Compatibility/consolidation candidate; not assumed to be the configured production authority |
| services/tenants | Organization/workspace lifecycle and authorized tenant metadata | E05, A03, O02; initial owner creation and joining are distinct operations |
| services/admin | Existing member/role/admin/support operations where supported | A03/A04/A10, O02/O05/O10; distinguish tenant admin and platform operator authority |
| packages/auth / packages/types | Shared identity/session/claim contracts and verifier utilities | All adapters; reconcile legacy provider names with actual issuer semantics |
| packages/rbac / packages/tenancy | Existing role, permission and tenancy evaluation utilities | A04/A09, O02/O06 and server enforcement; shared utilities do not prove every endpoint exists |
| packages/workbench-config and existing config modules | Work profile, authorized domain/navigation inputs and configuration versions | E06/E09, A01/A04/A09, O06/O11 |
| packages/one-access-ui and auth MFE components | Shared shells, forms, badges, guards and connection/access components | UI reuse only; components cannot confer authority |
| services/mcp-connector | Existing inbound Spine Network resource/authentication boundary and semantic client interface | E07/E08, A06/A07, O04/O05; map its OAuth/client/grant implementations individually |
| services/mcp-pool | Server/tool inventory and approved routing/publication dependencies | A06/A09, O04/O07/O08; discovery is permission-filtered and separate from execution |
| services/provider-management-mcp | Approved provider inventory/configuration management dependency where wired | O07/O08; no unrestricted provider management from the browser |
| services/integration-management-mcp | Existing integration administration contracts where wired | A08/O07 through authorized service adapters |
| services/connector / services/connector-sync | Managed connection/account references, provider consent state and health/sync evidence | A08, O07; full connector lifecycle UI remains with Platform |
| services/marketplace-installation | Installation references that affect capability availability | A08/A09, O07/O08; installation is distinct from user/client access grant |
| packages/capability and Gateway workbench-capability handlers | Effective capability manifests and governed dispatch seam | A09, O06/O08, Human/Twin Workbench |
| services/govern | Applicable policy and exact approval authority for protected actions/changes | A09/A10 and protected operator changes; not the source of login identity |
| services/hermes | Execution of an approved immutable plan through authorized adapters | Downstream effectful work; access changes do not directly invoke provider actions |
| packages/projection-engine via current Gateway projection path | Canonical SharedWorkbench composition using valid access context | E09, context switching, Human/Twin modes and access-driven invalidation |
| services/context-fetch / services/spine | Bounded authorized context and business reads | Downstream access consumers; no raw business database queries from One Access |
| services/continuity / services/session-logs | Existing continuation and session-history responsibilities where implemented | E09, A12, cross-host resume; do not confuse conversational history with an authentication session |
| services/billing | Entitlement input and commercial constraints | A09 and diagnostics; permission remains an independent check |
| services/telemetry / services/signals and existing audit owners | Access health, failure signals and authorized audit/diagnostics | A12, O01/O09/O10; do not invent an observability endpoint from a directory name |

### Observed transport and current gaps

| Surface/operation | Source-backed transport at baseline | Required integration action |
|---|---|---|
| Current product session establishment | POST apps/web /api/auth/session validates a Neon Auth credential and establishes its protected application session | Reuse the exact request/response contract, origin checks, membership resolution and server destination |
| Current product session deletion | DELETE in the same /api/auth/session handler | Map its exact scope versus provider logout and host/client grant revocation |
| Current user access/profile read | Gateway GET /api/v1/auth/me, plus the Web /api/auth/me facade | Validate actual response fields and membership freshness; a local UI header is not identity |
| Existing profile update | Gateway PATCH /api/v1/auth/update | Map supported work-profile fields and server authority; do not infer arbitrary security-role mutation |
| Tenant operations | Gateway /api/v1/tenants/* via TENANTS | Resolve methods, internal rewrite, contracts, and tenant/operator permission per operation |
| Administrative operations | Gateway /admin/* via ADMIN | Do not silently assume /api/v1/admin/* is the same route |
| One Access scaffold auth | apps/one-access /api/v1/auth currently fabricates auth responses and trusts client-supplied identity headers for its GET representation | Replace with verified shared transport or fail closed; cannot be an integrated authentication path |
| One Access discovery alias | /api/v1/discovery changes the path to /workspace/discovery on the same origin | Prove a real owner/proxy for the destination; the comment claiming Gateway ownership does not create a Gateway call |
| One Access matrix aliases | /api/v1/capabilities/matrix and /api/v1/connected-tools redirect to same-origin UI-style matrix paths | Supply actual typed JSON contracts or explicit UI navigation; never parse redirected HTML as access data |
| Connector authorization alias | Existing dynamic connector authorization route redirects to a path with a literal :connectorId segment | Resolve a real resource identifier, route owner and authorized response contract; do not preserve a nonfunctional placeholder |
| One Access Console grants/hosts/marketplace | Inspected pages import local fixtures and simulate some state changes | Replace reads and mutations with operator-authorized service contracts and authoritative readback |
| MCP client/consent/token boundary | Existing services/mcp-connector OAuth/client/resource modules and Gateway MCP routing | Resolve exact issuer, resource, client registry, supported grant types and endpoints; no new generic OAuth server |
| Projection authority | Gateway named entrypoints and current canonical composition path | Verify co-hosted binding/inline behavior per environment; directory presence is not serving ownership |

Gateway source also contains legacy signup/password/login handlers. Their presence does not make them the selected product identity path. Audit reachability and compatibility consumers, and keep new entry UI on the selected provider-backed contract. Do not extend a legacy credential store to make the new app appear functional.

The current One Access scaffold's host type is also narrower than the desired AI-host registry. Model first-party application clients and external AI-host instances explicitly; do not substitute application names for actual host connection evidence.

### State ownership and writer rules

| State | Authority and persistence requirement |
|---|---|
| Provider identities, verification methods and provider sessions | Selected provider's supported management/session interfaces. Do not write its authentication tables directly from these apps. |
| Spine principal/issuer mapping | Existing identity mapping owner; unique stable mapping with explicit linking/migration behavior |
| Tenant/workspace membership and role bindings | Existing tenants/admin/access owner. Current membership reads include tenant_users; resolve exact schema, environment DB binding and writer before changes. |
| Work profile | Existing profile/onboarding/configuration owner; stored separately from security role authority |
| OAuth clients, host bindings, consent and grants | Existing resource/client/grant owner; versioned scoped records, expiry, revocation and audience; provider credentials stay with their custodian |
| Invitations and access requests | Existing tenant/access lifecycle; single-use/expiry and transactional or recoverable membership application |
| Access policy and effective context | Authoritative evaluator/configuration owner; derived caches carry policy and membership versions plus a bounded freshness model |
| Sessions in the application | Existing verified session exchange/store; credential transport, expiry and provider lifecycle remain explicit |
| Audit | Append-only authorized audit owner; corrections append events; no tokens or secrets in payloads |
| Business records and organizational memory | Spine and canonical promotion owners; access administration does not create or rewrite business truth |

For multi-owner operations, identify the transaction boundary and durable workflow/outbox/recovery mechanism already used by the repository. Prevent a success badge when the identity provider accepted a change but membership or downstream enforcement failed.

Events must carry scoped actor/resource/version, correlation/causation and authoritative provenance. Resolve actual existing event names and consumers; descriptive labels such as membership changed, grant revoked or policy activated are requirements, not claims that those topics already exist.

### Machine-readable operation manifest

Create or extend docs/one-access/service-map.yaml using the repository's established format. It must cover E01–E10, A01–A12 and O01–O11, with a record for every visible actionable control.

Each record includes:

- Operation ID, page/component, actor/audience and allowed context.
- App adapter, exact HTTP/RPC/OAuth operation, method, rewrite, handler and owning package/service.
- Selected identity issuer/resource audience and server verification mechanism.
- Membership, resource/field policy, client/host grant, entitlement and applicable approval checks.
- Primary writer and actual environment store/service bindings.
- Request/response/error schema and version.
- Expected version, idempotency, expiry, retry/deadline and cancellation rules.
- Revocation/readback/completion conditions and unknown/partial outcome.
- Event/audit contract, downstream cache/subscription invalidation and UI refresh.
- Compatibility/deprecation path and current owner.
- Source, environment and runtime evidence, with revision/date and denied-access tests.
- Exact missing dependency, impact and status for unresolved fields.

Use statuses such as inventory-only, code-wired, environment-declared, runtime-verified, missing and blocked as separate evidence dimensions where appropriate. Do not collapse a working fixture, declared route and verified operation into one “integrated” label.

## Session, protocol and security requirements

Use supported provider and protocol libraries already appropriate to the repository. Verify installed versions and configuration against official documentation when implementing. Existing names or SDK examples are not proof that an optional feature is configured in this environment.

For OAuth/OIDC paths, use the existing standards-compliant flow, exact registered redirects, PKCE for public authorization-code clients, transaction binding, intended issuer/resource audience and scoped grants. Public-client refresh tokens require rotation or sender-constraining according to the applicable provider/protocol design. Never widen accepted issuers or audiences to repair a failing callback. These requirements follow OAuth Security BCP; apply them through the existing provider/resource implementation rather than custom token code.

At the application boundary:

- Validate credentials server-side with the selected issuer's keys and intended claims. Decode-only JWT parsing, unsigned identity headers or a successful browser SDK state are insufficient.
- Establish browser sessions using the existing protected cookie/BFF mechanism with appropriate origin, CSRF, secure-cookie and callback protections.
- Do not put credentials in URLs, client-visible environment variables, logs, analytics, error details, fixture files or screenshots.
- Keep secrets server-side or with the managed host/provider. Credential list/detail contracts return redacted metadata or references.
- Treat first-party application sessions, inbound MCP resource tokens, machine credentials, provider connection credentials and action execution authority as distinct token/grant classes.
- Restrict internal service assertions by issuer/audience, scope, expiry and replay controls used by the existing platform.
- Maintain resource-level checks after Gateway verification. Reject object-ID substitution across tenants/workspaces and scope broadening through parameters.
- Avoid unsafe shared caching of identity, membership or permission responses; key protected caches by the full authorized context and relevant versions.
- Respect current membership/grant revocation and policy version at sensitive execution boundaries; define and test the freshness/denial behavior.
- Apply existing abuse controls to sign-in, invitation, account recovery, client registration, token and diagnostic endpoints.
- Sensitive account linking, access expansion, operator grant changes and recovery use the applicable supported assurance/review policy.
- Prevent an operator from silently impersonating a user; explicit delegated support must preserve both identities in authorization and audit.
- No secret/key rotation is part of this UI build merely to make an integration test pass. Diagnose actual binding/issuer/contract failures first.

Inbound OAuth authorization for Spine Network is legitimate platform resource access. Managed-provider OAuth custody is a different responsibility. Preserve the existing inbound client/resource flow while avoiding a new independent third-party connector OAuth estate.

## Handoffs and propagation into Platform and Workbench

### Access to entry readiness

After authentication, the server determines active membership, selected workspace, work profile and relevant host/client grant. It resolves the next valid step: select context, accept invitation, complete profile, review consent, perform Platform activation, or open an authorized Workbench.

Use opaque validated continuation references and registered destinations. Preserve business resource/Work intent only if access remains valid. An expired or unauthorized destination produces a safe fallback with an explanation.

### Workbench and Twin consistency

Human and Twin use the same effective role/resource/field policy and canonical projection context. UI modes can differ; their accessible business state and action authority cannot.

A membership, role, policy or grant change must refresh the affected access context, authorized navigation, capability discovery, projection/subscription cache and pending action eligibility. The existing Projection Engine composes the resulting SharedWorkbench. One Access does not compose its own version of business truth.

Twin/context-fetch accesses only permitted context. External AI-host capability discovery never overrides the user's tenant/workspace/resource grants.

### Managed tools and capability readiness

A provider connection may be authorized while a specific user/client lacks permission. A user may hold permission while the host/runtime is unavailable. Both can be valid while the capability requires action approval or lacks fresh data.

Display those conditions separately and route the user to the owning fix: sign in, select context, request access, renew consent, reconnect through Platform, wait for activation/sync, or submit the governed proposal.

### Governed execution

A user/client grant establishes bounded eligibility. Effectful work still follows the applicable immutable plan → approval/policy → authorized Hermes execution → provider readback → reconciliation → canonical promotion → projection/continuity refresh.

If access changes between proposal, approval and execution, the execution boundary re-evaluates it and denies or replans as required. A previously approved plan cannot retain access that has been revoked.

## Required connected workflows

Implement these through real shared contracts. Use authorized test identities/tenants and safe operations. Do not send invitations, change real user access, revoke the user's session, or mutate external records merely to demonstrate a screen without the applicable authorization.

### W01 — New user, valid organization and Workbench

Create/sign in through the configured provider; verify the actual application session; resolve no-membership state; explicitly create or join the permitted organization; record the approved work profile; open only authorized Workbench context. Prove identity, membership, selected scope and final projection agree.

### W02 — Returning user with multiple memberships

Sign in; enumerate the actual eligible membership set; select an authorized organization/workspace; load its access context. Switch to another authorized context and prove old data/subscriptions are cleared. A forged selection must fail without a first-tenant fallback.

### W03 — Host-first consent and continuation

Begin from a registered AI-host client; preserve the valid transaction through authentication and selection; show exact consent; create the bounded grant; return to the registered callback; discover only permitted capabilities and resume scoped continuity.

### W04 — Web-first host connection

From One Access, connect an approved host through the existing protocol. Show host/client identity, scope, tenant/workspace and expiry. Verify the grant and permitted discovery; link provider setup to its managed owner rather than copying credentials.

### W05 — Membership or permission change

Through an authorized admin/operator action, preview the exact change and version; apply it to the established writer; record audit; refresh the user's access context and projections. Prove an action outside the new grant is denied at the server boundary.

### W06 — Grant/session revocation

Revoke a dedicated test host/client grant or session. Capture acknowledgment, effective enforcement and propagation status. Verify a subsequent protected request is denied and the UI reflects the authoritative state. Distinguish unaffected grants/provider sessions.

### W07 — Recovery, expiry and return

Expire a test session or exercise a supported verification/recovery path. Preserve safe non-secret intent; reauthenticate; re-evaluate membership and pending action authority; continue only to a registered, permitted destination.

### W08 — Operator publication and tenant isolation

An authorized operator reviews a capability publication change for a specific environment/audience. Validate scope/contract/runtime dependencies, publish through the existing owner, and verify filtered discovery. A tenant administrator must be denied the operator operation.

### W09 — Access request and decision

A permitted user requests a narrowly scoped role/resource/client grant. The authorized approver reviews and decides through the relevant access workflow. Record the exact granted scope, expiry and version; update eligibility. Keep action proposals and their approvals separate.

### W10 — Twin parity and revocation during work

Human and Twin receive the same authorized resource scope. Prepare a governed proposal, change/revoke the relevant access before execution, and verify the runtime rechecks authority and denies or replans without an unauthorized effect.

Start with one complete identity → membership → context → scoped Workbench journey, then add host grant and revocation proof. Account Success may be the first demonstration context; the architecture and acceptance criteria remain domain agnostic.

## Fixtures, unavailable states and compatibility cleanup

Production and integration paths must not accept mock identity, header-supplied actors, default development tenants, arbitrary nonempty credentials, fabricated grants or UI-only permission changes.

Isolated visual fixtures may exercise empty, expired, denied and unavailable UI states. They must be explicitly labeled preview/demo, excluded from real authentication/authorization paths, and unable to execute real commands. A fixture success cannot satisfy an integration gate.

Resolve these baseline issues in the implementation plan:

1. Replace the One Access scaffold's mock sign-in/sign-up and header-derived session representation with verified shared contracts.
2. Replace same-origin discovery/matrix/authorization redirects where a typed API response is required; preserve intentional UI navigation explicitly.
3. Replace fixture-backed Console grants, hosts and marketplace/publication views with scoped real data or honest unavailable states.
4. Preserve the selected Neon-backed product identity path and resolve stale Descope-only comments/types without breaking compatibility consumers.
5. Reconcile Gateway-hosted authority/audience entrypoints with the separate one-access resolver source; one recorded authority per operation.
6. Audit legacy Gateway password/login/signup handlers and do not select them as a shortcut around the active provider.
7. Verify actual membership/RBAC/resource-field semantics, not just role labels or allowed-looking UI.
8. Verify environment bindings and runtime hosts independently of directory/README names.
9. Resolve grant/session persistence, revocation propagation, scope and ownership before claiming immediate global revocation.
10. Preserve managed connection ownership; no new local provider credential or connection store to fill UI gaps.

Compatibility removal requires a consumer inventory, equivalent verified replacement, transition/redirect behavior and rollback. Do not delete working routes or apps merely to reduce directory count.

## Implementation order

Proceed without routine confirmations for reversible implementation choices:

1. Audit the current checkout, identity provider, session flow, hosts, memberships, clients/grants and affected fixtures.
2. Build the operation-level service manifest and identify the selected server authorities.
3. Establish shared typed access/session/error contracts and safe entry/self-service/operator shells.
4. Implement the configured sign-in/session exchange, membership selection and safe Workbench continuation.
5. Prove the first scoped end-to-end journey and denied cross-tenant selection.
6. Implement personal profile, memberships, roles, sessions and security with their actual owners.
7. Implement hosts, clients, consent, connected-tool access and capability visibility.
8. Implement Console grants, matrices, discovery, publication, revocation and audit with separate operator authorization.
9. Implement propagation to navigation, projections, Twin, MCP discovery and pending execution.
10. Verify the consequential boundaries and remaining connected workflows; document unresolved dependencies precisely.
11. Deliver the preview, manifest, evidence and compatibility/migration report.

Do not rewrite the entire auth estate, adopt a new SDK generation, rotate secrets, or optimize every worker before the first proof. Use the existing supported stack and resolve a demonstrated integration risk at a time.

If a missing credential, external provider setup, production authority or migration decision blocks one step, finish all other authorized work. Name the exact blocker and its impact. Do not hide it with another issuer, demo identity or permissive fallback.

## Verification and acceptance gates

Use existing meaningful tests and add coverage for consequential changes. Test a real server boundary where the claim depends on server behavior; a React state update cannot prove revocation, and mocked JWT validation cannot prove the selected issuer integration.

| Gate | Required proof |
|---|---|
| V01 Identity | Valid selected-provider credential succeeds; missing/expired/invalid/wrong-issuer or wrong-audience credentials fail as appropriate. No mock or header-only authentication path. |
| V02 Membership | A valid identity without membership receives no tenant data; invitation/create lifecycle is explicit; suspended/removed membership is denied. |
| V03 Context selection | Multi-membership selection is deterministic and verified; forged tenant/workspace/Account ID cannot expand access; no first-row fallback. |
| V04 Roles and resource scope | Work-profile selection cannot grant security privilege; cross-tenant objects and unauthorized domain/resource/field reads are denied. |
| V05 Operator boundary | Customer admin cannot use operator routes/APIs; scoped support retains operator/target identity and permitted resources. |
| V06 Protocol and continuation | Callback/client/audience/transaction validation, safe destinations and replay handling work through the existing flow; denied consent returns a real denied state. |
| V07 Host/client grant | Discovery and invocation enforce the correct registered client, host grant, tenant/workspace and resource scope; host capability does not widen authority. |
| V08 Session/grant revocation | The precise action scope is implemented; subsequent protected access is denied within the defined enforcement behavior; pending propagation is visible. |
| V09 State persistence and propagation | Changes survive reload/runtime lifecycle as required; authoritative version/readback and affected cache/subscription invalidation are demonstrated. |
| V10 Workbench/Twin parity | Both modes use the same permitted context/actions; revoked scope is rechecked before effectful execution. |
| V11 Operation wiring | Every implemented action maps to an actual adapter, handler, owner, selected environment binding, schema, state and return path. |
| V12 UI completion and evidence | Direct links, forms, lists, filters, keyboard/narrow-screen behavior and recovery states work; demo data and unverified/missing dependencies are explicit. |

Reuse relevant existing tests such as Web session/tenant-selection/sign-out coverage and Gateway auth-me/membership/request-authority/domain-grant tests. Inspect their actual assertions; filenames alone are not evidence of coverage or passing results.

Use authorized test data for mutation tests. Include same-tenant success plus cross-tenant/role/client denial, and one real revocation/readback case. Do not broaden testing without a concrete risk or required gate.

Record each gate as passed with revision/environment/evidence, failed, blocked or not tested. Code inspection, a previous conversation's result, a successful build or a green health endpoint cannot substitute for current authenticated proof.

## Definition of done and delivery report

The build is complete for its declared scope when:

- One Auth, One Access and One Access Console have clear audiences and shared server authority.
- The actual selected identity/session integration works; mock authentication cannot establish authority.
- Every implemented page/action has a complete service/operation record.
- Membership, work profile, permissions, client grants, provider consent, readiness and action approval remain distinct.
- Tenant and operator boundaries are enforced on direct requests and resource operations.
- Supported profile, session, consent/grant and access changes persist through their owners and read back correctly.
- Scope changes and revocation reach affected Workbench/Twin/MCP consumers with honest lifecycle status.
- No duplicate identity, membership, connector credential or business-truth backend is introduced.
- The first end-to-end journey is demonstrated with current evidence.
- Compatibility seams, missing services, optional features and runtime gaps are reported explicitly.
- The UI is usable, accessible and consistent with the shared design system.

Return:

1. What was implemented and why.
2. Preview URL or verified local run instructions.
3. Entry/self-service/operator route coverage.
4. The machine-readable service map and readable ownership matrix.
5. Selected identity/session/membership authorities, including any corrected legacy assumptions.
6. Relevant changes and current verification evidence.
7. Missing contracts/bindings/provider capabilities, exact owners and user impact.
8. Remaining compatibility cleanup or separately authorized migration/release work.

Do not label the whole identity/access platform production-ready from UI rendering or source inspection alone.

When using this prompt alongside earlier Platform drafts, reconcile their provider-specific and serving-app assumptions with the current repository baseline and provider decision below before implementation. The shared Platform/Workbench/Govern/Hermes boundaries remain the same.

Begin with the repository and authority audit, then implement the first verified entry-to-Workbench journey.

---

## Sources and evidence scope

### Repository evidence at the pinned baseline

All observations below refer to commit 94e93a1e124790dd3226dec4278fc0b074cb1b54. They establish source/configuration state only.

- [Current runtime and naming ownership](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/docs/operations/current-runtime-ownership.md): selected release identity, serving-app boundaries, compatibility implementations and current declaration limits.
- [Current Web session exchange](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/app/api/auth/session/route.ts): Neon credential verification, application session and membership-sensitive continuation.
- [Gateway product principal resolver](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/identity-principal.ts): selected issuer validation and lack of a Descope fallback.
- [Gateway membership profile](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/tenant-membership-profile.ts): multi-membership selection semantics.
- [Gateway auth handlers](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/auth.ts), [dispatch](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/index.ts), and [environment bindings](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/wrangler.toml): concrete entry, routing and authority seams.
- [Legacy auth application status](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/auth/README.md): apps/auth is not the current product sign-in owner.
- [One Access scaffold auth API](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/one-access/src/app/api/v1/auth/route.ts): mock responses and header-derived representation that must not establish real authority.
- [One Access API routes](https://github.com/SpineInnovTech/spineworkspace-live/tree/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/one-access/src/app/api/v1): redirects and scaffold transport requiring operation-level reconciliation.
- [Console intended scope](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/one-access-console/README.md), [grants page](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/one-access-console/app/grants/page.tsx), and [hosts page](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/one-access-console/app/hosts/page.tsx): operator scope and fixture-backed controls.
- [Separate One Access resolver](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/one-access/src/index.ts), [shared auth contracts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/auth/src/index.ts), and [RBAC engine](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/rbac/src/engine.ts): shared/compatibility ownership to reconcile.

### Product architecture inputs

The supplied architecture pack defines shared global platform services with scoped data and grants, role-aware Human/Twin Workbench, mandatory Base Spine, managed connector custody, canonical projection composition and governed execution.

[Core architecture document pack](https://chatgpt.com/library?file_id=libfile_1ef59eed37648191babcc08a5e32403c&account_id=personal) and [companion Platform build prompt](https://chatgpt.com/library?file_id=libfile_341c5dd804f88191b06ace386f4f2a41&account_id=personal).

Historical provider, application and deployment statements must be reconciled with current source and runtime evidence. Business architecture requirements do not prove that a similarly named service is active.

### Official implementation references

- [Neon authentication flow](https://neon.com/docs/auth/authentication-flow) and [official Next.js integration](https://github.com/neondatabase/neon-js/blob/main/packages/auth/NEXT-JS.md): consult the matching installed version for the selected provider/session integration.
- [OAuth 2.0 Security Best Current Practice, RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html): protocol security baseline for applicable authorization flows.
- [Descope session validation](https://docs.descope.com/sessions/validation): reference only for explicitly retained compatibility integrations or a separately chosen migration; not a fallback for failed Neon product authentication.

No live user sessions, grants, provider configuration, production deployment or external records were changed while preparing this prompt.

## Source documents and consolidation notes

This component is reorganized from the complete source specifications below. The latest instruction requiring infrastructure configuration overrides older provider-specific implementation wording. The early Platform identity assumption is aligned with the later verified One Access baseline. Original source numbering has been removed from headings; stable page, operation and acceptance identifiers are retained.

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
