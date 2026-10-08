# Session handoff — workbench Nango fix + tenant denial (2026-10-03)

**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment / local  
**Verdict:** FULL-STACK WIRING NOT YET PROVEN (0/15 surfaces PROVEN)

## What changed

1. **`workbench-capabilities.ts`** — Nango approve path uses `signingSecret` (fixes 502 on all non-governed approve tests).
2. **`governed-workbench-harness.ts`** — `action_proposals` mock enforces `tenant_id`; optional JWT tenant override on `mintGovernedGatewayJwt`.
3. **`workbench-capability-governed-tenant-denial.integration.test.ts`** — HTTP JWT tenant-b cannot approve tenant-a plan (`404 plan_not_found`).
4. **`governed-playwright-gateway.integration.test.ts`** — Provider transport dispatch + KV invalidation assertions on invoke→approve HTTP.
5. **`FULL-STACK-WIRING-LEDGER.md`** — Capability fabric / provider / reconcile / gateway ingress wording.

## Proof

```text
pnpm --filter ./services/gateway exec vitest run \
  src/workbench-capabilities.test.ts \
  src/governed-playwright-gateway.integration.test.ts \
  src/workbench-capability-governed-tenant-denial.integration.test.ts \
  src/workbench-capability-governed-approve.integration.test.ts \
  src/workbench-bff-hop.integration.test.ts — 21/21 pass
node scripts/check-governed-wiring-bindings.mjs — OK
```

## Next

- Deployed gateway + signed session for any ledger **PROVEN** row.
- Extend governed dispatch beyond `salesforce.account.update`.
- Live provider outcome → reconcile → Neon rehydration.

## Spine MCP

No Spine MCP reads/writes this session.
