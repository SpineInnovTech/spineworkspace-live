# Evidence — Context Invalidation Bus (08.10)

Redaction-first. Local proof on `feat/08-10-context-invalidation-bus`, stacked on `feat/08-6-work-context-ranker` (PR #389). Not Live-proven. No deploy. No merge.

## What landed

| Requirement | Implementation | Fail-closed |
| --- | --- | --- |
| Cache derived bundles only | Deletes `view_context_snapshots` and `entity360_projection_snapshots` | `work_items` and other source tables are not in the DELETE set |
| Isolate before match | Tenant equality, then workspace when the event is scoped | Cross-tenant hop body → 403 `TENANT_MISMATCH` |
| Causes | source, permission, work, approval, config | Malformed cause/facet → 400; missing entity/work/principal rejected |
| Deterministic keys | `deriveContextCacheKeys` sorted `context:{tenant}:…` | Same event → same key list |
| Approval producer | Gateway hops signed `context:invalidate` after projection KV delete | Unbound `CONTEXT_FETCH` skips; browser has no route |

## Proof commands

Recorded in the changelog Unreleased Context entry after the targeted vitest run on this branch.
