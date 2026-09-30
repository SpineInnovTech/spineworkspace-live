# Implementation Plan: SpineWorkspace End-to-End Runtime Verification & Certification

## Overview

This plan executes the verification spec (`verification.md`) against the implemented baseline.
It is a **verification run, not a build program**: every task INSPECTS, EXECUTES, or EVIDENCES
existing behavior — it never introduces a duplicate architectural layer to make a test pass.

**Hard precondition (Gate 1):** the implementation program
(`.kiro/specs/runtime-canon-conformance/tasks.md`) must be **implementation-complete** —
all implementation tasks green, runtime-verify tasks executed, and its Phase 10 certification
prerequisites satisfied — before any task below may start. Until then every task here stays
`BLOCKED` and every requirement state stays `UNVERIFIED`.

Verification state vocabulary and evidence classes (E1–E8) are defined in `verification.md`
§6–§7. Defect classification (P0–P4) is §40. The final decision is §42.

Evidence artifacts land under `.kiro/specs/runtime-verification-certification/evidence/`.

## Tasks

- [ ] 0. Gate 1 — Implementation baseline confirmed
  - [ ] 0.1 Confirm the implementation program is green (all implementation tasks complete; runtime-verify tasks executed with `CONFORMANCE_LIVE=1` evidence at the audited SHA)
    - IF not green, record `INCOMPLETE` and stop; do not begin verification against a partial baseline.
    - _Requirements: verification.md §45, Gate 1_

- [ ] 1. Phase A — Repository and architecture baseline (§9)
  - [ ] 1.1 Produce the Verification Baseline artifact (commit, environment, services, packages, contracts, deployments, tests, dependencies, known exceptions)
    - No verification result may rest on an obsolete branch or stale deployment.
    - _Requirements: §9_

- [ ] 2. Phase B — Identity and trust (§10)
  - [ ] 2.1 Live-trace identity → tenant → role → grants → scope resolution; negative: unauthorized scope rejected
    - _Requirements: §10, INV-13, INV-14; Gate 3_

- [ ] 3. Phase C — Host and capability discovery (§11)
  - [ ] 3.1 Execute DISCOVER → CLASSIFY → NORMALIZE → SUGGEST → CONSENT/AUTHORIZATION → BIND → USE; negative: discovery never auto-ingests or extracts credentials
    - _Requirements: §11, INV-06; Gate 7_

- [ ] 4. Phase D — Loader and Normalizer (§12)
  - [ ] 4.1 Live-trace `External Source → Loader → Normalized Payload → Validation → Promotion → Spine` with provenance; negatives: loader bypass, invented meaning
    - _Requirements: §12, INV-04; Gate 4_

- [ ] 5. Phase E — Spine (§13)
  - [ ] 5.1 Prove governed representations of all ten Spine scope classes; prove `Stored ≠ Canonical` and `AI inferred ≠ Canonical` absent promotion
    - _Requirements: §13, INV-01; Gate 5_

- [ ] 6. Phase F — Business Context Spine Tools (§14)
  - [ ] 6.1 Retrieve real business meaning (entities, fields, KPIs, decisions, evidence, timelines, commitments, memory, work state) through Spine tools; negative: metadata-only degeneration, storage-shaped tools
    - _Requirements: §14, INV-02; Gate 6_

- [ ] 7. Phase G — Continuity Bridge (§15)
  - [ ] 7.1 Live-trace `External AI → Bridge → Identity/Scope → Spine Context → Continuity Bundle → AI Runtime`; negatives: raw credentials, second DB, second memory, direct authorization
    - _Requirements: §15, INV-03, INV-06; Gate 7_

- [ ] 8. Phase H — OmniRoute (§16)
  - [ ] 8.1 Verify reuse of models/providers/agents/MCP/routing through OmniRoute; graceful handling where a host cannot expose a capability; negative: second router
    - _Requirements: §16, INV-15; Gate 7_

- [ ] 9. Phase I — MCP federation (§17)
  - [ ] 9.1 Prove multi-host MCP federation reduces duplicate connections; negative: discovery → automatic authorization
    - _Requirements: §17, INV-15; Gate 7_

- [ ] 10. Phase J — Capability Framework (§18)
  - [ ] 10.1 Resolve a representative business intent → capability → eligible source; negatives: provider-identity-as-capability, unauthorized capability
    - _Requirements: §18, INV-07; Gate 7_

- [ ] 11. Phase K — Twin (§19)
  - [ ] 11.1 Exercise THINK / ACT / PRESERVE grammar (Ask, Assign, Prepared Work, Available Actions, Prepare, Plan, Approve, Store in Spine); negative: execution from generated text alone
    - _Requirements: §19, INV-09; Gate 8_

- [ ] 12. Phase L — Governance (§20)
  - [ ] 12.1 Verify the full decision chain; exercise all eight rejection classes; prove fail-closed
    - _Requirements: §20, INV-08, INV-14; Gate 9_

- [ ] 13. Phase M — Hermes (§21)
  - [ ] 13.1 Live-trace `Approved ExecutionPlan → Hermes → Execution → External System`; negatives: independent discovery, governance bypass, direct Spine write
    - _Requirements: §21, INV-10; Gate 10_

- [ ] 14. Phase N — External execution (§22)
  - [ ] 14.1 Execute one real authorized consequence (Customer Zero / controlled env) capturing all ten required evidence fields
    - _Requirements: §22; Gate 10_

- [ ] 15. Phase O — Outcome, sync, promotion (§23)
  - [ ] 15.1 Mandatory full-loop trace; prove provider success ≠ canonical truth
    - _Requirements: §23, INV-11; Gate 11_

- [ ] 16. Phase P — Workbench rehydration (§24)
  - [ ] 16.1 After promotion: retrieve Spine state → resolve projection → load Workbench → verify updated reality visible and stale state not presented as current
    - _Requirements: §24, INV-01; Gate 12_

- [ ] 17. Phase Q — Memory and continuity (§25)
  - [ ] 17.1 Verify Organization / Human / AI scopes plus all four isolation negatives
    - _Requirements: §25, INV-03; Gate 5_

- [ ] 18. Phase R — Deduplication and idempotency (§26)
  - [ ] 18.1 Replay each of the seven duplicate classes; prove one canonical effect
    - _Requirements: §26, INV-12; Gate 14_

- [ ] 19. Phase S — Failure and recovery (§27)
  - [ ] 19.1 Inject the seventeen controlled failure classes; prove the five acceptable responses and no contradictory canonical state
    - _Requirements: §27, INV-14; Gate 14_

- [ ] 20. Phase T — Tenant and security isolation (§28)
  - [ ] 20.1 Deliberate cross-tenant attempts across all seven resource classes; verify rejection
    - _Requirements: §28, INV-13; Gate 13_

- [ ] 21. Phase U — Observability (§29)
  - [ ] 21.1 Reconstruct at least one complete cross-component trace with all ten evidence fields
    - _Requirements: §29; Gate 15_

- [ ] 22. Phase V — Customer Zero (§30)
  - [ ] 22.1 Exercise Customer Zero as reference/controlled/certification environment; prove no separate architectural path
    - _Requirements: §30; Gate 15_

- [ ] 23. Certification scenarios (§31–§32)
  - [ ] 23.1 CS-001 Context retrieval — AI receives governed business context
  - [ ] 23.2 CS-002 Operational ingestion — canonical state correctly created/updated
  - [ ] 23.3 CS-003 AI preparation — grounded preparation, no unauthorized execution
  - [ ] 23.4 CS-004 Governed action — exactly one authorized consequence
  - [ ] 23.5 CS-005 Closed loop — completed work reflected in canonical context
  - [ ] 23.6 CS-006 Host/MCP federation — authorized use without duplicate connections
  - [ ] 23.7 CS-007 Multi-AI continuity — one Spine context, no competing canonical states
  - [ ] 23.8 CS-008 Failure — safe handling of injected failure
  - [ ] 23.9 CS-009 Isolation — unauthorized access rejected
  - [ ] 23.10 CS-010 Idempotency — replay produces no duplicate canonical effect
  - [ ] 23.11 Account Follow-Up Loop executed as one certification scenario, not the architecture
    - _Requirements: §31, §32_

- [ ] 24. Multi-domain verification (§33)
  - [ ] 24.1 Prove the platform primitives across ≥3 materially different business domains
    - _Requirements: §33_

- [ ] 25. Model and agent substitution (§34)
  - [ ] 25.1 Same logical task via different authorized model/agent runtimes; prove the six invariants unchanged
    - _Requirements: §34, INV-15_

- [ ] 26. Reuse verification (§35)
  - [ ] 26.1 Search for the seven duplicate classes; classify each as Required / Compatible / Legacy / Dead / Architectural Violation
    - _Requirements: §35, INV-15_

- [ ] 27. Static forbidden-pattern verification (§36)
  - [ ] 27.1 Run the canon-derived pattern scans (extend `services/conformance` static-canon suite where a pattern is missing); zero unresolved violations
    - _Requirements: §36_

- [ ] 28. Contract verification (§37)
  - [ ] 28.1 Identify and test the eleven-contract minimum chain; reuse existing contracts packages
    - _Requirements: §37_

- [ ] 29. Evidence bundle and final matrix (§38–§39)
  - [ ] 29.1 Assemble the evidence bundle (all sixteen directories) under `evidence/`
  - [ ] 29.2 Produce the Final Conformance Matrix — every requirement present, every PASS evidence-backed
    - _Requirements: §38, §39; Gate 15_

- [ ] 30. Certification decision (§41–§43)
  - [ ] 30.1 Evaluate Gates 2–15; classify every failure P0–P4
  - [ ] 30.2 Record the final decision: CERTIFIED | CERTIFIED WITH EXCEPTIONS | NOT CERTIFIED | INCOMPLETE
  - [ ] 30.3 Confirm Definition of Done (§43) — all twenty-three conditions checked
    - _Requirements: §41, §42, §43_

## Notes

- Tasks are ordered by dependency: Phase A gates everything; phases B–V map to the canonical runtime boundary order; scenarios (23) depend on phases B–V; the decision (30) depends on everything.
- No task may create a new architectural component. A "fix" discovered during verification is a conformance finding repaired through the implementation program's Repair Discipline, not new verification-side architecture.
- The six live-gated skips in `services/conformance` (`live.test.ts`) are folded into phases B–U as their environments become reachable.
