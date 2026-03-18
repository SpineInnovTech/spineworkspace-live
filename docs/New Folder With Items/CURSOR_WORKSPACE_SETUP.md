# Cursor workspace setup

**Scope:** This applies to the **entire Cursor workspace** (integratewise-live repo). Open the **repo root** as the Cursor workspace so all config and MCP servers apply everywhere.

---

## 1. Application builder (prerequisites)

Before using MCP in this workspace:

1. **Cloudflare (for Cloudflare MCP):** Account, `npx wrangler login`, optional first Worker/Pages app, then `npx @cloudflare/mcp-server-cloudflare init`. See [MCP_ACTIVATION_AND_TESTING.md](MCP_ACTIVATION_AND_TESTING.md) §8.1.
2. **IntegrateWise (for IntegrateWise MCP):** MCP API key set in Connector worker and a tenant ID; or use a JWT from the app. See [MCP_ACTIVATION_AND_TESTING.md](MCP_ACTIVATION_AND_TESTING.md) §2.1.

Do this once per machine; then the workspace has everything needed for MCP.

---

## 2. MCP config (workspace-wide)

- **`.vscode/mcp.json`** — Primary MCP server list and inputs (GitHub, Playwright, IntegrateWise cloud bridge, Cloudflare). Used by Cursor when opening this folder.
- **`.cursor/mcp.json`** — Same servers in Cursor’s project-level format; used by Cloud Agents and when Cursor reads project-level MCP. Kept in sync so the **entire workspace** sees the same tools.

Servers configured for the workspace:

| Server              | Purpose                                            |
| ------------------- | -------------------------------------------------- |
| integratewise-cloud | IntegrateWise tools (Knowledge, session) via cloud |
| cloudflare          | Workers, KV, D1, R2, Builds, Observability, Docs   |
| github              | GitHub API                                         |
| supabase            | Supabase project (`.cursor/mcp.json`)              |

---

## 3. Enable in Cursor

1. Open this repo **root** as the Cursor workspace (File → Open Folder → `integratewise-live`).
2. Settings → **Tools & MCP** → turn **on** the servers you need (integratewise-cloud, cloudflare, etc.).
3. When prompted, enter the inputs (tokens, tenant ID, Cloudflare account ID) or set the corresponding env vars so the bridge/scripts can use them.

After that, Application builder and MCP are active for the **entire Cursor workspace**.
