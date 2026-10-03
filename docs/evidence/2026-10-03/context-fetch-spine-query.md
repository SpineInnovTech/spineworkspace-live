# Context fetch presents the Spine query

**Date:** 2026-10-03
**Status:** Proven locally
**Trace:** SPINE-CTX · SPINE-PROJ

## What changed

`POST /v1/tenants/:tenantId/context:fetch` returns the Active Context bundle
assembled from the tenant Spine graph in D1. After the snapshot write, the
worker no longer copies that bundle into KV.

- Removed `CONTEXT_CACHE` publication and the unused `VIEW_CACHE` /
  `CONTEXT_CACHE` bindings from `services/context-fetch` (default and
  `env.prod`) and from the deploy metadata scripts.
- `view_context_snapshots.workspace_id` stores the trusted workspace from the
  gateway identity. Memory reads stay `tenant_id` plus user, workspace, or
  entity scope.

## Proof

```text
pnpm --filter @spineworkspace/context-fetch test
Test Files  5 passed (5)
Tests  56 passed (56)

node scripts/p0-6-deploy-readiness.mjs
[PASS] context-fetch-prod-env
ready_for_deploy_attempt: true
```

`pnpm --filter @spineworkspace/context-fetch exec tsc --noEmit` reports
pre-existing unused-import errors in `packages/projection-engine` only. No
new errors were introduced in `services/context-fetch`.

## Boundary

No production deploy. `runtime.context_fetch_revision` is still unset.
C00–C14 are not PRODUCTION PROVEN. Workflow may still use `VIEW_CACHE`; that
namespace was not deleted.
