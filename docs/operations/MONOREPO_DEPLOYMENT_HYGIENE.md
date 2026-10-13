# Monorepo deployment hygiene

Trace: SPINE-OPS

The release plane is Cloudflare Workers Builds with service-scoped pipelines;
CircleCI repository wiring is retired. See [the build specification](../../config/deployments/cloudflare-workers-builds.json).

1. Work through feature → dev → staging → main. TEST builds follow `dev`.
2. Build only the selected service and its dependency closure with the frozen lockfile.
3. Run the binding checker and service tests before the explicit environment dry-run.
4. TEST may publish after build success. Production Builds upload inactive versions;
   activation requires the guarded release process and live E2E-01 evidence.
5. Record commit SHA, build ID, Worker/version IDs, account/environment, validation,
   trace IDs and rollback outcome. Infrastructure logs do not replace Spine audit evidence.

Never use a default Wrangler environment as a fallback. Include shared packages,
configuration, lockfiles, toolchain pins, build helpers and cross-service imports in
path triggers. Use secure provider settings for credentials.

[Cutover tasks](./cloudflare-native-ci-cutover.md) remain external until authenticated
access can verify native connections and remove the legacy remote integration.

See [event-only, service-scoped Workers Builds](./cloudflare-event-driven-scoped-builds.md) for canonical watch paths, 11 prepared connections, legacy exclusions, Cloudflare path-filter exceptions and live audit prerequisites.
