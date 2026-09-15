# Account-wide Business Context Assembly — 2026-09-15

## Change

The signals consumer's KPI context assembly moved from record-scoped to
account-wide. `assembleEntityKpiContext` now reads the canonical account
record plus related records — renewals/opportunities (commercial), tickets
(support), invoices (finance), commitments (work), ops metrics (product) —
through tenant-scoped Pipeline entity reads, and derives the declared KPI
inputs via the pure `assembleAccountContext` assembler
(`packages/spine-schema/src/account-context-assembly.ts`).

## Why it matters

Before this change the KPI requirements declared inputs the record-scoped
assembler could never supply — `open_cases`, `overdue_balance`, overdue
`commitments` — so support/finance/work/product KPIs were permanently gated
"unmet" regardless of what the tenant's data contained. Account KPI
evaluation can now actually evaluate the conditions it exists to detect.

## Proof

- `npx vitest run src/account-context-assembly.test.ts` — 16/16 pass
  (packages/spine-schema)
- `npx vitest run` — 164/164 pass (packages/spine-schema, no regressions)
- `npx vitest run src/canonical/` — 62/62 pass (services/pipeline canonical)
- `npx tsc --noEmit` — clean (services/signals)

## What is covered

- Open escalation cases derived from account-linked tickets (severity-ranked
  count, worst severity, oldest open-case age).
- Overdue balance/days derived from linked invoices, including implicit
  overdue (past due date, not paid).
- Overdue commitments from linked commitment records.
- Renewal date fallback to linked renewal records when the account lacks one.
- Usage trend inputs from ops-metric records.
- Zero-open-cases is a real answer (`case_severity: "none"`, `case_age: 0`)
  so evidence-proven recovery can resolve a signal — closing every case no
  longer leaves inputs absent and blocks resolution forever.
- Staleness is per-domain against the strictest declared maxAge.
- Failed related-record reads → domain coverage `unresolved`, not `unmet`.

## Boundary — what this does NOT prove

- Tenant isolation for related records depends on the tenant-scoped entities
  read; `link_data` has no tenant column and is used only as a candidate-id
  hint layer — a stale or cross-tenant link fails to resolve rather than
  leaking (verified by construction, not by a cross-tenant test).
- Account linkage field matching (`account_id`/`account`/`account_name`/
  `parent_id` in record payloads) depends on what normalizers actually emit;
  payloads lacking account references yield `unmet`, not association by type.
- Related-type list is bounded (`renewal`, `opportunity`, `ticket`,
  `invoice`, `commitment`, `ops_metric`) — sources writing other type names
  do not contribute yet.
- Not deployed; no live trace of a full account evaluation exists yet.
- `freshness_check` / `reconciliation_completed` trigger producers still
  pending — evaluation still fires only on canonical writes.

## Trace

SPINE-CTX → SPINE-KPI → SPINE-SIG
