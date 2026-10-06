# Canonical Product & Runtime Spec — Reconciliation (2026-09-03)

> The consolidated "SpineWorkspace: End-to-End Canonical Product & Runtime
> Specification" was reconciled against the repository at commit time. The
> spec's doctrine sections align with the frozen Companion and Founder Canon.
> This document records (a) the spec's **new named structures** adopted into
> the gap register, and (b) the **currency corrections** to its operational
> readiness claims.

## 1. New named structures — adopted into the register

The spec names five ownership planes and product structures not previously
tracked as named gaps:

| Spec structure                                      | Definition                                                                                                                                                                                                                                                                                                                                                  | Implementation status                                                                                                                                                                        | Register           |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| **Agent Home**                                      | One governed agent runtime per workspace: `shared/` (context, policies, knowledge, capabilities, model registry) + `twin/` (orchestration + continuity state) + `runs/` (specialists as scoped runs, never competing surfaces)                                                                                                                              | Partial: agent registry + Twin runtime exist fragmented (`apps/web/lib/agents`, `lib/core/twin-memory`); **no unified Agent Home runtime**; specialist "runs" concept absent                 | **G-14**           |
| **Fortress**                                        | Append-oriented, tamper-evident, retention-governed audit plane: decisions, approvals, policy checks, actions, outcomes, verification. Decision trace = context snapshot refs + evidence refs + rationale summaries + model/version + proposal/approval + tool calls + results + verification state. **Raw chain-of-thought is NOT a persistence contract** | Partial: audit logs exist per canon §17 state-plane table; no unified Fortress plane with the defined decision-trace shape                                                                   | **G-15**           |
| **L1–L8 memory promotion**                          | Twin insight → Intake → Triage → Evolution → Promotion candidate → Approval → Organizational continuity → Verified knowledge                                                                                                                                                                                                                                | Partial: promotion law + TwinMemory pipeline exist (G-10); explicit L1–L8 stage labels + records retaining tenant/entity linkage, confidence, generating actor, OODA episode not yet modeled | **G-10 (updated)** |
| **Twin intervention levels 0–5**                    | Observe → Inform → Explain → Propose → Prepare → Execute, with relevance/suppression controls                                                                                                                                                                                                                                                               | Not implemented as explicit levels; TwinSignal severity partially overlaps                                                                                                                   | **G-14 (annex)**   |
| **Role grammar (16 sections) + 12 canonical roles** | Stable 16-section workbench grammar; role-specific entity models (Legal: matters/clauses; Technology: repos/PRs; Support: SLAs/escalations)                                                                                                                                                                                                                 | Partial: `departments.ts` defines 10 departments w/ OODA configs; 16-section grammar not yet a projection contract; role-specific entity models aspirational                                 | **G-16**           |

## 2. Currency corrections — operational readiness claims

The spec's "Operational readiness" section (sourced from the 20 Aug audit)
is stale on three of four gaps:

| Spec claim (20 Aug basis)                                                  | Current reality (3 Sep)                                                                                                                                                     | Verdict                                                                                                                                    |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| "19 tools declared, partial handler coverage"                              | All 19 tool names present in `services/mcp-connector/src/` (`mcp-server.ts` 583L + `spine-mcp-server.ts` 546L); catalog parity-tested 10/10                                 | **STALE — name coverage complete.** Per-tool handler behavior verification still recommended inside P2.4 (live MCP discovery + call proof) |
| "Marketplace installation service directory has no runtime implementation" | `services/marketplace-installation/src/index.ts` — 638-line runtime: full `initiated → … → active` state machine, D1 persistence, tenant isolation, 6 installation channels | **STALE — implemented.** Deploy + install proof still required for CZ evidence                                                             |
| "No dedicated endpoint generates WorkspaceDiscoveryResponse"               | `GET /api/platform/v1/workspace` (BFF composition + correlation IDs + completeness) + `useWorkspaceDiscovery()` wired into the Workbench; committed `4d4dcc13`, verified    | **STALE — implemented this session**                                                                                                       |
| "Prove Customer Zero"                                                      | Deterministic proof done: 86-test CI gate, 11/11 harness, 16 failure drills, parity suite. Live proof (P2.4) pending provisioning                                           | **Partially closed** — deterministic ✓, live ⏳                                                                                            |

**Corrected readiness sequence:** ~~wire MCP handlers~~ ✓ · ~~build workspace discovery~~ ✓ · ~~build activation service~~ ✓ (needs deploy proof) · run Customer Zero end-to-end live proof (P2.4) → memory promotion → three-memory separation → transcript/pgvector.

## 3. Doctrine alignment check

All ten canonical doctrine items in the spec match the frozen Companion and
GOAL.md invariants. One addition the spec makes explicit and correct:

- **"A requested external-system change and a confirmed external-system
  outcome are different facts"** — intent vs verified operational state.
  Already enforced in code (`customer-zero.test.ts`: ack-only dispatch ⇒
  `reconciliation_failed`, not promotable; Action Ledger
  `awaiting_reconciliation` stage).

- **Spec's five ownership planes vs canon §17 state-plane table:** consistent
  mapping (Spine↔Business Context Spine; Memory↔Organizational Memory;
  Agent Home↔Twin/agent runtime state; Fortress↔Audit Logs). The spec's
  naming (Agent Home, Fortress) is adopted as the canonical vocabulary for
  those planes going forward.
