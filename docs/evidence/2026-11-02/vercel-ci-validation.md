# Vercel CI validation configuration

Status: Proven locally (configuration and runner regressions); remote gate acceptance Pending.
Trace: SPINE-OPS → SPINE-VERIFY.

## Goal / continuity

The user requested full Vercel CI configuration after inspection found native
command runs with successful typecheck, skipped lint and no run for the release
SHA. This is a validation migration, not production deployment authorization.
The feature starts from dev at ca3d01f (which now includes Speed Insights
installation via #774); this work does not mount or enable Speed Insights.

## Changes and boundaries

- Pin Turbo 2.11.7 (documented Vercel CI minimum); generate the pnpm lockfile
  using pnpm, retain pnpm 10.4.1/Node 22. Turbo adds its managed agent guidance
  block to AGENTS.md; retain it as directed by the installed tool.
- Tag existing package lint/typecheck/test scripts. Preserve build dependencies.
  Missing scripts are not manufactured. Errors propagate, including pre-existing
  debt previously represented as non-blocking broad CircleCI signals.
- Add a noncached root release gate with cross-workspace inputs and all eleven
  CircleCI hard gates, checked against the existing CircleCI configuration for
  exact command parity. Retain the same build exclusions. Configuration tests
  also run as their own tagged root task.
- Require a digest-pinned disposable local PostgreSQL container, readiness and
  cleanup. Never use a remote/customer database or deploy credential fallback.
- Frozen install with four bootstrap CPUs; root release validation receives
  eight CPUs. Keep service composition, rewrites, Git deployment setting,
  CircleCI jobs, protected release workflow and branch protection unchanged.

## Local checks

- 42 Node tests pass covering CI config, all required CircleCI gate contracts,
  deployment policy, runtime and Web authority command contracts.
- Tagged root configuration-test task executes through Turbo successfully.
- Full Turbo task-graph dry run parses successfully with the upgraded Turbo.
- Changed JavaScript lint, frozen install, architecture boundary checker,
  MCP registry and profile projection checks pass.
- `git diff --check` passes.

## Unverified / next action

Docker is not installed in this coding sandbox, so real PostgreSQL startup and
all eleven full gates have not run here. Startup/readiness/failure propagation
and cleanup are tested using an injected process runner; this is not a database
integration result. The full repository lint/typecheck/test graph is configured,
not asserted green. CI must expose existing failures honestly.

Publish the PR, inspect the exact published SHA and confirm task-graph CI is
enabled (native command checks alone are insufficient). Repository activation
and GitHub required-check cutover are separate control-plane actions; do not
remove CircleCI until Vercel coverage passes. Live Services-aware E2E remains
in protected release acceptance, not a fabricated per-package deployment task.
See docs/operations/vercel-ci.md for acceptance, commands and references.

The branch guard still cannot validate main in the shallow feature checkout;
no permanent branches are modified. No secrets, production databases, Workers,
project environments or deployed domains were changed.
