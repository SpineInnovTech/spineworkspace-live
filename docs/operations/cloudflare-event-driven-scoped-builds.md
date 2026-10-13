# Cloudflare native GitHub builds — event-only / per-Worker scope (2026-10-13)

Repository: `SpineInnovLabs/spineworkspace-live`. Account: `a1bbbb12a32cdbb68dd170b09fe8b5f3`.
**No production activation, Worker deletion, secrets changes or legacy binding swaps in this change.**

## Canonical deployment policy

1. Build source events = authenticated GitHub pushes only; `dev` deploys to TEST and `main` uploads **inactive** production versions. No CI cron/polling.
2. Each **existing** Worker gets an independent Workers Builds connection to this monorepo. Dashboard root directory `.`, Node 22, pnpm 10.4.1.
3. Copy exact build/deploy commands and **Build watch paths → Include paths** from `config/deployments/cloudflare-workers-builds.json`. Set Exclude paths empty, and **never leave the default include `*`**. The manifest is an operator specification, **not imported automatically** into Cloudflare.
4. Watch the service directory, transitive workspace dependency directories, required shared configuration, build helper files and root package/lock files. Cloudflare wildcard `*` matches nested paths. Changes only to another service or its unrelated package should skip this Worker. Shared lockfiles or build helpers can legitimately affect multiple Workers.
5. Cloudflare may bypass watch paths on a push with **0 changes**, **3,000+ changed files**, or **20+ commits**. Therefore native filters are *not* an absolute guarantee that an unrelated huge push never starts a build. Review the build logs and keep production inactive. Exact zero-unrelated-build enforcement beyond these exceptions would require an additional trusted GitHub-diff gate.
6. Global runtime cron polling is disallowed in selected Workers by `scripts/check-event-driven-worker-config.mjs`. Use authenticated provider webhooks, host-change events, queues, and worker-to-worker dispatch. A customer-requested future **calendar/scheduled task** still needs a due-time wakeup such as a bounded Durable Object alarm: it is distinct from automatic infrastructure polling and must honor tenant authorization and idempotency.
7. Connection success alone is not S5 authorization success. Keep approval, trusted actor scope, tenant isolation and E2E UAT independent deployment gates.

## First eligible existing Workers (source spec: 11)

| Test/production | Worker | Branch | Publish policy |
|---|---|---|---|
| TEST | `gateway-test` | `dev` | deploy after TEST checks |
| TEST | `context-fetch-test` | `dev` | deploy after TEST checks |
| TEST | `pipeline-test` | `dev` | deploy after TEST checks |
| TEST | `spineworkspace-web-test` | `dev` | deploy after TEST checks |
| TEST | `connector-test` | `dev` | deploy after TEST checks |
| TEST | `mcp-connector-test` | `dev` | deploy after TEST checks |
| PROD | `spineworkspace-gateway` | `main` | upload inactive |
| PROD | `spineworkspace-context-fetch` | `main` | upload inactive |
| PROD | `spineworkspace-pipeline` | `main` | upload inactive |
| PROD | `spineworkspace-web` | `main` | upload inactive |
| PROD | `spineworkspace-connector` | `main` | upload inactive |

### Not automatically enrolled

- **Never bind `integratewise-*` Workers.** Older workers stay live until per-worker inbound bindings, routes, queue consumers, DOs and traffic are read-only audited and switched with proof.
- `gateway-test` has known October 5 live dependencies on `integratewise-hermes-test` and `integratewise-signals-test`; repo TEST Wrangler also retains legacy integration-management routing. These are **blocking legacy cutover work**, not permission to rename blindly.
- `spineworkspace-mcp-connector` is the base/dev Wrangler name; named TEST = `mcp-connector-test`. Named PROD = `mcp-connector-prod`, which was **not present** in the dated inventory. Do not create a duplicate or auto-connect it before checking live.
- `connector-sync-test` uses package name `spineworkspace-hubspot-sync`, not `@spineworkspace/connector-sync`. Its source now retires the hourly global alarm in favor of queue events, but a native build binding and actual event producer proofs are required before deploying. Do not switch TEST until provider/host change → tenant-scoped enqueue → sync/readback/reconcile is proven.
- Other canonical Workers need the same inventory/name/handler/test/rollback verification and their own commands before being enrolled. This initial set is **not all Workers**.
- Pages applications (marketing, any static sites) need separate project-scoped Git watch paths. This repository's `apps/web` is an OpenNext Worker, **not** a Pages build.
- The new source code does not establish dashboard connections or prove any TEST deployment: this environment lacks authenticated Cloudflare management access. GitHub Actions is startup-failing; do not equate absent CI with passing code tests.

## Evidence and verification checklist

```bash
node --test scripts/check-cloudflare-build-bindings.test.mjs
node --test scripts/check-event-driven-worker-config.test.mjs
pnpm run check:cloudflare-build-bindings
pnpm --filter @spineworkspace/connector-sync test
pnpm --filter @spineworkspace/mcp-connector test
pnpm --filter @spineworkspace/connector test
```

After authentication, inspect current GitHub connection status for each existing Worker. Set only its exact manifest settings. Run TEST builds, capture Worker version IDs, Cloudflare build logs, status checks, runtime bindings and last healthy version. Test one change to `services/mcp-connector/*`, then one change to an unrelated `services/knowledge/*`; the first should build `mcp-connector-test`, the second **should not**. Repeat for a changed required workspace package. Check event-specific TEST ingestion, actor/tenant policy, rollback, then update the connection ledger. Do not run prod traffic promotion without separate approval.
