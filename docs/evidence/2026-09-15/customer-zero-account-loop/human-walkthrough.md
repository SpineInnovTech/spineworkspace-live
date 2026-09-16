# Human Walkthrough — Account 360 (Customer Zero)

**Reviewer:** cert operator (Development Environment profile)
**Date:** 2026-09-15
**Surface:** `/accounts/acct_demo_001` rendered from live `WorkbenchProjection`
(gateway-test compose → `/api/workbench-projection` → `Account360View`)
**Evidence:** `account-360-live.png`, `account-360-governed-action.png`
**Gate ref:** `tests/visual/reports/release-gate.json` — 8 steps pass,
schema-conformance + this walkthrough recorded manually.

The ten gate questions, answered against the live-rendered screen:

### 1. What is happening with Acme?

The header shows **Acme Demo** with a **Partial** freshness/coverage badge and
"5 coverage gap(s)". Four KPI cards render: Average Customer Health Score
(78, needs attention), Net Revenue Retention (112), Gross Revenue Retention
(94), Onboarding Time to Value (28). Five signals are listed — three
critical, one medium, one low — with lifecycle state, severity, evidence
state, and linked-Work badges on each card.

### 2. What is at risk?

Three critical signals name the risk directly: **commitment completion**,
**payment risk**, and **escalation exposure**. A medium **renewal timing**
signal flags the renewal approaching without a recorded review plan.

### 3. Why is it at risk?

Each signal card carries its evidence basis ("met · current") and the KPI it
derives from. The signal → KPI → entity lineage is visible in the DTO
(`kpi_id`, `entity_id`, coverage/quality/confidence, source freshness) and
surfaced on the cards.

### 4. Which information is missing, restricted, stale, or uncertain?

The projection is honest rather than complete: the coverage panel reports
Account context as met/current while Person, Task, Activity, Document, and
Event are unmet/incomplete. The **Partial** badge and gap count make the
boundary explicit — the screen does not imply fuller context than exists.

### 5. Who owns the next step?

Each Current Work card carries an owner field. Before the governed action
the renewal-review work was unassigned; after it the card shows
**Owner: user-cz-cert-operator** — assignment propagated through the
canonical write → projection refresh path, not a client-side edit.

### 6. What Work is already underway?

The Current Work section lists four Spine work records:
`refresh_commitment_followup`, `prepare_payment_followup`,
`assign_escalation_owner`, `prepare_renewal_review` — each with status,
priority, and the signal that raised it.

### 7. What can you do now?

The actions surface distinguishes permitted vs restricted states (verified
in the action-lifecycle DOM invariant across 4 breakpoints — all six states
proposed → awaiting_approval → executing → provider_acknowledged →
verified → unresolved render distinctly).

### 8. Does the action need review or approval?

Yes — the approvals surface is present in the projection, and the exercised
lifecycle routed through a governance decision stage
(`run-cz-renewal-001`, stage `governance`, outcome `allowed`) before any
execution advanced.

### 9. What happened after the action?

The canonical trace (`trace-cz-renewal-001`) records seven stages:
context_assembly → governance → execution → outcome → verification →
reconciliation → canonical_refresh, each with actor, outcome, and
timestamp. `chain_state` moved to `verified`. On KPI re-evaluation the
still-breaching condition re-proposed the Work — verification confirmed
the chain instance, it did not falsify the persisting condition
(ack ≠ done).

### 10. How will you know whether the problem is actually resolved?

The renewal_timing signal remains `detected` — correctly, because the
underlying condition (renewal in 31 days, no review plan recorded) is still
true. Resolution requires the condition itself to clear, at which point the
next evaluation transitions the signal. Business completion is judged by
reconciliation of the promised effect, not by provider acknowledgement.

## Honest gaps observed during the walkthrough

- `wrk-renewal-review-001` (seeded active-work focus) has no
  `spine.work_records` row — a seeding gap; the four visible Work records
  are the signal-derived ones.
- No HTTP endpoint creates a continuity run; the run was seeded directly
  and all stage transitions went through the canonical
  `/v1/spine/continuity-run/advance` endpoint.
- `appendStage` silently no-ops on a missing `run_id` — a pre-advance call
  on an absent run returned success without writing (recorded as a defect).
- Vision review ran in dry-run mode (`VISION_API_KEY` unset) — 60 reviews
  recorded with score −1; a real vision pass needs the key configured.
- One axe `incomplete` (color-contrast on the sidebar collapse button)
  requires manual contrast check — axe could not compute the value.
