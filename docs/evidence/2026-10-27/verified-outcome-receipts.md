# Verified outcome receipts

2026-10-27. Base: dev8f18c12a5ced5360fe379d3120315a01c21282c5.

The action-audit route previously treated authorized/success status or an executed-looking audit event as reconciled. It now requires a successful run with an explicit persisted closure: canonical evidence ID, reconciled verification state, reconciliation ID, valid verified timestamp and matching nonzero expected/observed counts. Malformed and historical receipts stay unverified. Audit IDs resolve only Workbench event plan references; run reads remain tenant-scoped and deterministically choose the newest attempt.

After verification/canonical reconciliation, the existing action_runs.result stores a bounded server-built closure separately from the earlier provider acknowledgement. Both closure helpers return verification_pending when an observation matches but canonical reconciliation is unavailable. Proposal compare-and-set/idempotency is unchanged.

Validation under Node22.19/pnpm10.4.1:34 receipt/capability tests,6 governed-route integration tests,7 adjacent Pipeline/Spine integration tests,2 Next BFF proofs; Gateway TypeScript,strict architecture and diff checks. Independent review found no blocker. New checks cover receipt readback after success, false receipts after missing canonical storage, duplicate approval/single dispatch, foreign-tenant receipt denial, invalid evidence and noncompleted run statuses. The in-memory harness now actually retains action runs and enforces pending→approved→executed transitions instead of ignoring those writes.

These tests substitute provider execution and canonical storage. They prove receipt/state handling, not independent real provider outcomes. Reporter-supplied evidence trust, source field/provenance verification, Connector/Loader execution and S5 admission remain separate release blockers. Existing best-effort secondary-ledger writes may fail: in that case a valid immediate canonical outcome can have an unverified receipt; the receipt fails closed rather than inferring success.

No deployment, migrations, live database writes or provider actions. Rollback is a reviewed revert; do not restore false verification as a release workaround.
