# Spine Workspace daily production release policy (CircleCI)

Status: **candidate, NOT activated**. Date: 2026-10-18. Owner: Platform Engineering.

## Deployment correction — 2026-10-28

The founder selected dev and prod as the active environments and authorized
continuing against the existing production services. A separate TEST Worker
fleet is deliberately retired and must not be recreated as a prerequisite.
Use local/dev validation and required CI on the exact candidate, then verify
production schemas/bindings, capture rollback versions, publish a bounded change
through the protected production lane and verify the live journey. Strict SSL
and authorization boundaries remain required. Git promotion branches are source
review lanes; a staging branch does not require a separate Cloudflare fleet.

Supply `release_candidate_evidence` to CircleCI (`RELEASE_CANDIDATE_EVIDENCE`
inside the executor). The old `test_release_evidence` input is retired. This is
a review reference, not a claim that a remote journey passed. Actual required
checks still run in the production job; missing evidence blocks before network
or deployment commands. The production planner validates explicit prod config
without requiring env.test. Legacy local test configurations may remain for
negative isolation tests. CircleCI accepts only dev/prod deployment requests.

## Decision

- CircleCI executes builds, required checks, production releases and rollbacks.
- GitHub Enterprise remains source control / PR approval; merging to `main` does
  **not** publish to production. Existing PR required checks are retained until
  their CircleCI counterparts have passed and branch protection is migrated.
- Cloudflare Workers are the runtime and deployment target, **not** a separate
  build engine. Disable all Cloudflare Workers Builds push triggers after a
  healthy CircleCI release/rollback has been demonstrated.
- Schedule **daily at the 12:00 AM IST (midnight) window (18:30 UTC)** while stabilizing; move
  to weekly only after traffic data and change-failure rate support it.
- Emergency hotfix and exact-version rollback are human-approved CircleCI modes.
- Zero changed deployable services => no production build or publish.

## Required live CircleCI configuration

1. Verify the connected CircleCI project for
   `SpineInnovTech/spineworkspace-live` and current credit/organization status.
   The repo retired CircleCI on October 9 after exhausted-credit reports.
2. Ensure Project Setup uses `.circleci/config.yml` and GitHub App/OAuth
   integration matching the existing repository. Do not create a competing
   project or duplicate webhook.
3. Create a restricted **`spine-production`** context scoped to this project,
   protected `main`, and authorized release actors. Reuse approved Cloudflare
   credentials already managed for this workflow; no secret rotation here.
   The context requires `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`. A permitted Git release-tag write path is also
   required to persist successful release markers.
4. In Project Settings > Triggers, configure **one CircleCI native schedule**:
   - Pipeline config: `.circleci/config.yml`
   - Branch: `main`
   - Cron: `30 18 * * *` **UTC** (nominal 12:00 AM IST midnight)
   - Parameter: `release_mode=daily`
   - Actor: scheduling system, if compatible with context restrictions.
   CircleCI's native scheduler executes within a time window, so it does not
   guarantee an exact 12:00:00 AM start. Monitor actual start and lag.
5. Do **not** enable the schedule until an initial production-baseline Git tag
   is verified against the actual deployed version inventory. Use an immutable
   `spine-prod-YYYYMMDDTHHMMSSZ-<12-char-SHA>` tag. If no approved tag exists,
   daily execution fails closed instead of guessing from yesterday's commit.
6. Restrict pipeline trigger access: ordinary Git push uses
   `release_mode=ci`, which has no production credentials. Scheduled release
   requires the CircleCI native schedule trigger (`pipeline.trigger.type: schedule`).
   Manual `hotfix` or `rollback` requires approval plus the restricted context.
7. Migrate GitHub branch required checks only after the CircleCI PR check has
   passed for the same SHA. Keep GitHub PR CI until that migration is verified;
   then remove duplicate GitHub build execution (retaining lightweight policy
   and security validation).
8. Audit all Workers (including Web, One Auth, MCP and marketing) for Cloudflare
   Git trigger or deploy-hook routes. The historical eight-binding manifest is
   **not** proof that every live Worker has been disconnected from push builds.

## Daily release gates and evidence

The release planner compares current `main` SHA against the **last successful**
production tag. Shared package/config/lockfile changes conservatively select
every registered target. Unknown backend service changes fail closed pending
inventory updates, never silently skip a new Worker.

The CircleCI production job must pass deployment-policy, architecture, Fabric,
governed-chain, affected-service builds, Wrangler dry-runs, production checks,
and health verification **before** recording an immutable success tag.
The job captures each target's pre-release Cloudflare version ID before the
first mutation and attempts exact-version rollback in reverse order if any
production step or post-release check fails.

**Observability:** CircleCI run number/URL and SHA, planned services, target
account, pre-deploy version IDs, failed gate, health checks, rollback results,
UTC start/finish, and immutable success tags. Production plans and version
snapshots are kept as CircleCI job artifacts. Alert if no scheduled pipeline
arrives, if a pipeline fails, or if rollback leaves any service unhealthy.

## Emergency modes

- **Hotfix:** manually trigger on protected `main` with
  `release_mode=hotfix`, `release_service=<registered service>`, and a
  non-empty `release_reason`. Requires a CircleCI approval job.
- **Rollback:** manually trigger on protected `main` with
  `release_mode=rollback`, `release_service=<service>`,
  `rollback_version_id=<verified Cloudflare version UUID>`, and a reason.
  Requires a CircleCI approval job; never choose a version implicitly.
- One production serial group covers daily, hotfix, and rollback jobs to avoid
  simultaneous mutation of the same Worker fleet.

## Activation/verification record

- [ ] CircleCI project/credits confirmed and config validated by CircleCI CLI.
- [ ] PR CI success on a representative SHA; Github required checks preserved.
- [ ] Exact baseline tag reconciled with live per-Worker versions.
- [ ] Exact-candidate local/dev signup/onboarding/MCP/Fabric/Workbench tests,
      cross-tenant denial proof, CI and production dry-runs pass. Record fixture
      boundaries; complete real production acceptance after the bounded rollout.
- [ ] Cloudflare build triggers and competing deploy workflows inventoried.
- [ ] Restricted production context and CircleCI schedule created.
- [ ] One scheduled release or no-op proven with CircleCI run ID.
- [ ] Exact production rollback versions and frontend route snapshots are
      recorded; rollback recovery checks pass locally before publication.
- [ ] Production rollback ownership/on-call and missed-schedule alarm verified.

The source change alone **does not** activate CircleCI or disable live Cloudflare
deployments. Do not claim live cutover complete before these checks are green.

## External CI status integration finding (2026-10-18)

GitHub commit-status inspection on the release PR surfaced numerous historical
Vercel status contexts, including integratewise legacy projects and projects
whose current deployments are blocked or pending. The connected Vercel account
returned no projects for this exact Git repository, so those statuses may
belong to other Vercel teams/accounts. **Do not delete another team's projects
or installed app** to silence checks. Identify ownership and remove this
repository from their Git integrations with the appropriate admin before
claiming CircleCI is the exclusive live build path. Keep a read-only snapshot
of existing required checks first to avoid making PRs unmergeable.
