# Spine Workspace MCP Marketplace Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-platform` owns the customer MCP Marketplace module. Operator review/publication screens remain in the supporting consoles where appropriate. Catalogue, installation, public Spine Tools and private Pool runtime operations belong to `spineworkspace-services`. Marketplace UI ownership does not create a new public MCP server.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build and deliver the MCP Marketplace application through Vercel. Catalogue, installation, publication metadata and readiness operations use Cloudflare services. The public Spine Tools MCP endpoint and private MCP Pool remain Cloudflare backend capabilities; a marketplace UI project is not a replacement MCP execution server.

Edition: consolidated component documentation  
Company: Spine InnovTech Private Limited  
Implementation identifier: SpineWorkspace  
Status: build specification derived from the prompts already supplied

## Purpose and implementation scope

Build governed MCP discovery, catalogue detail, tenant installation, configuration, access handoff, readiness, lifecycle and authorized publication/distribution of Spine Network. Keep catalogue publication, tenant installation, consent, runtime readiness, invocation and verified outcome as distinct contracts. Reuse the existing connection and governance system.

## Mandatory shared instructions

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), and the relevant rows of the [service map](service-map.md) with this document. This document is the complete component specification; shared files define cross-component obligations.

Follow the selected Lovable/Vercel/Cloudflare allocation in [Final stack](final-stack.md). Keep origins, service bindings, identities, stores and credential references in validated configuration and approved adapters. Vendor names in inherited source evidence describe that snapshot; the latest stack decision defines the target application/service allocation. Preserve the verified runtime until the corresponding reviewed cutover is complete; a setting change alone does not migrate identity or data.

Implement this document's owning surface. Neighboring surfaces and their journeys describe integration dependencies and shared acceptance conditions; follow their linked owner documents for their UI. Reuse existing authority, state writers, contracts and design-system components.

Source facts retain their original evidence scope. Reconcile routes, bindings and schemas with the implementation checkout, and distinguish source presence, configured environment and verified runtime. A desired route or directory is not evidence of a deployed service.

## Integration Manager, Spine Tools and Continuity Bridge handoffs

Use [Spine Tools](spine-tools-mcp.md) as the dedicated public semantic build specification and [Continuity Bridge](continuity-bridge-mcp.md) for the transport-independent context/Work exchange capability. The Bridge can share the existing secured entry and deployment; its separate document does not instruct publication of a second MCP server.

The inspected server and base client each export 29 semantic tool names. The client has four optional RAG candidates behind a default-off flag. Five internal continuity operations and provider capability definitions are separate inventories. Stale comments or historical tool counts must not determine a release manifest. Candidate enablement is not proof of a ratified contract, working handler, approved host profile or published package.

Marketplace installation passes exact package/version references into the shared activation and Integration Manager lifecycle. It does not automatically authorize discovered host assets, activate capability routes or grant ingestion/persistence. Public listing visibility remains distinct from connection authority and private runtime readiness.

Complete the private one-host context/action/evidence/continuity loop first. Prepare host-specific distribution metadata only for tested public behavior. Internal management `/invoke`, private Pool operations and the internal Bridge tools stay outside public discovery. See [Integration Manager](integration-manager.md) for the lifecycle and route mapping.

## Copy-ready implementation instruction

Act as the responsible product engineer and systems architect for this component. Read the applicable repository instructions and the three shared documents linked above. Inspect the current implementation and produce a page/operation-to-service map before changing ownership. Implement the requirements below using the existing design system, typed adapters, verified identity and authorized service contracts. Keep source evidence separate from desired and runtime-verified state.

Resolve infrastructure through trusted configuration and approved adapters. Keep credentials and privileged service resolution on the server. Derive tenant, Workspace, principal, account/resource scope and grants from verified authority. Preserve the common Human/Twin context, exact-plan governance, provider readback and reconciliation boundaries. Use explicit unavailable or blocked states when a dependency is missing.

Complete the component's bounded end-to-end proof, relevant acceptance gates and a reviewable preview. Deliver implementation changes, configuration/schema compatibility decisions, the exact service map, meaningful verification evidence and remaining dependencies. Follow the existing release process; implementation scope does not itself establish production rollout, secret rotation, external messaging or new customer consent.

## Product decision

Spine Workspace remains the product. MCP Marketplace is its portable capability, distribution, activation and network-entry channel. Build its in-product experience as a governed catalogue and activation surface tied to the same Workspace.

The marketplace should let a person discover what a server offers, let a tenant administrator install an approved version and select the correct connected account, let One Access establish the necessary scoped consent/grants, and let Human/Twin Workbenches use the resulting capabilities through the existing governance and execution path.

It also provides the operator workflow for reviewing and publishing catalogue versions and the distribution workflow for exposing Spine Network to approved external AI hosts.

The core product distinction is:

**Published catalogue entry → tenant installation → access grant → runtime readiness → policy-authorized invocation → verified outcome.**

Each transition has its own owner and evidence. A single installed or connected boolean cannot represent this lifecycle.

Use a global shared catalogue and shared platform services. Keep installations, account bindings, grant decisions, invocation records, context and business data tenant/workspace scoped. One catalogue entry can support many installations without copying a private tenant's connection state into the global record.

The initial market position is an enterprise workspace capability marketplace: trustworthy discovery, controlled activation and accountable outcomes. Begin with curated first-party/approved integrations and a complete customer-zero proof. Broad third-party submission, monetized publisher payouts and arbitrary code execution follow only after their operating model is established.

### Carry forward the existing marketplace strategy

The earlier Spine Workspace, Plugin Marketplace and MCP Marketplace Strategy recommends customer commitment continuity as the first wedge: conversation or operational event, canonical account/commitment, delivery context, decision, approved action, verified completion and organizational memory.

Preserve that hierarchy and sequence:

- Spine Workspace owns the durable lifecycle and business value.
- Plugin distribution provides a host-native entry and interaction experience.
- MCP makes the same Workspace portable across permitted hosts and admits approved capabilities into the network.
- Workbench provides the complete operating and governance experience.
- Private Customer Zero and design-partner use precede public directory dependency.

Keep the earlier B2B software/technology-enabled services beachhead and approximately 50–500 employee range as a commercial hypothesis to validate, not a verified market boundary. Choose the minimum authorized communication, customer, delivery and knowledge connections that prove one lifecycle. The earlier Google Workspace, Slack, Salesforce/Attio, GitHub and Notion/Drive candidates are a prioritized discovery list, not claims that all are deployed or mandatory for the first proof.

The initial compounding benefit is within a tenant: relevant authorized sources improve lifecycle coverage, entity resolution, context and verified decisions. More connected nodes alone do not prove value. Sharing a global catalogue never permits cross-tenant sharing of private operational memory.

The north-star measure is governed lifecycle outcomes completed per active Workspace per week. Public supply-side marketplace expansion follows demonstrated Workspace demand and stable contracts.

## Product and surface ownership

| Surface | Primary audience | Owns | Handoff boundary |
|---|---|---|---|
| Marketplace in Platform Board | Tenant administrators and permitted members | Browse, compare, request/install, configure, inspect readiness, manage installed versions and tenant usage | Access decisions use One Access; execution uses Govern |
| One Access | Individual users, tenant access administrators where authorized | Identity, active membership, client consent, effective tool/resource scopes, account-specific grants and revocation | Does not become the installation/runtime or billing owner |
| Marketplace operations in Platform Console | Separately authorized internal operators | Publisher verification, catalogue review, version publication, deprecation, quarantine, estate health and rollout | Reuses existing operator identity and audit |
| One Access Console | Authorized access operators | Audience exposure rules, host/client registration, grant policy and authorization diagnostics | Can approve who may discover/use a capability; does not maintain a second catalogue |
| Twin Workbench | Authorized users and bounded delegated agents | Explain availability, suggest relevant capabilities, request access, invoke approved capabilities and inspect outcomes | Never grants itself access or directly invokes the internal Pool |
| Human Workbench | Authorized users | Contextual capability actions and verified Work outcomes | Uses the same capability/approval/execution contracts as Twin |
| Spine Network MCP endpoint | Approved external AI hosts/clients | Protocol discovery and permitted tools/resources/prompts | Uses current verified identity, grants, resource scope and governance |

Use one publishing workflow with distinct checks for catalogue quality, runtime compatibility and permitted audience exposure. Platform Console and One Access Console can present different steps of that workflow, but they must share the same version and decision record.

The app directory or hostname does not establish deployment ownership. Retain the functioning shared surface until an explicit release/cutover proves the dedicated app and its routes are ready.

## Scope and catalogue taxonomy

MCP is a protocol boundary. A model provider, connector, skill or workflow does not automatically become an MCP server because it appears in the same catalogue.

| Catalogue kind | Definition | Relation to installation |
|---|---|---|
| MCP server | A versioned protocol endpoint or approved deployable server implementation | Can expose tools, resources and prompts; must declare supported transport/auth behavior |
| MCP tool | A namespaced operation with input/output schema and declared behavior | Bound to a particular server/version; may map to one governed capability |
| MCP resource | A permitted addressable context/data source | Resource-level access and content handling still apply |
| MCP prompt | A reusable template supplied by a server | Reviewed content; cannot confer authority or override product policy |
| Managed connector | A supported business-system connection with provider-managed credential custody | Can supply capabilities without pretending to be a standalone MCP server |
| Capability | A business action/read contract with target resolution, policy and verification semantics | Can use MCP or another approved execution adapter |
| Skill/plugin/workflow | A versioned higher-level extension that may reference capabilities | Dependencies and grants are explicit; installation does not auto-authorize referenced tools |

Present these as clear categories or tabs with cross-links. Avoid duplicate installations when a capability pack references an existing managed connection.

Launch scope:

- Curated discovery and detail pages backed by a real catalogue.
- Tenant installation, configuration, access handoff, readiness and lifecycle management.
- Current-user effective capabilities and contextual Workbench use.
- Operator review, publication, suspension and version management.
- Invocation history, usage/cost evidence, errors and revocation.
- A controlled Spine Network host-distribution track with explicit compatibility evidence.

Later scope includes broad self-service publisher submission, private enterprise publisher namespaces, commercial settlement, reusable capability bundles and additional host distribution channels. The architecture should allow these without making them prerequisites for the first proof.

## What the repository already contains

Inspected source baseline: SpineInnovTech/spineworkspace-live at **94e93a1e124790dd3226dec4278fc0b074cb1b54**. These findings describe source/configuration, not live production behavior.

| Evidence | Observed state | Planning implication |
|---|---|---|
| services/mcp-pool | Internal capability registry, health and invocation routing through service bindings | Keep the Pool private; public access belongs to a governed host endpoint |
| services/mcp-connector | Public MCP/OAuth/continuity implementation and host descriptors | Reuse its actual authority and capability contracts; inspect selected release routes |
| apps/mcp-servers | Another Spine Network host adapter; README has older provider/tool-count claims | Trace deployed routing and active release ownership before choosing the public endpoint |
| apps/mcp-servers/NEON_AUTH_BOUNDARY.md | Neon identity/membership resolves separately; Neon sessions receive empty MCP capabilities pending verified grants | Preserve fail-closed behavior; never equate login with capability access |
| services/marketplace-installation | Persisted onboarding state machine, D1 tenant rows, binding/hydration lifecycle | Extend this owner with missing proof and version contracts |
| Gateway installation route | Routes to MARKETPLACE_INSTALLATION; unavailable binding returns 503 instead of generic table fallback | Preserve state-machine ownership and honest unavailability |
| apps/platform marketplace | Imports marketplace, extendedCatalog and spineTools from local data | Catalogue UI exists; replace declarations with authoritative registry/state |
| apps/one-access-console marketplace | Imports ARTIFACTS from fixtures | Reuse the shell, replace fixture operations with operator contracts |
| apps/platform/lib/mcp-server-registry.ts | Static provider/server entries and active declarations | Configuration inventory is not deployed discovery or runtime readiness |
| apps/platform/lib/services/mcp.ts | Client methods expect /api/v1/mcp/* concepts | Reconcile with actual Gateway routes and response contracts before wiring controls |
| Gateway | Observed /api/v1/mcp-pool and /api/v1/spine-network mappings plus dedicated handlers | Do not invent aliases or assume the frontend client is connected |
| Gateway Workbench MCP evidence | Real Pool health/capabilities combined with hardcoded host/provider connection declarations | Separate observed, configured and unknown state; a healthy Pool is not a healthy tenant capability |
| MCP transport implementation | Declares 2025-03-26 and uses custom pre-initialized request handling | Establish supported-version/host conformance before promising compatibility |
| ai-plugin-marketplace.ts | Legacy-style plugin manifest and install/tool-registration handlers | Catalogue/distribution scaffolding is not proof of current host listing approval |

### Specific seams to close before launch

The installation service uses an x-tenant-id context behind Gateway. The build must prove that direct/public reachability is closed or appropriately authenticated, that headers are reconstructed from verified context, and that each transition enforces the correct actor and current permission. A tenant label alone is insufficient authority.

The inspected hydration-complete handler accepts a nonempty hydrationRef and records active. It does not independently resolve the referenced job and verify the intended installation's result inside that handler. The plan therefore requires an authenticated completion callback and server-side evidence binding, with tests of the actual Gateway path. This is a source-level verification gap, not a claim of a demonstrated live exploit.

The existing installation schema is connector-oriented: activation requires connectorBindingId and spineConnectionId, and can dispatch an initial Loader extraction. A remote MCP server that only supplies a read-only tool may not need data hydration. Introduce versioned, type-specific readiness requirements; do not force fake connector IDs or fake hydration receipts, and do not bypass the established connector gates.

The current code uses Neon Auth for the relevant product identity paths. Stale Descope comments and static registries must not trigger an identity-provider migration or unconditional multi-issuer acceptance.

## User journeys and screens

### Tenant marketplace

| Screen | Required information | Main action |
|---|---|---|
| Discover | Search, categories, publisher, artifact kind, available version, supported hosts, install prerequisites and reviewed status | Inspect, compare or request access |
| Listing detail | Purpose, tool/resource/prompt inventory, capability mapping, data touched, action class, scopes, account type, auth/transport, support and provenance | Install/request a specific version |
| Install | Tenant/workspace, verified actor, selected version, correct provider account, dependencies, scopes, policy and expected cost model | Confirm only the applicable setup/consent step |
| Installed | Version, account binding, grant coverage, readiness, last verified time, owner and blockers | Resume setup, open access controls, pause, upgrade or uninstall |
| Tool/capability detail | Schema, permitted target scope, policy requirements, expected outcome and verification | Use in authorized Work or inspect a bounded test |
| Invocation activity | Work/plan/actor, tool version, target, attempt, execution and reconciliation state, latency and measured usage | Diagnose, verify, escalate or request a safe retry |
| Updates | Version diff, changed tools/scopes, compatibility, risk, affected Work and migration | Approve upgrade/re-consent, defer or roll back |

Search results must respect audience visibility. Private installation/account/grant metadata never appears in public discovery or cross-tenant counts. When a user lacks install authority, support a request flow that preserves their Work/context and identifies the authorized reviewer.

Use explicit labels such as Available to request, Installed, Access required, Ready, Degraded, Suspended and Version withdrawn. Show why a capability is unavailable and the authorized next step. A missing binding is a real blocked state, not an empty catalogue or successful installation.

### Twin and Human Workbench use

A contextual request such as preparing an account review should first use already permitted capabilities. If a required capability is missing, Twin can propose a relevant listing and explain the required account, scope and approval. It can hand off to Platform/One Access and resume the same Work after authoritative readiness refresh.

Twin receives only the current permitted capability definitions, with namespaced identifiers and pinned versions. It cannot install, consent, widen scopes or approve its own external action merely by choosing a tool.

### Operator publishing

The operator views cover submission intake, publisher/namespace evidence, manifest/schema review, dependency/egress review, transport/auth conformance, capability/policy mapping, audience exposure, test evidence, staged publication, update diff, health incidents, deprecation and quarantine.

Separate read-only support diagnostics from publication and suspension powers. Tenant administrator status is not operator authority. Privileged tenant support access follows the existing scoped, attributable support model.

### Connected Tray and outcome-first onboarding

Reuse one Connected Tray across Platform, Workbench and supported host UI. It answers what is connected, how it was discovered, which account it represents, what it may read/change, who authorized it and whether it is contributing current evidence.

| Tray view | Content |
|---|---|
| Active | Verified ready connections/capabilities participating in the selected lifecycle |
| Available | Supported catalogue items that the user may request or configure |
| Host-visible | Capabilities explicitly exposed by the current host under an actual grant |
| Needs attention | Missing scope, expired authorization, failed hydration, stale evidence or degraded runtime |
| Governance | Effective read/write scope, approval mode, authorized roles and recent attributable actions |

Record the discovery source as host-declared, an existing authorized Spine connection, user/admin-declared, or inferred recommendation. An inferred or user-declared system is not connected. Do not promise enumeration of every unrelated application installed in a host or inheritance of its permissions.

Each card includes account identity, owner, tenant/workspace, authorization state, scope, approval policy, last successful observation, freshness/hydration lag, contributed domains, failure reason and applicable reauthorize/pause/disconnect controls.

Onboarding starts with the desired lifecycle outcome. Resolve identity and Workspace, show the Tray, recommend the minimum needed connections, obtain scoped consent, compile desired configuration, activate actual dependencies, show hydration/readiness progress, and open the first useful Twin/Workbench projection. Preserve useful partial context while setup completes.

## Logical architecture and complete service mapping

Use the current shared platform; these are ownership boundaries, not a mandate to create a microservice for every noun.

| Responsibility | Existing owner / repository area | Concrete integration plan |
|---|---|---|
| Tenant marketplace UI | apps/platform marketplace/network MCP surfaces | Use typed Gateway adapters; remove fixture-derived success |
| Access operator UI | apps/one-access-console | Connect audience/client/grant steps to the same catalogue and policy versions |
| General operator lifecycle | Platform Console and current admin contracts | Publisher, release, quarantine and estate operations under operator policy |
| API edge and tenant context | services/gateway | Verified actor/membership, scoped routes, rate limits, input validation and audit |
| Global catalogue and publication | Existing platform/capability registries; Gateway platform catalogue | Select one authoritative versioned registry owner after the audit; current static files are migration inputs |
| Installation state | services/marketplace-installation | Existing /api/v1/marketplace/installations lifecycle; add guarded type/version/evidence transitions |
| Identity and session | Current Neon Auth path and Gateway identity/membership | Preserve active provider; identity does not imply installation or MCP grant |
| Consent and grants | One Access authority/contracts; active Gateway/MCP grant verification | Shared per-client, user/service principal, tenant/workspace/account/resource grants |
| Managed account/credential reference | Existing connector and managed host/provider owners | Select an existing authorized connection or establish one through its managed flow |
| Installation hydration | services/loader and existing connector/pipeline owners | Required only for relevant installation kind; authenticated job/readback evidence |
| Internal routing and health | services/mcp-pool | Internal service binding; no public Pool or browser-supplied arbitrary invoke target |
| Frontend Pool evidence | services/gateway/src/workbench-mcp-pool.ts | GET /api/v1/workbench/mcp-pool; distinguish configuration from observed connection state |
| Public Spine Network MCP | services/mcp-connector and selected apps/mcp-servers adapter | Trace hostname, routes, CI target and bindings; one deliberate public authority contract |
| Capability semantics | packages/capability and services/capability as wired | Map tool/schema/version to purpose, operation, target, policy and expected result |
| Action authorization | services/govern and dedicated Gateway capability/handoff handlers | Freeze plan, bind approval, recheck before dispatch |
| Execution | services/hermes or expressly approved adapter | Credential reference resolution, permitted egress, idempotent attempt tracking |
| Source verification | Existing execution/readback/reconciliation owners | Read authoritative source state and compare with the approved expectation |
| Canonical promotion | services/pipeline / approved Spine writer | Apply authorized outcome and provenance after verification |
| Projection for Workbench | packages/projection-engine and Gateway projection path | Same Work/outcome available in Human and Twin views |
| Knowledge/context resources | services/knowledge and existing context owners | Resource-level ACL, bounded retrieval and classification |
| Continuity and handoff | services/continuity and Spine Network context contracts | Work/checkpoint references with current grant checks |
| Workflow/automation | services/workflow and services/task-management | Versioned capability dependencies, run-time authorization and revocation handling |
| Usage/commercial entitlement | services/telemetry and services/billing | Trusted metering; commercial permission to buy is distinct from data/action authority |
| Platform services/tool packages | provider-management-mcp, ai-provider-mcp, integration-management-mcp, deployment-mcp where actually bound | Reuse only approved, deployed adapters; directory presence does not certify availability |

For each integration, record the path, method, request/response schema, auth mechanism, service binding, active environment, owner, persisted state, retry semantics and verification evidence.

The frontend client's /mcp/servers, /mcp/tools, /mcp/bindings and /mcp/grants methods must be traced end to end. If an expected operation is missing, implement a versioned contract at the proper owner or adapt the client to a proven equivalent. Routing everything to raw Pool invocation is not an acceptable shortcut.

Global catalogue metadata, tenant installation state, access grants and execution records can reside in different existing stores under their owners. Use immutable references, version checks, idempotent commands and reliable events/outbox patterns to maintain consistency. Do not depend on an imaginary cross-service database transaction.

### Mapping the strategy's platform concepts to current owners

| Canonical concept | Responsibility | Implementation placement |
|---|---|---|
| Spine Discovery SDK | Normalize declared/discovered metadata and provenance without granting access | Shared typed adapter over catalogue, managed connections, permitted MCP discovery and host declarations |
| Configuration Manager | Versioned desired state: selected hosts, accounts, capabilities, scopes, domains, policies and routes | Existing configuration/connector and installation owners; reconcile actual contracts before introducing a new store |
| Activation Manager | Reconcile desired configuration with verified active state and prerequisites | Existing marketplace-installation, connector/Loader and runtime orchestration owners with correlated activation jobs |
| Spine Tunnels | Tenant-scoped authenticated event/operation transport with correlation, causation and schema/policy context | Existing Gateway/service bindings, ingestion/connector transport and queues; the name does not mandate a new network service |
| Operational Spine | Source-faithful events, sync checkpoints, retries and observations | Existing ingestion/Loader/Pipeline operational owners |
| Canonical Spine | Resolved entities, commitments, decisions, evidence and verified outcomes | Existing canonical writer and Spine contracts |
| Spine ADK | Typed identity, context, task, proposal, execution and evidence participation for agents | Reuse shared TypeScript contracts/adapters; do not build a competing general-purpose agent framework |

Represent desiredConfigurationVersion, activation attempt, observed readiness and lifecycle-event correlation explicitly. Keep event time distinct from observation time. Source IDs, causation and idempotency prevent duplicates from becoming duplicate business outcomes.

Use the existing TypeScript/JavaScript production stack. Any artifact-generation tooling is separate from the product runtime.

## Core records and manifest

These are proposed logical contracts. Reconcile them with existing schemas and add only the missing fields/records.

| Record | Scope | Essential content |
|---|---|---|
| Publisher | Global or approved private namespace | Identity/namespace evidence, owner, support, review status and policy references |
| CatalogueEntry | Global metadata with audience rules | Stable ID, kind, publisher, title, purpose, category, visibility and lifecycle |
| ServerVersion | Immutable published version | Endpoint/package reference, artifact digest where applicable, transport/protocol versions, dependencies, schema/tool inventory and release evidence |
| ToolDefinition | Server/version scoped | Namespaced ID, original tool name, input/output schema, descriptor hash, observed/declared behavior and capability mapping |
| Resource/PromptDefinition | Server/version scoped | Address/template/schema, content classification, audience, revision and access rules |
| TenantInstallation | Tenant/workspace scoped | Entry/version, origin channel, installer, installation kind, account/binding refs, configuration revision, lifecycle and readiness requirements |
| ConnectionBinding | Tenant/account scoped | Managed owner, provider account identity, credential reference, permitted target scope and connection state |
| AccessGrant | Principal/client plus tenant/workspace/account/resource | Allowed operations, scopes, constraints, approver/consent evidence, expiry, revision and revocation |
| ReadinessObservation | Installation/version scoped | Check type, observed time, source, result, expiry/staleness, evidence and failure reason |
| CapabilityPlan | Work and authority scoped | Exact version/input/target, expected outcome, verification strategy, approval/policy and expiry |
| Invocation / Attempt | Tenant/Work/plan scoped | Actor/delegation, installation/version, idempotency key, dispatch, provider result, readback and reconciliation |
| PublicationDecision / AuditEvent | Appropriate operator/tenant scope | Actor, exact version/diff, decision, reason, time and immutable evidence refs |

The manifest should cover:

- Stable identity, publisher and release/version provenance.
- Artifact kind and supported operating environment.
- Protocol/transport versions and tested host compatibility.
- Remote endpoint or approved immutable package/image reference.
- Authentication method and supported authorization-server/resource metadata.
- Required account types, resource scopes, permitted operations and managed credential-reference type.
- Tool/resource/prompt inventory and schema/descriptor digest.
- Read/write/destructive/external communication behavior as declared metadata plus separately reviewed policy classification.
- Capability mappings, required approval policy and verification/readback method.
- Network destinations, data categories, retention/region constraints where relevant, and dependency requirements.
- Health/readiness probes, retry/idempotency semantics, limits and measured compatibility evidence.
- Support, documentation, changelog, deprecation and update policy.

Never store raw secrets, tenant tokens, private account identifiers or installation payloads in the global manifest. A manifest can describe a required credential type; its usable reference belongs to the authorized installation/account boundary.

Use stable namespaced identifiers to prevent collisions between identically named tools. Discovery labels are presentation fields. Invocation resolves the exact server/version/tool identity and schema.

## Lifecycle and readiness rules

### Catalogue publication

Proposed catalogue lifecycle: draft → submitted → under review → approved → published → deprecated or withdrawn. Rejected/quarantined versions retain an accountable decision record. Exact state names should follow the selected registry contract.

Publishing makes a version discoverable to its permitted audience. It does not install it into a tenant, issue a grant, validate a tenant account or approve an action.

### Tenant installation

Preserve the existing state machine and extend it compatibly:

| Existing state / transition | Required evidence |
|---|---|
| initiated | Idempotent installation request, permitted catalogue version, verified actor and tenant |
| identity_required | Verified host/user/service identity binding; no trust in unverified form fields |
| workspace_required | Active membership and allowed workspace selection |
| consent_required | Exact client/account/scopes/purpose presented to an authorized consenting actor |
| binding | Valid versioned configuration, managed account reference, scoped grant and dependency ownership |
| hydrating | Actual required extraction/readiness job dispatched and correlated |
| active | Type-specific readiness evidence valid for this installation and version |
| degraded | A previously ready prerequisite fails or becomes stale; actionable diagnosis |
| revoked | Applicable consent/grant revoked; consumers denied within the documented enforcement window |
| failed | Recoverable or terminal failure with ownership, safe retry rules and preserved evidence |

For installation kinds without ingestion, replace the hydration requirement through an explicit versioned readiness contract. For example, a remote read capability may require authenticated discovery, schema validation, account/grant resolution and a bounded authorized read probe. Its UI should say what was checked rather than claiming an extract occurred.

Hydration completion must bind an authenticated producing service to installation, tenant/workspace, account/connection, requested entity slice, job/batch, source result and outcome. Verify referenced evidence server-side. A nonempty string is not sufficient.

Use optimistic concurrency or compare-and-set state transitions. Duplicate callbacks return the established result. An event for an old installation attempt or superseded version cannot activate a new one.

### Effective availability

Compute availability as a structured decision using current catalogue exposure, eligible installation/version, entitlement where applicable, active identity/membership, client/resource grants, actual account binding, runtime readiness, policy and execution constraints.

Return reasons and the observed versions/times of those inputs. Do not make the browser reconstruct policy from separate green badges.

Separate global service health from tenant readiness and individual invocation success. One healthy Pool backend cannot prove that every installed tool is healthy. Cache policy and health independently with documented freshness and invalidation behavior.

## Consent, grants and managed connections

Treat three authorization relationships explicitly:

1. **Product identity:** who the person or workload is and which tenant/workspace memberships are active.
2. **Inbound Spine Network access:** what a specific external client may request from Spine on behalf of that principal.
3. **Downstream provider access:** which managed account/resource/capability the approved action may use.

A token for one audience cannot be passed through as a credential for another. A product session must not automatically become an external-host tool grant. Reusing a managed provider connection still requires the specific client's permitted consent and resource scope.

The grant record should support principal type, initiating/delegated actor, client/host identity, tenant/workspace, provider account, allowed capability/tool versions or constrained version policy, resource filters, operations, expiry and revocation. Resolve current authority at discovery where required and again at invocation.

Use exact allowlisted return destinations and bound authorization state. The selected OAuth flow must bind issuer, client, redirect URI, resource/audience, scopes and current membership. Authenticate completion callbacks and prevent replay.

Expose managed credential references and connection status in the UI; never request raw provider tokens in ordinary Marketplace or Twin forms. Renew/reconnect through the existing connection owner. Unsupported providers remain unavailable until an approved adapter and credential-custody model exist.

The MCP Connector source contains an explicit external OAuth feature gate. Preserve that deliberate gate until verified membership consent, grant enforcement and host conformance pass. A public catalogue page is not a reason to enable public authorization automatically.

Revocation must cover discovery, new calls, queued work, long-lived subscriptions and relevant caches. Recheck before dispatch. Already accepted external actions can have an uncertain or completed outcome; retain evidence and reconcile them instead of reporting guaranteed reversal.

## Governed invocation and evidence

Human, Twin, workflow and external-host calls must converge on the same capability/authorization semantics.

| Stage | Owner | Required behavior |
|---|---|---|
| Discover | Catalogue + access authority | Return currently permitted metadata; no tenant leakage |
| Resolve | Capability owner | Pin installation/server/tool version, account, target and schema |
| Prepare | Govern/capability handler | Freeze canonical inputs, expected outcome, risk, constraints and verification |
| Authorize | Govern + current grant authority | Required exact-version approval or valid bounded policy authorization |
| Dispatch | Hermes / approved adapter | Recheck authority and freshness; use allowed managed connection/egress |
| Observe | Executor/provider evidence owner | Track request/attempt and source response; distinguish accepted from completed |
| Verify | Readback/reconciliation owner | Compare authoritative source result with expected outcome |
| Promote | Approved canonical writer | Apply authorized Work/business outcome with provenance |
| Refresh | Projection/continuity | Update Human/Twin views and resumable Work |

Read-only calls may execute under a valid bounded grant and policy without a new approval prompt. Material writes, communications, destructive operations and policy-sensitive actions use the applicable explicit approval. The tool's own readOnlyHint or destructiveHint cannot decide that policy.

Unknown provider outcome requires readback or manual resolution before unsafe retry. Use idempotency where the provider/adapter supports it and record attempt identity; do not promise universal exactly-once external execution.

Long-running operations need durable Work/attempt state, progress, cancellation semantics and timeout handling. Protocol extensions for asynchronous tasks are adopted only after client/server support is proven. Application Work state remains authoritative across host reconnects.

Bind receipts to actor/delegation, tenant/workspace, Work, installation/version, plan/digest, execution attempt, target and reconciliation. Avoid the same mistake identified in Twin persistence: a supplied receipt ID cannot independently mark a business operation complete.

## Protocol, trust and supply-chain work

### Version and host conformance

The inspected MCP transport declares 2025-03-26. The official 2026-07-28 release is published and changes core request handling and authorization expectations. Plan a compatibility matrix and migration decision; updating a version string does not establish conformance. [Official release](https://blog.modelcontextprotocol.io/posts/2026-07-28/).

For the 2026-07-28 transport, the official specification uses request-scoped POST handling and removes the prior GET stream/protocol-session model. Test the selected version's metadata, response, error and cancellation rules independently of legacy support. [Streamable HTTP specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http).

The current authorization specification favors Client ID Metadata Documents and retains Dynamic Client Registration for compatibility. Choose and test the registration/discovery flow supported by each target host; do not assume the existing DCR handler completes modern host integration. [Authorization specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).

Maintain a matrix of server version, protocol revision, transport, identity/grant flow, client/host version, tools/resources/prompts support, streaming/task behavior and tested date. Label untested combinations honestly. Do not claim every host named in a README is supported.

### Enforced controls

MCP tool annotations describe intent and risk but are not a security boundary. Independently classify operations, enforce grants and target policy, and treat tool output as untrusted input to the model. [Official annotation guidance](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/).

Enforce network destinations, safe URL/redirect resolution, sensitive-address restrictions and credential audience checks at the actual egress owner. Authenticate callbacks, validate schemas and bound payloads. These controls address the protocol's documented proxy/SSRF/token-handling risks. [MCP security guidance](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices).

A newly discovered remote server is not automatically executable. Reject arbitrary browser-supplied endpoints, unchecked redirect destinations and installation-time package commands. A stdio package needs an approved isolated host/adapter, pinned artifact and explicit file/network/tool permissions; it cannot run inside a browser or be assumed compatible with a Worker deployment.

Do not treat tools/list, resources/read, prompt retrieval or server descriptions as inherently harmless. They can expose sensitive context or contain hostile instructions. Apply resource ACLs, payload limits, provenance and purpose boundaries to discovery and reads as well as writes.

Display trust labels with their evidence: publisher identity checked, version reviewed, schema validated, compatibility tested, or runtime probe passed on a specified date. Avoid an absolute safe/verified badge that conflates these checks.

### Update and rollback policy

Pin installed versions and descriptor/schema digests. A server that mutates tool behavior or schema under the same advertised version creates drift requiring evaluation; do not silently accept expanded operations.

An upgrade review compares tools, descriptions, schemas, required scopes, egress destinations, dependencies, data handling, verification semantics and host compatibility. Expanded privilege or materially changed behavior requires the applicable new consent and policy review. Existing approvals stay bound to their original plan/version.

Canary a reviewed update in an authorized environment/tenant, retain the prior approved version and verify rollback. A withdrawn or quarantined version cannot be revived merely because it is the previous version.

Deprecation provides an owner, affected installations, migration path and deadline. Withdrawal/quarantine can block new dispatch immediately under operator policy; handle queued and in-flight work explicitly and preserve audit evidence.

## External distribution of Spine Network

Run two related tracks with separate release evidence:

| Track | Outcome | Gate |
|---|---|---|
| Capabilities into Spine Workspace | A tenant discovers and activates an approved server/connector/capability | Correct installation, grants, runtime readiness and governed Work outcome |
| Spine Network into AI hosts | An external host can use permitted Spine tools/resources/context | Tested protocol/auth flow, current grants, safe execution and host-specific readiness |

The public MCP Registry is a metadata distribution source. Its official documentation currently describes preview status and namespace verification, while delegating code/security scanning to the wider ecosystem. Imported records should therefore enter a review queue; a Registry listing is not a tenant grant or runtime certification. [MCP Registry](https://modelcontextprotocol.io/registry/about).

Prepare the outbound release package only after endpoint ownership is proven: correct product/publisher identity, endpoint and transport, resource/authorization metadata, versioned manifest, public capability descriptions, least-privilege scope descriptions, documentation, support/privacy links, working reconnect/revocation journeys and conformance evidence.

Maintain a distribution record per host/directory with submission status, submitted version, required review evidence, tested client version and last verified date. Existing ChatGPT, Claude or other host descriptors are inputs to this process, not proof of approval, discoverability or compatibility.

Use the official requirements for the selected host at implementation time. Private development registration, manual connection, public directory publication and host marketplace acceptance are separate milestones. Do not publish private tenant metadata, promise listing acceptance or enable an external channel merely because its configuration snippet can be generated.

### Initial host track: private ChatGPT pilot, then public distribution

Carry forward the earlier strategy's ChatGPT-first pilot priority, subject to the actual account/workspace policy and a proven supported protocol combination. Use the same governed Spine Network backend as the Workbench and other hosts; package skills/presentation as adapters over that backend.

Current OpenAI guidance supports testing the MCP server and then the complete plugin, retaining positive, negative and follow-up evaluation cases. Make this private/custom-connection proof part of the early vertical slice. [Connect and test a plugin](https://developers.openai.com/plugins/deploy/connect-chatgpt).

Public distribution has separate publisher/domain verification, server setup, review and publication steps. Prepare a dedicated review tenant with sample data and keep private credentials out of the package. Host review must not block a working private pilot. [Upload and submit a plugin](https://developers.openai.com/plugins/deploy/submission).

Expose coherent lifecycle operations: workspace briefing, entity lookup, evidence timeline, active risks/Work, action preparation, approval request, execution/reconciliation status and continuation into Workbench. These are proposed semantic groups; reuse the current ratified tool names instead of publishing new names from this document automatically.

A skill can teach a workflow, while the server enforces data, permission and execution rules. The plugin, generic MCP endpoint and Workbench must share identity resolution, capability definitions, policy, lifecycle envelopes, telemetry and outcomes.

## Delivery plan and dependency order

Use gates rather than speculative calendar promises. Phase 0 establishes the active code and deployment owners needed for credible scheduling.

| Phase | Work packages | Responsible role | Exit evidence |
|---|---|---|---|
| 0 — establish truth | Route/binding audit; select catalogue owner and host adapter; reconcile provider/identity assumptions; classify fixture/static data; define supported protocol matrix and private pilot | Platform architect with access/runtime owners | Checked-in service map, active environment evidence, contract inventory and prioritized gap list |
| 1 — authoritative discovery | Versioned catalogue, namespace/tool identity, listing/detail UI, audience filtering, honest availability and Workbench metadata | Catalogue/API and frontend owners | A real approved listing appears with the same version/tool definitions in Platform and authorized Workbench discovery |
| 2 — tenant activation | Existing installation lifecycle, connection selection, consent/grants, guarded readiness callbacks, type-specific checks and idempotent transitions | Installation, One Access and connector owners | A permitted tenant reaches Ready with evidence; wrong tenant/scope cannot activate or invoke |
| 3 — one complete Work proof | Cross-tool customer commitment context, private host/Workbench continuity, exact plan, required approval, execution, source readback, reconciliation, canonical outcome, audit and revocation | Govern/Hermes/Workbench owners | Repeatable customer-zero journey with negative cases; no unsupported success state |
| 4 — operator publication and updates | Publisher review, version diffs, exposure policy, canary/rollback, deprecation, quarantine and support diagnostics | Platform Console and One Access Console owners | An update and a withdrawal exercise preserve grants, approvals and in-flight outcome integrity |
| 5 — public host distribution | Expand the proven private host integration into reviewed public release metadata, reconnect/revocation UX, release package and submission readiness | Spine Network/access/release owners | Selected public channel passes its required review gates before broader expansion |
| 6 — scale and commercial extensions | Additional approved listings, private namespaces, measured quotas/costs, publisher operations and optional commercial settlement | Product/platform operations | Scale decisions based on measured adoption, reliability, support and unit usage |

Critical dependencies:

- Installation readiness depends on authoritative version identity, current grants and the selected managed connection contract.
- Governed execution depends on capability mapping and reliable target/readback semantics.
- Public host rollout depends on verified grant integration and protocol compatibility, not only a working product login.
- Catalogue expansion depends on repeatable publisher/update/quarantine operations.
- Revenue/publisher settlement depends on accurate metering, commercial policy and actual demand.

### Prioritized engineering backlog

| Priority | Item | Acceptance |
|---|---|---|
| P0 | Prove public endpoint and active identity/grant ownership | Route, issuer/resource, memberships and capability denial verified in the selected environment |
| P0 | Resolve client/Gateway contract mismatch | Each visible operation has a typed end-to-end route and honest failure behavior |
| P0 | Close installation authorization and hydration evidence gaps | Direct/forged transitions and foreign/unknown job references cannot activate an installation |
| P0 | Replace fixture/static runtime status | Connection/readiness labels trace to current evidence or explicit unknown/configured state |
| P0 | Separate installation kinds/readiness contracts | Non-ingesting MCP installs do not need fake hydration; connector installs retain real extraction gates |
| P0 | Bind tool versions, grants and approved plans | Changed tool/input/target cannot reuse stale authorization |
| P0 | Complete source readback/reconciliation/revocation proof | Provider acceptance alone cannot close Work; revoked rights prevent new execution |
| P1 | Publisher/release review and version diff | Material changes trigger review/re-consent and scoped rollout |
| P1 | Operator pause/quarantine and incident handling | New calls stop; queued/in-flight states remain explicit and attributable |
| P1 | Selected-host conformance and distribution package | Actual tested compatibility and authority evidence |
| P2 | Broader catalogue, private publisher workflow and commercial extensions | Builds on the proven contracts and measured operating capacity |

Do not spend the first implementation milestone expanding listing count, adding ornamental ratings or rebuilding login. The release value comes from a capability that works under the right authority and produces a verifiable outcome.

## Customer-zero proof and launch gates

Select an already approved server/adapter and provider accounts available in an authorized test tenant. The proof should use one customer commitment Work scenario, real context from at least two relevant source systems, and the smallest tool set needed for a permitted reversible action and source readback. Choose providers after the binding audit; named example vendors are not evidence of active connections. If only one source is available, label the cross-tool lifecycle gate pending.

The journey:

1. Sign in and select the permitted tenant/workspace.
2. Discover a real listing and inspect its exact version, tools, requested scopes, data boundaries and expected outcome.
3. Install or resume installation; select the correct managed account and complete applicable consent.
4. Verify type-specific readiness from actual evidence, then combine authorized context from the two sources around the same resolved entity/commitment.
5. From Human or Twin Workbench, prepare a bounded action against a real permitted target and review the exact plan.
6. Obtain the required approval, execute through the approved adapter, read back the source and reconcile.
7. Observe the same canonical Work outcome and audit evidence in Platform, Human and Twin projections; continue the same Work through the authorized private host when that pilot is enabled.
8. Revoke the relevant grant; verify new discovery/calls/queued dispatch honor revocation. Inspect an unknown-outcome case without blind retry.
9. Exercise a reviewed version update or rollback in the test environment, proving that older approvals cannot silently authorize changed behavior.

If external mutation authorization is absent, complete the read and denial stages and mark the write/reconciliation gate pending. Do not call the full launch proof complete.

| Gate | Required test/evidence |
|---|---|
| M01 — catalogue truth | Published listing/version exists at the authoritative owner; static data cannot impersonate health |
| M02 — audience isolation | Private entries and tenant installation/account/grant metadata do not leak through search, counts, caches or errors |
| M03 — authority | Forged tenant/header/client fields, wrong membership, wrong audience and expired grants fail closed |
| M04 — installation transitions | Unauthorized or out-of-order transition, replayed callback and foreign hydration reference cannot reach Ready |
| M05 — per-kind readiness | The right checks run for remote MCP, managed connector and deployable package kinds |
| M06 — schema/version drift | Tool changes are detected; version pinning and changed privilege require the applicable review |
| M07 — exact plan | Modified inputs, target/account, recipient or tool version invalidate the old approval |
| M08 — execution integrity | Duplicate/timeout/cancellation behavior preserves evidence and avoids unsafe duplicate effects |
| M09 — verified outcome | Source readback and reconciliation bind to the correct Work/plan/attempt; receipt text alone cannot complete |
| M10 — revocation | Discovery, invocation, queued work and subscriptions enforce revoked access within the documented window |
| M11 — untrusted content/egress | Tool metadata/results cannot widen authority; prohibited endpoints and redirects are denied |
| M12 — operator scope | Tenant admins cannot publish globally or inspect other tenants; privileged operations are attributable |
| M13 — update/quarantine | Canary/rollback/withdrawal preserves version and evidence integrity; in-flight state remains accurate |
| M14 — host compatibility | Selected client/protocol/auth combination passes real discovery, invocation, denial, renewal and revocation cases |
| M15 — product usability | Install/request/resume/error journeys work without hidden backend assumptions or secret-entry shortcuts |

Run contract, authority, lifecycle and integration tests that address these risks. Reuse current repository suites and CI. Build/type checks are necessary but do not substitute for the authority and outcome proof. Broaden testing only to satisfy an existing gate or resolve a concrete remaining risk.

## Operations, analytics and commercial model

Assign an operational owner to every published listing and installation. Maintain health observations, dependency status, affected tenants, supported version, incident history and escalation path. Operator actions must specify whether they block new installs, new calls, a version, a publisher or a particular tenant binding.

Use governed lifecycle outcomes completed per active Workspace per week as the primary value measure. Count a qualifying outcome only once, after its defined decision/action/evidence and reconciliation conditions are met. Track source/lifecycle coverage and repeated use alongside the count; calls, installs and nodes are supporting activity measures.

Measure:

- Listing-to-install/request conversion and reasons for blocked setup.
- Time to first Ready installation and first verified Work outcome.
- Invocation success, source reconciliation mismatch and unknown-outcome rate.
- Grant denials, expired scope, renewal/reconnect failures and revocation enforcement delay.
- Source/readback latency, model/tool usage where measured, error budgets and support effort.
- Version adoption, drift, rollback and deprecated-installation exposure.

Define the event schema and denominator for each metric. Count retries separately from business operations. Tenant reports use authorized tenant data; cross-tenant aggregates require the appropriate internal purpose and privacy handling.

Meter at trusted runtime boundaries using invocation/attempt/installation references. Use provider-reported costs when available; label estimates and missing data. Do not fabricate active install counts, downloads, ratings, savings or AI productivity scores.

Commercial packaging can combine the platform subscription, allowed capability tiers, active managed connections, usage quotas and enterprise support/private catalogue features. Separate commercial entitlement from access authorization: purchasing a capability never grants access to a provider account or business record.

Keep publisher revenue share/settlement outside the initial MVP until ownership, support, metering, dispute handling and commercial terms are defined. This plan makes no price or revenue forecast.

## Decisions to settle in Phase 0

These decisions are implementation dependencies, not requests to stop the planning work.

| Decision | Recommended default | Evidence needed before commitment |
|---|---|---|
| Catalogue owner | Extend the existing authoritative platform/capability registry | Current storage/API/release ownership and ability to support immutable versions |
| Public MCP endpoint | One deliberate Spine Network authority contract with explicit compatibility adapters | DNS/routes, selected CI target, bindings and real host behavior across both existing implementations |
| Identity provider | Preserve the current verified Neon Auth product path | Active session/issuer/membership and grant contracts in the selected environment |
| Installation owner | Extend marketplace-installation | Typed lifecycle, per-kind requirements, route/actor guards and callback proof |
| Provider credentials | Existing managed host/connector custody | Supported connection flow and account/resource scope evidence |
| First proof | Existing approved adapter and smallest useful Work scenario | Real test-tenant binding, capability schema, target and reliable readback |
| Protocol support | Explicit tested version matrix and staged migration | Current SDK/transport behavior and selected-host conformance |
| Update policy | Pin versions; review material drift; canary and reversible rollout | Descriptor/digest support and old/new compatibility |

The first review package should contain the ownership/service map, authoritative listing and installation contracts, scope/consent model, exact proof scenario, launch-gate results, preview and rollout/rollback plan. It must distinguish implemented and verified, implemented but environment-blocked, and proposed work.

## Evidence and companion documents

### Product and adjacent build specifications

- [Spine Workspace, Plugin Marketplace and MCP Marketplace Strategy](https://chatgpt.com/library?file_id=libfile_bd9659948db081918d9b856cb81b6377&account_id=personal): product/channel hierarchy, customer commitment continuity, Connected Tray, shared backend, private-first distribution and outcome metric. Its historical roadmap dates and targets are planning inputs, not evidence of completed releases.

- [Platform build prompt](https://chatgpt.com/library?file_id=libfile_341c5dd804f88191b06ace386f4f2a41&account_id=personal): shared Platform Board/Console and service mapping. Use the subsequent One Access correction for current identity/provider ownership.
- [One Access build prompt](https://chatgpt.com/library?file_id=libfile_d1849e000ef881918f7b1fcc46e187bb&account_id=personal): identity, memberships, host/client grants and access-operator boundaries.
- Companion deliverable: SpineWorkspace_Twin_Workbench_Build_Prompt.md, version 1.0, prepared with this plan. Defines the consuming Workbench, shared Work, Canvas and verified completion requirements.

### Commit-pinned repository evidence

| Finding / owner | Source |
|---|---|
| Internal Pool boundary and lifecycle | [mcp-pool/README.md](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-pool/README.md) |
| Public connector/OAuth implementation | [mcp-connector/src/index.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/index.ts) |
| Current transport implementation | [mcp-transport.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/mcp-transport.ts) |
| Other host adapter and compatibility surfaces | [mcp-servers/src/index.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/mcp-servers/src/index.ts) |
| Identity versus capability-grant boundary | [NEON_AUTH_BOUNDARY.md](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/mcp-servers/NEON_AUTH_BOUNDARY.md) |
| Installation lifecycle and hydration evidence seam | [marketplace-installation/src/index.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/marketplace-installation/src/index.ts) |
| Gateway service routes and installation routing | [gateway/src/index.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/index.ts) |
| Public API catalogue | [platform-catalog.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/platform-catalog.ts) |
| Legacy-style plugin distribution handlers | [ai-plugin-marketplace.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/ai-plugin-marketplace.ts) |
| Frontend MCP client route expectations | [platform/lib/services/mcp.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/lib/services/mcp.ts) |
| Static server declarations | [mcp-server-registry.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/lib/mcp-server-registry.ts) |
| Tenant marketplace local data imports | [Platform marketplace page](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/app/%28shell%29/marketplace/page.tsx) |
| Access-console fixtures | [one-access-console/components/marketplace.tsx](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/one-access-console/components/marketplace.tsx) |
| Pool evidence and declared host statuses | [workbench-mcp-pool.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/workbench-mcp-pool.ts) |

Public protocol and Registry references are linked at the specific claims in the protocol and external distribution sections. Recheck the applicable host/protocol documentation before implementation or external submission.

## Source documents and consolidation notes

This component is reorganized from the complete source specifications below. The latest instruction requiring infrastructure configuration overrides older provider-specific implementation wording. The early Platform identity assumption is aligned with the later verified One Access baseline. Original source numbering has been removed from headings; stable page, operation and acceptance identifiers are retained.

- [MCP Marketplace](https://chatgpt.com/library?file_id=libfile_a6204fcd36fc8191b2a8521f79dab589&account_id=personal)
