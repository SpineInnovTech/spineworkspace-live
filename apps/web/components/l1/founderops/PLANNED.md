# Status: Planned — Not Executable

## Purpose

Founder Ops domain projection views for the SpineWorkspace Work surface (founderops.spineworkspace.com). Founder-level operating views: priorities, decisions, business goals, accountable Work.

## Owner

Workbench UI (apps/web/components/l1) under the authorized projection pipeline
(`loadProjectionRoute` → `DomainViewShell`).

## Does not own

Business truth, credentials, raw connections, KPI computation, governance
decisions, external execution authority. The browser renders authorized
projections only.

## Upstream dependencies

- Projection registry identity for `founderops` (STOP-SHIP rule 21: no routing
  identity without a registry entry)
- Public → internal alias in `apps/web/lib/domain-aliases.ts`
- Tenant/RBAC-scoped projection descriptors (server-issued)

## Downstream consumers

- Work surface for the Founder Ops role (Role × Department × Industry resolution)
- Twin context assembly for Founder Ops Work

## Activation criteria

- [ ] Registry identity + alias declared
- [ ] First view implemented through `DomainViewShell` (no direct table reads)
- [ ] Contract test + visual release-gate pass
- [ ] Proof + evidence artifact attached

## Current behavior

No runtime behavior is available.
Agents must not register, route traffic to, or depend on this package.

## Replacement / related contract

apps/web/components/domain-views/founder/* adapters (existing; to be consolidated under this projection identity)
