# Spine Network MCP: ChatGPT Private Custom Connector & Claude Desktop Setup Guide

**Milestone:** S7 — Real Host Activation
**Parent Entity:** Spine InnovTech Private Limited
**Product:** SpineWorkspace (`spineworkspace.com`)
**Architecture Contract:** ADR-2026-10-10-01

---

## 1. ChatGPT Private Custom Connector Registration

This guide enables connecting ChatGPT directly to Spine Network MCP as a private custom connector using the live gateway.

### Connector Manifest Details
- **Connector Name:** `Spine Network`
- **Server URL:** `https://gateway.spineworkspace.com/mcp` (or test endpoint `https://gateway-test.connect-a1b.workers.dev/mcp`)
- **Authentication Method:** OAuth 2.0
- **Authorization Server:** `https://auth.spineworkspace.com` (or the gateway origin)
- **Supported Scopes:** `continuity:read`, `continuity:think`, `continuity:write`, `continuity:approve`, `mcp:tools`, `mcp:resources`

### Step-by-Step Registration in ChatGPT

1. **Open ChatGPT Settings:**
   - In ChatGPT, open your Profile menu $\to$ **Settings** $\to$ **Connected Apps** (or **Developer Mode / Custom Actions**).
2. **Add Custom Connector:**
   - Click **Add Custom Action / Custom Connector**.
   - Under **Server URL**, input:
     ```text
     https://gateway.spineworkspace.com/mcp
     ```
     *(For test lane verification, use `https://gateway-test.connect-a1b.workers.dev/mcp`)*
3. **Configure Authentication:**
   - Select **OAuth 2.0**.
   - Client Authentication: `Client Credentials in Request Body` or `None (PKCE)`.
   - Authorization URL:
     ```text
     https://auth.spineworkspace.com/oauth/authorize
     ```
   - Token URL:
     ```text
     https://auth.spineworkspace.com/oauth/token
     ```
   - Scope:
     ```text
     continuity:read continuity:think continuity:write continuity:approve mcp:tools mcp:resources
     ```
4. **Complete Browser OAuth Handshake:**
   - Click **Connect / Authorize**.
   - A browser window will open to `https://auth.spineworkspace.com/oauth/authorize`.
   - Authenticate with your One Auth / Descope credentials (`founder@spineworkspace.com`).
   - Confirm consent binding to tenant **Customer Zero Inc** (`iw-customer-zero`).
   - The browser automatically redirects back to ChatGPT's OAuth callback handler with your one-shot authorization code.
   - ChatGPT exchanges the code for an access token and refresh token.
5. **Verify Tool Discovery:**
   - Ask ChatGPT: *"What tools do you have available from Spine Network?"*
   - ChatGPT will invoke `tools/list` and discover all **29 ratified MCP tools** (e.g. `get_business_context`, `get_my_continuity`, `prepare_action`, `store_in_spine`).

---

## 2. Claude Desktop Integration

Claude Desktop connects to Spine Network MCP via stdio or direct SSE/HTTP.

### `claude_desktop_config.json` Configuration

In your Claude Desktop configuration file:
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Add the following configuration:

```json
{
  "mcpServers": {
    "spineworkspace": {
      "command": "node",
      "args": [
        "/Users/nirmal/Github/spineworkspace-live/scripts/mcp-client-proxy.mjs"
      ],
      "env": {
        "MCP_SERVER_URL": "https://mcp.test.spineworkspace.com",
        "SPINE_TENANT_ID": "iw-customer-zero",
        "SPINE_USER_ID": "U3KiWW2aN2RD2ol0ZrhWtGVCu1Sr",
        "SPINE_AUTH_TOKEN": "<YOUR_ONE_AUTH_BEARER_TOKEN>"
      }
    }
  }
}
```

### Context Resumption Verification
1. Open Claude Desktop.
2. In a conversation, prompt:
   > *"Resume my active work context from Spine Network."*
3. Claude Desktop calls `get_my_continuity` and retrieves the identical active `work_id` and goal formulated in ChatGPT or Workbench.

---

## 3. Governed Execution Chain (Invariant Rule #9)

$$\text{Capability} \longrightarrow \text{Governance} \longrightarrow \text{Hermes} \longrightarrow \text{Provider} \longrightarrow \text{Readback} \longrightarrow \text{Reconciliation} \longrightarrow \text{Projection}$$

1. **Host Formulates Intent:** Host calls `prepare_action` (e.g., `crm.task.create`).
2. **Governance Evaluates:** Decision resolves to `approval_required`.
3. **Human Approval:** Human authority reviews in Workbench and approves via `/api/capability/approve`.
4. **Hermes Executes:** Hermes posts the update to the external SaaS provider (GitHub Issue/Comment).
5. **Independent Readback:** System performs HTTPS GET to `api.github.com` (`source: provider_read_back`).
6. **Multi-Store Reconciliation:** Live updates confirmed in Neon Postgres `spine.decision_records` and Cloudflare D1 `action_runs`.
