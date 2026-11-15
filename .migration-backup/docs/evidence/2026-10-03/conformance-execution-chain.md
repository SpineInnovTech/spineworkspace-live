# Conformance execution-chain (in-process)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## Scope

`services/conformance/src/execution-chain.test.ts` exercises Govern prepare → Hermes execute → Connector observe/reconcile → Pipeline promotion using in-memory D1 and a stub provider transport. This is **not** the Workbench approve hot path (still BLOCKED on ledger).

## Fix (2026-10-03)

Prior runs failed (11 failed / 3 passed) because:

1. Govern `/v1/capability/prepare` requires `x-service-secret` matching `SERVICE_SECRET` (`isTrustedService`).
2. Hermes default export exposes `{ fetch, queue }`, not `.request`.

Harness `actorHeaders()` now includes `x-service-secret`. Tests call `hermesApp.fetch(new Request(...))`.

## Proof

```text
pnpm --filter ./services/conformance exec vitest run src/execution-chain.test.ts — 14/14 pass (2026-10-03T22:02Z)
```

## Boundary

- In-process only; no deployed Workers, no real Salesforce credentials.
- CAP-CANON remains BLOCKED until Workbench journey uses the same chain.
