# Spine Workspace — Founder Product Definition and End-to-End Requirements

**Version:** 0.9 — freeze candidate\
**Date:** 2026-08-21\
**Status:** Product doctrine and requirements candidate; not architecture authority and not release evidence\
**Audience:** Founder, product, design, architecture, engineering, security, operations, GTM, partners\
**Product owner:** Founder / Product\
**Review trigger:** Architecture authority restoration, ADR 009 decision, material product-boundary change, or first end-to-end runtime proof

## Authority and evidence notice

This document reconciles the founder product narration supplied on 2026-08-21 into a coherent product definition, end-to-end operating model, functional requirements, release boundary, and correction record.

It defines what the product is intended to be and what a user must experience. It does not prove that a connector, route, Worker, MCP endpoint, provider action, deployment, or reconciliation loop is live.

The repository declares **docs/architecture/INTEGRATEWISE_ARCHITECTURE.md** as the architecture source of truth, but that path is currently absent. The [Architecture Source Recovery Record](../architecture/ARCHITECTURE_SOURCE_RECOVERY_RECORD.md) explains why restoration is blocked. [ADR 009](../adr/009-canonical-storage-authority.md) is still proposed and explicitly leaves canonical data ownership undecided by data class.

Accordingly:

- this document is a product-definition freeze candidate, not a replacement architecture canon;
- physical storage, schema, runtime topology, and deployment choices remain subordinate architecture decisions;
- no statement in this document settles the Neon-versus-D1 authority decision;
- current implementation evidence is labelled separately from doctrine and target contracts; and
- “live,” “deployed,” “working,” “ready,” and “complete” require current environment-specific proof.

### Evidence labels

| Label                | Meaning                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| **DOCTRINE**         | Founder-approved product intent or invariant.                                                             |
| **CONTRACT**         | Normative behavior an implementation must satisfy.                                                        |
| **SOURCE-VERIFIED**  | Relevant source exists and was inspected at a named revision; this is not deployed proof.                 |
| **TEST-VERIFIED**    | A named deterministic test passed in a named environment.                                                 |
| **RUNTIME-VERIFIED** | A deployed path ran with timestamped identity, request, receipt, reconciliation, and projection evidence. |
| **PARTIAL**          | Some segments work, but the full user outcome is not proven.                                              |
| **DRIFT**            | Product doctrine, documentation, source, deployment, or runtime behavior conflict.                        |
| **OPEN DECISION**    | A materially consequential choice has not been frozen.                                                    |

## 1. Executive product definition

> **Spine Workspace is one self-organizing operational Workbench that assembles governed, provenance-backed context and capabilities from a person’s connected business systems so they can understand, decide, communicate, and act without losing continuity across tools.**

**IntegrateWise is the company. Spine Workspace is the product. Spine is the protected organizational-context core beneath it.**

The user-facing promise is:

> **One authenticated Workbench. The right context for the work at hand. The ability to complete the work and reconcile the result back to its source.**

Spine Workspace is not:

- a collection of departmental dashboards;
- a separate application shell for every role;
- a replacement for every connected source system;
- an unrestricted data lake;
- a generic chatbot;
- a universal importer of private AI conversation history;
- a database exposed to models or external agents;
- an autonomous action system that bypasses human authority; or
- a marketplace bundle presented as proof of a functioning end-to-end product.

The supporting runtimes—identity, connectors, Loader, Normalizer, Triage, Pipeline, Spine stores, Projection Engine, Twin, Capability Fabric, Governance, Hermes, continuity, MCP, observability, and reconciliation—exist to make the one Workbench experience possible. They are not competing customer products.

## 2. Product thesis

Organizations already operate through CRM, support, billing, email, chat, documents, project systems, knowledge stores, analytics tools, and AI hosts. Each system owns a fragment of the work. None carries the complete context.

The person becomes the integration layer:

1. locate the task in one system;
2. reconstruct the customer or business context in several others;
3. inspect prior communications and decisions;
4. explain the situation again to an AI;
5. decide what should happen;
6. switch back to a source tool to execute; and
7. manually verify that the source state actually changed.

That creates four product failures:

| Failure               | User experience                                                           | Spine Workspace response                                                                    |
| --------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Context fragmentation | The user repeatedly reconstructs the same situation.                      | Assemble role- and task-relevant context from governed sources.                             |
| AI amnesia            | Every model or host begins with a partial conversation.                   | Preserve model-independent, governed organizational facts, evidence, events, and decisions. |
| Human-as-API          | The user copies information and action intent between tools.              | Project permitted capabilities into the Workbench.                                          |
| Unclosed work         | A recommendation or accepted provider request is mistaken for completion. | Require receipt, verification, reconciliation, and projection refresh.                      |

The product bet is not to replace the systems and not to add one isolated AI assistant to each system. It is to create a governed operational layer across them.

### Value equation

```text
Connected source context
+ canonical identity and relationships
+ evidence and freshness
+ role- and work-aware projection
+ contextual Twin
+ governed capabilities
+ receipt and reconciliation
= completed work with continuity
```

## 3. Naming and conceptual boundaries

| Term                             | Product meaning                                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **IntegrateWise**                | The company and platform provider.                                                                                                                           |
| **Spine Workspace**              | The customer-facing operational product.                                                                                                                     |
| **Spine**                        | The protected, tenant-isolated organizational context and continuity core. It is a logical system, not a synonym for one database.                           |
| **Workbench**                    | The single authenticated operational surface in which a user understands, decides, communicates, approves, and completes work.                               |
| **SharedWorkbench**              | The sole composed projection output consumed by a Workbench experience.                                                                                      |
| **Projection**                   | A governed, role-, work-, task-, entity-, policy-, and freshness-aware composition over shared Spine context.                                                |
| **Projection Engine**            | The only component permitted to compose SharedWorkbench output.                                                                                              |
| **Twin**                         | Contextual reasoning and preparation grounded in authorized Spine context. Twin is a participant, not an authority.                                          |
| **OneAuth**                      | The coordinated identity, tenant, consent, scope, connection-binding, and activation experience. It does not imply universal access.                         |
| **ConnectionBinding**            | The server-side association among tenant, actor or membership, provider account, credential reference, scopes, consent, policy, lifecycle, and capabilities. |
| **Capability**                   | A registered, versioned operation that reads, derives, or mutates state through a governed route.                                                            |
| **Governance**                   | The policy and authority boundary that determines whether an operation is permitted and whether approval is required.                                        |
| **Hermes**                       | The coordinator for approved execution, retries, receipt capture, verification, and reconciliation.                                                          |
| **Public Spine MCP**             | The bounded public semantic contract used by approved external hosts.                                                                                        |
| **Internal MCP/capability pool** | The private tenant-scoped registry and routing fabric behind the public contract.                                                                            |
| **Continuity**                   | The preserved relationship among work, context, evidence, decisions, actions, and outcomes across tools and time.                                            |

### Naming drift to resolve

Current repository source uses both “IntegrateWise Workbench” and “Spine Workspace” in public-facing material. This document adopts the founder’s current definition:

- **Company:** IntegrateWise
- **Product:** Spine Workspace
- **Protected core:** Spine
- **Primary surface:** Workbench
- **Public distribution identity:** IW-Spine-Network

Changing package names, domains, manifests, or marketplace copy requires a separate reviewed implementation and release change.

## 4. Product users and jobs

### 4.1 Primary actors

| Actor                     | Representative roles                                                                            | Principal need                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Individual contributor    | Support associate, sales representative, account-success operator, project or operations worker | Understand and complete the current task with less tool switching.                                   |
| Manager                   | Support manager, sales manager, department lead                                                 | See the same underlying work with broader evidence, risk, policy, and approval controls.             |
| Approver                  | Finance, legal, security, operations, account owner                                             | Review the exact immutable plan and evidence before a consequential action.                          |
| Tenant administrator      | IT, platform, operations administrator                                                          | Establish identity, consent, sources, roles, policies, entitlements, and revocation.                 |
| Integration administrator | Connector or data owner                                                                         | Configure bounded connections and monitor ingestion, freshness, failures, and source reconciliation. |
| AI-host user              | User working in ChatGPT, Claude, Gemini, Cursor, VS Code, or another approved host              | Retrieve permitted Spine context or prepare governed work without transferring hidden host history.  |
| Partner or developer      | Connector, plugin, MCP, or implementation partner                                               | Integrate through stable contracts without gaining internal credentials or authority.                |

### 4.2 Core user jobs

Users need to:

- see the relevant state of their work without opening several applications;
- understand how and why an account, task, ticket, decision, or event reached its current state;
- retrieve longitudinal context rather than only the latest record;
- distinguish confirmed facts, model inference, stale data, conflicts, and missing evidence;
- read records, documents, messages, relationships, and activity in one surface;
- draft and send communications from the context in which the work is understood;
- update permitted source-system records without exposing provider credentials to the browser;
- obtain proactive task preparation without a generic chat interruption;
- approve high-impact work with the exact plan and evidence visible;
- verify that the provider outcome reconciled with the source;
- continue across supported hosts through governed shared context, not transitive credential or history sharing; and
- preserve the causal and temporal sequence of observations, decisions, actions, and outcomes.

### 4.3 Product outcomes

1. **Context continuity:** relevant facts, communications, evidence, and prior decisions stay connected.
2. **Reduced tool switching:** the next meaningful step can be completed from the Workbench when policy permits.
3. **Grounded assistance:** Twin identifies evidence, freshness, uncertainty, and missing context.
4. **Governed action completion:** actions carry authority, approval, execution, receipt, verification, and reconciliation.
5. **Role-aware operation:** different users receive appropriate views of shared truth without creating separate product shells.
6. **Model independence:** organizational context persists across model and host changes without treating model output as truth.

## 5. Product invariants

These statements are normative product rules.

1. There is one primary authenticated Workbench.
2. The Workbench is an active operating surface, not a dashboard.
3. “Sales Workbench,” “Support Workbench,” and similar terms mean projections inside one Workbench.
4. Navigation follows how people work; capability growth is grouped rather than flattened into many destinations.
5. No Workbench surface owns canonical truth or a private database.
6. Flow D identity, tenancy, consent, policy, and connection binding precede any Flow A, B, or C contribution.
7. Flow A and Flow B use deterministic intake and normalization; Flow C uses explicit reference and Triage.
8. Arbitrary AI conversation history is never ingested.
9. The governed Pipeline or Spine Writer is the only promotion path into canonical business truth.
10. The Projection Engine is the only composer of SharedWorkbench output.
11. Twin is contextual and embedded in work; it is not a standalone navigation destination.
12. Twin, LLMs, plugins, browsers, and external agents never receive database credentials or unrestricted direct database access.
13. Context is retrieved through bounded, policy-enforced interfaces.
14. Hostname, host identity, route, plugin identity, and projection hint are not authorization.
15. Browser clients never receive provider credentials.
16. Data availability through one host never creates authority for another host.
17. A read, derivation, proposal, approval, provider acceptance, reconciliation, and completed outcome are distinct states.
18. Every material external mutation follows capability resolution, policy, approval when required, execution, receipt, reconciliation, and projection refresh.
19. Model confidence never grants write authority.
20. Grounding reduces hallucination risk; it does not guarantee correctness.
21. Unknown, stale, partial, conflicted, denied, and failed are legitimate user-visible states.
22. Product and release claims follow evidence, not intent, file presence, or local mocks.

## 6. The one-Workbench experience

### 6.1 Experience model

The Workbench is compiled around active work rather than manually reconstructed from disconnected applications.

```text
Base Workbench
+ authenticated tenant and user
+ role and responsibility
+ assigned work and current task
+ focused entity and related records
+ permissions and tenant policy
+ connected sources and freshness
+ available evidence and conflicts
+ permitted capabilities
+ pending approvals and execution state
+ user preferences
= effective SharedWorkbench projection
```

The Workbench may contain:

- personal work queue and priorities;
- active task or entity context;
- canonical identifiers and relationship context;
- structured record views;
- communications and document readers;
- timeline, relationship, table, board, calendar, or canvas modes;
- source evidence, provenance, freshness, and conflict indicators;
- relevant prior decisions and commitments;
- Twin-prepared summary, missing-information list, and suggested next steps;
- inline communication and record-action composers;
- governance and approval state;
- provider execution and reconciliation state; and
- audit and trace references suitable for the user’s permission level.

The representation is selected by work semantics, not storage format. A canvas is not chosen merely because a field is JSON. A table is not chosen merely because a record originated in SQL.

### 6.2 Role projection, not role application

The same customer refund case can produce different authorized emphasis:

| User                     | Projection emphasis                                                                        | Actions                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Support associate        | Ticket, current customer context, prior replies, policy summary, approved response options | Draft reply, request information, escalate, propose bounded refund |
| Support manager          | Queue health, high-risk cases, approval context, policy exceptions, team history           | Approve or reject refund, reassign, set exception handling         |
| Account-success operator | Relationship history, renewal risk, commitments, account plan, commercial impact           | Coordinate follow-up, update risk, create commitment               |
| Finance approver         | Invoice, payment, refund amount, control threshold, audit evidence                         | Approve, reject, request evidence                                  |

These are not separate shells. They are projections of the same governed context, with different fields, priorities, and capabilities.

### 6.3 Contextual Twin

Twin follows the focused work. It can appear in the active task, entity inspector, approval review, or command preparation flow. It should prefer silence to low-value interruption.

The core interaction grammar is:

| Human intent | Product control           | Result                                                                              |
| ------------ | ------------------------- | ----------------------------------------------------------------------------------- |
| Observe      | **Store in Spine**        | Submit a fact, decision, evidence item, or memory candidate for governed promotion. |
| Orient       | **Ask Your Twin**         | Retrieve and reason over permitted context without taking action.                   |
| Decide       | **Assign Your Twin**      | Prepare research, a draft, a plan, or a proposal for review.                        |
| Act          | **Approve Twin’s Action** | Approve the exact governed plan when the user has authority.                        |

## 7. Reference product story: refund resolution

A refund request is the reference scenario because it requires cross-system context, role-sensitive policy, communication, a consequential provider action, and reconciliation.

### 7.1 Before Spine Workspace

The user may need to inspect:

- support ticket and prior cases;
- CRM account and contact;
- invoice, payment, refund, and entitlement history;
- product usage or service-delivery evidence;
- email and chat threads;
- internal decisions and exceptions;
- contract and refund policy;
- account risk, renewal, and relationship history; and
- the source tool in which a refund or response must be executed.

The user performs the joins mentally and risks acting on incomplete or stale information.

### 7.2 Target experience

1. The refund request becomes active work.
2. Flow D resolves tenant, user, membership, role, policy, connections, and permitted capabilities.
3. Canonical identity resolves the task, customer, account, transaction, contract, and related events.
4. The Projection Engine assembles relevant records, communications, documents, policy, prior decisions, and freshness.
5. Every important fact carries source and time context.
6. Twin separates confirmed facts, conflicts, missing evidence, inference, and recommendation.
7. The user inspects evidence without leaving the Workbench.
8. Twin may draft a response or prepare a refund plan.
9. The user edits or approves the exact plan.
10. Governance applies policy and approval thresholds.
11. Hermes invokes the permitted provider capability.
12. The provider response is recorded as a receipt, not automatically as completed truth.
13. The system verifies or re-reads the provider state.
14. Reconciliation determines reconciled, partial, conflicted, or failed status.
15. Canonical state is promoted through the governed writer.
16. The SharedWorkbench refreshes with the confirmed outcome.

### 7.3 User-visible state model

```text
context assembling
→ ready with evidence / partial / stale / conflicted
→ draft
→ proposed
→ pending governance
→ pending approval
→ approved
→ executing
→ provider accepted
→ reconciling
→ reconciled / partially reconciled / failed / cancelled
→ projection refreshed
```

“Provider accepted” must not be displayed as “completed” when reconciliation is still pending.

## 8. End-to-end product lifecycle

```text
Flow D activation and authority
  → identity, tenant, membership, consent, policy, ConnectionBinding
  → bounded source intake
  → Flow A / Flow B / Flow C path
  → governed canonical promotion
  → protected Spine context, truth, evidence, and continuity
  → operational read models and derived indexes
  → Projection Engine
  → SharedWorkbench
  → contextual Twin and user decision
  → governed capability command
  → approval when required
  → Hermes/provider execution
  → provider receipt
  → verification and reconciliation
  → governed canonical update
  → refreshed SharedWorkbench
  → continuity continues
```

### 8.1 Flow D — activation, binding, and authority

Flow D runs first. It is not ordinary business-data ingestion and it is not the execution path.

It establishes:

- authenticated subject;
- organization and tenant;
- workspace and membership;
- role, attributes, permissions, and entitlements;
- consent and purpose;
- provider account and connection lifecycle;
- credential custody reference;
- permitted scopes;
- ConnectionBinding;
- capability availability;
- policy and approval thresholds;
- projection eligibility;
- retention, residency, and revocation constraints; and
- trace and audit context.

The phrase “OneAuth gives access to the entire ecosystem” is unsafe shorthand. The intended experience is low-friction connection and continuity under explicit, least-privilege, revocable authorization.

### 8.2 Flow A — structured operational data

Flow A covers entities, typed fields, relationships, metrics, ownership, statuses, and operational events from sources such as CRM, support, billing, identity, and task systems.

```text
authorized connector observation
  → Loader
  → deterministic Normalizer
  → governed Pipeline / Spine Writer
  → canonical entity, relationship, and event candidate
  → promotion
  → projection invalidation
```

Required properties:

- tenant and source binding;
- stable source identity;
- schema validation;
- deterministic mapping;
- provenance and effective/observed time;
- idempotency and deduplication;
- conflict handling;
- replay safety;
- freshness;
- access classification; and
- a controlled failure or quarantine route.

Normalizer removes source-specific shape from the consumer contract. It must not remove source IDs, provenance, evidence, or replay information.

### 8.3 Flow B — documents and communications

Flow B covers email, approved chat channels, meetings, calls, files, knowledge documents, attachments, transcripts, and project communications.

```text
authorized connector artifact
  → Loader
  → artifact preservation and extraction
  → deterministic metadata normalization
  → governed Pipeline / Spine Writer
  → document, communication, relationship, evidence, and event records
  → promotion
```

“Unstructured” is only shorthand. Flow B contains structured metadata and unstructured content. Extracted meaning remains linked to the original evidence and never silently replaces it.

### 8.4 Flow C — explicit AI context contribution and Triage

Flow C is the most important correction to the raw narration.

```text
explicitly selected reference or artifact
  → Triage
  → candidate
  → evidence, materiality, scope, and policy evaluation
  → approval or governed promotion
  → canonical contribution when accepted
```

Flow C must not:

- ingest arbitrary ChatGPT, Claude, Gemini, or other host history;
- continuously scrape conversations;
- transfer host credentials;
- infer consent from plugin installation;
- pass model output through Loader and Normalizer as ordinary source truth;
- treat a summary, plan, or model conclusion as truth merely because it is confident;
- auto-promote model output; or
- create transitive access from one host to another.

An external AI interaction contains three different things:

| AI-host output                                            | Classification | Route                                                   |
| --------------------------------------------------------- | -------------- | ------------------------------------------------------- |
| Tool result containing source records                     | Evidence       | Flow A or B through Loader and Normalizer               |
| Model reasoning, summary, conclusion, or candidate memory | Interpretation | Flow C through Triage                                   |
| Requested mutation such as “send” or “update”             | Intent         | Governed execution path; outcome later re-enters A or B |

### 8.5 Governed promotion

Loader, Normalizer, and Triage prepare candidates. They do not grant canonical authority.

Every promoted record requires:

- tenant and source identity;
- canonical subject or unresolved identity state;
- provenance;
- evidence references;
- observed and effective time where relevant;
- schema or contract version;
- confidence and uncertainty;
- access and policy classification;
- candidate/promoted/rejected state;
- writer identity;
- trace, causation, and correlation;
- supersession or conflict relationship; and
- reconciliation state when created from an executed action.

The exact physical store remains governed by ADR 009. The product requirement is one governed writer and one canonical owner per durable data class.

## 9. Spine as organizational context

Spine is a logical context and continuity system, not “Postgres plus JSONB,” not an embedding store, and not a direct database endpoint for AI.

Its logical responsibilities include:

| Layer                        | Product responsibility                                                                         | Authority rule                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Canonical business truth     | Durable promoted entities, relationships, work, decisions, commitments, and verified outcomes  | One owner and governed writer per data class             |
| Evidence and provenance      | Original artifacts, source identities, field lineage, timestamps, and extraction relationships | Derived claims never replace source evidence             |
| Event and temporal history   | Observations, changes, actions, decisions, and outcomes in sequence                            | Append/supersede rather than silent overwrite            |
| Relationship context         | Cross-system identity and entity links                                                         | Ambiguous resolution remains explicit                    |
| Documents and communications | Content, metadata, threads, attachments, and access lineage                                    | Source policy and retention continue to apply            |
| Memory and knowledge         | Candidate and promoted interpretations in defined scopes                                       | Triage and promotion gate required                       |
| Operational read models      | Fast active context, snapshots, cursors, and projection state                                  | Bounded, freshness-aware, and rebuildable where declared |
| Search and embeddings        | Retrieval indexes derived from governed content                                                | Never treated as canonical truth                         |
| Governance and evidence      | Policy decisions, approvals, immutable plans, receipts, and reconciliation                     | Required for material writes                             |

### 9.1 Access boundary

The approved access model is:

```text
Workbench / Twin / plugin / external agent
  → authenticated BFF or public MCP
  → Gateway derives tenant, actor, policy, and connection context
  → bounded context or capability interface
  → policy-filtered response
```

The prohibited model is:

```text
LLM or external agent
  → database credentials
  → arbitrary SQL or unrestricted operational-store access
```

### 9.2 Freshness, uncertainty, and conflict

The Spine is eventually consistent with connected systems. Every consumer-visible projection must be able to express:

- source timestamp;
- last observed time;
- freshness boundary;
- unavailable source;
- incomplete hydration;
- unresolved identity;
- conflicting source values;
- superseded evidence;
- model inference versus confirmed fact; and
- reconciliation still in progress.

“Unknown” is preferable to invented certainty.

## 10. Projection Engine and SharedWorkbench

The Projection Engine is the only composer of SharedWorkbench output.

### 10.1 Projection inputs

- tenant and workspace;
- authenticated actor;
- role and responsibility;
- department or contextual lens;
- assigned work and current task;
- focused entity and canonical identifiers;
- relationships and relevant events;
- policy and permissions;
- connected source availability;
- evidence and freshness;
- unresolved conflicts;
- permitted memory and knowledge;
- permitted capabilities;
- governance requirements;
- pending proposals and approvals;
- execution receipts and reconciliation; and
- user preferences within policy.

### 10.2 Projection outputs

A projection must expose:

- schema version;
- tenant, workspace, actor, projection, and subject identifiers;
- canonical record references;
- composed components and layout semantics;
- data and evidence references;
- freshness and completeness;
- source conflicts and degraded state;
- available actions and approval requirements;
- pending work and execution state;
- monotonic sequence/version information;
- trace identifier; and
- rehydrate behavior after stale gaps or invalid sequence.

The typed implementation companion is [Workbench Projection and Command Contract](../api/WORKBENCH_PROJECTION_AND_COMMAND_CONTRACT.md).

### 10.3 Projection rules

1. No projection owns truth.
2. A role difference changes visibility and capability, not the canonical subject.
3. A missing live record does not silently become demo data.
4. A stale projection is labelled and revalidated.
5. Unauthorized content is removed server-side, including from summaries and Twin context.
6. Sequence gaps trigger rehydration rather than speculative merge.
7. Local drafts remain local or candidate state until governed promotion.
8. Projection hints can influence composition but never grant tenant, role, or capability authority.

## 11. Twin and context assembly

Twin is the contextual reasoning and preparation layer inside the Workbench. It is model-rentable cognition operating over organization-owned, governed context.

### 11.1 Inputs

- authenticated user and tenant;
- active projection;
- task and entity identifiers;
- bounded canonical facts;
- relevant communications and evidence;
- source freshness and conflict state;
- permitted memory and knowledge;
- policy and approval context;
- permitted read, derive, and mutate capabilities; and
- prior plans, receipts, and reconciliation state.

### 11.2 Outputs

- factual context summary;
- evidence references;
- missing-information list;
- stale and conflict indicators;
- fact/inference/recommendation separation;
- next-step suggestions;
- drafts;
- research or prepared work;
- immutable proposed action plan; and
- monitoring or reconciliation explanation.

### 11.3 Twin authority boundaries

Twin:

- does not own truth;
- does not write canonical state directly;
- does not receive provider credentials;
- does not query databases directly;
- does not self-approve;
- does not interpret confidence as permission;
- does not claim provider completion without a receipt and required reconciliation;
- does not retrieve memory outside actor policy; and
- does not turn host conversation history into organizational memory without explicit contribution and promotion.

Grounded context reduces the risk of hallucination. Twin must still cite evidence, expose uncertainty, and admit missing context.

## 12. Capabilities, actions, and source-system writeback

### 12.1 Capability effect classes

| Class      | Behavior                                     | Example                                  | Governance                                                     |
| ---------- | -------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------- |
| **Read**   | Retrieves current permitted state            | Fetch account, list messages             | Policy scope; no external mutation                             |
| **Derive** | Computes over truth and evidence             | Context assembly, search, Twin reasoning | Policy scope; output remains candidate/inference               |
| **Mutate** | Changes external or canonical business state | Send email, update CRM, issue refund     | Governed plan, approval when required, receipt, reconciliation |

### 12.2 Command lifecycle

```text
user or Twin proposes intent
  → Workbench creates scoped command
  → capability and connection route resolve
  → immutable plan is prepared
  → policy and authority evaluate
  → exact approval is captured when required
  → idempotent execution begins
  → provider returns receipt or ambiguous outcome
  → source state is verified
  → result is reconciled
  → governed writer promotes the confirmed outcome
  → projection refreshes
```

### 12.3 Required guarantees

- Tenant and actor authority are server-derived.
- The command carries an idempotency key, trace, and expected version when needed.
- Approval applies to the exact immutable plan.
- Changed parameters invalidate the prior approval.
- A missing or revoked ConnectionBinding fails closed.
- Ambiguous provider outcome triggers verification, not blind replay.
- Provider receipt is retained and correlated.
- Reconciliation can return confirmed, partial, conflict, unknown, or failed.
- Only a reconciled outcome may become final user-visible completion.
- Every material transition is auditable.

### 12.4 Inline action examples

| Workbench action | Capability path                                                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reply to email   | Draft → policy → approval if required → email provider → receipt → sent-message verification → refreshed thread                                     |
| Update CRM stage | Prepare exact old/new value → policy and ownership check → CRM mutation → receipt → re-read → refreshed entity                                      |
| Create task      | Validate target, owner, and due date → task capability → receipt → canonical/operational promotion per ADR → refreshed work queue                   |
| Issue refund     | Validate transaction, amount, threshold, policy, and approver → payment provider → receipt → settlement verification → refreshed account and ticket |
| Store a decision | Submit candidate with evidence → Triage/policy → governed promotion → refreshed timeline and memory                                                 |

## 13. OneAuth, onboarding, and activation

### 13.1 What OneAuth must comprise

OneAuth is a coordinated product experience over:

- identity-provider authentication;
- organization and tenant resolution;
- membership and role;
- consent and purpose;
- provider account selection;
- requested and granted scopes;
- credential custody reference;
- ConnectionBinding creation;
- connection health and lifecycle;
- capability discovery;
- host/session binding where applicable;
- revocation;
- audit; and
- activation state.

It does not mean that a connection to one host or provider grants another host access. Cross-host continuity uses separately authorized Spine context and public capabilities.

### 13.2 Activation sequence

1. Authenticate the person.
2. Create or select the organization and tenant.
3. Establish membership, role, and policy.
4. Select the first work outcome.
5. Select and connect the first source.
6. Explain requested scopes, purpose, retention, and revocation.
7. Create and verify the ConnectionBinding.
8. Inspect a bounded source inventory.
9. Choose or confirm the initial hydration scope.
10. Ingest the intentionally bounded creamy layer through Flow A and/or B.
11. Resolve the initial tenant ontology and canonical identity mappings.
12. Compose the first useful SharedWorkbench projection.
13. Show evidence, freshness, partial coverage, and missing sources.
14. Let the user complete one meaningful governed task.
15. Capture receipt and reconciliation.
16. Expand sources, roles, and projections deliberately.

### 13.3 Creamy-layer definition

> **The creamy layer is the smallest consented set of recent, high-value, role-relevant context that makes one end-to-end job meaningfully better in the first session.**

It is not “pull everything.”

For the refund-resolution reference slice, a proposed creamy layer is:

- active support case;
- customer and account identity;
- relevant invoice/payment/refund record;
- recent approved customer communications;
- applicable policy or contract evidence;
- recent product/service events relevant to the claim;
- open commitments and prior decisions; and
- permitted reply, escalation, and refund capabilities.

Exact sources, record limits, time windows, and retention require founder/product and privacy approval.

### 13.4 Onboarding output

Onboarding may create or configure:

- tenant context profile;
- ontology or entity mapping;
- ConnectionBindings;
- projection bindings;
- role/capability assignments;
- source and hydration policies;
- tenant storage partitions or runtime resources as decided by architecture; and
- initial Workbench manifest.

It must not promise a new physical schema for every user, role, domain, or category unless an approved architecture decision explicitly requires it.

## 14. Product package and distribution model

The narration blends four related but distinct deliverables. They must remain separate.

| Deliverable                             | Purpose                                                                             | Public boundary                         |
| --------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------- |
| **Hosted Spine Workspace**              | Full user experience: Workbench, projections, Twin, governance, actions, continuity | Customer-facing product                 |
| **Public IW-Spine-Network MCP**         | Stable semantic context and governed-action interface for approved hosts            | Exactly the frozen public tool contract |
| **Host-aware plugin or adapter**        | Thin channel-native connection, context, and rendering layer                        | Delegates to public MCP/Gateway         |
| **Internal tenant MCP/capability pool** | Private discovery, connector, policy, and execution routing                         | Never enumerated or published wholesale |

### 14.1 The public MCP package comprises

1. Package identity, version, license, support, and compatibility metadata.
2. Canonical remote Streamable HTTP endpoint configuration.
3. OAuth resource and authorization discovery.
4. A local stdio fallback only for hosts that require it.
5. The versioned public semantic tool manifest.
6. Input and output schemas.
7. Tenant/actor scope derived from validated identity, never caller-selected tenant headers.
8. Context, freshness, provenance, and trace fields.
9. Stable error, denied, stale, degraded, approval, and reconciliation semantics.
10. Optional focused UI resources that do not add hidden tools.
11. Meaningful text/JSON fallback for clients without UI resource support.
12. Host configuration examples.
13. Capability and transport health behavior.
14. Redaction and logging requirements.
15. Release validation proving that the public inventory has not drifted.

The implementation contract is source-verifiable in [spine-tools.ts](../../packages/gateway-sdk/spine-tools.ts) and [distribution-manifest.json](../../packages/spine-network/distribution-manifest.json). Source presence does not prove that the published endpoint, OAuth issuer, npm package, or marketplace installation is live.

### 14.2 The host-aware plugin or adapter comprises

1. Host-native manifest and directory metadata.
2. Connection to the canonical public MCP endpoint.
3. OAuth initiation and callback configuration.
4. Host capability detection.
5. Mapping from explicit host selection or invocation context to a bounded request envelope.
6. Projection hinting that cannot override server-derived authority.
7. Focused UI widgets or status rendering where supported.
8. User-facing skills or workflow guidance.
9. Explicit contribution controls for Flow C references.
10. Exact-plan approval rendering for material actions.
11. Workbench deep link for full operational views.
12. Text/JSON fallback.
13. Error, stale, denied, and reconnect states.
14. Trace and audit correlation.
15. CSP, sandbox, origin, and secret-handling controls.
16. Version and compatibility tests.

It does not comprise:

- tenant authority;
- canonical or operational database credentials;
- provider credentials;
- internal MCP pool enumeration;
- hidden access to other host applications;
- DOM scraping;
- automatic conversation-history export; or
- direct provider execution.

The OpenAI adapter is represented in [IW-Spine-Network Plugin README](../../plugins/iw-spine-network/README.md).

### 14.3 The internal MCP/capability pool comprises

- tenant-scoped capability registry;
- provider and connector adapters;
- versioned tool/capability manifests;
- ConnectionBinding resolution;
- health and availability;
- policy attributes;
- routing;
- credentials references behind the credential wall;
- orchestration;
- concurrency, retry, and rate-limit controls;
- receipt normalization;
- reconciliation hooks;
- metering; and
- audit and observability.

This pool is private runtime architecture. The public MCP is a stable governed facade over it, not a direct export of every internal tool.

### 14.4 Public 19-tool contract

The current repository freezes the public MCP surface at exactly 19 semantic tools:

| Group                  | Public tools                                                                                                                            | Product meaning                                         |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Continuity and context | get_my_continuity, get_active_context, get_my_focus, get_context, get_changes, get_related, get_history, get_commitments, get_decisions | Retrieve bounded active context and history.            |
| Evidence               | get_permitted_memory, get_relevant_knowledge                                                                                            | Retrieve only policy-permitted memory and knowledge.    |
| Twin                   | ask_twin, assign_twin, get_prepared_work                                                                                                | Ask or delegate; no execution.                          |
| Governed action        | get_available_actions, prepare_action, get_action_plan, approve_action                                                                  | Discover, prepare, review, and approve immutable plans. |
| Governed contribution  | store_in_spine                                                                                                                          | Submit a candidate for Triage and governed promotion.   |

The internal pool, provider tools, credential tools, and service topology must not appear in the public inventory.

### 14.5 Distribution channels

| Channel                                      | Artifact                                                            | User value                                            | Authority rule                                       |
| -------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| Direct web                                   | Hosted Spine Workspace                                              | Full Workbench experience                             | Authenticated session and server-derived tenant      |
| AI host or IDE                               | Thin host-aware adapter                                             | Bounded context and governed capabilities in the host | Host is an entry channel, not authority              |
| MCP registry                                 | Public IW-Spine-Network MCP                                         | Host-neutral semantic interface                       | OAuth/API identity plus Gateway policy               |
| Provider marketplace                         | Channel-native installation when OAuth/webhook semantics require it | Provider connection and lifecycle                     | Explicit install, scopes, binding, and consent       |
| Connector marketplace inside Spine Workspace | Provider connector selection                                        | Bring an approved source into the tenant              | Flow D ConnectionBinding                             |
| Partner/developer                            | Versioned API, SDK, or connector kit                                | Safe extension                                        | Certification, scoped contracts, no internal secrets |

The transcript’s “Versal” is treated as an unresolved reference that may mean Vercel. The target marketplace must be confirmed before publication planning.

### 14.6 Publication gates

No public artifact is production-ready until evidence proves:

1. clean install into a new tenant;
2. OAuth, membership, consent, scopes, isolation, and revocation;
3. exactly 19 public tools and no internal leakage;
4. sandbox/CSP behavior and no-UI fallback;
5. context provenance, freshness, partial, and failure states;
6. Flow C explicit-reference behavior;
7. action plan immutability and approval;
8. provider execution through an authorized connection;
9. receipt capture and reconciliation;
10. test, Customer Zero, and customer-production isolation;
11. rollback and compatibility;
12. privacy, support, reviewer, and legal metadata; and
13. current runtime evidence for every “live” claim.

## 15. Functional requirements and traceability

### 15.1 Identity and activation

| ID         | Requirement                                                                | Priority | Existing test companion |
| ---------- | -------------------------------------------------------------------------- | -------- | ----------------------- |
| SWP-ID-001 | Flow D must complete before Flow A, B, or C accepts a contribution.        | P0       | FWB-065                 |
| SWP-ID-002 | Tenant, actor, role, and workspace authority must be derived server-side.  | P0       | FWB-001, FWB-002        |
| SWP-ID-003 | Every provider connection must have a scoped, revocable ConnectionBinding. | P0       | FWB-045                 |
| SWP-ID-004 | Browser and plugin payloads must not expose provider credentials.          | P0       | FWB-008                 |
| SWP-ID-005 | A host or projection hint must not override authority.                     | P0       | FWB-002, FWB-007        |

### 15.2 Intake and Spine

| ID          | Requirement                                                                              | Priority | Existing test companion |
| ----------- | ---------------------------------------------------------------------------------------- | -------- | ----------------------- |
| SWP-ING-001 | Flow A must preserve tenant, source identity, provenance, time, schema, and idempotency. | P0       | FWB-060, FWB-061        |
| SWP-ING-002 | Flow B must preserve original artifacts, metadata, access lineage, and extraction state. | P0       | FWB-062, FWB-063        |
| SWP-ING-003 | Flow C must accept only explicit selected references and route through Triage.           | P0       | FWB-035, FWB-064        |
| SWP-ING-004 | Model output must remain candidate or inference until governed promotion.                | P0       | FWB-034, FWB-037        |
| SWP-ING-005 | Only the governed writer may promote canonical business truth.                           | P0       | FWB-060, FWB-068        |
| SWP-ING-006 | Duplicate delivery or retry must not create a duplicate canonical change.                | P0       | FWB-061, FWB-071        |

### 15.3 Projection and Workbench

| ID          | Requirement                                                                                   | Priority | Existing test companion   |
| ----------- | --------------------------------------------------------------------------------------------- | -------- | ------------------------- |
| SWP-PRO-001 | Projection Engine must be the sole SharedWorkbench composer.                                  | P0       | FWB-010, FWB-020          |
| SWP-PRO-002 | One Workbench must serve role/work projections without competing shells.                      | P0       | FWB-016                   |
| SWP-PRO-003 | Every projection must carry schema, identity, freshness, sequence/version, and trace context. | P0       | FWB-010, FWB-013, FWB-014 |
| SWP-PRO-004 | Projection gaps or invalid sequence must trigger rehydration.                                 | P0       | FWB-022, FWB-023          |
| SWP-PRO-005 | Stale, partial, conflicted, no-data, and degraded states must be explicit.                    | P0       | FWB-025, FWB-026          |
| SWP-PRO-006 | Restricted fields must not leak through components, summaries, Twin, or errors.               | P0       | FWB-020, FWB-031          |

### 15.4 Twin and memory

| ID          | Requirement                                                                                  | Priority | Existing test companion |
| ----------- | -------------------------------------------------------------------------------------------- | -------- | ----------------------- |
| SWP-TWN-001 | Twin must operate on bounded, policy-filtered context.                                       | P0       | FWB-030, FWB-031        |
| SWP-TWN-002 | Twin must distinguish fact, inference, recommendation, stale evidence, and missing evidence. | P0       | FWB-037                 |
| SWP-TWN-003 | Assign Twin must create reviewable prepared work, not execution.                             | P0       | FWB-032                 |
| SWP-TWN-004 | Twin self-approval and direct canonical writes must be impossible.                           | P0       | FWB-033, FWB-034        |
| SWP-TWN-005 | Durable memory must require explicit contribution and governed promotion.                    | P0       | FWB-035, FWB-064        |

### 15.5 Actions and reconciliation

| ID          | Requirement                                                                                   | Priority | Existing test companion |
| ----------- | --------------------------------------------------------------------------------------------- | -------- | ----------------------- |
| SWP-ACT-001 | Available actions must be scoped to actor, policy, capability, and healthy connection.        | P0       | FWB-040, FWB-045        |
| SWP-ACT-002 | Preparing an action must not execute it.                                                      | P0       | FWB-041                 |
| SWP-ACT-003 | Material mutations must use an immutable plan and exact approval when required.               | P0       | FWB-043                 |
| SWP-ACT-004 | Commands and approvals must be idempotent.                                                    | P0       | FWB-044                 |
| SWP-ACT-005 | Provider receipt must precede a completion claim.                                             | P0       | FWB-046                 |
| SWP-ACT-006 | Reconciliation must determine final user-visible completion.                                  | P0       | FWB-047, FWB-067        |
| SWP-ACT-007 | Audit must link intent, policy, approval, execution, receipt, reconciliation, and projection. | P0       | FWB-049                 |

### 15.6 Public package and runtime

| ID          | Requirement                                                                                   | Priority | Existing test companion |
| ----------- | --------------------------------------------------------------------------------------------- | -------- | ----------------------- |
| SWP-DST-001 | Public MCP must expose exactly the frozen 19 tools.                                           | P0       | FWB-050                 |
| SWP-DST-002 | Internal pool, providers, credentials, and topology must remain private.                      | P0       | FWB-008, FWB-050        |
| SWP-DST-003 | Every host adapter must delegate authority to OAuth/Gateway and treat host context as a hint. | P0       | FWB-002, FWB-007        |
| SWP-DST-004 | Flow C host contribution must be explicit and auditable.                                      | P0       | FWB-035, FWB-064        |
| SWP-RUN-001 | Target environment routes and bindings must be proved before release.                         | P0       | FWB-080, FWB-081        |
| SWP-RUN-002 | Test, development, Customer Zero, and customer production resources must be isolated.         | P0       | FWB-082, FWB-084        |
| SWP-RUN-003 | Deployment must support the authenticated BFF and server routes used by the Workbench.        | P0       | FWB-083                 |
| SWP-RUN-004 | End-to-end evidence must cover the full path through refreshed projection.                    | P0       | FWB-087                 |

The full companion suite is [Frontend and Backend Functional Test Cases](../assessment/FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md).

## 16. Non-functional requirements

### Security and privacy

- Least privilege and purpose limitation apply at connection, record, field, memory, tool, and action level.
- Cross-tenant access fails closed.
- Credentials remain behind a trusted server-side credential wall.
- Data minimization replaces “store everything.”
- Consent, retention, deletion, legal hold, residency, and revocation are explicit.
- Flow C contributions show exactly what will be stored before submission.
- Sensitive fields are redacted from logs, model prompts, MCP output, and browser errors.
- Source-system policy continues to constrain derived views.

### Reliability and consistency

- At-least-once delivery is expected; consumers are idempotent.
- Ambiguous provider outcome is verified before retry.
- Dead-letter and reconciliation exceptions are visible and actionable.
- Projection sequence gaps rehydrate.
- Derived indexes can be rebuilt where declared.
- An unavailable source creates a degraded or stale view, never fabricated current data.
- Backup, restore, migration, and disaster recovery depend on the ADR 009 data-class decision.

### Performance and scale

- First useful projection should prioritize the creamy layer rather than wait for a full-account import.
- Context assembly must be bounded by subject, time, role, policy, evidence, and cost.
- Large source hydration must be asynchronous, resumable, and observable.
- Search and embedding expansion must have tenant, cost, retention, and reindex controls.
- Numeric SLOs require baselines and cannot be invented in product copy.

### Accessibility and usability

- Keyboard navigation and visible focus are required.
- Status cannot rely on color alone.
- Evidence, stale, conflict, approval, and failure states require plain-language labels.
- Dense operational views must preserve readable hierarchy and progressive disclosure.
- The same canonical state should not be represented with inconsistent terminology across role projections.

### Observability and evidence

- Every request and command has a trace identifier.
- Every mutation has command, plan, approval, provider receipt, and reconciliation correlation.
- Metrics distinguish prepared, approved, provider-accepted, reconciled, failed, and cancelled.
- Release evidence records environment, commit/deployment, tenant/projection, timestamps, and relevant non-secret identifiers.
- Logs and evidence must be useful without exposing credentials or sensitive payloads.

## 17. Proposed creamy-layer MVP

This section is a recommendation requiring founder/product approval.

### 17.1 Reference wedge

**Persona:** Support or account-success operator\
**Work outcome:** Resolve a refund request with evidence, a governed response, and reconciled source updates\
**Why:** It proves identity, structured and communication intake, relationship context, role projection, Twin grounding, inline communication, approval thresholds, provider action, receipt, and reconciliation.

### 17.2 MVP scope

- one hosted Workbench;
- one primary role projection plus one manager/approver projection;
- Flow D identity, consent, and least-privilege ConnectionBinding;
- one structured source through Flow A;
- one communication or document source through Flow B;
- one explicit-reference Flow C host path;
- bounded canonical identity and event timeline;
- evidence, provenance, freshness, missing, and conflict states;
- Twin context summary and draft;
- one safe inline action;
- one approval-gated action;
- provider receipt and reconciliation;
- one public MCP host connection;
- revocation and tenant-isolation proof;
- degraded-provider behavior; and
- complete trace evidence.

### 17.3 MVP exclusions

- automatic ingestion of whole AI histories;
- “connect everything” onboarding;
- full tenant data pulls before first value;
- cross-tenant or transitive host access;
- direct database access for models;
- autonomous external writes;
- separate sales, support, finance, or operations shells;
- wholesale public exposure of the internal MCP pool;
- arbitrary physical schema generation per user;
- claims that grounding eliminates hallucination;
- marketplace breadth before the core loop is runtime-proven; and
- completion claims before reconciliation.

## 18. Proposed release sequence

### Release 0 — canonical loop proof

Prove one refund-resolution task from Flow D activation through refreshed Workbench.

Exit evidence:

- scoped identity and ConnectionBinding;
- Flow A/B provenance and deduplication;
- Flow C explicit reference only;
- governed promotion;
- projection with freshness;
- Twin evidence separation;
- immutable action plan;
- policy and approval;
- real sandbox provider receipt;
- reconciliation; and
- refreshed projection showing the outcome.

### Release 1 — role-aware operational wedge

Add:

- multiple authorized projections in the same Workbench;
- more actions and thresholds;
- queue, manager, and approver experience;
- conflict resolution;
- connector revocation;
- degraded operation; and
- outcome metrics.

### Release 2 — host and connector expansion

Add:

- additional public MCP host adapters;
- more structured and communication connectors;
- additional role lenses;
- deeper timeline, document, relationship, and canvas components; and
- compatibility and migration contracts.

### Release 3 — marketplace and ecosystem

Add only after the governed loop is repeatably runtime-verified:

- public marketplace distribution;
- partner onboarding;
- connector and capability certification;
- metering and packaging;
- support and rollback runbooks; and
- broader projection and industry coverage.

## 19. Success measures

### Activation

- time to first evidence-backed projection;
- time to first meaningful completed task;
- time to first reconciled action;
- connection and revocation success;
- percentage of users who reach first value without a full-account import.

### Work outcome

- source-system switches per completed task;
- time spent assembling context;
- resolution time;
- percentage of tasks completed without leaving the Workbench;
- reopened or corrected outcome rate;
- unresolved conflict rate.

### Trust and governance

- percentage of important claims with source and freshness;
- Twin citation coverage;
- user correction rate for Twin summaries;
- approval turnaround;
- policy denial accuracy;
- cross-tenant isolation failures;
- stale-context exposure rate.

### Execution quality

- provider acceptance rate;
- receipt capture rate;
- reconciliation success, partial, conflict, and failure rates;
- provider-to-reconciliation latency;
- idempotent duplicate suppression;
- ambiguous outcome recovery.

Connector count, raw record count, embedding count, model-token volume, and marketplace impressions are supporting metrics, not proof of user value.

## 20. Major risks and mitigations

| Risk                                    | Product failure                           | Required mitigation                                               |
| --------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------- |
| Collecting “everything”                 | Privacy, cost, noise, and trust failure   | Purpose-limited creamy layer, explicit scope, retention, deletion |
| Broad connector scopes                  | Excessive authority                       | Least privilege, ConnectionBinding, revocation, audit             |
| Cross-tenant leakage                    | Critical security breach                  | Server-derived tenancy, isolation tests, fail closed              |
| Hidden AI-history ingestion             | Consent and trust breach                  | Explicit Flow C selection and preview                             |
| Direct agent database access            | Authority and exfiltration risk           | Bounded Gateway/context APIs only                                 |
| Wrong identity merge                    | Misleading context and unsafe action      | Explicit resolution confidence, conflicts, review                 |
| Stale source data                       | Wrong decisions                           | Freshness, degraded states, revalidation                          |
| Model inference shown as fact           | Hallucination presented as truth          | Evidence labels, fact/inference separation, Triage                |
| Action without approval                 | Unauthorized external mutation            | Server-side Governance hard gate                                  |
| Provider acceptance shown as completion | False outcome                             | Receipt plus reconciliation                                       |
| Blind retry                             | Duplicate mutation                        | Idempotency, ambiguous-outcome verification                       |
| Host as authority                       | Tenant or role escalation                 | Host/projection hint only; OAuth/Gateway authority                |
| Internal pool exposed publicly          | Credential and topology leakage           | Fixed public MCP facade                                           |
| Storage ambiguity                       | Competing writers and unrecoverable state | Decide ADR 009 by data class                                      |
| Marketplace-first delivery              | Broad surface without a proven core loop  | Gate distribution behind runtime evidence                         |
| “Smaller model is enough” assumption    | Quality or safety regression              | Task-specific model evaluation with evidence                      |

## 21. Founder narration correction matrix

| Narration claim                                                           | Disposition | Reconciled product treatment                                                                                              |
| ------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| “A self-organizing workspace with one complete Workbench.”                | **KEEP**    | Central product definition.                                                                                               |
| “Connected across multiple tools and software.”                           | **KEEP**    | Use governed connectors and capabilities; source systems retain bounded authority.                                        |
| “OneAuth gets access to the entire ecosystem.”                            | **ADAPT**   | OneAuth coordinates identity, consent, scopes, binding, and token custody. Access remains least-privileged and revocable. |
| “Spine is a combination of databases and JSONB.”                          | **SPLIT**   | Spine is the logical context system. Physical stores belong to architecture; JSONB is a representation.                   |
| “Everything the user does is stored.”                                     | **DELETE**  | Only authorized, necessary, classified, purpose-limited material may enter Spine.                                         |
| “Flow A is structured connector data.”                                    | **KEEP**    | Preserve connector → Loader → Normalizer → governed writer.                                                               |
| “Flow B is unstructured data.”                                            | **ADAPT**   | Flow B is documents and communications, including structured metadata plus content.                                       |
| “Flow C puts AI conversations into user memory.”                          | **ADAPT**   | Only explicitly selected references enter Triage as candidates.                                                           |
| “All A/B/C data goes through Loader and Normalizer.”                      | **SPLIT**   | A/B use Loader and Normalizer. C uses explicit reference → Triage. D is activation.                                       |
| “Loader/Normalizer removes tool-related data.”                            | **ADAPT**   | Normalize source-specific shapes while preserving IDs, provenance, evidence, and replay data.                             |
| “LLMs directly access the operational database.”                          | **DELETE**  | Models request bounded context through trusted interfaces.                                                                |
| “Canonical DB tunnels itself into an operational DB.”                     | **MOVE**    | Exact synchronization, ownership, rebuild, and recovery belong in architecture and ADR 009.                               |
| “Different roles receive different Workbenches.”                          | **MERGE**   | One Workbench receives different role/work projections.                                                                   |
| “AI need not hallucinate.”                                                | **DELETE**  | Grounding reduces risk; evidence and uncertainty remain mandatory.                                                        |
| “Smaller models become sufficient when memory is constant.”               | **ADAPT**   | Model-independent context is valuable; adequacy remains a task-specific evaluation.                                       |
| “Tables and canvas come from SQL versus JSONB.”                           | **ADAPT**   | Component choice follows work and content semantics.                                                                      |
| “Reply to email and update records from the same Workbench.”              | **KEEP**    | Core behavior through governed capabilities.                                                                              |
| “Updates go back to source tools.”                                        | **KEEP**    | Require policy, approval when needed, receipt, reconciliation, and refresh.                                               |
| “We are not creating another application.”                                | **ADAPT**   | Spine Workspace is a product application layer that reduces tool switching without replacing all source systems.          |
| “Spine connects isolated ChatGPT and Claude work.”                        | **ADAPT**   | Hosts share authorized canonical context; private histories and credentials do not transfer.                              |
| “If ChatGPT connects 50 apps, Claude gets them through Spine.”            | **DELETE**  | Data availability never creates transitive host authority.                                                                |
| “The MCP pool is published as one MCP per tenant or user.”                | **SPLIT**   | Keep the internal tenant pool private; expose one stable public MCP contract.                                             |
| “ADK, orchestrator, continuity, and Integration Manager are the product.” | **MOVE**    | They are supporting runtimes behind the Workbench outcome.                                                                |
| “Publish connectors everywhere.”                                          | **MOVE**    | Marketplace expansion follows proof of the governed core loop.                                                            |
| “Onboarding generates a physical schema for each user/domain/category.”   | **ADAPT**   | Create context, ontology, connection, and projection bindings; physical schema awaits architecture decision.              |
| “Start with creamy-layer data.”                                           | **KEEP**    | Make it bounded, consented, high-value, recent, and tied to one outcome.                                                  |
| “Then pull everything from all tools.”                                    | **DELETE**  | Expansion remains deliberate, scoped, and purpose-limited.                                                                |
| “Spine MCP grounding has already been tested.”                            | **MOVE**    | Record exact test, revision, environment, inputs, outputs, and limitations. Do not convert it to deployed proof.          |
| “One connected Spine serves the tenant.”                                  | **KEEP**    | Preserve tenant isolation and role-/attribute-scoped projections.                                                         |
| “Operational DB is available to external agents.”                         | **DELETE**  | Agents receive bounded responses and governed capabilities, never database access.                                        |
| “Model upgrades erase organizational memory.”                             | **ADAPT**   | Host memory may change; promoted organizational facts, evidence, and events remain model-independent.                     |

### Disposition definitions

- **KEEP:** retain as product doctrine.
- **MOVE:** valid intent placed under the wrong authority or delivery phase.
- **SPLIT:** one statement contains materially different concepts with different routes.
- **MERGE:** apparently separate products are one canonical product model.
- **DELETE:** unsafe, misleading, or contradictory claim.
- **ADAPT:** preserve the intent while correcting authority, scope, or evidence.

## 22. Open decisions

| Decision                                        | Why it matters                                                         | Owner / record                  |
| ----------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------- |
| Canonical storage owner by data class           | Determines writer, projection, recovery, migration, and reconciliation | ADR 009 — open                  |
| OneAuth versus One Access runtime naming        | Avoids public/runtime vocabulary drift                                 | Product + identity architecture |
| Initial ICP and reference persona               | Shapes onboarding, source set, Workbench density, and GTM              | Founder/Product                 |
| Creamy-layer source/object/time limits          | Controls first value, privacy, cost, and latency                       | Product + Privacy + Data        |
| Canonical source precedence and conflict policy | Prevents silent source overwrite                                       | Data/Architecture               |
| Memory scopes and promotion policy              | Defines what becomes organizational memory                             | Product + Governance            |
| Flow C retention and deletion                   | Controls sensitive AI-host contributions                               | Privacy + Governance            |
| Onboarding physical versus logical isolation    | Affects tenant provisioning and scale                                  | ADR 009 / Platform              |
| Public MCP versioning and compatibility         | Prevents host contract drift                                           | Developer Platform              |
| Internal MCP pool tenancy unit                  | Tenant, user grant, or tenant-scoped user binding must be explicit     | Platform + Security             |
| MVP approval thresholds                         | Defines safe versus approval-gated actions                             | Governance + Domain owners      |
| Provider receipt and compensation semantics     | Determines truthful completion and recovery                            | Hermes/Execution                |
| Projection resolver dimensions and precedence   | Prevents role/host hints becoming authority                            | Projection + Identity           |
| Host discovery rights                           | Existing host OAuth does not automatically authorize IntegrateWise     | Legal + Security + Connector    |
| “Versal” destination                            | May mean Vercel; channel semantics differ                              | Founder/GTM                     |
| Task-specific model quality bar                 | Tests the smaller-model hypothesis                                     | AI Platform + Product           |
| Freshness and reliability SLOs                  | Required for trustworthy status and launch                             | Product + Operations            |

## 23. Current evidence classification

### Source-verified in the repository

- A frozen 19-tool public contract exists in packages/gateway-sdk/spine-tools.ts.
- The TypeScript tool tuple, distribution manifest, and MCP server descriptor each declare 19 tools with the same semantic inventory.
- A host-neutral distribution manifest exists in packages/spine-network/distribution-manifest.json.
- An OpenAI host-adapter package exists under plugins/iw-spine-network.
- Frontend/backend mapping, request-path wiring, typed projection/command contracts, and functional test specifications exist.
- The worktree contains route and package evidence for Workbench, Gateway, projection, Twin, connector, Spine, governance, and execution concepts.

### Current public-package source drift

At repository revision **9440fe5856a5074e5c35c1d6e1801f957f3adb32**, the local distribution validator does not pass:

```text
node scripts/validate-iw-spine-network-distribution.mjs
→ expected package name: iw-spine-network
→ actual package name: @integratewise/spine-network
```

The package also currently declares private as true while the validator requires a publishable public entry package. The distribution manifest continues to declare the unscoped name and a public release contract.

This is **DRIFT** and blocks any claim that the npm/public distribution artifact is source-consistent or release-ready. It does not establish whether any remote endpoint is reachable, and it does not change the 19-tool product boundary. Package naming and publication intent require an explicit implementation decision rather than a silent documentation correction.

### Not established by this document

- that the declared public MCP endpoint is reachable;
- that OAuth and tenant selection work in a live host;
- that every connector has a valid provider grant;
- that host app discovery is legally and technically supported as narrated;
- that a real provider mutation completed and reconciled;
- that the full action loop is deployed;
- that environment resources and tenants are isolated;
- that canonical storage authority is resolved;
- that a smaller model meets the quality bar;
- that marketplace artifacts are accepted or published; or
- that the full product is production-ready.

The physical request-path companion is [Request Path and Service Wiring](../architecture/REQUEST_PATH_AND_SERVICE_WIRING.md). The source-to-surface companion is [Frontend and Backend Mapping](../architecture/FRONTEND_BACKEND_MAPPING.md).

## 24. Release evidence gates

| Gate                              | Required proof                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **G0 — Product freeze**           | Approved definition, naming, invariants, non-goals, creamy layer, and correction matrix                 |
| **G1 — Contract freeze**          | Versioned flow, record, projection, command, public MCP, identity, and authority contracts              |
| **G2 — Deterministic proof**      | Focused A/B/C/D, projection, policy, idempotency, tenant, receipt, and reconciliation tests             |
| **G3 — Provider sandbox proof**   | Real scoped auth, read, write, receipt, verification, and reconciliation                                |
| **G4 — Staging end-to-end proof** | Activation through refreshed Workbench in one deployed isolated environment                             |
| **G5 — Controlled launch**        | Repeatable runs, observability, revocation, failure recovery, rollback, and evidence retention          |
| **G6 — Ecosystem expansion**      | Stable public package, compatibility tests, marketplace review, metering, partner controls, and support |

Each runtime evidence bundle must identify:

- environment;
- source revision and deployment identifier;
- tenant/workspace and tested role without publishing sensitive values;
- projection and subject;
- input or request ID;
- command and immutable plan ID where applicable;
- approval actor and policy result;
- provider receipt ID;
- reconciliation result;
- resulting projection version;
- timestamp; and
- retained trace/evidence location.

No gate is complete because a document, mock, route, binding file, manifest, local D1 fixture, test seed, or merged commit exists.

## 25. Product acceptance scenarios

### Scenario A — tenant activation and binding

**Given** an authenticated person joining a tenant\
**When** they connect a provider account\
**Then** a scoped ConnectionBinding records identity, provider account, consent, scopes, lifecycle, and revocation.

Acceptance:

- no ingestion begins before Flow D succeeds;
- a host hint cannot change tenant or role;
- tokens are not returned to the browser;
- revocation prevents new intake and actions; and
- cross-tenant use fails closed.

### Scenario B — creamy-layer refund projection

**Given** a newly activated tenant and a refund request\
**When** the user authorizes the proposed initial source scope\
**Then** Spine Workspace hydrates only the bounded records and communications required for the task.

Acceptance:

- scope is visible before import;
- recency and object limits are explicit;
- the first useful projection does not wait for a whole-account pull;
- sources, freshness, missing evidence, and conflicts are visible; and
- expansion requires deliberate consent.

### Scenario C — Flow C explicit contribution

**Given** a user in an AI host\
**When** they explicitly select and submit an artifact to Spine\
**Then** that artifact enters Triage as a candidate.

Acceptance:

- surrounding history is not silently ingested;
- Flow C does not pass through Loader/Normalizer;
- host, actor, timestamp, and reference are recorded;
- promotion requires applicable validation and governance; and
- host credentials are not transferred.

### Scenario D — role-aware shared truth

**Given** a support associate and manager viewing the same case\
**When** each opens the task\
**Then** each receives a permitted projection over the same canonical identifiers and evidence.

Acceptance:

- no separate truth is created;
- restricted fields do not leak through Twin;
- approval controls differ by authority; and
- both projections carry compatible sequence and trace context.

### Scenario E — inline governed response

**Given** a drafted customer response\
**When** the user chooses Send\
**Then** the Workbench issues a capability command rather than calling the provider directly.

Acceptance:

- policy and connection health are evaluated;
- approval occurs if required;
- execution is idempotent;
- receipt is captured;
- provider-accepted and reconciled remain distinct; and
- the refreshed projection shows the sent message only after the required reconciliation.

### Scenario F — approval-gated refund

**Given** a refund above the associate threshold\
**When** the associate proposes it\
**Then** execution waits for the designated approver.

Acceptance:

- the plan is immutable;
- the approver sees evidence and policy;
- rejection cannot later execute;
- approval applies to the exact plan; and
- the same command identity spans approval, provider receipt, and reconciliation.

### Scenario G — cross-host continuity

**Given** a user explicitly promoted context from one AI host\
**When** the same authorized user later requests related context from another supported host\
**Then** the second host receives only bounded canonical context through the public Spine contract.

Acceptance:

- hidden history is not transferred;
- host credentials are not transferred;
- current tenant, role, consent, and source policy apply;
- results carry stable identifiers, provenance, and freshness; and
- prior host connection alone grants no authority.

### Scenario H — provider outage and conflict

**Given** provider unavailability or source state changing after plan preparation\
**When** execution or reconciliation cannot confirm the planned result\
**Then** the Workbench presents pending, unknown, conflict, or failed state.

Acceptance:

- no false success;
- no blind duplicate retry;
- source and planned values remain inspectable;
- a governed reconcile, retry, or cancel path exists; and
- the final projection refreshes only after resolution.

## 26. Definition of product-complete

Spine Workspace is not product-complete until all of the following are true for at least one real, isolated, end-to-end reference workflow:

- one authenticated Workbench is the user’s primary operational surface;
- Flow D establishes scoped tenant, actor, consent, policy, and ConnectionBinding;
- Flow A and B preserve source identity, evidence, provenance, and freshness;
- Flow C accepts only explicit references and cannot auto-promote;
- one canonical owner and writer exist per durable data class;
- Projection Engine composes a role-aware SharedWorkbench;
- Twin retrieves bounded context and separates fact from inference;
- the user can complete a meaningful inline action;
- a consequential action is governed and approved correctly;
- provider receipt is captured;
- reconciliation verifies the outcome;
- the projection refreshes to the confirmed state;
- failures, stale context, conflicts, revocation, and recovery are user-visible;
- tenant isolation and credential boundaries are proved;
- the full path is observable and reproducible; and
- current runtime evidence supports every public claim.

## 27. Glossary

| Term                       | Meaning                                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Candidate                  | Material prepared for evaluation; not canonical truth.                                                              |
| Canonical                  | The authoritative promoted state for a defined data class.                                                          |
| Creamy layer               | Smallest consented context set that creates first-session value for one outcome.                                    |
| Explicit reference         | A user-selected artifact or context contribution whose scope is visible before Flow C submission.                   |
| Freshness                  | How current an observation or projection is relative to its source and declared boundary.                           |
| Governed writer            | The only approved promotion path into a canonical data class.                                                       |
| Host-aware                 | Adapts to a host’s invocation and rendering model without treating the host as authority.                           |
| Immutable plan             | Exact action parameters frozen before approval and execution.                                                       |
| Operational read model     | Bounded state optimized for active context or projection; authority depends on ADR/data-class decision.             |
| Projection hint            | Non-authoritative context that may influence composition after identity and policy resolve.                         |
| Provider accepted          | Provider acknowledged the request; reconciliation may still be pending.                                             |
| Reconciled                 | The observed source state and intended outcome have been verified under the reconciliation contract.                |
| Spine record envelope      | Identity, tenant, source, provenance, time, evidence, version, policy, and reconciliation metadata around a record. |
| Tenant MCP/capability pool | Private tenant-scoped registry of internal capabilities and routes.                                                 |

## 28. Related implementation and evidence documents

- [Architecture Source Recovery Record](../architecture/ARCHITECTURE_SOURCE_RECOVERY_RECORD.md)
- [ADR 009 — Canonical Storage Authority](../adr/009-canonical-storage-authority.md)
- [Frontend and Backend Mapping](../architecture/FRONTEND_BACKEND_MAPPING.md)
- [Request Path and Service Wiring](../architecture/REQUEST_PATH_AND_SERVICE_WIRING.md)
- [Workbench Projection and Command Contract](../api/WORKBENCH_PROJECTION_AND_COMMAND_CONTRACT.md)
- [Frontend and Backend Functional Test Cases](../assessment/FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md)
- [Documentation Governance Checklist](../assessment/DOCUMENTATION_GOVERNANCE_CHECKLIST.md)
- [Production Ring Readiness Record](../assessment/PRODUCTION_RING_READINESS_RECORD.md)
- [Adaptive Spine Expansion Algorithm](../architecture/14A_ADAPTIVE_SPINE_EXPANSION_ALGORITHM.md)

## 29. Publication handoff

This source is optimized for repository Markdown. Before using it elsewhere:

- **Google Docs:** Convert the status block into a cover-page table, apply Heading 1–3 styles, preserve tables, and add comments only for the open decisions.
- **Notion:** Turn Product invariants, Open decisions, Functional requirements, and Release evidence gates into linked databases; keep this page as the narrative authority candidate.
- **Coda:** Convert requirements and acceptance scenarios into tables with Owner, Status, Evidence, Environment, and Decision columns; do not let operational rows rewrite the narrative doctrine automatically.
- **Public website or marketplace:** Publish a separately reviewed customer-safe derivative. Remove internal routes, open architecture conflicts, test IDs, and private topology while preserving the one-Workbench promise and governance boundaries.

## 30. Approval record

```text
Document: docs/product/SPINE_WORKSPACE_PRODUCT_DEFINITION.md
Source: Founder product narration supplied 2026-08-21
Previous status: No active product definition at this path
New status: Product doctrine and requirements candidate
Authority impact: Does not restore or replace the missing architecture SSOT
Evidence reviewed: Current source contracts, mapping, functional cases, recovery record, ADR 009
Approver:
Approval date:
Approved version:
Follow-up decisions:
```
