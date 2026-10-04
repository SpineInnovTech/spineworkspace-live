# Gateway → Pipeline spine work write (in-process)

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local vitest)

## What this proves

- RS256 JWT on `gateway.fetch` resolves `tenant_id` and forwards `x-tenant-id` to the `PIPELINE` binding.
- Workbench BFF URL `POST /api/v1/pipeline/v1/spine/work` reaches Pipeline with the prefixed pathname; Pipeline path normalization executes canonical Work upsert (`spine.work_records` SQL captured with mocked Neon).
- Missing JWT → 401; conflicting `x-tenant-id` header vs JWT → 403 (tenant boundary at Gateway).

## What this does not prove

- Deployed Cloudflare Gateway binding to production Pipeline worker.
- Live Neon readback in browser after write.
- Govern→Hermes queue accept semantics.

## Commands

```bash
pnpm --filter ./services/gateway exec vitest run src/gateway-pipeline-spine-work.integration.test.ts
node scripts/check-full-stack-wiring-proofs.mjs
```

**Result (2026-10-04):** gateway-pipeline-spine-work integration — 4/4 pass (work + signal canonical JWT ingress).

Optional live Neon (when `DATABASE_URL` set): `gateway-pipeline-spine-work-live.integration.test.ts` and `gateway-pipeline-spine-signal-live.integration.test.ts` — Gateway JWT → Pipeline → table readback.

TCP HTTP hop (BFF-shaped client fetch): `gateway-pipeline-spine-work-http-hop.integration.test.ts` — 3/3 pass; `gateway-pipeline-spine-signal-http-hop.integration.test.ts` — 3/3 pass (Notifications acknowledge path, 2026-10-04).
