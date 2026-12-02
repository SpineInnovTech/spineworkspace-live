# Spine Tools MCP — Complete Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-services` owns the Cloudflare public semantic/MCP runtime. Platform and supporting consoles consume its administration contracts; the Lovable Workbench remains an independent API consumer. Publish only client-safe versioned schemas/SDK artifacts to frontends. Preserve the public/internal tool boundary independent of repository layout.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Run the Spine Tools public protocol and semantic service on Cloudflare. Configuration/publication diagnostics belong in the Vercel application family. The Lovable Workbench uses the same Cloudflare Work/context/governance owners through its approved application contracts; it need not introduce an internal MCP hop to reach them. Preserve one logical secured entry and current public/internal exposure boundaries.

## Mission and contract boundary

Build Spine Tools MCP as the governed semantic interface through which an approved host can use Spine Workspace context, Work, knowledge, permitted memory and action preparation. Every host receives the tools and data permitted for the current actor, tenant/workspace, resource, audience and purpose. The interface must use the same business context, Work records, governance and outcomes that appear in Twin Workbench.

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), [Integration Manager](integration-manager.md), [Continuity Bridge](continuity-bridge-mcp.md), [MCP Marketplace](mcp-marketplace.md), [Twin Workbench](twin-workbench.md) and [Service map](service-map.md). This prompt defines product behavior and implementation requirements; it does not authorize deployment, a new public server, marketplace submission or package publication.

The ratified architecture separates the host-facing semantic tools from the transport-independent Continuity Bridge. They share one logical One Access-secured entry and the same Spine Fabric and governance system. Existing implementation files overlap, so service or filename boundaries must not be mistaken for public API boundaries. The Bridge's internal operations are not automatically public tools. [Architecture ADR][ST_ADR]

Prove one complete host workflow first: the user supplies permitted Spine context, uses a real eligible native or managed capability, completes the required approval/execution/readback flow, and sees the resulting Work/context persist across sessions. Multiple hosts are an expansion path, not a prerequisite for this product to be useful.

## What Spine Tools owns

| Responsibility | Required behavior | Owning dependency |
|---|---|---|
| Public semantic discovery | Advertise only ratified, implemented tools permitted to the actor and publication audience | Public tool registry and One Access |
| Context access | Return bounded business context, Work, changes, evidence and provenance | Context, Spine and projection owners |
| Knowledge and memory access | Filter by resource/purpose/retention permissions and distinguish accepted knowledge from candidates | Knowledge/memory and access owners |
| Twin assistance | Use the one shared Twin and preserve Work/context identity | Twin orchestration and Work owners |
| Action discovery/preparation | Resolve eligible capabilities, prepare exact plans and explain blockers | Capability Manager, Integration Manager and Govern |
| Approval continuation | Direct the authorized human to the exact Workbench plan | Interactive Workbench approval authority |
| Observation submission | Admit bounded observations through the approved candidate/intake path | Pipeline and memory review owners |
| Continuity access | Read permission-filtered continuity and reference bounded exchanges | Continuity Bridge and existing continuity owners |

Spine Tools does not independently own provider credentials, tenant membership, connection lifecycle, canonical business data, approvals, execution routing or user memory. Keep resource handles scoped and stable. Changes to tool presentation must not create a second state system.

## Verified source baseline and parity

The inspected commit is `94e93a1e124790dd3226dec4278fc0b074cb1b54`. The exported public tool array in `services/mcp-connector/src/continuity-bridge.ts` contains **29 definitions**. The base client array in `packages/spine-network/src/index.ts` also contains those **29 names**. Some comments and the historical ADR snapshot contain older counts; use exported definitions and behavior when assessing current parity. [Public definitions and handlers][ST_SERVER] [Client definitions][ST_CLIENT]

The client separately defines four RAG candidates: `rag_ingest_document`, `rag_hybrid_search`, `rag_get_entity_knowledge_graph` and `rag_synthesize_context`. The `enableAcieRagTools` option defaults to false. Enabling that flag is not proof of a ratified public contract, supported server handler, approved exposure or released npm package. Treat these four as a distinct candidate expansion until all those gates pass. Source package metadata and discovery version strings do not prove what was published or deployed. [Client definitions][ST_CLIENT]

The current service also contains provider capability definitions and five internal continuity operations. They are separate inventories. A browser, SDK, marketplace catalogue or generic `/invoke` adapter must not concatenate these inventories and expose them as a larger public tool list. Public `tools/list` remains subject to effective scope and supported host publication profiles. [Public definitions and handlers][ST_SERVER] [MCP dispatcher][ST_ENTRY]

## Base semantic tool catalogue

The following table records the 29 exported base names. It is a source inventory and target parity check, not a claim that every tool is live for every host, role or tenant. Inspect each handler's schema, current authorization and downstream evidence before certifying it.

| Group | Exported tool names | Expected outcome and boundary |
|---|---|---|
| Personal and active context — 3 | `get_my_continuity`, `get_active_context`, `get_my_focus` | Permitted continuity, active Work context and focus; no global user/session dump |
| Context and business relationships — 7 | `get_context`, `get_changes`, `get_related`, `get_history`, `get_business_context`, `get_entity_detail`, `get_context_continuity` | Bounded entity/context/history references with access filtering, freshness and provenance |
| Commitments, decisions and knowledge — 4 | `get_commitments`, `get_decisions`, `get_permitted_memory`, `get_relevant_knowledge` | Scope-aware retrieval that distinguishes accepted state, observations and candidates |
| Twin and Work — 4 | `ask_twin`, `assign_twin`, `get_prepared_work`, `get_work` | One shared Twin and durable Work lineage; assigning work does not bypass action governance |
| Governed capabilities — 4 | `get_available_actions`, `prepare_action`, `get_action_plan`, `approve_action` | Eligible action discovery and plan lifecycle; MCP approval continues to verified human Workbench approval |
| Observation intake — 1 | `store_in_spine` | Validated observation or memory-candidate submission; receipt is not canonical promotion |
| Goals, signals and impact — 6 | `get_goals`, `get_kpis`, `get_signals`, `get_evidence`, `get_change_impact`, `get_impact_summary` | Permission-filtered operational context and evidence-backed impact |

Provide stable descriptions, strict input schemas, bounded pagination where appropriate, output contracts and explicit error classes. Use exact registered identifiers rather than aliases inferred from display labels. Any compatibility alias must resolve to the same verified contract and must not become a path into an internal handler.

Tool read/write annotations help host presentation; the server still enforces authorization and behavior. Read tools can disclose sensitive information, and an ostensibly read-only lookup may trigger work in a downstream system. Audit the actual handler and return schema. Do not infer safety from the word `get`, a description or a host's read-only label.

## Authority and discovery contract

The Gateway verifies the selected identity and resource audience, resolves membership and builds the server actor context. Public tool arguments do not supply authoritative tenant or user identity. A requested entity, Work item, plan or account reference is resolved against the actor's permissions on every operation. Reject stale, cross-tenant, wrong-audience and revoked references explicitly.

At discovery time, expose only tools permitted by current actor scope, host compatibility and approved publication profile. At invocation time, recheck the current actor, resource, binding and policy. A tool listed before revocation cannot be invoked successfully afterward solely because the host cached its description.

Publication profiles identify the exact host/client channel, supported tool set, annotations, disabled capabilities, authorization profile, endpoint profile, reviewed artifacts and manifest version/digest. Cross-host continuity contracts already contain a `HostPublicationProfile`; align with it rather than inventing a parallel catalogue grant. Interface presence is an implementation starting point, not certification that any host is supported. [Cross-host contracts][ST_CROSS]

Configure supported protocol versions, transports, resource/origin metadata and callback profiles from validated deployment settings and approved adapters. Negotiate or advertise the applicable version according to that version's protocol. A version string in source is not conformance evidence. Explicitly test the selected host and protocol revision; do not apply one revision's session behavior to every other revision.

Connecting Spine to a host preserves the host's control over other connectors and private conversations. An MCP server cannot assume it can enumerate those connectors, read their credentials, or invoke their capabilities through another server's connection. Integration Manager records supported discovery evidence and separately validated route bindings. [MCP architecture][ST_MCP]

## Three behavior contracts that must remain explicit

### `prepare_action` produces a plan

Resolve the requested semantic operation against current account/resource grants and compatible eligible routes. Normalize and validate arguments. Produce an immutable or versioned plan containing the intended effect, account, route, resource scope, policy decision, expected evidence/readback, expiry and any approval requirement. The current handler prepares a plan and explicitly does not execute it. [Action handlers][ST_SERVER]

Return useful next steps when the plan is blocked: missing connection, wrong account, required consent, unavailable capability, unsupported verification, policy denial or missing human approval. Do not disguise preparation as a completed provider action. Do not change route or account behind an existing approved plan.

### `approve_action` cannot approve through an AI-host call

The current MCP handler first checks whether the actor has an approval role, then returns `approval_pending_human_verification` and a Workbench approval path. The protected approval is performed through the verified interactive Workbench session at `/api/capability/approve`, bound to the exact plan version. A caller-provided claim that a human approved, a chat message saying yes, an approval-role token or a `human_present` flag does not replace that session. [Approval handler][ST_SERVER]

Build the host response as a continuation: explain that the plan awaits human verification, identify the intended effect and target account, and return the trusted approval link or an explicit configuration blocker. Use the configured application origin. When that origin is missing, preserve the current relative-path/unavailable behavior or a documented compatible error; never construct a guessed production URL.

After approval, the originating host may poll or receive a supported callback for plan status using the same authorized reference. Execution requires the current approved execution contract and applicable binding validation. Approval completion must not allow the host to alter the approved arguments or substitute another account.

### `store_in_spine` is not a direct canonical-write tool

For a host observation, the current handler requires the configured pipeline queue and returns `observation_queued`, `governance_state: pending_review` and `canonical: false`. A queued receipt proves intake only. The memory path proposes a candidate through the existing memory mechanism. Neither path makes a provider connection active, grants ingestion or proves accepted canonical truth. [Observation handler][ST_SERVER] [Observation contract][ST_OBSERVATION]

Keep three data paths distinct. Deterministic operational source facts use approved connector intake, validation/normalization and canonical write policy. Cognitive interpretations and organizational memory use candidate/review/promotion governance. External effects use approved plan, execution, provider readback, reconciliation and canonical commit. Do not impose the cognitive-memory review path on every routine source record, or use source intake to bypass memory or action governance. [Architecture ADR][ST_ADR]

## Service and return-path mapping

For every public tool, maintain a checked operation manifest: name/version, input/output schema, required actor/resource authority, Gateway dispatch, owning service or package, state touched, asynchronous dependencies, error behavior, evidence and user-visible return path. The table below defines the major families; implementation must resolve each individual tool without replacing that work with a generic HTTP forwarder.

| Public operation family | Existing source entry and owner | State or evidence returned | Surface that reflects completion |
|---|---|---|---|
| Protocol discovery and tool dispatch | Gateway host route → `services/mcp-connector/src/index.ts` → ratified public handler | Supported protocol/profile, permitted tools, request identity | Host and publication diagnostics |
| Context, entities, changes and evidence | Public handler → existing context/Spine/knowledge/continuity dependency | Permission-filtered facts/references, freshness and provenance | Host and canonical SharedWorkbench projection |
| Twin and Work | Public handler → existing Twin and Work coordination | Durable Work/proposal identity and current state | Shared Twin Workbench and host |
| Available actions and plans | Public handler → capability/access/connection owners → Govern | Eligible route reasons, exact plan/version, policy and next step | Host, plan detail and Workbench approval |
| Interactive approval | Host continuation → verified Workbench session → `/api/capability/approve` | Human approval of the exact plan version | Plan status in Workbench and authorized host |
| Execution after approval | Approved execution owner → selected host/managed provider adapter | Provider result, attempt identity, readback and reconciliation | Work/context after accepted canonical publication |
| Observation/memory intake | Public handler → configured pipeline or memory proposal owner | Candidate/receipt identity and honest promotion state | Review/intake status and later permitted context |
| Continuity retrieval | Public handler → existing continuity/Bridge owner | Bounded checkpoint/context references and resume state | Host and Workbench continuity view |

The current server module `services/mcp-connector/src/continuity-bridge.ts` contains both public semantic handlers and internal continuity code. Preserve compatibility while isolating exports, authorization and tests by contract. A physical refactor is optional until a concrete maintainability or boundary requirement justifies it; no internal MCP hop is required between in-process owners. [Handlers][ST_SERVER]

## Internal operations and publication boundary

Keep these five internal operations out of the base public tool contract: `project_context`, `relay_state`, `handoff_agent`, `fetch_secret_refs` and `delegate_action`. They require their own service/adapter authority, subject/resource validation and audit. The Bridge specification defines their behavior and limitations. A private registration, marketplace listing, SDK feature flag or file export is not permission to expose them publicly. [Internal definitions][ST_SERVER]

In particular, `fetch_secret_refs` is an internal, package-bound host-adapter operation with tenant, adapter identity, declared-reference, package-state and expiry constraints in current source. Do not publish it, use it as a general token broker or return credential values in host-visible tool responses. Preserve the approved credential ownership model; when an internal executor needs an authorized secret, its reference-resolution path stays inside that executor's trust boundary.

Provider-specific raw tools should be mapped to approved semantic capabilities or remain in the appropriate private host/runtime context. Do not make every discovered native tool a new globally published Spine tool. This keeps the public contract reviewable while supporting many accounts and providers behind compatible capabilities.

## Host workflow and continuity

Start with the current user and a selected Work item. The host retrieves permitted context and learns which semantic actions are available. Integration Manager and Capability Manager resolve the supported host or managed route. The user reviews the prepared plan in Workbench, and the approved executor performs the exact effect. The host receives the actual result state: completed with verified evidence, failed, pending, or requiring reconciliation.

Continuity Bridge carries the bounded context and result references back into the shared Work record. A new session can retrieve the permitted continuity and resume the same business task. Resume is not re-execution; current grants, revision, expiry, account and plan state are checked again. Another host receives that Work only through explicit target authorization and supported delivery. One host never inherits another host's native tool credentials merely because both connect to Spine.

Do not claim that an external AI host will automatically call the return tool or complete readback. Where the host cannot reliably do so, expose pending evidence and provide a supported callback, reconciliation job or explicit user continuation through the proper owner. Product completion depends on a verified outcome, not on a conversational assertion that an action succeeded.

## Error, retry and observability requirements

Use structured, bounded errors for authentication, membership, audience, scope, missing resource, denied resource, stale plan, incompatible schema, unavailable route, missing configuration, approval required, provider limit and unknown effect. Preserve the correlation/request/Work/plan references needed for recovery without leaking credentials, private entity fields or cross-tenant metadata.

Reads may use bounded safe retries according to their consistency contract. Writes and preparation calls require durable idempotency semantics. An unknown write result stops automatic route failover and enters reconciliation. A rejected or expired plan cannot be made executable by resubmitting the same arguments to a more privileged route.

Record tool name/version, host/publication profile, actor and tenant references, resource class, latency, result class, policy decision reference and downstream trace linkage. Redact payloads using the existing observability policy. Distinguish prepared, approved, dispatched, provider-reported, readback-verified, reconciled and canonical states in metrics. Never use tool-call volume as a proxy for completed customer Work.

## Infrastructure independence and source migration items

Use logical bindings for identity, Gateway, context, metadata, queue/event transport, approved host adapters, execution and observability. Validate required configuration at startup or activation, and report a blocking dependency when missing. The inspected client has a configurable `gatewayUrl` with a literal production fallback; audit and migrate that fallback according to the user's configuration rule. A local test, preview or missing configuration must not silently reach a production origin. [Client configuration][ST_CLIENT]

Provider-specific adapters may contain provider-specific protocol logic. The selected backend runtime is Cloudflare. Keep database, identity, secret and event dependencies explicit through their approved configured adapters, while preserving stable product contracts. Configuration selects a supported adapter and its validated environment profile; it cannot safely make arbitrary URLs or unreviewed code into authorized execution targets. Use existing managed infrastructure instead of rebuilding infrastructure services within the MCP implementation.

The Bridge, semantic tools and management adapter can share a deployment where appropriate. Keep logical authority and API contracts explicit regardless of physical packaging. Do not create a second public server or auth flow simply to mirror documentation filenames.

## Build sequence and meaningful acceptance

| Stage | Deliverable | Acceptance evidence |
|---|---|---|
| 1 — contract audit | Server/client/profile inventory and per-tool operation map | Exact 29-name base parity; candidate/internal inventories remain separate; source versus deployed status recorded |
| 2 — authorized context | Selected host authenticates and reads real permitted context | Cross-tenant/resource denial, scope-filtered discovery, revocation after discovery and honest unavailable state |
| 3 — governed action | Available action, exact plan, human approval continuation and approved execution | MCP approval cannot substitute for Workbench; plan mutation fails; correct account and provider readback are proven |
| 4 — accepted result | Observation or execution evidence reaches the right intake/reconciliation owner | Queued candidate remains non-canonical; accepted deterministic source path and reviewed memory path remain distinct |
| 5 — durable continuity | Same Work resumes after host/session interruption | No duplicate effect, stale grant denied, scope-limited context and current plan/outcome visible |
| 6 — controlled distribution | Host-specific package/manifest, documentation and conformance evidence | Approved profile only; internal operations absent; each enabled candidate independently verified before release |

Also verify unknown tool/alias handling, schema validation, output bounds, missing origin/queue behavior, cached discovery after revocation, account substitution, plan expiry, callback duplication and interrupted provider writes. Use meaningful service/contract or controlled end-to-end checks appropriate to the touched path; avoid a test suite that merely repeats the implementation's constants.

Report the exact tested source revision, environment, host version, protocol/transport, publication profile and supported behavior. A successful protocol handshake does not prove provider execution, continuity delivery, canonical promotion or marketplace acceptance.

## Copy-ready implementation brief

> Build the governed Spine Tools MCP interface on the existing One Access-secured Gateway and semantic handler contracts. Read the shared contracts, configuration rules, Integration Manager, Continuity Bridge, Twin Workbench and MCP Marketplace specifications. Begin with an inventory of the exported 29 public semantic tools, matching base client definitions, current per-host publication profiles, internal operations and optional RAG candidates. Keep these inventories separate.
>
> Map every tool to verified actor/resource authority, its real owning service, exact input/output schema, durable state and visible return evidence. Implement permission-filtered discovery and reauthorize at invocation. Reuse the same Work, Twin, context, capability, connection and governance owners as the first-party product. No public argument, tool annotation or cached manifest may create authority.
>
> Preserve the concrete behavior of action preparation, interactive approval and observation intake: prepare a plan without executing; make MCP `approve_action` continue to verified human Workbench approval of the exact version; return queued/candidate state honestly from `store_in_spine`. Execute through the approved route and reconcile provider evidence before canonical publication.
>
> Prove one host completing and resuming useful Work with its existing authorized capabilities. Keep internal continuity and secret-reference operations private. Use trusted configuration and approved infrastructure adapters, eliminate unsafe environment fallbacks, and certify only tested host/protocol combinations. Return the implemented mapping, meaningful verification evidence, known blockers and release-ready artifacts without automatically deploying or publishing them.

## Sources

[ST_ADR]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/docs/canonical/adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md
[ST_SERVER]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/continuity-bridge.ts
[ST_ENTRY]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/index.ts
[ST_CLIENT]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/spine-network/src/index.ts
[ST_CROSS]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/contracts/src/platform/cross-host-continuity.ts
[ST_OBSERVATION]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/host-observation.ts
[ST_MCP]: https://modelcontextprotocol.io/specification/2025-11-25/architecture
