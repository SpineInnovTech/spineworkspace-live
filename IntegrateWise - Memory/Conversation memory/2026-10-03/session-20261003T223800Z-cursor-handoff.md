# Cursor handoff — 2026-10-03T22:38:00Z

**Branch:** `cursor/workbench-route-parity-a59a`  
**Work ID:** full-stack wiring closure (Customer Zero local)

## Done this session

- Playwright suite 09 extended: Queue row (`Waiting on legal review`), Notifications signal (`Renewal attention needed`), 403 denied UI on Queue + Notifications (9/9 pass on `:3001` + mock gateway `:8786`).
- Vitest: `queue-notifications-read.test.tsx` — 403 → denied copy (2/2).
- `scripts/check-governed-wiring-bindings.mjs` — static OK for gateway `GOVERN`+`HERMES`, intelligence `CAPABILITY_GOVERN`+`HERMES`.
- Ledger + evidence + CHANGELOG updated; surfaces WB-QUEUE/WB-NOTIFY remain **BLOCKED (mock only)**.

## Proof

```text
node scripts/check-governed-wiring-bindings.mjs — OK
pnpm --filter ./apps/web exec vitest run components/workbenches/queue-notifications-read.test.tsx — 2/2
BASE_URL=http://127.0.0.1:3001 npx playwright test suites/09-spine-business-context.ui.ts — 9/9
```

## Verdict

**FULL-STACK WIRING NOT YET PROVEN** — 0/15 production surfaces PROVEN.

## Next

1. Deployed gateway + spine Hyperdrive + signed `iw_session` for live row proof.
2. Workbench approve + Twin act on Govern→Hermes hot path without Nango default for mapped capabilities.
3. One provider outcome + reconcile + browser rehydration.

## Boundary

No prod deploy. No Spine MCP writes this session.
