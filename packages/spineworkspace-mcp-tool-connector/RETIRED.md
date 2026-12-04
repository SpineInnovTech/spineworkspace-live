# Retired: legacy direct-D1 MCP prototype

This package is **not** a deployable runtime and must not be published as an independent Worker. Its
`wrangler.toml` was removed on 2026-12-02; the source stays here for history and for recovering anything
the canonical services do not yet cover.

## Why

The package describes itself as a legacy direct-D1 MCP prototype. Its implementation conflicts with the
current architecture:

- direct D1 reads and writes, bypassing the Gateway and governed projections;
- account searches with `LIKE`, so no canonical Account identity resolution;
- queries without tenant predicates, which risks cross-tenant exposure;
- direct writes to `knowledge_records` and `ai_sessions_core`, bypassing memory promotion and Continuity;
- a session-context query that does not use the supplied account id to restrict results;
- its own MCP tool definitions, duplicating Spine Network;
- wrangler claiming Neon connectivity while the handlers use D1.

## Tool mapping (semantic, not drop-in)

| Legacy tool | Canonical capability |
| --- | --- |
| `get_account_intelligence` | `get_context` + `get_entity_detail` |
| `get_account_strategy` | `get_goals` + `get_related` |
| `list_active_situations` | `get_signals` |
| `end_ai_session` | Continuity Bridge / session lifecycle |
| `record_knowledge` | `store_in_spine` via promotion policy |
| `search_knowledge` | `get_relevant_knowledge` |
| `get_session_context` | `get_context_continuity` + `get_my_continuity` |

Input/output contracts differ; treat these as capability equivalents, not API replacements.

## What replaces it

`services/mcp-connector` (tenant MCP surface), `services/mcp-pool` (capability routing),
`services/integration-management-mcp` and `services/provider-management-mcp` (management planes), and the
public 29-tool contract at `mcp.spineworkspace.com/mcp`. Nothing in this package is imported by apps,
services or scripts.

## Guard

`scripts/validate/retired-packages.test.mjs` fails if this package regains a `wrangler.toml`, appears in
`config/deployments/deployable-catalog.json`, or is registered in `deployment-ownership.json`. Restoring it
as a runtime is therefore a deliberate act with a failing test to answer, not an accident.
