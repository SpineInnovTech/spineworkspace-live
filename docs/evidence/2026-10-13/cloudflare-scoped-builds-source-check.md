# Cloudflare Workers Builds source-level checks — 2026-10-13

PR: https://github.com/SpineInnovLabs/spineworkspace-live/pull/451

## Verified in an isolated JavaScript V8 harness

Read the exact GitHub PR source (`scripts/check-cloudflare-build-bindings.mjs`,
`scripts/check-event-driven-worker-config.mjs` and
`config/deployments/cloudflare-workers-builds.json`). Executed the **unmodified
`validateBindings` and cron-validation function bodies** against these inputs:

| Case | Result |
|---|---|
| All 11 configured build bindings, original manifest | 0 validation errors |
| Legacy `integratewise-*` Worker substitution | Denied |
| Broad `packages/*` rebuild trigger | Denied |
| Wrong branch for TEST | Denied |
| Non-event GitHub build trigger | Denied |
| Active production deploy command instead of inactive upload | Denied |
| Commented-out Worker cron declaration | Ignored |
| Active TOML cron declaration | Denied |
| Multiline TOML cron declaration | Denied |
| Active JSONC cron declaration | Denied |

These are **source-level contract checks only**. This harness did NOT execute
`node --test`, Vitest, TypeScript, `pnpm`, Wrangler, Cloudflare Builds or
deployment health probes. The complete `workspaceDependencyPaths` function
requires actual repository filesystem traversal and is **not exercised** in this
isolated harness. The authored Node/Vitest tests in the PR remain unexecuted
and must be run in a trusted build environment.

## Actual Cloudflare status

- No Cloudflare API connector is callable in this chat.
- The browser automation profile has **no authenticated Cloudflare site**, even
  though the user has Cloudflare open in the separate in-app browser.
- Therefore no Worker GitHub integration, dashboard watch path, TEST deployment,
  runtime binding or Cloudflare build ID is verified.
- GitHub Actions for PR #451 reports `startup_failure` without jobs. Vercel
  checks are unrelated to native Cloudflare TEST readiness.
- Cloudflare native watch paths bypass filtering for empty, 3,000+ file,
  or 20+ commit pushes, so they do **not** guarantee no unrelated builds
  for all possible pushes.

## Pending TEST gates

1. Cloudflare authentication and read-only live inventory.
2. Run Node/Vitest/TypeScript/manifest closure tests in native build environment.
3. Connect verified existing TEST Workers using exact `dev` branch and per-Worker watch paths.
4. Confirm positive relevant-file and negative unrelated-file build behavior, worker IDs,
   route bindings, queues, provider events, and rollback.
5. Prove provider/host change → authorized tenant-bound enqueue → sync → readback/reconcile
   before connector-sync polling removal is promoted. Keep production untouched.
