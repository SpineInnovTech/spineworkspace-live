# Continuity Bridge — Complete Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-services` owns authoritative continuity/boundary/checkpoint/delivery/return operations. Work/resume UX is in `spineworkspace-workbench`; customer administration is in `spineworkspace-platform`; operator recovery views are in `spineworkspace-support-apps`. Share versioned contracts and Work lineage without a cross-repository source dependency.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Run authoritative continuity, boundary, checkpoint, delivery/return and resume coordination through Cloudflare services. Present customer Work/resume interactions in the Lovable Workbench and operational configuration/diagnostics in Vercel applications. MCP remains one supported adapter, with the same One Access, Work and governance owners across the surfaces.

## Name, purpose and product boundary

Build Continuity Bridge as the transport-independent continuity layer for Spine Workspace. It carries authorized context, Work references, bounded state, handoffs and outcome evidence between a user, Twin Workbench, an approved host and an approved execution environment. MCP is one adapter through which that capability can be consumed. The filename retains “MCP” to match the requested documentation set; the architecture does not restrict the Bridge to MCP.

The ratified architecture defines Spine Tools as the host-facing semantic capability surface and Continuity Bridge as the communication/context-exchange layer. Both share one logical One Access-secured entry, Spine Fabric, capability system and governance model. Keep this boundary even where code lives in the same module or deployment. Do not create a second public MCP server, independent login, canonical store or approval system merely because the Bridge has its own document. [Architecture ADR][CB_ADR]

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), [Integration Manager](integration-manager.md), [Spine Tools MCP](spine-tools-mcp.md), [Twin Workbench](twin-workbench.md), [One Access](one-access.md) and [Service map](service-map.md). The user requires validated configuration and established infrastructure adapters. This prompt specifies product behavior, contracts, recovery and proof; it does not authorize publishing endpoints or connecting additional external accounts.

## The first useful result

The first result is continuity within one complete host environment. A user starts Work with permitted Spine context, uses that host's existing authorized capabilities, returns bounded outcome evidence, and later resumes the same Work from a new session or Twin Workbench. The Bridge remains useful when there is only one external host.

Cross-host transfer is a subsequent capability. It requires an identified target, supported delivery adapter, current target authorization, a bounded projection and explicit receipt. Connecting two hosts to Spine does not let one inspect the other's private chats, native credentials or private tools. The host remains responsible for its own internal execution and disclosure boundaries. [MCP architecture][CB_MCP]

Continuity is durable business state: what Work is being done, which accepted facts and evidence matter, what has been prepared or approved, which effects occurred, and what remains open. An MCP transport session identifier, browser login, conversation summary or accepted network request cannot by itself establish that continuity.

## Relationship to the rest of the platform

| Component | Owns | Bridge relationship |
|---|---|---|
| One Access | Actor identity, membership, grants, audience and revocation | Authorizes release, target access and each resume/return operation |
| Integration Manager | Host/account/binding lifecycle and supported connected estate | Supplies source/target binding identity, eligibility inputs, health and current adapter support |
| Spine Tools MCP | Public semantic context, Work and plan tools | Presents permitted continuity and initiates approved product operations through the existing boundary |
| Work / context / Spine owners | Durable Work identity, accepted business context, provenance and revisions | Supply scoped references and receive accepted outcome changes |
| Twin Workbench | Human/Twin shared experience and interactive approval | Starts/resumes Work, reviews a prepared plan and displays verified outcomes |
| Govern / execution owners | Exact-plan authority, bounded dispatch, readback and reconciliation | Validate effect authority and reconcile returned execution evidence |
| Managed Connectors / host adapters | Provider-specific execution and source access | Perform only their approved portion and return attributable outcomes |
| Pipeline / memory review | Validated operational intake and governed cognitive-memory promotion | Receive evidence in the appropriate data class |
| Projection Engine | Canonical SharedWorkbench composition | Reflects the accepted result and continuity state in the shared interface |

The Bridge owns exchange boundaries, continuity coordination and their operational records. It references the existing authoritative Work, plan, grant, binding and evidence records rather than copying their authority into a transferable blob. An old governance stamp or checkpoint is evidence of a previous decision; current authorization must still be checked.

## Five distinct objects that must not be conflated

| Object | Purpose | Current source or target boundary |
|---|---|---|
| Context boundary and projection | Release the minimum context required for a stated purpose to an authorized target | Existing `context-boundary.ts` contracts and projection logic |
| Continuity checkpoint | Identify the Work/context revision and permitted conditions for resumption | `ContinuityCheckpoint` in cross-host contracts |
| Work operation | Apply a causal, idempotent change against a known base revision | `WorkOperation` in cross-host contracts |
| Execution handoff package | Carry the approved action, evidence, success criteria, target and bounded execution state | `HandoffPackageSchema` and its execution lifecycle |
| Workbench UI handoff session | Safely open the correct Workbench context for a verified user | Gateway Twin handoff session with created/opened/expired/revoked states |

Opening a Workbench session does not approve or execute an action. Preparing a context projection does not prove delivery. Delivering a checkpoint does not grant access to every referenced object. Receiving an execution outcome does not prove provider readback or canonical reconciliation. Implement these distinctions in contracts and visible status, not only in comments. [Boundary implementation][CB_BOUNDARY] [Cross-host contracts][CB_CROSS] [Execution handoff][CB_HANDOFF] [Workbench handoff][CB_UI]

## Existing source baseline and realistic limits

The inspected repository commit is `94e93a1e124790dd3226dec4278fc0b074cb1b54`. `services/mcp-connector/src/continuity-bridge.ts` contains public Spine Tools handlers, provider capabilities and five internal continuity definitions in the same file. Physical co-location does not make every function public. The base public contract currently has 29 semantic tools; the internal continuity operations below are separate. [Combined module][CB_SERVER]

The current boundary implementation validates that a described source matches the active context, requires an active tenant-authorized tool/agent target, and rejects a different human target without a separately supported delegation path. Its projector deliberately returns minimal active-entity/event references; it does not copy unrestricted entity fields. Relationship-only or memory-only projections are not established by that limited projector. Treat unsupported scope as a blocked capability until its purpose-specific projector and authority checks exist. [Boundary implementation][CB_BOUNDARY]

Current boundary expiry has implementation defaults and an upper bound. The build should reconcile these with the approved policy/configuration contract rather than distributing fixed timeouts across clients. Requests may narrow their expiry, but cannot extend an approved policy maximum. Resume and delivery always evaluate the current expiry server-side.

The exchange log defaults to `prepared` and also supports `delivered`. A record written with the default is not proof that a target received anything. Require actual transport evidence for delivery, and define a versioned acknowledgement/consumption contract where needed. Do not claim those additional states are already implemented merely because they appear in this build specification. [Boundary implementation][CB_BOUNDARY]

The cross-host interfaces describe host activation, capability bindings, projections, evidence, route/lease lineage, checkpoints and publication profiles. These are existing design contracts; deployment, supported host adapters and end-to-end behavior still require verification. Similarly, adapter names in an execution handoff enum are source inventory, not a product requirement to adopt those vendors or a certification that each adapter works. [Cross-host contracts][CB_CROSS] [Execution handoff][CB_HANDOFF]

## Internal continuity operations

Preserve these operations inside approved service or host-adapter boundaries. They are not additional entries in the base public Spine Tools catalogue. Map the actual caller, authority, resource checks, effect and return path for each operation.

| Internal operation | Intended role | Required constraints and honest result |
|---|---|---|
| `project_context` | Prepare a purpose-bound projection for a target | Active source, permitted resources/fields, current target, expiry and policy; preparation is not delivery |
| `relay_state` | Relay bounded state into an approved target storage/continuity scope | Explicit storage permission for the destination and data class; no automatic persistent memory from a read grant |
| `handoff_agent` | Prepare bounded handoff context | Outcome summary, evidence references and open questions; exclude private reasoning, hidden prompts and credential material |
| `fetch_secret_refs` | Resolve declared references for an authorized internal execution package/host adapter | Adapter identity from verified authority, matching tenant/package, permitted package state, declared references, environment and expiry; never a public secret endpoint |
| `delegate_action` | Prepare a bounded delegation to a declared capable target | Exact capability compatibility, current authority and package bounds; delegation preparation does not itself execute |

The current secret-reference path compares the authenticated actor's host adapter with the requested adapter and checks the execution package. Preserve and verify these checks end to end. Public tool results, continuity projections and logs must contain only permitted opaque references, not secret values. Provider/native credentials remain with their approved owner. This narrow internal mechanism must not evolve into a general credential-broker shortcut. [Internal handlers][CB_SERVER]

If a new externally callable continuity operation is needed, design and ratify its own versioned schema, audience, effective grants, threat boundaries, publication profile and acceptance evidence. Do not promote internal operations merely by adding them to an SDK list or marketplace manifest.

## Checkpoint and exchange contracts

The existing `ContinuityCheckpoint` carries checkpoint, tenant/workspace and Work identity; context snapshot reference, revision and digest; originating host binding and actor; permitted resume scopes; creation and expiry; manifest digest, policy version and parent trace. Preserve these identities and their semantics when extending storage or transport. [Checkpoint contract][CB_CROSS]

A transport envelope or persisted exchange may additionally need the fields below. These are target requirements to reconcile with the existing boundary/exchange schemas, not a declaration that one universal object already includes them all.

| Contract concern | Required information and validation |
|---|---|
| Subject and ownership | Verified tenant/workspace/principal, originating host binding and selected account when relevant; tenant cannot come from an untrusted payload |
| Target and audience | Exact target identity/binding, allowed adapter, intended audience and compatible manifest; no broadcast by default |
| Purpose and data boundary | Work purpose, permitted entity/relationship/memory classes, approved fields, redactions and target storage permission |
| Continuity identity | Work item, checkpoint, context snapshot/revision/digest, parent/correlation trace and causal lineage |
| Action lineage | Plan/version/hash, approval reference, original account/route and execution package when an effect is involved |
| Validity | Server-derived creation/expiry, current grant/policy references, revocation and compatible schema version |
| Reliability | Exchange/operation identity, idempotency key, source sequence/base revision, delivery attempt and receipt/acknowledgement references |
| Outcome | Bounded status, provider/evidence references, unresolved questions, freshness and required readback/reconciliation state |

Validate the digest against the trusted stored snapshot or authenticated envelope. A digest detects changes only relative to a trusted reference; it is not identity, encryption, approval or an access grant. A manifest digest also requires a recognized manifest and current policy. Never trust a self-consistent blob solely because its supplied hash matches itself.

Prefer references to authorized records and small purpose-specific projections over copying complete source datasets. Re-resolve references under current target authority when consumed. If the target cannot access a referenced object, return a bounded unavailable/redacted result; do not embed the forbidden content to make resumption appear seamless.

## Context, memory and evidence boundaries

Separate accepted facts, proposed interpretations, current Work state, approved actions and unresolved observations. Preserve source, timestamp, freshness and confidence/verification state where appropriate. A summary can assist a new session, but it cannot silently turn an AI interpretation into an accepted business fact.

Release only the minimum needed for the target's purpose. Exclude full private conversations, hidden reasoning, prompts, credentials and unrelated tenant content. Include concise decisions, outcomes, evidence references and open questions where the target is authorized. A user may explicitly supply additional material through an approved intake path; that does not imply access to every conversation or host memory.

Read permission and target persistence permission are separate. A target allowed to view a context projection may still be prohibited from storing it as long-term memory. `relay_state` must check the actual destination, retention class and storage permission. Deletion, expiry and redaction apply through the existing retention owner; exchanges must identify what was disclosed and to whom.

Preserve the three canonicalization paths from the architecture ADR: approved deterministic source intake, governed cognitive-memory promotion, and external-action execution/readback/reconciliation. The Bridge transports bounded evidence and coordinates references; it does not become an alternative canonical writer. [Architecture ADR][CB_ADR]

## Single-host lifecycle

1. Resolve the current identity, workspace, host binding and intended Work through One Access and Integration Manager.
2. Load the accepted Work/context revision and create a purpose-specific boundary using current resource and target permissions.
3. Prepare a minimal projection and persist its exchange/checkpoint reference. Return a prepared state until a supported delivery method supplies delivery evidence.
4. Deliver through the approved adapter and record the transport result. If acknowledgement is supported, distinguish receiving the envelope from consuming it and from accepting any business operation.
5. The host uses its own authorized tools or an eligible managed route. Any protected effect follows exact-plan approval and the original execution contract.
6. Receive a bounded, attributable outcome through the supported return path. Deduplicate it and validate source binding, Work/plan/package identity, expiry, resource scope and expected evidence.
7. Route the result to readback/reconciliation or intake/review as appropriate. Update accepted Work/context through its authoritative writer and publish the SharedWorkbench projection.
8. Persist the new checkpoint and unresolved work. When the session changes, revalidate current authority and revision before presenting a fresh permitted projection.

The system must remain honest when the host cannot enumerate native tools, receive a pushed handoff, execute remotely or return reliable evidence. Show the unsupported capability and provide an explicit approved continuation where available. MCP connectivity alone does not create a universal reverse-control channel into a host.

## Optional cross-host transfer

After the single-host loop passes, support a user-selected target host or approved delegated agent. Resolve the target's current verified binding and capabilities. Evaluate whether the requested Work/context, data classes and action scope may cross that boundary. Obtain any additional consent or governance required by the existing access policy.

Produce a new projection for the target's purpose and authority rather than forwarding the source host's raw conversation. Preserve Work identity, prior accepted outcomes and plan lineage. Store the target binding, manifest and delivery evidence. A transfer should report separate states for prepared, delivery attempted, delivered, acknowledged/consumed where supported, blocked, expired, failed or revoked. Extend schemas deliberately where the existing log only supports prepared/delivered.

The target independently resolves its eligible execution route. If a pending plan was approved for another account, route or scope, transfer does not authorize changing it. Re-plan and obtain the required approval if its effect-bearing assumptions change. Where the source write has an unknown outcome, the target sees reconciliation required and must not repeat it.

Cross-user or cross-workspace transfer requires a supported explicit delegation policy and contract. The current boundary's rejection of a different human target must not be presented as already solved by a conceptual policy field. Keep that feature blocked until its full identity, disclosure and acceptance path is implemented and tested.

## Execution handoff, return and reconciliation

The current execution handoff contract contains package/proposal/tenant identity, target adapter, action, evidence, success criteria, governance stamp, idempotency and expiry. Its states are `PROPOSED`, `APPROVED`, `EXECUTING`, `AWAITING_OUTCOME`, `COMPLETED`, `FAILED` and `CANCELLED`. Preserve their defined meaning and reconcile the state machine with the original execution owner. [Execution handoff][CB_HANDOFF]

A package marked completed by an executor is not automatically proof that all canonical reconciliation finished. Expose separate provider-effect, readback and canonical-commit evidence where necessary. Human approval still comes from the verified Workbench flow; the public MCP `approve_action` continues the user to that flow. Neither a handoff envelope nor a returned “success” claim can mint a missing approval. [Approval handler][CB_SERVER]

Return processing verifies the expected source host/adapter, original account and action, bounded package state, evidence format and idempotency identity. Preserve duplicate receipts without replaying effects. Provider readback may be direct, an approved authoritative provider event, or another specifically accepted verification method; a host's natural-language assertion alone is insufficient for canonical effect confirmation.

If an effect may have occurred but readback is unavailable, record unknown outcome and preserve the original execution lineage. Resume reconciliation with the original owner. Do not fail over to another host/account or mark the effect absent simply because the callback timed out. A cancellation can stop eligible future work, but cannot erase an already performed external action.

## Concurrency and interrupted work

Use the existing `WorkOperation` base revision, causal parents, mutation list, evidence references and idempotency key to detect duplicate or conflicting updates. Validate actor/host binding against the operation. A stale checkpoint may be useful context, but it must not overwrite newer accepted Work or reuse an invalidated approval. [Work operation contract][CB_CROSS]

For concurrent writers, use the current storage owner's conditional update, lease or equivalent concurrency contract. Preserve causality and show a conflict when independent effect-bearing changes cannot be safely merged. Rebase or prepare a revised plan through the proper owner. Do not hide a conflict with unconditional last-write-wins updates to approval or execution state.

Assume delivery and callbacks can repeat or arrive out of order. Use durable deduplication keyed to the correct tenant/account/operation and retain enough lineage to investigate retries. Exactly-once external effects cannot be promised solely by the transport. Where the provider offers idempotency, bind it to the original operation; where it does not, use readback/reconciliation and clearly bounded retry policy.

On restart, recover prepared exchanges, pending deliveries and awaiting-outcome packages from durable records. A new browser or host session must not generate a fresh business operation merely because it lacks the previous transport-session state.

## Service and surface mapping

| Operation or surface | Source entry / owning dependency | Required outcome evidence |
|---|---|---|
| Public continuity reads | Approved Spine Tools handlers in the MCP connector | Current permitted context/Work references and honest freshness |
| Boundary creation and projection | `services/mcp-connector/src/context-boundary.ts` with verified actor | Persisted minimum-necessary boundary, projection and preparation state |
| Internal relay/delegation | Internal definitions in `continuity-bridge.ts` | Target/storage/capability authority and bounded prepared exchange/package |
| Durable checkpoint/causal operation | Existing continuity/Work owners implementing cross-host contracts | Correct revision/digest, idempotency, conflict handling and resume decision |
| Workbench UI continuation | Gateway `twin-handoff.ts` | Membership-validated short-lived session, correct context and opened/expired/revoked state |
| Action approval | Verified interactive Workbench session and Govern | Exact plan-version approval attributable to the human |
| External action/result | Existing execution owner and approved host/managed adapter | Original route/account, provider outcome, readback and reconciliation |
| Canonical publication | Appropriate pipeline/Spine writer then Projection Engine | Accepted revision/provenance and updated SharedWorkbench |
| Integration Manager continuity view | Permission-filtered composition of the above | Source/target binding, state, expiry, blocker, Work link and receipt evidence |
| Platform Console recovery | Separately authorized operational view and bounded owner command | Attributable replay/reconcile operation with tenant isolation and no broad context disclosure |

Resolve the real Gateway dispatch, environment binding, storage owner and asynchronous callback for each row before implementation. An existing file, route label or interface does not prove deployment. Do not route around an owner with raw database writes just to make the UI show completion.

## Configuration, telemetry and operational behavior

Configure supported transports and host adapters, endpoint/resource profiles, callback verification, queue/event bindings, persistence adapters, expiry/retention policy and observability through validated environment settings. API, event, MCP or supported agent-protocol adapters may implement the logical contract after compatibility and authority checks. Names in an ADR do not constitute implemented adapter support.

Keep transport state distinct from business continuity. Protocol revisions have different discovery/session behavior; preserve the agreed version and conformance evidence for the selected host. The current MCP architecture documentation describes a stateless request model, while older supported specifications have session semantics. In either case the Bridge must persist its own authorized Work/checkpoint lineage. [Current MCP architecture][CB_MCP_CURRENT]

Track prepared versus delivered exchanges, acknowledged/consumed outcomes where supported, expiry, resume denial, stale-revision conflict, repeated callbacks, unknown effects and reconciliation latency. Attach Work, exchange, package and trace references without logging unrestricted payloads or secrets. Display a human-readable blocker and next authorized action.

On revocation, stop fresh projection and resume authorization, withdraw pending delivery when the adapter supports it, and mark affected in-flight state for reevaluation. Previously disclosed data cannot be recalled by deleting a grant. Retain only the audit and evidence allowed by the applicable policy. Continue the bounded reconciliation needed to establish already dispatched effects without allowing new unauthorized actions.

## Build sequence and acceptance gates

| Stage | Deliverable | Required proof |
|---|---|---|
| 1 — boundary inventory | Public/internal operation map and existing object schemas | Internal five remain private; UI session, checkpoint and execution package remain distinct |
| 2 — same-host context | Real Work projected to one authorized host | Active source match, field/resource minimization, expiry, target scope and unsupported projection handling |
| 3 — delivery and return | Supported adapter with honest receipts and bounded outcome | Prepared is not delivered; replay is deduplicated; missing callback remains pending |
| 4 — governed effect | Exact approved package executes and returns verifiable evidence | Correct account/route, human Workbench approval, provider readback and canonical reconciliation |
| 5 — resume and recovery | Same Work after interruption, stale revision and revoked access | Current authority checked; no duplicate effect; conflicts and unknown outcomes remain explicit |
| 6 — optional second host | Explicitly authorized target with a new bounded projection | No private-conversation/credential sharing, scope-safe delivery and independent route eligibility |

Acceptance must include a denied target, revoked grant after preparation, stale or tampered checkpoint reference, wrong host adapter on secret-reference resolution, missing target storage permission, unsupported relationship-only projection, duplicate/out-of-order return, expired package and interrupted write. Also verify that opening the UI handoff cannot approve an action and that a reported success cannot skip required readback.

Record the exact source revision, environment, host version, adapter/transport, policy and manifest versions, authority trace and evidence chain. Keep source presence, declared configuration and runtime verification separate. Finish the complete single-host proof before adding broad host matrices or distributed optimization.

## Copy-ready implementation brief

> Implement Continuity Bridge as a transport-independent layer using the current One Access, Work, Spine, Govern, execution and projection owners. MCP is one approved adapter. Read the shared contracts, infrastructure configuration, Integration Manager, Spine Tools and Twin Workbench specifications. Preserve one logical secured entry and keep the five internal continuity operations outside the public tool catalogue.
>
> Reconcile the existing context-boundary, checkpoint, causal Work operation, execution handoff and Workbench UI session contracts. Build purpose-bound context projection, supported delivery with honest receipts, bounded state relay, outcome return and current-authority resume. Minimize disclosed content, preserve provenance and exclude private reasoning, unrestricted conversations and credentials. Check target persistence permission separately from context read access.
>
> Prove one host completing and resuming the same useful Work. Preserve exact-plan human approval in Workbench, original account/route, idempotency and provider verification. Route source intake, memory candidates and action results through their proper owners. Handle unknown outcomes, stale revisions, revocation, expiry and repeated callbacks without duplicate effects or silent authority expansion.
>
> Add cross-host transfer only after the single-host loop passes and a supported target adapter and delegation contract exist. Keep infrastructure and transport choices in validated configuration, use approved managed infrastructure, and return concrete source/configuration/runtime evidence with remaining limitations. Do not claim delivery, canonical truth, host support or publication based only on prepared records or source interfaces.

## Sources

[CB_ADR]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/docs/canonical/adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md
[CB_SERVER]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/continuity-bridge.ts
[CB_BOUNDARY]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/mcp-connector/src/context-boundary.ts
[CB_CROSS]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/contracts/src/platform/cross-host-continuity.ts
[CB_HANDOFF]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/types/src/handoff.ts
[CB_UI]: https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/twin-handoff.ts
[CB_MCP]: https://modelcontextprotocol.io/specification/2025-11-25/architecture
[CB_MCP_CURRENT]: https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture
