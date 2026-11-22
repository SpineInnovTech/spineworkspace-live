# Workbench execution under the Promotion Law

Date: 2026-11-22. Status: Phases A and B built on main (founder-approved); the release window is pending.

## Why

Pipeline's documented rule (`services/pipeline/src/promotion/execution-outcome.ts`):

> canonical Spine mutation happens here, on the Pipeline path, not in Hermes and not in the Workbench.

The Workbench (apps/web) breaks it in its capability path, and that blocks the Pipeline release:

- `lib/capability/authority-store.ts:749` (`recordExecutionReconciliation`) updates the canonical
  `spine.work_records` row itself: `status = 'completed'`,
  `verification_state = 'verified_in_source_provider'`, `reconciliation_state = 'reconciled'`,
  `outcome_refs`.
- The authority-store fallback also writes canonical `spine.decision_records` (`:442`, `:540`,
  `:677` insert; `:707`, `:719` and `app/api/capability/approve/route.ts:329` update) and
  `spine.kpi_signal_links`.
- Migration `pg-110-work-revision-fence` makes Pipeline the only writer that may change a fenced
  work or decision row: it advances `write_revision` from a global sequence
  (`pipeline_work_write_revisions`), and older writers that do not advance it are refused
  (`work_write_revision_must_advance`). Pipeline cannot be released without pg-110, so today the
  Workbench's direct write blocks Pipeline, its context-graph and continuity consoles, and the
  redirect fix in Pipeline.

## What already follows the rule

The governed chain exists end to end:

1. The Workbench execute route (`app/api/capability/execute/route.ts`) reads the plan and decision
   from Govern, mints a single-use approval token and executes through Hermes `/execute`. It records
   reconciliation only when Hermes reports the provider outcome as reconciled. There is no
   in-process fallback executor.
2. Hermes promotes every independently verified outcome to Pipeline
   (`services/hermes/src/promotion.ts`, `promoteOutcome` -> `POST /v1/promotion/execution-outcome`)
   with the full evidence chain (correlation, tenant, workspace, actor, capability, tool capability,
   connection, plan, decision, execution, reconciliation) and the plan hash.
3. Pipeline normalizes the promotion and writes a canonical continuity run through
   `ContinuityRunCanonicalWriter` (reconciliation stage, `verification_state = pending_verification`)
   with a proper revision (`normalizer/index.ts`, execution-outcome branch).

What is missing is the last step: completing and verifying the work record on the Pipeline path.
`POST /v1/spine/work/verify`, which the Workbench already calls after reconciliation, only advances
the KPI chain (`KPISignalChainWriter.markChainVerified`); it never completes the work. The Workbench
fills that gap with its direct write.

## Plan

### 1. Pipeline: complete work on its own path (service: pipeline)

- Extend `/v1/spine/work/verify` to accept `work_id`, `execution_id`, `reconciliation_id` and
  `outcome_refs` alongside `source_signal_id`.
- Before writing, require evidence: a canonical continuity run for that `work_id` and
  `execution_id` with `reconciliation_state = 'reconciled'` and `execution_route = 'hermes'`
  (written by the promotion above). No reconciled run, no completion: answer 409
  `outcome_not_promoted` so the caller can retry after Hermes' promotion lands.
- Complete the work through `WorkCanonicalWriter` with a fresh revision from the global sequence
  and the promotion as `write_intent_id`: `status = 'completed'`,
  `verification_state = 'verified_in_source_provider'`, `reconciliation_state = 'reconciled'`,
  `outcome_refs`. Equal-intent retries are acknowledged by readback, as for other canonical writes.
- Keep the KPI chain step and the `reconciliation_completed` signal triggers as they are.
- Tests: completes only with a reconciled Hermes run; refuses without one; advances
  `write_revision`; idempotent for the same intent; a concurrent older revision loses.

### 2. Workbench: stop writing canonical tables (app: apps/web)

- `recordExecutionReconciliation`: remove the direct `UPDATE spine.work_records`; send
  `work_id`, `execution_id`, `reconciliation_id` and `outcome_refs` to `/v1/spine/work/verify`
  (already called); on 409 `outcome_not_promoted`, keep the Workbench's own record as
  `reconciliation_pending` and retry later, as the route already does for failed reconciliation.
- Read the work status back from the canonical projection instead of assuming it.
- Authority-store fallback: stop inserting and updating `spine.decision_records` and
  `spine.kpi_signal_links`. Govern is the source of plans and decisions; when Govern is unreachable
  the Workbench reports unavailable instead of mirroring decisions into canonical tables.
  The Workbench keeps its own D1 execution ledger and receipts.
- Guard test: no `INSERT INTO` or `UPDATE` of `spine.*` canonical tables in apps/web (like
  `check:workers-redirect-mode`), so the rule cannot regress.
- Tests: execute -> Hermes reconciled -> verify called with the outcome; pending on 409; no
  canonical SQL issued.

### 3. Release order (production)

1. Release Pipeline's verify extension first? Not possible on its own: the Pipeline release gate
   requires pg-110. So release in one short window:
   a. Read-only preflight of pg-100, pg-110, pg-111-fortress (done 2026-11-22: tables are small,
      `continuity_episodes` empty, no triggers); restore point (Neon branch).
   b. Apply pg-100, pg-110, pg-111-fortress with readback.
   c. Release Pipeline (and context-fetch, which depends on it) from main.
   d. Republish the Workbench (apps/web) immediately after. Between c and d, the old Workbench's
      direct write fails only on rows Pipeline fenced in those minutes; the execute route already
      reports such a failure as `reconciliation_pending` and retries.
2. Checks after each step: Gateway health, web and platform smoke, signed-in suites, and one
   governed execution in the test organization from plan to completed work.
3. Rollback: Worker versions for Pipeline and the Workbench; the migrations are additive and stay.

### Prerequisites

- A session that can upload frontend assets (CLOUDFLARE_API_TOKEN in the spineworkspace-live
  environment): the Workbench cannot be republished from a session whose proxy rewrites the
  Cloudflare Authorization header.
- Governed execution against providers needs Connector dispatch, which is closed in production
  (Connector holds no SERVICE_SECRET by founder decision, and its release needs vault secrets). The
  end-to-end check in 3.2 needs it opened for the test organization, or it covers plan, approval
  and the refusal path only.

### Out of scope

The Platform Console and the Lovable Platform Spine app do not write canonical tables.

## Progress

### Phase A: built (main)

- Pipeline: `canonical/work-completion.ts` (`completeWorkFromPromotedOutcome`) and
  `/v1/spine/work/verify` now complete work with `work_id` + `execution_id`, only with a reconciled
  Hermes continuity run, through `WorkCanonicalWriter` (fresh revision). Refusals: 409
  `outcome_not_promoted`, 404 `work_not_found`, 409 `work_revision_superseded`, 503
  `work_completion_unconfirmed`. Tests: `work-completion.test.ts`.
- Workbench: `recordExecutionReconciliation` no longer writes `spine.work_records`,
  `spine.kpi_signal_links` or `spine.account`; it calls `submitWorkCompletionToPipeline` (through the
  Gateway; the route reaches Pipeline, checked in production) and stays `reconciliation_pending` on
  any refusal. `createCanonicalWorkRecord` has no direct-Neon fallback (503 `pipeline_unavailable`).
  Guard: `lib/spine/canonical-write-ownership.test.ts`. Tests: `work-completion-submission.test.ts`,
  `create-canonical-work-record.test.ts`.
- Behaviour change: an account's `industry_vertical` is no longer updated by the Workbench after an
  execution; it reaches the Spine only through Hermes' promotion of observed effects.

### Phase B: built (main)

- The Workbench keeps its own plans, decisions and reconciliations only in its D1
  (`execution_plans`, `governance_decisions`, `execution_reconciliations`, which it already wrote).
  `saveExecutionPlan`, `saveGovernanceDecision` and the approve route no longer write
  `spine.decision_records`; approvals are recorded in the stored decision (`approvedBy`,
  `approvedAt`, `reviewNotes`). Reads of older rows in `spine.decision_records` remain as a
  fallback for history (reading does not break the rule).
- `recordExecutionReconciliation` writes its durable record and the decision's `reconciled` status
  through `persistWorkbenchRecord`, which throws unless D1 confirms (a failure stays
  `reconciliation_pending` and is retried; previously a failed D1 write was silent).
- The guard now allows no canonical Spine write anywhere in apps/web.
- Proof: apps/web 4701 passed, tsc clean.
