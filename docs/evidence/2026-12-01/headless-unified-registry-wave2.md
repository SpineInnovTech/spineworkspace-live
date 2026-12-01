# Headless unified registry (Wave 2) — local proof

**Date:** 2026-12-01  
**Branch:** `cursor/platform-live-plan-8555`  
**Trace:** SPINE-CAP, SPINE-ECO, SPINE-AUTH  
**Boundary:** Code and contract only; no deployment.

## What changed

- Gateway routes `POST /api/v1/registry/discover` and `POST /api/v1/registry/{capabilityId}/invoke` delegate to `UnifiedMcpRegistry`.
- SDK `registry.discover` is server-backed with local catalog fallback; `registry.invoke` rejects unknown IDs and routes governed approvals to Govern.
- Platform contract publishes registry operations, onboarding schema, response schemas, and verification records.

## Proof run

```text
pnpm --filter @spineworkspace/sdk test — 90/90 pass
pnpm --filter @spineworkspace/sdk build — success
pnpm --filter @spineworkspace/gateway exec vitest run src/unified-registry-gateway.test.ts — 4/4 pass
node scripts/validate/check-platform-contract.mjs — passed (142 operations)
```

## Unproven

- Live Gateway with Govern and schema-ai bindings in production.
- End-to-end headless client journey on deployed hosts.