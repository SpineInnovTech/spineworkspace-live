# Lovable MCP registration — 2026-11-05

## Decision

Register Lovable's published MCP server and project it onto the Cursor cloud
surface. Do not add it to the engineering `always_loaded` set.

| Field | Value |
| --- | --- |
| Registry id | `lovable` |
| Endpoint | `https://mcp.lovable.dev` |
| Transport | Streamable HTTP |
| Lifecycle | `configured` / `on_demand` / discoverable |
| Exposed globally | no |
| Cursor surface | `.cursor/mcp.json` → `mcpServers.lovable` |
| Auth | OAuth public client. Client id is the value Lovable publishes for Cursor, Windsurf, and VS Code. No client secret is stored. |
| Semantic routes | none (same class as other on-demand HTTP MCPs such as `vercel`) |

Source for the client config shape: Lovable's MCP server docs
(`https://docs.lovable.dev/integrations/lovable-mcp-server`) and
`https://github.com/lovablelabs/mcp`. The client id in those docs matches
the id in `.cursor/mcp.json`.

## Why this shape

- L1 registry (`config/capabilities/mcp-global.json`) is the source of truth.
  IDE files are projections.
- `.mcp.json` must stay equal to `config/profiles/engineering.json`
  `always_loaded`. Adding Lovable there would load it on every engineering
  host. This change leaves that 11-server projection alone.
- `.cursor/mcp.json` is the Cursor cloud surface and already lists servers
  outside that projection. Lovable is added there, inside the existing
  `mcpServers` object, with `type: http` and `auth.CLIENT_ID` as Lovable
  specifies for Cursor.

## What a session still has to do

The registry entry does not complete OAuth. The next Cursor session that
loads this file must sign in to Lovable and authorize the
`projects:read`, `projects:write`, `workspaces:read`, `workspaces:write`,
and `offline` scopes. This session did not perform that login.

## Proof

Run on this change:

- `node scripts/validate-mcp-registry.mjs` — OK. 91 persisted, 11 globally exposed, 170 semantic capabilities, 16 profiles.
- `node scripts/validate-capability-registry.mjs` — 7 violations, all pre-existing hints on `cloudflare-radar`, `cloudflare-ai-search`, `cloudflare-graphql`, `vercel`, and `supabase`. Lovable hints no capabilities, so it adds none.
- `node scripts/project-profiles.mjs --check` — OK. Derived projections current.
- `jq empty` on `.cursor/mcp.json`, `mcp-global.json`, and `capability-registry.json` — valid JSON.
- `git diff --check` — clean.
- `node scripts/check-evidence.mjs` — evidence check clean.
- `GET https://mcp.lovable.dev/.well-known/oauth-protected-resource` — HTTP 200. Resource `https://mcp.lovable.dev`, authorization server `https://lovable.dev/oauth`, scopes `offline`, `projects:read`, `projects:write`, `workspaces:read`, `workspaces:write`. Probe time 6:45 AM IST.

## Boundary

No Worker deploy, no migration, no secret material, no change to Gateway
auth, and no new semantic capability. `coverage.persisted_integrations`
moves from 90 to 91 because that count is checked against the L1 server
list.
