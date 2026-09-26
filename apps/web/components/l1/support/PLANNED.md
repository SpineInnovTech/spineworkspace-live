# Status: Planned — Not Executable

## Purpose

Support domain projection views for the SpineWorkspace Work surface (support.spineworkspace.com). Support operations views: ticket queue, SLA posture, CSAT, escalation path into account context.

## Owner

Workbench UI (apps/web/components/l1) under the authorized projection pipeline
(`loadProjectionRoute` → `DomainViewShell`).

## Does not own

Business truth, credentials, raw connections, KPI computation, governance
decisions, external execution authority. The browser renders authorized
projections only.

## Upstream dependencies

- Projection registry identity for `support` (STOP-SHIP rule 21: no routing
  identity without a registry entry)
- Public → internal alias in `apps/web/lib/domain-aliases.ts`
- Tenant/RBAC-scoped projection descriptors (server-issued)

## Downstream consumers

- Work surface for the Support role (Role × Department × Industry resolution)
- Twin context assembly for Support Work

## Activation criteria

- [ ] Registry identity + alias declared
- [ ] First view implemented through `DomainViewShell` (no direct table reads)
- [ ] Contract test + visual release-gate pass
- [ ] Proof + evidence artifact attached

## Current behavior

No runtime behavior is available.
Agents must not register, route traffic to, or depend on this package.

## Replacement / related contract

apps/web/components/l1/service (sibling; service-vs-support alias decision per canon SS 35.3 still required)
