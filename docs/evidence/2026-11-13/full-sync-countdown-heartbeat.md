# Full-sync countdown and event heartbeat

Date: 2026-11-13. Source only. No Worker deploy.

## What was checked

- `pnpm --filter @spineworkspace/web exec vitest run components/onboarding/workspace-initial-data.test.tsx` — 19 tests passed.
- `pnpm --filter @spineworkspace/gateway exec vitest run src/universal-entry-gateway.test.ts -t "clears the workbench event heartbeat"` — 1 passed, 26 skipped.

## What this shows

A provider that already has `lastFullSyncAt` is left out of the 12-hour countdown. A pending provider keeps its own creamy deadline. A provider that is syncing again after a full sync is labeled sync in progress. Cancelling the workbench event response body calls `clearInterval` on the heartbeat.

## Not proven

- A live browser holding the event stream open and then navigating away.
