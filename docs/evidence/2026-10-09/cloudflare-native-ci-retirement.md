# CircleCI source retirement and Cloudflare build preparation

Date: 2026-10-09. Trace: SPINE-OPS → E2E-01. Risk: L3 release policy.

Authorization: user explicitly instructed removal of CircleCI bindings and direct
Cloudflare integration. This supersedes the earlier ADR retirement wait condition
for this repository only. Commit/push and proper-lane integration are authorized
by the earlier instruction to commit and merge every work to dev and main.

## Source change

Removed six `.circleci/` files and fourteen `scripts/circleci/` helpers. Added the
seven-worker native build specification, validator, regression tests and backend
build-time validation. Updated current deployment runbooks and ADR. Historical
CircleCI evidence remains. No secret was printed, copied, rotated or deleted.
No application runtime, database, DNS or live provider settings changed.

## Validation

- `node --test scripts/check-cloudflare-build-bindings.test.mjs scripts/cloudflare-workers-build.test.mjs scripts/check-deployment-policy.test.mjs`: 15 passed.
- `pnpm run check:cloudflare-build-bindings`: seven source bindings match explicit Wrangler environments and repository toolchain pins.
- `pnpm run check:deployment-policy`: passed.
- `bash -n scripts/cloudflare-workers-build.sh`: passed.
- `git diff --check`: passed.

Regression coverage rejects production activation on push, incorrect branches,
missing dependency triggers, missing worker records, revived CircleCI configuration,
service-test failures and implicit environment fallback. These are local checks;
no native Cloudflare job has run in this session. The web TEST build command is an
existing repository script and has not been executed for this retirement change.
Earlier backend dry-run evidence is documented separately, not rerun evidence.

## External blockers and release boundary

Current tool inventory exposes no Cloudflare tools. `wrangler whoami`, with the
repository-prescribed removal of the ambient API token, reports unauthenticated.
GitHub webhook list returns HTTP 403, "Resource not accessible by integration".
Neither the CircleCI project nor GitHub app/webhooks were remotely disconnected.
Cloudflare dashboard connections and protected-branch check settings are unchanged.
The manifest is project-owned documentation with validation, not an automatic
Cloudflare import or live binding API. This does not establish production readiness.

This change affects CI source and documentation, with no journey/runtime behavior
change. The AGENTS journey-specific staging→main live-verification requirement is
not applicable to this CI-only change; the earlier waiver is not represented as a
new runtime certification. GitHub Actions startup failures remain no-test outcomes.

## Rollout and rollback

Follow `docs/operations/cloudflare-native-ci-cutover.md`: verify account and existing
connections, apply exact settings, run TEST pipelines and capture version/build IDs,
then prove E2E-01 and rollback before production activation. Remote access is a
prerequisite. Revert this source commit through the branch lanes if needed; do not
automatically restore the external CircleCI integration. Before live publication,
record healthy Worker versions and restore them through guarded rollback on failure.
Production upload commands do not activate versions.
