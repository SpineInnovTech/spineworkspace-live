# MCP endpoint consolidation — diagnosis, not yet applied

The duplicate Spine MCP entry is real, but it is **generated**, and three consumers depend on the
legacy name. Editing the generated files would be overwritten and would break those consumers.

## What is duplicated

| File               | Entries pointing at `https://mcp.spineworkspace.com/mcp` |
| ------------------ | -------------------------------------------------------- |
| `.mcp.json`        | `spine-network`, `iw-spine`                              |
| `.cursor/mcp.json` | `iw-spine` only                                          |

## Why it cannot be edited in place

`scripts/mcp/render-agent-configs.mjs` **writes** `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`
and `opencode.json` from a registry + projection + per-client profile. A hand edit is overwritten on
the next render.

## Consumers of the legacy name (checked, not assumed)

| Consumer                                                                        | What it expects                                     |
| ------------------------------------------------------------------------------- | --------------------------------------------------- |
| `scripts/mcp/render-agent-configs.test.mjs`                                     | `claude.mcpServers["iw-spine"]` exists with headers |
| `opencode.json`                                                                 | an `iw-spine` server entry                          |
| `apps/platform/lib/catalog/provisioned-catalog.generated.ts`                    | catalog id `iw-spine`, `bindingKey: spineworkspace` |
| `scripts/inventory/discover-host-estate.mjs`, `inventory-devin-host-estate.mjs` | match on id `iw-spine`                              |

The registry data separates the two: `marketplace/apps/spineworkspace-network.json` carries
`"legacy_id": "iw-spine-network"`, and `marketplace/apps/iw-spine-network.json` is the older record.

## Correct fix, in order

1. Mark one registry record as the alias of the other — the current data already models this with
   `legacy_id`, so the renderer should resolve `legacy_id` instead of emitting both ids.
2. Teach `selectServers` in `scripts/mcp/render-agent-configs.mjs` to collapse alias → canonical id
   before rendering, keeping `iw-spine` only where a client profile explicitly asks for the legacy id.
3. Re-render all four configs, then update the renderer test to assert **one** server entry per
   endpoint and the alias resolution.
4. Only then remove `spine-network` (or `iw-spine`) from the generated output.

That is a renderer + data change with its own tests, not a config edit, which is why it is not folded
into this commit. Nothing was removed: all consumers still resolve.
