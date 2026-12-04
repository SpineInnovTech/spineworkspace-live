# ADR-2026-10-08-04 — Consolidated end-to-end architecture: unified entry, six flows, ten invariants

**Class:** ARCHITECTURE DECISION
**Status:** ACCEPTED (founder decision, 2026-10-08; consolidated architecture and ten invariants incorporated same day) — runtime certification per the current-vs-target table below
**Extends:** `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` §3 vocabulary (this ADR is the sanctioned change instrument); `07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` (the flows this architecture consolidates); ADR-2026-10-08-03 (Cloudflare substrate); the frozen MCP config architecture (one public agent gateway)
**Supersedes:** the "two independent interfaces" framing of this ADR's first draft; "MCP" as the Bridge's defining transport

---

## Decision

The essential design is:

**One Entry → One Access → Host Activation → Shared Workspace → Human and AI Work → Governed Execution → Verified Outcomes → Spine Fabric → Continuous Context.**

The six canonical flow diagrams describe **six connected operational flows, not six separate systems**. The key addition: ingestion, cognitive interpretation, execution, and memory promotion have **distinct paths with distinct authorities**.

### The six diagrams as one system

| Diagram | Architecture represented         | Primary responsibility                                                                      |
| ------- | -------------------------------- | ------------------------------------------------------------------------------------------- |
| 1       | Experience and memory model      | Human Workbench, Coworker, Context Assembly, AI Sandbox, Twin Workbench, separated memories |
| 2       | Ingestion and truth formation    | Loader, payload classification, Normalizer, Triage Agent, Promotion Queue, Pipeline         |
| 3       | Work allocation and intelligence | Deterministic workflows, human decisions, external agents, Twin, capabilities               |
| 4       | Governed outcome feedback loop   | Approval, Hermes, source execution, reconciliation, organizational memory promotion         |
| 5       | Canonical work lifecycle         | Host → Identity → Spine → Human/Twin → Shared Work → Execution → Reconciliation             |
| 6       | Host connectivity architecture   | Host-native capabilities, Spine Tools, business context, managed execution                  |

Diagram 5 is the conceptual backbone. Diagrams 1–4 expand its internal stages; Diagram 6 shows how it connects to external host environments. All six are preserved at `docs/canonical/adr/assets/adr-04-flow-*.png` and remain accurate as flow detail; their node names pre-date canon §3 (Coworker → Twin; Twin Workbench → AI Workbench) and none yet shows the unified entry pair — that is the `07`-redraw delta. The consolidated diagram is the index; the six views are the drill-down evidence.

## The core distinction — three flows into Spine

The Payload Responsibility decision after Loader creates three related but different state-update paths:

**A. Operational truth** — `Source → Loader → Normalizer → Semantic Resolution → Pipeline → Spine Fabric`. Facts, relationships, source-system events, operational work records, and evidence pass deterministic validation and canonical write rules. They do not automatically require human memory approval simply because they were ingested.

**B. Cognitive interpretation and organizational memory** — `Loader / Twin → Triage → Versioned Candidate → Promotion Queue → Governance → Approved Memory`. Summaries, interpreted decisions, patterns, lessons, and inferred knowledge remain candidates until approved. Rejection or deferral produces an audited non-published state.

**C. Execution outcomes** — `Hermes → Source Operation → Receipt → Re-ingestion → Verification → Reconciliation → Governed Commit`. The system updates authoritative work and outcomes only after the observed source state is reconciled. Material interpretations of that outcome may separately enter the memory promotion queue.

These paths eventually update the same business context but **must not be collapsed into one generic "AI writes to Spine" operation**. The transactional-outbox stage after canonical writes reliably publishes events that refresh knowledge indexes, search, projections, affected work, and context assembly. **An outbox is a delivery mechanism, not a second source of truth.**

## Participant ownership

| Participant            | Owns                                                                           | Does not own                                    |
| ---------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------- |
| Human Workbench        | User interaction, judgment, approval, human contributions                      | Canonical storage authority                     |
| Coworker               | Active-work observation, context gathering, identifying relevant signals       | Independent approval or source-system execution |
| Context Assembler      | Building bounded, evidence-based context from permitted sources                | Creating canonical truth                        |
| AI Operational Sandbox | Task-scoped reasoning, draft work, experimentation                             | Organizational memory or authoritative outcomes |
| Twin Workbench         | User-scoped contextual AI, investigation, work preparation and recommendations | Unrestricted autonomous execution               |
| Work Allocation        | Routing work to people, workflows or eligible agents                           | Bypassing capability policy                     |
| Hermes                 | Coordination of authorized execution                                           | Declaring unverified effects successful         |

### Memory separation

- **Personal Memory** — owner-scoped: personal preferences, context and continuity for the human.
- **Session / Agent Memory** — task- and actor-scoped: working hypotheses, reasoning artifacts, temporary context.
- **Memory Candidate + Review / Promotion Queue** — explicit sharing, provenance, authority, and separate approval.
- **Organizational Memory in Spine Fabric** — durable, governed, versioned, available through authorized projections.

The dashed memory paths express a critical invariant: **using memory during reasoning does not automatically authorize promoting it to organizational memory.** The user-scoped Twin can combine permitted personal, work, and organizational context, but each memory namespace retains its own access and promotion boundaries.

## Work allocation and agent orchestration

Work follows several routes based on what is actually needed:

| Work classification        | Route                                | Expected output                             |
| -------------------------- | ------------------------------------ | ------------------------------------------- |
| Deterministic operations   | Workflow or system                   | Receipt and observed state                  |
| Judgment or consultation   | Human                                | Decision, approval or guidance              |
| Specialized delegated work | ACP/A2A or authorized host adapter   | Validated agent result and evidence         |
| Cognitive investigation    | Context Assembly → AI Sandbox → Twin | Proposed conclusions and prepared work      |
| Active human work          | Coworker and Context Assembly        | Updated focus, signals and relevant context |
| Approved execution         | Capability Fabric → Hermes           | Observable external effect                  |

These paths converge on a user-scoped Twin and shared work state where appropriate. They are not required to flow through Twin for every deterministic action. A Twin may recommend work, prepare an execution plan, or request a capability. It cannot bypass approval, grant itself authority, or publish its own interpretation as canonical business truth.

## IW Spine Tools and IW Continuity Bridge

**IW Spine Tools Plugin** — the host- and user-facing capability entry. After One Access authorization, it exposes permitted context, business objects, Work, knowledge, memory, and governed action operations. The current canonical MCP service defines **29 public semantic tools**.

**IW Continuity Bridge** — the connectivity and communication layer. It connects ongoing work between supported tools, plugins, MCPs, AI hosts, agents, and platforms, including scoped context exchange, state relay, handoffs, and results returning to shared work.

**Shared authority** — both rely on One Access, Spine Fabric, and Capability Governance. Neither reads behind another host's private credential or memory boundary. The Communications Bridge at the end of Diagram 1 is tied to this same continuity architecture — it can represent the communication-channel adapter or work-relay function, but it must not become a second, competing continuity authority.

A provider unavailable in Host A can be resolved through Host B or a managed provider **only when that route is explicitly authorized and supported**. The Bridge transfers a bounded task and context envelope — never unrestricted credentials or internal agent reasoning.

## Execution and reconciliation closure

Business work becomes confirmed only when observed effects match the authorized plan and reconciliation succeeds. **Organizational memory promotion is a separate decision.** This preserves the distinction between executing a capability, confirming the work outcome, and deciding whether its interpretation should become durable shared knowledge. Implementation requires correlation identifiers, durable queues, and idempotency so asynchronous outcomes cannot be lost or double-promoted.

## Ten frozen invariants

1. **One authenticated entry**: IW Spine Tools and IW Continuity Bridge form one logical user/host entry, governed by One Access.
2. **Host-controlled connectivity**: existing host-native tools and provider credentials remain with their authorized owners.
3. **Parallel work**: humans and AI use shared business context but retain separate participant continuity.
4. **Separate truth and cognition**: deterministic normalization and cognitive memory interpretation use different promotion rules.
5. **Canonical writes through Pipeline**: no Twin, agent, plugin, or Bridge adapter writes canonical business state directly.
6. **Scoped communication**: cross-tool and cross-host exchange requires purpose, actor, tenant, target, field scope, permissions, and expiry.
7. **Verified execution**: Hermes receipts are not proof of reconciliation.
8. **Reliable propagation**: transactional-outbox events update search, knowledge, projections, and context after governed commits.
9. **No compulsory MCP hops internally**: MCP, A2A, ACP, APIs, and events are transport choices, not mandatory intermediaries.
10. **No duplicate authorities**: one governed Spine authority, one capability-governance model, and no competing Bridge memory store.

## Factual reconciliation — the ratified public tool set is 29; npm parity is 19 of 29

- **Enforced truth (R9, `scripts/validate/check-architecture-boundaries.mjs`): 29 ratified public semantic tools** — 19 core continuity/context/action tools + 5 projection readers (ADR-2026-09-27-01: Work, Evidence, Goals, KPIs, Signals) + 5 BC-depth/governed change-analysis reads (ADR-2026-09-27-02). The R9 *label* ("19") was stale and is corrected; the founder document's "24" was also a stale snapshot. 29 is authoritative until a future ratification changes the gate.
- **npm parity: `iw-spine-network@1.0.0` (published 2026-08-20) declares 19 of the 29 ratified tools** — verified in the package source. The 10 later ratifications (both ADR-2026-09-27 reads) are absent from the npm client. Published metadata also carries the retired "IntegrateWise" brand and a "19 tools" description. **Alignment is required**: a corrected republish (29 tools, current naming) is an implementation item.

## Naming reconciliation with the existing estate

| Final-stack name | Existing implementation | Reconciliation |
| --- | --- | --- |
| IW Spine Tools (MCP) | `services/mcp-connector` continuity-bridge public tool surface via the `iw-spine` gateway; npm artifact `iw-spine-network@1.0.0` (parity 19/29) | **Same thing, renamed for the product vocabulary.** Republish required for parity. |
| IW Continuity Bridge | Continuity Bridge contracts (`continuity-bridge.ts` — context boundary, exchange, handoff), `twin-handoff`, Flow C session/relay services. **No npm package exists** (`iw-continuity-bridge` is not on the registry). | **Operationalization, not a rebuild.** Canon retired "Continuity Bridge *as the full product*" — the claim that the bridge alone constituted the product. The boundary itself is now ratified under its product name: the **IW Continuity Bridge**, as one half of the unified entry. Transport-agnostic by design. |
| One logical network entry | `iw-spine` gateway (`mcp.spineworkspace.com/mcp`) | The MCP-transport face of the entry is served through this gateway. Legacy surfaces (`mcp-gateway.spineworkspace.com`, `spineworkspace-mcp-bridge.mjs`, iw-mcppool) remain retired/dormant. No new public hosts. |

## Infrastructure allocation (Cloudflare underneath, not defining the product flow)

| Runtime concern       | Implementation                                               |
| --------------------- | ------------------------------------------------------------ |
| User and host entry   | Unified plugin/MCP entry, One Access identity facade         |
| API and routing       | Cloudflare Workers Gateway, service bindings                 |
| Host discovery        | Host adapters, capability inventory, ConnectionBinding registry |
| Ingestion             | Loader and Normalizer Workers, Queues                        |
| Canonical context     | Spine Fabric and governed operational/canonical stores       |
| Context assembly      | Context Fetch, Projection Engine, memory resolver            |
| Triage and Twin       | AI Workbench, Twin orchestration and configured models       |
| Transient sessions    | KV / Durable Objects where appropriate                       |
| Evidence and archives | Governed records, R2 for retained artifacts                  |
| Execution             | Hermes, activated connectors, provider-specific adapters     |
| Telemetry             | Cloudflare-native observability, separate from governed audit evidence |

Reuse existing services. Do not introduce a second bridge database, separate memory authority, compulsory MCP hop, or new governance engine.

## Current implementation versus final target

| Architecture element                         | Current assessment                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| Unified entry and two-interface concept      | Ratified in this ADR                                                       |
| 29 public Spine Tools                        | Implemented in the MCP service                                            |
| **npm MCP client parity**                    | **19 of 29 source declarations; alignment needed** (verified)             |
| One Access / Gateway identity                | Existing implementation; full end-to-end certification pending            |
| Host discovery and connection bindings       | Existing contracts and partial implementation                             |
| Loader, Normalizer, Promotion Queue          | Existing platform architecture; complete runtime chain not newly verified |
| Context Assembler                            | Existing `ActiveContextBundle` and context-fetch surfaces                 |
| Triage/Twin parallel work loop               | Architectural target; full integration requires validation                |
| Bridge boundary, relay and handoff contracts | Existing internal implementation                                          |
| Cross-host continuity                        | Not live-certified                                                        |
| T1–T3 and MP-13                              | Acceptance outstanding                                                    |

## Consequences

- `00` §3 vocabulary carries the two interface terms with the unified-entry framing (amended under this ADR); the "Continuity Bridge as the full product" retired-term row is reworded — the *product claim* was retired, the *boundary name* is now ratified as one half of the unified entry.
- `07` map must be redrawn: unified entry pair fronting both directions, the three-flow ingestion split, the participant-ownership table, and the ten invariants — sequenced documentation work.
- **npm alignment work**: republish `iw-spine-network` with all 29 ratified tools and current naming; `iw-continuity-bridge` publication only after Bridge distribution certification.
- The R9 label is corrected to 29; adding tools still requires a ratification ADR and a gate update.
- Cross-host handoff certification is a new MP-13 checklist item — it does not unblock T1–T3 and does not precede them.

## Final architectural definition

Spine Workspace is entered through a unified IW Spine Tools and IW Continuity Bridge experience, secured by One Access. After authentication, a user can connect an authorized AI host and its discovered ecosystem of MCP servers, plugins, tools, connectors, applications, and agents. The Human Workbench and AI Workbench operate in parallel. Connected ecosystem data flows through Loader and Normalizer into staging and governed promotion, building Spine Fabric's business context. Triage, Context Assembler, and Twin continuously transform that context into relevant human and AI work. IW Spine Tools exposes governed contextual and capability operations back to the hosts. IW Continuity Bridge enables authorized communication, context sharing, handoffs, and continuity between those environments. Governance controls execution, reconciliation verifies effects, and the Promotion Queue updates Spine Fabric.

The complete loop:

**Entry → One Access → Connected Host Ecosystem → Human Workbench + AI Workbench → Triage → Context Assembly → Twin → Governed Capability Execution → Reconciliation → Promotion Queue → Spine Fabric → Updated Continuity.**

Parallel ingestion: **Connected Tools → Loader → Normalizer → Promotion Queue → Spine Fabric.**