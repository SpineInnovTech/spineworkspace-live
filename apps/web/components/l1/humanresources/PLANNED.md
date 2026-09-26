# Status: Planned — Not Executable

## Purpose

Human Resources domain projection views for the SpineWorkspace Work surface (humanresources.spineworkspace.com). People-operations views: headcount, hiring pipeline, engagement, attrition risk, HR cases.

## Owner

Workbench UI (apps/web/components/l1) under the authorized projection pipeline
(`loadProjectionRoute` → `DomainViewShell`).

## Does not own

Business truth, credentials, raw connections, KPI computation, governance
decisions, external execution authority. The browser renders authorized
projections only.

## Upstream dependencies

- Projection registry identity for `humanresources` (STOP-SHIP rule 21: no routing
  identity without a registry entry)
- Public → internal alias in `apps/web/lib/domain-aliases.ts`
- Tenant/RBAC-scoped projection descriptors (server-issued)

## Downstream consumers

- Work surface for the Human Resources role (Role × Department × Industry resolution)
- Twin context assembly for Human Resources Work

## Activation criteria

- [ ] Registry identity + alias declared
- [ ] First view implemented through `DomainViewShell` (no direct table reads)
- [ ] Contract test + visual release-gate pass
- [ ] Proof + evidence artifact attached

## Current behavior

No runtime behavior is available.
Agents must not register, route traffic to, or depend on this package.

## Replacement / related contract

packages/spine-schema HR domain tables (spine-schema-canonical reference)
