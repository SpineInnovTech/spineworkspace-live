# Handoff — Workbench Hermes → Pipeline promotion harness

**Session:** 2026-10-03 ~23:50 UTC  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Agent:** Cursor Cloud

## Done

- Governed workbench harness: Hermes `PIPELINE` binding + promotion queue assertions after approve.
- Integration tests updated (approve, Playwright gateway, governed dispatch).
- Registry test: each `GOVERNED_WORKBENCH_CAPABILITY_IDS` entry has `WORKBENCH_SEMANTIC_CAPABILITY`.
- Ledger + evidence + CHANGELOG updated.

## Proof

- Gateway vitest: governed approve 3/3, playwright gateway 1/1, dispatch integration 1/1, dispatch unit 4/4.

## Next

1. Deploy-time: verify Hermes wrangler `PIPELINE` binding in target env.
2. Second governed capability (needs capability-specific prepare body + Hermes adapter).
3. Signed session + Hyperdrive for ledger **PROVEN** rows.

## Verdict

**FULL-STACK WIRING NOT YET PROVEN** — workbench hot path now includes promotion enqueue in-process; live canonical write + prod surfaces still blocked.
