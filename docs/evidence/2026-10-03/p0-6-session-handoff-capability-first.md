# Session handoff — Capability-First plane (2026-10-03)

## Lock

SpineWorkspace does **not** own connectors. Host discovery → managed (Composio) → IW-native exceptional.

## Plane

| Category | preferred_plane | proposed_value |
| --- | --- | --- |
| Communication | host | customer-io / host:devin:customer-io |
| Support | managed | linear / linear_shawn-avowed |
| CRM | none | blocked — Pipedrive host 401 / Composio initiated |

## Tooling

- `node scripts/p0-6-refresh-capability-plane.mjs`
- `node scripts/p0-6-poll-managed-crm.mjs` — exit 0 when managed CRM ACTIVE
- Freeze template `proposed_value` for host/support/comm (not confirmed)
- Timer subscription polls Composio Pipedrive every 4m

## Still blocked (release_ready=false)

1. CRM auth (host re-auth or Composio OAuth)
2. One Access confirm proposed_value → value
3. C01/C10/C14 PRODUCTION PROVEN → close G21/G42

## Boundary

No IW Nango silos. No auto One Access confirm.
