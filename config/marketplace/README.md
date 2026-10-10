# Marketplace publish manifests — Spine Network MCP

Canonical surfaces (do not duplicate):

- MCP endpoint: `https://mcp.spineworkspace.com/mcp` (`iw-spine`, streamable-http, OAuth)
- Canonical tool manifest: `services/mcp-connector/server.json` (29 tools —
  includes the continuity surface: `get_my_continuity`, `get_active_context`,
  `ask_twin`, `prepare_action`, `approve_action`, `store_in_spine`, …)
- ChatGPT plugin manifest (live): `GET /.well-known/ai-plugin.json` (apps/web)
- Install/activation plane: `POST /api/v1/marketplace/installations`,
  `…/activate` (gateway `ai-plugin-marketplace.ts`)

**Spine Network MCP** is the single published surface — one plugin, one name,
no separate tools. It spans governed business-data verbs (spine.query/search,
entity.get, connectors.status, inbox.list, twin.ask) and the actor's governed
continuity memory (get_my_continuity / get_active_context / store_in_spine
proposals) on the same endpoint. The continuity verbs are capabilities inside
the one tool — never a second plugin.

Per-host manifests in this directory are publish descriptors — each lists the
full 29 tools inside the one Spine Network MCP surface (names + descriptions
mirrored from `services/mcp-connector/server.json`; input/output schemas stay
canonical there, never re-declared). Entry model:
federated auth on the host → post-auth auto-provisions the tenant
(`POST /api/v1/onboarding/workspace`) → lands directly in the workspace.
Onboarding happens in the backend; there is no entry gate.
