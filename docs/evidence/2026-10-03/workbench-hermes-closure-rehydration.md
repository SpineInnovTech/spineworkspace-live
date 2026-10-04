# Workbench Hermes closure and projection invalidation

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## What changed

When Workbench approve uses Govern → Hermes, closure no longer runs the Nango-shaped
verify path on an empty reference. Instead:

- Hermes execute payload is parsed for reconciliation state.
- Verification is derived from Hermes reconciliation (`hermes_reconciliation` source).
- KV projection keys are deleted for route, workspace, capability, and entity scope.

## Proof

```text
pnpm --filter ./services/gateway exec vitest run src/workbench-hermes-closure.test.ts src/workbench-governed-dispatch.integration.test.ts src/workbench-capabilities.test.ts — 19/19 pass
```

## Boundary

- Proven in-process only; no browser refresh showing updated projection after approve.
- Nango hot path unchanged; CAP-WORKBENCH and projection rehydration ledger rows remain BLOCKED.
