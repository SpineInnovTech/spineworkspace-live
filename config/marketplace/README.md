# Marketplace publish manifests — IW Spine MCP + IW continuity tool

Canonical surfaces (do not duplicate):

- MCP endpoint: `https://mcp.spineworkspace.com/mcp` (`iw-spine`, streamable-http, OAuth)
- Canonical tool manifest: `services/mcp-connector/server.json` (29 tools —
  includes the continuity surface: `get_my_continuity`, `get_active_context`,
  `ask_twin`, `prepare_action`, `approve_action`, `store_in_spine`, …)
- ChatGPT plugin manifest (live): `GET /.well-known/ai-plugin.json` (apps/web)
- Install/activation plane: `POST /api/v1/marketplace/installations`,
  `…/activate` (gateway `ai-plugin-marketplace.ts`)

Two product surfaces published under one endpoint:

- **IW Spine MCP** — governed business-data verbs (spine.query/search,
  entity.get, connectors.status, inbox.list, twin.ask).
- **IW continuity tool** — the actor's governed continuity memory
  (get_my_continuity / get_active_context / store_in_spine proposals).

Per-host manifests in this directory are publish descriptors — they point at
the canonical surfaces; they never re-declare tool schemas. Entry model:
federated auth on the host → post-auth auto-provisions the tenant
(`POST /api/v1/onboarding/workspace`) → lands directly in the workspace.
Onboarding happens in the backend; there is no entry gate.
