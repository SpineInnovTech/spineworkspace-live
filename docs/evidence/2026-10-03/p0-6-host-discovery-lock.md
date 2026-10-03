# P0.6 — Host discovery ownership lock

**Date:** 2026-10-03  
**Commit:** `739375fe`  
**Status:** Observational plane updated; release_ready still false

## Founder decision

SpineWorkspace does **not** own connectors.

- Prefer **discovery** of already-connected host connectors, tools, plugins, and MCPs (owner of the ecosystem).
- Otherwise use **managed** connectors only.
- IW-native Nango → D1 is exceptional. Parallel siloed IW OAuth recreates commodity integrations and is of no strategic use.

## Evidence this session

| Check | Result |
| --- | --- |
| `node scripts/p0-6-capture-host-estate.mjs` | 6 hosts; Devin CRM/comm inventory merged |
| Authenticated on host | `customer-io`, `mailerlite` |
| Unauthorized / degraded on host | Pipedrive 401; Gmail/Calendar connect_failed; Apollo unknown |
| `authorized_multi_source_plane` | `ready=false`; communication `preferred=host`; CRM/support not ready |
| Operator action | Re-auth Pipedrive + Gmail **on Devin host** — do not open IW Nango for those providers |

## Freeze path (2026-10-03 follow-up `0bb5cf97`)

Operator template now proposes host bindings without confirming them:

- `communication.provider` / `artifact_id` → `host:devin:customer-io`, `host:devin:mailerlite`
- `crm.*` → Pipedrive/Apollo under `host_pending_reauth` (not ready)
- `host.type` / `host.installation_id` → observational candidates include `devin` + `hr_devin_*`
- `confirmed_by_one_access` remains `false`

C01/C14/G42 harnesses gate on freeze strings only — they do not require D1 once One Access confirms host/managed ids.

## Unproven

- Live re-probe after Devin host re-auth
- Support host/managed binding
- One Access freeze confirmation
- C01 / C10 / C14 PRODUCTION PROVEN traces (G21 / G42)

## Trace

`SPINE-CAP` · `SPINE-ECO` · `SPINE-OPS`
