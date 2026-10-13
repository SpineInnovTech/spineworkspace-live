# E2E-01 Cloudflare Workers Builds

Use Cloudflare Workers Builds for service pipelines in `SpineInnovLabs/spineworkspace-live`.
This implements the service-scoped build commands from
`docs/canonical/adr/ADR-2026-10-08-03-cloudflare-native-cicd-and-observability.md`.
It does not configure the dashboard integration or prove a live deployment.

## Dashboard settings

Connect each existing Worker to this repository. Use repository root `/`, Node 22,
and the pinned `pnpm@10.4.1` from `package.json`. Provision the pinned package manager
in the build image before invoking the commands. Keep credentials in Cloudflare's
build settings; do not place them in repository files or build command arguments.

Use `dev` for TEST builds and `main` for inactive production version uploads,
following dev → staging → main. The initial eleven-worker specification is
[`config/deployments/cloudflare-workers-builds.json`](../../config/deployments/cloudflare-workers-builds.json).
It records dashboard settings; Cloudflare does not automatically import this file.
Run `pnpm run check:cloudflare-build-bindings` to detect source drift.

| Existing TEST Worker | Build command | Deploy command |
| --- | --- | --- |
| `gateway-test` | `bash scripts/cloudflare-workers-build.sh gateway test build` | `bash scripts/cloudflare-workers-build.sh gateway test deploy` |
| `context-fetch-test` | `bash scripts/cloudflare-workers-build.sh context-fetch test build` | `bash scripts/cloudflare-workers-build.sh context-fetch test deploy` |
| `pipeline-test` | `bash scripts/cloudflare-workers-build.sh pipeline test build` | `bash scripts/cloudflare-workers-build.sh pipeline test deploy` |
| `spineworkspace-web-test` | `pnpm --filter @spineworkspace/web build:cf:test` | `pnpm --filter @spineworkspace/web exec opennextjs-cloudflare deploy --env test` |

Builds install the service dependency closure with the frozen lockfile, build shared
prerequisites, run the selected service's tests, then bundle the explicit environment
with Wrangler's dry-run. A failed command stops the pipeline. Gateway and pipeline
publication retain the canonical release validator; Gateway retains its deployment
hash guard. Configuration warnings can still block publication and must be reviewed;
this helper does not automatically override them. Context-fetch has an explicit
TEST configuration but is not a core release-orchestrator target.

Path filters must include the selected service, all packages in its transitive
workspace dependency closure, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, root
`package.json`, `.npmrc`, `.node-version`, and the build/release helper scripts.
Gateway also imports the admin, billing, and tenant service source; include these
paths and the inputs listed by `scripts/gateway/deployment-guard.mjs`.
Do not limit triggers to `services/<name>/**` alone.

## Production versions

Use the same build command with `prod`, followed by
`bash scripts/cloudflare-workers-build.sh <service> prod upload`.
This uploads an inactive version. The helper refuses production `deploy`.
The production OpenNext Web binding uses `pnpm --filter @spineworkspace/web exec opennextjs-cloudflare upload --env prod`, not `deploy`; uploads do not activate production traffic.
Activation requires E2E-01 TEST evidence and the canonical guarded release process;
do not enable automatic production activation in Workers Builds.

CircleCI repository wiring was retired on 2026-10-09 under the user's explicit
instruction, superseding the earlier conditional retirement sequence for this repo.
Remote CircleCI disconnect and native dashboard connection remain separate tasks;
see [the cutover runbook](./cloudflare-native-ci-cutover.md).

## Live diagnostic order

1. Verify the Cloudflare account and existing Worker integrations read-only.
2. Check the live pipeline's Neon branch without exposing the connection string.
3. Run the gateway TEST pipeline, then verify its version, bindings, health and access.
4. Inspect TEST D1 migrations, back up as appropriate, and apply migration `0006`
   to the context trace database only if it is pending. Never apply it to production
   as part of this diagnostic.
5. Run context-fetch and pipeline TEST pipelines; verify their actual version IDs.
6. Run real browser signup, onboarding, host consent, workspace entry and returning
   user continuity. Save per-stage trace and correlation IDs against the original
   E2E-01 acceptance table. An anonymous health response does not prove this journey.

## Known readiness gaps

At preparation time, Wrangler was unauthenticated and this Codex session exposed no
Cloudflare Builds tools, even after the user reported connecting Cloudflare. The
dashboard pipeline connection and all live deployment steps remain unverified.

The production application login returned HTTP 402 / Deployment Paused from its
current host. Deploying backend Workers does not restore that application surface.
`apps/web/wrangler.jsonc` now defines explicit TEST and production web Workers,
but this repository inventory does not establish the corresponding live Workers Builds connections. Its TEST Descope variables now match `build:cf:test` and the TEST
gateway in source. Live browser signup remains unverified.
Canonical persistence recovery and Twin evidence/authority findings also remain
open. This document is deployment preparation, not production readiness evidence.

See [event-only, service-scoped Workers Builds](./cloudflare-event-driven-scoped-builds.md) for canonical watch paths, 11 prepared connections, legacy exclusions, Cloudflare path-filter exceptions and live audit prerequisites.
