# P0.6 — Governed path to register Customer Zero CRM/support/communication

**Date:** 2026-10-03  
**Tenant:** `iw-customer-zero`  
**Status:** Blocked — D1 has no CRM/support/communication rows (see `p0-6-d1-freeze-candidates.json`)

## Why this blocks release

C01 multi-source context fetch requires authorized provider connections in D1
(`tenant_connections`) or equivalent host-controlled bindings recorded in Spine.
Preflight validate and C01/C14 harnesses remain `ready_for_live_execution: false`
until connections exist and freeze fields are One Access–confirmed.

## Governed registration paths (canonical)

### Path A — IW-native loader (Nango webhook)

1. Operator completes OAuth via connector/Nango for an eligible provider
   (CRM: `apollo`, `pipedrive-openapi`; comm: `gmail`, `google-calendar`).
2. Nango webhook hits `services/loader` → `tenant_connections` INSERT
   (see `services/loader/src/index.ts` ~line 272).
3. Re-run audit:
   ```bash
   node scripts/p0-6-d1-freeze-candidates.mjs
   node scripts/p0-6-preflight-blockers.mjs
   ```

   **Cloud agent / MCP (no shell token):** query D1 via Cloudflare MCP `execute`,
   save the `result` array, then:
   ```bash
   cat mcp-d1-connections.json | node scripts/p0-6-d1-freeze-candidates.mjs \
     --stdin-json --write-evidence docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json
   ```

### Path B — Host-controlled install (G42 / C10)

1. Complete authorized external host OAuth install (mcp-connector).
2. Record `host.installation_id` in freeze after live install.
3. Host capabilities execute without IW-owned `tenant_connections` when
   connection ownership stays with the host (Capability-First Connectivity Canon).

Support provider is **not** on the Customer Zero MCP surface — resolve
`support.provider` + `support.connection_id` explicitly via One Access
(Linear/HubSpot disabled on CZ profile per hints).

## Operator sequence (after connections exist)

```bash
node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json
# One Access confirm → set confirmed_by_one_access=true
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access
node scripts/p0-6-preflight-validate.mjs   # exit 0
node scripts/p0-6-c01-multi-source-harness.mjs
```

## Cloud agent limitation

This session cannot complete OAuth/Nango flows or WorkOS One Access MCP
(`needsAuth`). Connection registration requires operator action in a
Customer Zero–authorized environment with Infisical/Cloudflare credentials.
