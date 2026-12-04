# Spine Workspace Service Ownership and Wiring Map

This is the complete shared mapping reference consolidated from the previous five specifications. It preserves directory inventories, page-to-service mappings, transport evidence, state ownership, return paths, operation manifests and gaps. Use it with [Infrastructure configuration](infrastructure-configuration.md): concrete provider/runtime names describe the source baseline and are resolved through approved configuration in implementation.

The inspected source baseline is commit 94e93a1e124790dd3226dec4278fc0b074cb1b54. This documentation consolidation does not claim a new live-runtime verification. Earlier Platform identity wording has been aligned with the later One Access source. Logical manager names do not require a new service for each name.

## Expanded customer Platform mapping — PL01–PL42

The full customer Platform build scope is now [PL01–PL42](platform.md), not only the fourteen broad B01–B14 categories. Use the [target page/operation manifest](platform-page-manifest.json) and [completeness audit](platform-completeness.md). Existing B/C identifiers and pinned concrete-route evidence below are retained. New PL routes/operation IDs are specifications; no current live handler or deployment is asserted.

### Logical owner keys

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

### Complete page-to-owner and return map

| Page | Read owners | Command/navigation owner families | Return/evidence |
|---|---|---|---|
| PL01 Platform Overview | TENANT, ACTIVATION, CONNECTION, CAPABILITY, CONTEXT, TELEMETRY, GOVERN | TENANT, PROJECTION | Owner outcomes invalidate only affected summary sections. Render each section independently with its as-of time; a ready shell is not proof of ready services. |
| PL02 Administrative Activity & Notifications | AUDIT, TELEMETRY, CONFIG | CONFIG, AUDIT | Operational events become scoped notifications. Acknowledging a notice changes its read state only; resolution remains with the original incident/run owner. External notification delivery is an explicitly configured service operation. |
| PL03 Organization & Operating Model | TENANT, CONFIG | TENANT, CONFIG, ACTIVATION | Draft model → schema/template validation → applicable approval → activation → derived configuration and availability. Existing entities and history retain their identifiers; changing business model never silently deletes data or grants roles. |
| PL04 Workspaces & Business-Account Scopes | TENANT, ACCESS, CONTEXT | TENANT, ACCESS | Lifecycle changes publish membership/configuration invalidation and preserve governed historical references. Scope changes reauthorize reads, queued work and effective capabilities; offboarding follows PL38. |
| PL05 Teams, Members & Invitations | ACCESS, TENANT | ACCESS | Pending → accepted/expired/revoked invitations and active/suspended membership remain separate. Membership changes invalidate sessions/grants as required, recheck delegated work and protect the last required owner. |
| PL06 Roles & Effective Access | ACCESS, GOVERN | ACCESS | Evaluate authoritative policy at read and dispatch; successful changes propagate through access events and affected projections. Role names and entitlements are display inputs, never authorization logic. |
| PL07 Security & Enterprise Access | ACCESS, TENANT | ACCESS | Verify domain/identity prerequisites and safe administrator access before activating an enforcement change. Persist only supported non-secret configuration/reference metadata in Platform; identity operations retain the approved provider owner. |
| PL08 Environments & Configuration Releases | CONFIG, ACTIVATION | CONFIG, ACTIVATION | Draft → validated → approved where required → activation → observed convergence. Promote versioned configuration between authorized environments with environment-specific references and explicit data/grant rebinding. Never copy credentials or production data as a configuration promotion. |
| PL09 Integration Manager | CONNECTION, CAPABILITY, ACTIVATION, CONTEXT, CONTINUITY, TELEMETRY | CONNECTION, ACTIVATION | Compose source-owner records and dependency references without creating a second connection registry. Marketplace setup, Workbench setup requests and host discovery all converge on the same identity/binding records. |
| PL10 AI Hosts & Connected Estate | CONNECTION, MCP_PUBLIC | CONNECTION, ACCESS | Observation records retain origin, timestamp, version and confidence class. Establishing host identity or seeing a manifest does not create provider grants, credential access, persistence permission or a consumer binding. |
| PL11 Connections, Provider Accounts & Consumer Bindings | CONNECTION, ACCESS, SYNC | CONNECTION, ACCESS | Managed hosts/providers keep credentials. Store non-secret authoritative account/binding references. Pause/revoke rechecks consumers, queued work, context disclosures and caches; retained canonical history follows policy. Duplicate resolution requires stable identities and reviewed consequences. |
| PL12 Connector Marketplace | CATALOG, INSTALLATION, CONNECTION | CATALOG, INSTALLATION, CONNECTION, ACCESS | Catalog available → installation selected → account authorized/bound → configured → activated → verified usable. Update/remove paths retain binding history and dependency impact. Display catalog coverage separately from runtime proof. |
| PL13 MCP Marketplace | CATALOG, INSTALLATION, MCP_POOL, ACCESS | CATALOG, INSTALLATION, MCP_POOL | Pin approved versions and manifests; materially changed schemas or scopes revalidate consent/policy/configuration. Internal Pool routing remains private. Ratified public Spine Tools contracts retain their own publication gate. |
| PL14 Activation Hub | ACTIVATION, CONFIG, CONNECTION, INTAKE, PROJECTION | ACTIVATION | Desired, active and observed states stay separate. Partial readiness identifies usable capabilities and missing dependencies. Step owners return evidence to the coordinator; a user returns to the same run after interruption. |
| PL15 MCP Pool & Capability Routing | CAPABILITY, MCP_POOL, CONNECTION, ACCESS | CAPABILITY, CONFIG, GOVERN | Configuration and grants determine candidate routes before preparation. Approved plans pin their material route/account/custody context; any material reroute requires re-preparation and applicable approval. Pool is an internal implementation owner. |
| PL16 Capability Manager | CAPABILITY, CONFIG, GOVERN | CAPABILITY, CONFIG, GOVERN | Versioned registry → authorized configuration → activation → current eligibility → plan → approval → execution/readback/reconciliation. Enabling a capability does not grant users its authority. |
| PL17 AI Models & Model Routing | MODEL, CONFIG, TELEMETRY | CONFIG, MODEL, ACTIVATION | Registry metadata and supported contracts drive options; never hardcode model IDs, prices, capacity or capabilities. Apply task-specific policy and budgets before inference; approved inference fallback cannot broaden data access or reroute an uncertain external action. |
| PL18 Agents & Delegation | AGENT, CAPABILITY, GOVERN | AGENT, WORKFLOW | Agent version and assignment bind Work/objective, context reference, expected outcome, tools, time/cost bounds and escalation. Govern authorizes consequential plans; Hermes or approved adapter executes. Changes revalidate affected queued delegations. |
| PL19 Skills, Plugins & Domain Packages | CATALOG, CONFIG, SCHEMA | CATALOG, CONFIG | Validate package contract, policy and schema compatibility before activation. Additive extensions share access, canonical writers, governance and projection. Uninstall disables future use while retaining required lineage and handling dependent Work. |
| PL20 Sentinel Signals & Monitoring Rules | SIGNAL, CONFIG, TELEMETRY | SIGNAL | Authorized observations → bounded signals → triage/proposal → normal governed action if needed. Sentinel evaluation and suppression retain versions and evidence; notifications use PL02 preferences and supported routing. |
| PL21 Adaptive Tuning | CONFIG, PROJECTION, SIGNAL, TELEMETRY | CONFIG, GOVERN | Proposal → policy/approval where needed → versioned rollout → measurement → retain/restore. Projection Engine remains sole SharedWorkbench composer; personalization cannot add data or action authority. |
| PL22 Business Context & Coverage | CONTEXT, INTAKE, PROJECTION | CONTEXT, PROJECTION, INTAKE | Discoverable → mapped → hydrating → active/stale/degraded/superseded are availability states, not grants. Canonical changes and source freshness update the appropriate SharedWorkbench projection via Projection Engine. |
| PL23 Base Spine & Schema Releases | SCHEMA, CONFIG, CONTEXT | SCHEMA, INTAKE | Suggested/draft → validated → approved → service-owned migration/activation → verified canonical compatibility. Schema AI may suggest mappings/fields; only approved owners execute structural change. Base contract remains mandatory and versioned. |
| PL24 Mappings & Identity Resolution | INTAKE, SCHEMA, CONTEXT | INTAKE, CONTEXT | Preview candidates → review mapping/identity decision → activate exact version → process through loader/normalizer/pipeline → canonical writer → lineage/projection refresh. Automated matches require configured thresholds/rules and preserve reviewable provenance. |
| PL25 Data Quality & Provenance | INTAKE, CONTEXT, TELEMETRY | INTAKE, CONTEXT, AUDIT | Track detection, diagnosis, proposed repair, verified reprocessing and actual resolution. Acknowledge is not repair; repair evidence refreshes affected availability and dependent metrics. |
| PL26 Knowledge & Retrieval | KNOWLEDGE, INTAKE, ACCESS | KNOWLEDGE | Source admitted → processed → indexed → verified retrievable for its permitted audience. Publication is separate from ingestion. Index, embedding and cache updates retain revision and deletion/ACL invalidation evidence. |
| PL27 Memory & Review | MEMORY, KNOWLEDGE, GOVERN, CONTEXT | GOVERN, MEMORY, KNOWLEDGE | Candidate → reviewed → approved/rejected/deferred → promotion pending → published or failed. Govern decides; the canonical promotion writer publishes; retrieval/index completion is observed before claiming availability. Scope promotion never happens automatically from a chat or host observation. |
| PL28 Continuity & Handoffs | CONTINUITY, ACCESS, CONNECTION, PROJECTION | CONTINUITY | Prepared, delivered, acknowledged and verified are separate evidence. Checkpoints preserve accepted Work/revision and unresolved operations without becoming authority snapshots. Resume rechecks grant, binding, freshness, expiry and idempotency; return verified outcomes to the same Work. |
| PL29 Automations & Workflows | WORKFLOW, CAPABILITY, GOVERN | WORKFLOW | Draft → validated → approved where required → active → paused/retired. Pin version on each run; bind consequential actions to exact prepared plans. Definition approval alone is not blanket approval for arbitrary future targets/parameters. |
| PL30 Pipelines & Hydration | INTAKE, SYNC, SCHEMA | INTAKE | Authenticity/source scope → durable admission → idempotent normalization → valid canonical write → projection/retrieval update. Queue acceptance is intermediate. Preserve at-least-once delivery expectations with consumer deduplication and service-owned checkpoints. |
| PL31 Schedules, Events & Run History | WORKFLOW, SYNC, EXECUTION, TELEMETRY | WORKFLOW, EXECUTION, PROJECTION | Differentiate queued, running, awaiting approval, acknowledged, verification pending, reconciled, mismatch, failed, canceled and unknown. Durable attempt/idempotency/causation identifiers survive recovery and UI reconnects. |
| PL32 Policies & Controls | GOVERN, ACCESS, CONFIG | GOVERN | Draft → validated/simulated → approved where applicable → effective policy. Recompute eligibility and pending-plan validity when material policy changes; pin decisions to versions without exempting dispatch from current revocation. |
| PL33 Administrative Changes & Approvals | GOVERN, EXECUTION, CONFIG | GOVERN, EXECUTION | Prepared → approval pending → approved/denied/expired → execution → provider/service readback → reconciliation → accepted publication. Where embedded Platform review is supported, it must use the same verified interactive contract; until proven, route to Workbench. MCP cannot assert human presence. |
| PL34 Audit & Evidence | AUDIT, GOVERN, EXECUTION | AUDIT | Authoritative owners emit attributable events; the UI cannot edit or erase audit through ordinary settings. Record incomplete traces explicitly; preserve configured retention/legal holds and link canonical evidence rather than copying secrets into logs. |
| PL35 Health & Observability | TELEMETRY, SIGNAL, CONNECTION, INTAKE, EXECUTION | TELEMETRY, EXECUTION, TENANT | Measured owner states drive status; technical process health is separate from tenant business readiness. Recovery outcomes update affected records and projections; operator actions retain original tenant/resource/plan constraints. |
| PL36 Usage, Budgets & Limits | TELEMETRY, BILLING, CONFIG | CONFIG, TELEMETRY, BILLING | Trusted service metering drives counters and billing; browsers never supply billable truth. Enforce documented preflight reservation/runtime limit behavior and release/reconcile reservations after attempts. Estimates and final charges stay distinguishable. |
| PL37 Billing & Subscription | BILLING, TENANT | BILLING | Billing provider/service records and verified callbacks drive subscription state. Plan changes recompute entitlements without creating security grants. Downgrade previews account for active workloads and retention obligations; cancellation differs from deletion. |
| PL38 Data Lifecycle, Export & Retention | TENANT, MEMORY, KNOWLEDGE, CONTEXT, AUDIT | TENANT, CONFIG | Requested → validated/approved → owner-specific fulfillment → verification → completed/partial/blocked. Propagate accepted deletion/ACL changes through stores, retrieval/indexes, caches and continuity references. External provider records and retained backups follow their actual supported policies; disclose limits. |
| PL39 Goals, Objectives & Metric Definitions | CONFIG, CONTEXT, PROJECTION, SIGNAL | CONFIG, CONTEXT | Operating-model templates propose definitions; source mappings and current permissions determine computability. Publish approved definitions to canonical metric/projection contracts. Target changes retain history and applicable approval; business users track progress in Workbench. |
| PL40 APIs, Service Identities & Webhooks | ACCESS, CONNECTION, INTAKE, AUDIT | ACCESS, CONNECTION, AUDIT | Backend validates destinations, current credentials/grants, supported event types and authenticity; deliveries are durable and deduplicated by original event identity. Secret material appears only in an explicitly supported one-time creation/rotation flow and is never logged or recovered as plaintext. |
| PL41 Spine Tools & Host Publication | MCP_PUBLIC, ACCESS, CAPABILITY, CONTINUITY | MCP_PUBLIC, ACCESS, CONTINUITY | Public semantic tools delegate to existing Work/context/knowledge/capability owners. Preparation creates no external effect; human approval uses canonical verified Workbench continuation. Bridge transports only permitted context and outcome evidence; private Pool/provider/management operations stay private. |
| PL42 Application Settings & Support | CONFIG, TENANT, ACCESS | CONFIG, TENANT, ACCESS | Versioned settings update only their intended scope. Cross-app continuations resolve configured origins and validated one-time context references; no tokens in query strings. Customer and operator identities remain attributable separately. |

### Broad-group compatibility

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

### Integration Manager canonical destinations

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

The implementation ledger must add each real handler/writer/binding and proof. Multiple listed families are dependencies; select the actual primary authority for each operation. Do not deploy a microservice for every key, duplicate a registry per UI module, or treat a page-level summary as sufficient per-button mapping.

## Repository ownership overlay

The latest repository decision separates customer Workbench and Platform source/projects and groups smaller apps separately from backend services. [Repository structure](repository-structure.md) defines the target and migration gates. Existing `apps/*`, `packages/*` and service paths below remain pinned source evidence, not a mandate to preserve a product-wide monorepo.

| Surface / operation | Target source owner | Stable cross-repository contract |
|---|---|---|
| Workbench, Application/Canvas, Twin UX and human approval UI | `spineworkspace-workbench` | Cloudflare SharedWorkbench, Work, plan/approval and continuity APIs |
| Customer Platform and organization administration | `spineworkspace-platform` | Cloudflare tenant/configuration/admin contracts |
| Integration Manager, customer marketplaces and Activation Hub | Platform modules in `spineworkspace-platform` | Shared connection/binding/installation/activation service records |
| One Auth and One Access UI | `spineworkspace-support-apps` | Approved identity/session integration and Cloudflare access decisions |
| Platform Console and One Access Console | `spineworkspace-support-apps` | Separately authorized Cloudflare operations and recovery |
| Public/supporting documentation apps | `spineworkspace-support-apps` where consolidation is useful | Published documentation/build artifacts; service APIs only when needed |
| Gateway/access/context/projection/governance/execution | `spineworkspace-services` | Versioned authenticated APIs and client-safe schemas |
| Connector runtime, Spine Tools, private MCP Pool and Continuity Bridge | `spineworkspace-services` | Existing public/internal authority contracts and bounded return evidence |

One canonical UI owner and one authoritative backend owner must be recorded for each operation. Deep links and SDK calls preserve that ownership across applications. Existing `apps/web` API/connector handlers require classification and runtime compatibility checks before extraction; a directory move cannot establish a correct Cloudflare deployment.

Publish versioned client-safe schemas/SDKs from the services contract owner. Each frontend builds with its own dependencies and lockfile. Grouped support-app or backend internal workspaces may remain, but no build may rely on a sibling checkout of a primary frontend. Each deployable app/service retains its own source revision, environment, project/binding map and release evidence.

## Final stack delivery and service placement

The user's 5 November 2026 decision controls target placement. See [Final stack](final-stack.md). Existing route, file and binding observations below remain source evidence; they are not a claim that the new application allocation has already been deployed.

| Surface or operation | Application/build owner | Authoritative service/runtime owner | Required return path |
|---|---|---|---|
| Customer Workbench, Application/Canvas modes and Twin UX | Lovable | Cloudflare Work/context/projection/Twin/capability services | Permission-filtered SharedWorkbench and durable Work/context outcomes |
| Platform and Platform Console | Vercel | Cloudflare tenant/configuration/admin/operational services | Scoped configuration/readiness/audit and bounded recovery outcomes |
| One Auth, One Access and One Access Console | Vercel surfaces | Existing approved identity provider plus Cloudflare access authority | Verified continuation into both frontend families and current resource/grant decisions |
| Integration Manager and managed-connector administration | Vercel Platform/Console | Cloudflare integration/connection/registry/sync owners | Exact account/binding, lifecycle, route readiness and recovery evidence |
| Connector and MCP marketplaces | Vercel | Cloudflare catalogue/installation/activation owners | Shared account/installation state and verified readiness |
| Activation Hub | Vercel | Cloudflare activation plus checked service owners | Desired/achieved versions and the actual next authorized step |
| Spine Tools MCP | External host integration; administration in Vercel | Cloudflare public semantic/protocol service | Permitted context, exact prepared plan, approval continuation and outcome state |
| Continuity Bridge | Lovable Work/resume UX; Vercel diagnostics | Cloudflare boundary/continuity/Work/execution owners | Bounded projection, delivery evidence, verified result and authorized resume |
| Canonical intake, governance and execution | Presentation in the relevant frontend | Cloudflare authoritative processing/approval/execution owners with configured dependencies | Provider readback/reconciliation → accepted canonical state → shared projection |

A thin Vercel application adapter can handle rendering, session integration and request transport. It does not own a second business service. Direct browser calls and adapter-mediated calls must both terminate at the correctly authorized Cloudflare operation. Data stores, managed credential custodians and external identity/model providers remain explicit configured dependencies; this runtime decision does not relocate them by implication.

Record each actual application route, project/root directory, selected production host and backend operation mapping. In particular, Lovable build ownership is established; the Workbench's exact production hosting target is a deployment-manifest field. Preserve stable API and authority contracts across generated frontend changes and follow the established production promotion process.

## Integration Manager, Spine Tools and Continuity Bridge — required extension

This extension resolves the missing dedicated component coverage. Read [Integration Manager](integration-manager.md), [Spine Tools MCP](spine-tools-mcp.md) and [Continuity Bridge](continuity-bridge-mcp.md). Their target operation IDs and pages are implementation contracts. Observed internal routes below establish source evidence only; trace the actual Gateway, service binding, identity and durable owner before exposing any operation.

### Ownership and cross-component return paths

| Surface / operation | Entry and owner | State authority and downstream path | Completion visible in |
|---|---|---|---|
| Connector or MCP marketplace setup | Existing authenticated setup adapter → connection/installation owner | Installation/account selection → One Access consent/grant → Integration Manager binding → activation | Marketplace and the same Integration Manager record |
| Integration Manager IM01–IM12 | Platform typed adapter → authenticated Gateway operation → integration/connection/registry owner | Tenant/account-scoped operational projection; referenced access/configuration/activation records retain their owners | Platform; separately scoped diagnostics in Platform Console |
| Host estate discovery | Approved host adapter → internal management registry | Versioned observation/provenance; no automatic grant, binding eligibility or credential ingestion | Hosts/assets view with observed/declared/verified/unknown state |
| Binding reuse and capability eligibility | Connection owner + One Access + Capability Manager | Exact subject/account/resource/schema/route decision, configuration and readiness versions | Available actions, route reasons and prepared plan |
| Public Spine Tools | Gateway host route → MCP connector public dispatcher | Ratified semantic handler → authorized Work/context/knowledge/capability owner | Host and canonical Workbench projection |
| Action preparation | Public semantic handler → Capability Manager/Govern | Exact plan/account/route/version; no execution at preparation | Host plan and Workbench review |
| Human approval | Host continuation → verified interactive Workbench → `/api/capability/approve` | Human approval of the exact current plan version | Authorized plan status and originating Work |
| Approved external effect | Original execution owner → approved host or managed adapter | Provider effect → readback → reconciliation → authorized canonical writer | Work, context, audit and continuity |
| Context projection and delivery | Verified Bridge operation → existing boundary/projector → approved transport adapter | Scoped projection and exchange; prepared/delivered evidence distinct | Host/Workbench and Integration Manager continuity view |
| Checkpoint/resume | Continuity/Work owner + One Access + current binding | Snapshot reference/revision/digest, current permission and causal/idempotency validation | Same Work with current accepted result and unresolved actions |
| UI continuation | Gateway Twin handoff owner | Short-lived membership-validated launch session; no action approval or provider effect | Correct Workbench context opened or expired/revoked |
| Revoke/recover | Access/connection/execution owner under scoped command | Stop fresh eligibility/disclosure, preserve lineage, reconcile existing unknown effects | Affected surfaces with attributable outcome evidence |

### Observed internal management routes

| Method and observed path | Source role | Required authority / caveat |
|---|---|---|
| GET `/api/v1/capability-registry/semantic/:id` | Semantic capability lookup | Verified internal caller and correctly scoped resource/version |
| GET `/api/v1/capability-registry/tools`, `/api/v1/capability-registry/semantics`, `/api/v1/capability-registry/routes` | Registry metadata reads | Access-filtered data from the configured registry owner |
| POST `/api/v1/capability-registry/semantic`, `/api/v1/capability-registry/tool`, `/api/v1/capability-registry/route` | Registry authoring | Explicit authoring/policy authority, schema compatibility and durable mutation |
| GET `/api/v1/capability-registry/bindings` | Binding metadata | Current authoritative subject/tenant/account/resource scope |
| GET/POST `/api/v1/capability-registry/host-inventory` | Host asset observation metadata | Verified reporting/reading actor, provenance and version; no eligibility side effect |
| POST `/api/v1/integrations/discover`; GET `/api/v1/integrations/tools`, `/api/v1/integrations/tools/:id` | Legacy discovery | Explicitly non-authoritative; never substitute for a grant or durable eligible binding |
| `/invoke`, `/manifest` | Internal management dispatch/manifest | Map each permitted operation and its ingress; no unrestricted browser or public MCP exposure |

The inspected management Worker guards the capability-registry prefix and forwards other paths to its dispatcher. Legacy paths include process-memory/optional persistence and a default-tenant fallback. Trace actual deployed ingress and store checks; the isolated source finding does not establish an exploitable live exposure. Every authoritative operation must derive current actor/tenant authority, enforce resource scope and commit durably. Source header presence alone must not become browser authority.

### Observed Spine/Bridge dispatch and object boundaries

| Source path / contract | What exists in the inspected source | What must be verified |
|---|---|---|
| MCP connector `POST /`, `/mcp` compatibility mount | Protocol handler entrypoints | Selected deployed entry, identity/resource profile, protocol/transport and host compatibility |
| Client `/api/v1/spine-network/tools/:name` | Client-side Gateway call target | Actual Gateway rewrite/dispatch, public-tool allowlist and request/response authority |
| Connector `POST /v1/continuity-bridge/tools/:toolName` | Semantic tool HTTP adapter | Public/compatibility contract only; no promotion of internal operations |
| Connector `/v1/continuity-bridge/active-context` GET/POST | Active-context handlers | Verified source actor, tenancy, storage and downstream context evidence |
| Connector `POST /v1/continuity-bridge/resolve`, `/v1/continuity-bridge/actions` | Context/action bridge handlers | Operation-specific authority, plan behavior and exact owning state machine |
| `context-boundary.ts` | Scoped boundaries, minimal active-entity/event projection and exchange log | Active-source/target checks; unsupported scope blocked; prepared is not delivered |
| `ContinuityCheckpoint` / `WorkOperation` | Work/context revision, digest, host/actor, scopes, causal/idempotency contracts | Durable implementation, current-authority resume and conflict handling |
| `HandoffPackageSchema` | Approved bounded execution package and lifecycle | Original account/route, package authority, expiry, effect verification and reconciliation |
| Gateway `twin-handoff.ts` | Workbench launch session | Membership, secure continuation and session lifecycle; not business execution approval |

Current exported parity is 29 public semantic tools in the server and base client. Four default-off RAG candidates are separate. The five internal continuity operations are `project_context`, `relay_state`, `handoff_agent`, `fetch_secret_refs` and `delegate_action`. Keep these inventories and publication authority distinct. The current `approve_action` handler returns pending human verification and a Workbench continuation; `store_in_spine` host observations return queued/non-canonical intake state.

Spine Tools and Bridge share the logical One Access-secured entry and existing state/governance. Bridge is transport-independent; an MCP adapter is not its entire product definition. Prove one complete host context/action/evidence/resume loop before optional authorized cross-host transfer. Use configured endpoints, adapters, stores and event transports rather than hardcoded infrastructure.

### Pinned evidence for this extension

- [Ratified architectural boundary](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/docs/canonical/adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md).
- [Integration management routes](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/index.ts).
- [Integration management Worker](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/worker.ts).
- [Registry persistence adapter](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/integration-management-mcp/src/capability-registry-store.ts).
- [Public and internal semantic/continuity handlers](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/continuity-bridge.ts).
- [MCP/HTTP dispatch](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/index.ts).
- [Client contract and optional candidates](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/spine-network/src/index.ts).
- [Boundary projection and exchange state](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/context-boundary.ts).
- [Cross-host contracts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/contracts/src/platform/cross-host-continuity.ts).
- [Execution handoff schema](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/types/src/handoff.ts).
- [Workbench launch session](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/twin-handoff.ts).

## Platform and Platform Console map

## Mandatory service ownership and wiring map

This section is part of the implementation contract. Map every page, read, action, background job, and return event to an existing authoritative owner. A menu item, typed client method, service directory, or successful generic HTTP response does not establish integration.

The relationship to implement is: **surface and actor → app adapter/BFF → authenticated Gateway operation → owning service or package → authorized state change → outcome evidence/event → affected projection and surface**. Preserve each step in the mapping, including internal service calls and asynchronous consumers.

### Evidence baseline and status

The initial code baseline for this mapping is repository **SpineInnovTech/spineworkspace-live**, commit **94e93a1e124790dd3226dec4278fc0b074cb1b54**, inspected on 4 November 2026. Revalidate against the checkout used for implementation. The baseline contains 44 directories under services; this is an inventory count, not a count of deployed or production-ready Workers.

Track evidence dimensions separately:

| Evidence | Meaning |
|---|---|
| Inventory present | Directory, package, client, or contract exists in the pinned source. |
| Code wired | A specific caller, handler, operation, and callee can be traced in source. |
| Environment declared | The intended environment explicitly declares the required binding, entrypoint, queue, store, or external dependency. |
| Runtime verified | A dated check at a named revision/environment proves the operation, authorization, response contract, and relevant state/readback. |
| Missing / blocked | The exact missing contract, route, binding, owner, authorization, or dependency is identified. |

These flags can coexist. A code-wired route can still have an absent environment binding or an unverified runtime. No live deployments or external mutations were tested while preparing this mapping.

Primary repository evidence:

- [Service inventory](https://github.com/SpineInnovTech/spineworkspace-live/tree/94e93a1e124790dd3226dec4278fc0b074cb1b54/services).
- [Gateway dispatch and special handlers](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/index.ts).
- [Gateway environment bindings](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/wrangler.toml).
- [Platform typed clients](https://github.com/SpineInnovTech/spineworkspace-live/tree/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/lib/services).
- [Console estate adapter](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform-console/src/lib/estate-api.ts) and [proxy rewrites](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform-console/next.config.mjs).
- [Canonical projection handler](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/projections.ts), [canvas entrypoint](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/projection-canvas.ts), and [runtime wiring](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/runtime-wiring.ts).

### Complete service-directory responsibility map

Paths below are relative to services/. Responsibilities describe the required architectural assignment to confirm in the existing implementation; a name alone does not prove that responsibility is complete. Binding names are declarations found in the inspected Gateway configuration, not proof that every operation is mounted or live. “No direct binding” means no direct Gateway service binding was found in that configuration; an internal dependency or package import may still provide the path.

| Existing directory | Required responsibility in the platform | Gateway attachment observed / integration constraint |
|---|---|---|
| gateway | Verified entry, tenant/workspace context, routing, transport adaptation, scoped internal assertions | Public entry and internal handlers. Map precedence before generic prefix dispatch. |
| one-access | Trusted identity, membership, role, audience, and claims resolution | Gateway currently carries a compatibility authority implementation; PROJECTION_AUTHORITY and PROJECTION_AUDIENCE target Gateway entrypoints in root/prod declarations. Do not assume a call to a separately deployed one-access Worker. |
| tenants | Tenant/workspace lifecycle and tenant operational metadata | TENANTS; internal tenant router rewrites requests. |
| admin | Administrative operations, support administration, audit access | ADMIN; /admin is explicitly routed. Customer and operator command permissions must remain distinct. |
| billing | Commercial records, subscription/usage entitlement integration | BILLING; internal billing router and billing webhook handling. |
| connector | Managed connection lifecycle and authorized connector access | CONNECTOR; connector router has operation-specific handling and delegation. |
| connector-sync | Sync runs, cursors, health and incremental collection | CONNECTOR_SYNC; trace internal sync operations and callbacks. |
| integration-management-mcp | Internal control-plane adapter for integration lifecycle and capability/discovery metadata | INTEGRATION_MANAGEMENT_MCP; verify every operation and its durable owner; not a public Integration Manager MCP product. |
| webhook-ingress | Provider event admission, authenticity and delivery into processing | WEBHOOK_INGRESS; provider-specific dispatch must be mapped. |
| folder-watcher | Approved folder/file observation and ingest triggers | FOLDER_WATCHER; map scheduler/event ownership and grant scope. |
| mcp-connector | Public Spine Tools semantic interface plus separately authorized internal continuity functions | MCP_CONNECTOR; one logical secured entry, explicit public/internal dispatch, and transport-independent Bridge contracts. |
| mcp-pool | MCP server/tool inventory, pool lifecycle and eligible routing | MCP_POOL; /api/v1/mcp-pool is explicitly routed. |
| provider-management-mcp | Provider inventory/configuration management through approved contracts | PROVIDER_MANAGEMENT_MCP declared in prod; verify its consumer and privileged operations. |
| marketplace-installation | Installation state and installation lifecycle | MARKETPLACE_INSTALLATION; dedicated marketplace handlers precede generic routing. |
| loader | Loading, hydration and source intake within the processing pipeline | LOADER declared in prod, but the Gateway /api/v1/loader prefix currently targets CONNECTOR. Do not infer the physical target from the URL name. |
| normalizer | Normalize input, validate contracts, prepare canonical candidates | No direct binding; resolve the internal pipeline path before exposing controls. |
| pipeline | Ingestion coordination, candidate processing and governed promotion path | PIPELINE and PIPELINE_MEMORY_REVIEW; identify each operation's writer and promotion boundary. |
| schema-ai | Schema/mapping suggestions and bounded schema assistance | No direct binding; suggestions do not directly mutate the canonical schema. |
| spine | Canonical entities, relationships, provenance, history and governed truth | SPINE; preserve the authorized canonical writer boundary. |
| store | Existing storage/file runtime responsibilities where implemented | STORE declared in prod; verify operation and data ownership before wiring file controls. |
| projection | Existing projection runtime directory | No direct Gateway binding found. The inspected canonical Gateway handler imports packages/projection-engine; do not substitute this directory's /assemble response for SharedWorkbench. |
| workbench | Existing Workbench runtime responsibilities | No direct binding found. This directory is not the Gateway's BFF binding target. |
| workflow | Existing workspace/workflow BFF and workflow responsibilities | BFF targets spineworkspace-workflow in root/prod declarations. Special workspace handlers can intercept before this fallback. |
| context | Existing context model/runtime responsibilities | No direct binding; resolve package/runtime overlap and permission filtering. |
| context-fetch | Bounded, permission-filtered context assembly | CONTEXT_FETCH; trace Gateway context handlers and internal Twin context requests. |
| knowledge | Knowledge retrieval, candidate/review interfaces and knowledge lifecycle | KNOWLEDGE; publication still follows Govern and canonical promotion ownership. |
| session-logs | Session/conversation recording and scoped history | No direct binding; identify retention, redaction, and downstream continuity consumers. |
| continuity | Continuation state, scoped continuity assembly and run linkage | CONTINUITY; preserve Work, actor, approval, and outcome identity across hosts. |
| govern | Policy decisions, approval authority and scoped execution authorization | GOVERN; consumed by the governed capability chain, not automatically by every URL containing “governance”. |
| hermes | Execution orchestration, attempts, evidence and reconciliation | HERMES; explicitly routed and used by governed execution. |
| capability | Existing capability runtime directory | No direct binding found. Current governed dispatch also lives in packages/capability; resolve owner by operation rather than duplicating execution. |
| agent-registry | Agent definitions, versions, bounds and allowed tools | No direct binding found. /api/v1/agents currently routes to INTELLIGENCE; prove registry delegation explicitly. |
| iw-agent-runtime | Bounded agent execution and agent execution-package lifecycle | AGENT_RUNTIME; deployed binding name differs from directory name. |
| intelligence | Insight/proposal and existing cognitive/agent API responsibilities | INTELLIGENCE; separate proposal generation from approval and execution authority. |
| twin-orchestrator | Twin coordination and delegated-work orchestration | TWIN_ORCHESTRATOR declared in test/prod; map actual callers and handoffs. |
| twin-local | Local Twin host/runtime adapter | Local Node process package in the inspected source, not a Gateway-bound Worker. Reuse shared identity/governance/continuity. |
| signals | Signals and bounded observation outputs | SIGNALS declared in test/prod; signals do not confer write authority. |
| telemetry | Operational events, metrics and traces | TELEMETRY declared in prod; define operator and tenant-safe views separately. |
| ai-provider-mcp | AI-provider interaction through approved MCP boundaries | No direct binding found; map credential owner, policy and model adapter. |
| huggingface-inference | Optional inference adapter/runtime | No direct binding found; do not make it a mandatory platform dependency solely because it exists. |
| task-management | Existing task/work runtime responsibilities | No direct binding; reconcile with canonical Work ownership before exposing mutations. |
| core-engine | Existing shared execution/runtime coordination seam | No direct binding; do not introduce a competing orchestrator or canonical writer. |
| deployment-mcp | Approved deployment administration adapter | No direct binding; release controls must use established release authority. |
| conformance | Executable architecture/build assertions | Verification package, not a customer-facing deployed service. |

There is also a declared HUB_CONTROLLER binding to hub-controller-api with a broad /api fallback. Its implementation is outside this 44-directory inventory. Record it as an external runtime dependency, including its owner and exact accepted contracts; do not invent a services/hub-controller directory or treat its generic responses as proof of a specific service integration.

Configuration, activation, authorization, projection composition, and capability dispatch are logical responsibilities that may be hosted in existing services and shared packages. The map is not an instruction to deploy a new microservice for each responsibility. In particular, inspect packages/config-fabric, packages/config, packages/workbench-config, packages/projection-engine, packages/projection-contracts, packages/capability, packages/rbac, packages/tenancy, and packages/contracts.

### Concrete Gateway and application transport map

The following are source-backed entry points at the baseline, not a declaration that every downstream contract is complete. Record the HTTP method, exact operation, rewrite, precedence, authentication and response schema during implementation.

| Entry family | Observed dispatch / owning seam | Required interpretation |
|---|---|---|
| /api/v1/auth/* | Gateway auth handlers | Configured verified identity/session flow (Neon Auth at the inspected baseline), verified membership and access context; no second user identity store. |
| /api/v1/tenants/* | INTERNAL_TENANTS → TENANTS | Track the rewritten downstream path and tenant/operator permissions. |
| /admin/* | INTERNAL_ADMIN → ADMIN | This is not automatically equivalent to the Platform client's /api/v1/admin/* calls. |
| /api/v1/billing/* | INTERNAL_BILLING → BILLING | Entitlements remain separate from security authorization. |
| /api/v1/projections/* | INTERNAL_PROJECTIONS → Gateway projections handler → packages/projection-engine | Preserve the canonical composition contract. ProjectionCanvas is a separate Gateway Worker entrypoint; inspect its actual caller/binding and op: canvas transport. |
| /api/v1/connectors/* and /api/v1/connector/* | CONNECTOR router, with special catalog/lifecycle handling | Inspect delegations to connection, tenant, and sync owners per operation. |
| /api/v1/loader/* | CONNECTOR route target | The URL does not directly identify the LOADER Worker. |
| /api/v1/mcp-pool/* | MCP_POOL | Reconcile with clients that currently declare /api/v1/mcp/* instead. |
| /api/v1/spine-network/* | MCP_CONNECTOR route family plus dedicated semantic tool handling | POST tool execution follows its governed handler; raw tool transport must not bypass approval. |
| GET /api/v1/capabilities; /api/v1/capabilities/status; POST /api/v1/capabilities/resolve | Gateway handlers / capability status and resolution | These do not prove all generic capability mutation or execution paths exist. |
| /api/v1/workbench/capabilities*, /api/v1/workbench/capability-plans*, /api/v1/workbench/action-audit* | Gateway workbench-capabilities handler, packages/capability, GOVERN and HERMES | Product-facing connected actions bind to immutable plans and server-selected routes. |
| /api/v1/knowledge/* and cognitive memory aliases | KNOWLEDGE | Explicitly distinguish candidate, personal, and published organizational reads. |
| /api/v1/continuity/* | CONTINUITY, with special status handling | Preserve scoped continuity contracts and original run/work lineage. |
| /api/v1/context:fetch | Dedicated Gateway context handler | Trace bounded context assembly and CONTEXT_FETCH use; do not expose raw database context queries. |
| /api/v1/agents/* | INTELLIGENCE | Does not directly establish agent-registry access. |
| /api/v1/cognitive/twin*, /api/v1/cognitive/brain*, /api/v1/execution-packages* | AGENT_RUNTIME | Scope agent sessions and executable packages; this is distinct from Twin proposal/handoff handlers. |
| /api/v1/twin/propose and Twin handoff paths | Dedicated Gateway handlers | Verify continuation actor, Work reference, evidence and proposal ownership. |
| /api/v1/pipeline/*; /api/v1/spine/*; /api/v1/hermes/* | PIPELINE; SPINE; HERMES respectively | Trace write authority, effect idempotency, readback and reconciliation for each command. |
| GET/POST /api/v1/onboarding/activation | Gateway onboarding-activation handler | The inspected code persists versioned workspace_activations through its DB dependency; this is not proof that the full Configuration Manager exists. |
| /api/v1/marketplace/apps* and /api/v1/marketplace/installations* | Dedicated Gateway marketplace handlers | Trace installation owner and resulting activation/capability state. |
| /api/v1/workspace/* | Dedicated handlers where matched, otherwise BFF → workflow | Route precedence is part of the contract. |
| GET /health and GET /health/ready | Gateway health/readiness handlers | Service health is distinct from a tenant's activation, data freshness and action readiness. |

App transport must be mapped too. The Platform client base is same-origin /api/v1. Its Next.js configuration at the baseline does not establish a blanket Gateway rewrite. Existing app API handlers must be inspected individually; deployment routing outside that file must be proven separately.

The Console's declared browser rewrites are /api/platform/:path* → Platform /api/v1/:path* and /api/gateway/:path* → Gateway /:path*. Its estate adapter reads Gateway health and Platform discovery/connections/session endpoints. A successful tenant discovery response is not an estate-wide organization inventory.

### Platform Board: page-to-service and return-path map

These are required product mappings. Use the concrete entry families above where they support the operation; otherwise mark the missing operation and implement it in the established owner. Read models below name UI contracts, not new REST routes or tables. If a row has several services, resolve one primary command owner and its downstream dependencies.

| ID / page group | Read contract and service sources | Command authority / state owner | Return to Board and Workbench |
|---|---|---|---|
| B01 Overview | Authorized platform summary: projection composition plus tenants, connector health, activation, Govern pending work and telemetry | Summary is read-only; each CTA dispatches to the owner of its target workflow | Targeted refresh of readiness, coverage, pending decisions and allowed Workbench actions |
| B02 Organization & Access | Bootstrap/membership from One Auth/One Access and Gateway; tenants; admin role/member interfaces | Identity stays with the configured verified provider (Neon Auth at the inspected baseline); tenant/membership operations use tenants/admin and authoritative access policy | Access-change/revocation outcome invalidates protected projections, sessions or capability grants as applicable |
| B03 Connected Environment | Connected-environment contract from connector, connector-sync, marketplace-installation, approved MCP inventory and host bindings | Managed consent/connection owner records references; installation owner records installs; sync owner starts authorized collection | Connection/readiness/scope result updates capability eligibility, activation dependencies and affected Workbench coverage |
| B04 Configuration | Versioned/effective configuration from existing Gateway configuration modules and shared config-fabric/workbench-config contracts | Existing configuration persistence owner must be identified; compile/validate/approve/activate use version checks and Govern where required | Activation of a configuration version invalidates affected binding and projection versions; a saved draft does not |
| B05 Activation Hub | Activation record and per-step evidence from onboarding-activation, marketplace-installation, connector-sync, pipeline and projection readiness | Activation coordinator owns checkpoints; each service owns its step; Govern authorizes protected effects | Verified step outcomes update activation; only satisfied dependencies unlock the relevant Workbench capabilities |
| B06 Capabilities & Extensions | Capability manifest/eligibility from packages/capability and Gateway; extension/schema contracts from their existing registry owners | Capability enablement/configuration owner and Govern; structural changes follow the versioned Spine extension process | New active versions recompute eligible actions and invalidate only dependent projections |
| B07 Business Context | Spine entity/relationship/provenance views; pipeline quality and mapping state; context-fetch bounded context | Mapping owner validates changes; loader/normalizer/pipeline process candidates; only authorized canonical writer publishes into Spine | Entity/provenance/quality outcomes refresh context and dependent views with freshness and coverage |
| B08 Knowledge & Memory | Knowledge search/candidates, scoped continuity/session references, published Spine memory | Knowledge/triage stages; Govern authorizes review; pipeline/canonical writer promotes; session owner handles scoped retention operations | Candidate status updates review UI; successful publication updates authorized retrieval and Workbench continuity |
| B09 Automation & Pipelines | Workflow definitions/runs, Hermes execution evidence, pipeline state, connector-sync progress | Existing workflow owner manages definitions; Govern authorizes effects; Hermes executes; pipeline owns ingest/promotion steps | Run/step/effect/reconciliation outcomes update the same Work and execution evidence in Workbench |
| B10 Governance | Policy, proposal, approval, execution authorization and audit contracts from Govern and relevant audit owners | Govern decides policy/approval; Hermes consumes valid execution authority; UI does not execute provider calls | Approval decision updates pending work; execution completion waits for readback/reconciliation and relevant promotion |
| B11 Adaptation | Projection tuning metadata, versioned configuration, signals and telemetry measurements | Personal preferences use their scoped config owner; shared/structural tuning uses Govern plus config/projection owners | Bounded rollout outcomes update projections, record measurements and retain a rollback reference |
| B12 Health & Usage | Tenant-safe readiness, sync freshness, pipeline backlog, telemetry/signals and billing usage | Read-only by default; acknowledged alerts or supported recovery commands use their operational owner | Status transitions refresh affected actions; missing metrics remain unavailable rather than zero |
| B13 Billing & Settings | Billing/entitlement records plus tenant/workspace settings | Billing owns commercial changes; tenants/config owner owns settings; each uses its applicable authority | Entitlement/configuration outcomes recompute availability without granting security permission |
| B14 Developer Access | Authorized API/MCP metadata, client registrations, grants, tool schemas and allowed capabilities | One Auth/access owner manages clients/grants; managed MCP owners manage approved bindings; Govern remains on effectful calls | Grant/route changes refresh approved discovery and immediately affect authorization; never expose host/service secrets |

### Platform Console: page-to-service and operator-control map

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

### One Auth, Human Workbench and Twin Workbench mappings

| Surface | Service relationship | Required boundary |
|---|---|---|
| One Auth | Configured verified identity (Neon Auth at the inspected baseline) → verified Gateway/session flow → One Access claims/membership resolution → tenants/access policy | Login proves identity; membership, resource permission, commercial entitlement, provider consent and action approval are separately resolved. |
| Platform Board | Tenant management adapters → authenticated Gateway/shared owners → scoped management projections | Owns the management experience, not a second business backend. |
| Platform Console | Operator context → operator-authorized service contracts → estate/tenant-safe operational projections | No automatic elevation from customer roles or unrestricted access to customer content. |
| Human Workbench | Existing app BFF/canvas transport → canonical Projection Engine with authorized context, Spine state and allowed actions | Application and Canvas modes render the same authorized Work and business state. |
| Twin Workbench | Twin proposal/orchestration + bounded context-fetch/continuity + canonical projection + Govern/Hermes commands | Twin and human reference the same Work, plan, approval, execution and outcome IDs. Neither may bypass authority through a direct provider/database call. |
| External host / MCP channel | Managed host binding → Gateway/semantic Bridge → permitted capabilities, governed execution and continuity | Record host/client audience and credential custodian; preserve scope and evidence across handoff. |

Platform pages may consume service-owned management read models. The sole canonical SharedWorkbench composition rule applies whenever a Platform handoff or view renders Workbench business state. A Platform overview or Console estate status adapter must not become a second Workbench composer.

### State ownership, persistence and propagation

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

### Required end-to-end service traces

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

### Known mapping gaps to resolve, not conceal

These are findings from the inspected source, not live incident claims.

1. **Client names and Gateway routes differ.** Platform typed clients declare /api/v1/admin/*, /api/v1/governance/*, /api/v1/memory/*, /api/v1/observability/*, /api/v1/mcp/* and /api/v1/gateway/*. Those families do not have explicit matching service routes in the inspected Gateway dispatch table. Trace the app handler, deployment rewrite and any HUB_CONTROLLER implementation before deciding whether to adapt a client or implement a missing owned route. Record each operation separately; a broad catch-all response is insufficient. Evidence: Platform clients and Gateway dispatch linked above.
2. **Platform's connection state currently has a preview persistence path.** Its [connections handler](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/app/api/v1/connections/route.ts) imports a [server store](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/platform/lib/server/store.ts) implemented with process-local maps. Persistent, shared connection ownership must be wired and demonstrated before this is counted as an operational connection registry. Preserve provider-account, tenant/workspace and host-binding distinctions when reconciling these records.
3. **The named projection service is not proof of canonical composition.** The [services/projection entrypoint](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/projection/src/index.ts) provides domain/frame assembly, while the inspected authenticated canonical path imports packages/projection-engine in Gateway. Map the actual transport/composer and any retained compatibility worker explicitly.
4. **One Access has a compatibility boundary.** Gateway source contains a temporary inline authority resolver, and its root/prod authority/audience service declarations point to Gateway entrypoints. Resolve the canonical module reuse and production membership behavior before describing a standalone One Access deployment as the active authority.
5. **Environment binding sets differ.** The inspected test declarations do not list several root/prod bindings, including ADMIN, BILLING, TENANTS, BFF and MCP_POOL. Root/prod declarations also differ from each other. Verify the effective configuration for each deployment, including intentional local/inline paths; never assume one environment's wiring proves another's.
6. **Configuration ownership needs operation-level evidence.** The [runtime-wiring module](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/runtime-wiring.ts) describes a narrow bootstrap/tenant configuration surface. The [activation handler](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/onboarding-activation.ts) persists versioned activation records. Trace the full draft, compile, active-version, rollback and rollout lifecycle before declaring Configuration Manager complete.
7. **Console data sources need audience proof.** Its current estate adapter derives several organization/workspace/user views from Platform discovery and session responses. Resolve separately authorized estate inventory and tenant support contracts before expanding these into cross-tenant administration.
8. **Directories include different runtime kinds.** conformance is a verification package and twin-local is a local Node runtime. Other unbound directories may be internal, optional, partial or retained for compatibility. Record their actual kind and lifecycle instead of deploying all 44 as Workers.

Treat these as work items assigned to existing owners. Keep unrelated working paths intact. Missing server work must result in a precise blocked action or truthful unavailable state, while other authorized implementation continues.

### Machine-readable service map and completion gates

Maintain **docs/platform/service-map.yaml** (or the repository's established equivalent) as the implementation mapping. Generate or maintain the human-readable matrix from the same records so it cannot silently diverge from the application. This file describes the existing deployment and required repairs; it does not provision infrastructure.

The manifest must contain:

| Record | Required fields |
|---|---|
| Baseline | Repository/revision, inspection time, environment, source evidence and responsible maintainer/team from the existing ownership registry |
| Surface operation | Stable operation ID, Board/Console/One Auth/Workbench audience, page/component/action, app adapter or BFF, permitted actor classes |
| Transport | Method, exact route or RPC/tool operation, rewrite, dispatch precedence, gateway handler, downstream service/package entrypoint, request/response/error contract and version |
| Runtime | Runtime kind, deployable name, environment-specific service binding/entrypoint, external dependency, queue/scheduler consumer, region where material |
| Authority | Identity verifier, tenant/workspace/resource scope, permission/policy evaluator, entitlement gate, consent owner, approval rule, service-to-service assertion and revocation behavior |
| State | Primary writer, read models, physical store binding, schema/table/object/collection, transaction boundary, retention/deletion responsibility and sensitive-field handling |
| Command safety | Expected versions, plan/configuration/policy versions, idempotency scope, retry/deadline/cancellation behavior, unknown outcome handling and recovery owner |
| Propagation | Produced/consumed event schemas, delivery/replay rules, dedupe/version ordering, invalidation/subscription targets and stale/partial states |
| Closure | Command acknowledgement, final outcome, provider readback where applicable, reconciliation/promotion condition and the UI proof of completion |
| Operations | Trace/correlation/causation, metrics and health source, capacity/rate limits, failure dependency, runbook/support owner and redacted diagnostic fields |
| Compatibility | Retained aliases/shims, contract compatibility, migration owner, rollout/rollback and removal criteria |
| Verification | Separate inventory/code/environment/runtime evidence, test/check reference, revision/time, denied-access case, missing dependency and blocker impact |

Store secret references only; never embed credentials, tokens, connection strings or provider secrets.

An illustrative partial record based on the inspected activation seam follows. Null fields are unresolved and must not be treated as completed wiring:

```yaml
schema_version: 1
baseline:
  repository: SpineInnovTech/spineworkspace-live
  revision: 94e93a1e124790dd3226dec4278fc0b074cb1b54

operations:
  - id: platform.activation.save
    surfaces: [platform-board.activation]
    audience: tenant
    app_adapter: null
    entry:
      method: POST
      gateway_path: /api/v1/onboarding/activation
      handler: services/gateway/src/onboarding-activation.ts
    owner:
      runtime: gateway
      kind: in_process_module
      responsible_team: null
    contract:
      config_type: ActivationConfig
      record_type: ActivationRecord
      transport_schema_validated: false
    authority:
      actor_source: verified_gateway_session
      tenant_source: verified_gateway_session
      workspace_resolution: tenant_primary_workspace
      exact_permission_or_policy: null
    state:
      logical_record: workspace_activations
      observed_dependency: deps.db
      resolved_environment_binding: null
    propagation:
      event_contract: null
      board_invalidation: null
      workbench_invalidation: null
    evidence:
      source_observed: true
      environment_resolved: false
      runtime_verified: false
    status: mapping_incomplete
```

For implementation, every Board ID B01–B14 and Console ID C01–C13 must resolve to one or more operation records, and every visible actionable control must resolve to a specific command record. Include shared One Auth and Human/Twin handoffs. Classify every inventoried service/package as used, internal dependency, optional, compatibility, verification-only, local runtime or out of current scope, with evidence.

Add focused gates for the concrete risks:

- A live action cannot be marked integrated if its app proxy, route, owning handler, contract or environment dependency is unresolved.
- Read and command ownership must agree with the canonical authority model; a BFF or UI cannot become an unrecorded canonical writer.
- Operator actions need a distinct verified operator authorization path. Test tenant and resource denial at the owning boundary.
- Required bindings, method-specific handlers and contract versions must match the selected environment; a health response or a compatible-looking JSON shape cannot satisfy this gate.
- Provider effects require their applicable approval, idempotency, readback and reconciliation proof.
- Successful canonical publication must be visible through the authorized read/projection path; test stale cache and permission-change behavior where it affects the first proof.
- Every implemented asynchronous operation needs a recoverable pending/failed/unknown state and an identified retry/replay owner.
- Report code-wired but unverified, missing and blocked operations explicitly. Do not replace these with demo fixtures in the integration report.

Prioritize these gates for the first complete vertical workflow and consequential boundaries. Avoid broad test expansion unrelated to a concrete remaining integration risk.

## Identity and access map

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

## Twin Workbench services and command ledger

## Complete service and transport map

Map every surface read, command and state transition to its owner. The following is the baseline integration map; verify selected environment bindings and actual callers before implementation.

| Surface / responsibility | Existing application or contract | Service / authority | Transport and implementation requirement |
|---|---|---|---|
| Identity and entry | Current apps/web session path; One Access contracts | Configured Neon Auth and Gateway identity/membership | Verified server session; browser tenant selection cannot grant membership |
| Shared shell and domain/profile | packages/workbench-config | Gateway authority + current registries | Host/domain/profile request a projection, never authority |
| SharedWorkbench composition | packages/projection-engine, packages/projection-contracts | Gateway composition path | Sole canonical composer; preserve filtered scope and evidence state |
| Consolidated read | projection-route-loader; server/gateway-transport | Gateway named projection entrypoint | Service-binding RPC query with op projections/context/canvas; read only |
| Compatibility assembled read | apps/web/api/workbench/assembled-route | Gateway projection profile + context contracts | Audit compatibility envelope; no duplicate frontend truth model |
| Projection invalidation | Workbench events stream; Canvas stream alias | Gateway/current event owner | Authenticated invalidation; separate from collaborative document operations |
| Twin contextual proposal | apps/web/api/twin/propose | Gateway twin-proposal | POST /api/v1/twin/propose; proposal only |
| Twin interaction | apps/web/api/twin | Existing capability and context owners | Store/ask/analyze/assign/approve/signals; raw execute remains blocked |
| Canonical Work persistence | apps/web/api/twin/work; create-canonical-work-record | Approved Pipeline/Spine writer contract | Server validates completion evidence; audit direct runtime SQL fallback |
| Goal context | packages/context-contracts/goals-canvas; existing goals-context API | Goal/Spine/context owners | Product/services operating profile, actual goal relationships and metrics |
| Capability resolution | packages/capability; services/capability where wired | Gateway dedicated capability handlers | Resolve current capability/input schema and eligible actor/target |
| Plan and approval | Existing capability prepare/approve contracts | Govern + dedicated Gateway handlers | Exact version, policy, expiry and approver authority |
| Execution | Existing execute/handoff contracts | Hermes / explicitly selected adapter | Gateway route /api/v1/hermes and dedicated action routes; no browser provider call |
| Receipt and action audit | capability receipt client + verify-receipt route | Server verifier + authoritative action audit | Readback/reconciliation evidence, not receipt-string presence |
| Knowledge retrieval | Knowledge/context contracts | services/knowledge; context-fetch/context as actually wired | Gateway /api/v1/knowledge; authorized source search and provenance |
| Continuity | Shared session/checkpoint contracts | services/continuity | Gateway /api/v1/continuity with dedicated status handling where applicable |
| Cognitive runtime | Approved cognitive contracts | services/iw-agent-runtime through configured AGENT_RUNTIME | Gateway cognitive/twin, cognitive/brain and execution-package routes |
| Coordination | Existing observe/coordination contracts | services/twin-orchestrator if selected and wired | Trace activation, queue and approval checks; do not infer active ownership from comments |
| Local host runtime | services/twin-local | Approved host adapter | Same one-Twin identity/context; no separate unrestricted Twin product |
| Agent catalogue and assignments | Existing agent registry/runtime contracts | services/agent-registry and intelligence/runtime as configured | /api/v1/agents currently routes to INTELLIGENCE; map actual registry path rather than inventing one |
| Models and reasoning routes | Current intelligence/provider contracts | services/intelligence; provider services where wired | Allowed route, budget, health and data policy; no fixture model availability |
| Connected environment | Connected-ecosystem contract | Connector/managed-host owners | /api/v1/workbench/connected-ecosystem and actual connector routes |
| Marketplace installation | Shared installation contract | services/marketplace-installation | /api/v1/marketplace/installations via Gateway; access and hydration evidence |
| Internal capability pool | Existing pool registry/routing contract | services/mcp-pool | Internal service bindings; no public Pool endpoint or raw browser invoke |
| Frontend MCP evidence | Workbench MCP summary contract | Gateway workbench-mcp-pool | GET /api/v1/workbench/mcp-pool; replace hardcoded connection declarations |
| External-host MCP | Spine Network contracts and selected host adapter | services/mcp-connector; apps/mcp-servers ownership to verify | /api/v1/spine-network and selected public host endpoint; same grants/governance |
| Ingestion and sync | Connector/Loader/Pipeline contracts | connector, connector-sync, loader, webhook-ingress, pipeline as wired | Single existing ingest pipeline; Twin does not start duplicate background polling |
| Signals and telemetry | Signal/event contracts | services/signals, services/telemetry and current event owners | Authorized observation, provenance, dedupe and bounded subscribers |
| Workflow/scheduling | Existing workflow/task contracts | services/workflow, services/task-management | Use active route mapping; generic workspace BFF routes to workflow, not services/workbench |
| Canvas documents/collaboration | Existing Canvas contracts and candidate Knowledge schema | Authoritative document owner to confirm | Durable revisioned CRUD/ops and ACL; current read RPC/stream are not a persistence API |
| Schema/extension changes | Base Spine and extension contracts | Existing schema/triage/governance/canonical owners | Versioned additive proposal; no auto schema mutation from Twin |
| Tenant/commercial controls | Platform and One Access adapters | tenants, billing, admin, existing access authority | Display entitlement prerequisites; entitlements never replace permissions |

services/projection, services/context and other directories may be scaffolds, compatibility components or unselected release targets. A directory name is not evidence that a Worker is deployed, bound or authoritative. Record root/test/production differences and fail closed when the selected binding is missing.

Do not add one independent API read per widget merely because it is easy. Preserve the canonical projection transport, aggregate only under server authority, and use scoped invalidation for refresh. Keep commands explicit with their own authorization and evidence semantics.

## Surface-to-command implementation ledger

Before broad UI work, create a checked-in ledger for every important interaction. Each row must record page/facet, user intent, entity/Work scope, read contract, command, owner, authorization, persisted state, evidence/readback, failure state, active environment binding, and verification evidence.

| Interaction | Minimum connected behavior | Success evidence |
|---|---|---|
| Ask about selected Work | Authorized bounded context, useful cited response, continuation saved in correct scope | Reopen same Work/session with permitted context |
| Create Work from intent | Resolve objective, scope, goal and owner; persist through canonical owner | Readback of the same Work in Human and Twin views |
| Propose a next action | Current capability resolution and frozen structured plan | Inspect exact plan/version and target before approval |
| Approve/reject/redirect | Current policy and approver authority; idempotent decision | Shared approval state and resulting plan lifecycle |
| Delegate to specialist | Bounded assignment and budget; dispatch only to ready authorized runtime | Assignment, progress and completion evidence linked to Work |
| Execute approved action | Revalidate, dispatch once per permitted attempt, observe result | Provider evidence plus reconciliation; no optimistic completion |
| Verify outcome | Compare authoritative source readback to expected result | Explicit reconciled/mismatch/unverifiable state |
| Save Canvas | Durable accepted revision; correct document and source ACLs | Reload and another authorized session see accepted revision |
| Apply Twin Canvas edit | Review exact diff and base revision; resolve conflicts | Correct accepted operation history, no lost human edits |
| Store memory | Explicit permitted scope or triage candidate | Readback of that scope and publication state |
| Resume/handoff | Current permission/freshness check and bounded context | Same Work/version without replaying a completed action |
| Install/request capability | Contextual handoff to Platform/One Access, return to same Work | Authoritative installation/grant/readiness state refresh |
| Pause automation | Authorized scheduler command and pending-run handling | Readback confirms paused state; in-flight work shown accurately |
| Switch mode/domain | Reuse identifiers and reauthorize requested context | No duplicated Work, leaked data or reset approval |
| Export/share artifact | Recipient and source permission/redaction checks | Authorized resulting artifact and provenance |

Use this ledger to identify missing backend contracts before presenting controls as functional. A disabled control must state the actionable prerequisite; a forbidden resource should not disclose sensitive metadata in its explanation.

## MCP Marketplace map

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

## Connector Marketplace and Managed Connectors map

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

## Source specifications

- [Platform and Platform Console](https://chatgpt.com/library?file_id=libfile_341c5dd804f88191b06ace386f4f2a41&account_id=personal)
- [One Auth and One Access](https://chatgpt.com/library?file_id=libfile_d1849e000ef881918f7b1fcc46e187bb&account_id=personal)
- [Twin Workbench](https://chatgpt.com/library?file_id=libfile_3f4a503936fc8191b4ee3b4639eac986&account_id=personal)
- [MCP Marketplace](https://chatgpt.com/library?file_id=libfile_a6204fcd36fc8191b2a8521f79dab589&account_id=personal)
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
