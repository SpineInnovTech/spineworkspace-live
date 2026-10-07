# TEST lane deployment certification — status snapshot

**Date:** 2026-10-07
**Git SHA:** `167512103` (gate-closure commit on `feat/g24-wire-transport-parity-proof`)
**Goal:** T1 / T2 / T3 go/no-go → **GO**

## Summary

| Layer | Status | Notes |
| --- | --- | --- |
| In-repo local gates | **PASS** | `customer-zero-gate`, P0.6 local bundle 24/24, architecture `--strict` |
| T1 API / UAT | **NO-GO** | Live dry-run blocked without session; revision capture blocked without CF Workers API access |
| T2 Workbench E2E | **NO-GO** | No `workbench-test` deploy proof; no live Neon/Playwright artifacts |
| T3 P0.6 C14 | **NO-GO** | Customer Zero freeze yaml not populated for test lane; T2 prerequisites open |

## Evidence gathered this session

| Check | Result |
| --- | --- |
| `https://gateway.test.spineworkspace.com/health` | HTTP 200 |
| `dry-run-demo-tenant.ts --no-auth` | All authenticated steps **BLOCKED** (401 — needs `UAT_BEARER` or `DEMO_AUTH_SECRET`) |
| `p0-6-capture-revisions.mjs --lane test` | **0/9** — Cloudflare API / wrangler: "No access to the specified resource" (token scope or account mismatch) |
| `DATABASE_URL` / `UAT_BEARER` in agent env | Not set |
| `DEMO_AUTH_SECRET` via Infisical CLI (`dev`) | Not resolved |

## Operator unblockers (ordered)

1. **Cloudflare:** Use a Workers Scripts read (+ deploy) token for account `a1bbbb12a32cdbb68dd170b09fe8b5f3` (or correct account). Then:
   `node scripts/p0-6-capture-revisions.mjs --lane test --json --out docs/evidence/2026-10-07/p0-6-test-runtime-revisions.json`
2. **T1 UAT auth:** Mint Descope test-user JWT → `UAT_BEARER`, or set `DEMO_AUTH_SECRET` for harness token. Run:
   `pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com` (demo + `--persona new`).
3. **F2 + deploy:** `pnpm run deploy:gateway:test` (and workbench test) at target SHA; `pnpm fabric:check` post-deploy.
4. **T2:** `DATABASE_URL` = test Neon branch; deploy `spineworkspace-workbench-test`; Playwright with `IW_GATEWAY_URL=https://gateway.test.spineworkspace.com`.
5. **T3:** Scaffold/fill test preflight freeze; `node scripts/p0-6-c14-harness.mjs` + archive trace.

## Tooling added (uncommitted)

`scripts/p0-6-capture-revisions.mjs` supports `--lane test` and `--out <path>` for TEST revision archives (refuses `--apply` on test lane).

Boundary: This document records blockers only — it does **not** declare T1–T3 GO.
