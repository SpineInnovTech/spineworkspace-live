# P0.6 session handoff — Capability-First plane

**Date:** 2026-10-03  
**Branch:** `cursor/p0-6-context-fetch-v2-6413`  
**Ownership:** `discover-host-and-managed-only`

## Locked product law

SpineWorkspace does **not** own connectors. Discover host-connected estate first; otherwise managed connectors only. Siloed IW Nango OAuth recreates commodity integrations and is of no strategic use.

## Plane status

| Category | Preferred | Ready | Notes |
| --- | --- | --- | --- |
| communication | host | yes | customer-io, mailerlite on Devin |
| support | managed | yes | Composio Linear ACTIVE `linear_shawn-avowed` |
| CRM | none | no | Devin Pipedrive 401; Composio Pipedrive/HubSpot initiated |

`authorized_multi_source_plane.ready=false` · `release_ready=false` · `confirmed_by_one_access=false`

## Operator unblock (CRM)

1. Prefer: re-auth Pipedrive **on Devin host** (owner of the ecosystem connection).
2. Fallback: complete managed Composio OAuth — Pipedrive or HubSpot (links expire ~10m; timer re-issues).
3. Never: create IW-owned Nango/D1 OAuth for the same providers.

## Next after CRM ACTIVE

1. `node scripts/p0-6-poll-managed-crm.mjs` → refresh plane
2. Copy `proposed_value` → `value` in freeze template
3. One Access confirm → apply
4. Live C01 → C10 → C14; close G21/G42
5. `node scripts/p0-6-release-readiness-audit.mjs` → exit 0

## Harnesses

- C01 / C14 / G42 gate on Cap-First plane + ownership_model
- D1 freeze audit = IW-native custody evidence only (not universal C01 gate)

## Trace

`SPINE-CAP` · `SPINE-ECO` · `SPINE-OPS`
