# Tenant view lane (`config/fabric/views/`)

Declarative composition of **what one organization or one user sees**. Compiled and
hashed as `tenant_view_sha`; resolved per scope as `resolved_view_sha`.

**ADR:** `docs/canonical/adr/ADR-2026-11-05-01-configuration-fabric-tenant-views.md`
**Contract:** `docs/canon/CONFIGURATION-FABRIC-CONTRACT.md` § Tenant view lane

## Levels

| `level` | Requires | Forbids |
| --- | --- | --- |
| `base` | — | `organizationId`, `userId` |
| `organization` | `organizationId` | `userId` |
| `user` | `organizationId` + `userId` | — |

Resolution: `base → organization → user`. Later layers win. Arrays replace; objects
merge recursively.

## What a view may declare

Surfaces, projections, navigation, infrastructure, development defaults, deployment
detail, feature flags — the full envelope for that scope.

## What a view may never declare

```text
grants · roles · authority · activation · entitlements · permissions · scopes
```

These are Spine facts decided by Governance. A view that adds one fails compile. A view
decides what a scope **sees**, never what it **may do**.

## Files here

| File | Level |
| --- | --- |
| `view.base.yaml` | base — the default view |
| `org.acme.yaml` | organization — extends `view.base` |
| `user.analyst.yaml` | user — subordinate to `org.acme` |

These are working examples for the lane, not a tenant roster. An empty directory is
valid and yields a stable `tenant_view_sha` over the empty set.
