# IntegrateWise Continuity Bridge — Foundation
## Requirements (Reference Architecture)

## Introduction

The IntegrateWise Continuity Bridge is the shared, normalized, governed memory and intelligence substrate that connects every tool, AI, and session a business uses. It turns signals from connected tools into governed truth, remembers every decision and outcome, and acts back on those tools only under human-governed approval.

It is **not** an operating system. It is **not** a platform. It is **not** an automation framework. Per AGENTS.md DECISION 22 + 23 (locked 2026-06-12), the canonical product name is **IntegrateWise Continuity Bridge**, and the public descriptor is **Digital Memory + Twin + Governance + Handoff**.

The substrate is organized as a living tree:
- **Roots** = Memory
- **Trunk** = Truth (the Spine)
- **Branches** = Intelligence (Twin, agents)
- **Leaves** = Actions (handoff to customer execution environments)

Every cycle follows the continuity loop: **Observe → Understand → Propose → Govern → Hand Off → Return → Learn.**

**Doctrine (non-negotiable):** Truth you own. AI you rent. Approval in between. Execution belongs to the customer.

**Scope of this spec:** Reference architecture. This document describes *what IntegrateWise is* at the substrate level. It is **not** an implementation backlog. The corresponding implementation work for the v3.7 external customer surface lives in spec `external-customer-surface-completion`.

Acceptance criteria use EARS notation.

---

## Requirements

### Requirement 1 — Tool Connectivity & Credential Wall

**User Story:** As an operator, I want to connect external tools through a secured credential wall, so that the Continuity Bridge can read from and act on my systems of record without ever exposing raw credentials to the reasoning layer.

#### Acceptance Criteria
1. WHEN a user initiates a new connection, THE SYSTEM SHALL complete an OAuth 2.0 or API-key authorization flow via Nango and persist only encrypted, scoped tokens.
2. THE SYSTEM SHALL NOT store raw credentials in plaintext and SHALL NOT expose tokens to the reasoning, model, or Twin layer.
3. WHEN a connection's access token is within its refresh window, THE SYSTEM SHALL rotate or refresh it automatically without interrupting ingestion.
4. WHERE a connection is revoked by the user or provider, THE SYSTEM SHALL immediately invalidate associated tokens and halt all further access for that connection.
5. THE SYSTEM SHALL scope every connection to least-privilege permissions per tool and SHALL record an immutable audit entry for each credential use.
6. IF an authorization flow fails or is abandoned, THEN THE SYSTEM SHALL persist no partial credential state.

### Requirement 2 — Ingestion Pipeline (Capture → Normalize → Resolve)

**User Story:** As a data owner, I want every change in my connected tools captured, standardized, and unified, so that downstream truth is clean, consistent, and deduplicated.

#### Acceptance Criteria
1. WHEN a connected tool emits an event via webhook, CDC, or stream, THE SYSTEM SHALL capture the raw payload with at-least-once delivery and land it immutably in R2 before any transformation.
2. THE SYSTEM SHALL normalize captured records to a canonical schema, standardizing field names, data types, time zones, and currency.
3. THE SYSTEM SHALL deduplicate records that represent the same source event using source event id keys.
4. WHEN normalized records are produced, THE SYSTEM SHALL run entity resolution to match identities and organisations and merge records using configured survivorship rules.
5. IF a record cannot be confidently resolved to an entity, THEN THE SYSTEM SHALL quarantine it for review rather than promote it to the Spine.
6. THE SYSTEM SHALL preserve full lineage linking every promoted fact back to its raw source event.

### Requirement 3 — Canonical Spine Storage (Single Source of Truth, Cloudflare-Native)

**User Story:** As an architect, I want a durable, owned source of truth on the Cloudflare plane only, so that intelligence and actions are built on auditable, consistent data that survives tool and model changes.

#### Acceptance Criteria
1. THE SYSTEM SHALL persist canonical truth in Cloudflare D1 using domain partitions, ACID transactions, and append-only writes.
2. THE SYSTEM SHALL retain immutable raw events and artifacts in Cloudflare R2 for long-term retention and audit replay.
3. THE SYSTEM SHALL maintain read-optimized projections in Cloudflare KV for high-speed entity views and aggregates with TTL 60-300s.
4. THE SYSTEM SHALL maintain a vector and semantic index in Cloudflare Vectorize / AI Search over canonical content to support retrieval-augmented reasoning.
5. WHEN a write is promoted to D1, THE SYSTEM SHALL record who, what, why, when, and the originating lineage.
6. THE SYSTEM SHALL NOT depend on Supabase, CouchDB, n8n, OpenWebUI, Hermes runtime, or any VPS for any product-plane operation, per AGENTS.md DECISION 22.

### Requirement 4 — Entity Resolution & Entity 360

**User Story:** As a user, I want a unified, all-domain view of any entity, so that the Twin and I reason over complete context instead of fragments.

#### Acceptance Criteria
1. THE SYSTEM SHALL assemble an Entity 360 view comprising attributes, relationships, history, interactions, signals, and attachments for each resolved entity.
2. WHEN new facts about an entity are promoted, THE SYSTEM SHALL update the Entity 360 view and its relationships in the knowledge graph.
3. THE SYSTEM SHALL expose Entity 360 reads to the workspace, Twin, analytics, and agents through a governed access layer.
4. WHERE conflicting facts exist, THE SYSTEM SHALL apply survivorship rules and SHALL retain the conflicting sources for audit.

### Requirement 5 — Operational Memory & Knowledge Graph

**User Story:** As an organisation, I want decisions, outcomes, and context remembered over time, so that each new session starts warm and the substrate compounds intelligence.

#### Acceptance Criteria
1. THE SYSTEM SHALL persist conversational, decision, outcome, action, entity, policy, context, and learning memory as governed memory types in conversational_memory, org_memory, and personal_memory.
2. WHEN an action completes or a decision is made, THE SYSTEM SHALL produce a memory proposal record for promotion via memory.propose.
3. THE SYSTEM SHALL maintain a live knowledge graph of entities, relationships, events, evidence, topics, and lineage as an internal substrate capability.
4. THE SYSTEM SHALL support hybrid retrieval (keyword + vector), semantic search, and time-travel queries over memory and the graph.
5. WHERE memory is read by any consumer, THE SYSTEM SHALL enforce access controls and SHALL log the access.
6. WHEN a new session begins, THE SYSTEM SHALL hydrate relevant memory so the session does not start cold.
7. THE SYSTEM SHALL treat the knowledge graph as an internal capability of the Memory layer, not as a distinct customer-facing layer.

### Requirement 6 — Digital Twin Reasoning & Proposals

**User Story:** As a user, I want a Twin that reasons over my governed memory and proposes actions on my own surface, so that I get explained recommendations without losing control.

#### Acceptance Criteria
1. THE SYSTEM SHALL allow the Twin to read Entity 360, memory, and the knowledge graph through the governed access layer.
2. WHEN the Twin proposes an action, THE SYSTEM SHALL attach an explanation, supporting evidence references, and a confidence score.
3. THE SYSTEM SHALL NOT permit the Twin to commit any action directly to a tool. The Twin SHALL only produce proposals.
4. THE SYSTEM SHALL surface Twin proposals on the same workspace surface where the user already works (L1 + L2 + L3 + Approval Center).
5. THE SYSTEM SHALL run the Twin entirely on the Cloudflare plane (services/iw-agent-runtime, Cloudflare Agents SDK Durable Objects).

### Requirement 7 — Governance Hard Gate (Configurable Risk-Based Approval)

**User Story:** As a compliance owner, I want every proposed action routed through a configurable, risk-based governance gate, so that nothing touches our tools without appropriate approval.

#### Acceptance Criteria
1. WHEN an action is proposed, THE SYSTEM SHALL compute a confidence score and evaluate it against tenant-scoped governance policy.
2. THE SYSTEM SHALL support three policy outcomes: auto-approve, human-in-the-loop review, and reject. Threshold values SHALL be policy-driven, risk-based, and environment-specific.
3. WHEN governance routes an action to human review, THE SYSTEM SHALL surface it in the Approval Center (L7) with reasoning, evidence, and policy basis.
4. THE SYSTEM SHALL record policy id, decision path, evidence references, decision actor, decision time, and audit trail for every gated action.
5. WHILE an action awaits human review, THE SYSTEM SHALL NOT execute it.
6. THE SYSTEM SHALL enforce the gate with no bypass path for external tenants. The TenantBrainDO alarm-timeout escalation SHALL mark expired approvals for governance review — never mint execution tokens or bypass the gate.
7. IF any scoring or policy evaluation fails or returns ambiguous results, THEN THE SYSTEM SHALL fail safe (deny) rather than fail open.

### Requirement 8 — Action Preparation & Execution Boundary

**User Story:** As an operator, I want approved actions prepared into vendor-neutral packages and dispatched to my own execution environment, so that work gets done in systems I already run, not on someone else's infrastructure.

#### Acceptance Criteria
1. WHEN an action is approved by governance, THE SYSTEM SHALL produce a canonical handoff package containing the action specification, evidence, governance stamp, and adapter target.
2. THE SYSTEM SHALL NOT execute customer workflows on its own infrastructure for external customers. Execution belongs to the customer's environment.
3. WHERE the tenant is Customer Zero, THE SYSTEM MAY execute natively via the Hermes execution runtime (S11/S12). For all other tenants, native execution SHALL be bypassed.
4. THE SYSTEM SHALL support multiple handoff adapter targets (JSON, MCP, OpenClaw, LangGraph, Zapier, n8n).

### Requirement 9 — Continuity Closure & Return Loop

**User Story:** As the substrate, I want outcomes from customer execution to flow back, update truth and memory, and compound, so that every loop makes the next decision better.

#### Acceptance Criteria
1. WHEN a customer execution environment emits a return outcome, THE SYSTEM SHALL ingest it through the return pipeline.
2. THE SYSTEM SHALL promote return-derived truth to D1 only after governance and verification.
3. WHEN memory and the graph are updated, THE SYSTEM SHALL make the resulting context available to the next session.
4. THE SYSTEM SHALL guarantee that a handed-off action eventually produces either a recorded outcome or a recorded failure / timeout.

### Requirement 10 — Tool Knowledge Network (MCP)

**User Story:** As an integrator, I want tools exposed through a governed context exchange, so that AI and agents access them safely with standardized, policy-bound capabilities.

#### Acceptance Criteria
1. THE SYSTEM SHALL expose tool capabilities through a Model Context Protocol layer at mcp.integratewise.ai with a discoverable tool catalog and typed input/output schemas.
2. THE SYSTEM SHALL bind each MCP client to OAuth 2.0 RS256 JWT tokens with tenant-scoped claims and least-privilege scopes.
3. WHEN a consumer reads through MCP, THE SYSTEM SHALL allow search, retrieve, and context operations.
4. WHEN a consumer requests a write through MCP, THE SYSTEM SHALL only create a proposal via memory.propose and SHALL NOT auto-write to canonical memory.
5. THE SYSTEM SHALL route all tool actions through governance regardless of caller.

### Requirement 11 — Reasoning Workforce (ADK Agents)

**User Story:** As a builder, I want to compose specialist agents that share one governed memory, so that automated reasoning is accountable and not a black box.

#### Acceptance Criteria
1. THE SYSTEM SHALL provide an agent runtime managing agent state, memory, tools, and policies on Cloudflare Durable Objects.
2. THE SYSTEM SHALL allow agents to read from and write proposals to the shared governed memory through MCP and memory.propose.
3. THE SYSTEM SHALL constrain every agent with guardrails for safety, policy, and validation.
4. THE SYSTEM SHALL require agents to access tools only through MCP and to act only through governance.
5. WHEN an agent stores an episode or insight, THE SYSTEM SHALL govern and attribute it to that agent.

### Requirement 12 — Security, Multi-Tenancy & Observability

**User Story:** As a security owner, I want the substrate secure by default and fully observable, so that it is trustworthy at multi-tenant scale.

#### Acceptance Criteria
1. THE SYSTEM SHALL encrypt all traffic in transit (TLS 1.2+) and SHALL isolate tokens per tenant and per connection.
2. THE SYSTEM SHALL enforce tenant isolation at the OAuth/JWT edge AND at the data layer (row-level scoping in D1).
3. THE SYSTEM SHALL emit structured logs, metrics, and distributed traces for every service.
4. THE SYSTEM SHALL implement idempotency, retries with exponential backoff, dead-letter queues, circuit breakers, and rate limits.
5. WHERE data residency or sovereignty rules apply, THE SYSTEM SHALL enforce the configured region constraints.
6. THE SYSTEM SHALL be highly available with automated recovery and SHALL fail safe (deny) rather than fail open.
7. THE SYSTEM SHALL NOT use hardcoded cryptographic keys in source code. All signing keys SHALL be provisioned via Secrets Store or environment-injected secrets.

---

## References

- AGENTS.md — DECISION 22-24
- docs/CANONICAL_STATE.md §3
- docs/architecture/PRODUCT_ARCHITECTURE.md v3.7
- Sister spec: external-customer-surface-completion
