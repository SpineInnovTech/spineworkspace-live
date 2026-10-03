# Twin act HTTP governed path

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## Scope

Prove `POST /v1/twin/act` with `draft_only: false` and `salesforce.account.update` uses **Govern prepare → Hermes** (`execution_path: govern_prepare_hermes`) when `CAPABILITY_GOVERN`, `HERMES`, and `SERVICE_SECRET` are bound — and does **not** fall through to the legacy `ACT` worker.

## Proof

```text
pnpm --filter ./services/intelligence exec vitest run src/think/twin-act-governed-http.integration.test.ts — 1/1 pass
pnpm --filter ./services/intelligence exec vitest run src/think/twin-governed-act.integration.test.ts — 1/1 pass (helper)
```

## Boundary

In-process bindings only. Non-Salesforce actions still use `govern_check_act` when Hermes chain unavailable. Ledger **TWIN-ACT** remains **BLOCKED**.
