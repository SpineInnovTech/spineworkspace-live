# Status: Planned — Not Executable

## Purpose

Technical Account Success domain projection views for the SpineWorkspace Work surface (technical-account-success.spineworkspace.com). TAM-scoped views over the same Account Spine slice: architecture, incidents, adoption, blockers, commitments, integration health.

## Owner

Workbench UI (apps/web/components/l1) under the authorized projection pipeline
(`loadProjectionRoute` → `DomainViewShell`).

## Does not own

Business truth, credentials, raw connections, KPI computation, governance
decisions, external execution authority. The browser renders authorized
projections only.

## Upstream dependencies

- Projection registry identity for `technical-account-success` (STOP-SHIP rule 21: no routing
  identity without a registry entry)
- Public → internal alias in `apps/web/lib/domain-aliases.ts`
- Tenant/RBAC-scoped projection descriptors (server-issued)

## Downstream consumers

- Work surface for the Technical Account Success role (Role × Department × Industry resolution)
- Twin context assembly for Technical Account Success Work

## Activation criteria

- [ ] Registry identity + alias declared
- [ ] First view implemented through `DomainViewShell` (no direct table reads)
- [ ] Contract test + visual release-gate pass
- [ ] Proof + evidence artifact attached

## Current behavior

No runtime behavior is available.
Agents must not register, route traffic to, or depend on this package.

## Replacement / related contract

apps/web/components/l1/account-success (sibling TAC lens; merge/split decision per canon SS 35.3 still required)
