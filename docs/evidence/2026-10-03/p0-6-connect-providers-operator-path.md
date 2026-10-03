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
   **Connector id vs D1 provider:** onboarding sends `connectorId` (e.g.
   `pipedrive-openapi`, `gmail`); Nango stores `provider_config_key` as
   `pipedrive`, `google-mail`; D1 audit normalizes those to registry ids.
   Run `node scripts/p0-6-nango-connect-guide.mjs` for curl/UI steps.
2. Nango webhook hits `services/loader` → `tenant_connections` INSERT
   (see `services/loader/src/index.ts` ~line 272).
3. Re-run audit:
   ```bash
   node scripts/p0-6-d1-freeze-candidates.mjs
   node scripts/p0-6-preflight-blockers.mjs
   ```

   **Cloud agent / MCP (no shell token):** run
   `node scripts/p0-6-mcp-d1-query-snippet.mjs`, execute the snippet via
   Cloudflare MCP `execute`, save output (accepts `{ results: [...] }` wrapper), then:
   ```bash
   node scripts/p0-6-d1-freeze-candidates.mjs \
     --from-json docs/evidence/2026-10-03/mcp-d1-connections-snapshot.json \
     --write-evidence docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json
   ```

### Path B — Host-controlled install (G42 / C10)

1. Complete authorized external host OAuth install (mcp-connector).
2. Record `host.installation_id` in freeze after live install.
3. Host capabilities execute without IW-owned `tenant_connections` when
   connection ownership stays with the host (Capability-First Connectivity Canon).

Support provider is **not** on the Customer Zero MCP surface — resolve
`support.provider` + `support.connection_id` explicitly via One Access
(Linear/HubSpot disabled on CZ profile per hints). Registry auth-binding
hints (2026-10-03): `hubspot → ab_b847ce18d967`, `linear → ab_64efd23e4d76`
— confirm in One Access before freeze apply; do not auto-write.

### Path C — Connector governed registration (post-OAuth)

After OAuth completes (Nango or host), register the non-secret binding via
connector internal API (credentials never accepted here):

```http
POST /internal/capability/connections
x-tenant-id: iw-customer-zero
Authorization: Bearer <SERVICE_SECRET>

{
  "connection_id": "<from One Access>",
  "workspace_id": "iw-customer-zero",
  "connector_id": "<connector id>",
  "connection_type": "<type>",
  "provider": "apollo|pipedrive-openapi|gmail|...",
  "granted_scopes": [],
  "status": "healthy",
  "owner_actor_id": "U3JTnantN8p3F9RWrVP55mp53Alh"
}
```

Provider must match a bindable tool capability in the durable registry or
registration returns `409 no_bindable_tool_capability`.

### Composio / managed-provider OAuth (does NOT satisfy D1 audit alone)

Composio MCP `COMPOSIO_MANAGE_CONNECTIONS` can initiate Gmail/Pipedrive OAuth,
but **managed-provider connections are not written to D1 `tenant_connections`**
unless Path A (Nango webhook) or Path C (connector register) completes afterward.
Release audit `d1_crm_support_comm` checks D1 only.

Evidence: `docs/evidence/2026-10-03/p0-6-composio-connection-status.json`
(2026-10-03 — gmail/pipedrive initiated, 0 active in Composio; D1 unchanged).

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
