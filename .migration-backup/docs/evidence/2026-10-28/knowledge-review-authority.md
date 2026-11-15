# Knowledge review authority and truthful processing state

Date: 2026-10-28. Status: **Proven locally** for the decision and routing repairs. Production and functional memory consolidation remain **Blocked**. No live database, Worker, queue, model or customer action was changed.

## Defects and correction

The two triage PATCH aliases trusted caller identity headers and used different update implementations. One could overwrite a concurrent discard; the Gateway-reached alias used a Date value unsupported by D1 and treated `UPDATE RETURNING` through the shim as though it returned rows. Approval could persist even when queue submission failed, leaving an ambiguous error and retry behavior.

Both aliases now call `services/knowledge/src/triage-decision.ts`. The handler requires a private Gateway assertion, current operational membership, an existing workspace in that tenant and verified ownership of the underlying conversation. Roles supplied in headers grant nothing. Only owner-held `ai_conversation` sources with complete provenance and valid retention are supported; other source types or unknown ownership fail closed. Managed secret bindings and ordinary secret strings are supported, with retrieval failures denied.

The current producer stores triage tenant ownership in JSON metadata. The repair uses that existing contract with guarded JSON extraction; it does not invent a `tenant_id` column or silently apply a schema. The underlying conversation is independently checked against its tenant, user, status and expiry.

A single conditional D1 update checks the original status, content, metadata and update time, and rechecks live membership, workspace and source eligibility. Competing decisions have one winner; a stale approval cannot resurrect a discard. Approval, discard and defer retain distinct audit fields. The handler uses scalar timestamps and D1's row-returning API. Supplied review revisions are checked; clients that omit a revision retain compatibility, so edits completed before their request starts are not claimed to be detected.

Gateway resolves workspace scope for this mutation even without a caller workspace header. It overwrites private hop assertions after authentication, rejects conflicting principal/tenant selections, and refuses to forward a decision without the configured assertion. The new Gateway routing suite is part of the required runtime gate.

Saved source consent is distinct from organizational publication and memory processing. Responses report queue submission as `submitted`, `submission_failed`, `unavailable` or `not_requested`, with durable delivery and completion explicitly false. Retries do not resend an already approved item. The manual `/v1/triage/run` bypass now returns `503 MEMORY_CONSOLIDATION_UNAVAILABLE` before database, model or queue calls; it cannot directly copy owner-approved private input into organizational memory. The existing unavailable queue consumer remains unchanged.

## Validation and limits

Pinned Node 22.19.0 and pnpm 10.4.1. Eleven authority environment variables were removed. New suites block external fetch and use actual Worker handlers, actual Gateway routing and in-memory SQLite. Identity, queue and service responses are fixtures. The triage fixture represents the existing caller/producer column contract; it is explicitly not proof of an applied canonical D1 migration.

| Check | Result | Artifact under `/workspace/artifacts/production-readiness/` |
| --- | --- | --- |
| New regressions on unchanged source | 48 failed, 6 passed | `knowledge-review-baseline-final.log` |
| Final full Knowledge suite | 80 passed, including 46 new decision/manual-path cases | `knowledge-review-runtime-final.log` |
| New Gateway forwarding suite | 8 passed | `knowledge-review-gateway-focused.log` and final runtime log |
| Full Gateway suite | 893 passed, 5 existing live skips | `knowledge-review-gateway-full.log` |
| Final runtime gate | 280 passed; eight service typechecks passed | `knowledge-review-runtime-final.log` |
| Actual Gateway/Knowledge TEST bundles | Passed; no upload | `knowledge-review-bundles.log`, `knowledge-review-final-bundle.log` |

The 280 runtime cases include Knowledge 80, Continuity 48, Agent Runtime 24, seven Node tests and Gateway 121; these overlap the standalone suites and must not be added again. Concurrency and mutation hooks exercise SQLite filtering/updates rather than mocked success rows. Tests cover wrong/relinked/revoked identities, unknown roles, different tenants/workspaces/owners, deleted/expired sources, malformed metadata, concurrent content and authority changes, duplicate approval, approval revocation, queue failure and managed-secret failure.

Initial local checks caught a missing exported return-type annotation and test assumptions that conflicted with the Gateway's existing principal/tenant rejection and 409 workspace contract. The corrected tests assert those denials and zero forwarding. The first external baseline run had an incorrect Cloudflare stub path and executed no tests; its log is retained as `knowledge-review-baseline-harness-error.log`. Only the final baseline run supplies defect counts. The full Gateway run preceded the final Knowledge-only manual-path closure; the final runtime and Knowledge bundle include that closure. No browser or live provider acceptance is inferred.

## Remaining gates

1. Verify/apply the reviewed operational triage schema and pair Gateway/Knowledge private assertion values through the protected deployment lane. Only a historical PostgreSQL triage schema was found; it is not a canonical D1 migration or proof that deployed tables/approval columns exist. Missing schema or assertion returns unavailable.
2. Add a transactional approval outbox, delivery status and governed replay. Queue failure is now truthful but a saved approval still has no durable delivery retry; a crash between update and enqueue remains unresolved.
3. Implement authorized, idempotent consolidation with current source consent, approval revision, retention and personal/organizational scope checks at consumption. Require admitted intelligence/model routes and a separate governed organizational output decision. Do not turn source consent into publication permission.
4. Complete source production, private read-route authority, deletion/retention handling and operator replay before activation. Existing source extraction/shim wiring and other Knowledge routes are outside these two decision aliases.
5. Finish the isolated TEST fleet and actual user journey: useful context, host proposal/approval, independently verified provider outcome, canonical refresh and return/resume. All 13 domains remain in scope; the user chooses the live acceptance workspace/domain.

## Rollback

Preserve stored review revisions and audit metadata. Do not reopen raw-header approval, unconditional updates or the ungoverned manual processor. A forward fix should retain ownership and conflict checks. There were no remote effects to roll back in this change.
