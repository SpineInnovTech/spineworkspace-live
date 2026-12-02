# Integration Manager — Complete Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-platform` owns the canonical customer Integration Manager module. `spineworkspace-support-apps` owns separately authorized console views; `spineworkspace-services` owns lifecycle, registry and connection operations. Do not create a fifth Integration Manager repository or duplicate its customer UI inside the supporting-apps project.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build Integration Manager within the Vercel Platform application, with separately authorized Vercel Platform Console diagnostics. Its authoritative connection/registry/lifecycle operations run through Cloudflare owners. The Lovable Workbench consumes permitted connection/readiness/action information through those shared contracts; it does not maintain a second connection registry.

## Mission and implementation context

Build Integration Manager as the shared control plane for the connected estate of Spine Workspace. It must explain which hosts and provider accounts are connected, who owns each connection, which consumers may use it, what operations are eligible, what data may enter Spine, and why an operation is ready, blocked, stale or awaiting recovery. It coordinates lifecycle and produces permission-filtered operational views over the existing owners.

Read this document with [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), [Service map](service-map.md), [Spine Tools MCP](spine-tools-mcp.md), [Continuity Bridge](continuity-bridge-mcp.md) and [Managed Connectors](managed-connectors.md). Apply the user's instruction to select infrastructure through validated configuration and approved adapters. Build the product contracts and orchestration; integrate established infrastructure capabilities instead of creating another identity provider, token-refresh engine, queue, secret store or canonical database.

This is an implementation specification grounded in repository commit `94e93a1e124790dd3226dec4278fc0b074cb1b54`. Source presence, deployment configuration and successful runtime behavior are separate evidence classes. The target UI and operation identifiers below are proposed contracts; they are not claims that those routes already work in production.

The first proof is one authorized host using its own connected environment and permitted Spine context to complete useful Work, return evidence, and resume that Work. Cross-host coordination follows that complete loop. Integration Manager is useful before multiple hosts exist.

## Product position and ownership

Provide Integration Manager inside the customer Platform navigation. Provide separately authorized estate diagnostics and recovery controls in Platform Console. Twin Workbench, the marketplaces, One Access and Activation Hub deep-link to the same records. These surfaces must not maintain independent connection registries or interpret their own copies of connection authority.

| Component | Responsibility | Relationship to Integration Manager |
|---|---|---|
| Connector Marketplace | Discover providers, inspect requirements and begin setup | Starts or reuses a connection and opens its Integration Manager record |
| MCP Marketplace | Discover, review, install and distribute versioned MCP packages | Supplies installation references and requested capabilities; installation alone grants no execution rights |
| One Auth / One Access | Verified identity, membership, client consent, resource grants and revocation | Supplies authoritative actor and effective permission decisions |
| Integration Manager | Connection lifecycle, host observations, account/binding reuse, dependency coordination and operational visibility | Owns the control-plane relationship between the connected estate and its consumers |
| Configuration Manager | Versioned desired configuration | Supplies the approved configuration version and desired dependencies |
| Capability Manager | Semantic operation contracts, route definitions and verification requirements | Evaluates operation compatibility and eligible routes using current bindings and grants |
| Managed Connectors | Approved provider adapters, reads, synchronization, event processing and provider actions | Executes the selected bounded operation and returns operational evidence |
| MCP Pool | Private MCP inventory, health and bounded routing | Supplies internal route candidates; it is not a public integration gateway |
| Spine Tools MCP | Public, permission-filtered semantic interface for hosts | Requests permitted context and governed action preparation against eligible capabilities |
| Continuity Bridge | Scoped context exchange, checkpointing, handoff and result return | References the same hosts, bindings, Work, grants and route lineage |
| Activation Hub | Evidence that required configuration is actually usable | Reports distinct readiness dimensions and the precise blocking dependency |
| Govern / approved execution owners | Plan policy, human approval, bounded execution, readback and reconciliation | Preserve the exact account, route, schema and plan revision selected for an action |
| Pipeline / Spine / Projection Engine | Accepted intake, canonical truth and SharedWorkbench composition | Receive validated source evidence and publish resulting context through their existing authority |

Logical managers do not imply a new deployable service for each name. Reuse the existing management service, connection contracts, registry adapters, access authority and execution packages. Integration Manager does not become the canonical owner of business objects, approvals, provider credentials or all records that appear in its UI.

## Connected-estate model

Model a host, an account and a binding separately. A host is an approved environment or client. A provider account identifies the specific external account or organization. A binding connects an authorized subject and consumer to a bounded capability under that account. A catalogue installation describes software adoption and version selection. These identities cannot be substituted for one another.

The current host inventory recognizes sixteen asset kinds: agent, model, skill, workflow, automation, schedule, task, MCP server, plugin, native tool, connected app, runtime, sandbox, browser, memory and resource. Preserve stable kind identifiers in the existing schema and expose suitable product labels. This is a discovery vocabulary, not a promise that every host allows every kind to be enumerated. [Management service][IM_S1]

An inventory entry records what an authorized adapter observed or a user explicitly declared. It must include provenance, observation time, host and account references where available, manifest/version evidence, visibility scope and confidence or verification state. Distinguish observed, declared, verified, stale and unknown. Do not turn an adapter's inability to enumerate assets into an empty connected estate or a healthy readiness result.

Connecting an MCP server does not authorize that server to inspect the host's full conversation or other server connections. Host estate enumeration therefore requires a supported, authorized host adapter, an approved host report, or explicit user registration. Preserve the host's boundaries. [MCP architecture][IM_MCP]

Discovery metadata never grants execution, account access, ingestion or persistent-memory permission. A discovered asset becomes an eligible route only after the appropriate capability contract, verified binding, current grants and readiness evidence exist. Store credentials with their approved host or provider owner; keep only opaque references in control-plane records.

## Customer pages and operator surfaces

Use the existing Platform shell, tenant/workspace selector, access-aware navigation, component system and routing registry. The `IM` page identifiers below are stable implementation references. Route paths must be resolved from the existing app router, rather than hardcoded into cross-application links.

| Page ID | Page | Required content and actions |
|---|---|---|
| IM01 | Overview | Connected hosts/accounts, usable capabilities, last verified times, failures, pending activation, current Work affected and actionable blockers |
| IM02 | Hosts and connected estate | Host bindings, declared versus observed assets, supported discovery methods, manifest versions, visibility limits, refresh and reconnect through the correct owner |
| IM03 | Connections and accounts | Provider account identity, account owner, external organization label, managed/federated authority mode, environment, lifecycle, allowed operations and credential owner |
| IM04 | Bindings and consumers | Which user, workspace, agent or host can use each binding; effective grants, resource boundaries, reuse impact, consent source and access-review links |
| IM05 | Capabilities and routes | Semantic capability, compatible versions, eligible and rejected routes with reasons, exact account, supported verification and current readiness |
| IM06 | Data mappings | Source objects/fields, approved schema mapping, transformation version, ingestion permission, validation preview, provenance and affected downstream context |
| IM07 | Sync and events | Authorized streams, schedule, cursor/watermark, freshness, delivery attempts, deduplication, dead-letter/quarantine state and bounded replay |
| IM08 | Activation and dependencies | Desired versus achieved state, required configuration version, grants, connector checks, context availability, blocked dependency and resumable next step |
| IM09 | Health and recovery | Provider or adapter failures, reconnect, scope loss, expired manifests, bounded retry/pause/resume and reconciliation-required writes |
| IM10 | Continuity | Permission-filtered sessions/checkpoints, source and target binding, Work link, expiry, delivery evidence and resume eligibility; deep-link to the owning Bridge/Workbench view |
| IM11 | Usage and impact | Operation and sync usage, latency/failure aggregates, affected Work, account consumption, dependencies and effects of a proposed disconnect |
| IM12 | Audit and changes | Attributable lifecycle events, configuration diffs, grant references, route decisions, revocation propagation and evidence exports under existing policy |

Each connection detail page must show the specific account and environment prominently. Similar provider labels must never cause one user's personal account to substitute for an organization account. Show the effect of pause, account replacement, scope changes, upgrade and disconnect before the user confirms the bounded command.

Operator views use a separate operator authorization policy and contain operational metadata by default. Cross-tenant health does not entitle an operator to tenant content, provider tokens or the user's private history. A recovery command must identify the exact tenant, resource, environment, intended transition, reason and attributable operator. Deep-link access-policy changes to One Access Console.

## Canonical Platform page mapping

The expanded [Platform catalogue](platform.md) is the canonical customer application. Keep IM01–IM12 as manager view identifiers and use the following destinations. These are shared records/components with scoped deep links, not separate copies of connection, configuration or audit state.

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

The manager overview is PL09. Detailed account/consumer views live in PL11; marketplace discovery and setup are PL12/PL13. Each module keeps its original service authority and contributes evidence to the same activation and Workbench state. Follow the per-operation requirements in [platform-page-manifest.json](platform-page-manifest.json).

## Records and authority contracts

Extend current contracts where compatible; do not create duplicate tables to satisfy this document's terminology. Use typed discriminated unions for operational managed connections and federated host connection bindings. Preserve their different credential and lifecycle owners while composing a common operational projection.

| Record or reference | Required information | Authoritative owner |
|---|---|---|
| Host registration / activation | Tenant/workspace, host binding, verified client, host adapter, version, allowed audience, status and evidence | Existing host registration/access/activation owners |
| Host asset observation | Host, asset identity/kind, observation provenance, manifest revision, timestamps, verification and visibility | Integration discovery metadata owner |
| Provider account | Provider identifier, external account/organization identifier, display label, credential owner and allowed environment | Existing connection/provider owner |
| Connection / connection binding | Explicit authority mode, account/host references, subject, consumers, resource boundaries, lifecycle and configuration references | Existing connection/binding owner coordinated by Integration Manager |
| Consumer grant | Subject, audience, allowed operations/resources, delegation bounds, expiry, revocation and policy version | One Access |
| Capability / route | Semantic operation and schema version, route type, binding requirements, read/write behavior, verification contract and eligibility reason | Capability Manager and the existing route registry |
| Desired configuration | Approved adapter, logical infrastructure bindings, mappings, schedules, policies and version | Configuration Manager |
| Activation evidence | Checks against exact configuration, dependency versions, observed result, timestamp and blocking reason | Activation Hub and checked service owners |
| Sync / event state | Stream, checkpoint, cursor, provider event identity, retry class, attempt and reconciliation references | Connector Sync / ingress / processing owner |
| Continuity references | Work, boundary, checkpoint, exchange, delivery receipt, permitted resume scope and expiry | Continuity Bridge / existing continuity contracts |
| Governed action lineage | Plan/version/hash, approval reference, route/account binding, idempotency key, execution, readback and reconciliation | Govern and execution owners |

Every server mutation derives tenant/workspace/principal from verified authority. Public input may select a resource reference; it cannot make that reference authoritative by supplying `tenantId`, an administrator flag or a desired host identity. Validate ownership and effective grants when resolving it. Include actor, request/correlation identity, expected revision and reason in the command/audit contract.

Use optimistic concurrency or the current equivalent for lifecycle and route-configuration changes. Store authoritative transitions durably before acknowledging success. Coordinate callbacks using a persisted operation identity; a browser refresh or service restart must not create a second connection or lose the original consent/activation lineage.

## Readiness is multidimensional

The following dimensions must remain independent in data, UI, API and acceptance evidence:

| Dimension | Question | Example blocked state |
|---|---|---|
| Connection | Is the expected host/account binding established and current? | Reconnect required or account mismatch |
| Discovery | What has actually been observed through a supported adapter? | Inventory unavailable or manifest stale |
| Authorization | May this subject use the specified operation and resource? | Consent absent, resource denied or grant revoked |
| Execution | Is an approved route usable for this operation? | Adapter lacks the operation or provider unavailable |
| Ingestion | May this specific data class enter the accepted intake pipeline? | Source or field scope is not approved for ingestion |
| Persistence | May this information be retained as the stated memory class? | Candidate awaiting review or retention not permitted |
| Continuity | May this target receive/resume the specified Work context? | Target scope, delivery or resume validation missing |
| Verification | Can the system establish the action's actual result? | Provider effect unknown or readback incomplete |

A green connection badge is evidence only for its own check. Never summarize all dimensions as ready because an OAuth callback, heartbeat, `tools/list`, queued observation or generic HTTP request succeeded. Readiness responses include source, checked-at time, tested revision, reason and next action.

## Operations and service wiring

Resolve customer and operator operations through the authenticated Gateway and a typed application adapter. Operation IDs below describe target contracts; choose physical routes only after tracing existing dispatch precedence, bindings and request schemas. Each operation has an authoritative owner, state change and visible return path.

| Operation | Owner and dependencies | Required return evidence |
|---|---|---|
| IM-OP01 Read connected estate | Integration Manager read model + access filtering + current registries | Authorized host/account/binding rows, provenance, freshness and unavailable dimensions |
| IM-OP02 Observe host assets | Approved host adapter + registry metadata owner | Versioned observations with host identity; no grant or route activation side effect |
| IM-OP03 Create/reuse connection | Connection owner + One Access + managed provider/host handoff | Exact account/binding identity, consent correlation and resumable lifecycle |
| IM-OP04 Grant a consumer | One Access with referenced connection/resource | Grant version and propagation evidence; connection metadata cannot self-authorize |
| IM-OP05 Validate capability route | Capability Manager + bindings/grants + runtime checks | Eligible/rejected route reasons, schema/manifest versions and verified account |
| IM-OP06 Preview/apply mapping | Mapping/configuration owner + loader/normalizer/pipeline | Schema diff, sample validation, approved mapping revision and activation state |
| IM-OP07 Start/pause/resume sync | Connector Sync with current ingestion grant | Durable job, stream/checkpoint, bounded scope and operational result |
| IM-OP08 Replay an event | Ingress/pipeline owner with replay authorization | Original event identity, dedupe decision, attempt and canonical/quarantine result |
| IM-OP09 Activate dependencies | Activation Hub orchestrating existing owners | Exact desired revision, per-check evidence, blocked or usable result |
| IM-OP10 Inspect/resume continuity | Bridge/continuity + One Access + Work/context owner | Current resume decision, new bounded projection and receipt; not copied old authority |
| IM-OP11 Revoke/disconnect | Access and connection owners + dependent runtimes | Impact set, new state, stopped eligibility, subscription/sync handling and unresolved outcomes |
| IM-OP12 Recover/reconcile | Original execution or runtime owner under bounded policy | Attributable attempt, readback/reconciliation evidence and updated projections |

### Current repository entrypoints

The inspected implementation contains `services/integration-management-mcp`. Its management modules include ConnectorManager, SyncJobManager, WebhookManager and SchemaManager. Registry metadata uses a configured persistent adapter. The following observed paths are internal service contracts, not automatically approved public/browser routes. [Management index][IM_S1] [Worker entry][IM_S2] [Registry store][IM_S3]

| Observed internal path or family | Present role | Build requirement |
|---|---|---|
| `/api/v1/capability-registry/semantic/:id` | Semantic capability lookup | Check the selected service identity, resource authority and version contract |
| `/api/v1/capability-registry/tools`, `/semantics`, `/routes` | Registry reads; corresponding singular mutation paths exist | Trace each method to the durable owner and separate read, author and publication powers |
| `/api/v1/capability-registry/bindings` | Binding read surface | Enforce exact principal/tenant/account scope and source authority |
| `/api/v1/capability-registry/host-inventory` | Read/write host inventory metadata | Authenticate the reporting host and keep observation separate from eligible bindings |
| `/api/v1/integrations/discover`, `/tools`, `/tools/:id` | Legacy discovery with explicitly non-authoritative records | Treat as discovery inputs; never use as a current grant or authoritative route decision |
| `/invoke`, `/manifest` | Internal management dispatch and advertised management operations | Enumerate permitted operations and dependencies; do not publish raw management invocation |

The current Worker applies a guard specifically to the capability-registry prefix. Other management paths pass through its entry dispatcher. Some legacy management state uses process memory or optional persistence; source also contains a default-tenant fallback. These are concrete audit targets. Trace the actual deployed ingress, service binding, Gateway assertion and store checks before concluding whether a production exposure exists. Require verified authority and durable state for every authoritative transition; remove or isolate legacy fallbacks from that path. A header's presence is not sufficient end-user authority. [Worker entry][IM_S2] [Management index][IM_S1]

The historical Integration Manager MDX page is explicitly marked historical at its top, despite older internal status wording. Use it for lineage only. Do not reinstate its old vendor assumptions, broad credential responsibilities or self-declared precedence over the later canonical architecture. [Historical page][IM_S4]

## Route selection and account reuse

For every operation, resolve the verified subject, tenant/workspace, selected provider account and requested resource. Load the semantic capability and compatible schema/version. Filter candidates by current binding authority, resource scope, host support, configured route policy, freshness, readiness, execution constraints and required readback. Then select deterministically among eligible routes and persist that decision in the plan.

Where the approved policy prefers an existing host's native tool, reuse that tool only when the supported host adapter can perform the exact operation and return the required evidence. A host-provided label does not prove usable execution. A managed route remains a separate option with its own account, grant and readiness. Do not force a new provider connection when a suitable permitted binding already exists.

Distinguish authorization denial from technical unavailability. Denial ends the attempt; it cannot trigger a search for broader credentials, another account or a more privileged host. Before any effect, a genuinely unavailable route may permit a new eligible selection under policy. If account, route, scope or plan semantics change after preparation, create a new plan and obtain the required approval. Once a write might have happened, preserve an unknown-outcome state until reconciliation; do not retry through another route merely to obtain a success response.

Reuse a connection only when authority mode, tenant/workspace, external account, allowed consumers, resource scope, current grant and environment match. Reuse does not clone credentials or silently expand consumer scope. Show existing consumers and the impact of renewal, revocation, pause and account replacement.

## Complete one-host workflow

1. The user enters through One Auth and One Access resolves current membership, workspace and host/client consent.
2. The host connects to the configured Spine Tools endpoint. Integration Manager registers the verified host binding and records only assets visible through an approved discovery mechanism.
3. The user or authorized administrator selects/reuses the intended provider account. One Access establishes the required consumer/resource grants. Discovery remains non-authoritative until these steps complete.
4. Configuration and Activation owners verify adapter support, operation contracts, intake permissions where relevant and current runtime dependencies. Integration Manager displays the evidence and precise blockers.
5. Spine Tools supplies permitted Work/business context. Capability Manager resolves eligible routes using Integration Manager's current binding state.
6. The host or Twin prepares a concrete action. Govern creates the immutable plan. Human approval of protected actions takes place through the verified Workbench session, bound to that exact plan revision.
7. The approved host or managed executor performs the bounded provider action and returns outcome/evidence. Readback and reconciliation establish the actual effect before the authorized canonical writer publishes state.
8. Continuity Bridge records the scoped context/checkpoint and outcome references. Projection Engine updates the shared Workbench. A later session resumes the same Work after current access and revision checks.

Background ingestion is a separate authorized path. Deterministic provider records pass through approved collection, validation, normalization and canonical-write policy. Cognitive memory proposals enter their candidate/review process. An external action's completion follows its execution/readback/reconciliation process. Do not route all three through the same generic memory approval button.

## Failure, revocation and recovery

Maintain explicit operation states and machine-readable reason codes for missing consent, unavailable inventory, account mismatch, stale schema, unsupported capability, provider rate limit, expired binding, denied resource, revoked grant, paused sync, delivery uncertainty and unknown provider effect. Provide retry guidance only when safe for that operation class.

On revocation, stop new eligible execution and fresh context release immediately according to the established access propagation contract. Cancel or pause scheduled work where appropriate, close subscriptions through their owner, and mark affected checkpoints and pending plans for revalidation. Preserve legally/policy-permitted audit evidence. Already disclosed information cannot be retroactively recalled, and an already dispatched write must be reconciled even when no new write is allowed.

Provider reconnection, permission expansion and account replacement are distinct operations. Refreshing a connection must not silently substitute a different external account. Preserve the old lineage, show the proposed replacement, and invalidate plans or mappings whose assumptions changed. Recover after restart from durable operations and checkpoints, not from the browser's last optimistic state.

## Configuration and implementation constraints

Configure host adapters, provider adapters, registry persistence, Gateway origins, queues/events, secret references, supported transports, callback/redirect profiles and policy versions through the existing trusted configuration system. Resolve logical keys server-side and validate environment/audience compatibility. Missing required configuration produces an actionable blocked state; it does not select a production URL or broad service credential by default.

Use approved adapters with explicit contracts and declared capabilities. Configuration is not permission to load arbitrary executable plugins, accept arbitrary target URLs or proxy credentials to unknown hosts. Plan real adapter changes as migrations with schema compatibility, traffic/replay strategy, checkpoint integrity and rollback evidence. Infrastructure portability does not promise that every backend can be swapped without engineering work.

Keep implementation-specific vendor names out of normal user decisions unless they explain the actual credential owner, account, commercial constraint or support boundary. The product should explain what the connection enables and what authority is required.

## Delivery sequence and acceptance gates

| Stage | Concrete deliverable | Required proof |
|---|---|---|
| 1 — reconcile owners | Existing ingress/store/contract map and compatibility decisions | Every IM operation has one owner and a verified authority path; legacy discovery cannot activate a route |
| 2 — operational read model | Hosts, accounts, bindings and readiness pages | Two accounts and two tenants remain isolated; unknown discovery is represented honestly |
| 3 — lifecycle | Connect/reuse, callback resume, grants, activation and revoke | Restart-safe completion, no duplicate account binding, current access enforced and revoke propagated |
| 4 — useful Work | One host, one account and one semantic action | Exact plan approval, approved execution, provider readback, reconciliation and updated Work/context |
| 5 — operational continuity | Same Work resumed after interruption and a controlled recovery | No duplicate write; stale/revoked authority blocks resume and unknown outcome is reconciled |
| 6 — expansion | Additional approved adapters and optional cross-host transfer | Compatibility and target scope proven before publication or wider rollout |

Acceptance must also demonstrate that a discovery report cannot authorize execution; a reader cannot mutate routes; a user cannot substitute tenant or account IDs; a configured but unreachable dependency does not appear healthy; ingestion and memory grants stay independent; a missed callback can resume; a mapping change is versioned; and an unavailable route cannot override denial. Verify a real user-visible path and meaningful failure cases rather than only checking mocked status codes.

Report implemented operations, source revision, tested environment, authority trace, state-owner mapping, observed limitations, migration decisions and remaining blocked dependencies. Documentation or a service directory alone is not a completed integration.

## Copy-ready implementation brief

> Implement Integration Manager as the shared connected-estate control plane within Spine Workspace. Use the existing Platform and separately authorized Platform Console shells. Read the shared contracts, infrastructure configuration, service map, Spine Tools and Continuity Bridge specifications before editing code. Reconcile the current management service, connection models, registry stores and deployed ingress; reuse their authoritative owners.
>
> Deliver the twelve IM pages and twelve mapped operations with verified tenant/workspace/principal/account/resource context. Keep host observations, catalogue installation, connection lifecycle, grants, capability eligibility, ingestion, persistence and continuity readiness distinct. Integration Manager coordinates their lifecycle and projects their state; it must not duplicate One Access, Govern, canonical Spine, the credential owner or the SharedWorkbench composer.
>
> Begin with one host using its own approved tools and permitted Spine context. Resolve the exact account and route, prepare a versioned plan, obtain required human approval in Workbench, execute through the approved host/managed route, collect readback, reconcile and return the result to Work and continuity. Preserve unknown write outcomes and stop on authorization denial. Add cross-host delivery only after the complete single-host loop is proven.
>
> Keep infrastructure bindings, endpoints, provider selection, policies and transport profiles in validated configuration. Use approved adapters and the existing managed infrastructure. Produce source/configuration/runtime evidence separately, meaningful acceptance results and a concrete completion report. Follow the repository's established release process; building these capabilities does not itself authorize production deployment or external publication.

## Sources and precedence

The current user instruction and shared contracts govern this build. The current source observations below establish implementation evidence, while the canonical ADR defines the Spine Tools/Bridge boundary. Historical pages and stale comments cannot override newer exported contracts. The documentation does not certify a deployed endpoint, published SDK version or host integration.

[IM_S1]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/index.ts
[IM_S2]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/worker.ts
[IM_S3]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/capability-registry-store.ts
[IM_S4]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/docs/platform/INTEGRATION_MANAGER.mdx
[IM_MCP]: https://modelcontextprotocol.io/specification/2025-11-25/architecture

- [Ratified Spine Tools and Continuity Bridge ADR](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/docs/canonical/adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md).
- [Cross-host continuity contracts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/contracts/src/platform/cross-host-continuity.ts).
- [Earlier host-continuity architecture discussion](https://chatgpt.com/library?file_id=libfile_33570ed528bc81918912a981ded3d00a&account_id=personal); use its single-host-first objective with the later canonical ADR and current user constraints.
