# On-demand production releases (CircleCI)

**Hosted fleet close-out, 2026-11-11:** Production is the only hosted Worker
fleet. Do not recreate TEST or remote dev Workers, and do not create non-production
Cloudflare credentials for CircleCI. `deploy_environment=dev` runs dry-run validation
only; `publish-dev.mjs` refuses live publication. The read-only access preflight
(`scripts/validate/check-release-target-access.mjs`, Secrets Vault `release-preflight`)
verifies the production release targets, their bound resources and vault keys.
Pre-production evidence is fixtures, CI and Vercel Preview on `dev`; hosted
acceptance happens after the held, reversible production release. See
[evidence](../evidence/2026-11-11/cloud-agent-infra-access.md).

**Source-lane correction, 2026-11-03:** New source promotion is dev → main,
with main → dev back-sync after each promotion and before new sessions.
Staging-required references below are historical; protected production
publication, exact SHA evidence and all safety gates remain unchanged.
See [current branch policy](dev-main-branch-policy.md).

**GitHub fallback, 2026-11-01:** The founder authorized newly enabled GitHub Actions
when CircleCI sign-in blocks publication. `release-production.yml` runs the same
production executor through the protected main-only `production` environment.
Supply the exact main SHA, candidate evidence, explicit target list and production
confirmation; dry-run defaults to true. All builds, live resource checks, saved
rollback versions/routes, paired frontend activation, receipts and success-only
tags remain required. GitHub deployment markers replace CircleCI markers on that
runner. Never start publishers on both providers concurrently: their concurrency
controls are independent. Legacy Pages workflows are not the Worker release path.

Founder decision, 2026-10-28: replace the midnight-only publisher with an on-demand release. This document supersedes its former daily schedule policy. Source configuration does not establish live activation.

The founder subsequently directed the remaining repairs to be completed as one
local batch with combined validation, one final integration into `dev`, and one
push. Individual fixes must not create individual CircleCI runs. Continue the
existing promotion train only after the integrated candidate is ready.

## Validation and release

- Pushes and PRs run `ci/circleci: gate`, including `dev`, `staging` and `main`. Ordinary pushes cannot publish.
- Promote reviewed source through feature → dev → staging → main. Staging is a source review lane, not a separate Worker fleet. Production verification uses the existing services; do not recreate TEST Workers.
- Trigger the existing CircleCI project on protected `main`, with `release_mode=release`, `release_services=web,marketing`, and `release_candidate_evidence` pointing to the exact candidate's review and validation.
- The default `dry_run=true` runs validation only. Set `dry_run=false` for a release: production validation finishes before the `approve-production` hold, then publication repeats the required checks on the same immutable SHA.
- Explicit targets must be registered services. Web and Marketing are a pair; foundational backends deploy before consumers, then Web before Marketing. Other bounded backend releases use explicit target lists.
- All publishers and rollbacks share the production serial group and restricted `spine-production` context. Preserve tenant isolation, governed execution, secret protection and Strict SSL.

## Activate the replacement

1. Confirm the project's config is `.circleci/config.yml`, and resolve the current failed gate from its job logs. Do not weaken assertions to make a release green.
2. Keep the existing GitHub integration and protected production context. Do not create a competing CircleCI project or rotate working credentials.
3. Run on-demand validation with the candidate evidence. The production Web must have its vault-backed `IW_ONBOARDING_SECRET` binding; development signing fallback is forbidden.
4. Inspect CircleCI Project Settings → Triggers (or the project schedules API). Disable only this repository's former midnight production schedule, nominally `30 18 * * *` UTC, `main`, `release_mode=daily`. Leave unrelated maintenance schedules unchanged. Record its identifier and disabled state. The new config rejects scheduled publication.
5. Complete one approved on-demand release and record its run URL, commit, versions and route inventory. Disable competing Cloudflare Workers Builds push publishers only after ownership and the replacement are verified.

CircleCI API CONNECT requests currently receive HTTP 403 from this execution environment. The vault credential resolves, but this transport failure prevents inspection of job logs, dispatch and schedule settings here. It is not evidence of an expired token or of a disabled live schedule. GitHub commit statuses remain observable.

## Frontend release and recovery

Build and dry-run Marketing before Web (founder correction, 2026-11-01).
The release plan records this build order separately from activation order.

Build and dry-run both production artifacts first. Capture active Worker versions and custom-domain ownership before mutation. Upload both versions without changing routes; activate compatible code, then explicitly transfer the declared solution domains to Marketing. RevOps is created only if its DNS is free of conflicting records. Verify every canonical domain and alias after the handoff.

Marketing owns apex/www and solution pages. Web owns workspace/authentication/onboarding surfaces. Gateway retains OAuth. Custom-domain ownership is independent of Worker versions: rollback restores both exact versions and the saved domain snapshot, including removal of newly created routes. Keep route and release receipts as CircleCI artifacts.

A `spine-release-<UTC>-<SHA>` tag identifies the receipt's explicit targets. It never claims an entire fleet baseline or advances an undeployed service. No invented baseline is needed for an explicit release. Hotfix and exact-version rollback remain protected modes.

## Acceptance

Source promotion and live acceptance occur in order: affected local checks and
the final candidate CI, source promotion, approved production publication with
exact schema/binding checks and rollback capture, then live entry and real user
journey verification. `main` is an approved source candidate, not evidence that
those bits are serving production. This resolves the obsolete requirement for a
pre-main `live-verification` run under production-only delivery.

Manual `verification_scope=candidate-fixtures` invokes the explicit nested
Playwright configuration and existing local full-stack proofs. Manual
`verification_scope=production-entry-smoke` checks public HTTPS entry only.
Selecting verification excludes publishing workflows, including when other
pipeline parameters are supplied. Neither verification scope establishes a real
authenticated user outcome. The retained GitHub workflow offers the same scopes
when Actions is available; CircleCI remains the active runner.

Required local/CI checks cover architecture, Fabric, governed execution, affected builds, authentication, membership and all-domain entry. Capture desktop/mobile screenshots against the approved preview. Keep mocked/seeded proofs distinct from live acceptance.

A frontend release is complete only after live versions, HTTPS, custom-domain owners and public entry match the candidate. Full go-live separately requires a real user journey from marketing entry through Neon Auth signup, email OTP verification, platform session exchange, verified tenant/workspace membership and landing. Host consent and capability grants must be verified separately before invocation; discovery alone does not authorize tool, MCP server or plugin calls. The journey then requires a human-approved proposal, execution through a supported authorized connection, independent outcome readback, and return/resume in the user-selected workspace. Health endpoints and local tests do not establish those outcomes.
