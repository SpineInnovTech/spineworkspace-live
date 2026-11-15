# dev/main delivery policy evidence

Date: 2026-11-03. Supersedes the earlier main-only setup candidate.
Trace: SPINE-OPS → SPINE-SEC → SPINE-VERIFY.

## User direction and work continuity

The user requested merges to dev/main, automatic deployments only from those
branches, no new feature branch while any PR is open, v0 working directly on dev
or pulling dev, and regular branch synchronization. The existing PR #784 and its
same existing branch were reused. No new feature branch was created.

Refreshed main: 6826b39e0a1cd3492d0e472bb96686d6d521c05f.
Refreshed dev: dd34c257bcf9b109a1924281e8f488e55f28e8af.
History comparison: main-only 0, dev-only 11. Dev contains main and additional
authentication/onboarding fixes. No unique work was overwritten. Other open PRs
#779 and #781 were not merged, closed or retargeted without reconciliation.

## Source outcome

- Exact automatic Git allowlist: deny globstar, allow main and dev. Production
  stays main; dev uses Preview. Slash-named feature/v0 branches are denied.
- Hosting and Vercel CI assertions now require that exact map and reject other
  allowed branches, missing dev, permissive booleans and malformed configuration.
- Local branch preflight fails closed when PR state or fetch cannot be verified.
  It requires clean, current dev and blocks when any PR is open. work-dev permits
  continuation of the existing workstream without creating a branch.
- Local review lane selection is feature → dev → main. main → dev back-sync is
  allowed by the local lane guard. Existing approval automation retains its old
  staging lane until the separately supplied workflow patch is applied; it can
  hold dev → main for manual review. Existing safety protections are unchanged.
- A separate patch updates the auto-review lanes and adds branch fixtures to the
  lightweight Build workflow. It was not published: GitHub rejected workflow
  writes with HTTP 403 workflow_file_not_allowed. No workflow changes or matching
  modified workflow assertions are included in the supported PR update.
- Current branch policy, ADR, operating instructions and runbooks specify
  event-driven back-sync after promotion and drift checks before work sessions.
  No schedule, automatic merge, publisher or server ruleset is introduced.

## Verification actually run

`node --test scripts/branch-guard.test.mjs scripts/pr-auto-approval.test.mjs scripts/check-external-hosting-bindings.test.mjs scripts/check-deployment-policy.test.mjs scripts/vercel-ci/config.test.mjs scripts/release/github-production.test.mjs`

The proposed full workflow patch and policy passed 141 tests; including Gateway
regressions passed 145. After removing unpublished workflow changes, the supported
PR candidate was rechecked against the unchanged auto-review workflow. Fixtures use disposable local Git repositories
and mocked gh responses; they do not publish remote branches.

Actual hosting-policy CLI, actual deployment-policy CLI, shell syntax validation
and git diff whitespace checks pass. The yaml parser was reused from an isolated
local test dependency directory; repository dependencies/lockfile are unchanged.

Full monorepo build, lint, typecheck, database CI and runtime acceptance were not
run. The preceding PR head had a failing governed-chain/architecture remote gate;
new remote results must be evaluated on the final published SHA. Do not bypass
CI or call the candidate release-ready based on focused tests.

## Uncompleted platform operations

Connected GitHub tools expose PR publication/update/read but no PR merge, protected
branch ref writes, retargeting, ruleset management or v0 branch-selection changes.
No direct GitHub publication through unsupported credentials/transport was used.
Consequently neither requested merge nor dev/main synchronization was executed.
Those steps require an authorized maintainer or integration with those operations.

No Vercel setting, environment value, secret, domain, data store, deployment,
Cloudflare backend or CI requirement was changed in this follow-up. Existing
GitHub deployment markers remain configured from the prior approved setup.

The source filter takes effect only for candidates carrying it. Older branches
and manual CLI/API/Deploy Hook publishing/promotion require separate enforcement.
The local branch guard is not a universal block on arbitrary local git branch.
v0's actual branch selection and GitHub server protections remain unverified.
The custom dev hostname is not reassigned to Preview by this source change.

## Handoff and rollback

Review the updated PR #784, include its change in dev without losing the eleven
dev-only commits, promote reviewed dev to main, then back-sync main into dev.
The existing main-target PR can be handled as the documented transition exception;
no second feature PR is created to duplicate it. Validate the final candidates,
branch equality/inclusion and exact deployment SHAs after the merges.

Reverting this follow-up restores the preceding main-only candidate. Reverting
the entire PR restores unrestricted Git deployment behavior and older lane guards,
so rollback must be deliberate and reviewed. No force-reset, automated branch
merge or runtime rollback is performed by either source rollback.
