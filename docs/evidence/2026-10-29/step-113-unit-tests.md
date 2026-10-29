# Step 113 unit-test fix

Date: 2026-10-29. Base: `97fd7db14` on `fix/step-113-unit-tests`. Status: **Proven locally** for the suites below. Not a production publish and not an authenticated journey.

## Why

Web, platform, intelligence, and the agent runtime imported model-gateway helpers the unit runner could not resolve. Those imports now go through the Cloudflare adapter package, with workspace dependencies and vitest aliases. Numbered D1 placeholders are rewritten for the node sqlite test binder. Vault counts use the same search path as vault reads. The host-manifest surface enum and the connector display name match the contracts those suites assert.

## Checks recorded with this fix

- apps/web vitest — 13 files passed
- packages/connectors — 8/8 passed
- packages/discovery-fabric — 1/1 passed
- conformance — 24/24 passed
- services/context-fetch — 2/2 passed
- services/intelligence — 8/8 passed
- services/mcp-connector `spine-mcp-server` — 5/5 passed

## Not proven

CircleCI gate, dev to staging to main promotion, Neon migrations 107 to 110, D1 additive 027, 028, and 109, and any published Worker. Gateway, pipeline, knowledge, and signals are outside this note.
