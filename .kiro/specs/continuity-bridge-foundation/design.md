# IntegrateWise Continuity Bridge — Foundation
## Design (Reference Architecture)

## Overview

The IntegrateWise Continuity Bridge is built around an owned source of truth (the Spine on Cloudflare D1), governed memory, and a hard governance gate between reasoning and action. Data moves in one direction toward truth and loops back as outcomes from customer execution environments. The substrate is multi-tenant, secure by default, and observable end to end.

The design is organized in four bands plus a return loop:
- **Band 1 — External Edge:** connected tools and their event signals.
- **Band 2 — Continuity Substrate:** the credential wall (Nango), ingestion pipeline, and the Spine (Cloudflare D1/KV/R2/Vectorize).
- **Band 3 — Reason & Experience:** Entity 360, the Twin (CF Durable Objects), and the workspace (L1 Workbench + L2 Intelligence Overlay + L3 Twin + L4 Memory Hub).
- **Band 4 — Govern → Hand Off:** the governance gate (L7 Approval Center) and the handoff layer.
- **Return Loop:** outcomes flow back from customer execution into truth and memory.

**Doctrine:** Truth you own. AI you rent. Approval in between. Execution belongs to the customer.

## Architecture

### Layering (L0-L7)

**Customer-facing layers (external tenants get these):**
- **L0 Onboarding** — connect tools, brief Twin, establish tenant context
- **L0.5 Always-On Operating Layer** — background DO crons, watchers, system health (no UI). TenantBrainDO manages signals, executions, and HITL approval timeouts (15-min alarm, marks expired for governance review).
- **L1 Workbench** — domain-specific dashboards, Entity 360 views, Spine projections
- **L2 Intelligence Overlay** — Cmd-J drawer with signals, insights, evidence, context
- **L3 Twin** — chat, reasoning, plan generation, handoff proposal creation
- **L4 Memory Hub** — semantic search, propose-to-memory, governance status, visibility
- **L7 Approval Center / Governance** — HITL approval queue, policies, audit trail, handoff dispatch

**Customer Zero internal-only layers:**
- **L5 Operations Workbench** — packages list, situations board, signals stream
- **L6 Execution Workbench** — Hermes native execution pickup, status, writeback audit

External customers receive L1 + L2 + L3 + L4 + L7 + Handoff Layer. They do not see L5 or L6.

## Components and Interfaces

### 1. Credential Wall (Nango)
- **Responsibility:** OAuth 2.0 / API-key flows, encrypted token vault, rotation, scoping, revocation across 26 SaaS providers.
- **Interface:** connect(provider, scopes), getToken(connectionId) (internal only), revoke(connectionId).
- **Guarantees:** no plaintext credentials; tokens never reach the model layer; every use audited.

### 2. Ingestion Pipeline
- **Workers:** services/connector -> services/loader -> services/normalizer -> entity resolution -> services/pipeline (Spine writer).
- **Interface:** inbound webhook/stream receivers; loadRaw(event), normalize(raw), resolve(normalized), promote(resolved).
- **Delivery:** at-least-once; immutable raw landing in R2; deduplication keyed by source event id.

### 3. The Spine (Canonical Storage)
- **D1** (integratewise-spine-cache, id ed1f534a-df1e-4783-8a74-8d6d70d067ff): authoritative, ACID, domain-partitioned (build_data / grow_data / decide_data / run_data / cross_data), append-only, full lineage.
- **R2:** immutable raw events and artifacts; long-term retention.
- **KV** (CACHE / SIGNAL_CACHE / METRICS): read-optimized projections, entity views, aggregates, session caches.
- **Vectorize / AI Search** (integratewise-intelligence): embeddings and semantic/hybrid index for retrieval-augmented reasoning.
- **Interface:** promote(fact), readEntity(id), query(filter), search(query).

### 4. Entity 360 & Knowledge Graph
- **Responsibility:** assemble unified entity views; maintain nodes/edges/events/evidence/lineage.
- **Interface:** getEntity360(id), graphQuery(pattern), timeTravel(id, asOf).
- **Note:** the knowledge graph is an internal capability of the Memory layer, not a distinct customer-facing layer.

### 5. Memory Service (L4 Memory Hub backend)
- **Memory types:** conversational, decision, outcome, action, entity, policy, context, learning.
- **Tables:** conversational_memory, org_memory, personal_memory in D1.
- **Interface:** proposeMemory(record), hydrate(sessionContext), readMemory(query, principal).
- **Access:** governed; every read/write logged.

### 6. Digital Twin (L3)
- **Runtime:** services/iw-agent-runtime on Cloudflare Agents SDK. Two DO classes: TwinAgent (per-user) and TenantBrainDO (per-tenant, manages L0.5 signals/approvals/alarms). Optional TwinSessionDO.
- **Responsibility:** reason over governed context; produce explained, scored proposals.
- **Interface:** propose(context) -> Proposal{action, explanation, evidence, confidence}.
- **Constraint:** never commits directly; output is always a proposal. The Twin is CF-native; no OpenWebUI, Hermes runtime, or Agent Zero.
- **Verified (2026-06-19):** TenantBrainDO uses SQLite DO local storage with tables tenant_state, active_signals, active_executions, pending_approvals. Default approval_threshold = 0.8, 15-min alarm, marks expired for governance review, explicitly "No execution bypass; follows HARD GATE."

### 7. Governance Gate (L7 Approval Center)
- **Responsibility:** score, route, record, enforce.
- **Policy outcomes:** auto-approve, human-in-the-loop, reject. Threshold values are policy-driven, risk-based, and environment-specific. Default values live in policy configuration, not in this design.
- **Interface:** evaluate(proposal) -> Decision{path, policy, evidence, auditId}.
- **Guarantee:** no bypass; fail-safe (deny on uncertainty). No bypass token exists in code. TenantBrainDO alarm-timeout marks approvals expired, never triggers execution.
- **Note:** services/intelligence/wrangler.toml binds GOVERN -> intelligence (self-reference, as govern was merged into intelligence in v3.6). This is a known artifact, not a separate service.

### 8. Handoff Layer (replaces Execution Runtimes for external tenants)
- **Responsibility:** package approved proposals into a vendor-neutral canonical contract; adapt to target execution format; dispatch.
- **Adapters:** JSON (v3.7 launch), MCP, OpenClaw, LangGraph, Zapier, n8n (future).
- **Interface:** prepareHandoff(approvedProposal, adapterTarget) -> HandoffPackage, dispatch(package, endpoint).
- **Guarantee:** no native execution for external tenants; execution belongs to the customer.
- **Customer Zero exception:** Hermes (L5/L6) native execution paths remain available; gated by tenant class (net-new plumbing, not yet in code).

### 9. Return Loop
- **Stages:** Outcome Ingestion API (on gateway) -> Loader -> Normalizer -> Pipeline -> Spine Updater -> Memory Updater -> Graph Updater.
- **Guarantee:** promote via verification, not self-trust; every handed-off action yields a recorded outcome, failure, or timeout.

### 10. MCP Layer (Tool Knowledge Network)
- **Endpoint:** mcp.integratewise.ai (deployed June 9, 2026).
- **Responsibility:** discoverable tool catalog, typed schemas, OAuth 2.0 RS256 JWT auth, scope binding.
- **Modes:** read = search/retrieve/context; write = memory.propose only; tools = action via governance.
- **18 tools exposed:** kb.*, memory.*, spine.*, signal.*, proposal.*, search.*.

### 11. ADK Layer (Reasoning Workforce)
- **Responsibility:** agent builder, runtime (state/memory/tools/policies on CF DOs), planner/reasoner, guardrails.
- **Agents:** analysts, researchers, operators, specialists, reviewers — all reading shared governed memory through MCP.

### 12. Platform Services
- Multi-tenancy & isolation (OAuth/JWT edge + D1 row scoping), observability (logs/metrics/traces), reliability (idempotency/retry/DLQ/circuit breakers), lineage.

## Data Models

Entity { id, type, tenantId, attributes: map, relationships: [{ type, targetId }], lineage: [sourceEventId], updatedAt, updatedBy }

Fact { id, entityId, field, value, sourceEventId, promotedAt, promotedBy, confidence }

Proposal { id, action, params, explanation, evidence: [factId], confidence, createdBy, createdAt }

Decision { id, proposalId, path: auto|hitl|reject, approver, policyId, auditId, decidedAt }

MemoryRecord { id, type, subjectId, content, evidence, tenantId, createdBy, createdAt, governanceState }

HandoffPackage { id, proposalId, adapterTarget, payload, governanceStamp, successCriteria, createdAt, dispatchedAt }

OutcomeEvent { id, handoffId, status, evidence, source, receivedAt, verifiedAt }

AuditEntry { id, actor, action, target, reason, timestamp, tenantId }

## Error Handling

- **Ingestion:** unresolved records are quarantined, never promoted; raw payload retained for replay.
- **Execution / Handoff:** transient failures retried with exponential backoff; persistent failures go to DLQ and are surfaced; Spine state is never corrupted by a failed external execution.
- **Governance:** any scoring/policy error fails safe (treated as below threshold — held/rejected).
- **Credentials:** failed auth flows persist no partial state; revoked tokens halt access immediately.
- **Idempotency:** all handoffs and external writes carry an idempotency key.

## Testing Strategy

- **Unit:** normalizer mappings, survivorship rules, confidence scoring, idempotency keys, policy boundary evaluation.
- **Integration:** end-to-end ingest -> promote -> Entity 360; propose -> gate -> handoff package generation -> outcome ingestion -> return loop closure.
- **Contract:** MCP tool schemas; connector webhook payloads; canonical handoff JSON contract.
- **Governance:** assert no execution path bypasses the gate for external tenants; assert HITL blocks dispatch until decision; assert alarm-timeout marks expired (never executes).
- **Resilience:** retry/backoff, DLQ replay, circuit-breaker trips, token rotation under load.
- **Security:** tenant isolation at OAuth edge AND row level, token never exposed to model layer, audit completeness, no hardcoded keys.

## References

- Sister spec external-customer-surface-completion — implementation backlog for v3.7 net-new builds
- AGENTS.md DECISION 22-24
- docs/CANONICAL_STATE.md section 3
- docs/architecture/PRODUCT_ARCHITECTURE.md v3.7
