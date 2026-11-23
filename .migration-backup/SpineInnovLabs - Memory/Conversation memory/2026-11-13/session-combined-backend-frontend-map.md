# Session handoff — combined backend to frontend map

**When:** 2026-11-13
**Branch:** `dev`, cherry-picked from `cursor/backend-frontend-map-1f34`
**Baseline:** `8692d0c67` on main. `dev` parent `632b50ac6` adds BFF group `personal-continuity`.
**Branch:** `cursor/backend-frontend-map-1f34`
**Baseline:** `8692d0c67`

## Goal

Combine the Platform destination inventory and the backend audit into one authority hierarchy.

## Decisions

- SpineWorkspace is the product name. The map does not use a retired product name as the architecture title.
- Twelve domains are the responsibility model. Eleven navigation groups remain the Console catalog. Neither number replaces the other.
- 59 destinations, 27 BFF groups, and 44 service directories were counted in source.
- Reconciliation has no service directory. `services/store` is ingestion file storage. `services/core-engine` is not an execution authority.
- This pass records the map. It does not move routes, rename services, or deploy.

## Files

- `docs/evidence/2026-11-13/combined-backend-frontend-map.md`
- `docs/CHANGELOG.md`
- this handoff

## Open

- Fill the traceability record per symbol.
- Give reconciliation a single owner, or keep the split and name each writer.
- Repair or retire the `core-engine` completed-status response.
- Align the four `contract` catalog bindings with the live console reads.
