# P0.6 — Host discovery ownership lock

**Date:** 2026-10-03  
**Status:** `authorized_multi_source_plane.ready=true` (host comm + managed Linear + managed Pipedrive)  
**Ownership model:** `discover-host-and-managed-only`

## Founder decision (locked)

SpineWorkspace does **not** own connectors.

There are only two strategic paths that keep us connected to the *owner* of the ecosystem:

1. **Discover** already-connected host connectors, tools, plugins, and MCP attachments — join the host's estate instead of duplicating it.
2. Use **managed** connectors only (Composio / Pipedream / Nango-as-managed-provider / equivalent) when the host cannot supply — credentials and connection ownership stay with the managed plane, not SpineWorkspace.

Opening independent IW-owned OAuth into D1 (siloed Nango as *our* connector product) recreates commodity market integrations and is of **no strategic use**. That path manufactures a parallel siloed environment disconnected from the ecosystem owner.

Precedence: **host discovery → managed → IW-native (exceptional only)**.

Attached-but-unauthorized host connectors are evidence for **host re-auth**, not a reason to open parallel IW-owned OAuth.

## Evidence this session

| Check | Result |
| --- | --- |
| `node scripts/p0-6-capture-host-estate.mjs` | 6 hosts; Devin CRM/comm inventory merged |
| Authenticated on host | `customer-io`, `mailerlite` |
| Unauthorized / degraded on host | Pipedrive 401; Gmail/Calendar connect_failed; Apollo unknown |
| Managed support | Composio Linear ACTIVE (`linear_shawn-avowed`) |
| Managed CRM | Composio Pipedrive ACTIVE (`pipedrive_faint-ninja`, alias `cz-crm`) |
| HubSpot managed | leftover initializing account only — unused; Pipedrive is CRM |
| `authorized_multi_source_plane` | `ready=true`; communication=`host`; support=`managed`; CRM=`managed` |
| Freeze values | promoted (host/support/comm/crm); `confirmed_by_one_access=false` |
| Operator action | One Access confirm → apply → C01/C10/C14 live — do **not** open IW Nango |

## Freeze path

Operator template proposes host/managed bindings without confirming them:

- `communication.provider` / `artifact_id` → `host:devin:customer-io`, `host:devin:mailerlite`
- `support.provider` / `connection_id` → managed Linear `linear_shawn-avowed`
- `crm.*` → managed Pipedrive `pipedrive_faint-ninja`
- `host.type` / `host.installation_id` → observational candidates include `devin`
- `confirmed_by_one_access` remains `false` until One Access

C01/C14/G42 harnesses gate on Cap-First plane + freeze — they do not require D1 once One Access confirms host/managed ids.

## Unproven

- One Access freeze confirmation
- C01 / C10 / C14 PRODUCTION PROVEN traces (G21 / G42)
- `release_ready=true` after plane ready + live traces

## Trace

`SPINE-CAP` · `SPINE-ECO` · `SPINE-OPS`
