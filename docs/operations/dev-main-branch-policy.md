# dev/main delivery and v0 working policy

> **Superseded 2026-11-26** by [ADR-2026-11-26-01](../canonical/adr/ADR-2026-11-26-01-consolidation-and-final-state.md), decision 1: `main` is the only long-lived branch; `dev` and `staging` are retired. Kept as history.
>
> **Since 2026-11-26, at the founder's direction:**
> - `dev` is a downstream mirror of `main`. It is moved only by fast-forward to `main`, first to `d21d704a`, the six-application organization.
> - No work lands on `dev`, and it is never force-reset.
> - A push to `dev` still triggers the Vercel Git integration's preview build, per `vercel.json`.
> - `staging` stays retired as history.

Current user direction: 2026-11-03. Supersedes staging-required source promotion
and the temporary main-first V1 exception for new work. It does not remove any
review, CI, production approval or authenticated acceptance requirement.

## Branch roles

- `dev`: integration branch; automatic Vercel Preview deployments.
- `main`: reviewed production-source branch; automatic Vercel Production deployments.
- Existing `staging`: preserve its history, but it is not a deployment branch or
  required new promotion step. Do not delete or reset it.
- Optional feature branches start from current dev and merge into dev. They do
  not automatically deploy. Existing PR #784 can finish in place as the bounded
  transition exception; do not open another branch to implement this policy.

## v0 and one workstream at a time

v0 should select dev directly, or pull latest dev into its existing work before
editing. A v0-generated branch is not automatically authorized to deploy. Verify
v0's actual repository/branch selection in its own connected Git interface;
repository documentation does not configure that external selection.

If any PR is open, do not create a new feature branch or start unrelated feature
work. Continue, repair or reconcile the existing candidate. Do not close or merge
other open PRs without reviewing their unique work. PRs #779 and #781 were already
open when this policy was requested and must be reconciled deliberately.

`bash scripts/branch-guard.sh pre-branch` checks live PR state with gh, fails
closed on lookup errors, refreshes origin and requires clean up-to-date dev with
main included. It is an explicit preflight, not a universal hook for arbitrary
local branch creation. Install/enforce server-side restrictions separately where
supported; this change does not claim to create GitHub rulesets.

`bash scripts/branch-guard.sh work-dev` checks the selected dev includes remote
dev and main. Direct dev work is allowed only under actual repository permissions;
never bypass protected-branch checks or rewrite others' work.

## Promotion and regular synchronization

1. Fetch and inspect `git rev-list --left-right --count origin/main...origin/dev`
   before every work session. Counts mean main-only / dev-only commits, not proof
   that either candidate is release-ready.
2. Land reviewed changes in dev, run affected checks and the final CI gate.
3. Promote dev to main through reviewed PRs. Do not merge failing checks by bypass.
4. After each promotion, bring main back into dev. Use fast-forward when possible;
   otherwise a reviewed main-to-dev merge. Never force-reset dev to main: it may
   contain unique security/authentication changes or concurrent work.
5. Before the next session, repeat the drift check. Preserve exact release SHAs,
   marker/status records and rollback receipts. No cron publisher or automatic
   merge is introduced by this policy.

At inspection, main was 6826b39 and dev dd34c25: dev contained main and had eleven
additional commits, including JWT validation and onboarding fixes. They require
candidate review before production promotion. No remote branch was synchronized
or merged by this setup change.

The connected GitHub tools can update existing PRs but cannot merge PRs, retarget
PR bases, push protected branch refs or configure GitHub rulesets. The handoff is:
review and land the existing setup candidate, incorporate it into dev preserving
those eleven commits, validate dev, promote dev to main, then back-sync main into
dev. Order may use the existing main-target PR as the transition exception, but
never claim both lanes are synchronized until remote trees/history are checked.

## Deployment boundaries

The root branch filter must be exactly:

```json
{ "git": { "deploymentEnabled": { "**": false, "main": true, "dev": true } } }
```

main remains the project's production branch. Dev uses Preview settings, not
Production secrets by default. Existing shared Preview/Production credential
scoping needs separate isolation review before real dev-user writes.

This is automatic Git filtering for candidates containing this configuration.
Older branches may still carry older config. Manual CLI/API/Deploy Hook paths
and promotion require separate source policies and verified-SHA release guards.
This change does not make a universal authorization claim or move custom domains.
The existing production custom domains remain unchanged; `dev.spineworkspace.com`
is not automatically reassigned to the dev branch merely because of its name.

Vercel behavior this policy relies on (platform references, not repo authority):

- [Deploying Git Repositories with Vercel](https://vercel.com/docs/git) — the
  production branch produces Production deployments; every other enabled branch
  produces a Preview deployment with its own generated URL.
- [Deploying GitHub Projects with Vercel](https://vercel.com/docs/git/vercel-for-github)
  — every push to an enabled branch deploys; a newer push on the same branch
  cancels queued builds (`github.autoJobCancellation`); private-repo commits deploy
  only when the commit author is a member of the Vercel team; the Git system
  environment variables (`VERCEL_GIT_COMMIT_REF`, `VERCEL_GIT_COMMIT_SHA`, ...)
  identify the source of each deployment for release evidence.

## Workflow publication boundary

GitHub rejected workflow edits from this integration with
`workflow_file_not_allowed` (HTTP 403). The existing Actions approval workflow
therefore still requires staging lanes and may hold dev → main for manual review.
Apply the supplied workflow patch (including matching tests) through an authorized
maintainer workflow, then verify fresh CI. Until then, the local branch guard and
documentation express the new policy, not a completed automation cutover. No token
rotation or App permission change is requested as a repair for this limitation.
