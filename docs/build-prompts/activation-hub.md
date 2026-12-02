# Spine Workspace Activation Hub Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-platform` owns customer Activation Hub setup and readiness UI. Existing standalone activation pages should be consolidated or redirected to this canonical route after equivalent behavior is verified. Cloudflare service owners provide activation evidence; access UI lives in supporting apps and useful Work continues in the standalone Lovable Workbench.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build and deliver Activation Hub through Vercel. Cloudflare activation and service owners supply the actual prerequisite/readiness evidence. The complete proof must cover Vercel setup/access, Lovable Workbench context, and Cloudflare approval/execution/readback/continuity under one verified identity and Work lineage.

Edition: consolidated component documentation  
Company: Spine InnovTech Private Limited  
Implementation identifier: SpineWorkspace  
Status: build specification derived from the prompts already supplied

## Purpose and implementation scope

Build resumable, evidence-backed activation shared by onboarding, Platform and connector/MCP setup. Show desired, active and observed state separately, including partial readiness, failures, revoked prerequisites and recovery. Use the existing lifecycle services and deployment configuration.

## Mandatory shared instructions

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), and the relevant rows of the [service map](service-map.md) with this document. This document is the complete component specification; shared files define cross-component obligations.

Follow the selected Lovable/Vercel/Cloudflare allocation in [Final stack](final-stack.md). Keep origins, service bindings, identities, stores and credential references in validated configuration and approved adapters. Vendor names in inherited source evidence describe that snapshot; the latest stack decision defines the target application/service allocation. Preserve the verified runtime until the corresponding reviewed cutover is complete; a setting change alone does not migrate identity or data.

Implement this document's owning surface. Neighboring surfaces and their journeys describe integration dependencies and shared acceptance conditions; follow their linked owner documents for their UI. Reuse existing authority, state writers, contracts and design-system components.

Source facts retain their original evidence scope. Reconcile routes, bindings and schemas with the implementation checkout, and distinguish source presence, configured environment and verified runtime. A desired route or directory is not evidence of a deployed service.

## Integration Manager, Spine Tools and Continuity Bridge handoffs

Add separate checks for the verified host binding, supported inventory adapter, exact provider account, effective consumer/resource grant, capability/schema compatibility, public tool profile, required source intake, target storage permission and continuity delivery/resume support. Use [Integration Manager](integration-manager.md) records and actual service evidence; discovered assets are not activated routes.

Report partial readiness by dimension. A successful login, callback, `tools/list`, queue receipt or prepared context record cannot establish the whole environment as ready. For [Spine Tools](spine-tools-mcp.md), verify useful permitted context and the human approval continuation. For [Continuity Bridge](continuity-bridge-mcp.md), verify the actual delivery/return adapter and same-Work resume under current authority.

The first complete activation proof is one host using a real eligible capability, completing required exact-plan approval, execution/readback/reconciliation and resuming the same Work. Optional cross-host transfer remains blocked until the target binding, authority and adapter pass. Configuration versions and evidence timestamps must remain linked throughout resumable activation.

## Copy-ready implementation instruction

Act as the responsible product engineer and systems architect for this component. Read the applicable repository instructions and the three shared documents linked above. Inspect the current implementation and produce a page/operation-to-service map before changing ownership. Implement the requirements below using the existing design system, typed adapters, verified identity and authorized service contracts. Keep source evidence separate from desired and runtime-verified state.

Resolve infrastructure through trusted configuration and approved adapters. Keep credentials and privileged service resolution on the server. Derive tenant, Workspace, principal, account/resource scope and grants from verified authority. Preserve the common Human/Twin context, exact-plan governance, provider readback and reconciliation boundaries. Use explicit unavailable or blocked states when a dependency is missing.

Complete the component's bounded end-to-end proof, relevant acceptance gates and a reviewable preview. Deliver implementation changes, configuration/schema compatibility decisions, the exact service map, meaningful verification evidence and remaining dependencies. Follow the existing release process; implementation scope does not itself establish production rollout, secret rotation, external messaging or new customer consent.

## Activation ownership and operation contract

Activation Hub reconciles desired configuration with evidence of achieved state. It uses the existing identity, connection, configuration, routing, hydration, projection and verification owners. A failed or missing prerequisite remains visible with a supported next action. A retry reuses the run and its relevant versions; it cannot manufacture a successful stage or silently broaden permission.

| Stage | Authoritative dependency | Required evidence |
|---|---|---|
| Identity and Workspace | One Auth and One Access | Verified principal, membership and selected context |
| Discovery and selection | Integration Manager and catalogues | Eligible accounts/capabilities and provenance |
| Consent and binding | One Access and approved managed/host flow | Current grant, account and binding |
| Configuration validation | Configuration Manager and registry owners | Compatible version, validation and required authority |
| Connection and routing | Managed Connectors and Capability Manager | Exact usable account/route for the capability |
| Hydration and mapping | Loader/Pipeline and canonical writer | Accepted source evidence, mapping result and recoverable progress |
| Projection | Projection Engine | Authorized SharedWorkbench with coverage and freshness |
| Verification | Existing activation/readiness owner | Dated criteria, dependencies, blockers and usable subset |

Each stage retains run/step IDs, configuration and binding versions, prerequisites, correlation, timestamps, result/evidence, error classification and authorized retry/rollback. Connected, executable, ingestible and persistent remain independent observations. A user can return to the same run from onboarding, Platform, the marketplace or Workbench.

## Activation Hub — /activation, /activation/runs/:id

Implement resumable activation backed by the existing lifecycle service.

Represent identity/workspace resolution, discovery, selection, consent, configuration validation, connection activation, routing, required channel bindings, hydration, projection generation, verification, and readiness.

Show each step's state, prerequisites, timestamps, actionable error, output/evidence, and authorized recovery action. Support partial, degraded, failed, revoked, rollback-required, and active outcomes.

A user should be able to leave and return to the same activation run. Retry the failed authorized step through an idempotent command rather than restarting everything.

Report readiness only when required connections, routes, persistence, projection, and health criteria are actually met. Partial readiness should identify which work is usable and what remains blocked.

Ordinary external users must not be asked to provision Cloudflare, Vercel, a database, or model infrastructure. Spine InnovTech supplies the managed platform.

## Configuration & Activation — /configuration, /activation

Inspect platform/environment configuration, tenant compilation results, version drift, failed activation steps, dependency failures, and rollback state.

Operators can diagnose and invoke authorized recovery. The Console must use the same configuration and activation services as the Board.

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

## State ownership, persistence and propagation

A service map must identify the writer and the physical persistence binding separately. A frontend table name, a DB binding called DB, or a cached read model is insufficient evidence of ownership.

| State class | Required authority | Persistence / mapping requirement |
|---|---|---|
| Identity and authentication | Configured verified identity provider and session integration (Neon Auth at the inspected baseline) | Record identity/session authority and revocation path; do not store host/provider credentials in application identity records. |
| Membership, grants and access policy | Existing tenants/access/admin/One Access responsibilities, resolved per operation | Name the authoritative membership/policy store and evaluator; explain any compatibility cache or duplicate resolver. |
| Configuration, activation and installation | Their existing owning modules/services | Record draft/active version stores, activation checkpoints, install records and commit semantics. The inspected activation handler writes workspace_activations through its DB dependency; resolve the actual environment binding. |
| Canonical entities, Work, provenance and published organizational memory | Authorized canonical writer and Spine | Accepted target is Neon-backed canonical truth. Verify the actual writer, schema/table and environment binding; report divergence rather than silently creating another truth store. |
| Operational runs, cursors, leases, attempts and reconciliation | The owning orchestrator/sync/pipeline/runtime | D1 or another existing operational store as actually configured; operational status alone cannot publish canonical business truth. |
| Documents, snapshots and evidence blobs | Existing file/store/knowledge owner with scoped metadata access | R2/artifact bindings as configured; object references inherit authorization, retention and deletion requirements. |
| Derived projections, query caches and subscriptions | Projection/read-model owners | KV/Redis/other existing cache only where configured; record invalidation, freshness, scope and reconstruction source. |
| Provider credentials and external effects | Managed host/provider custodian plus authorized execution adapter | Platform holds authorized references and redacted metadata; provider readback establishes observed external state. |

For each mutation, record the transaction boundary and what happens if state commits but event publication fails. Use the existing durable event/outbox mechanism where available; otherwise specify the precise missing recovery mechanism. Define deduplication, consumer idempotency, ordering/version rules, replay authority, retry limits, dead-letter/quarantine ownership and correlation.

Use existing event contracts. Labels such as connection changed, configuration activated, approval decided, execution reconciled and memory published below describe semantics; they do not assert that identically named topics already exist. Events need enough scoped identity, resource/version, causation, command/run and provenance context for authorized consumers. An event payload's tenant field is not independent proof of authorization.

A command acceptance response is not necessarily its final outcome. Define each operation's acknowledgement, pending state, completion condition, possible unknown outcome, readback contract and targeted projection invalidation. On permission or tenant changes, invalidate protected caches and subscriptions and recheck queued/in-flight execution authority.

## Required end-to-end service traces

Prove these traces with the existing contracts and a current, authorized environment. A trace must show the app adapter, authenticated entry, every material owner boundary, persistence, asynchronous work, evidence and final UI state.

**Trace A — Connection to usable Workbench**

1. Board connection flow enters the existing authenticated connection/installation API.
2. Connector/managed host resolves provider consent and records scoped connection references; credential custody stays with the host/provider.
3. Configuration compilation and runtime binding resolution select declared, permitted routes and pin the active configuration/manifest version.
4. Activation coordinates the required installation, sync and hydration steps. Loader/normalizer/pipeline perform their assigned work; the authorized canonical writer records accepted state in Spine.
5. Readiness evaluates authorization, runtime availability, source freshness, coverage and capability dependencies separately.
6. Canonical projection composition publishes the resulting allowed actions and coverage to both Workbench modes. Board receives the activation evidence and targeted refresh.
7. Revocation or later failed readiness changes eligibility and invalidates dependent views; an old connection badge cannot keep an action enabled.

**Trace B — Human/Twin proposal to verified external outcome**

1. Human or Twin submits business intent to the existing Workbench capability/proposal handler with scoped Work/context references.
2. The server selects the eligible capability and managed route, validates inputs and freezes plan, policy, configuration, target and idempotency references.
3. Govern evaluates applicable policy and records the exact authorized decision. Required human approval is bound to the frozen plan.
4. Hermes/approved runtime verifies current authority and executes through the authorized managed adapter; the browser never chooses an arbitrary provider endpoint.
5. Record effect receipt, provider readback and reconciliation. Timeouts with unknown provider state enter reconciliation rather than an unconditional retry.
6. If the verified result changes canonical business state, the approved pipeline/writer publishes that state with provenance. Execution bookkeeping alone does not do so.
7. Projection/continuity invalidation refreshes the same Work, approval and outcome in Board, Human Workbench, Twin Workbench and authorized Console diagnostics.

**Trace C — Memory candidate to published organizational memory**

1. Knowledge/session/context intake creates a scoped candidate with source evidence and a stable revision.
2. Triage classifies and stages the candidate; the published-memory read contract excludes unpromoted candidates.
3. The authorized reviewer and Govern bind the review outcome to that candidate revision, permitted scope and policy.
4. Pipeline validates the promotion, resolves conflicts and sends it to the canonical writer.
5. Spine records the publication and provenance. Knowledge/projection/continuity consumers update their authorized published-memory view.
6. The review UI shows the publication reference and resulting version. An approval without successful publication remains pending publication or failed, with recoverable evidence.

## Fixtures, previews, and honest implementation status

Use real existing APIs when available. Do not enable fake sessions, mock authentication, generated tenant records, or hidden fallback data in the production experience.

Component fixtures and mocked contract tests may exist only in clearly isolated development/test contexts. They must not activate provider actions, create a bypass around One Auth, or become a fallback when live requests fail.

A frontend-only environment may display a designed empty or “service unavailable” state while its adapter is incomplete. Include the specific missing integration in the handoff. Do not present that screen as successfully integrated.

Do not seed invented customers, usage, revenue, connection health, invoices, agent activity, or completed runs into the live UI.

Use real logos/assets already provided or neutral labeled provider icons. Do not fabricate product screenshots or customer proof.

Persist authoritative records through their owning backend. Local storage is appropriate only for non-sensitive presentation preferences allowed by project policy; it is not a database for connections, permissions, approvals, activation, Work, or organizational memory.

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
