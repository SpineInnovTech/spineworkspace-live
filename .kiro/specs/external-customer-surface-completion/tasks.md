# External Customer Surface Completion
## Implementation Plan

> Tasks are dependency-ordered. Each task references requirements from requirements.md.
> Phase 0 (P0 security) gates everything — no external customer access until these are resolved.
> Reconciled against verified codebase state 2026-06-19.

## Phase 0 — P0 Security Fixes (Go-Live Gate)

- [ ] 1. Remove hardcoded JWT private key from gateway
  - Read gateway/src/lib/jwt.ts and locate DEFAULT_PRIVATE_JWK constant.
  - Generate new RS256 keypair and store in Cloudflare Secrets Store.
  - Uncomment OAUTH_PRIVATE_KEY binding in gateway/wrangler.toml (dev, test, prod).
  - Remove DEFAULT_PRIVATE_JWK from source. Add fail-closed check: if secret missing, return 503.
  - Rotate/invalidate tokens signed with old key.
  - _Requirements: 0.1, 0.2, 0.5_

- [ ] 2. Audit and remediate remaining P0 security items
  - Cross-reference CANONICAL_STATE.md section 3.2 P0 list.
  - For each item: fix or document mitigation.
  - Verify no database credentials, WebUI passwords, or service keys in product-plane configs.
  - _Requirements: 0.3, 0.4_

## Phase 1 — Service Binding Hygiene

- [ ] 3. Remove or document GOVERN self-binding
  - In services/intelligence/wrangler.toml: remove the GOVERN -> intelligence self-binding (all 3 envs: dev, test, prod). Govern was merged into intelligence in v3.6; this binding is a misleading artifact.
  - If any code references env.GOVERN as a service binding, refactor to direct function import.
  - _Requirements: 2.2_

- [ ] 4. Remove dead MCP/MCP_CONNECTOR bindings
  - services/knowledge/wrangler.toml: remove MCP -> integratewise-mcp-connector binding (service was merged into connector).
  - services/continuity/wrangler.toml: remove MCP_CONNECTOR -> integratewise-mcp-connector binding.
  - If either service needs connector access, bind to integratewise-connector instead.
  - _Requirements: 2.3, 2.4_

- [ ] 5. Verify connector bindings (smoke test only)
  - Connector binding fix was deployed 2026-06-18. Verify (not redeploy):
  - curl GET /connectors/catalog -> expect 200 with active connector list.
  - curl POST /connector/nango/session with valid auth -> expect 200 with session token.
  - Run against dev, staging, prod.
  - _Requirements: 2.5, 2.6, 2.7_

## Phase 2 — De-Supabase Final Cleanup

- [ ] 6. Remove SUPABASE_* secret bindings from knowledge/wrangler.toml
  - Remove: SUPABASE_URL, SUPABASE_SERVICE_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_DATABASE_URL from all envs (dev, test, prod).
  - Source already uses env.DB exclusively (verified: zero supabase refs in services/**/*.ts).
  - _Requirements: 3.1_

- [ ] 7. Scan all product-plane wrangler configs for remaining SUPABASE_* vars
  - Grep services/*/wrangler.toml for SUPABASE. Remove any found.
  - _Requirements: 3.2_

- [ ] 8. Remove packages/supabase/ from monorepo
  - Delete packages/supabase/ directory.
  - Remove @integratewise/supabase from turbo.json, package.json, any workspace references.
  - _Requirements: 3.3_

- [ ] 9. Verify doctrine ratchet drops below 2990
  - Run node scripts/check-doctrine.mjs.
  - Confirm supabase count < 2990 (current baseline).
  - Update scripts/doctrine-baseline.json to new floor.
  - _Requirements: 3.4_

## Phase 3 — Tenant Class Plumbing & S11 Bypass

- [ ] 10. Add D1 migration for tenant_config table
  - Create table per design section 2 (tenant_id, tenant_class, awaiting_outcome_timeout_seconds, governance_policy_id, created_at, updated_at).
  - Seed Customer Zero row: tenant_class = 'customer_zero'.
  - _Requirements: 1.1_

- [ ] 11. Implement getTenantClass() helper with KV cache
  - KV key: tenant_class:{tenant_id}, TTL 60s.
  - On miss: query D1 tenant_config.
  - Default on failure: 'external' (fail-safe).
  - _Requirements: 1.6_

- [ ] 12. Insert S11 bypass guard at dispatch boundary
  - Add guard in services/intelligence/src/dispatch.ts per design section 3.
  - Structured log on every decision (tenant_id, package_id, decision).
  - _Requirements: 1.2, 1.3, 1.4, 1.5_

- [ ] 13. Add regression tests for S11 bypass
  - Test cases: tenant_class = external, null, undefined, malformed -> all route to handoff layer.
  - tenant_class = customer_zero -> enters S11.
  - _Requirements: 1.7_

- [ ] 14. Verify TenantBrainDO alarm behavior for non-CZ tenants
  - Write test asserting: when alarm fires and tenant is not customer_zero, approval is marked expired, no escalation token minted, routes to governance review.
  - Note: TenantBrainDO already does this correctly ("No execution bypass; follows HARD GATE") — this test codifies the behavior as a regression guard.
  - _Requirements: 1.8_

## Phase 4 — CZ Memory Writeback Hardening

- [ ] 15. Add structured logging to memory writeback
  - In /v1/execution-packages/:id/complete handler: wrap memory write with structured log (handoff_id, memory_id, success/failure, error).
  - _Requirements: 4.1_

- [ ] 16. Implement retry with exponential backoff for transient failures
  - Use existing retry helper from packages/lib.
  - Configurable max retries (default 3) and backoff base (default 200ms).
  - _Requirements: 4.2_

- [ ] 17. Wire DLQ for persistent memory writeback failures
  - Push failed records to Cloudflare Queue or DLQ table.
  - Emit alert via alerting hook.
  - Adjust complete endpoint to NOT return 200 if writeback failed without retry budget.
  - _Requirements: 4.3, 4.4_

## Phase 5 — Canonical Handoff Contract & State Machine

- [ ] 18. Define HandoffPackageSchema (Zod) in packages/types/src/handoff.ts
  - Implement schema per design section 4.
  - Export HandoffPackage type.
  - Add round-trip parse tests.
  - _Requirements: 5.1, 5.6_

- [ ] 19. Create packages/handoff-adapters/ with adapter interface and JSON adapter
  - Define HandoffAdapter interface (serialize, dispatch).
  - Implement JsonAdapter with download and endpoint modes.
  - Add idempotency key generation utility.
  - Unit tests.
  - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6_

- [ ] 20. Add D1 migration for handoff_packages and handoff_state_log tables
  - Per design section 5. Run on dev, staging, prod.
  - _Requirements: 6.3_

- [ ] 21. Implement transitionTo() helper
  - Validate against allowed transitions per Requirement 6.2.
  - Reject invalid with HTTP 409.
  - Persist to handoff_state_log.
  - Transition table unit tests.
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 22. Implement GET /api/v1/handoff/:id/state read API
  - Returns current state, history, timestamps.
  - Tenant-scoped; reject cross-tenant queries.
  - _Requirements: 6.5_

## Phase 6 — Outcome Ingestion API & Timeout Guard

- [ ] 23. Add D1 migration for outcome_events table
  - Per design "Data Models" section.
  - _Requirements: 7.5_

- [ ] 24. Implement POST /api/v1/handoff/outcome on gateway
  - Auth: tenant-scoped JWT verification.
  - Validate input against OutcomeEventSchema.
  - Idempotency key check (same key = no duplicate transition).
  - Verify evidence against success_criteria where verifiable.
  - Trigger state transition per Requirement 6.
  - Emit return-loop event.
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.8_

- [ ] 25. Implement HandoffTimeoutDO Durable Object
  - Separate from TenantBrainDO. Per-package instance.
  - Schedule alarm on EXECUTING -> AWAITING_OUTCOME (default 1h, tenant-policy overridable).
  - Cancel alarm on outcome arrival.
  - On alarm: branch on tenant_class; fail external with outcome_timeout; CZ per policy.
  - _Requirements: 7.5, 7.6, 7.7_

- [ ] 26. Wire outcome ingestion to memory promotion
  - On COMPLETED (or FAILED with evidence): emit execution_memory proposal via memory.propose.
  - Include all fields per Requirement 10.2.
  - _Requirements: 10.1, 10.2, 10.3_

## Phase 7 — Approval Center External UI (L7)

- [ ] 27. Scaffold ApprovalCenter.tsx
  - Tabs: Pending / Approved / Awaiting Outcome / Completed / Failed-Cancelled.
  - Wire to GET /api/v1/handoff/list?state=...&tenant_id=...
  - _Requirements: 8.1_

- [ ] 28. Build PendingQueue.tsx and ProposalDetail.tsx
  - Pending list with action title, target, confidence indicator.
  - Detail: evidence (Spine fact links), policy basis, HITL drawer.
  - _Requirements: 8.2_

- [ ] 29. Build ApproveDispatch.tsx
  - Approve button -> APPROVED transition.
  - Adapter selection (JSON enabled; others "coming soon").
  - Dispatch -> serialize -> download or POST.
  - _Requirements: 8.3, 8.4, 8.5_

- [ ] 30. Build AuditTrail.tsx and GovernanceStamp.tsx
  - Audit: every state transition with actor, timestamp, reason.
  - Stamp: decision_id, policy_id, approver, decided_at, audit_id. Reusable widget.
  - _Requirements: 8.6, 8.7_

- [ ] 31. Wire Reject path
  - Reject form with mandatory rejection_reason.
  - Transition to CANCELLED.
  - _Requirements: 8.8_

- [ ] 32. Verify tenant isolation in Approval Center
  - E2E test: user in tenant A cannot see packages from tenant B.
  - _Requirements: 8.9_

## Phase 8 — L4 Memory Hub Surface

- [ ] 33. Scaffold MemoryHub.tsx
  - Tabs: Search / Propose / Pending Review / Promoted / Visibility.
  - _Requirements: 9.1_

- [ ] 34. Build MemoryProposeForm.tsx
  - Form: title, body, type, evidence refs, domain.
  - Submit calls memory.propose via gateway -> MCP layer. Never direct write.
  - _Requirements: 9.2_

- [ ] 35. Build MemoryGovernanceStatus.tsx
  - Real-time state (staging / pending / approved / rejected) per item.
  - Poll or SSE from gateway.
  - _Requirements: 9.3_

- [ ] 36. Build MemorySearch.tsx
  - Hybrid search across org_memory, personal_memory, conversational_memory.
  - Scoped to tenant + active domain. Display source/evidence.
  - _Requirements: 9.4, 9.5_

- [ ] 37. Build MemoryVisibilityControls.tsx
  - Domain scoping, share/unshare, flag-for-re-review.
  - Respect cross-domain visibility rules.
  - _Requirements: 9.6, 9.7_

## Phase 9 — End-to-End Verification

- [ ] 38. E2E test: external customer happy path
  - Twin proposes -> user approves in Approval Center -> JSON adapter -> dispatched -> customer POSTs outcome -> COMPLETED -> memory proposal -> L4 shows promoted item -> next session warm-starts.
  - _Requirements: 5, 6, 7, 8, 9, 10_

- [ ] 39. E2E test: timeout path
  - Approve and dispatch, never POST outcome -> HandoffTimeoutDO alarm fires -> FAILED with outcome_timeout -> user notified -> no bypass (external tenant).
  - _Requirements: 7.5, 7.6_

- [ ] 40. E2E test: governance enforcement
  - Attempt direct write to org_memory from non-governed path -> blocked.
  - Attempt S11 entry with tenant_class != customer_zero -> routed to handoff.
  - Verify no hardcoded JWT key fallback active.
  - _Requirements: 0.5, 1.7, 9.2_

- [ ] 41. E2E test: continuity closure
  - Verify COMPLETED, FAILED, and CANCELLED packages all produce memory records at appropriate governance state.
  - _Requirements: 10.6_

- [ ] 42. Doctrine guard final pass
  - Run node scripts/check-doctrine.mjs — confirm ratchet at new floor, no regressions.
  - Update scripts/doctrine-baseline.json.
  - _Requirements: 3.4_

- [ ] 43. Update canonical state
  - Mark punch list items 1-11 as Done in docs/CANONICAL_STATE.md section 3.
  - Add DECISION block in AGENTS.md recording v3.7 external customer surface completion.
  - Move Customer Zero items 12-14 to active.
  - _Requirements: all (closure)_
