# Vercel CI validation

Status: Configured in source; remote acceptance pending. CircleCI remains required.

## Task graph

The root `turbo.json` tags package `lint`, `typecheck` and `test` tasks with
`ci`. Existing `^build` dependencies build prerequisites in dependency order.
Only existing package scripts run; missing scripts are not proof of coverage.
These checks fail on errors, including existing debt. They do not reproduce
CircleCI's non-blocking broad lint/typecheck/test signals as false success.

Two root tasks supplement the affected-package graph:

- `test:vercel-ci`: configuration, parity and failure-propagation regressions.
- `ci:release-gate`: all eleven existing CircleCI hard gates, including release
  policy, marketing, configuration fabric, supported builds, architecture,
  governed execution, signals, runtime identity, Web authority and evidence.

The hard-gate manifest is an exact copy of `.circleci/config.yml`'s hard-gate
commands, validated before execution. When CircleCI gate commands change,
reconcile `scripts/vercel-ci/gates.json` in the same reviewed change. Drift
fails closed. Existing known-red build exclusions are retained, not expanded.

The root gate explicitly includes app, package, service, config, script,
infrastructure and migration inputs so cross-workspace changes affect it.
It does not cache release validation. Vercel CI gives that task eight CPUs
(16 GB), with other tasks using default resources. Review usage before retiring
the old runner; both providers may run during this migration.

## Toolchain and bootstrap

Vercel CI requires Turbo 2.11.7 or later; this repository pins 2.11.7 and keeps
pnpm 10.4.1 and Node 22. `vercel.json` declares a frozen-lockfile install and
four bootstrap CPUs. Its service composition and rewrites stay in place.
Automatic Git deployments are enabled only for `dev` (Preview) and `main`
(Production) by the root branch filter.
Other branches still run configured source validation, but do not create automatic
Git preview deployments when they contain this configuration. This does not
authorize manual deployment or production promotion.

The root gate starts the same digest-pinned disposable PostgreSQL image as
CircleCI, binds only 127.0.0.1:5432, waits for readiness and removes it in a
finally block. Docker is required (provided in Vercel CI). No customer database
or Cloudflare/Vercel deployment token is needed. Do not link production secrets
to these validation tasks. Package tests that require credentials must be
reviewed separately; never give untrusted PR tasks production credentials.

## Acceptance and cutover

1. Open the setup PR and inspect Vercel CI for its exact published SHA.
2. If only native command jobs appear, enable repository task-graph CI using
   `vercel ci enable --scope spineinnovtech-4270` from this repository, or the
   team CI setup flow. This is a separate team-level mutation requiring approval.
3. Inspect the latest attempt: tagged package jobs and both root tasks must be
   present. A green run containing a skipped lint script is not acceptance.
4. Resolve failures, including recorded pre-existing debt, without suppressing
   them. Verify disposable database startup and all hard gates remotely.
5. After successful runs on PR and promotion candidates, update GitHub required
   checks to the actual Vercel CI status names. Only then retire CircleCI's
   validation requirement. This PR does not alter branch protection.

Production publication stays manual through the protected release workflows,
with exact candidate, successful CI evidence, credentials, rollback preparation
and live acceptance. `deploy`, `dev` and `clean` are explicitly excluded from
CI selection. Neither task tagging nor `!ci` is a deployment permission model;
production secrets must remain outside automatic validation.

Hosted E2E against the composed Services deployment is not configured here.
The documented per-package `#deployment` resolver requires a project rooted at
that package, while this project is rooted at the monorepo. Do not invent
standalone Web/Marketing deployment dependencies. Existing protected release
smoke/acceptance remains required; a separately verified Services-aware E2E
configuration can follow without changing topology.

## Commands

```sh
pnpm test:vercel-ci
pnpm exec turbo run lint typecheck test ci:release-gate test:vercel-ci --dry=json
pnpm ci:release-gate # requires local Docker; disposable PostgreSQL only
vercel ci list --all-branches --scope spineinnovtech-4270
vercel ci inspect <run> --attempt <number> --json --scope spineinnovtech-4270
```

References: [Vercel CI](https://vercel.com/docs/ci),
[configuration](https://vercel.com/docs/ci/configuration),
[Docker/database testing](https://vercel.com/docs/ci/guides/integration-tests).
