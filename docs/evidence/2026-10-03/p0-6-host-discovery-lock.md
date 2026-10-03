# P0.6 — Host discovery ownership lock

**Date:** 2026-10-03  
**Status:** Observational plane updated; release_ready still false  
**Ownership model:** `discover-host-and-managed-only`

## Founder decision (locked)

SpineWorkspace does **not** own connectors.

There are only two strategic paths:

1. **Discover** already-connected host connectors, tools, plugins, and MCP attachments — connect with the *owner* of the ecosystem.
2. Use **managed** connectors only (Composio / Pipedream / equivalent) when the host cannot supply.

IW-native Nango → D1 is exceptional compatibility only. Creating independent siloed IW OAuth connections recreates commodity market integrations and is of **no strategic use**.

Precedence: **host discovery → managed → IW-native (exceptional)**.

Attached-but-unauthorized host connectors are evidence for **host re-auth**, not a reason to open parallel IW Nango OAuth.

## Evidence this session

| Check | Result |
| --- | --- |
| `node scripts/p0-6-capture-host-estate.mjs` | 6 hosts; Devin CRM/comm inventory merged |
| Authenticated on host | `customer-io`, `mailerlite` |
| Unauthorized / degraded on host | Pipedrive 401; Gmail/Calendar connect_failed; Apollo unknown |
| Managed support | Composio Linear ACTIVE (`linear_shawn-avowed`) |
| Managed CRM | Pipedrive + HubSpot initiated (OAuth pending) — not ACTIVE |
| `authorized_multi_source_plane` | `ready=false`; communication=`host`; support=`managed`; CRM=`none` |
| Operator action | Re-auth Pipedrive **on Devin host** OR complete managed Composio Pipedrive/HubSpot OAuth — do **not** open IW Nango |

## Freeze path

Operator template proposes host/managed bindings without confirming them:

- `communication.provider` / `artifact_id` → `host:devin:customer-io`, `host:devin:mailerlite`
- `support.provider` / `connection_id` → managed Linear `linear_shawn-avowed`
- `crm.*` → Pipedrive/Apollo under `host_pending_reauth` or managed Pipedrive/HubSpot pending
- `host.type` / `host.installation_id` → observational candidates include `devin`
- `confirmed_by_one_access` remains `false`

C01/C14/G42 harnesses gate on Cap-First plane + freeze — they do not require D1 once One Access confirms host/managed ids.

## Unproven

- Live re-probe after Devin host Pipedrive re-auth **or** managed CRM ACTIVE
- One Access freeze confirmation
- C01 / C10 / C14 PRODUCTION PROVEN traces (G21 / G42)

## Trace

`SPINE-CAP` · `SPINE-ECO` · `SPINE-OPS`
