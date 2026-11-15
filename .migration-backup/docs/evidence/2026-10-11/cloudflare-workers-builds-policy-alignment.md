# Cloudflare Workers Builds policy alignment — 2026-10-11

**Scope:** repository configuration only; `dev` branch. No Cloudflare dashboard, production Worker, DNS, webhook, repository required-check, or secret changes.

Founder policy: Cloudflare Workers Builds is the primary CI/CD engine. Cloudflare Pipelines / Basin Pipelines are data-ingestion services, not build CI. CircleCI source configuration was retired on 2026-10-09.

## Changes

- Remove obsolete `.circleci/**` build-trigger paths from all eight native Worker bindings. Keep an explicit fail-fast guard against reintroducing CircleCI configuration and paths.
- Enforce **inactive upload** for production OpenNext Web Worker: `opennextjs-cloudflare upload --env prod`. TEST Web retains `deploy --env test`.
- Align the native binding validator, regression tests, operational runbooks and GitHub check interpretation with the current eight-worker inventory.

## Static checks

- 8 binding entries: gateway/context-fetch/pipeline/web × TEST/prod.
- TEST branch `dev`, prod branch `main`; root directory `.`.
- No `.circleci/**` watcher; all shared dependency watchers remain.
- Every prod deploy command is an inactive `upload` action.

**Not verified:** Cloudflare dashboard Git integrations or build executions, TEST deployments, release tests/typecheck, remote CircleCI project disconnect, GitHub required-check cleanup, or any main/production promotion. The Workers Builds manifest is an operational settings specification, not a Cloudflare-native import file.

**Release gate:** Cloudflare Workers Builds must actually execute scoped tests and produce build/version IDs before the consolidated `dev` tree can be promoted. Keep manual human-governed production activation.
