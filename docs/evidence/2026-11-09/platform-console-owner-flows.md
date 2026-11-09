# Platform Console workspace workflows on PR #794

## Baseline CI

The required CircleCI gate passed on `6350ff582` before the feature work
started. Its non-blocking Gateway tests exposed a Node 22.19.0 SQLite
fixture issue. Commit `8bbda684b` corrected the fixture adapter and the
full Gateway suite passed locally on that version. See the
[baseline CircleCI gate](https://app.circleci.com/workflow/c09897c0-aa66-4b35-8bdb-266641ad6150/job/5187a689-fff8-417d-abb8-6791c7db5436)
and [Node 22 fixture evidence](hubspot-nonproduction-runtime.md#node-22-ci-fixture).

## Twin business context

Twin uses the Gateway domain list and an authorized projection profile and
view. The picker shows up to 20 explicitly owned records in the current
workspace. Submitting an objective rechecks the selection and assembles
context under the verified session. The resulting bundle must match the
principal, tenant, workspace, view, and entity. It must carry an unexpired
assembly and a matching source observation. Twin receives bounded,
policy-projected status, numeric, or date fields. The browser cannot submit a
server evidence ID as trusted context.

Chromium verified domain, view, and owned company selection and withheld
same-tenant foreign-workspace and foreign-principal rows. The real Console
request performed fresh assembly against a loopback Gateway fixture.
Withholding the bundle on a second submission removed the prior result.
The fixture had no model provider, so the UI rendered the authorized
selection and the blocked model state without inference.

## Workspace approval queue

The Console reads Govern through Gateway using a verified workspace
administrator's session. Govern matches the plan and decision by tenant,
workspace, actor, and hash. Expired decisions and plans with a dispatch claim
or receipt are excluded. The newest 50 matching decisions are shown, with a
notice when more match.

The cross-service HubSpot fixture prepared an exact plan, read it in Govern's
queue, verified redaction for another admin, and confirmed the row was gone
after dispatch. The grant owner could resume the same Work and read the same
receipt. A second admin could see only a redacted entry. The queue is read-only.
The existing plan review issues approvals, and Govern rejects another actor
at token issuance and execution preflight for personal HubSpot plans.

## Runtime activation

The [hydration follow-up](activation-hydration-test-d1.md) records the Pipeline evidence feed and test D1 verification.

Activation Hub uses Gateway's existing durable run over the activation
migrations `0012` and `0013`. The new source mode requires a tenant-owned
MarketplaceInstallation reference in the verified workspace. It shows the
owner's grants for consent and rechecks them before subsequent operations.
A repeated start operation resolves to one run and a stale step attempt is
rejected. Gateway independently reads the persisted configuration version
and hash and requires current hydration coverage before reporting readiness.

A local SQLite fixture applied the real activation migrations and exercised
the owner handler through a blocked hydration step, resume, and successful
fixture coverage, projection invalidation and independent readback. It also
tested changed grants, revoked connections, cross-workspace denial, and
replacement of lapsed coverage. Chromium verified that the Console could
open the same run after reload, retry hydration, and display readback
evidence. Chromium used a loopback Gateway test double.

The runtime flow applies the settings accepted by the existing activation
owner. Arbitrary Board draft publication and readback require a separate
owner. The deployed Gateway also needs a real hydration evidence feed and
the activation schema and MarketplaceInstallation binding before it can
complete this run. The UI leaves interrupted steps awaiting owner readback
and keeps existing run history available. Run rollback is outside this slice.

## Checks and environment

- Platform Vitest passed 141 tests. Gateway passed 1,190 and Govern passed 50
  on Node 22.19.0. Context Fetch passed 102.
- The Platform build, Platform, Gateway and Govern typechecks, governed
  execution chain, architecture checks, and patch whitespace checks passed.
  Changed-file lint comparison found zero added errors and 48 baseline
  diagnostics in existing Gateway files.
- HubSpot and Nango traffic was fixture-only. All runtime verification ran
  locally. The PR contains source and test changes with no deployment or
  hosted schema or data mutation. Reverting the source commit restores the
  earlier Console and route behavior.
