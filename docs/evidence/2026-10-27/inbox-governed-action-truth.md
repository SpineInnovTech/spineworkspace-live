# Inbox governed action truth

Date: 2026-10-27. Baseline: baf8e6570721983e473529abf9468e4e1c6503d5. Status: Proven locally; source proposal wiring remains Pending.

Inbox previously invented email.send inputs, recipient and Work identity from prose, skipped approval-token acquisition and could label accepted/unverified responses complete. It now accepts only a validated explicit governance_prepare descriptor, requires a nonblank source proposal-version idempotency key, and forwards exact capability/input/effects/real optional IDs. Ordinary prose remains informational. Authorized signal mapping preserves valid descriptors without manufacturing them.

Review shows the normalized server plan. Unknown/mismatched/denied decisions cannot run. Approval-required actions obtain a token for the same plan/decision before dispatch. HTTP202 or incomplete/unreconciled execution remains pending. Completion requires strict receipt verification, matching receipt ID and verified reconciliation; verification retries do not redispatch. Selected-item/descriptor keys reset stale plans, unmounted components stop late execution chains, and synchronous duplicate guards cover rapid clicks.

## Proof

- Node 22.19.0, pnpm 10.4.1; DATABASE_URL unset. 87 frontend parser/mapper/BFF/UI tests passed and web TypeScript passed.
- One additional integration test uses real capability preparation, new plan/decision/approval tokens, real D1 replay/idempotency stores over in-memory SQLite, and a fixture provider adapter. Across two fresh plans with one proposal key, only one dispatch occurs; the second is rejected duplicate_execution. Capability TypeScript passed. Total: 88 unique focused tests.
- All 31 architecture checks and git diff --check passed. Independent review identified the remount duplication risk; required canonical retry identity and accepted/lost-response remount tests close it. Initial validation found a missing-key fixture, ambiguous Close selector and TypeScript optional-property narrowing; all corrected before the final checks.
- Logs: /workspace/artifacts/release-consolidation/inbox-action-tests-final.log, inbox-action-types-final.log, inbox-idempotency-{test,types}.log and inbox-action-architecture-final.log. The permanent cross-plan regression is packages/capability/src/inbox-idempotency.integration.test.ts.
- Broader final validation: governed-chain 953 passed with 139 existing skips (15 tasks, none cached); full-stack wiring 93 passed with local provider/canonical fixtures. Evidence checker still reports the same 20 pre-existing traceability/missing-reference issues; none is a newly added evidence artifact. Logs: final-governed-chain.log, final-full-stack-wiring.log and final-evidence-check.log in the same artifact directory.

## Remaining product gates

No inspected real Inbox source currently supplies the structured proposal. Messages therefore remain read-only until real Work/proposal associations and approved effects are wired. Pending-outcome polling and durable resume remain open; HTTP202 is explicitly pending. The local operational-email view/query mismatch and swallowed read failures remain a data-read blocker. No live provider action, deployment or production acceptance is claimed.

Rollout: validate actual source descriptors, approval authority, provider outcome/readback and resume in TEST before production. Source rollback needs no migration, but the old fabricated action and completion claims are not an acceptable release fallback. Trace: SPINE-UI → SPINE-GOV → SPINE-EXEC → SPINE-VERIFY.
