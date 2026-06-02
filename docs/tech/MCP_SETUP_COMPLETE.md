# IntegrateWise & Cloudflare MCP Complete Setup Guide

This document details the configuration required to link **Cloudflare MCP** and **IntegrateWise MCP** to your local developer assistants (Claude Desktop, Cursor, and VS Code). This establishes a unified protocol for Spine context, workspace triggers, and Cloudflare Edge management.

---

## 📐 The Two MCP Servers

1.  **Cloudflare MCP Server (`@cloudflare/mcp-server-cloudflare`)**:
    *   **Scope**: Enables your AI assistant to manage your active Cloudflare account (deploy workers, read D1 databases, manage KV namespaces, and check R2 bucket statuses).
    *   **Command**: `npx -y @cloudflare/mcp-server-cloudflare`
2.  **IntegrateWise MCP Connector Server (`integratewise-mcp`)**:
    *   **Scope**: Enables your AI assistant to query the Spine context, monitor Folder Monitor latencies, trigger n8n workflows, retrieve system status, and manage the Knowledge Bank.
    *   **Location**: `/Users/nirmal/Github/integratewise-live/services/mcp-connector`

---

## 🛠️ Configuration for Claude Desktop

Since the Claude Application Support directory doesn't have an active config, you can initialize and link both servers by writing to `/Users/nirmal/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "cloudflare-mcp": {
      "command": "npx",
      "args": [
        "-y",
        "@cloudflare/mcp-server-cloudflare"
      ],
      "env": {
        "CLOUDFLARE_API_TOKEN": "YOUR_CLOUDFLARE_API_TOKEN_HERE",
        "CLOUDFLARE_ACCOUNT_ID": "a1bbbb12a32cdbb68dd170b09fe8b5f3"
      }
    },
    "integratewise-mcp": {
      "command": "npx",
      "args": [
        "-y",
        "wrangler",
        "dev",
        "--port",
        "8787",
        "--cwd",
        "/Users/nirmal/Github/integratewise-live/services/mcp-connector"
      ],
      "env": {
        "ENVIRONMENT": "development",
        "SUPABASE_URL": "https://integratewise-spine.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "YOUR_SERVICE_ROLE_KEY"
      }
    }
  }
}
```

---

## 🛠️ Configuration for Cursor (Spatial Workspace IDE)

To link both MCP servers directly into your Cursor environment:

### 1. Hook up Cloudflare MCP
1. Open Cursor and navigate to **Settings** $\rightarrow$ **Cursor Settings** $\rightarrow$ **Features** $\rightarrow$ **MCP**.
2. Click **+ Add New MCP Server**.
3. Fill in the fields:
   * **Name**: `cloudflare-mcp`
   * **Type**: `command`
   * **Command**:
     ```bash
     CLOUDFLARE_ACCOUNT_ID=a1bbbb12a32cdbb68dd170b09fe8b5f3 CLOUDFLARE_API_TOKEN=YOUR_TOKEN npx -y @cloudflare/mcp-server-cloudflare
     ```

### 2. Hook up IntegrateWise MCP
1. Click **+ Add New MCP Server**.
2. Fill in the fields:
   * **Name**: `integratewise-mcp`
   * **Type**: `command`
   * **Command**:
     ```bash
     npx -y wrangler dev --port 8787 --cwd /Users/nirmal/Github/integratewise-live/services/mcp-connector
     ```

---

## 🚀 Step 3: Run / Tunnel the Local MCP Connector

To run the local IntegrateWise MCP server in your terminal or under Wrangler:

```bash
# unset the token to ensure Wrangler uses OAuth connect@integratewise.ai
unset CLOUDFLARE_API_TOKEN

# Start the local MCP server
cd /Users/nirmal/Github/integratewise-live/services/mcp-connector
pnpm dev
```

The server will spin up on `http://localhost:8787`. You can now query all 7 context tools (`query_context`, `get_system_status`, `get_agent_status`) natively from your local developer tools!
