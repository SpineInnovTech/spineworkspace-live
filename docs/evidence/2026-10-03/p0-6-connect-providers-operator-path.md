# P0.6 — Authorized multi-source plane (Capability-First)

**Date:** 2026-10-03  
**Tenant:** `iw-customer-zero`  
**Status:** Blocked — no host-reported CRM/support/communication bindings yet; D1 IW-native rows also absent

## Product law (locked)

SpineWorkspace **does not own connectors** as its primary integration model.

Precedence:

1. **Host-controlled** — discover already-connected host tools/plugins/MCPs (owner of the ecosystem)
2. **Managed provider** — Composio / Pipedream (or equivalent) when host cannot supply
3. **IW-native** (Nango → D1) — **exceptional** compatibility path only

Creating siloed IW-owned OAuth connections for every CRM/mail/support tool recreates commodity iPaaS and breaks Capability-First Connectivity. Prefer discovery of connections the host or managed plane already holds.

Evaluate the plane:

```bash
node scripts/p0-6-authorized-source-plane.mjs
```

## Path B — Host discovery (preferred)

1. Host publishes a signed `host-estate-report/1` envelope  
   (`POST /api/v1/integrations/host-report`) — see `scripts/discover-host-estate.mjs --reports` / `--submit`.
2. Gateway persists estate; `GET /api/v1/integrations/host-estate` returns reported connectors.
3. Onboarding UI consumes `/api/onboarding/host-discovery` (never synthesizes estate from absence).
4. Capability Resolver prefers `host` source (`packages/capability` SOURCE_PRECEDENCE).
5. Freeze `crm.*` / `support.*` / `communication.*` with One Access–confirmed **host binding ids** (not Nango connection ids).
6. G42 / C10: record `host.type` + `host.installation_id` from authorized host install + consent.

Host capabilities execute **without** IW-owned `tenant_connections` when ownership stays with the host.

## Path M — Managed provider (fallback)

1. Connect via managed provider (Composio/Pipedream) when host cannot supply the capability.
2. Persist a non-secret **ConnectionBinding** / Path C register — credentials stay with the managed plane.
3. Do **not** treat managed OAuth alone as D1 `tenant_connections` proof; do **not** force a parallel Nango OAuth to “make D1 green.”

## Path A — IW-native Nango/D1 (exceptional)

Use only when host + managed cannot supply a required Customer Zero capability.

1. `node scripts/p0-6-nango-connect-guide.mjs` — onboarding Connect or curl nango-session.
2. Loader webhook → `tenant_connections` INSERT.
3. Refresh: `cat mcp-output.json | node scripts/p0-6-refresh-d1-evidence.mjs --stdin-json`

D1 audit is **IW-native custody evidence**, not the universal C01 gate.

## Support provider

Support is often **not** on the Customer Zero MCP surface — resolve
`support.provider` + `support.connection_id` via host binding or One Access
(Linear/HubSpot hints are observational only). Do not invent IW-owned support OAuth.

## Operator sequence

```bash
# 1) Discover host estate (preferred)
node scripts/discover-host-estate.mjs --reports
# submit reports → save GET host-estate as:
#   docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json

# 2) Evaluate planes
node scripts/p0-6-authorized-source-plane.mjs

# 3) Freeze template + One Access confirm
node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access
node scripts/p0-6-preflight-validate.mjs

# 4) Live harnesses
node scripts/p0-6-c01-multi-source-harness.mjs
node scripts/p0-6-g42-host-install-harness.mjs
node scripts/p0-6-c14-harness.mjs
```

## Cloud agent limitation

This session cannot complete host OAuth consent, WorkOS One Access confirmation, or live ingest. It can evaluate observational planes and keep tooling aligned with Capability-First.
