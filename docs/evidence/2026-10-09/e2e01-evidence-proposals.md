# Evidence-derived Twin proposals

Date: 2026-10-09. Trace: SPINE-TWIN → SPINE-CAP → SPINE-GOV. Risk: L2 product.

Goal: a generic authorized organization's Work should drive the next proposal from
its actual context and routes; production/deployment words should not introduce a
fixed deployment action. Customer Zero receives the same path as every tenant.

## Reproduction and change

Two regression tests failed on existing code: a deployment-named Work with a breached
KPI got deployment.drift.verify instead of work.signal.verify, and an unconnected
tenant's proposed action requested repo.read/infrastructure.inspect despite no bindings.
Removed that keyword/provider inference. Explicit proposed_action records retain
precedence and pass through the same resolver/approval preparation seam. Inferred
actions now always consume deriveEvidenceAction with assembled context and bindings.
The existing deployment-specific fixture now explicitly authors its deployment action;
it continues to verify that explicit actions preserve resolver/approval behavior.

## Verification

- Initial focused run: two expected assertion failures, seven existing tests passed.
- Final focused run: 13 passed across both Twin proposal suites.
- Complete gateway suite: 599 passed, 5 skipped; skipped tests are not proof.
- Architecture boundaries: passed. Gateway TEST Wrangler dry-run: passed; this bundled without deploying.
- Gateway typecheck: 34 errors; normalized diagnostics identical to the recorded baseline.
- Whitespace check passed. Independent whole-branch reviewer found no Critical or Important regression.

GitHub Actions startup failures and local tests are not live E2E evidence.

## Remaining boundary and recovery

No runtime deployment occurred. Vault access remains unavailable: the current
read-only checker reports missing INFISICAL_TOKEN. This session has no callable
Cloudflare/Neon provider tools. Missing-context capability filtering semantics,
manual Work durable persistence, production frontend hosting and authenticated
browser/provider E2E are still open. Execution grants and governance are unchanged.

Recovery: revert this source slice through the feature → dev → staging → main
lanes; live activation requires the E2E-01 gate. Source promotion does not establish
live readiness. Record actual Worker version IDs before any deployment and use the
canonical guarded rollback if deployed behavior regresses.
