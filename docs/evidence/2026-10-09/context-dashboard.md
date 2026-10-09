# Evidence — Context Dashboard (08.12)

Redaction-first. Local proof on `feat/08-12-context-dashboard`, stacked on `feat/08-10-context-invalidation-bus` (PR #390). Not Live-proven. No deploy. No merge.

## What landed

| Requirement | Implementation | Fail-closed |
| --- | --- | --- |
| Record latency, exclusions, config version, misses, auth failures | Worker stamps `context_fetch_runs.result_summary_json` on assemble, deny, fail, and assertion failure | Trace insert is best-effort; a failed write cannot fail assembly |
| Tenant isolation | Dashboard load `WHERE tenant_id = ?`; parser drops foreign traces | Cross-tenant traces body → 403 `TENANT_MISMATCH` |
| Platform Observability subsection | `/platform/observability` renders `ContextAssemblyDashboard`; not a new Work sidebar primary | Fabricated health table (`99.98%` / Gateway Uptime) is no longer rendered |
| Browser read path | `POST /api/v1/context:traces` via Gateway One Access hop | Browser never calls context-fetch directly; Gateway stamps tenant |

## Proof commands

Recorded in the changelog Unreleased Context entry after the targeted vitest run on this branch.
