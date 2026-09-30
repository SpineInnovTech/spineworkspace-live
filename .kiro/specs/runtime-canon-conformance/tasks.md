# Implementation Plan: Runtime Canon Conformance

## Overview

This plan is a **runtime conformance + verification** program against a **locked canon**, not a greenfield build. Nearly every canonical component already exists in `spineworkspace-live`. Each boundary is worked through the **Repair Discipline**: **INSPECT** the owning service/package → **CLASSIFY** its conformance status (`CONFORMANT | PARTIAL | NON-CONFORMANT | MISSING | STALE | DUPLICATE | UNVERIFIED`) → **REPAIR ONLY THE GAPS** (minimum repair, conditional on the classification) → **TEST** → **RUNTIME VERIFY** → **UPDATE EVIDENCE** (fill the Verification Matrix row + emit the per-phase output template).

The only substantial **net-new build** is the *missing half of the conformance framework* — the 12 gates (`GATE-01…GATE-12`) and the 12 static search checks added to `services/conformance` (Phase 0) — plus the evidence/manifest artifacts. Everything else inspects existing code and repairs findings without re-opening the design, introducing new architecture, or rebuilding conformant components.

Implementation language is **TypeScript** with **vitest** (existing) and **fast-check** for property-based tests, matching the design. All conformance/gate code extends `services/conformance` (`@spineworkspace/conformance`); boundary services keep their own unit/contract tests. Test commands: `pnpm --filter @spineworkspace/conformance test` (static) and `pnpm --filter @spineworkspace/conformance test:live` (`CONFORMANCE_LIVE=1`).

Every boundary phase (1–8) builds only on completed prior phases; the closed-loop and CS-001 certification (Phase 10) depends on all boundary phases.

## Tasks

- [x] 1. Phase 0 — Baseline and conformance framework (net-new gate framework + evidence)
  - [x] 1.1 Produce the exact Git-to-runtime baseline / release evidence manifest
    - INSPECT the audited Git SHA, source-tree hash, and deployed artifact; CLASSIFY every mocked/simulated/demo/fallback/local-only/disabled path in the certification scope.
    - Author a sanitized release evidence manifest (git SHA, source-tree hash, build/artifact identity + digest, env name/region, deploy timestamp + operator, deployed service versions, routes/domains + internal binding inventory, applied migration versions, binding names — never secret values, feature flags, policy/capability-catalog/connector/provider-config versions) as a markdown/JSON evidence artifact under the spec's evidence area.
    - Demonstrate the deployed artifact maps to the audited Git SHA; if it cannot, record the boundary `BLOCKED` and cap dependent requirements at `UNVERIFIED`.
    - Reject any evidence sourced from a different repo/commit/deployment/environment.
    - _Requirements: RCC-BASE-01_

  - [x] 1.2 Verify the ownership matrix against real repo paths and resolve UNVERIFIED mappings
    - INSPECT each canonical owner path in the design's component ownership matrix at the audited SHA; extend `services/conformance/src/authority.test.ts` assertions so every concrete cited path exists.
    - CLASSIFY each matrix entry; confirm the `Code present: UNVERIFIED` rows (Entity Resolution module in `services/pipeline`; Spine Tools surface in `services/context`/`services/context-fetch`; Continuity Bridge vs. durable writer split `services/continuity` + `packages/hermes-spine-memory`; IQ Hub assembly module in `services/context*`).
    - IF a responsibility is split/duplicated/reassigned to a non-canonical owner, record a conformance finding; do NOT merge or reassign the canonical boundary. Record `packages/continuity` absence as a naming clarification (owner is `services/continuity` + `packages/hermes-spine-memory`).
    - _Requirements: RCC-REPO-01_

  - [x] 1.3 Extend `services/conformance/src/invariants.ts` with GATE-01…GATE-12
    - Append `GATE-01…GATE-12` to the `INVARIANTS` record, reusing the existing `Invariant` type, `Severity`, `AuthorityStatus`, `describeFailure`, and precedence discipline; retain existing `INV-01…08`.
    - Wire the explicit reuses instead of duplicating enforcement: **GATE-04 → INV-08** (`SINGLE_ROUTER`), **GATE-09 → INV-02/INV-03** (`FAIL_CLOSED`), **GATE-07 credential scan → INV-07** (`CREDENTIAL_REDACTION`).
    - Set each new gate `authority` per `authority.test.ts` discipline (a `stop-ship` gate with an unconfirmed citation is `authority: "unverified"` and blocking).
    - _Requirements: RCC-GATE-01_

  - [x] 1.4 Add the 12 static conformance search checks alongside `static.test.ts`
    - Create additive `static-canon.test.ts` in `services/conformance/src/` implementing the 12 `describeFailure`-style source scans, each mapped to its gate: (1) direct Spine writes outside `services/spine/canonical-store.ts` (GATE-01); (2) UI→provider execution (GATE-09); (3) Twin→provider execution (GATE-09); (4) Hermes→Spine mutation (GATE-09/01); (5) raw SQL from AI runtime (GATE-06); (6) exposed provider credentials — reuse INV-07 (GATE-07); (7) duplicate MCP/OAuth registration (GATE-05); (8) provider-specific business-context APIs (GATE-08); (9) hardcoded model/connector routing (GATE-04/12); (10) mock adapter fallbacks (GATE-11); (11) placeholder hooks / `not implemented` on the loop critical path (GATE-11/12); (12) static demo entities (GATE-02).
    - _Requirements: RCC-GATE-01_

  - [x]* 1.5 Write unit tests for the extended gate framework and authority discipline
    - Assert `GATE-01…12` present with reuses wired; assert an unverified-authority stop-ship gate is blocking; extend `authority.test.ts` so no archived source backs a stop-ship gate.
    - _Requirements: RCC-GATE-01, RCC-REPO-01_

  - [x] 1.6 Run the existing + extended conformance suite to capture the static baseline
    - Run `pnpm --filter @spineworkspace/conformance test` and repo `typecheck`; capture static evidence (pass/fail per scan) as the Phase 0 baseline; classify any skipped checks.
    - _Requirements: RCC-BASE-01, RCC-GATE-01_

- [x] 2. Checkpoint — framework ready
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Phase 1 — Auth, ConnectionBinding, Discovery, connection paths, onboarding/activation, principal separation
  - [x] 3.1 INSPECT + CLASSIFY IW-One-Auth / Gateway identity scope
    - Read `services/gateway`, `packages/auth`, `packages/rbac`, and `services/govern/src/index.ts` (`resolveActor` reading `x-tenant-id`/`x-workspace-id`/`x-actor-id`); classify header-override / scope-derivation conformance.
    - _Requirements: RCC-AUTH-01_
  - [x] 3.2 IF NON-CONFORMANT/PARTIAL, minimum-repair Gateway scope derivation (fail-closed on header override)
    - Enforce `{tenant, workspace, principal, roles, grants}` derived from validated identity only; ignore inbound scope headers unless Gateway-signed/forwarded; deny unvalidated identity with a traceable audit event and no state change.
    - _Requirements: RCC-AUTH-01_
  - [x]* 3.3 Write tenant-isolation unit + header-override negative tests for Auth
    - Positive: signed Gateway scope honored. Negative: spoofed `x-tenant-id` cannot override JWT-derived scope (fail-closed).
    - _Requirements: RCC-AUTH-01, RCC-SEC-01_
  - [x] 3.4 INSPECT + CLASSIFY principal vs. execution-identity separation
    - Read `services/gateway` and `services/hermes` for how the human principal and the Hermes execution identity are represented in authorization, approval, audit, provenance, telemetry; classify substitution risk.
    - IF the execution identity is substituted for / recorded as the human principal, minimum-repair to keep both independently attributable; fail closed when a required human principal cannot be established.
    - _Requirements: RCC-PRIN-01_
  - [x] 3.5 INSPECT + CLASSIFY ConnectionBinding (federated, tenant-scoped, revocable)
    - Read `packages/connector-contracts`, `Connection` in `packages/capability/src/contracts.ts`, and `D1ConnectionLookup` used by `services/govern`; classify federation vs. credential-copy and revocation behavior.
    - IF PARTIAL/NON-CONFORMANT, minimum-repair so bindings are tenant/workspace-scoped + revocable, expired/revoked bindings fail closed before execution with an audit event, and reuse is preferred over per-consumer OAuth.
    - _Requirements: RCC-BIND-01_
  - [x]* 3.6 Write binding-revocation + credential-copy negative tests
    - Negative: revoked/expired binding fails closed pre-execution; credential/session copy across consumers is a finding.
    - _Requirements: RCC-BIND-01, RCC-SEC-01_
  - [x] 3.7 INSPECT + CLASSIFY Discovery (availability metadata only)
    - Read `services/mcp-pool`, `services/connector` discovery paths, and `packages/host-platform-connector`; verify `DISCOVER → CLASSIFY → NORMALIZE → SUGGEST → CONSENT/AUTHORIZATION → BIND → USE`.
    - IF discovery is a timer/animation/hard-coded count/fixture/mock on a certification path, or persists via a direct Spine write, record a finding and minimum-repair to emit availability metadata only through a governed writer with provenance; never copy credentials/sessions.
    - _Requirements: RCC-DISC-01_
  - [x] 3.8 INSPECT + CLASSIFY the four canonical connection paths remain distinguishable
    - Read `services/connector`, `packages/connector-contracts`, `services/mcp-connector`, `services/ai-provider-mcp`; verify each connection classifies as exactly one of `API Connector | MCP | AI Connector | API Wrapper` and retains that path on the binding across shared transport.
    - IF the paths are collapsed or a connection cannot be attributed to one path, record a finding and minimum-repair the classification/metadata/audit.
    - _Requirements: RCC-CONNPATH-01_
  - [x] 3.9 INSPECT + CLASSIFY onboarding, configuration compilation, and activation
    - Read `services/tenants` (`CompiledTenantConfig`/`PolicySnapshot`), `services/connector` + `packages/connector-contracts` (`ActivationManifest`), `packages/bootstrap`; verify `Identity → Organization → Tenant → Workspace → Initial Configuration`, compile-before-activate, and configured→operational only via activation.
    - IF a connection is exercised before a `CompiledTenantConfig` + materialized activation manifest exist, or activation runs with a missing/stale/hash-mismatched config, fail closed and minimum-repair with an audit event.
    - _Requirements: RCC-ONBOARD-01_
  - [x]* 3.10 Write connection-path classification + pre-activation fail-closed contract tests
    - Contract: path classification retained across shared infra; negative: pre-activation operational use / stale-config activation rejected.
    - _Requirements: RCC-CONNPATH-01, RCC-ONBOARD-01_
  - [x] 3.11 RUNTIME VERIFY Phase 1 boundaries and update evidence
    - Run `CONFORMANCE_LIVE=1` gateway/binding probes: cross-tenant denial trace, revoked-binding fail-closed, real (non-fixture) discovery, connection-path retained across transport, connection non-operational until activation, audit records both human principal and execution identity. Update the Auth/Gateway and ConnectionBinding Verification Matrix rows and emit the per-phase output template.
    - _Requirements: RCC-AUTH-01, RCC-PRIN-01, RCC-BIND-01, RCC-DISC-01, RCC-CONNPATH-01, RCC-ONBOARD-01_

- [ ] 4. Phase 2 — Operational ingestion path and operational/cognitive intake separation
  - [x] 4.1 INSPECT + CLASSIFY Loader (acquisition only, never canonical store)
    - Read `services/loader`, `packages/loader`; verify acquisition/ingestion/batching/incremental/streaming/retry/idempotency/source-metadata/provenance and that it emits raw records + provenance for `Source → Loader → Normalizer → Governed Promotion → Spine`.
    - IF the Loader writes canonical entities directly (bypassing Normalizer/ER/promotion), record a `NON-CONFORMANT` finding and minimum-repair.
    - _Requirements: RCC-LOAD-01_
  - [x] 4.2 INSPECT + CLASSIFY Normalizer (provider-independent canonical meaning)
    - Read `services/normalizer`, `packages/normalizer`; scan for provider-specific fields (`sfdc_*`, `hubspot_*`) leaking into canonical entities.
    - IF provider schemas determine the internal business model post-normalization, record a finding and minimum-repair; keep the Normalizer a deterministic transformation (never a reasoning engine).
    - _Requirements: RCC-NORM-01_
  - [x] 4.3 INSPECT + CLASSIFY Pipeline (Entity Resolution + Mapping Plane + canonical validation)
    - Read `services/pipeline`; verify ER resolves a source record to exactly one canonical entity OR records explainable confidence/ambiguity, and that Mapping Plane + validation is a substage that never replaces Normalizer/ER/Promotion/Spine-writer boundaries.
    - IF a promotion evaluation has not occurred, ensure no Spine write; IF a source external id resolves to more than one canonical Account, fail safely and record the ambiguity.
    - _Requirements: RCC-PIPE-01_
  - [x] 4.4 INSPECT + CLASSIFY operational vs. cognitive intake separation
    - Read operational owners (`services/loader`, `services/normalizer`, `services/pipeline`) and cognitive owners (`services/twin-orchestrator`, `services/continuity`, `packages/memory`, `packages/hermes-spine-memory`); confirm operational truth enters only via the governed operational path and cognitive artifacts enter via their designated cognitive intake path.
    - IF a cognitive artifact is forced through operational ingestion for symmetry, or operational reality is admitted without governed promotion, or the Normalizer reasons, record the finding (stop-ship where noted) and minimum-repair.
    - _Requirements: RCC-INTAKE-01_
  - [x]* 4.5 Write normalize contract + ER-determinism unit tests (and negatives)
    - Contract: canonical output is provider-independent. Unit: one source id → one Account, or recorded confidence; ambiguous external id fails safely. Negative: cognitive-through-operational-ingestion and Normalizer-as-reasoner detected.
    - _Requirements: RCC-NORM-01, RCC-PIPE-01, RCC-INTAKE-01_
  - [~] 4.6 RUNTIME VERIFY Path A ingestion and update evidence
    - Integration/live probe: real (non-fixture) source → Loader → Normalizer → Pipeline → (promotion) with provenance; reconnect/duplicate-webhook/stale-source/partial-failure/replay show observable retry/idempotency/provenance. Update the Loader/Normalizer and Pipeline/ER Verification Matrix rows and emit the per-phase template.
    - _Requirements: RCC-LOAD-01, RCC-NORM-01, RCC-PIPE-01, RCC-INTAKE-01_

- [ ] 5. Phase 3 — Spine authorship, unified continuity, four-way memory distinction, entity-neutrality
  - [x] 5.1 INSPECT + CLASSIFY Spine as sole authority for canonical truth
    - Read `services/spine/src/canonical-store.ts` (single authorized writer), `entity-store.ts`, `neon-workbench.ts`, `packages/spine-entities`, `packages/spine-schema`, `packages/spine-network`; run the GATE-01 direct-write / Hermes→Spine / raw-SQL scans.
    - IF a canonical write is issued by Hermes/Twin/UI/capability impl/raw SQL, record a `stop-ship` finding and minimum-repair so canonical mutation is reachable only through the promotion path into `canonical-store.ts`.
    - _Requirements: RCC-SPINE-01_
  - [x] 5.2 INSPECT + CLASSIFY unified continuity (Human/Org/AI as governed scopes of one Spine)
    - Read `services/continuity`, `packages/hermes-spine-memory`, `packages/context-contracts`, `packages/memory`; scan for a separate memory DB / parallel continuity store with independent authority.
    - IF such a store exists on a certification path, record a finding; ensure continuity resolves from Spine scope and unapproved/rejected cognition is preserved in the cognitive region.
    - _Requirements: RCC-CONT-01_
  - [x] 5.3 INSPECT + CLASSIFY four-way Memory / Truth / Knowledge / Twin-Memory distinction
    - Read `services/spine`, `packages/memory`, `services/knowledge`, `services/twin-local`/`services/twin-orchestrator`; verify `Spine` (canonical truth), `Promoted Memory`, `Knowledge`, `Twin Memory` remain distinguishable governed scopes.
    - IF promoted memory/knowledge/Twin memory is presented/queried/persisted as canonical operational truth, record a finding and minimum-repair.
    - _Requirements: RCC-MEM-01_
  - [x] 5.4 INSPECT + CLASSIFY domain-agnostic (entity-type-neutral) platform invariants
    - Read `packages/spine-entities`, `packages/spine-schema`, `packages/context-contracts`, `packages/capability`; scan for schema/context/capability/governance/loop-stage specialization to a single business domain that prevents reuse for another entity type.
    - IF specialization prevents reuse, record a finding and minimum-repair toward entity-neutral contracts.
    - _Requirements: RCC-PLAT-01_
  - [x]* 5.5 Write writer-boundary + region/scope-distinction contract tests (and negatives)
    - Unit: canonical write only via promotion path. Contract: four-way distinction and entity-type neutrality hold. Negative: memory-as-truth conflation and domain-specialization detected.
    - _Requirements: RCC-SPINE-01, RCC-MEM-01, RCC-PLAT-01_
  - [~] 5.6 RUNTIME VERIFY Spine + continuity and update evidence
    - Live probe: projection maps to Spine records; continuity resolves from Spine scope; promoted memory not readable as canonical truth. Update the Spine and Context/ContinuityBundle Verification Matrix rows.
    - _Requirements: RCC-SPINE-01, RCC-CONT-01, RCC-MEM-01, RCC-PLAT-01_

- [~] 6. Checkpoint — ingestion + Spine authority proven
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Phase 4 — Business context, Spine Tools, context assembly / Membrane A, Continuity Bridge
  - [x] 7.1 INSPECT + CLASSIFY IW Business Context Spine Tools (semantic interface only)
    - Read `services/context`, `services/context-fetch`, `packages/context`, `packages/context-contracts`; run the storage-shaped tool-name scan and raw-SQL scan.
    - IF a storage-shaped contract (`get_d1_row`, `read_kv`, `query_vector`, `get_embedding`, `read_internal_pipeline_table`) or raw D1/KV/vector/provider-schema tool is reachable from runtime/model/agent code, record a `stop-ship` finding and minimum-repair to expose business-semantic ops with evidence/provenance only.
    - _Requirements: RCC-TOOLS-01_
  - [x] 7.2 INSPECT + CLASSIFY context assembly and truth egress (Membrane A)
    - Read `services/context*`, `packages/context`, `packages/context-contracts` (`assembleEntity360`, `ActiveContextBundle`, `PrincipalContext`, `ContextScope`); confirm a single `ActiveContextBundle` (the `ContinuityBundle` realization) assembled from `Entity360Projection`, with no parallel context object outside `@spineworkspace/context-contracts`.
    - IF egress lacks Membrane A policy (tenant/identity/role/purpose/sensitivity/provider/scope/minimization), deny egress with an audit event and minimum-repair; ensure the Workbench stays useful from Spine state when routing is unavailable.
    - _Requirements: RCC-CTX-01_
  - [x] 7.3 INSPECT + CLASSIFY Continuity Bridge reachable from onboarding and marketplace
    - Read `services/continuity`, `packages/hermes-spine-memory`, `services/marketplace-installation`, `packages/handoff-adapters`; verify Bridge federates capabilities/context/continuity (ConnectionBinding-based) and delivers a governed `ContinuityBundle` to Workbench/Twin/agents/capabilities/AI runtimes (not one destination).
    - IF the Bridge federates raw credentials/sessions or durably persists canonical continuity itself, record a finding and minimum-repair; ensure attributable audit/continuity events per destination.
    - _Requirements: RCC-BRIDGE-01_
  - [x]* 7.4 Write active-context compat + egress-policy tests (and negatives)
    - Contract: `ActiveContextBundle` shape stable; no parallel context object. Security negative: egress without policy denied; Bridge credential-federation / durable-write detected.
    - _Requirements: RCC-CTX-01, RCC-TOOLS-01, RCC-BRIDGE-01_
  - [~] 7.5 RUNTIME VERIFY context/tools/bridge and update evidence
    - Live probe: Spine Tool responses carry evidence/provenance; governed bundle carries scope; multi-destination `ContinuityBundle` delivery. Update the Context/ContinuityBundle Verification Matrix row.
    - _Requirements: RCC-TOOLS-01, RCC-CTX-01, RCC-BRIDGE-01_

- [ ] 8. Phase 5 — Capability Framework, OmniRoute reuse, routing policy, ecosystem-reuse law
  - [x] 8.1 INSPECT + CLASSIFY Capability Framework (provider-independent resolution)
    - Read `packages/capability/src/registry.ts`, `fabric.ts`, `catalog.ts`, `resolution.test.ts`, `semantic-capability.test.ts`, `CapabilityContract` in `packages/contracts/src/capabilities/index.ts`; run the vendor-id scan.
    - IF provider identity leaks as capability identity, or a provider is classified in place of a capability, or a process-local/duplicate catalog claims certification authority, record a finding; ensure a required capability/plane that cannot be resolved fails closed before plan construction (no vendor-specific fallback).
    - _Requirements: RCC-CAP-01_
  - [x] 8.2 INSPECT + CLASSIFY OmniRoute reuse (no second router — reuse INV-08)
    - Read `packages/omni-router`, `packages/model-gateway`; confirm the Capability Fabric emits a route profile + required capabilities and does NOT select a concrete model/provider (reuse existing `INV-08 SINGLE_ROUTER` + `static.test.ts` "one router").
    - IF the Fabric selects a concrete provider/model (stacking a second router), fail `INV-08` and minimum-repair to route-profile emission.
    - _Requirements: RCC-OMNI-01_
  - [x] 8.3 INSPECT + CLASSIFY model/agent/tool routing policy
    - Read `packages/omni-router`, `packages/model-gateway`, `services/ai-provider-mcp`; verify routing evaluates task/capability/context-length/quality/latency/privacy/availability/cost/subscription/tenant-policy and keeps governed context portable across authorized models.
    - IF one model is hardcoded as business-context owner, or fallback/denial fails silently on outage/policy/cost/latency limits, record a finding and minimum-repair.
    - _Requirements: RCC-ROUTE-01_
  - [x] 8.4 INSPECT + CLASSIFY ecosystem-reuse-before-build immutable law
    - Read `packages/omni-router`, `packages/model-gateway`, `services/mcp-pool`, `packages/skills`, `marketplace/`, and reuse assertions in `services/conformance`; verify build-vs-reuse evaluations are traceable.
    - IF a second generic router/agent platform/MCP product/connector product/memory product/marketplace duplicates an existing ecosystem capability, record a `stop-ship` finding (GATE-12 material→stop-ship on the certification branch).
    - _Requirements: RCC-REUSE-01_
  - [x]* 8.5 Write capability-resolution + single-router + reuse tests (and negatives)
    - Unit/contract: capability identity + plane provider-independent; Fabric emits route profile only. Negative: vendor-keyed id, concrete-model selection (INV-08), duplicate infrastructure detected.
    - _Requirements: RCC-CAP-01, RCC-OMNI-01, RCC-REUSE-01_
  - [~] 8.6 RUNTIME VERIFY capability/routing and update evidence  # OmniRoute live probes PASS (6/6) — evidence/live-omniroute-probes.md; routing fallback/outage/cost-latency still open
    - Live probe: same capability resolves across sources; reuse INV-01/INV-04 family-contract + disclosure live checks; routing fallback/outage/policy-denial/cost-latency behavior. Update the Capability Fabric and OmniRoute Verification Matrix rows.
    - _Requirements: RCC-CAP-01, RCC-OMNI-01, RCC-ROUTE-01, RCC-REUSE-01_

- [ ] 9. Phase 6 — Cognition and governed execution
  - [x] 9.1 INSPECT + CLASSIFY Twin (proposes, never executes)
    - Read `services/twin-local`, `services/twin-orchestrator`; run the Twin→provider execution scan; confirm Twin output is a `TwinProposal` bound to evidence refs and consequential intent routes through `TwinProposal → Capability Fabric → Plan Builder → Governance → ExecutionPlan → Hermes → Adapter`.
    - IF the Twin executes, writes Spine, or resolves/dispatches a capability directly, record a `stop-ship` finding; ensure it surfaces evidence gaps rather than fabricating truth.
    - _Requirements: RCC-TWIN-01_
  - [x] 9.2 INSPECT + CLASSIFY event-driven Twin trigger policy (no continuous inference)
    - Read `services/twin-orchestrator`, `services/twin-local`, `services/signals`; verify each context event (`entity.focused`, `view.changed`, `field.changed`, `work.started`, `capability.considered`, `decision.recorded`, `evidence.attached`) resolves to exactly one of `NO_INFERENCE | PREFETCH_CONTEXT | RETRIEVE_MEMORY | RUN_LIGHT_ANALYSIS | INVOKE_TWIN`, defaulting to `NO_INFERENCE`.
    - IF indiscriminate/always-on/busy-loop inference exists, or an event cannot resolve to exactly one outcome (must fail closed to `NO_INFERENCE`), record a finding and minimum-repair.
    - _Requirements: RCC-TWINTRIG-01_
  - [x] 9.3 INSPECT + CLASSIFY Governance two gates (confidence never grants authority, fail-closed)
    - Read `services/govern/src/index.ts` → `packages/capability/src/governance.ts` (`GovernanceDecisionOutcome`, `PolicySnapshot.approvalRiskThreshold`) and reuse `INV-02`; confirm Gate 1 (`Authority+Scope+Policy`) and Gate 2 (`Risk+Evidence+Confidence+Approval`) are present, un-collapsed, and bind approval to the exact `ExecutionPlan.planHash`.
    - IF authority/scope/policy is unresolved it must resolve to `denied`/`approval_required`/`blocked` (never `allowed`/`bounded_delegation`); IF a gate is collapsed or approval binds to an AI response instead of a plan hash, record a `stop-ship` finding.
    - _Requirements: RCC-GOV-01_
  - [x] 9.4 INSPECT + CLASSIFY ExecutionPlan (immutable and hash-bound)
    - Read `packages/capability/src/execution-plan.ts`; run the plan-mutation scan; confirm the plan is deep-frozen/versioned, `planHash` binds target/action/owner/route/policy/idempotency/verification-criteria, and Hermes requires `GovernanceDecision.planHash === ExecutionPlan.planHash`.
    - IF a plan can be mutated after approval without invalidating the hash, or a mismatched hash is not rejected, record a finding and minimum-repair.
    - _Requirements: RCC-PLAN-01_
  - [x] 9.5 INSPECT + CLASSIFY Hermes (coordinates only)
    - Read `services/hermes/src/orchestrator.ts`, `execution-engine.ts`, `authority.ts`, `connector-adapter.ts`, `mcp-pool-adapter.ts`; run the Hermes→Spine mutation scan; confirm the frozen scope `RECEIVE → RESOLVE RUNTIME → VALIDATE → ROUTE → DISPATCH → TRACK → REPORT` and that it emits a promotion envelope, never a canonical write.
    - IF Hermes resolves capabilities, decides authority, selects models, reconciles state, or mutates Spine, record a `stop-ship` finding; ensure unapproved/modified/stale/expired/cross-tenant/policy-denied plans refuse dispatch with an audit event.
    - _Requirements: RCC-HERMES-01_
  - [x] 9.6 INSPECT + CLASSIFY Runtime Adapter / Tool (executes; ACK ≠ completion)
    - Read `services/hermes/src/connector-adapter.ts`, `mcp-pool-adapter.ts`, `services/connector`, `packages/connectors`, `packages/adapters`; run the mock-adapter-fallback scan.
    - IF an adapter reports completion on provider ACK/2xx without independent observation, or a mock/simulated adapter is reachable on a certification path, record a finding; ensure adapters report dispatch evidence (provider object id, correlation id) only and set state to `submitted`/`verification_pending`.
    - _Requirements: RCC-ADPT-01_
  - [x]* 9.7 Write proposal-only + trigger-resolution + governance fail-closed + plan-immutability + orchestrator unit tests
    - Twin proposal-only + single-trigger resolution; governance indeterminate→fail-closed; plan mutation changes hash + Hermes rejects mismatch; orchestrator emits envelope not canonical write; adapter ACK not treated as completion. Include negatives.
    - _Requirements: RCC-TWIN-01, RCC-TWINTRIG-01, RCC-GOV-01, RCC-PLAN-01, RCC-HERMES-01, RCC-ADPT-01_
  - [~] 9.8 RUNTIME VERIFY cognition + governed execution and update evidence
    - Live probe: no provider call from Twin; `NO_INFERENCE` default with no busy-loop; indeterminate-governance denial trace; stale-plan rejected at Hermes; dispatch trace with no canonical write; provider object id captured. Update the Twin, Governance, ExecutionPlan, Hermes, Adapter Verification Matrix rows.
    - _Requirements: RCC-TWIN-01, RCC-TWINTRIG-01, RCC-GOV-01, RCC-PLAN-01, RCC-HERMES-01, RCC-ADPT-01_

- [ ] 10. Phase 7 — Closed loop: outcome/reconciliation, promotion/provenance, sync idempotency, projection + interaction grammar
  - [x] 10.1 INSPECT + CLASSIFY outcome events, sync, and reconciliation (verification mandatory)
    - Read `packages/capability/src/reconciliation.ts` (`ExecutionLifecycleState`, `isPresentableAsComplete`), `services/connector-sync`, `services/webhook-ingress`; confirm verification independently observes provider effects (webhook/poll/read-after-write) before reconciliation and that `!isPresentableAsComplete(state)` never presents completion.
    - IF timeout/non-2xx/ambiguous outcomes present false success, minimum-repair to `verification_pending`/reconciliation-required with idempotent retry by `correlationId` and preserved redacted failure records.
    - _Requirements: RCC-RECON-01_
  - [x] 10.2 INSPECT + CLASSIFY governed promotion and provenance (spawn, never transform)
    - Read `packages/capability/src/promotion.ts` (`buildPromotionEnvelope`, `promotable`, `projectionInvalidationKeys`), `services/pipeline`, `services/spine`; confirm `promotable` is derived from reconciliation state and outcome ∈ `{PROMOTE, HOLD, REJECT, NO_OP}`.
    - IF a partially-reconciled/failed execution is promoted, or a cognitive record is mutated in place instead of spawned, record a `stop-ship`/finding; ensure immutable provenance is retained on approved AI-derived records.
    - Wire the `return-path.ts` closed-loop enforcement (`OutcomeEvent → Sync → Promotion → Spine → continuity`) against the existing contracts (no new context objects); invalidate projections via `projectionInvalidationKeys`.
    - _Requirements: RCC-PROMO-01_
  - [x] 10.3 INSPECT + CLASSIFY sync / reconciliation re-ingestion idempotency
    - Read `services/connector-sync`, `services/webhook-ingress`, `services/loader`, `services/pipeline`; confirm reconciled outcomes re-enter via `Loader → Normalizer → Governed Promotion → Spine` keyed by idempotency/correlation id.
    - IF redelivered/replayed events can create duplicate canonical records, minimum-repair so redeliveries beyond the first reconciled promotion are no-ops with a recorded dedup decision and safe convergence after outage.
    - _Requirements: RCC-SYNC-01_
  - [x] 10.4 INSPECT + CLASSIFY Workbench projection (projection only, Spine-backed)
    - Read `services/projection`, `packages/projection-engine`, `packages/projection-contracts` (`SharedWorkbenchProjection`), `packages/workbenches`, `packages/workbench-config`; run the UI→provider scan.
    - IF a Workbench becomes a parallel store or a UI reads a provider/DB directly, record a `stop-ship` finding; ensure projections read Spine-owned state only, refresh via `projectionInvalidationKeys`, and stay useful from Spine state when routing is unavailable.
    - _Requirements: RCC-PROJ-01_
  - [x] 10.5 INSPECT + CLASSIFY universal interaction grammar (domain-agnostic primitives)
    - Read `packages/workbenches`, `packages/workbench-config`, `packages/ui`, `services/projection`, `packages/projection-engine`; confirm `STORE IN SPINE`, `ASK YOUR TWIN`, `ASSIGN YOUR TWIN`, `APPROVE TWIN'S ACTION` are domain-agnostic primitives.
    - IF a primitive is account-specific/domain-specialized, `STORE IN SPINE` writes canonical state directly, or `APPROVE TWIN'S ACTION` binds to an ambiguous AI response instead of `ExecutionPlan.planHash`, record a finding and minimum-repair.
    - _Requirements: RCC-GRAMMAR-01_
  - [x]* 10.6 Write return-path wiring + idempotency + projection + grammar-neutrality tests (and negatives)
    - Unit: state → `PROMOTE/HOLD/REJECT/NO_OP` mapping in `return-path.ts`; idempotent re-ingestion. Contract: projection Spine-backed; grammar neutral. Negative: promote-on-partial, transform-not-spawn, UI→provider, account-specific primitive, completion-on-ACK.
    - _Requirements: RCC-RECON-01, RCC-PROMO-01, RCC-SYNC-01, RCC-PROJ-01, RCC-GRAMMAR-01_
  - [~] 10.7 RUNTIME VERIFY closed loop and update evidence
    - Live probe: verified-only completion trace; `promotable` derived from reconciliation state; replay/recovery convergence trace; projection refresh after invalidation; same interaction grammar across entity domains. Update the Reconciliation/Promotion and Projection/Workbench Verification Matrix rows.
    - _Requirements: RCC-RECON-01, RCC-PROMO-01, RCC-SYNC-01, RCC-PROJ-01, RCC-GRAMMAR-01_

- [ ] 11. Phase 8 — Cross-cutting: security/tenant isolation, observability/telemetry, idempotency/retry/failure handling
  - [x] 11.1 INSPECT + CLASSIFY security and tenant isolation (mandatory fail-closed cases)
    - Read `services/gateway`, `services/govern`, `packages/auth`, `packages/rbac`, `services/conformance` (`authority.test.ts`, `live.test.ts`); classify each mandatory case: tenant A→B, user A→B private continuity, role A→B action, agent→restricted capability, AI→restricted field, AI→prohibited egress, unapproved proposal→execution, modified/stale plan→Hermes, expired binding, provider result→direct canonical write, cognitive record→type transform.
    - IF any case does not fail closed with a traceable audit event and zero restricted disclosure, record a finding and minimum-repair.
    - _Requirements: RCC-SEC-01_
  - [~] 11.2 INSPECT + CLASSIFY observability and telemetry (correlated trace, no secrets)
    - Read `services/telemetry`, `services/conformance/src/live.test.ts`, and reuse `INV-07`; confirm one correlated Path-B trace carries the required ids (`tenant_id`, `workspace_id`, `user_id`, `principal_id`, `agent_id`, `model_id`, `capability_id`, `proposal_id`, `approval_id`, `execution_plan_id`, `execution_id`, `connection_binding_id`, `correlation_id`, `trace_id`) and correlates to the Path-A outcome.
    - IF a secret/sensitive payload would be logged (app logs, worker errors, telemetry, queue/DLQ, provider errors, audit), redact via INV-07 and minimum-repair; ensure redacted references reproduce the claim at the audited SHA/env.
    - _Requirements: RCC-OBS-01_
  - [x] 11.3 INSPECT + CLASSIFY idempotency, retry, and failure handling (fail-closed everywhere)
    - Read `packages/capability/src/reconciliation.ts`, `promotion.ts`, `services/connector-sync`, `services/hermes`; confirm capability-floor-not-met fails closed before plan construction, `partially_reconciled→HOLD`, `reconciliation_failed→REJECT`, no observed effect→`NO_OP`, transient outages retry idempotently by `correlationId` and converge.
    - IF any failure path presents completion or writes canonical state under uncertainty, minimum-repair to `submitted`/`uncertain`/`verification_pending`/`reconciliation_required` with a recorded finding.
    - _Requirements: RCC-FAIL-01_
  - [x]* 11.4 Write mandatory authorization/isolation suite + secret-redaction + state→outcome mapping tests
    - Security suite covering all RCC-SEC-01 cases (fail-closed + audit + zero disclosure); INV-07 secret-in-log negative; failure state→outcome mapping unit tests.
    - _Requirements: RCC-SEC-01, RCC-OBS-01, RCC-FAIL-01_
  - [~] 11.5 RUNTIME VERIFY cross-cutting and update evidence
    - Live probe: isolation denial traces with zero cross-tenant effects; one correlated cross-path trace with no secrets; timeout/outage/recovery fail-closed traces. Update the Auth/Gateway (isolation) and reliability Verification Matrix rows.
    - _Requirements: RCC-SEC-01, RCC-OBS-01, RCC-FAIL-01_

- [x] 12. Phase 9 — Property-based tests (5 correctness properties, fast-check)
  - [x]* 12.1 Property test — promotion presentable-as-complete iff reconciled/promoted
    - **Property 1: Promotion policy (GATE-10)** — `buildPromotionEnvelope(...).promotable === isPresentableAsComplete(r.state)`; non-`{reconciled,promoted}` never yields a canonical write. Generator: `arbReconciliationResult()`.
    - **Validates: RCC-PROMO-01, RCC-RECON-01**
  - [x]* 12.2 Property test — governance fails closed on indeterminate authority
    - **Property 2: Governance fail-closed (GATE-09, reuse INV-02)** — unresolvable authority ⇒ decision ∈ `{denied, approval_required, blocked}` regardless of confidence. Generator: `arbUnresolvableContext()`.
    - **Validates: RCC-GOV-01, RCC-FAIL-01**
  - [x]* 12.3 Property test — outcome ingestion is idempotent under redelivery
    - **Property 3: Idempotent ingestion (GATE-11)** — N redeliveries with one `correlationId` increase the canonical record count by at most one. Generators: `arbOutcomeEvent()`, `fc.integer({min:1,max:8})`.
    - **Validates: RCC-SYNC-01, RCC-RECON-01**
  - [x]* 12.4 Property test — tenant isolation denies all cross-tenant access
    - **Property 4: Tenant isolation (GATE-01)** — for tenants A≠B, any A-request targeting B is denied with zero cross-tenant reads and zero provider calls. Generators: `arbTenantPair()`, `arbCrossTenantRequest()`.
    - **Validates: RCC-SEC-01, RCC-AUTH-01**
  - [x]* 12.5 Property test — ExecutionPlan immutable and Hermes rejects mismatched hash
    - **Property 5: Plan-hash immutability (GATE-09)** — post-approval mutation changes `planHash`; Hermes accepts the untampered approved plan but rejects a mutated plan even with the stale approved hash reattached. Generators: `arbPlan()`, `arbMutation()`.
    - **Validates: RCC-PLAN-01, RCC-HERMES-01**

- [~] 13. Checkpoint — all boundaries and properties verified
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 14. Phase 10 — Closed-loop verification and certification
  - [~] 14.1 Prove both runtime paths as one correlated loop (RCC-LOOP-01)
    - Integration + live: Path A (`Authorized Connection → Loader → Normalizer → ER → Governance/Promotion → Spine → Projection`) with real discovery/provenance, and Path B (full cognition→execution→verification→reconciliation→promotion→projection-refresh), sharing one tenant/workspace, one authoritative Spine, and one correlated cross-path trace; reject single-path/component-demo/transport-success as an end-to-end pass.
    - _Requirements: RCC-LOOP-01_
  - [~] 14.2 Execute the Account Follow-Up Loop CS-001 acceptance matrix — all rows
    - Run every CS-001 row over the same platform boundaries: happy path (one real Account ingested + one verified non-destructive CRM follow-up completed only after reconciliation) plus negatives — unauthorized user denied pre-execution, unapproved proposal never dispatched, stale/changed/expired/hash-mismatched plan rejected, duplicate dispatch → one logical external task, timeout → uncertain/pending-verification, non-2xx → preserved redacted failure, ambiguous outcome → reconciliation-required, replay/duplicate webhook → no duplicate canonical outcome, cross-tenant attempt prevented with zero effects, outage recovery convergence, and continuity handoff for a later authorized session. Capture per-row correlated sanitized evidence.
    - _Requirements: RCC-AFL-01_
  - [~] 14.3 Prove at least one additional entity-domain scenario beyond accounts
    - Exercise the identical platform invariants (`Context → Capability → Governance → Execution → return`) for a second canonical entity domain (e.g. Opportunity, Project, Incident, Customer, or Contract) to demonstrate entity-neutrality before broad platform certification.
    - _Requirements: RCC-PLAT-01, RCC-LOOP-01_
  - [~] 14.4 Fill the Verification Matrix and emit per-phase evidence for every boundary/gate
    - Populate every Verification Matrix row (Code Evidence, Static Search, Test, Runtime Proof, negative/failure evidence) with status ∈ `NOT_STARTED | IN_PROGRESS | PARTIAL | PASS | FAIL | BLOCKED`; emit the fixed per-phase output template per boundary; classify each claim on the evidence ladder and never promote from documentation/history/mock/deploy-script alone.
    - _Requirements: RCC-CERT-01_
  - [~] 14.5 Run the full conformance suite (static + live) and repo checks for aggregate evidence
    - Run `pnpm --filter @spineworkspace/conformance test`, `pnpm --filter @spineworkspace/conformance test:live` (`CONFORMANCE_LIVE=1`), and repo `typecheck`/`build`/`test` where relevant; require both positive AND negative evidence per gate; hold posture at `Customer Zero / Controlled Beta` until every gate is complete and both required scenarios pass.
    - _Requirements: RCC-CERT-01, RCC-GATE-01_
  - [~] 14.6 Record the Definition of Done / 53-section certification decision
    - Apply the Repair Discipline to any remaining findings (never edit canon); record the runtime-certification decision against the exact audited SHA, artifact, deployment, config versions, tenant/workspace, and trace; if any mandatory gate is unverified/failed, SHA cannot map to Git, critical behavior depends on mocks, or either path lacks a correlated trace, hold at Controlled Beta and do not declare GA.
    - _Requirements: RCC-CERT-01_

- [~] 15. Final checkpoint — certification evidence complete
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional test sub-tasks and can be skipped for a faster MVP; core inspection/repair/wiring and runtime-verify tasks are never optional.
- This is a **conformance + verification** program: the default per-boundary shape is INSPECT → CLASSIFY → conditional minimum REPAIR → TEST → RUNTIME VERIFY → UPDATE EVIDENCE. Do not rebuild components already classified `CONFORMANT`.
- The only substantial net-new build is the gate framework and static checks in Phase 0 (`services/conformance`) plus the evidence/manifest artifacts. The canon is never edited to make code appear compliant.
- Each task references the exact existing files/paths from the design's ownership matrix and the RCC requirement IDs it advances.
- Property tests (Phase 9) validate the 5 design correctness properties with fast-check; unit/contract tests validate specific examples and fail-closed edge cases.
- Phase 10 (CS-001 + additional entity-domain scenario) depends on all boundary phases (1–8) and the property suite (9) being verified.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3"] },
    { "id": 2, "tasks": ["1.4", "1.5"] },
    { "id": 3, "tasks": ["1.6"] },
    { "id": 4, "tasks": ["3.1", "3.5", "3.7", "3.8", "3.9"] },
    { "id": 5, "tasks": ["3.2", "3.4", "3.6", "3.10"] },
    { "id": 6, "tasks": ["3.3", "3.11"] },
    { "id": 7, "tasks": ["4.1", "4.2", "4.3", "4.4"] },
    { "id": 8, "tasks": ["4.5", "4.6"] },
    { "id": 9, "tasks": ["5.1", "5.2", "5.3", "5.4"] },
    { "id": 10, "tasks": ["5.5", "5.6"] },
    { "id": 11, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 12, "tasks": ["7.4", "7.5"] },
    { "id": 13, "tasks": ["8.1", "8.2", "8.3", "8.4"] },
    { "id": 14, "tasks": ["8.5", "8.6"] },
    { "id": 15, "tasks": ["9.1", "9.2", "9.3", "9.4", "9.5", "9.6"] },
    { "id": 16, "tasks": ["9.7", "9.8"] },
    { "id": 17, "tasks": ["10.1", "10.2", "10.3", "10.4", "10.5"] },
    { "id": 18, "tasks": ["10.6", "10.7"] },
    { "id": 19, "tasks": ["11.1", "11.2", "11.3"] },
    { "id": 20, "tasks": ["11.4", "11.5"] },
    { "id": 21, "tasks": ["12.1", "12.2", "12.3", "12.4", "12.5"] },
    { "id": 22, "tasks": ["14.1", "14.2", "14.3"] },
    { "id": 23, "tasks": ["14.4", "14.5", "14.6"] }
  ]
}
```
