# P0.6 session handoff — Capability-First plane

**Date:** 2026-10-03  
**Branch:** `cursor/p0-6-context-fetch-v2-6413`  
**Ownership:** `discover-host-and-managed-only`

## Locked product law

SpineWorkspace does **not** own connectors.

Strategic paths that connect us to the *owner* of the ecosystem:

1. **Discover** host-connected connectors, tools, plugins, MCP attachments.
2. **Managed** connectors only (Composio / Pipedream / Nango-as-managed-provider) when host cannot supply.

Siloed IW-owned OAuth into D1 recreates commodity market integrations and is of **no strategic use**.

## Plane status

| Category | Preferred | Ready | Notes |
| --- | --- | --- | --- |
| communication | host | yes | customer-io, mailerlite on Devin |
| support | managed | yes | Composio Linear ACTIVE `linear_shawn-avowed` |
| CRM | managed | yes | Composio Pipedrive ACTIVE `pipedrive_faint-ninja` |

`authorized_multi_source_plane.ready=true` · `release_ready=false` · `confirmed_by_one_access=false`

## Operator next (blocking)

1. One Access confirm freeze template (`confirmed_by_one_access=true`) — WorkOS MCP has no dashboard account (`setup_account` needs founder).
2. `node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access`
3. Live C01 → C10 → C14; close G21/G42
4. `node scripts/p0-6-release-readiness-audit.mjs` → exit 0

## Proven this session

- Managed Pipedrive ACTIVE; stale initiated accounts cleaned
- Poll → refresh → promote → stage drafts
- Cap-First plane ready without IW-owned connectors

## Trace

`SPINE-CAP` · `SPINE-ECO` · `SPINE-OPS`
