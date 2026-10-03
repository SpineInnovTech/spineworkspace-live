# Session handoff — Capability-First plane (2026-10-03)

## Lock (founder)

SpineWorkspace does **not** own connectors. Discover host-connected estate, else managed (Composio). No siloed IW Nango OAuth.

## Plane

| Category | preferred_plane | proposed_value |
| --- | --- | --- |
| Communication | host | customer-io / host:devin:customer-io |
| Support | managed | linear / linear_shawn-avowed |
| CRM | none | blocked — Pipedrive host 401 / Composio initiated |

## Shipped

- managed freeze candidates + refresh pipeline
- `proposed_value` for ready bindings (never auto-confirms One Access)
- D1 blockers suppressed when host/managed covers support/comm
- C01 blockers point at One Access confirm for ready planes

## Still blocked (release_ready=false)

1. CRM: Devin Pipedrive re-auth **or** Composio Pipedrive OAuth
2. One Access: copy proposed_value → value + confirmed_by_one_access
3. C01/C10/C14 PRODUCTION PROVEN + close G21/G42

## Next

```bash
# after CRM auth:
node scripts/p0-6-refresh-capability-plane.mjs
# then One Access confirm + apply + live harnesses
```

## Boundary

No deployment. No IW-owned connector creation. WorkOS MCP has no dashboard account — One Access confirm is operator-side on freeze template.
