# Twin Orchestrator ACT_QUEUE wiring — source complete

**Date:** 2026-12-09  
**Branch:** `cursor/act-queue-platform-gaps-638e`  
**Commit:** see HEAD on this branch

## Done

1. `services/twin-orchestrator/wrangler.toml` — `ACT_QUEUE` producers:
   - main → `intelligence-act`
   - test → `intelligence-act-test`
   - prod → `intelligence-act`
2. `coordinateApprovedActions` maps `proposal.list` rows via `proposal-map.ts`,
   calls `dispatchApproved`, returns IDs into `monitorOutcomes`.
3. Service inventory regenerated (twin-orchestrator binding count includes queues).
4. Platform `/connections` manifest redirect aligned to `/integrate?view=connections`.

## Not claimed

- Production publish / Worker deploy
- Live Act consumer acceptance
- PLT-SVC-002 Detail (needs runtime services API)
- Shared Workbench "My Connections" Gateway contract proof

## Proof

- `services/twin-orchestrator` typecheck clean
- vitest `act-queue-wiring` + `proposals` 7/7
- Platform services vitest 9/9 after inventory regen
