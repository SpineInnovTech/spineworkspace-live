# Session handoff — Live Gateway HTTP hop probes

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`

## Done

- Added optional live tests: `gateway-pipeline-spine-work-live-http-hop.integration.test.ts`, `gateway-pipeline-spine-signal-live-http-hop.integration.test.ts` (Neon readback after TCP hop).
- Extended `check-customer-zero-local-proofs.mjs` to run live HTTP hop when `DATABASE_URL` set.
- Documented secrets + probe ladder: `docs/evidence/2026-10-04/live-neon-full-stack-probes.md`; AGENTS.md Cloud Agent section updated.

## Proof (this VM)

```bash
pnpm --filter ./services/gateway exec vitest run src/gateway-pipeline-spine-*-live-http-hop.integration.test.ts
# 2 skipped (DATABASE_URL unset)
```

## Verdict

**FULL-STACK WIRING NOT YET PROVEN** — 0/15 surfaces; live Core Spine path ready but not executed here.

## Next

1. Add `DATABASE_URL` + `FULL_STACK_WIRING_TENANT_ID` to Cursor Cloud Agent secrets; rerun `pnpm run check:customer-zero-local-proofs`.
2. If live probes green, update ledger Core Spine / Gateway rows with evidence (still BLOCKED until browser reload on live gateway).
