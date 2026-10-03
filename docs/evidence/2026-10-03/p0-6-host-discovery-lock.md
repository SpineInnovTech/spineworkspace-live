# P0.6 — Host discovery ownership lock

**Date:** 2026-10-03
**Status:** `authorized_multi_source_plane.ready=true` (host comm + managed Linear + managed Pipedrive)
**Ownership model:** `discover-host-and-managed-only`

## Founder decision (locked)

SpineWorkspace does **not** own connectors. We will have only managed connectors — or discovery of host-connected connectors already present in the ecosystem owner's estate.

There are only two strategic paths that keep us connected to the *owner* of the ecosystem:

1. **Discover** already-connected host connectors, tools, plugins, and MCP attachments — join the host's estate instead of duplicating it.
2. Use **managed** connectors only (Composio / Pipedream / Nango-as-managed-provider / equivalent) when the host cannot supply — credentials and connection ownership stay with the managed plane, not SpineWorkspace.

If we do not do that, we create siloed / independent connections — the same commodity pattern already in the market — which is of **no strategic use**. Opening independent IW-owned OAuth into D1 (siloed Nango as *our* connector product) manufactures a parallel environment disconnected from the ecosystem owner.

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
| Freeze values | promoted + One Access confirmed (`confirmed_by_one_access=true`, founder `nirmal@spineworkspace.com`) |
| C01 / G21 | PRODUCTION PROVEN — `c01-multi-source-trace-2026-10-03T11-36-15-208Z.json` |
| C10 / G42 | PRODUCTION PROVEN — `c10-host-install-trace-2026-10-03T11-36-15-232Z.json` |
| C14 | PRODUCTION PROVEN — `c14-renewal-risk-trace-2026-10-03T11-36-15-259Z.json` (goal change + compose/continuity propagation) |
| Operator action | Do **not** open IW Nango — Cap-First plane only |

## Freeze path

Operator template holds One Access–confirmed host/managed bindings:

- `communication.provider` / `artifact_id` → `host:devin:customer-io`
- `support.provider` / `connection_id` → managed Linear `linear_shawn-avowed`
- `crm.*` → managed Pipedrive `pipedrive_faint-ninja`
- `host.type` / `host.installation_id` → `devin` / `hr_devin_727257cc3eabf8f4395ffba4`
- `confirmed_by_one_access=true` (founder attestation)

C01/C14/G42 harnesses gate on Cap-First plane + freeze — they do not require D1 once One Access confirms host/managed ids.

## Remaining

- Machine audit `release_ready=true` (re-run after this lock)
- Live Cloudflare JWT harness beyond mock Cap-First compose/continuity probes remains a deployment boundary, not an ownership-model reopen

## Trace

`SPINE-CAP` · `SPINE-ECO` · `SPINE-OPS`
