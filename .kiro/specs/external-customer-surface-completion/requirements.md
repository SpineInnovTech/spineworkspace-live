# External Customer Surface Completion
## Requirements (Implementation Spec)

## Introduction

This spec defines the work required to take the IntegrateWise Continuity Bridge from "doctrine canonical" to "first paying external customer can use it." It covers items 1-11 of the v3.7 product-completion punch list (CANONICAL_STATE.md section 3). Customer Zero seeding/demo work (items 12-14) is deferred.

The substrate-level architecture and reference doctrine live in sister spec `continuity-bridge-foundation`. This spec specifies the **net-new builds and remaining cleanup work** needed for external-customer go-live.

**Scope inclusions:**
- P0 security fixes (hardcoded JWT key, credential exposure — gates go-live)
- tenant_class plumbing (net-new: no tenant_class exists in code today)
- GOVERN self-binding cleanup (document or remove, do NOT repoint)
- Dead MCP/MCP_CONNECTOR binding removal (knowledge + continuity wrangler.toml)
- Connector binding verification (already fixed 2026-06-18, verify only)
- De-Supabase final cleanup (env vars in wrangler.toml + packages/supabase/ removal — source already clean)
- Customer Zero memory writeback hardening
- Canonical Handoff Contract (vendor-neutral JSON)
- Async lifecycle state machine
- Outcome Ingestion API + AWAITING_OUTCOME independent timeout guard
- S11 bypass logic flag at S8/S11 boundary for external tenants
- Approval Center external UI (L7)
- L4 Memory Hub customer-facing surface
- JSON Handoff adapter (first canonical adapter)

**Out of scope:**
- Substrate doctrine (in continuity-bridge-foundation)
- Knowledge as distinct customer layer (future evolution)
- Adapter implementations beyond JSON (each gets a follow-up spec)
- Customer Zero demo seeding / real-user onboarding runs (items 12-14)
- Live production execution of customer workflows (Execution Boundary doctrine)

Acceptance criteria use EARS notation.

---

## Requirements

### Requirement 0 — P0 Security Fixes (Go-Live Gate)

**User Story:** As a security owner, I want hardcoded cryptographic keys and exposed credentials removed before any external customer touches the system, so that the platform is not trivially compromisable on day one.

#### Acceptance Criteria
1. THE SYSTEM SHALL NOT contain hardcoded private keys in source code. The DEFAULT_PRIVATE_JWK fallback in gateway/src/lib/jwt.ts SHALL be removed and replaced with a Secrets Store binding (OAUTH_PRIVATE_KEY).
2. THE SYSTEM SHALL enable the OAUTH_PRIVATE_KEY secret binding in gateway/wrangler.toml (currently commented out) across all environments.
3. THE SYSTEM SHALL audit and remediate all P0 items listed in CANONICAL_STATE.md section 3.2 before external customer access is enabled.
4. THE SYSTEM SHALL NOT expose database credentials, WebUI passwords, or service keys in any product-plane configuration file.
5. IF a required secret binding is missing or fails to resolve at runtime, THEN THE SYSTEM SHALL fail closed (deny all requests) rather than fall back to hardcoded values.

### Requirement 1 — Tenant Class Plumbing & S11 Bypass

**User Story:** As a security owner, I want a tenant_class system that distinguishes Customer Zero from external tenants at every security boundary, so that native execution (Hermes/S11) is impossible for external tenants regardless of code-path bugs.

#### Acceptance Criteria
1. THE SYSTEM SHALL add a tenant_class field to tenant configuration (D1 tenant_config table) with allowed values: customer_zero, external. Default SHALL be external.
2. THE SYSTEM SHALL evaluate tenant_class at the S8/S11 boundary before any native execution entry.
3. IF tenant_class is customer_zero, THEN THE SYSTEM SHALL allow the request to enter S11 (Hermes native execution).
4. IF tenant_class is anything else (including null, unknown, missing), THEN THE SYSTEM SHALL route the request to the Handoff Layer and SHALL NOT enter S11.
5. THE SYSTEM SHALL emit a structured log entry on every bypass decision with tenant_id, package_id, and decision.
6. THE SYSTEM SHALL cache tenant_class in KV with short TTL (60s) for performance.
7. THE SYSTEM SHALL include automated regression tests asserting S11 entry is impossible for any tenant_class other than customer_zero.
8. WHEN the TenantBrainDO alarm fires for a non-Customer-Zero tenant, THE SYSTEM SHALL mark the approval expired and route to standard governance review — no escalation token, no bypass.

**Code-verified note (2026-06-19):** No tenant_class, bypass token, or customer_zero gating exists anywhere in services/**/*.ts today. This is entirely net-new implementation. TenantBrainDO.alarm() already correctly marks approvals expired with "No execution bypass; follows HARD GATE" — this requirement adds the tenant_class check as defense-in-depth at the S8/S11 dispatch boundary.

### Requirement 2 — Service Binding Hygiene & Connector Verification

**User Story:** As an operator, I want the connector-related Workers wired correctly in production wrangler configs, so that /connectors/catalog and /connector/nango/session return 200 and external customers can connect tools.

#### Acceptance Criteria
1. THE SYSTEM SHALL have valid service bindings in wrangler.toml for: services/gateway, services/intelligence, services/knowledge, services/continuity.
2. THE SYSTEM SHALL document or remove the GOVERN self-binding in services/intelligence/wrangler.toml (currently GOVERN -> intelligence, a self-reference because govern was merged into intelligence in v3.6). Do NOT repoint to a non-existent integratewise-govern service.
3. THE SYSTEM SHALL remove or repoint the dead MCP binding in services/knowledge/wrangler.toml (currently -> integratewise-mcp-connector, which was merged into connector).
4. THE SYSTEM SHALL remove or repoint the dead MCP_CONNECTOR binding in services/continuity/wrangler.toml (currently -> integratewise-mcp-connector).
5. WHEN a request hits GET /connectors/catalog post-deploy, THE SYSTEM SHALL return 200 with the active connector list.
6. WHEN a request hits POST /connector/nango/session post-deploy with valid auth, THE SYSTEM SHALL return 200 with a Nango session token.
7. THE SYSTEM SHALL verify connector bindings were correctly fixed (2026-06-18 fix already deployed) via smoke tests in dev/staging/prod.

### Requirement 3 — De-Supabase Final Cleanup

**User Story:** As an architect, I want all remaining Supabase artifacts (env vars, packages, billing references) removed from the product plane, so that DECISION 22 (Cloudflare-only product plane) is complete in deployment configs as well as source.

#### Acceptance Criteria
1. THE SYSTEM SHALL remove SUPABASE_URL, SUPABASE_SERVICE_KEY, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_DATABASE_URL secret bindings from services/knowledge/wrangler.toml (all environments).
2. THE SYSTEM SHALL verify no other product-plane wrangler.toml retains SUPABASE_* env vars or secret bindings.
3. THE SYSTEM SHALL remove or archive packages/supabase/ from the monorepo (the @integratewise/supabase package).
4. WHEN node scripts/check-doctrine.mjs runs after cleanup, THE SYSTEM SHALL show the Supabase ratchet count below 2990.
5. THE SYSTEM SHALL retain Supabase access only where explicitly approved (ops-plane Customer Zero tooling per DECISION 22).

**Code-verified note (2026-06-19):** All 6 named hotspot service files (iq-hub.ts, memory-consolidator.ts, knowledge/index.ts, mcp-connector/handlers/tools.ts, entity360-assembler.ts, continuity/index.ts) are already migrated — zero Supabase references in services/**/*.ts. The remaining work is env-var/config cleanup and packages/supabase/ removal.

### Requirement 4 — CZ Memory Writeback Reliability

**User Story:** As a Customer Zero operator, I want memory writebacks in the CZ loop to log failures and retry transient errors, so that an outcome that completes does not silently fail to update memory.

#### Acceptance Criteria
1. WHEN the CZ loop attempts a conversational_memory write after complete, THE SYSTEM SHALL log the attempt, success, or failure with structured fields (handoff_id, memory_id, error).
2. IF a memory writeback fails with a transient error, THEN THE SYSTEM SHALL retry with exponential backoff up to a configurable limit.
3. IF a memory writeback fails persistently after retries, THEN THE SYSTEM SHALL emit an alert and write the failure to a DLQ for replay.
4. THE SYSTEM SHALL never return 200 from /v1/execution-packages/:id/complete if the memory writeback failed without retry budget remaining.

### Requirement 5 — Canonical Handoff Contract & JSON Adapter

**User Story:** As a customer's execution agent, I want a vendor-neutral JSON contract describing the approved action with full evidence and governance metadata, so that I can execute it on my own infrastructure without depending on IntegrateWise's runtime.

#### Acceptance Criteria
1. THE SYSTEM SHALL define a canonical Handoff Package schema in packages/types containing: proposal_id, package_id, tenant_id, tenant_class, action, params, evidence (array of fact references), governance_stamp (decision id, policy id, approver, timestamp), success_criteria, idempotency_key, created_at, expires_at.
2. THE SYSTEM SHALL implement a JSON adapter that serializes a Handoff Package to canonical JSON for direct download or HTTP POST to a customer-supplied endpoint.
3. THE SYSTEM SHALL preserve the governance stamp byte-for-byte through the adapter.
4. THE SYSTEM SHALL stamp every Handoff Package with a unique idempotency_key so duplicate dispatches do not produce duplicate execution.
5. WHERE the adapter target is JSON, THE SYSTEM SHALL allow the user to either download the package as a file or POST it to a configured endpoint.
6. THE SYSTEM SHALL define a stable adapter interface (adapter.serialize(pkg), adapter.dispatch(pkg, target)) that future adapters (MCP, OpenClaw, LangGraph, Zapier, n8n) implement.

### Requirement 6 — Async Lifecycle State Machine

**User Story:** As the substrate, I want a single canonical state machine for every approved proposal, so that the workspace, the Approval Center, and the outcome ingestion API agree on what state a handoff is in at any moment.

#### Acceptance Criteria
1. THE SYSTEM SHALL track every Handoff Package through these states: PROPOSED, APPROVED, EXECUTING, AWAITING_OUTCOME, COMPLETED, FAILED, CANCELLED.
2. THE SYSTEM SHALL allow the following transitions only:
   - PROPOSED -> APPROVED (governance decision: approve)
   - PROPOSED -> CANCELLED (governance decision: reject; or user cancellation)
   - APPROVED -> EXECUTING (dispatched to adapter)
   - EXECUTING -> AWAITING_OUTCOME (adapter confirmed receipt by customer)
   - AWAITING_OUTCOME -> COMPLETED (outcome ingested with success)
   - AWAITING_OUTCOME -> FAILED (outcome ingested with failure, OR independent timeout)
   - EXECUTING -> FAILED (adapter dispatch error)
   - any state -> CANCELLED (manual cancel where allowed)
3. THE SYSTEM SHALL persist state transitions to D1 with timestamp, actor, and reason.
4. THE SYSTEM SHALL reject any state transition not in the allowed set with a 409 Conflict response.
5. THE SYSTEM SHALL expose a read-only state query API: GET /api/v1/handoff/:id/state returning current state, history, and timestamps.

### Requirement 7 — Outcome Ingestion API & Independent Timeout Guard

**User Story:** As a customer's execution agent, I want a clear API to POST outcomes back to IntegrateWise with verifiable evidence, so that the continuity loop closes and the Twin learns from what actually happened.

#### Acceptance Criteria
1. THE SYSTEM SHALL expose POST /api/v1/handoff/outcome on the gateway service accepting an OutcomeEvent { handoff_id, status (success|failure|partial), evidence (array), source (customer agent id), idempotency_key, occurred_at }.
2. THE SYSTEM SHALL authenticate the outcome request via OAuth/JWT scoped to the tenant that owns the handoff.
3. WHEN a valid outcome arrives, THE SYSTEM SHALL transition the package per Requirement 6 and SHALL emit a return-loop event into the Spine update pipeline.
4. THE SYSTEM SHALL verify outcome evidence against success_criteria before promoting any return-derived truth to the Spine.
5. THE SYSTEM SHALL maintain an independent AWAITING_OUTCOME timeout guard via Cloudflare Durable Object alarms — independent of the TenantBrainDO 15-minute HITL approval timeout.
6. WHEN the timeout fires for an external tenant, THE SYSTEM SHALL transition the package to FAILED with reason outcome_timeout.
7. WHERE the tenant is Customer Zero, THE SYSTEM MAY apply alternate timeout handling per CZ policy, but SHALL still log and audit the path taken.
8. THE SYSTEM SHALL be idempotent on outcome submission: same idempotency_key SHALL NOT cause duplicate state transitions.

### Requirement 8 — Approval Center External UI (L7)

**User Story:** As an external customer user, I want a single surface where I can review proposed actions, see the reasoning and evidence, approve or reject, and dispatch to my own execution environment, so that I stay in control of every action that touches my tools.

#### Acceptance Criteria
1. THE SYSTEM SHALL provide an Approval Center surface at L7 with views for: Pending, Approved, Awaiting Outcome, Completed, Failed/Cancelled.
2. WHEN a user opens a pending proposal, THE SYSTEM SHALL display the action specification, supporting evidence (linked to Spine facts), governance policy basis, confidence indicator, and HITL drawer.
3. WHEN a user clicks Approve, THE SYSTEM SHALL transition the package to APPROVED per Requirement 6 and SHALL display the Adapter Selection step.
4. THE SYSTEM SHALL allow the user to select an adapter target (JSON for v3.7 launch; future adapters disabled with "coming soon").
5. WHEN a user clicks Dispatch, THE SYSTEM SHALL serialize the Handoff Package via the selected adapter and either present a download or POST to the configured endpoint.
6. THE SYSTEM SHALL display a complete audit trail per package: every state transition, actor, timestamp, and reason.
7. THE SYSTEM SHALL display the governance stamp prominently on every approved package.
8. WHEN a user clicks Reject, THE SYSTEM SHALL transition the package to CANCELLED with a required rejection reason.
9. THE SYSTEM SHALL respect tenant isolation: each user sees only packages for their tenant.

### Requirement 9 — L4 Memory Hub Customer-Facing Surface

**User Story:** As an external customer user, I want a Memory Hub where I can search organisational memory, propose new memory items, see governance status, and review what's been promoted, so that I can compound the Twin's knowledge of my business explicitly.

#### Acceptance Criteria
1. THE SYSTEM SHALL provide an L4 Memory Hub surface with views: Search, Propose, Pending Review, Promoted, Visibility.
2. WHEN a user submits a new memory item via the Propose form, THE SYSTEM SHALL call memory.propose and route the proposal through governance — never write directly to org_memory.
3. THE SYSTEM SHALL display real-time governance status (staging / pending review / approved / rejected) for every proposed memory item.
4. WHEN a user searches the Memory Hub, THE SYSTEM SHALL return semantic + keyword hybrid results from org_memory, personal_memory, and conversational_memory scoped to the tenant.
5. THE SYSTEM SHALL display source/evidence for every memory item in search results.
6. THE SYSTEM SHALL allow a user to flag a memory item for re-review, expiry, or deprecation per governance policy.
7. THE SYSTEM SHALL respect domain differentiation: memory is scoped to the active domain partition unless the user has cross-domain visibility.

### Requirement 10 — Continuity Closure: Memory Promotion from Outcomes

**User Story:** As the substrate, I want every successful outcome to promote a learning record into memory automatically, so that the next session starts with the latest evidence about what worked.

#### Acceptance Criteria
1. WHEN a Handoff Package transitions to COMPLETED, THE SYSTEM SHALL emit an execution_memory proposal record into the memory governance queue.
2. THE SYSTEM SHALL include in the proposal: handoff_id, proposal_id, outcome_status, evidence from the outcome event, governance_stamp, linked_entities, linked_goals.
3. THE SYSTEM SHALL route the proposal through standard memory governance — never write directly to org_memory.
4. WHEN the proposal is approved by governance, THE SYSTEM SHALL promote it to org_memory and SHALL update the L4 Memory Hub views.
5. THE SYSTEM SHALL emit an L2 signal so the next session sees the new learning.
6. THE SYSTEM SHALL guarantee that a FAILED or CANCELLED package also produces a memory record (for "what didn't work") at the appropriate governance state.

---

## References

- Sister spec continuity-bridge-foundation — substrate-level reference architecture
- AGENTS.md DECISION 22-24
- docs/CANONICAL_STATE.md section 3 — punch list source
- docs/tech/DESUPABASE_MIGRATION_PLAN.md — informs Requirement 3
- Verified codebase state 2026-06-19 — TenantBrainDO, intelligence/wrangler.toml, knowledge/wrangler.toml, doctrine-baseline.json
