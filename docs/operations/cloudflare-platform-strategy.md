# Cloudflare operations guide (SpineWorkspace)

Trace: SPINE-OPS

Cloudflare operates infrastructure; Spine governs business context, capabilities,
execution, and continuity. See the [substrate canon](../canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md).

Cloudflare Workers Builds replaces the repository's CircleCI pipelines. The
[seven-worker binding specification](../../config/deployments/cloudflare-workers-builds.json)
records the TEST and inactive production build settings. TEST follows `dev`;
production uploads follow `main`. Shared dependency changes trigger service builds.

Use [the build guide](./cloudflare-workers-builds-e2e01.md) and
[cutover runbook](./cloudflare-native-ci-cutover.md). Secrets remain managed through
Infisical and secure Cloudflare settings; no CircleCI secret synchronization remains.
Production activation stays governed by the canonical release orchestrator and
E2E-01 evidence. Native builds must not activate production on push.

The web Worker has TEST and production Wrangler environments, but production
builds upload inactive versions only; the eleven-worker specification does not
establish a completed frontend hosting migration or cover the whole service fleet. Restore the paused production application and prove its complete authorized
journey before declaring go-live readiness. Live dashboard bindings are unverified.

See [event-only, service-scoped Workers Builds](./cloudflare-event-driven-scoped-builds.md) for canonical watch paths, 11 prepared connections, legacy exclusions, Cloudflare path-filter exceptions and live audit prerequisites.
