# ADR 008: Frontend ↔ Backend Mapping Authority

**Status:** Proposed — requires canonical architecture restoration and owner approval  
**Date:** 2026-08-21

## Context

Spine Workspace has a broad set of Workbench and Platform routes, while the desired product model is one authenticated Workbench with contextual projections. Without a shared mapping, local pages may derive navigation/permissions, own business state, or call provider paths directly.

The repository’s declared architecture authority (`docs/architecture/INTEGRATEWISE_ARCHITECTURE.md`) is absent from the current worktree. The repository also contains conflicting storage descriptions that must be reconciled before a canonical-data claim is made.

## Decision

1. Adopt `docs/architecture/FRONTEND_BACKEND_MAPPING.md` as the implementation mapping authority, subordinate to the restored canonical architecture.
2. Treat `packages/projection-contracts` as the shared typed boundary for Workbench projection events, discovery, and commands.
3. Require Gateway/server-derived identity, tenant, policy, connection, and capability context for all operational routes.
4. Require the governed action round trip—prepare, approval when required, execution, receipt, re-ingestion/reconciliation, projection refresh—before reporting external completion.
5. Treat the browser and local UI state as projection/draft consumers only.

## Consequences

### Positive

- Frontend and backend teams can implement against the same audit and freshness semantics.
- Role workbenches remain contextual projections rather than independent systems.
- Twin interaction has a concrete approval and provenance boundary.

### Costs / risks

- Existing routes and mock data require evidence review before being described as wired.
- The web platform proxy requires security remediation before production use.
- The missing canonical architecture file and D1/Neon storage ambiguity block a fully canonical status.

## Required follow-ups

- Restore or locate the canonical architecture file and reconcile this ADR against it.
- Create/approve a storage-authority ADR with executable schema and migration evidence.
- Replace proxy fallback token/tenant behavior with session-derived server authority.
- Add contract, tenant-isolation, governance, receipt, and reconciliation tests.
