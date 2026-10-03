# P0.6 — One Access confirm blocker

**Date:** 2026-10-03  
**Status:** Blocked — Cap-First plane ready; freeze values promoted; One Access not confirmable from this agent session

## Plane (proven)

| Category | Plane | Value |
| --- | --- | --- |
| communication | host | `customer-io` / `host:devin:customer-io` |
| support | managed | `linear` / `linear_shawn-avowed` |
| CRM | managed | `pipedrive-openapi` / `pipedrive_faint-ninja` |

`authorized_multi_source_plane.ready=true`. Timer poll (11:31Z) reconfirmed Pipedrive + Linear ACTIVE. HubSpot unused (no accounts).

## Why apply cannot run

`p0-6-preflight-apply.mjs` requires `confirmed_by_one_access: true` in the operator template. That flag is a human/One Access authority gate — agents must not invent it.

WorkOS MCP `whoami` → authenticated but **no dashboard account**. `setup_account` requires founder-supplied workspace name. Do not auto-create a WorkOS workspace from this session.

## Operator action (founder)

1. Confirm freeze bindings in One Access (or authorize this Customer Zero observational set).
2. Set `role` if required; set `confirmed_by_one_access=true` + `confirmed_by` / `confirmed_at`.
3. `node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access`
4. Run C01 → C10 → C14 live traces.

## Ownership lock

Host discovery + managed only. Do **not** open IW Nango to bypass One Access.

## Trace

`SPINE-AUTH` · `SPINE-CAP` · `SPINE-OPS`
