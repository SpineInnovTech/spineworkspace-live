# Session handoff — Capability-First plane (2026-10-03)

## Lock (founder)

SpineWorkspace does **not** own connectors. Discover host-connected estate, else managed (Composio). No siloed IW Nango OAuth.

## Shipped (`f68495c0`)

- `buildManagedFreezeCandidates` → freeze `managed_candidates` / `managed_pending`
- `scripts/p0-6-refresh-capability-plane.mjs` one-shot refresh
- Linear managed **ACTIVE** → support preferred_plane=`managed`
- Communication preferred_plane=`host` (customer-io, mailerlite)

## Still blocked (release_ready=false)

1. CRM: Devin Pipedrive 401 **or** Composio Pipedrive OAuth (initiated)
2. One Access confirm freeze values
3. C01/C10/C14 PRODUCTION PROVEN + G21/G42 close

## Next operator commands

```bash
node scripts/p0-6-refresh-capability-plane.mjs   # after CRM auth
# then One Access confirm + live harnesses
```

## Boundary

No deployment. No IW-owned connector creation.
