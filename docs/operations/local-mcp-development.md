# Local MCP development

Two development modes share one rule: a tool call runs as the signed-in caller, inside that caller's tenant and workspace. The public agent surface remains `https://mcp.spineworkspace.com/mcp`. Local desktop hosts reach the same 29 ratified semantic tools through the gateway.

```text
Mode 1  Lovable workbench MCP          http://localhost:8080/mcp
        The commercial workbench project. Tools are defined there.

Mode 2  Spine Network gateway bridge   https://gateway.spineworkspace.com
        Claude, Cursor, and Zed. Stdio bridge or SSE.
        29 ratified semantic tools, One Auth session, audit on the gateway.
```

Commercial workbenches stay in Lovable. This repository owns the gateway, the connector, and the stdio bridge. It does not reimplement the workbench server.

## 1. In-project MCP server

The Lovable workbench serves `/mcp` from `src/routes/mcp.ts` on the Vite dev server at `http://localhost:8080/mcp`.

Add a tool at `src/lib/mcp/tools/<tool-name>.ts`:

```typescript
import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

export default defineTool({
  name: "get_my_active_context",
  description: "Retrieve bounded active workspace context and focus for the caller.",
  parameters: z.object({
    include_recent_changes: z.boolean().default(true),
  }),
  execute: async ({ include_recent_changes }, { user }) => {
    return {
      context: "Active work item #142",
      includeRecentChanges: include_recent_changes,
      callerId: user.id,
      lastUpdated: new Date().toISOString(),
    };
  },
});
```

Register it in `src/lib/mcp/index.ts`:

```typescript
import getActiveContext from "./tools/get-active-context";

export default defineMcp({
  tools: [getWorkspaceSummary, findAccounts, listPendingApprovals, proposeAction, addRecords, getActiveContext],
});
```

`user.id` is the signed-in workbench caller. A tool that needs business context calls the gateway with that caller's session. The tool does not receive provider credentials, and it does not open another tenant.

In the Lovable desktop app, register `http://localhost:8080/mcp` under Settings → Connectors → Local MCP servers.

`propose_action` in that project creates a pending proposal. Execution waits for the human approval gate. On the gateway the ratified name for that step is `prepare_action`. `approve_action` is the separate confirmation tool.

## 2. Local hosts

The stdio program is `scripts/spineworkspace-mcp-bridge.mjs`. The workspace package `@spineworkspace/mcp-bridge` starts that same program. From this checkout:

```bash
SPINE_GATEWAY_URL=https://gateway.spineworkspace.com \
SPINE_AUTH_TOKEN="$SPINE_AUTH_TOKEN" \
node scripts/spineworkspace-mcp-bridge.mjs
```

`SPINE_AUTH_TOKEN` is the signed One Auth session presented as a Bearer token. It is the same app-session token the gateway already accepts on `/api/v1/spine-network`: it must verify, carry a scope, and include the tenant and subject. An opaque cookie value is rejected. `SPINEWORKSPACE_MCP_TOKEN` remains the legacy alias. A bare `SPINE_GATEWAY_URL` of `https://gateway.spineworkspace.com` posts JSON-RPC to `https://gateway.spineworkspace.com/api/v1/mcp`. With neither URL set, the bridge keeps the public host `https://mcp.spineworkspace.com/mcp`.

The gateway admits that session on `/api/v1/mcp`, `/api/v1/mcp/sse`, and `/api/v1/mcp/sse/message`. It stamps `tenant` and `user` from the verified token and drops caller-supplied identity headers. The public `/mcp` resource path still requires an MCP-audience token. `/api/v1/mcp-inventory` and `/api/v1/mcp-pool` are separate routes.

Cursor can attach the SSE transport directly:

```json
{
  "mcpServers": {
    "spine-network": {
      "url": "https://gateway.spineworkspace.com/api/v1/mcp/sse",
      "headers": {
        "Authorization": "Bearer ${env:SPINE_AUTH_TOKEN}"
      }
    }
  }
}
```

Place that in the workspace `.cursor/mcp.json` or in Cursor's global MCP settings. Cursor expands `${env:SPINE_AUTH_TOKEN}` from the environment. A bare `${SPINE_AUTH_TOKEN}` is sent as text, so the gateway rejects it even when the variable is set. The session stays in the environment. It is not committed.

Claude Desktop (`claude_desktop_config.json`):

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "spine-network": {
      "command": "npx",
      "args": ["-y", "@spineworkspace/mcp-bridge"],
      "env": {
        "SPINE_GATEWAY_URL": "https://gateway.spineworkspace.com",
        "SPINE_AUTH_TOKEN": "<one-auth-session-on-this-machine>"
      }
    }
  }
}
```

Replace `<one-auth-session-on-this-machine>` in the local file with the session. Claude Desktop writes that env block through as text. `${SPINE_AUTH_TOKEN}` and `${env:SPINE_AUTH_TOKEN}` are not expanded there, and either string would be sent as the bearer token.

Zed (`~/.config/zed/settings.json`) starts the same bridge. The process environment must carry `SPINE_GATEWAY_URL` and `SPINE_AUTH_TOKEN`. The bridge reads those variables. `settings.gateway_url` records the same origin for the editor.

```json
{
  "context_servers": {
    "spine-network": {
      "command": {
        "path": "npx",
        "args": ["-y", "@spineworkspace/mcp-bridge"]
      },
      "settings": {
        "gateway_url": "https://gateway.spineworkspace.com"
      }
    }
  }
}
```

`npx -y @spineworkspace/mcp-bridge` resolves once that package is installed. Publishing it is a separate release action. Until then, point the client command at `node` and `scripts/spineworkspace-mcp-bridge.mjs` in this checkout.

## 3. MCP Inspector

```bash
npx @modelcontextprotocol/inspector http://localhost:8080/mcp
npx @modelcontextprotocol/inspector node scripts/spineworkspace-mcp-bridge.mjs
```

The first command inspects the Lovable dev server. The second inspects the gateway bridge. Export `SPINE_GATEWAY_URL` and `SPINE_AUTH_TOKEN` before the second command.

## Invariants

1. Do not commit `.env` files or session tokens. Keep them in the environment or in an untracked local client file.
2. Preparation tools create a pending proposal. Nothing in this path executes an external action before the human approval gate.
3. Every call inherits the verified session's tenant and workspace. The gateway rejects a caller-supplied tenant that does not match the token.

These routes are source changes. They are not a production publish.
