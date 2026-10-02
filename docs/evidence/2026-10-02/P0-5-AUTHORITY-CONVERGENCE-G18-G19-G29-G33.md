# P0.5 Authority Convergence — G18, G19, G29, G33

**Branch:** `remediation/p0-5-authority-convergence` (stacked on P0.4 @ `d917632b`)  
**Base:** `remediation/p0-4-verified-closure`  
**Date:** 2026-10-02  
**Disposition:** CODE CLOSED / WIRED CLOSED — production proof **PARTIAL** (P0.6)

## Governing invariant

> No AI-originated route may create or exercise consequential authority that was not derived from trusted identity, authorized context, policy, capability resolution, and the canonical governance/delegation chain.

## Archaeology disposition

| Gap | Mounted path | Before | After |
| --- | --- | --- | --- |
| G18 | `apps/web/app/api/ai/chat/route.ts` | Direct Supabase reads; body could supply identity | `fetchAiBoundedContext` via Gateway `context:fetch`; untrusted identity keys rejected; fail-closed on missing auth/context |
| G19 | `apps/web/app/api/brainstorm/analyze/route.ts` | High-confidence auto-execute to `/execute` | Stages `staged_candidates`; `promotion_status: pending_governance`; no execute fetch |
| G19 | `apps/web/app/api/brainstorm/execute/route.ts` | Direct Supabase operational writes | **QUARANTINED** — 403 `BRAINSTORM_EXECUTE_QUARANTINED` |
| G29 | `services/intelligence/src/govern/proposal.ts` | `approval_id = proposal_id`; auto-execute on high confidence | Distinct `apr_*` approval artifacts; `requireExecutionApprovalLineage` before `executeAction`; confidence → triage priority only |
| G33 | `services/intelligence/src/agents/specialized/twin-orchestrator.ts` | Raw MCP invoke + manufactured Founder role | Playbook preparation only; no raw MCP mutation |
| G33 | `services/iw-agent-runtime/src/twin-agent.ts` | Handoff `approved: true` with null approval | `approved: false`, `authority: pending_canonical_approval` |

## Shared guards

- `packages/capability/src/authority-lineage.ts` — distinct approval lineage, trusted role resolution, confidence≠authority
- `services/intelligence/src/govern/approval-lineage.ts` — canonical approval record mint + execution gate
- `apps/web/lib/ai-bounded-context.ts` — authorized context fetch helper
- `scripts/verify-authority-convergence.mjs` — static regression gate (A1–A8)
- `scripts/check-architecture-boundaries.mjs` — Rule R20 mounted-path guards

## Test matrix (slice)

| ID | Criterion | Proof |
| --- | --- | --- |
| G18 A–E | Bounded context / spoof / fail-closed | `apps/web/app/api/ai/chat/route.test.ts` (3 tests) |
| G19 F–H | No direct brainstorm mutation | `brainstorm/execute/route.test.ts`; analyze staging markers |
| G29 I–N | Distinct approval lineage | `approval-lineage.test.ts`; `proposal.test.ts` execute rejection + high-confidence staging |
| G33 O–R | No raw Twin MCP mutation | `twin-orchestrator.authority.test.ts` |
| S–V | P0.1–P0.4 regressions | Gateway workbench + host-execution 28/28 pass |
| Guards | Static bypass prevention | `verify:authority-convergence` 8/8 pass; architecture R20 |

## Validation commands

```text
pnpm --filter ./packages/capability exec vitest run src/authority-lineage.test.ts — 6/6 pass
pnpm --filter ./services/intelligence exec vitest run src/govern/proposal.test.ts src/govern/approval-lineage.test.ts src/agents/specialized/twin-orchestrator.authority.test.ts — 13/13 pass
pnpm --filter ./apps/web exec vitest run app/api/ai/chat/route.test.ts app/api/brainstorm/execute/route.test.ts — 4/4 pass
pnpm --filter ./services/gateway exec vitest run src/workbench-capabilities.test.ts src/host-execution.test.ts — 28/28 pass
node scripts/verify-authority-convergence.mjs — 8/8 pass
node scripts/verify-intelligence-govern.mjs — I5 PASS (self-referential approval removed); I4/I6 remain known debt
```

## Boundary

- Intelligence `executeAction` still performs internal D1 writes after lineage gate — full Hermes routing for all proposal types is follow-up (not reintroducing bypass).
- Brainstorm analyze still reads Supabase session data for analysis input — operational writes quarantined; full context assembly for brainstorm is P0.6+.
- `brainstorm/daily-insights` and unauthenticated webhooks not in mounted Workbench critical path — tracked as unmounted legacy debt.
- No deployment performed; live cross-tenant authority proof deferred to P0.6.

## Gap disposition

| Gap | Status |
| --- | --- |
| G18 | **CLOSED** (mounted AI chat path) |
| G19 | **CLOSED** (execute quarantined; analyze stages only) |
| G29 | **CLOSED** (distinct approval lineage on intelligence govern path) |
| G33 | **CLOSED** (Twin orchestrator playbook-only; handoff lineage honest) |

## Trace

SPINE-AUTH → SPINE-PROJ → SPINE-GOV → SPINE-CAP → SPINE-TWIN → SPINE-EXEC
