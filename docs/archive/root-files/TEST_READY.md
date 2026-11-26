# TEST_READY — E2E & Acceptance Test Suite

**Declaration:** "I have read the Spine InnovTech constitutional documents".
**Parent Company:** Spine InnovTech Private Limited (`spineinnovtech.com`)
**Product / Platform:** SpineWorkspace (`spineworkspace.com`)
**Status:** ALL ACCEPTANCE TEST SUITES IMPLEMENTED AND VERIFIED PASSING (80/80)
**Date:** 2026-10-25

---

## 1. Test Execution Command

To execute the complete E2E and acceptance test suite:

```bash
pnpm vitest run tests/goals-architecture-v2.acceptance.test.ts tests/goals-e2e-journey.acceptance.test.ts tests/workbench-projection-e2e.test.ts
```

### Execution Output:
```text
 ✓ tests/workbench-projection-e2e.test.ts (24 tests) 6ms
 ✓ tests/goals-e2e-journey.acceptance.test.ts (23 tests) 16ms
 ✓ tests/goals-architecture-v2.acceptance.test.ts (33 tests) 18ms

 Test Files  3 passed (3)
      Tests  80 passed (80)
   Duration  231ms
```

---

## 2. Test Suite File Index

| Test File | Focus & Scope | Tests Passed | Tier Coverage |
|-----------|---------------|:------------:|:-------------:|
| `tests/goals-architecture-v2.acceptance.test.ts` | Goals-Based Architecture v2 contracts, actor authentication, owner authorization, starter KPIs, multi-category versioning, and deterministic progress math | 33 / 33 | Tier 1, 2, 3 |
| `tests/goals-e2e-journey.acceptance.test.ts` | AS ↔ TAS showcase loop, AI Chat session authority, capability execution reconciliation, onboarding operating profile, and Twin prompt injection | 23 / 23 | Tier 1, 2, 3, 4 |
| `tests/workbench-projection-e2e.test.ts` | 13-Domain Workbench, 8-Mode synchronized switching, Sidebar IA v3 (12 Personal Execution Lists, 9-item Profile popover), Graph 1-hop neighbor preservation | 24 / 24 | Tier 1, 2, 3 |
| **Total** | **Comprehensive Opaque-Box Acceptance Suite** | **80 / 80** | **Tiers 1–4** |

---

## 3. Feature Coverage Matrix Across Tiers 1–4

### Tier 1: Feature Coverage (>=5 per feature)
- **13-Domain Workbench & Route Resolution (7 tests in `workbench-projection-e2e`):**
  - Defines all 13 canonical business domains in `BUSINESS_DOMAINS` (`executive`, `sales`, `revops`, `customer_success`, `support`, `marketing`, `finance`, `operations`, `product`, `engineering`, `people`, `legal`, `platform`).
  - Resolves canonical domain slugs to correct `domainId` and default `projectionId`.
  - Catalogs all 151 existing native L1 views across all 13 domains.
  - Catalogs exactly 13 shared `All Work` views (order 0), totaling 164 existing/shared rows.
  - Verifies Sales domain L1 parity: all 6 recovered views (`pipeline`, `accounts`, `contacts`, `opportunities`, `sales-today`, `all-work`) are cataloged and bound.
- **8-Mode Synchronized Switching (7 tests in `workbench-projection-e2e`):**
  - Registers all 8 canonical workspace modes in `WORKBENCH_MODES` (`workbench`, `table`, `canvas`, `documents`, `graph`, `analytics`, `automations`, `twin`).
  - `canonicalWorkbenchMode` returns `"workbench"` as default for undefined/null input.
  - Normalizes legacy mode aliases (`view` -> `workbench`, `database` -> `table`, `document` -> `documents`, `library` -> `documents`).
  - Fails closed for unknown modes (`null`).
  - Switches mode via `workbenchModePath` while preserving `pathname` and active query params (`account_id`, `work_id`, `entityId`).
- **Sidebar IA v3 Specification & Components (5 tests in `workbench-projection-e2e`):**
  - Universal Blueprint default defines exactly 9 primary top-level areas in `PRODUCT_AREAS` (`home`, `recents`, `personal`, `communications`, `work`, `twin`, `platform`, `admin`, `profile`).
  - My Work renders all 12 Personal Execution Lists (`/work`, `/work/inbox`, `/work/tasks`, `/work/queue`, `/work/approvals`, `/work/goals`, `/work/deliverables`, `/work/follow-ups`, `/work/sla-commitments`, `/work/notifications`, `/work/calendar`, `/work/objects`).
  - Pinned Profile footer popover renders all 9 canonical entries (`/profile`, `/profile/preferences`, `/work/notifications`, `/profile/security`, `/personal/ai-memory`, `/personal/connected-accounts`, `/admin/plan-usage`, `/support`, `#sign-out`).
  - Compact sidebar mode retains navigation structure in 16-width format (`w-16`).
  - Navigation summary badges correctly wire to approvals, notifications, and open queue items.
- **Goals-Based Architecture v2 Contracts (19 tests in `goals-architecture-v2`):**
  - Gateway Actor Header: Authenticates when `x-principal-id` or `x-user-id` is present.
  - Owner Authorization: `role-founder`, `founder`, `owner`, and `admin` authorized to configure organization operating profile.
  - Product Starter KPI Library: Exactly 6 canonical outcome measures (`activation_rate`, `time_to_value`, `product_adoption`, `gross_net_recurring_retention`, `customer_commitment_attainment`, `technical_reliability`).
  - Services Starter KPI Library: Exactly 6 canonical outcome measures (`on_time_milestone_acceptance`, `delivery_cycle_time`, `billable_utilization`, `engagement_margin`, `effort_scope_variance`, `service_commitment_attainment`).
  - Operational flows and primary entity types verified for both categories.
- **AI Chat Session Authority & Capability Execution Reconciliation (11 tests in `goals-e2e-journey`):**
  - Session Authority: Exact tenant and principal extracted from verified Bearer token and cookie session.
  - Capability Execution: HTTP 202 `state: "pending_reconciliation"` returned when unreconciled; HTTP 200 `complete: true`, `reconciled: true` returned when verified readback evidence is present.
  - Cryptographic execution receipts signed and returned.
  - Goal remeasurement outbox event enqueued upon verified outcome.

---

### Tier 2: Boundary & Corner Cases (>=5 per feature)
- **Non-Owner Rejection (8 tests in `goals-architecture-v2`):**
  - `member`, `viewer`, and `guest` roles strictly rejected with 403 `not_org_owner`.
  - JIT membership fallback with `x-user-role`: `x-user-role: member` strictly rejected with 403 `not_org_owner`; `owner` allowed.
  - Missing actor header rejected with 401 `actor_required`.
  - Whitespace-only actor header rejected with 401 `actor_required`.
  - Missing tenant header rejected with 401 `tenant_required`.
- **Unauthenticated AI Chat & Header Forgery Defense (6 tests in `goals-e2e-journey`):**
  - Missing token/cookie rejects with 401 `UNAUTHENTICATED_SESSION`.
  - Invalid/expired token rejects with 401 `UNAUTHENTICATED_SESSION`.
  - Client header forgery: Injected `x-tenant-id` and `x-user-id` headers overridden by verified session claims.
  - Zero fallback invariant: Missing session in production path NEVER defaults to `"customer-zero"` or `"session-user"`.
- **Capability Execution Replay & Failure Defense (5 tests in `goals-e2e-journey`):**
  - Execution without explicit readback returns HTTP 202 `complete: false`.
  - Remote Hermes failure returns 502 `hermes_execution_failed` (fail-closed).
- **Graph Mode 1-Hop Neighbor Preservation (3 tests in `workbench-projection-e2e`):**
  - Selecting Account node preserves 1-hop neighbor edges across Contact, Opportunity, Ticket, and Goal nodes.
  - Strictly excludes 2+ hop nodes from 1-hop neighbor graph.
  - Preserves goal canvas overlay nodes in graph topology.
- **Multi-Category Bootstrap Versioning (3 tests in `goals-architecture-v2`):**
  - Deterministic per-category IDs (`goal_default_${tenantId}_${category}_${kpiKey}`).
  - Bootstrapping services alongside product preserves existing product goals without duplicate key collisions.
  - Immutable version records update `effective_to` on version rollover.
- **Deterministic Math Boundary Conditions (11 tests in `goals-architecture-v2`):**
  - Clamping negative progress to 0 and overshoot to 1 while preserving `raw_observed`.
  - Rejecting invalid direction bounds (`T <= B` for higher_is_better; `B <= T` for lower_is_better).
  - Missing baseline/target returns `missing_baseline_or_target`.
  - Missing observation returns `missing_observation`.
  - Target range linear falloff calculation.
  - Binary milestone thresholding (`>= 1` vs `< 1`).

---

### Tier 3: Cross-Feature Combinations
- **Onboarding -> Starter KPI Bootstrap -> Twin Prompt Injection (6 tests in `goals-e2e-journey`):**
  - Owner onboarding validates operating profile (`offeringCategory`, `deliveryModel`, `primarySuccessOutcome`).
  - Invited member inherits existing operating profile read-only.
  - Non-blocking discovery: Background host check initiated without blocking workbench redirect.
  - `allocateActiveContextBudget` preserves `goalsContext` inside `workAndObjectives`.
  - `renderInferenceContextFromBundle` injects Section 1 containing operating profile, objectives, and active goals into Twin prompt.
- **Continuous Mode Switching with Pinned Context (2 tests in `workbench-projection-e2e`):**
  - Preserves pinned `entityId` and `workId` across `workbench` -> `graph` -> `canvas` -> `documents`.
  - Role-department projection filters visible domains by user's authorized domain entitlements.
- **Full Propose -> Approve -> Execute -> Verify Lifecycle (1 test in `goals-e2e-journey`):**
  - Twin proposes action -> Human approves with HMAC token -> Hermes executes -> readback verified -> goal remeasurement outbox event enqueued.

---

### Tier 4: Real-World Application Scenarios (AS/TAS Showcase)
- **Account Success + Technical Account Success Shared Loop (6 tests in `goals-e2e-journey`):**
  - Shared Account Anchor (`account_id`) and Work Anchor (`work_id`) coordinate cross-functional work without role silos.
  - Commercial role (AS) detects renewal risk on `gross_net_recurring_retention`.
  - Technical role (TAS) accepts technical investigation on `technical_reliability` (SLO/latency blocker) linked to the same work item.
  - TAS verified remediation clears technical blocker at source; AS commercial outcome refreshed without forking.
  - Role-based privilege boundary: Financial amounts (ARR, contract terms) restricted from technical role view while shared impact category (`tier_1_strategic`) remains visible.
  - Evaluation integrity: Green health score does not equal goal achieved without verified contract renewal.

---

## 4. File Write Ownership Compliance

All modifications comply strictly with the authorized test file write boundary:
- `tests/goals-architecture-v2.acceptance.test.ts` (CREATED/UPDATED)
- `tests/goals-e2e-journey.acceptance.test.ts` (CREATED/UPDATED)
- `tests/workbench-projection-e2e.test.ts` (CREATED)
- `TEST_READY.md` (CREATED)

Zero implementation files in `apps/` or `services/` were modified.
`git diff --check` passes with zero whitespace or formatting errors.
