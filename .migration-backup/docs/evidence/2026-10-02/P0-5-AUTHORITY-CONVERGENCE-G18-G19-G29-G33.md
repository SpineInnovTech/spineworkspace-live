# P0.5 Authority Convergence — G18, G19, G29, G33

**Branch:** `remediation/p0-5-authority-convergence`  
**Head:** `39424cef06f6b5edd5539d762da05edbe5162e7d` (stacked on P0.4 @ `d917632b`)  
**Base:** `remediation/p0-4-verified-closure`  
**Date:** 2026-10-02  
**Disposition:** CODE CLOSED / WIRED CLOSED — production proof **PARTIAL** (P0.6)

## Release-control disposition (verified remote)

| Slice | Disposition |
| --- | --- |
| P0.1 Truth | **CODE/WIRED CLOSED** |
| P0.2 Scoped continuity | **CODE/WIRED CLOSED** |
| P0.3 Canonical write integrity | **CODE/WIRED CLOSED** |
| P0.4 Verified closure | **CODE/WIRED CLOSED\*** |
| P0.5 Authority convergence | **CODE/WIRED CLOSED** |
| P0.6 Runtime proof | **NEXT** |

\* G32 retains the Hermes→Pipeline platform-level residual recorded on P0.4.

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

## Reviewer qualification — `executeAction → D1` classification

P0.5 closes **AI-originated authority bypass** (confidence, fabricated role, proposal-as-approval, raw MCP). It does **not** claim the intelligence operator executor is fully migrated to Hermes.

`services/intelligence/src/govern/proposal.ts` → `executeAction()` runs only after `requireExecutionApprovalLineage()` (distinct `apr_*` artifact bound in `execution_packages`). Entry is human `approveProposal`, not AI auto-execute.

### Class A — Internal orchestration / staging (does **not** reopen P0.5)

| Target | Purpose |
| --- | --- |
| `governance_data` | Proposal lifecycle (`executing` / `completed` / `failed`) |
| `execution_packages` | Package lifecycle timestamps and status |
| `conversational_memory` | System continuity note (`role: system`, execution-package completion) |
| `writebackContinuity()` | Queues continuity writeback metadata on proposal; logs only |

These are non-authoritative runtime/orchestration state. AI confidence cannot reach them.

### Class B — Consequential mutation, approval-gated (does **not** reopen P0.5 authority bypass)

| Target | What it can alter | Gate |
| --- | --- | --- |
| `{domain}_data` (`build_data`, `grow_data`, …) | Edge D1 operational entities (tasks, accounts, events) | Distinct `apr_*` + `approveProposal` |
| `link_data` | Cross-domain links from approved proposals | Same |
| `cross_data` | Learning/staging records | Same |
| Supabase `org_memory` (`governance_state: published`) | Organizational memory publication | Same |
| `executeExternalAction()` | External/provider writeback (live or simulated) | Same |

These paths **can** alter shared business context planes, but only after canonical approval lineage — not from AI-invented authority. That satisfies the P0.5 invariant:

> AI cannot decide what authority it has.

### Class C — Execution-plane convergence debt (P0.6 / Hermes follow-up, not P0.5 reopening)

Class B mutations still execute inside the intelligence worker instead of the canonical chain:

```text
CapabilityIntent → Governance → Hermes → Provider → Verification → Pipeline
```

This is **execution routing debt**, not an authority bypass: the approval artifact exists, but the write plane is not yet fully Hermes-mediated. P0.6 Journey 3 (consequential action end-to-end) is where production proof must show Workbench/Twin paths using the canonical executor with independent verification — not intelligence-internal D1 shortcuts.

**Verdict:** Class A + B do **not** reopen P0.5. Class C is explicitly deferred to P0.6 runtime certification and Hermes routing follow-up.

## Boundary

- Class C Hermes routing for intelligence `executeAction` consequential branches — P0.6 Journey 3 proof target.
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

## P0.5 product invariant (locked)

AI may: observe, reason, recommend, prepare, stage, request capability.

AI may not: invent identity, invent role, invent approval, convert confidence into authority, or invoke consequential provider mutation merely because a tool exists.

## P0.6 pointer (next slice — certification, not architecture)

P0.6 asks: **does the code-closed system operate as one governed continuity product under real runtime conditions?**

Mandatory certification journeys: (1) real multi-source Business Context [G21], (2) bounded active-context Twin [G08], (3) consequential action end-to-end with Hermes + verification, (4) continuity across sessions [P0.2 live proof], (5) external host [G42], (6) failure/recovery, plus non-authority Supermemory recall certification.

Release gate question:

> Can a real authenticated user, using real source data and real provider credentials, move from context → Work → governed action → verified external effect → canonical update → refreshed projection → continued Work, with tenant scope, provenance, authority and continuity intact?

## Trace

SPINE-AUTH → SPINE-PROJ → SPINE-GOV → SPINE-CAP → SPINE-TWIN → SPINE-EXEC
