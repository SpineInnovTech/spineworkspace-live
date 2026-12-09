# Twin Orchestrator — ACT_QUEUE wiring plan

**Status (2026-12-09):** Completed in source. Producer bindings and
`coordinateApprovedActions` → `dispatchApproved` wiring are landed. No production
publish was performed from this change.

## Checklist

1. **Add `ACT_QUEUE` binding to `services/twin-orchestrator/wrangler.toml`** — DONE
   - `[[queues.producers]]` queue=`intelligence-act` binding=`ACT_QUEUE` (main)
   - `[[env.test.queues.producers]]` queue=`intelligence-act-test` binding=`ACT_QUEUE`
   - `[[env.prod.queues.producers]]` queue=`intelligence-act` binding=`ACT_QUEUE`

2. **Update `coordinateApprovedActions` in `services/twin-orchestrator/src/index.ts`** — DONE
   - Maps `proposal.list` payloads into the `Proposal` shape
   - Calls `dispatchApproved(mapped, env)` (skips twin-auto / unapproved)
   - Returned IDs feed `monitorOutcomes` together with checkpoint pending IDs

3. **Pre-commit verification** — run package typecheck + focused tests before merge.

4. **Submit changes** — feature branch only unless a PR is explicitly requested.
   Production publish remains a separate approved action.
