# T2 — Workbench E2E evidence (2026-10-07)

**Certification SHA:** `690d9a35de2c1ea192cd4dd0feb27dbeaeb55834`  
**Gateway revision (T1 dependency):** `5d8509f1-ed3b-43e2-b54b-5e4214ed8a1e`  
**Tier posture:** **NO-GO** (deploy + seed OK; no Neon readback or Playwright proof)

## Completed

| Item | Evidence | Result |
| --- | --- | --- |
| T2-G1 workbench deploy | `t2-workbench-test-deploy.log`, `p0-6-test-runtime-revisions-final.json` | `spineworkspace-workbench-test` `a11dd023-3551-478d-9d06-3877d2f289db` |
| Public URL | workers.dev | `https://spineworkspace-workbench-test.connect-a1b.workers.dev` |
| Demo tenant seed | `t1-seed-demo-tenant-counts-post-loopback.log` | Test D1 fixture rows present |

## Not run (agent session)

| Item | Blocker |
| --- | --- |
| T2-G3 Neon readback | `DATABASE_URL` unset; Neon MCP needs IDE auth |
| T2-G4 Playwright / IronBee | No Descope session; `PLAYWRIGHT_BASE_URL` not exercised |
| T2-G5 governed live | `verify-workbench-governed-live.mjs` not run against test |
| Local wiring proofs | `pnpm run check:customer-zero-local-proofs` — mock gateway `:8786` not running |

## Ledger

`docs/engineering/FULL-STACK-WIRING-LEDGER.md` WB-* rows remain **not** Demonstrated until T1 projection path PASS on live gateway and T2 browser proof.

## Next (operator)

1. Clear T1 dry-run with `UAT_BEARER` on `5d8509f1`.
2. Set test Neon `DATABASE_URL`; run full-stack probes per `docs/evidence/2026-10-04/live-neon-full-stack-probes.md`.
3. IronBee / Playwright against workbench test URL with `IW_GATEWAY_URL=https://gateway.test.spineworkspace.com`.
