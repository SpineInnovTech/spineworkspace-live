# Main-only Vercel Git deployment setup

**Superseded later on 2026-11-03:** The user expanded the allowed branches to
`dev` and `main`. See `dev-main-policy.md` and the current branch runbook.
The observations below describe the earlier setup, not the final allowlist.

Date: 2026-11-03
Baseline reviewed: `main@6826b39e0a1cd3492d0e472bb96686d6d521c05f`.
Product path: SPINE-OPS → SPINE-SEC → SPINE-VERIFY.

## Intent and architecture boundary

The user requested architecture-aware Vercel setup after asking for main-only
deployments and deployment markers. Preserve the existing project and its
Marketing, Web and private Hono transport services. Cloudflare retains backend
identity validation, membership, tenancy, governance and execution. Product login
is Neon Auth for this release, as documented in the current Services runbook.
No database, domain, backend, authentication-provider or paid-product migration
is included.

The accepted V1 main-first ADR permits this PR to target main. Older branch-guard
and auto-review lane restrictions have not been rewritten as part of this work.

## Source changes

- `git.deploymentEnabled` is exactly `{ "**": false, "main": true }`.
  Vercel's documented matching behavior permits a branch if any matching rule
  is true. The globstar covers slash-named feature and v0 branches; main has an
  explicit enabling rule.
- Update the regression assertion and operational documentation together.
- Service roots, frameworks, bindings, rewrites, package versions, CI gate
  manifest and install configuration remain unchanged.

## Live project observations and bounded setting change

Read-only verification of the existing project found production tracking main,
Node 22, repository-root composition, fork protection, affected-project skipping,
and Vercel Authentication protecting URLs except custom domains. Existing
production environment metadata includes the onboarding signing secret and
managed Notion registration; existence is not proof that values or backend
bindings work. Secret values were not displayed or decrypted.

GitHub deployment records were disabled. With approved project write access,
`gitProviderOptions.createDeployments` was set to `enabled` and read back.
`disableRepositoryDispatchEvents` remains true, and existing consolidated commit
status settings were preserved. This enables future GitHub deployment records;
it does not backfill a source identity or a marker for an existing deployment.

Marketing already computes `NEXT_PUBLIC_SPINE_VERCEL_PREVIEW` in its Next config.
No redundant project variable was added. No environment values were changed.

## Checks actually run

- `node --test scripts/check-deployment-policy.test.mjs scripts/vercel-ci/config.test.mjs scripts/release/github-production.test.mjs`: 16 tests pass.
- `node scripts/check-deployment-policy.mjs`: passes; no GitHub publishing workflow runs on push. This checker does not govern Vercel's Git integration.
- `node --test scripts/check-external-hosting-bindings.test.mjs`: 10 tests pass.
- `node scripts/check-external-hosting-bindings.mjs`: passes on the actual checkout.
- `git diff --check`: passes.
- Strict architecture validation on the unchanged baseline failed R18 for
  retired branding in `apps/web/components/onboarding/layout.tsx`. The setup
  does not modify that file or weaken the check.

The first remote validation attempt exposed an additional hosting guard that
required the old unrestricted boolean `true`. The guard now requires the exact
main-only map and tests reject permissive, missing, malformed and incomplete
filters. No check was bypassed. The actual hosting-policy CLI is run locally
as well as the fixture suite.

Only the declared yaml parser dependency was installed into an isolated local
test directory; no repository dependency or lockfile was changed. Full monorepo
build, typecheck, lint and database-backed CI were not run. No hosted preview was
created, and rendered UI or authenticated backend behavior is not verified here.

## Rollout and remaining gates

1. Review and merge this source PR only after required candidate checks pass.
   Do not merge automatically. Merging main may trigger a production Git build;
   this task itself does not publish or promote a deployment.
2. Reconcile older branches if the branch filter is to govern those candidates;
   a branch carrying older configuration is not controlled by the new file.
3. Audit GitHub required checks, bypasses and production environment protection.
   These live governance settings were not exposed by the connected read tools.
4. Manual CLI/API/Deploy Hook publishing and promotion remain separate controls.
   An Owner can configure deployment-source policies; this source filter alone
   is not proof of universal main-only enforcement.
5. Do not point previews at production credentials without a separately reviewed
   isolation policy. Several existing variables target both Preview and
   Production. Hosted previews permit authenticated bridge writes in current
   source; preview protection is not a data-isolation boundary.
6. The latest existing production deployment is CLI-created with no Git source
   metadata. Verify the exact next candidate SHA, future GitHub marker, backend
   authorization and user journey before claiming release readiness. Current
   main's observed CircleCI status is failure; no CI migration is implied.
7. Preserve domain owners. Existing custom domains are deployment targets and
   were not moved; no production domain cutover was attempted.

The optional CircleCI Vercel-preview job still expects Git deployments fully
disabled and a legacy branch. That already contradicts baseline Git deployment
configuration and is not the current main publisher; modernization needs a
separate reviewed scope, not a weakened guard in this PR.

## Rollback

Revert the source PR to restore the prior Git deployment behavior. That rollback
re-enables automatic deployments from other branches, so it requires deliberate
review. To restore the marker setting alone, set
`gitProviderOptions.createDeployments` back to `disabled` while retaining the
existing dispatch and status options. Neither rollback changes deployed Worker
versions, secrets or domain ownership. No rollback was executed.

## References

- https://vercel.com/docs/project-configuration/git-configuration
- https://vercel.com/docs/git/vercel-for-github
- https://vercel.com/docs/services
