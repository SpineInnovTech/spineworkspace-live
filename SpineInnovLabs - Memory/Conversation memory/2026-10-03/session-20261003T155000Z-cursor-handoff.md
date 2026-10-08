# Continuity handoff — inbox and Twin sample removal

**UTC:** 2026-10-03T15:50:00Z
**Branch:** `cursor/inbox-twin-no-fixtures-a59a`
**Base:** `main` at `7f75bce6` (estate wiring plus PR #283)
**Agent:** Cursor Cloud

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What changed

1. `main` now contains PR #285, PR #283, and the later PR #286 wiring
   (founder sidebar, Account 360 server compose, Spine-backed tasks/queue/
   notifications, empty communications/platform/admin catalogs). The
   route-equivalence debug ingest branch was not merged.
2. Inbox no longer contains the sample customer array. Rows come from
   `inbox.list` through `mapInboxList`. A failed read says unavailable.
   Archive, mark-read, and send stay disabled.
3. The Twin side panel no longer renders sample accounts.

## Proof

- `pnpm --filter ./apps/web exec vitest run lib/inbox-list.test.ts components/workbenches/inbox-workbench.test.tsx components/shell/workspace-twin-panel.test.tsx` — 8/8 pass
- eslint on the touched web files — clean

## Boundary

`inbox.list` was not executed against the live MCP pool. No authorized Spine
session. Workbench approve still calls Nango. Twin act still bypasses Hermes.
Verdict remains FULL-STACK WIRING NOT YET PROVEN. No DNS or Worker deploy.

## Next agent

1. Authorized session so Home, My Work, Tasks, Inbox, and Work can be proven
   against live Spine rows.
2. Point Workbench capability approve and Twin act at Govern prepare → Hermes
   → reconcile, and remove the Nango bypass from the hot path.
3. Do not merge `cursor/route-equiv-kpi-viewport-0c7b` (it posts to
   `/api/agent-debug-log`).
