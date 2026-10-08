# T1 — gateway-test projection loopback deploy

**Date:** 2026-10-07  
**Branch:** `docs/test-lane-certification-evidence` (uncommitted WIP at deploy time)  
**Worker:** `gateway-test`  
**Version ID:** `aaa4534d-d4b4-4d1e-8194-daa2b22eb330`  
**Hosts:** `gateway.test.spineworkspace.com`, `auth.test.spineworkspace.com`

## Change

Deployed gateway with `ctx.exports` loopback for co-hosted `AuthorityResolver` /
`AudienceResolver` (prefers `enable_ctx_exports` over failing self-service binding
`gateway-test#AuthorityResolver`).

Also deployed fix: lazy `import.meta.url` handling in
`packages/config/src/platform-config.ts` so Worker upload validation succeeds.

## Local proof (pre-deploy)

- `services/gateway` vitest: loopback projection test PASS
- `universal-entry.test.ts`: continuity email-alignment test PASS

## Live proof status

**Pending:** full T1 dry-run requires `UAT_BEARER` or `DEMO_AUTH_SECRET` in the
operator environment (not present in this session). Re-run:

```text
UAT_BEARER=… pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
```

Record step table with this gateway version id.

## Boundary

Does not certify T1 = GO until dry-run shows projection profile/compose PASS and
no mandatory FAIL/BLOCKED.
