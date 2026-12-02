# Spine Workspace Connector Marketplace Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-platform` owns the customer Connector Marketplace as a Platform module. Existing standalone connector UI is an extraction/consolidation input, with one canonical replacement route and verified continuation. Provider/connection operations remain in `spineworkspace-services`; operator diagnostics live in the supporting consoles.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build and deliver the Connector Marketplace application through Vercel. Use Cloudflare catalogue, connection, Integration Manager and activation contracts. Credential custody remains with the approved managed provider or host. Reuse eligible bindings and preserve the same account/grant identity when continuing into the Lovable Workbench.

Edition: consolidated component documentation  
Company: Spine InnovTech Private Limited  
Implementation identifier: SpineWorkspace  
Status: build specification derived from the prompts already supplied

## Purpose and implementation scope

Build business-provider discovery, provider details, eligible account reuse, supported managed setup, My Connections, Connected Tray and permission-filtered readiness views. This surface consumes the shared connection runtime; Managed Connectors owns the account-bound execution, synchronization and lifecycle implementation. Catalogue coverage and proven operational readiness must remain separate.

## Mandatory shared instructions

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), and the relevant rows of the [service map](service-map.md) with this document. This document is the complete component specification; shared files define cross-component obligations.

Follow the selected Lovable/Vercel/Cloudflare allocation in [Final stack](final-stack.md). Keep origins, service bindings, identities, stores and credential references in validated configuration and approved adapters. Vendor names in inherited source evidence describe that snapshot; the latest stack decision defines the target application/service allocation. Preserve the verified runtime until the corresponding reviewed cutover is complete; a setting change alone does not migrate identity or data.

Implement this document's owning surface. Neighboring surfaces and their journeys describe integration dependencies and shared acceptance conditions; follow their linked owner documents for their UI. Reuse existing authority, state writers, contracts and design-system components.

Source facts retain their original evidence scope. Reconcile routes, bindings and schemas with the implementation checkout, and distinguish source presence, configured environment and verified runtime. A desired route or directory is not evidence of a deployed service.

## Integration Manager, Spine Tools and Continuity Bridge handoffs

After provider selection, open or reuse the exact account/binding in [Integration Manager](integration-manager.md). The marketplace owns provider discovery and setup entry; Integration Manager owns the coordinated connection lifecycle and operational read model. Managed Connectors performs approved provider reads, sync and execution. All surfaces use the same account identity and grant references.

Show whether a capability is available through a verified existing host binding or an approved managed route. Do not force a duplicate provider connection when a compatible authorized account is already usable. Host discovery is available only through a supported adapter or explicit registration; connection to Spine alone does not reveal every native host tool.

After activation, deep-link to useful Work in Twin Workbench or the approved [Spine Tools](spine-tools-mcp.md) host path. [Continuity Bridge](continuity-bridge-mcp.md) preserves scoped Work and outcome references across the setup/resume journey. Keep connected, executable, ingestible and persistent status distinct, with the actual blocker and owning next step.

## Copy-ready implementation instruction

Act as the responsible product engineer and systems architect for this component. Read the applicable repository instructions and the three shared documents linked above. Inspect the current implementation and produce a page/operation-to-service map before changing ownership. Implement the requirements below using the existing design system, typed adapters, verified identity and authorized service contracts. Keep source evidence separate from desired and runtime-verified state.

Resolve infrastructure through trusted configuration and approved adapters. Keep credentials and privileged service resolution on the server. Derive tenant, Workspace, principal, account/resource scope and grants from verified authority. Preserve the common Human/Twin context, exact-plan governance, provider readback and reconciliation boundaries. Use explicit unavailable or blocked states when a dependency is missing.

Complete the component's bounded end-to-end proof, relevant acceptance gates and a reviewable preview. Deliver implementation changes, configuration/schema compatibility decisions, the exact service map, meaningful verification evidence and remaining dependencies. Follow the existing release process; implementation scope does not itself establish production rollout, secret rotation, external messaging or new customer consent.

## Ownership and handoffs

| Owner | Handoff |
|---|---|
| [Managed Connectors](managed-connectors.md) | Binding, executor, synchronization, health and revocation |
| [One Access](one-access.md) | Effective consumer grants and consent |
| [Activation Hub](activation-hub.md) | Verified readiness and first useful projection |
| [MCP Marketplace](mcp-marketplace.md) | Linked protocol implementations and capabilities |

## Product decision

Connector Marketplace is the shared catalogue and connection-entry experience for business tools. Managed Connectors is the authorized runtime integration layer through which approved host/provider connections serve Spine Workspace.

The user discovers a provider, reuses or establishes an eligible connection, selects the correct account and resources, grants permitted use, and activates the needed capabilities. Every authorized Workbench domain, Human/Twin surface, workflow and host then references the same governed connection system.

Spine Workspace owns identity resolution, tenant/workspace binding, consent and policy records, capability mapping, configuration, activation, source evidence, Work and verified outcomes. The approved managed provider or host retains its provider credential lifecycle. Spine must not create a parallel general-purpose provider OAuth estate, copy refresh tokens into business databases, or assume that an AI-host subscription grants access to that host's unrelated connections.

The application may obtain a permitted short-lived credential inside an approved server execution boundary when a managed provider requires it. Keep it transient, out of the browser, model context, logs, manifests, business stores and shared events. Credential custody and temporary authorized use are different responsibilities.

The governing product rule is: **connect once within the correct trust scope, bind explicitly, and reuse through current authorization.**

Reuse does not mean every user, Workspace, host or background job can use the same account. A grant still determines who may perform which operation against which resources.

This specification continues the Platform, One Access, Twin and MCP Marketplace work. It remains domain-agnostic. Account Success or Technical Account Success can provide the first proof; product, services, engineering, finance and other authorized domains consume the same contracts.

One role-aware Twin and the Human Workbench share Work and business context. Connector activation enriches that shared context; it does not create a new Twin, account store or integration stack for each domain.

## Product boundaries

| Component | Owns | Relationship to connectors |
|---|---|---|
| Connector Marketplace | Catalogue, discovery, provider detail, connection methods and setup entry | Describes available integrations and routes a permitted setup request |
| My Connections / Connected Tray | Current person's or authorized team's accounts, scope, readiness and lifecycle | A view over authoritative connection state |
| Integration Manager | ConnectionBinding lifecycle, reuse, sharing policy, health and operational ownership | One shared connection control function across surfaces |
| Configuration Manager | Versioned desired objects, filters, capabilities, mappings, event/sync policy and routes | Configures allowed use; cannot manufacture grants |
| Activation Hub | Reconciles desired configuration into evidenced active capabilities and data readiness | Uses real jobs and probes, not status flips |
| Capability Manager | Semantic operations, schemas, eligible routes, policy class and verification | Maps provider operations into governed business actions |
| One Auth | Product sign-in and verified session | Separate from provider consent |
| One Access | Membership, effective access, consent, client/resource grants and revocation | Supplies the authority for connection use and delegation |
| Platform Board | Tenant configuration, installation, connections, activation, sync, usage and billing | Owns the complete tenant connector experience |
| Platform Console | Publisher/adapter operations, provider availability, rollout, incidents and estate diagnostics | Separately authorized internal operations |
| One Access Console | Access policy, clients, grants, exposure and diagnostics | Does not create a second binding registry |
| MCP Marketplace / MCP Pool | Protocol catalogue/distribution and private runtime routing, respectively | A provider can have an MCP route; MCP is not a provider account or grant |
| Twin / Human Workbench | Contextual use of shared capabilities and business context | No private connector backend per domain or per Twin |
| Govern / Hermes | Action authority and controlled execution | Connection authorization does not approve every write |
| Pipeline / approved canonical writer | Evidence processing and authorized canonical state | Provider success and model synthesis do not directly become truth |

The same provider can appear in Connector Marketplace as a business system and in MCP Marketplace as a protocol implementation. Link these records through stable references; avoid duplicate accounts, credentials, installation state or permission models.

## Connection methods and the managed-connector policy

Use explicit labels for connection method, credential owner, OAuth-client owner, runtime route, maturity and actual readiness. The word managed alone does not describe all of them.

| Connection mode | Credential/setup ownership | Spine policy |
|---|---|---|
| Existing authorized host connection | Host retains credentials and exposes a permitted capability/delegation route | Offer reuse first after identity, scope, account and persistence checks |
| Provider-managed OAuth integration | Managed provider owns the supported integration and credential exchange | Preferred new-connection route where supported and configured |
| Managed MCP authorization | Approved manager handles access to a supported remote MCP endpoint | Pin endpoint/version and scopes; use the same capability and governance contracts |
| Managed API-key storage | Authorized account owner supplies a key to the approved provider's secure setup | Keep key custody outside Spine business/UI stores; display method and owner honestly |
| Customer-managed OAuth registration behind an approved manager | Customer owns client registration; manager stores/exchanges credentials | An explicit reviewed exception/configuration path; not an automatic fallback to building in-house OAuth |
| Existing legacy broker/adapter | Current authorized implementation may have historical names or persisted references | Preserve only where actually approved and wired; inventory and migrate deliberately |
| Unsupported or experimental route | No proven supported authority/runtime path | Visible discovery/request state; no fabricated ready capability |

Vercel's current documentation distinguishes provider-managed connectors from customer-managed OAuth/API-key configurations. It lists Slack, GitHub, Linear, Microsoft, Snowflake and Salesforce under its managed operating model; generic OAuth and API-key configurations carry customer-side setup responsibilities. Do not apply a Managed OAuth badge to every catalogue entry. [Vercel ownership models][C_V1]

Preserve the user's preference to enable broad suitable coverage by separating catalogue visibility from operation readiness. Import approved metadata broadly; activate only the combinations with verified configuration, authorized accounts, scope, runtime support and needed evidence.

Do not require a fresh provider authorization when the existing route already satisfies the intended actor, resources and operation. Conversely, do not reuse an unrelated person's healthy connection just because the provider name matches.

## Four independent readiness dimensions

Expose these dimensions separately in the read model and UI:

| Dimension | Meaning | Required evidence |
|---|---|---|
| Connected | A specific account/principal has a valid authorized route | Verified binding, grant state and applicable expiry |
| Executable | A particular capability may run through that route | Allowed operation, target scope, current policy and ready executor |
| Ingestible | Data may be retrieved and processed into the permitted Spine context | Source access, ingestion permission, mapping, retention and active ingestion path |
| Persistent | The route remains usable for its declared lifetime/background purpose | Durable delegation or service grant, runtime availability and renewal/expiry semantics |

A host-local tool may be connected and executable only during the active host session. It may not support background jobs or ingestion. A valid provider token proves authorization facts; it does not prove that a record was read, a sync ran, a mapping succeeded or a business outcome was reconciled.

Add independent observations for configuration, provider authorization, resource access, event subscription, sync freshness, mapping health, capability readiness and action verification. Each observation carries source, checked-at time, validity/staleness and reason.

Avoid a single global green status. Display practical summaries such as Authorized — data setup required, Read ready — background sync unavailable, Connected — limited scopes, Paused, Reconnect required, and Disabled — provider revocation pending.

## Customer journeys

### Web-first connection

1. The user signs in through the current verified product identity path.
2. Resolve tenant, Workspace, actor and permitted context on the server.
3. Select the business outcome or provider.
4. Discover reusable authorized accounts and show their actual scope.
5. Reuse a compatible binding or begin a managed authorization flow.
6. The managed provider/host performs the applicable consent or installation.
7. Verify the callback/flow, current identity, account, grant and configuration version.
8. Persist authorized non-secret connection metadata and approved consumers.
9. Select objects/resources, capabilities and required read/sync/event behavior.
10. Run the relevant bounded read, mapping or hydration checks.
11. Show the first useful projection and return to the originating Work.

### Host-first connection

An authorized AI host can report only the estate it is allowed to expose: capabilities, accounts, MCPs and supported delegation mechanisms. Preserve discovery provenance and attestation. The host's capability list is not an authorization grant.

Map each eligible item to a ConnectionBinding and semantic capability. Record whether the route is session-bound, durable, ingestible and suitable for background operation. If no usable route exists, offer the supported managed setup journey.

Host-provided observations can become bounded source evidence through the current authorized ingestion path. They must retain host, provider, provider-account/object ID, observation time, Work, capability, route and evidence classification. They never authorize a direct agent-to-canonical-database write.

### Reuse from another surface

A user opening a new Workbench domain, Canvas, Twin, plugin or host should see the same permitted binding. Recheck actor/resource grants and source permissions in the destination context. Offer an explicit access request when needed; do not duplicate OAuth or silently adopt a broader app principal.

### Team and service connections

Personal authorization remains personal unless the provider and tenant policy allow an explicit shared delegation. Team/service connections need an accountable owner, service-principal purpose, supported provider grant, allowed consumers, expiry/review policy and offboarding plan.

Changing the accountable owner of a business connection does not automatically transfer another person's provider authorization. Reconnect or install a suitable service/team grant when required.

## UI and navigation specification

Use shared Platform components and the existing design system. The dedicated connector app can host reusable screens after its actual deployment and authority path are proven; it must not introduce another shell or account system.

| Screen | Required information and interactions |
|---|---|
| Discover / Connector Marketplace | Search, categories, provider, available methods, credential/client ownership, maturity, setup prerequisites, supported capabilities and request/connect entry |
| Provider detail | Accounts and object types supported; read/search/sync/events/write matrix; scope requirements; mappings; runtime route; evidence/readback support; documentation and version |
| My Connections | Personal/team/org scope where permitted; provider-account identity; owner; method; readiness dimensions; last observation; consumers and next action |
| Connection detail | Overview, accounts/resources, access, data and mappings, sync/events, capabilities, activity, dependencies and lifecycle controls |
| Connection setup | Reuse candidates; verified account choice; managed consent; permitted resource selection; configuration summary; bounded verification |
| Integration Manager | Authorized binding inventory, duplicate/collision resolution, configuration versions, health, ownership, consumer graph and migration |
| Activation Hub | Required stages, actual job references, partial progress, blockers, retry/recovery and first useful projection |
| Data and sync | Object/filter selection, cadence, cursors, lag, history, partial failures, dead-letter repair, pause/resume and bounded backfill |
| Capability map | Provider operation to semantic capability, eligible route, grants, approval class, target resolution and verification |
| Access and governance | Current consumers/scopes, consent history, sharing, exact action approvals and One Access handoff |
| Activity and audit | Setup, authorization checks, configuration changes, reads, syncs, actions, readback, revocation and actor attribution |
| Operator catalogue | Approved definitions, provider/method availability, schema/version review, rollout, deprecation, quarantine and incident impact |

Connection cards should show account/workspace identity, discovery source, connection owner, selected Spine scope, permitted operations, last successful check, freshness/lag and actionability.

The shared Connected Tray retains Active, Available, Host-visible, Needs attention and Governance views. Host-visible is a provenance category, not a claim of unrestricted access.

Required UI states: loading, successful empty, filtered empty, forbidden, unavailable, configuration missing, authorization required, callback expired, limited scope, verifying, partially ready, stale, paused, revoked and error. Retain recoverable context and meaningful next steps.

A catalogue entry can be available while its Connect control explains an administrator setup prerequisite. Public/global catalogue responses must never include tenant accounts, opaque usable credential references, private grants or usage.

Separate action authority by role and resource. A member can authorize and manage an eligible personal account; a tenant administrator can approve shared use within tenant policy; an integrator can configure permitted objects, mappings and operations; an operator can manage approved catalogue/runtime configuration. Auditors can inspect permitted evidence without gaining execution rights. The Twin can propose setup, mappings or actions and perform only explicitly delegated operations. None of these roles automatically owns another principal's provider grant.

Use stable provider and connection identifiers in URLs and commands. Display names, user-entered email addresses and browser-supplied provider IDs are not sufficient account identity. Escape/filter provider descriptions and external content; they cannot insert policy instructions.

## Definitions, accounts, intents and bindings

Use separate records for different responsibilities. Extend existing contracts compatibly rather than creating a new canonical connection universe.

| Logical record | Scope | Required role |
|---|---|---|
| ConnectorDefinition | Global/versioned with audience rules | Provider, supported methods, objects, capabilities, policies, adapter and compatibility |
| AuthProfile / CredentialPolicy | Approved runtime configuration | External credential/client owner, subject types, scopes/resources, callback rules and runtime restrictions |
| ManagedConnectionIntent | Actor/tenant/Workspace/environment | User's request and enablement choice; not provider authorization proof |
| AuthorizationFlow | Intent/actor/version scoped | Expiring one-time correlation, approved return route and callback state |
| ProviderAccount / Installation | Provider boundary | Verified external account, organization, workspace or installation identity |
| ConnectionBinding | Tenant/Workspace/principal/account scoped | Non-secret durable association, eligible routes, actual grants and lifecycle |
| ConsumerGrant | User/role/agent/host/workflow/resource scoped | Which consumer can use which operations against which resources |
| ConnectorConfiguration | Versioned desired state | Objects, filters, mappings, sync/events, capabilities and retention |
| ActivationRun / Observation | Binding/configuration scoped | Jobs, checks, authoritative evidence and current readiness |
| SyncCheckpoint / EventSubscription | Binding/account/object/stream scoped | Cursor, source watermark, delivery state, lease and recovery |
| MappingVersion | Provider schema to canonical schema | Field/identity/relationship rules, provenance, approval and rollback |
| Execution / Reconciliation | Work/plan/attempt scoped | Approved route, provider effect, source readback and verified outcome |

### ConnectionBinding requirements

Retain or add the following through existing canonical contracts:

- Immutable binding ID, tenant and Workspace.
- Human/workload owner and responsible business owner.
- Provider definition and configuration versions.
- Credential owner and route kind: host, managed provider, or explicitly approved native adapter.
- External provider account/workspace/organization identity and installation ID where applicable.
- Opaque managed/delegation reference accessible only to the authorized server resolver.
- Subject type and verified subject namespace.
- Confirmed scopes, consent/grant references, resource filters and authorized consumers.
- Capability IDs/versions, selected routes and permitted fallback policy.
- Authorization, health, persistence, ingestion, sync and verification observations.
- Discovery provenance, checked-at/expiry, audit, dependency and revocation state.

Distinguish the provider account from a canonical business Account. A GitHub organization, Salesforce org or Notion workspace is the connection boundary; a customer/account entity inside it is business context. Do not overload one Account ID field for both.

### Multiple accounts and safe reuse

Support multiple connections to the same provider without accidental substitution. Matching tenant plus provider is only a candidate search.

Reuse requires compatible Workspace, principal/sharing authority, provider account, resource scope, environment, capability, route, version, consent and health. Prefer an eligible existing connection, then let an authorized user choose among genuinely equivalent candidates. If target account is ambiguous, resolve it before preparing the action.

Preserve tenant/Workspace ownership on binding updates. A global identifier collision or upsert must not move a record across tenants. Do not key durable identity only by provider name or display label.

The current intent contract has one provider/environment entry per actor and Workspace and registers only Notion. Multiple-account and broad-provider support require a deliberate contract/schema evolution; adding more cards is insufficient. [Managed intent contract][C_C1] [Intent persistence][C_C2]

## Connector definition manifest

Every active connector needs a machine-readable, reviewed definition covering:

| Group | Fields |
|---|---|
| Identity | Provider key, publisher/owner, version, maturity, lifecycle and audience |
| Connection options | Method, OAuth-client owner, credential custodian, supported subject types and account/install semantics |
| Authorization | Required/optional scopes, resources, audience, consent owner, resource filters, callback/return policy and revocation support |
| Source model | Supported objects, identifiers, permissions, field sensitivity and source authority |
| Read behavior | Search/list/get operations, pagination, filters, freshness and completeness |
| Sync behavior | Initial extract, incremental cursor, events/polling, cadence, backfill bounds, rate budget and checkpoint semantics |
| Mapping | Canonical entity/domain mappings, schema version, identity resolution and deletion handling |
| Capability | Semantic operation mapping, risk/approval, target resolver, executor and expected outcome |
| Verification | Read probe, event proof, hydration evidence, source readback, reconciliation and supported compensation |
| Runtime | Approved adapter, managed provider UID/reference, environment restrictions, health and dependency contract |
| Operations | Owner, documentation, telemetry, migration, deprecation, rollback and incident response |

OAuth/provider endpoint metadata can describe an approved managed flow. Its presence does not authorize rebuilding a client-secret exchange inside Spine. Customer UI receives safe setup/status data; it does not accept arbitrary credential values, connector UIDs, remote URLs or claimed granted scopes as authority.

Catalogue updates should carry provenance and version/digest. New providers, scopes, objects, webhooks and operations enter review according to their impact. Preserve existing pinned configurations until migration is approved and tested.

## Service ownership and implementation mapping

Manager names below describe logical ownership. They do not require new microservices. Extend the existing owners and contracts, and prove the actual deployed bindings during implementation.

### Shared services

| Responsibility | Existing implementation anchor | Required boundary |
|---|---|---|
| Product entry and tenant context | Gateway; apps/web verified BFF | Derive actor, tenant and Workspace from trusted identity; authorize each resource |
| Managed connection intent | packages/contracts/src/managed-connections.ts; services/gateway/src/managed-connection-intents.ts | D1 intent/flow state, owned scope, versioning and one-time flow consumption |
| Managed provider authorization | apps/web/lib/connect/registry.ts and runtime.ts | Server-only provider registry, subject derivation, managed consent and credential verification |
| Connection operations and reuse | Integration Manager; existing operational connection contracts and federated binding store | One logical authority system, with explicit differences between lifecycle models |
| Federated binding persistence | services/pipeline/src/canonical/connection-binding-store.ts | Canonical non-secret Neon metadata; tenant/Workspace invariants and permitted account reuse |
| Configuration and capability semantics | Capability Manager; services/capability and packages/capability; integration-management-mcp registry surfaces | Versioned semantic capabilities, schemas, route references and consumer policy |
| Activation and readiness | Activation Hub and existing readiness consumers | Evidence from real authorization, read, mapping and sync jobs; shared read model |
| Connector compatibility routing | services/connector/src/index.ts | Existing facade delegates to LOADER, MCP and STORE; binding presence is configuration evidence only |
| Provider reads, ingestion and adapter operations | services/loader; approved host or managed runtime adapters | Resolve exact binding/account; enforce approved operations; emit bounded source evidence |
| Scheduling and synchronization | services/connector-sync; existing Loader/background paths | One effective scheduler owner per binding/object stream; leases, checkpoints and recovery |
| Incoming events | Approved provider receiver into Loader/Pipeline | Verify transport, bind provider account, deduplicate, authorize ingestion and process durably |
| Action policy | services/govern | Authorize the immutable plan, target, selected route and side effects |
| Action dispatch | services/hermes; connector capability dispatch; approved managed/host executor | Execute the authorized operation; no browser/model-supplied credential or arbitrary route |
| Evidence and canonical state | services/pipeline and approved canonical writer/Spine contracts | Validate source observations, preserve provenance, reconcile and write under existing ownership |
| Canonical SharedWorkbench | services/projection / Projection Engine | Sole canonical composer; Human and Twin consume the same result |
| MCP protocol distribution | services/mcp-connector, private MCP Pool and integration-management-mcp where wired | Expose permitted capabilities through established protocol contracts; no separate connection estate |
| Operator experience | Platform Console | Catalogue versions, rollout, incidents, quarantine, diagnostics and approved migrations |

The current binding-authority contract explicitly distinguishes operational Connection, federated host ConnectionBinding and Spine-native canonical/cache authority. Preserve that tagged distinction. A common resolver and governance input do not justify coercing all records into one table or pretending every route has provider credentials. [Binding authority][C_C7]

Integration Manager should coordinate these lifecycles and produce a common permission-filtered read model. Configuration Manager describes desired state; Activation Hub reports whether that state has been achieved; Capability Manager describes operation semantics. Their records reference each other instead of copying each other's authority.

### Current routes and compatibility decisions

| Route or surface | Current source evidence | Build decision |
|---|---|---|
| /api/connect/providers | apps/web Node route calls the verified Connect runtime | Preserve; broaden definitions and status observations with bounded probe policy |
| /api/connect/authorize | Starts managed consent from a server-resolved owned intent | Preserve checks; evolve account selection and provider configuration deliberately |
| /api/connect/callback | Consumes version-bound one-time flow, verifies subject/provider token and returns to fixed product location | Preserve; authorization completion remains separate from data activation |
| /api/connect/disconnect | Disables intent locally before attempting remote revoke | Preserve ordering; make all affected consumers stop and show remote outcome honestly |
| /api/v1/managed-connection-intents | Gateway owns verified actor/tenant/Workspace intent and flow authority | Extend its contract and migration; do not create a frontend-only registry |
| /api/v1/workbench/connected-ecosystem | Gateway builds a shared ecosystem projection | Extend account-specific evidence and explicit unknown/stale states |
| /api/v1/connectors/catalog | Gateway has a direct catalogue handler | Reconcile catalogue ownership and versioned definition source |
| /api/v1/connectors/list | Gateway delegates to TENANTS | Trace compatibility and authority before consolidating the read model |
| /api/v1/connector/sync/:provider/:entityType | Existing Gateway/Connector/Loader routing | Require resolved binding/account/configuration; provider name alone cannot identify the sync target |
| /internal/capability/* | Connector's governed dispatch surface | Retain capability resolution and Govern/Hermes path; verify deployed caller authentication |
| integration-management-mcp registry and invoke surfaces | Existing capability/binding/host-inventory implementation | Reuse only through proven internal bindings and scoped operator/runtime authority |
| Old /api/connections/vercel-connect/* and /api/marketplace/connectors | Source returns 410 and points to /api/connect/* | Keep retired; migrate stale clients rather than rebuilding old callbacks |
| Loader /api/v1/host-ingestion | Source marks this entry retired | Use the authenticated MCP host-observation path identified by current code; do not revive a parallel ingress |

These are code observations, not a declaration that every service or route is deployed and healthy. Source anchors: [Connect runtime][C_C4], [Gateway][C_C10], [Connector facade][C_C11], [Loader][C_C12], [retired route policy][C_C17].

The Platform connector client also expects catalogue, connection, sync-history and hydration endpoints. Treat those as client contracts until their Gateway handler, service binding, schema and runtime evidence are traced. The apps/connector marketplace imports fixtures; the Platform catalogue imports local data. Both need the shared live read model. [Client contracts][C_C18] [Connector UI][C_C19] [Platform catalogue][C_C20]

The apps/platform provider-connect route configures inference providers and accepts API keys. It is not the managed business-connector consent implementation. Keep inference-provider configuration separately classified and do not repurpose it to collect business-provider credentials. The older per-provider shared-connection API also assumes a single connection per provider; preserve compatibility only with explicit account resolution. [Inference setup][C_C21] [Shared provider API][C_C22]

## Authorization and activation lifecycle

Retain the current safeguards: verified human identity, server-derived Workspace, strict input allowlists, owned intent, provider configuration version, short-lived hashed nonce, atomic flow consumption, same-origin mutation checks, server-side subject derivation, project identity and fixed approved return destination. The intent store already fails closed when durable storage is unavailable. [Intent persistence][C_C2] [Registry][C_C3] [Connect runtime][C_C4]

Extend the flow in stages:

1. Resolve eligible reuse candidates for the requested outcome and account.
2. Show connection method, account scope and requested use before consent.
3. Create/update an owned intent and start the approved provider flow when needed.
4. Validate callback correlation, identity, intent/configuration version and provider authority.
5. Resolve the external account and current granted access through trustworthy provider evidence.
6. Establish or update the authorized operational connection/binding association.
7. Create the scoped consumer grant and desired configuration.
8. Run the declared source-access and mapping checks.
9. Activate only the verified capabilities, subscriptions and streams.
10. Render their evidence-backed readiness and the first useful business projection.

The current Notion profile requests a scope named default against its MCP resource. That label is not proof of read-only privilege. Restrict the first read proof through operation/resource policy even if provider consent is broader. Show any provider limitation honestly. [Registry][C_C3]

Every asynchronous step rechecks relevant intent, grant and configuration versions before execution and before publishing readiness. Disable/re-enable, account changes or scope changes invalidate stale pending work. A callback may complete authorization while activation remains blocked; retain that distinction in both API and UI.

## Pause, disconnect, revocation and offboarding

Provide distinct lifecycle controls with their actual scope:

| Control | Meaning |
|---|---|
| Pause a sync stream | Stop that ingestion schedule while preserving other allowed uses |
| Remove a consumer grant | Stop one user, host, role, workflow or domain from using the connection |
| Disable a binding/intent | Block further Spine use in the affected scope immediately |
| Revoke provider authorization | Request invalidation at the credential custodian/provider; report confirmed or unknown outcome |
| Remove an installation/project link | Change provider or deployment-level access with dependency-aware authority |
| Delete retained data | Apply a separate authorized retention/deletion policy to stored evidence and derived records |

Use the current disconnect ordering as the foundation: local disable first, exact scoped cache invalidation, then remote revocation. Extend revocation fencing to queued work, capability resolution, cached projections and in-flight operations that have not yet reached the provider. A previously committed external action cannot be undone merely by disabling a connection. [Connect runtime][C_C4]

Report local access blocked even if remote revocation is unavailable or uncertain. Do not equate a local SDK call returning without error with universal proof that every provider token was invalidated. Reconcile using the supported provider behavior and expose a provider-side follow-up when necessary. [SDK reference][C_V6]

Before shared changes, show dependent consumers, streams and active Work. Removing one user's consumer grant must not detach a connector shared by other authorized accounts. Offboarding revokes personal use, checks durable delegation ownership, and either transfers supported operational responsibility or requires a new approved authorization.

## Provider coverage and onboarding strategy

Expand approved catalogue metadata and actual ready capabilities at different speeds. Track each provider/method/account combination through visible, configured, consent-ready, authorized, read-verified, ingestible, background-ready, action-ready and operationally supported milestones. These are evidence categories, not a universal linear state machine.

| Group | Initial treatment | Exit criterion |
|---|---|---|
| Existing Notion managed path | Finish the real connection-to-context proof using the current flow | Correct account, scoped live read, binding, accepted evidence and shared projection |
| Existing host connections | Discover authorized capability/delegation metadata and reuse where eligible | Verified host/principal/account, allowed resource and declared lifetime |
| Managed-provider candidates | Review Slack, GitHub, Linear, Microsoft, Salesforce and Snowflake against the actual product need | Supported method, operator configuration, explicit customer consent, real operation and lifecycle proof |
| Other business tools | Keep approved catalogue entries visible; select supported host/provider/MCP route individually | Same capability-specific evidence; a logo is not proof of API or sync support |
| API-key or customer-registration methods | Display setup/credential responsibility explicitly | Approved custodian and customer setup; no secret ingestion into Spine business stores |
| Experimental or deprecated adapters | Gate by audience and rollout policy | Explicit evaluation/support status or controlled migration |

Support categories such as collaboration, CRM, delivery/project tracking, documents/knowledge, support, engineering, finance, data and product systems. Category membership does not make a provider mandatory, and no fixed list constrains future Workbench domains.

A provider's feature matrix should distinguish search, object reads, incremental sync, events, writes, readback, idempotency, service principals, multi-account support and persistence. Record unsupported and unknown explicitly. Do not seed all of these as true from a catalogue import.

Provider onboarding needs a manifest, ownership review, narrow scope/resource design, registered adapters, mapping/identity rules, failure handling, revocation behavior, operational budget and one successful bounded proof. Commercial entitlement may gate installation or usage; entitlement is never a replacement for provider consent or source permission.

## Repository baseline and concrete implementation gaps

Reviewed repository: SpineInnovTech/spineworkspace-live, commit 94e93a1e124790dd3226dec4278fc0b074cb1b54. This is a source snapshot, not live-deployment certification.

| Finding | Evidence | Implementation implication |
|---|---|---|
| Strong modern consent foundation | Owned intents, hashed expiring flows, configuration/version checks, strict bodies and project OIDC | Extend the existing path; preserve its checks |
| Registry currently exposes only Notion | Contract and Connect registry | Broad provider coverage needs definitions and reviewed configuration evolution |
| Authorization check explicitly does not enable sync | Connect runtime provider status | Keep data setup and background readiness separate |
| Notion's scope label is default | Connect registry | Do not advertise read-only consent from the label alone |
| Operational and host lifecycle types are distinct | Binding-authority union | Unify governance inputs without collapsing legitimate model differences |
| Existing metadata store has no credentials | Canonical binding store | Extend account/consumer references without introducing token storage |
| Binding upsert updates tenant/Workspace on ID conflict | Canonical binding store | Prove or strengthen caller/DB immutability invariants; do not permit cross-tenant reassignment |
| Reuse helper starts with tenant/provider matching | connector-ecosystem-reuse | Treat results as candidates; enforce full Workspace/principal/account/resource checks before use |
| Ecosystem projection defaults missing provider health to connected | connected-ecosystem | Replace unsupported positive inference with unknown and account-specific observations |
| Some catalogue surfaces use fixtures/local data | Connector marketplace and Platform catalogue | Connect them to one shared authorized read model |
| Old web Connect routes are intentionally retired | 410 handlers | Repair clients; do not restore insecure or uncorrelated callbacks |
| Legacy backend OAuth/execute paths coexist | Gateway/TENANTS routing; Connector compatibility branch | Inventory consumers, restrict unsupported paths and migrate deliberately |
| Modern Connect runtime depends on supported server/project identity | Connect runtime and registry | Fail unavailable honestly outside that boundary; never fall back to an operator session |
| Inference-provider setup is a different route family | Platform provider-connect | Keep model credentials and business connectors separately classified |

An isolated source finding does not establish an exploitable production defect: upstream checks, deployment topology or database policy may supply additional constraints. The implementation must trace the complete caller-to-store path and close any remaining gap with meaningful checks. Sources: [C_C1], [C_C2], [C_C3], [C_C4], [C_C5], [C_C6], [C_C7], [C_C8], [C_C10], [C_C11], [C_C17], [C_C19], [C_C20], [C_C21].

## Delivery sequence and release gates

| Phase | Deliverable | Required exit evidence |
|---|---|---|
| 0. Establish ownership | Exact service/route/store ledger, live vs fixture vs retired classification, existing schema and release constraints | No duplicated owner; current runtime paths identified |
| 1. Complete one read proof | Current Notion flow through verified account, binding, bounded source read, mapping/evidence and shared projection | One real source object visible with provenance to authorized Human and Twin contexts |
| 2. Complete the lifecycle | Consumer grant, pause/disable/reconnect, queued-work fencing and dependency-aware revocation | Access actually stops; stale flows and unauthorized reuse fail; remote status is honest |
| 3. Add durable ingestion | One authorized stream with backfill, cursor, event or polling, replay and mapping recovery | A real source change propagates once effectively and survives a partial failure |
| 4. Complete one governed action | Exact plan through Govern, approved executor, source readback and reconciliation | One authorized reversible test action with verified result and no duplicate effect on retry |
| 5. Expand providers and surfaces | Manifest-driven catalogue, provider adapters and common screens/Connected Tray | Each claimed capability has its own proof and lifecycle support |
| 6. Prove cross-tool continuity | A second real provider contributes to the same Work and business context | Correct identity/relationship mapping, provenance and continuity across both sources |

Phases may share implementation work, but read proof alone must not be labelled complete action/sync support. Select a provider-supported action and a dedicated permitted test resource for the first write proof. If Notion cannot support the required action/readback combination, use an explicitly approved second provider; do not improvise an unsupported operation.

Keep one complete bounded proof ahead of catalogue optimizations. Scale coverage after the contracts work. Follow the repository's CircleCI and current release requirements; do not add automatic production deployment on push, migrate identity, rotate secrets to make tests pass or introduce Python into the product runtime.

## Acceptance gates

1. Tenant A cannot discover or use Tenant B's private accounts, grants, credentials, observations or sync cursors.
2. Workspace and principal restrictions survive reuse, consumer registration and destination Workbench changes.
3. Two accounts from the same provider remain distinct through search, sync, execution, readback and revocation.
4. A browser cannot choose another subject, inject a connector UID/credential, change tenant ownership or bypass resource selection.
5. Expired, replayed, foreign and stale-version consent callbacks fail; disable/re-enable invalidates pending flows.
6. A correct callback with a wrong provider/account/configuration never creates a ready binding.
7. Token validity alone cannot set ingestible, persistent, read-verified or action-complete.
8. A host session route cannot start persistent background work without supported durable delegation.
9. A denied user grant cannot fall back to a broader app subject, another user's connection or a different route.
10. Missing project identity, attachment, runtime binding or configuration yields explicit unavailable status.
11. Production/nonproduction account separation follows the configured isolation policy; a link label alone is insufficient.
12. Missing health observations render unknown; freshness and authorization status remain independently visible.
13. Duplicate/out-of-order events, partial batches and worker restarts preserve scoped deduplication and recoverable cursor progress.
14. Source permission loss/deletion updates cached/indexed visibility and affected projections under retention rules.
15. A changed plan, route, account, target or configuration version cannot execute under stale action approval.
16. A post-dispatch timeout remains uncertain until reconciled; retry cannot create an untracked duplicate side effect.
17. Disable blocks new work and queued attempts promptly, even when remote provider revocation fails.
18. Removing one consumer does not disable unrelated authorized consumers; dependency impact is visible.
19. A provider response becomes canonical business state only through accepted evidence/reconciliation and the approved writer.
20. Human, Twin and another authorized Workbench consume the same binding and SharedWorkbench projection, without another connection store.

Use focused tests for these actual boundaries and the first real end-to-end proof. Contract/unit tests, controlled integration tests and a permitted staging proof serve different purposes; state which evidence was obtained. Do not run broad external mutations as a substitute for precise verification.

## Operations, usage and product measures

Measure time to first useful verified context, authorized-account activation, active bindings, read/sync readiness, source freshness, failure recovery time, governed outcome verification and reuse across authorized consumers. Count provider definitions, configured methods, authorized accounts and proven operations separately.

Correlate setup, consent, binding, sync, Work, Govern decision, execution attempt, readback and reconciliation IDs. Protect logs from tokens, callback nonces, private raw content and unnecessary personal data. Provide audit access according to One Access roles.

Set provider/account budgets, tenant fairness, retry ceilings and backfill limits. For a large catalogue, do not force-refresh every user's credential on every page view. Use bounded observations with expiry and on-demand verification for the selected operation; sensitive execution still checks current authority.

Define SLOs after the first measured proof, including provider-dependent limits. Distinguish Spine availability from upstream provider availability and observed data lag. Incidents can quarantine a capability, mapping or adapter version without disconnecting every provider account.

Keep commercial packaging tied to useful coverage, background workload and verified automation. Record managed-provider and infrastructure cost drivers, but do not invent price commitments or infer customer authorization from a paid plan.

## Sources and interpretation

Primary product canon: [Complete Knowledge Export, 4 November 2026][C_P1]. Companion specifications: [Platform][C_P2], [One Access][C_P3], [Twin Workbench][C_P4] and [MCP Marketplace][C_P5]. Where historical documents conflict, apply the latest explicit product decisions and verified current code.

Code links below are pinned to the reviewed commit. They support the current-state observations; proposed behavior and acceptance gates remain implementation requirements until proven. Official provider references describe the provider boundary at the time reviewed. Catalogue and SDK behavior should be checked again when adding or upgrading a provider.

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

## Source documents and consolidation notes

This component is reorganized from the complete source specifications below. The latest instruction requiring infrastructure configuration overrides older provider-specific implementation wording. The early Platform identity assumption is aligned with the later verified One Access baseline. Original source numbering has been removed from headings; stable page, operation and acceptance identifiers are retained.

- [Connector Marketplace and Managed Connectors](https://chatgpt.com/library?file_id=libfile_ca4ae600a79081918aaad833105de9a5&account_id=personal)
