## 2024-09-19 - Use queue dispatching in Twin Orchestrator

**Learning:** Twin should delegate approved proposals to the `ACT_QUEUE` for governed execution by the act service, preserving the proposal → execution boundary, rather than dropping them or executing directly.
**Action:** Implemented dispatching to ACT_QUEUE via `dispatchApproved` in `coordination.ts` inside `coordinateApprovedActions` and added the correct queue bindings.
