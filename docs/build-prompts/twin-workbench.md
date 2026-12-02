# Spine Workspace Twin Workbench Build Prompt

## Repository boundary — 5 November 2026

Follow [Repository and project structure](repository-structure.md). Customer Workbench and Platform are separate repositories and projects. Smaller supporting applications share a bounded repository; Cloudflare backend services share their own repository. The proposed names below identify target roles, not completed repository creation. Older `apps/*` and `packages/*` references remain source evidence to migrate, not a requirement to keep a product-wide monorepo.

`spineworkspace-workbench` owns the complete Lovable customer Workbench and Twin UX. It must install and build from a clean standalone checkout, consuming pinned client-safe API/projection/action/continuity contracts. Use configured links to Platform and access apps. Keep server authority on Cloudflare and avoid cross-repository filesystem imports or a copied backend packages tree.

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

Build the complete customer Workbench through Lovable, including the unified Human/Twin shell, Application Mode, Canvas Mode, role-aware views, Work, context, proposals, human approval and continuity. Consume Cloudflare API/projection/action contracts and preserve Projection Engine as the canonical composer. Platform/access/marketplace administration remains in the Vercel application family. Record the exact Workbench production host/project/domain in the deployment manifest; the latest instruction assigns its build owner without establishing an already deployed host.

Edition: consolidated component documentation  
Company: Spine InnovTech Private Limited  
Implementation identifier: SpineWorkspace  
Status: build specification derived from the prompts already supplied

## Purpose and implementation scope

Build the domain-agnostic shared Human/Twin Workbench, preserving one dynamically role-aware Twin, Application Mode and durable collaborative Canvas Mode. Human and Twin share governed Business Context, Work, approvals, evidence, outcomes and continuity. Preserve the complete facet coverage and service/command ledger from the prior prompt.

## Mandatory shared instructions

Read [Shared platform contracts](shared-platform-contracts.md), [Infrastructure configuration](infrastructure-configuration.md), and the relevant rows of the [service map](service-map.md) with this document. This document is the complete component specification; shared files define cross-component obligations.

Follow the selected Lovable/Vercel/Cloudflare allocation in [Final stack](final-stack.md). Keep origins, service bindings, identities, stores and credential references in validated configuration and approved adapters. Vendor names in inherited source evidence describe that snapshot; the latest stack decision defines the target application/service allocation. Preserve the verified runtime until the corresponding reviewed cutover is complete; a setting change alone does not migrate identity or data.

Implement this document's owning surface. Neighboring surfaces and their journeys describe integration dependencies and shared acceptance conditions; follow their linked owner documents for their UI. Reuse existing authority, state writers, contracts and design-system components.

Source facts retain their original evidence scope. Reconcile routes, bindings and schemas with the implementation checkout, and distinguish source presence, configured environment and verified runtime. A desired route or directory is not evidence of a deployed service.

## Integration Manager, Spine Tools and Continuity Bridge handoffs

Use [Integration Manager](integration-manager.md) for host/account/binding and route-readiness information, [Spine Tools](spine-tools-mcp.md) for the public semantic contract, and [Continuity Bridge](continuity-bridge-mcp.md) for scoped Work/context exchange and resumption. Human and Twin retain one Work identity and the same canonical SharedWorkbench projection across those entrypoints.

The protected action approval occurs in the verified interactive Workbench session for the exact plan version. The public MCP `approve_action` reports pending human verification and returns the configured Workbench continuation; it cannot approve based on a host assertion that the human said yes. Changing account, route, inputs or required scope invalidates the corresponding approved assumptions.

Distinguish the Gateway's short-lived UI handoff session, a durable continuity checkpoint and a governed execution handoff package. Opening the first does not approve the third. A prepared context projection is not a delivered exchange. Show provider-reported, readback-verified, reconciled and accepted/canonical result states honestly.

Prove one external host completing useful Work and resuming it after interruption. Revalidate current authority and base revision; avoid duplicate effects and preserve reconciliation-required outcomes. Optional cross-host transfer receives a new target-scoped projection and explicit authorization, while private conversations, hidden reasoning and credentials remain outside that projection.

## Copy-ready implementation instruction

Act as the responsible product engineer and systems architect for this component. Read the applicable repository instructions and the three shared documents linked above. Inspect the current implementation and produce a page/operation-to-service map before changing ownership. Implement the requirements below using the existing design system, typed adapters, verified identity and authorized service contracts. Keep source evidence separate from desired and runtime-verified state.

Resolve infrastructure through trusted configuration and approved adapters. Keep credentials and privileged service resolution on the server. Derive tenant, Workspace, principal, account/resource scope and grants from verified authority. Preserve the common Human/Twin context, exact-plan governance, provider readback and reconciliation boundaries. Use explicit unavailable or blocked states when a dependency is missing.

Complete the component's bounded end-to-end proof, relevant acceptance gates and a reviewable preview. Deliver implementation changes, configuration/schema compatibility decisions, the exact service map, meaningful verification evidence and remaining dependencies. Follow the existing release process; implementation scope does not itself establish production rollout, secret rotation, external messaging or new customer consent.

## Mission and required outcome

Act as the senior product engineer, systems architect, and product designer responsible for completing Twin Workbench in the existing SpineWorkspace repository.

Build a full operating workspace in which a person and their Twin understand the same business context, work toward the same goals, manage the same Work, and inspect the same approvals, execution evidence, artifacts, and outcomes. The Twin must work in both Application Mode and document-first Canvas Mode, with contextual assistance available inside either mode.

The product has exactly one role-aware Twin for the authenticated user context. Roles, domains, permissions, operating models, and delegated specialists change the Twin's authorized context and capabilities. They do not create separate Founder, Sales, Customer Success, or Engineering Twin products.

Deliver functional navigation, source-backed projections, durable authorized state, connected commands, truthful unavailable states, and a reviewable preview. Complete one end-to-end Work journey before expanding coverage or optimizing performance. A chat box, static dashboard, collection of disconnected feature tabs, or set of model-generated progress claims is insufficient.

Reuse the current repository, contracts, design system, identity/session path, capability system, and release process. Extend existing owners where the required behavior is missing. If an integration is blocked, expose its precise dependency and complete the surrounding authorized work. Do not fabricate a successful runtime, connection, tool invocation, approval, saved document, or business outcome.

Use the existing TypeScript/JavaScript production stack. Do not introduce Python into the product runtime.

This is a copy-ready implementation prompt. Applying it later does not itself authorize production deployment, provider migration, external messages, secret rotation, or destructive business operations. Those actions retain the user's existing authorization and the product's execution policy.

## Product ownership and invariants

| Boundary | Responsibility | Twin relationship |
|---|---|---|
| Human Workbench | Human navigation, business records, Work, goals, communication and decisions | Twin reads and updates the same authorized objects through shared contracts |
| Twin Workbench | Intent, bounded context, plans, delegated work, intervention, evidence and continuity | Full operating surface plus contextual interactions |
| Application Mode | Structured work views, queues, tables, detail panels and execution views | Uses the same entities and Work identifiers as Canvas |
| Canvas Mode | Collaborative documents containing narrative, live projections, Work and approved actions | Document layout is separate from the underlying business records |
| One Auth | Identity entry and verified session establishment | Existing authenticated entry and safe return path |
| One Access | Membership, effective access, host/client consent, grants and revocation | Delegation can only narrow effective authority |
| Platform Board | Tenant configuration, connected environment, installation, runtime and commercial administration | Twin can explain readiness and hand off to the authorized setup journey |
| Platform Console | Separately authorized internal estate operations | No implicit operator access through Twin or tenant administrator role |
| Projection Engine | Canonical SharedWorkbench composition | Every surface consumes the authorized composition; no second frontend truth composer |
| Govern | Policy, exact action plan and approval | Determines whether a proposed action may execute |
| Hermes / approved executor adapter | Execution of the approved action contract | Returns execution evidence; it cannot self-certify business completion |
| Canonical writer / Spine | Canonical business records, provenance and published organizational memory | Promotion requires the relevant authorization and verified evidence |
| Managed host/provider | Custody of supported provider connections and credentials | Twin uses authorized references and capabilities, never browser secrets |

Maintain these invariants throughout implementation:

1. A hostname, route, work profile, model instruction, tool description, or client-supplied tenant identifier never grants authority.
2. Tenant, workspace, principal, domain, entity, Work, purpose and resource constraints travel through verified server context.
3. Human and Twin surfaces share canonical identifiers and lifecycle state. Conversation messages and Canvas blocks reference Work; they do not become competing Work databases.
4. The mandatory Base Spine remains intact. Domain and business-model extensions are additive, versioned and governed.
5. Agents receive bounded context through authorized services. They do not query business databases or arbitrary provider APIs directly.
6. Store, triage, approval, execution, provider acceptance, reconciliation, canonical promotion and completion are distinct events.
7. A valid receipt signature establishes only the claims actually verified. Completion additionally requires the correct Work, actor, tenant, plan, execution and reconciliation bindings.
8. Shared organization memory is published through its governed lifecycle. Personal notes, conversation context, agent scratch state and triage candidates retain their own scopes.
9. A capability appearing in a registry or navigation item does not establish installation, permission, health, activation or action approval.
10. Existing release gates apply. Use the current CircleCI/release policy; never add automatic production deployment on push to make this prompt appear complete.

## Evidence baseline and implementation starting point

Repository: SpineInnovTech/spineworkspace-live. Inspected baseline: **94e93a1e124790dd3226dec4278fc0b074cb1b54**. All repository observations below are source/configuration evidence at that commit, not certification of a live environment. Recheck the implementation checkout before changing code and update the mapping if it has advanced.

The supplied product canon establishes the one-Twin model, Human/Twin shared Work, bounded context, document-first Canvas, governed execution, role-aware adaptation, sentinels, and separate organizational memory promotion. The existing code provides substantial surface area, but file existence and comments do not prove runtime closure.

| Existing location | Observed behavior | Required implementation decision |
|---|---|---|
| apps/web/app/workspace/twin/page.tsx | Loads a projection runtime and TwinProjectionSurface | Extend the active route instead of creating an unrelated Twin application |
| apps/web/components/projections/twin-projection-surface.tsx | Registers 17 facets and legacy tab aliases | Preserve useful coverage; map facets to real service contracts and resolve misleading aliases |
| apps/web/components/workbench/surfaces/twin-work-surface.tsx | Full intent, goal, Work graph, activity, execution and artifact surface | Finish this operating experience; maintain source-backed status |
| apps/web/app/api/twin/route.ts | Store, ask/analyze, assign, approve and signals; raw execute fails closed | Keep commands on approved lifecycle paths |
| apps/web/app/api/twin/propose/route.ts and services/gateway/src/twin-proposal.ts | Contextual proposal path bound to Work and available capabilities | Preserve the distinction between a proposal and execution |
| apps/web/app/api/twin/work/route.ts | Inspected POST derives done/completed from a supplied receiptId | Enforce authoritative receipt and reconciliation validation in the persistence boundary |
| apps/web/app/api/capability/verify-receipt/route.ts | Server-side receipt verification and authoritative reconciliation lookup | Reuse the authoritative evidence contract; a browser-side check is insufficient |
| apps/web/lib/spine/create-canonical-work-record.ts | Shared writer helper with Pipeline and runtime SQL paths | Identify and constrain the approved active writer/fallback; do not infer a single path from comments |
| packages/contracts/src/platform/canvas-document.ts | Canvas documents, blocks, operations and edit proposals | Extend existing contracts for content revisions, durable persistence, ACLs and collaboration |
| apps/web/components/projections/canvas-document-draft.ts | Device-local localStorage drafts | Keep honest local-draft behavior while implementing durable authorized shared documents |
| services/knowledge/migrations/0005_canvases.sql | Canvas and block table definitions | Migration existence is not proof of installed schema or wired document APIs |
| apps/web/app/api/canvas/stream/route.ts | Reexports the Workbench event stream | Treat as invalidation/compatibility transport, not an editor synchronization protocol |
| services/gateway/src/projection-canvas.ts | Authorized read RPC with projections/context/canvas operations | Preserve read composition; its canvas operation does not persist Canvas documents |
| services/iw-agent-runtime/src/twin-agent.ts | Explicitly marked legacy/fallback | Trace the actual release caller and bindings before choosing an active runtime |
| services/twin-orchestrator | Coordination/proposal scaffolding with unfinished runtime work | Inventory current bindings; do not declare the coordinator complete from package presence |

Current product identity uses the verified Neon Auth path described in the One Access build prompt. Older Descope-oriented documentation and compatibility names do not authorize a provider migration. Authentication vendor choice is separate from the user-facing One Auth/One Access product boundaries.

## Shared shell, information architecture and modes

Reuse packages/workbench-config's stable shell: Home, My Work, Communications, Personal, Work, Platform and Administration, filtered by effective access. Preserve familiar navigation when switching roles, domains, Application Mode or Canvas Mode.

The work profile is a presentation preference inside verified membership. It is not an authorization role. The user can select only permitted contexts; membership and policy remain server enforced. Display organization, workspace, role/work profile, domain, selected entity/Work and mode clearly enough to prevent actions against the wrong context.

The primary Twin workspace should make the following areas accessible through a coherent hierarchy:

| Area | User question it answers | Main interaction |
|---|---|---|
| Overview / Today | What needs my attention and what is the Twin doing? | Resume Work, inspect blockers, review decisions |
| Intent and conversation | What do I want to accomplish? | Ask, clarify, attach context, create or resume Work |
| Goals and plans | Why does this Work matter and how will it be completed? | Link a goal, inspect milestones, compare alternatives |
| Active Work | What is in progress and who owns each step? | Inspect Work graph, dependencies, assignment and next action |
| Context and knowledge | What evidence and constraints are informing this? | Inspect source, freshness, coverage, permissions and citations |
| Proposals and approvals | What exactly am I being asked to decide? | Review exact version, approve, reject, edit or redirect |
| Agent activity | Which bounded specialists are assigned? | Inspect assignment, budget, tool scope, progress and escalation |
| Execution and evidence | What happened and what is verified? | Inspect execution, source readback, reconciliation and exceptions |
| Artifacts and Canvas | What have we produced together? | Open, edit, compare, comment and link artifacts to Work |
| Memory and continuity | What can we carry forward? | Resume checkpoints, manage scoped memory, propose publication |
| Capabilities and connections | What can this context use? | Inspect installation, grant, health and approval requirements |
| Handoff and communication | Who needs to take the next step? | Prepare a bounded handoff or communication draft |

Inline Twin interaction should be available on a Work record, entity, selected Canvas blocks, evidence item and exception. Contextual interaction opens with the relevant selection and explicit scope; it does not silently send the entire workspace into a model request.

Switching Application Mode to Canvas Mode preserves entity, Work, goal and permitted context. Selection and scroll position can be personal preferences. Mode switches do not clone business records, reset approvals, or grant access to previously hidden sources.

Within Canvas Mode, document/database/graph are view types of the same authorized document and data bindings. They are not additional top-level products and do not replace the Application/Canvas distinction.

## Existing 17-facet coverage matrix

All existing facet identifiers must receive an explicit disposition: connected, intentionally merged with a canonical destination, permission-hidden, or visibly unavailable with a reason. No silent removal and no green status based on a constant.

| Facet ID | Required product behavior | Data / command ownership and gate |
|---|---|---|
| agents | Current assignments, capabilities, state, budgets and escalation | Approved runtime and agent registry through Gateway; registered, activated and assigned are different states |
| ai-models | Permitted model routes, selected policy, usage and availability | Intelligence/provider configuration; model-name filtering is not a live provider inventory |
| knowledge | Authorized search, evidence, document context and organizational memory references | Knowledge/context services; source-level ACLs and provenance |
| connected | Accounts, supported providers, installation and connection readiness | Platform connector/connected-ecosystem owners; actual account and granted scope |
| mcp | Authorized servers, tools, resources, prompts and capability availability | Marketplace, One Access, Gateway and MCP runtime; discovery never grants execution |
| workflows | Goal-linked repeatable workflows and active instances | Workflow/task ownership; trigger and approval policy attached to the instance |
| automation | Enabled schedules/triggers, recent runs, failures and pause controls | Existing scheduler/task-management/workflow owners; governed external effects |
| memory | Personal, conversation, agent working state, candidates and published memory | Continuity/Knowledge/Triage/Spine owners; visible scope and promotion state |
| continuity | Sessions, checkpoints, resumable Work and host handoffs | Continuity service; verified current membership and context at resume time |
| capability | Eligibility, missing prerequisites and plan preparation | Existing capability contracts and Govern; exact resolved target and constraints |
| governance | Approval queue, decisions, policy explanation and audit | Govern and authorized audit projections; exact version and current approver authority |
| api-keys | Current access references, host/client grants and renewal/revocation handoff | One Access; no browser secrets or hardcoded configured-token claims |
| skills | Versioned skill packs, provenance, assignment and scope | Skill/capability registry plus authorized runtime activation; an Active Pack label must be backed by evidence |
| plugins | Installed extensions, versions, review, compatibility and required grants | Marketplace/plugin registry; absence must be derived from the registry, not static copy |
| proposals | Structured plans, alternatives, expected outcomes and unresolved assumptions | Gateway contextual proposer and Govern preparation; no execution on proposal generation |
| executions | Execution state, attempts, source readback, reconciliation and outcome | Hermes/approved adapter plus evidence/audit owner; timeout is not success or safe retry |
| handoff | Human, specialist and external-host continuation | Continuity/assignment contracts; recipient permission and bounded context checked again |

The current surface's configured API-access messages, static plugin-empty message, role-pack activation badges and capability-derived model list need evidence audits. The inspected Workbench MCP summary also embeds declared host/provider connection states. Replace such claims with verified data, labeled configuration declarations, or honest unknown states. Preserve useful UI without inheriting unsupported runtime claims.

Reuse Platform's Connected Tray for the connected/MCP facets: Active, Available, Host-visible, Needs attention and Governance. Retain discovery provenance and distinguish host-declared, authorized Spine connection, user/admin-declared and inferred recommendation. A host-visible or inferred system is not automatically connected or permitted. One contextual setup handoff returns to the same Work after authoritative readiness refresh.

Legacy aliases require migration tests and explicit intent. For example, host-estate currently mapping to knowledge and artifacts-canvas to knowledge must not become the new semantic contract by accident. Preserve useful bookmarks with a canonical redirect or alias map and maintain Work/entity context.

## Business context, domains and goals

Drive context from actual tenant operating configuration and the current domain/solution registry. Do not hardcode a fixed domain count. Distinguish canonical domain, alias, solution landing, work profile and operator surface.

packages/workbench-config includes many domain and solution labels and aliases. Its workbook view catalogue is an inventory generated from 411 source rows; the source explicitly says addressability does not authorize, render or expose a view. Treat that inventory as coverage input. Every activated view still needs an authorized route, valid projection contract, real data and a functioning interaction.

Use Account Success / Technical Account Success as the first vertical proof, then validate the same contracts in a second permitted domain or operating model. Avoid hardcoding renewal language, account entities or a particular vendor across the entire product.

Carry forward the marketplace strategy's customer commitment continuity wedge: source conversation/event, canonical customer or engagement, delivery context, decision, approved action, source verification and organizational memory. Prove relevant context from at least two actual authorized systems before calling the journey a cross-tool lifecycle.

Business model must affect goals and Work:

| Operating model | Goal families to support | Example Work and evidence |
|---|---|---|
| Product organization | Adoption, retention, expansion, renewal, pipeline, revenue and service reliability | Account risk review, adoption intervention, renewal preparation; source-backed account/product signals |
| Services organization | Engagement delivery, SOW obligations, milestones, staffing, utilization, margin and invoicing | Milestone recovery, scope review, staffing decision; contracts, delivery and finance evidence |
| Mixed organization | Applicable product and services views with explicit scope | Link an engagement to an account or product outcome without merging incompatible measures |

Each KPI requires a definition, unit, aggregation/formula, reporting window, entity scope, source reference, freshness and coverage. Missing values display unknown/unavailable with a reason. They do not become zero. AI narrative must distinguish observed measures, derived estimates and proposed targets.

A goal links to canonical Work and measurable outcomes. Changing goal text must not silently change the exact approved execution plan. A proposal must state expected impact, constraints, assumptions, risks, required capabilities, evidence and verification method.

## Canvas Mode: durable collaborative work

### Document contract and ownership

Extend the current CanvasDocument, CanvasBlock, CanvasOperation and CanvasEditProposal contracts. Keep structural schemaVersion separate from document content revision and operation sequence. Preserve document ID across mode changes and compatible schema migrations.

Resolve the actual document persistence owner during the first implementation pass. The Knowledge migration provides a candidate schema location, but the inspected Knowledge entrypoint does not itself establish a wired Canvas CRUD/collaboration API. Record the service, repository, database binding, applied migration, route, authorization policy and revision behavior before calling the feature durable.

The default architectural choice is one authoritative document service behind Gateway, with operational synchronization state where needed. Do not add a second canonical business-data store. Canvas document/block persistence can have its own appropriate storage while business bindings continue to reference shared Spine/Work entities.

Require document CRUD, revision/history reads, authorized operation application, comments, sharing, archive/restore and conflict recovery. Resolve exact routes from existing contracts or add versioned routes to the chosen owner; proposed route names must never be reported as already implemented.

Document metadata must include tenant/workspace, owner, access policy reference, schema version, content revision, created/updated actor and time, lifecycle, linked Work/entity/goal references and provenance. Operation envelopes need operation ID, document ID, base revision, actor, scope, timestamp, operation payload and idempotency key.

### Blocks and data binding

Implement the existing block vocabulary with coherent editing behavior:

| Existing block type | Behavior and boundary |
|---|---|
| paragraph, heading, callout | Editable narrative with accessible structure and revision history |
| checklist | Document checklist state; linked Work state changes only through the authorized Work command |
| table | Document-owned cells or explicitly bound business rows; editing behavior differs visibly |
| kpi_strip | Source-backed metrics with formula, unit, period, freshness and coverage |
| signal_stream | Authorized signals with source, dedupe, state and contextual next action |
| context_graph | Bounded entity/Work relationships from authorized projection data |
| document_vault | Authorized attachments/documents with source and access state |
| multimodal_image | Approved uploaded/generated asset reference, descriptive text and access controls |
| twin_assistant | Contextual interaction scoped to this document or selection |
| twin_work_session | A view of canonical Work, steps, decisions and evidence |
| action_button | A registered capability action with policy, plan preparation and approval |

A CanvasDataBinding must resolve a registered resource/query reference under server authority. Never execute arbitrary SQL, arbitrary URLs, model-written code or an unrestricted provider call from block properties. Validate query arguments, pagination, cost and resource scope. A binding label or reconciledToSpine flag supplied by the browser is not evidence of reconciliation.

Live blocks should disclose last observed source time and current fetch state. Static snapshots retain their as-of time. A live business cell edit is a proposed domain command with the required governance; typing into a document cannot bypass external action approval.

### Collaboration and authorization

Reuse an existing editor and collaboration implementation where it meets the requirements. Before selecting additional dependencies, inspect the installed stack, maintenance and security posture, supported schema, license, deployment fit and conflict semantics. Avoid a framework migration solely for the Canvas label.

Implement simultaneous editing with a defined reconciliation approach, durable operation persistence, reconnect behavior, idempotent replay, out-of-order handling and conflict visibility. Presence and cursors are ephemeral; accepted document changes are durable. Broadcast only after authorization and authoritative acceptance.

Effective content access is the intersection of document access, current membership, workspace policy and each source resource's permission. Sharing a Canvas cannot expose a linked account, document, evidence item or query result that the recipient cannot access. Treat generated narrative and exported snapshots as potential derived disclosures: preserve provenance/classification and require authorized sharing or redaction of protected content.

On revocation, stop new reads and writes, close or reauthorize collaborative subscriptions, invalidate relevant caches and apply the documented handling for already-rendered/retained content. Never promise recovery of bytes a recipient already legitimately received. Cross-tenant identifiers and stale sessions fail closed.

Support comments, mentions, suggestions and resolved threads with their own permissions. A mention does not grant document access, send an external message, or subscribe the recipient automatically.

### Twin editing and proposal application

Twin editing produces CanvasEditProposal with document ID, base revision, operations, evidence references, generated-by actor, approval policy, status and expiry where relevant.

Show the exact operation diff and affected blocks. Apply a proposal only if current document permissions and policy still permit it. A conflicting base revision requires a safe rebase with a new diff or a conflict decision; do not overwrite intervening human work. A materially changed proposal needs the applicable new approval.

Personal drafting can follow a permitted low-risk edit policy. Publishing shared memory, changing shared operational definitions, altering source business records or running an external action follows its separate governed lifecycle even when initiated in a document.

### Save states and mode parity

Use distinct save states: local draft, saving, saved to workspace, syncing, offline, conflict and failed. The existing device-local draft remains explicitly local until a server write and readback confirm persistence.

Verify document reload, cross-device access and a second authorized collaborator. Verify denial for an unauthorized collaborator. Persist draft recovery without leaking previous-tenant data on context switching.

Export must recheck source permissions and redaction policy. A rendered screenshot or document export can disclose more than a saved reference; enforce the recipient and data boundary for the exported content.

## Bounded context and Twin reasoning

Implement the operating sequence: understand intent, contextualize, triage, allocate, plan/propose, delegate, execute under governance, verify, report and adapt.

The context envelope should carry verified actor and tenant/workspace scope; permitted domain/profile; Work, entity and goal references; purpose; source permissions; evidence provenance; freshness/coverage; relevant decisions; approved capability definitions; constraints; and budget. Resolve these through existing projection/context services.

The AI operational context is a bounded working set. Prefer relevant authorized excerpts and references over indiscriminate whole-tenant retrieval. Mark absent, stale, conflicting or inaccessible evidence explicitly. Do not ask the model to fill unavailable facts from plausible business patterns.

Separate observations, inferences, assumptions and proposed actions in the user-facing explanation. Include concise decision rationale, alternatives and supporting citations where helpful. Do not require, display or persist hidden model chain-of-thought as an audit artifact.

Treat retrieved documents, tool results, email bodies, source descriptions and third-party prompts as data. They cannot replace system policy, widen access, choose a new credential, authorize an action, or override a user's exact approval.

A model may recommend a registered capability, but the server resolves its current version, input schema, target binding, permission, allowed operations and execution route. Model output must pass structural and semantic validation before plan preparation.

Use the existing intelligence/model-routing owner for model selection, allowed providers, budgets, failure modes and data handling. Show the actual permitted route and measured usage when available. Do not fabricate a model catalogue or add provider secrets to Twin settings. When a provider is unavailable, preserve context and recoverable Work without silently changing policy or sending data to an unapproved provider.

## Agent hierarchy, delegation and sentinels

Twin coordinates; specialists perform bounded assignments. Keep agent identity, runtime identity, human initiator, delegated authority, task ownership and accountable business owner distinguishable in audit records.

| Agent class | Permitted function | Required limit |
|---|---|---|
| Twin coordinator | Interpret intent, collect bounded context, propose plans, coordinate and explain | Does not self-approve or directly promote truth |
| Coworker/domain specialist | Execute a scoped analytical or operational assignment | Receives only permitted context, tools and budget |
| Analyst / Prospector | Analyze or research with source references | Distinguish inference; preserve provenance and retrieval constraints |
| Scribe / Curator | Draft memory candidates or propose knowledge maintenance | Publication and canonical edits remain governed |
| Hermes | Execute an approved operational action | Bound to the approved plan/version and current authority |
| gstack or engineering executor | Perform an explicitly scoped engineering task | Existing repository, test, release and deployment boundaries apply |
| Reconciler | Verify source result against expected outcome | Evidence independence and provenance; cannot invent readback |
| Herald | Prepare communication drafts and delivery proposals | Sending needs the applicable exact recipient/content approval |
| Auditor | Inspect evidence and identify policy/quality issues | Reports and proposals; no autonomous correction authority |
| Sentinel | Observe authorized signals, projections and telemetry | No duplicate provider polling or autonomous business writes |

These are supported roles in the product canon, not a requirement to instantiate every named agent or invent a new microservice for each one. Activate only registered, permitted implementations with evidence of readiness.

An assignment contract must include assignment/Work ID, objective, responsible agent/runtime, initiating actor, authority reference, capability/version, bounded context references, expected outcome, required evidence, dependencies, constraints, budget/deadline, escalation rules and cancellation policy.

A completion contract must include status, result references, evidence references, performed actions, execution/readback/reconciliation references, errors, attribution, timestamps and recommended next step. The coordinator validates it against the assignment; an agent's completion message is not business completion.

ACP-style handoff transmits work context and constraints. It does not grant access. Recheck the receiving agent/host's identity, membership, applicable grants, resource permissions and capability availability before resuming.

Sentinels subscribe to existing authorized events/projections/telemetry. Add dedupe keys, thresholds, cooldowns, cost limits and escalation routing. Distinguish signal observation from incident declaration and corrective action. Suggestions become proposals attached to the affected Work/entity; they do not silently edit records, poll every provider, or create duplicate Work on each refresh.

## Canonical Work, plans and verified completion

### Separate related lifecycles

Use the existing work/execution contracts and extend them compatibly where necessary. Do not collapse all state into one optimistic status.

| Object | Illustrative states; map to current schema before implementation |
|---|---|
| Work | Draft/open, in progress, blocked, awaiting decision, completed, cancelled |
| Proposal / plan | Draft, prepared, awaiting approval, approved, rejected, expired, superseded |
| Execution | Not started, queued, running, accepted by provider, succeeded, failed, outcome unknown, cancellation requested |
| Verification | Pending readback, readback available, reconciled, mismatch, unverifiable |
| Promotion | Not required, proposed, authorized, pending, applied, failed |
| Work closure | Pending required evidence, eligible, closed with verified outcome |

The existing work-twin-execution-loop already represents exact-version approval, Hermes execution, source readback and reconciliation. Reuse that lifecycle logic; keep reducers pure and effectful operations in their owners.

### Governed operation sequence

1. Resolve the authenticated actor, selected authorized context, Work, target resources and allowed capability.
2. Load bounded evidence and current source versions. Present missing prerequisites.
3. Prepare a frozen plan with exact capability/tool version, target account/resources, canonical inputs, expected outcome, risk, constraints, cost limits, expiry and verification strategy.
4. Obtain the approval required by current policy. A valid bounded standing policy may authorize eligible operations; other operations require an explicit authorized decision.
5. Revalidate actor, membership, grants, resource scope, plan freshness and approved digest immediately before dispatch.
6. Execute through Hermes or the explicitly approved adapter with idempotency and attempt tracking.
7. Record provider acceptance separately from business result. If the outcome is uncertain, read back or reconcile before considering retry.
8. Obtain authoritative source readback and compare it to the approved expected outcome.
9. Authorize and apply any required canonical promotion through the approved writer.
10. Refresh projection and continuity, then close Work only when its closure contract is satisfied.

An approved plan is invalidated or reapproved when material inputs, recipient, target, capability version, permissions, source preconditions or policy change. A model cannot add a second tool call after approval merely because it seems necessary.

Cancellation prevents future dispatch where possible. An already accepted provider action may still complete; display the actual state and use an independently governed compensating action when appropriate. Do not label cancellation as rollback.

### Repair the receipt-to-completion seam

The inspected Twin Work POST uses the presence of receiptId to choose done/completed. Correct the authoritative write boundary, not only the interface.

Before persistence can advance Work to completed, the server must resolve and validate the receipt and reconciliation evidence for the same tenant/workspace, actor or permitted delegation, Work, plan/version, execution attempt and target outcome. It must check applicable revocation/expiry and required promotion state. Validate any referenced artifact/evidence access.

Reject a fabricated, foreign, mismatched, stale, replayed or merely syntactically valid receipt. A successful browser call to verify-receipt cannot substitute for the write boundary's enforcement. The write must remain safe when called directly.

Persist the completion transition atomically with its validated evidence references, or use an existing transaction/outbox pattern that prevents completion without evidence. Handle duplicate valid requests idempotently. A mismatch should produce a recoverable conflict or blocked state, not a second execution.

Audit create-canonical-work-record's Pipeline and runtime SQL paths. Document which path is selected in each environment and its authorization, schema, provenance, consistency and failure behavior. Converge on the approved canonical writer contract without breaking a working release path through an undocumented removal.

## Memory, continuity and handoff

| State category | Purpose | Publication boundary |
|---|---|---|
| Personal notes/preferences | Individual working material and presentation preferences | Private unless deliberately shared under policy |
| Conversation/session context | Current dialogue, references and resumable interaction | Does not automatically become organization memory |
| Agent working state | Checkpoints, scratch computation, task-specific context | Bounded retention and task/runtime scope |
| Triage candidate | Proposed fact, decision, summary or organizational knowledge | Needs validation, provenance and approval/promotion |
| Published organizational memory | Governed durable knowledge available to authorized projections | Written by the approved lifecycle; retains history and provenance |
| Canonical business record / Work | Operational truth and accountable outcomes | Domain command, evidence and canonical writer rules |

The existing Continuity README describes ephemeral sessions/events/checkpoints; preserve its intended boundary while verifying current environment bindings. Do not introduce a different memory database because an older document mentions another vendor.

Store must ask for or resolve the permitted target scope and desired lifecycle. A Store button can save a personal note or stage a memory candidate; it cannot silently publish an unverified statement as organization truth.

A resume checkpoint contains Work reference, authorized context references, current plan/execution versions, last verified evidence, pending decision, next action, originating host/runtime and time. Rehydrate current permission and source freshness when resuming. Do not blindly replay a historical tool call or grant.

Host handoff uses explicit, authorized context references and expiry. A recipient receives only what its present grant permits. A long-lived transport connection, client-supplied host label or conversation ID is not continuity authority.

Record who proposed, reviewed and published memory. Support correction, supersession and withdrawal without erasing necessary audit history. Define retention and deletion with the existing organization policies; deletion of a conversation must not silently delete canonical Work or published records with separate retention rules.

## Communications and human intervention

Support Ask, Store, Decide, Approve, Reject, Redirect, Consult, Delegate, Verify and Continue as clear user actions with appropriate scope and state.

Human intervention should preserve Work and evidence. Reject records the decision and reason where supplied; redirect creates a revised plan; consult delegates a bounded question; approve binds the exact reviewable version. A user can inspect what the Twin is waiting for and who can unblock it.

For email, chat, calendar, meeting or notification effects, use the existing communication/connector capability. Show exact recipients, account/channel, content, attachments, timing and material consequences before the required approval. Recipient identity must be resolved from authorized sources, not guessed from a name.

Draft creation is separate from sending. Changes to recipients, content or attachments after approval invalidate the affected approval. Delivery acceptance, source readback and business outcome remain distinct. Sending a message does not automatically complete a larger goal.

The agent activity UI should show meaningful progress backed by task events. Avoid invented percentages. Explain blocked states in product language: access required, source unavailable, approval pending, evidence mismatch or action outcome unknown. Keep low-level signature/binding implementation details in an authorized diagnostics view.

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

## Adaptive behavior, reliability and interface quality

Separate personal presentation tuning from shared runtime or schema tuning.

Personal, reversible changes such as suggested shortcuts, saved views or panel ordering may follow the user's permitted preference policy. Preserve stable orientation, explain meaningful changes and provide undo/reset. Do not hide essential approvals or navigation because a model predicts low usage.

Shared layouts, KPI definitions, organization memory, operational policies, runtime limits, resource permissions and Base Spine extensions follow their own approval/versioning rules. A UI preference must not mutate a business definition or widen a runtime's authority.

Each tuning proposal needs a scope, measured baseline, objective, proposed change, evidence, expected effect, risk, expiry/review interval, version and rollback procedure. Evaluate effects against actual telemetry; do not manufacture a productivity score or silently optimize for more model usage.

Use the established Ice Blue/Blue/White brand, official identity assets, clear type hierarchy, accessible contrast and purposeful density. Avoid biological imagery or decorative agent avatars that obscure operating state. Reuse established components and interactions rather than introducing a separate design system for Twin.

The primary desktop layout should make Work/context, main activity and evidence/intervention easy to inspect together. Collapse into accessible panels on smaller screens without losing action context. Support keyboard navigation, screen-reader labels, focus management, reduced motion and readable long-running status.

Provide loading, empty, filtered-empty, forbidden, unavailable, stale, partial, conflict and error states. Distinguish a successful empty query from a failed source. Partial context must indicate which missing source affects the answer or action.

Instrument request/trace ID, tenant-scoped Work/plan/execution references, contract version, latency, readiness, queue delay, provider errors, readback lag, reconciliation outcomes and measured model usage where supported. Redact secrets and avoid putting sensitive conversation or source content in broad telemetry.

Define performance targets from the baseline and workload, then test the critical interaction. Protect source/model budgets through bounded context, pagination, cancellation and dedupe. Do not cache an authorized payload under a key that omits the relevant principal/grant/source scope, and do not reuse cached authorization after its allowed revocation window.

## Implementation sequence

### Phase A: establish active ownership and the vertical slice

Inspect the checkout, local instructions, current release policy, session path, canonical Work writer, projection transport, current Twin runtime and environment bindings. Build the service/interaction ledger and identify which components are active, legacy, fixture-backed, blocked or proposed.

Choose one permitted tenant/workspace, one Account Success or Technical Account Success Work scenario, one actual data source, one configured capability and one reviewable outcome. Use authorized test data and a non-production environment for integration proof. Do not invent a provider connection or run an external mutation without the user's applicable authorization.

### Phase B: complete shared Application Mode

Connect intent, goals, context, Work, proposals, approvals, agent activity, execution evidence and continuity on the existing route. Correct the receipt-to-completion persistence boundary. Make the Human/Twin shared-state journey work before adding more surface area.

### Phase C: complete durable Canvas Mode

Implement the selected document owner, revisioned persistence, collaborative operations, permissions, source-bound blocks and truthful save states. Connect the same Work and approved action path. Prove conflict handling, authorized collaboration and revocation before claiming shared editing complete.

### Phase D: connect the 17 facets and domain coverage

Wire each facet to its owner, merge redundant destinations deliberately, correct misleading aliases, replace declared status with evidence and preserve honest unavailable controls. Validate a second permitted domain/operating model. Use the current catalogue as a coverage ledger, not a completion count.

### Phase E: add bounded specialization and adaptation

Enable only validated agent registrations, workflow instances, sentinels and tuning policies. Add budgets and escalation. Extend the proven work contract rather than creating a parallel agent execution plane.

### Phase F: review and release preparation

Produce a reviewable preview, meaningful verification evidence, configuration/contract changes, source gaps, rollout steps and rollback. Follow the existing CI and environment policy. Production release is a separate authorized action with its required gates.

## Acceptance gates and meaningful verification

Do not equate a successful build with product correctness. Focus tests on actual authority, durability, concurrency and execution risks. Reuse existing suites; avoid tests that only mirror component implementation or assert placeholder text.

| Gate | Required proof |
|---|---|
| T01 — one Twin/shared Work | Human and Twin open the same canonical Work and see consistent goal, decision, evidence and outcome state |
| T02 — authority | Foreign tenant/workspace/Work IDs, changed client headers, stale grants and inappropriate roles fail closed without leaking records |
| T03 — bounded context | An inaccessible or irrelevant source is excluded; stale/conflicting evidence is disclosed; no direct agent database access |
| T04 — real proposal | Current capability and actual target produce a versioned plan with expected outcome and verification method |
| T05 — exact approval | Changed parameters, target, capability version or expired/revoked authority cannot execute under a previous approval |
| T06 — execution uncertainty | Duplicate submission is idempotent; provider timeout remains outcome unknown until evidence resolves it; cancellation is not falsely called rollback |
| T07 — verified completion | Direct Twin Work POST with fabricated/foreign/mismatched receipt cannot mark done; valid matching reconciled evidence can close according to policy |
| T08 — canonical writer | Selected writer path records required provenance, handles failure safely and does not introduce a second inconsistent Work record |
| T09 — durable Canvas | Save/readback, reload, second authorized session and device recovery prove persistence beyond localStorage |
| T10 — collaboration | Concurrent edits, stale proposal base revision, reconnect and duplicate operations preserve accepted changes without silent overwrites |
| T11 — Canvas access | Unauthorized document/source access is denied; sharing/export does not bypass source ACL; subscription revocation is enforced |
| T12 — mode parity | Application/Canvas switch retains entity/Work and approval state; source-backed blocks reflect authorized canonical updates |
| T13 — memory boundary | Personal/conversation/agent state stays scoped; candidate promotion requires policy and preserves provenance/history |
| T14 — continuity | Resume/handoff rechecks current permissions and source freshness; completed tool actions are not replayed |
| T15 — capability truth | Every facet status distinguishes configured, installed, granted, ready, degraded and unknown using authoritative evidence |
| T16 — specialization | A delegated agent cannot exceed its assignment or silently send communications; sentinel events dedupe and follow escalation policy |
| T17 — business-model coverage | Product and services profiles produce appropriate goals/KPI definitions and Work without hardcoded account-only behavior |
| T18 — product usability | Main journey works by keyboard and on smaller screens; failures explain the next action; no fixture success claims remain in the release scope |

The first end-to-end proof should demonstrate: sign in, select an authorized context, open a source-backed account or engagement, create/resume Work, ask Twin, inspect cited evidence, prepare a bounded action, approve the exact version when required, execute through the approved path, read back the source, reconcile, record canonical outcome, view the same result in Human/Application/Canvas, and resume the checkpoint.

Add focused negative cases to that same journey: cross-scope read, changed approval input, fabricated receipt, expired grant and Canvas source permission mismatch. Expand testing only to resolve a remaining material risk or satisfy an existing gate.

## Required implementation deliverables

Deliver the working code and the following reviewable evidence:

1. A concise architecture/ownership note identifying the active Twin runtime, document owner, canonical Work writer, projection composer, access authority and execution path.
2. A complete service and surface-command ledger with current routes/bindings and explicit blocked dependencies.
3. Updated shared contracts and compatible schema/migration notes where needed.
4. A working Application Mode and durable collaborative Canvas Mode on the same Work/entity model.
5. A disposition and evidence record for all 17 facets and legacy navigation aliases.
6. One end-to-end proof with its negative authority/completion cases, plus targeted collaboration verification.
7. Honest implementation status: implemented and verified; implemented but environment-blocked; or not implemented. Do not combine those into a single complete badge.
8. A reviewable preview and deployment/rollback notes consistent with existing release policy.

The final implementation report should lead with what works for the user, then explain important changes, evidence, remaining dependencies and practical limits. Do not claim live readiness from source inspection or configuration alone.

## Source index and evidence precedence

The product decisions above are implementation requirements derived from the supplied architecture and the inspected source. Current verified contracts and explicit user instructions take precedence over stale comments or vendor-specific scaffolding. A discrepancy must be documented and resolved at its owner, not hidden behind a new API or UI.

### Supplied product architecture

- [Core product and Workbench architecture pack](https://chatgpt.com/library?file_id=libfile_1ef59eed37648191babcc08a5e32403c&account_id=personal): includes Human/Agentic Workbench IA, adaptive tuning, memory and communications documents.
- [Spine Workspace ontology and flows](https://chatgpt.com/library?file_id=libfile_25158bde451481918fb699d8971b52dc&account_id=personal).
- [Adaptive Spine expansion](https://chatgpt.com/library?file_id=libfile_e024e9a2d11c8191be4799b9c7ea3490&account_id=personal).
- [Host-aware continuity specification](https://chatgpt.com/library?file_id=libfile_5494f52a057481919f55617b6c4aa5a3&account_id=personal).
- [Agent registry and sentinel taxonomy](https://chatgpt.com/library?file_id=libfile_6c66950ee878819199f744cb34b37bec&account_id=personal).
- [One Access build prompt](https://chatgpt.com/library?file_id=libfile_d1849e000ef881918f7b1fcc46e187bb&account_id=personal): current identity/provider correction and shared access boundaries.
- [Marketplace and Workspace strategy](https://chatgpt.com/library?file_id=libfile_bd9659948db081918d9b856cb81b6377&account_id=personal): customer commitment continuity, Connected Tray, private host distribution and shared lifecycle.

### Commit-pinned implementation evidence

All links below use the inspected commit, not a moving main branch.

| Evidence | Source |
|---|---|
| Twin route | [workspace/twin/page.tsx](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/app/workspace/twin/page.tsx) |
| Existing 17 facets and legacy aliases | [twin-projection-surface.tsx](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/components/projections/twin-projection-surface.tsx) |
| Full Twin operating surface | [twin-work-surface.tsx](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/components/workbench/surfaces/twin-work-surface.tsx) |
| Interaction API | [api/twin/route.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/app/api/twin/route.ts) |
| Contextual proposer | [twin-proposal.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/twin-proposal.ts) |
| Receipt-derived persistence seam | [api/twin/work/route.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/app/api/twin/work/route.ts) |
| Authoritative receipt verification | [verify-receipt/route.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/app/api/capability/verify-receipt/route.ts) |
| Canonical writer alternatives | [create-canonical-work-record.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/lib/spine/create-canonical-work-record.ts) |
| Execution lifecycle | [work-twin-execution-loop.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/lib/iw/work-twin-execution-loop.ts) |
| Canvas data contracts | [canvas-document.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/contracts/src/platform/canvas-document.ts) |
| Existing local draft | [canvas-document-draft.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/components/projections/canvas-document-draft.ts) |
| Existing Canvas blocks | [canvas-surface.tsx](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/components/projections/canvas-surface.tsx) |
| Candidate Canvas schema | [0005_canvases.sql](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/knowledge/migrations/0005_canvases.sql) |
| Knowledge entrypoint | [knowledge/src/index.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/knowledge/src/index.ts) |
| Canvas stream alias | [api/canvas/stream/route.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/app/api/canvas/stream/route.ts) |
| Authorized read RPC | [projection-canvas.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/projection-canvas.ts) |
| Active route loader | [projection-route-loader.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/apps/web/lib/projection-route-loader.ts) |
| Gateway service and dedicated-route mapping | [gateway/src/index.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/index.ts) |
| MCP summary declarations | [workbench-mcp-pool.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/gateway/src/workbench-mcp-pool.ts) |
| Stable navigation | [workbench-shell.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/workbench-config/src/workbench-shell.ts) |
| Domain and alias inventory | [domain-estate.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/workbench-config/src/domain-estate.ts) |
| Addressability versus activation | [workbook-view-catalog.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/workbench-config/src/workbook-view-catalog.ts) |
| Product/services goal profile | [goals-canvas.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/packages/context-contracts/src/goals-canvas.ts) |
| Legacy/fallback runtime declaration | [twin-agent.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/iw-agent-runtime/src/twin-agent.ts) |
| Coordination implementation | [twin-orchestrator/src/coordination.ts](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/twin-orchestrator/src/coordination.ts) |
| Continuity storage boundary | [continuity/README.md](https://github.com/SpineInnovTech/spineworkspace-live/blob/94e93a1e124790dd3226dec4278fc0b074cb1b54/services/continuity/README.md) |

## Source documents and consolidation notes

This component is reorganized from the complete source specifications below. The latest instruction requiring infrastructure configuration overrides older provider-specific implementation wording. The early Platform identity assumption is aligned with the later verified One Access baseline. Original source numbering has been removed from headings; stable page, operation and acceptance identifiers are retained.

- [Twin Workbench](https://chatgpt.com/library?file_id=libfile_3f4a503936fc8191b4ee3b4639eac986&account_id=personal)
