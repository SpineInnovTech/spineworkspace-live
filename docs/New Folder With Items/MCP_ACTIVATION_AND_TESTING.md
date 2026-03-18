# MCP Activation and Testing

**Purpose:** Activate the IntegrateWise MCP on cloud and connect all tools/connectors so Cursor (and other AI clients) can discover and invoke them for testing and automation.

**Workspace scope:** Application builder setup and MCP configuration apply to the **entire Cursor workspace** (this repo). Open the **repo root** in Cursor; complete the Application builder (Cloudflare) and MCP steps once; all MCP servers (IntegrateWise, Cloudflare, GitHub, Supabase, etc.) are then available workspace-wide. Config lives in `.vscode/mcp.json` and `.cursor/mcp.json` at the root.

---

## 1. Cloud MCP endpoint

The **Connector** worker (loader + mcp-connector + store) exposes MCP-style tool discovery and invocation. When requests go through the Gateway:

| What                | URL (production)                                    | Auth                                                                             |
| ------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Base**            | `https://gateway.integratewise.ai/api/v1/connector` | JWT + `x-tenant-id` (app) or `Authorization: Bearer <MCP_KEY>` (session capture) |
| **Tool discovery**  | `GET /api/v1/connector/tools`                       | Required                                                                         |
| **Tool invocation** | `POST /api/v1/connector/invoke`                     | Required                                                                         |
| **MCP config**      | `GET /api/v1/connector/config/mcp-server`           | None (returns URL and protocol hint)                                             |

For **local/staging**, replace the host (e.g. `http://localhost:8787` if Gateway runs locally).

---

## 2. Authentication

- **App / testing with tenant context:** Use the same as other API routes:
  - `Authorization: Bearer <JWT>` (Supabase or your IdP)
  - `x-tenant-id: <tenant_id>`
- **MCP API key (no real connector or login needed):** Use `Authorization: Bearer <MCP_CONNECTOR_API_KEY>` or header `X-MCP-Key: <key>`, **and** send `x-tenant-id: <tenant_id>` (required). The same key is used for `/tools`, `/invoke`, and session-capture endpoints. See **§2.1 How to get the API key** below.

For the **Cursor MCP bridge** (stdio script that talks to cloud), set:

- `INTEGRATEWISE_MCP_URL` — base URL (e.g. `https://gateway.integratewise.ai/api/v1/connector`)
- `INTEGRATEWISE_MCP_TOKEN` — JWT or MCP key (Bearer)
- `INTEGRATEWISE_TENANT_ID` — tenant for invoke (required by cloud)
- `INTEGRATEWISE_USER_ID` — user for invoke (optional; bridge can use a default)

### 2.1 How to get the API key (no real connector required)

There is **no in-app “Get API key”** flow. The MCP API key is a **secret you (or your admin) set** when deploying the Connector worker. Use it for testing and for the Cursor MCP bridge without logging in or connecting a real connector.

1. **Generate a strong secret** (e.g. 32 bytes hex):
   ```bash
   openssl rand -hex 32
   ```
2. **Set it in Cloudflare** for the **integratewise-mcp-connector** worker:
   - Dashboard: Workers & Pages → integratewise-mcp-connector → Settings → Variables and Secrets → Add secret → name `MCP_CONNECTOR_API_KEY`, value = the string from step 1.
   - Or CLI: from repo root, `cd services/mcp-connector` then:
     ```bash
     wrangler secret put MCP_CONNECTOR_API_KEY
     ```
     Paste the secret when prompted.
3. **Use that same value** as your token:
   - For curl: `Authorization: Bearer <paste-the-secret>` and `x-tenant-id: <your-tenant-id>`.
   - For Cursor MCP: set `integratewise_mcp_token` to that secret and `integratewise_tenant_id` to a valid tenant ID (e.g. from your Supabase `tenants` table or app config).

If the Connector worker is deployed by someone else (e.g. DevOps), ask them for the value they set for `MCP_CONNECTOR_API_KEY` and the tenant ID(s) you’re allowed to use.

---

## 3. Tool discovery (GET /tools)

**Request:** `GET {base}/tools` with `Authorization` and `x-tenant-id`.

**Response:** JSON with `name`, `version`, `protocol`, and `tools` array. Each tool has:

- `name` (e.g. `kb.write_session_summary`, `kb.write_article`, `kb.get_artifact`, `kb.list_recent`, `kb.search`, `kb.topic_upsert`, `kb.topic_list`)
- `description`
- `input_schema` (JSON Schema with `required`, `properties`)

These are the **Knowledge Bank and session** tools. The **50 connectors** are listed via the catalog API (`GET /api/v1/connectors/catalog`); the **30 webhooks** are handled by the Loader and can be tested via their HTTP endpoints (see [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md)). Connecting “all tools and connectors” for testing means: (1) use this MCP for Knowledge/session tools, (2) use catalog + webhook endpoints for connectors and webhooks.

---

## 4. Tool invocation (POST /invoke)

**Request:** `POST {base}/invoke` with body:

```json
{
  "request_id": "unique-id",
  "actor": {
    "tenant_id": "<tenant_id>",
    "user_id": "<user_id>",
    "roles": ["Admin", "Member"]
  },
  "tool": {
    "name": "kb.write_article",
    "arguments": {
      "tenant_id": "<tenant_id>",
      "title": "My Article",
      "content_md": "# Hello\n\nContent here."
    }
  }
}
```

**Response:** JSON with `request_id`, `status` (`ok` or `error`), `tool`, and either `result` (with `content` array) or `error` (with `code`, `message`).

---

## 5. Testing

### 5.1 curl

```bash
export BASE="https://gateway.integratewise.ai/api/v1/connector"
export TOKEN="your-jwt-or-mcp-key"
export TENANT_ID="your-tenant-id"

# List tools
curl -s -H "Authorization: Bearer $TOKEN" -H "x-tenant-id: $TENANT_ID" "$BASE/tools" | jq .

# Invoke (example)
curl -s -X POST "$BASE/invoke" \
  -H "Authorization: Bearer $TOKEN" \
  -H "x-tenant-id: $TENANT_ID" \
  -H "Content-Type: application/json" \
  -d "{\"request_id\":\"test-1\",\"actor\":{\"tenant_id\":\"$TENANT_ID\",\"user_id\":\"user-1\",\"roles\":[\"Member\"]},\"tool\":{\"name\":\"kb.topic_list\",\"arguments\":{\"tenant_id\":\"$TENANT_ID\"}}}" | jq .
```

### 5.2 Test script (mcp-connector)

From repo root (with Connector worker URL):

```bash
MCP_SERVER_URL=https://gateway.integratewise.ai/api/v1/connector pnpm --filter @integratewise/mcp-connector exec tsx test-mcp-endpoint.ts
```

Note: `test-mcp-endpoint.ts` uses `/mcp/tools` and `/mcp/invoke` in some places; the live app serves `/tools` and `/invoke`. Use `$MCP_SERVER_URL/tools` and `$MCP_SERVER_URL/invoke` for the cloud Gateway path above.

---

## 6. Cursor: connect to IntegrateWise MCP on cloud

Cursor can use the cloud MCP via a **stdio bridge** that translates MCP protocol to our REST API.

1. **.vscode/mcp.json** — An `integratewise-cloud` server is configured to run `node scripts/integratewise-mcp-bridge.mjs`. It uses inputs for `integratewise_mcp_token` and `integratewise_tenant_id` (and optional `integratewise_mcp_url`).
2. **First time:** When Cursor starts the IntegrateWise MCP server, it will prompt for the token and tenant ID (if you added them as `input` in mcp.json). Use your JWT or MCP key and a valid tenant ID.
3. **Env (alternative):** Set `INTEGRATEWISE_MCP_URL`, `INTEGRATEWISE_MCP_TOKEN`, `INTEGRATEWISE_TENANT_ID` in your environment so the bridge can talk to your staging/production Gateway.

After activation, Cursor will list IntegrateWise tools (e.g. Knowledge Bank and session tools) and you can invoke them from the agent for testing.

---

## 7. Connectors and webhooks (50 + 30)

- **50 connectors:** Catalog and OAuth/sync are separate from the MCP tool list. Use `GET /api/v1/connectors/catalog` for discovery; connect and sync via existing connector routes. The MCP currently exposes **Knowledge and session** tools, not per-connector actions.
- **30 webhooks (15 live):** Receiving and testing webhooks is done via Loader endpoints (e.g. `POST /webhooks/hubspot`, `/webhooks/stripe`). For which are live and how to test, see [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md) and **integratewise-ai-workspace** for live status.

To **expose more tools via MCP** (e.g. “sync connector X” or “list catalog”) in the future, add them to the mcp-connector tool definitions and redeploy the Connector worker.

---

## 8. Cloudflare MCP (enabled in this repo)

The project's **.vscode/mcp.json** includes a **cloudflare** MCP server so Cursor can use Cloudflare tools (Workers, KV, D1, R2, Builds, Observability, Docs) from this workspace.

### 8.1 Before that: Application builder / Cloudflare setup

Do these **before** enabling the Cloudflare MCP server in Cursor:

1. **Cloudflare account**
   - Have a Cloudflare account and know your **account ID** (Dashboard → Workers & Pages → right sidebar, or `npx wrangler whoami`).

2. **Wrangler CLI (auth)**

   ```bash
   npx wrangler login
   ```

   Complete the browser login so Wrangler (and the MCP server) can access your account.

3. **Optional but recommended: at least one application (Worker or Pages)**
   - So the MCP has something to list and manage (Workers, build logs, etc.).
   - **Dashboard:** Workers & Pages → **Create application** → **Create Worker** or **Connect to Git** (Pages).
   - **CLI:** e.g. `npm create cloudflare@latest -- my-first-worker` then `cd my-first-worker && npx wrangler deploy`.

4. **MCP server one-time init**
   ```bash
   npx @cloudflare/mcp-server-cloudflare init
   ```
   This wires the MCP server to your Wrangler auth.

### 8.2 Enable Cloudflare MCP in Cursor

1. **In Cursor:** Settings → **Tools & MCP** → ensure the **cloudflare** server is **on** (it uses the config from .vscode/mcp.json).
2. When Cursor starts the server it may prompt for **Cloudflare account ID**; use your account ID or accept the default set in mcp.json for this workspace.

After that, the agent can list Workers, query D1/KV, search Cloudflare docs, inspect build logs, and use observability tools for this account.
