# G-22a shadow boot (R1)

## Implementation

- `packages/config-fabric/src/load-effective-config.ts` — parse + SHA pin verify
- `services/gateway/src/effective-config-boot.ts` — load from `EFFECTIVE_CONFIG_JSON` or KV; shadow vs `EFFECTIVE_CONFIG_AUTHORITY=compiled`
- Gateway outer `fetch` — boot before handler; 503 when compiled authority and mismatch/missing
- `GET /api/v1/platform/effective-config/health` — boot status JSON

## Tests

- `packages/config-fabric/src/load-effective-config.test.ts`
- `services/gateway/src/effective-config-boot.test.ts`

## Deploy

Test-lane Wrangler asset/KV wiring remains follow-up; local proof via vitest + `pnpm fabric:check`.
