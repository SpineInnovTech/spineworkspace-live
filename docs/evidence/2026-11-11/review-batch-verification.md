# Final local PR 800 review repair batch

The six valid hosted review findings were reproduced and repaired after CircleCI 544 passed `f455164cf`. Independent cross-review found and then verified an additional hydration ordering race. [Machine-readable local evidence](review-batch-verification.json) binds these checks to the reviewed source-file hashes. Fresh exact-head hosted CI remains required for this batch.

| Review finding | Repair / proof |
| --- | --- |
| Signup membership IDs rejected by domain roles | [Canonical-ID and free-plan compatibility](review-compatibility.md): safe decode/encode across BFF/Gateway/Tenants, actual JWT/SQLite owner flow and seven browser groups. |
| Entry-tier `free` plan rejected by Tenants | Same compatibility proof: preserve one-user personal entitlement, deny paid SSO, fail closed for unknown plans. |
| Console approvals bypass domain revocation | [Current authority and post-claim recheck](approval-domain-authority.md), explicit denial UI and truthful unconfirmed-claim handling. |
| Personal and business conversation memory mixed | [Twin repair](twin-pr-review-repairs.md): Personal/unselected memory disabled and fresh business namespace; historic mixed contents excluded. |
| Retained Web Twin contract incompatible | Same Twin proof: real JWT/owner-chain tests, strict request envelopes, stable request identity, exact saved-plan readback and scoped hooks; nine browser groups including domain evidence. |
| Replay acknowledges before hydration repair | [Canonical payload/provenance and versioned atomic handoff](hydration-replay-readiness.md): real local PostgreSQL and SQLite races, plus [read-only migration 0018 publication prerequisite](pipeline-cache-release-prerequisite.md). |

## Combined checks

Final workspace typechecks **117/117**, configured lint **19/19**, strict architecture, evidence and patch checks passed. Existing lint warnings remain; this is not a zero-warning claim.

Full affected suites passed: Gateway **1,630** (5 skipped/11 todo); Platform **728 +43 Node**; Web **4,687**; Intelligence **231**; Tenants **338**; Pipeline **377** (239 optional fixture-gated skips). Govern 145, Capability 298, Hermes 79 and Conformance 91 (15 skips) also passed.

The actual release cohort from the shared CI command produced **346 passing cases in 27 suites**, zero failures/errors/skips, parsed independently as XML. The new migration guard's release/parity tests passed. Fresh task-owned loopback PostgreSQL 18 tests passed 17/17 without skips and were cleaned up. Domain/Twin browser groups reported zero page errors or external browser requests.

All business/provider/model operations remain explicit fixtures. No hosted migration, provider write, customer data operation or application publication was performed by this repair batch. Automatic production publication holds remain separate infrastructure controls from the earlier CI preparation.

## Remaining boundaries

- Migration0018 alone does not certify or repair preexisting unmarked/diverged cache records. Canonical-owner reconciliation and original hydration provenance remain required for those records.
- Explicit domain policies still block executable plans without authoritative domain provenance. Claim-only executions lack a durable refusal outcome and require owner inspection before replacement work.
- Dedicated Personal continuity, canonical record-level domain attribution, global runtime-registry unification and the broader G01–G34 architecture crosswalk remain open. Fixtures do not prove hosted provider/frontend acceptance.
- The prior production schema/binding/operator prerequisites and dependency advisory inventory remain recorded. This batch and CI success are source-readiness evidence, not whole-product or production completion.
