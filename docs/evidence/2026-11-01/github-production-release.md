# GitHub Actions production release fallback — 2026-11-01

Status: Proven locally; CI promotion and production publication pending.

## Scope and authority

The founder directed use of newly enabled GitHub Actions to unblock the release
when CircleCI browser access timed out. PR 732 promoted the repaired application
candidate to main at `36dc6bbfd2e0058dc2fbaf8264d43cf3cc010b8c`. This change only
adapts the release runner; it does not change application code or bindings.

The old Actions publishers remain disabled. The legacy frontend workflow deploys
Pages and is not suitable for the current Worker fleet. The manual verification
workflow was enabled and dispatched at the original candidate:
https://github.com/SpineInnovTech/spineworkspace-live/actions/runs/41289888369
It was still queued with no jobs or pending environment approvals at the local
validation checkpoint. Dispatch acceptance does not establish runner availability.

## Implementation

- Add a manual-only workflow using the existing protected `production` environment
  (observed branch policy: main only), fixed production concurrency and explicit
  SHA, target, evidence and confirmation inputs. Dry-run is the default. A validation-only predecessor must
  finish before the protected publishing job can begin; publication repeats
  preflight on the same immutable SHA. Both jobs retain their own artifacts.
- Reuse the complete production executor: build and live preflight before any
  mutation, saved versions/routes, coordinated Web/Marketing activation, reverse
  rollback, live smoke checks, receipts and success-only immutable release tags.
- Validate the GitHub repository, event, main ref and exact expected/workflow/checkout
  SHA. Record GitHub deployment markers and run provenance; preserve CircleCI's
  existing markers when running there.
- Keep an owned disposable PostgreSQL sidecar for local storage proofs. No TEST
  Worker fleet or new production resources are created.

## Validation actually run

- 171 focused Node release/policy tests passed, including manual authorization,
  immutable SHA checks, marker failures, existing rollback behavior and binding checks.
- Shell syntax, deployment policy and `git diff --check` passed.
- Product runtime and authenticated acceptance are not established by these tests.

## Review reconciliation

PR 733 review identified that a single protected job requested approval before
validation. The in-flight promotion was corrected to separate validation and
publication, with `publish.needs: validate` and independent evidence artifacts.
Validation uses repository-level credentials without an environment deployment;
only publication references the protected production environment. This prevents
a successful dry-run from appearing as a successful production deployment. If
credentials exist only in the production environment, repository validation
credentials must be configured before this fallback can run. No secrets were
copied or reconfigured. The 171 focused tests passed again after this correction.

## Rollout, rollback and handoff

The founder subsequently required Marketing to build before Web. The shared
release plan now records `buildServices` separately from activation `services`;
both CI providers use the Marketing → Web frontend build order. Two additional
tests verify the plan and execution of the real shell build loop (173 focused
tests total). Backend dependency and coordinated activation order are retained.

CircleCI API access was recovered using the existing vault credential, without
browser sign-in. Pipeline 376 validated the original PR 732 candidate but was
canceled before publication when the founder corrected the build order. Its
workflow was `eec56868-7999-49f0-8b0a-d637659627fe`; no Workers were changed.
Resume publication with the corrected candidate after CI and promotion.

Promote through feature → dev → staging → main after the final candidate CI gate.
Dispatch `release-production.yml` on main with its exact SHA, evidence for PR 732
and this release-runner change, the five targets
`mcp-connector,mcp-gateway,gateway,web,marketing`, `dry_run=false`, and
`confirm_production=true`. The founder's explicit release request authorizes this
bounded publish. Preserve the existing production environment controls.

Do not run a concurrent CircleCI publisher: its serial group is independent of
GitHub concurrency. The previous handoff states no production run was started.
Inspect saved version and route artifacts on failure; the shared executor rolls
back modified Workers and restores the route snapshot before a release tag exists.
After a successful tag, marker-transport failures require marker reconciliation,
not automatic rollback of a verified release.

Verify active Worker versions, Marketing apex/www and all declared solution doors,
then continue authenticated acceptance separately. Production was not changed at
this checkpoint. Both permanent promotion branches are preserved.

Trace: SPINE-OPS → SPINE-VERIFY → SPINE-UI
