# Continuity handoff — workbench approve enters Hermes

**UTC:** 2026-10-03T15:59:00Z
**Branch:** `cursor/inbox-twin-no-fixtures-a59a`
**Agent:** Cursor Cloud

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What changed

Workbench capability approval no longer calls Nango. A mapped plan
(`salesforce.account.update`, `gmail.message.send`, `jira.issue.create`)
goes through Govern prepare, an approval token, and Hermes `/execute`.
Unmapped capabilities return 409. Missing Govern or Hermes bindings return
503 before the plan leaves `pending`.

## Proof

`pnpm --filter @spineworkspace/gateway exec vitest run src/workbench-capabilities.test.ts src/workbench-governed-execution.test.ts` — 16/16 pass.

The governed test dispatched one Salesforce account update through Connector,
observed Hermes `reconciled`, queued a promotion, and deleted projection keys.
The provider was the transport double.

## Boundary

Verdict remains FULL-STACK WIRING NOT YET PROVEN. P0 ledger rows 0 proven / 16 blocked.
Twin `/v1/twin/act` still uses Govern `/v1/check` then ACT. No live provider.
No authorized Spine session. No deploy.

## Next agent

1. Move Twin act onto Govern prepare → Hermes.
2. Run one live provider execution and consume the promotion into a Workbench read.
3. Do not merge `cursor/route-equiv-kpi-viewport-0c7b`.
