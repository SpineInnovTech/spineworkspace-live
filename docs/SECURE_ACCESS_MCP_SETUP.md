# Securely Access Web Apps & MCP — Cloudflare Zero Trust Setup

Complete setup for clientless secure access to IntegrateWise web apps and MCP servers using Cloudflare Zero Trust.

## Overview

| Goal | Cloudflare Feature | Result |
|------|--------------------|--------|
| Secure private web apps | Access → Applications → Self-hosted | Users reach `https://app.yourdomain.com` after IdP login |
| Secure MCP server | Access for SaaS + MCP Server Portals | AI clients (Claude, Cursor) connect via OAuth |

---

## Part 1: Secure Web App Access (Clientless)

Expose IntegrateWise web (or any internal app) without VPN or agents.

### Prerequisites

- [Zero Trust organization](https://one.dash.cloudflare.com/)
- [Identity provider](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/) (Google, GitHub, OTP, etc.)
- Domain on Cloudflare (full or CNAME setup)

### Steps

1. **Cloudflare One** → Access → Applications → Add an application
2. **Application type:** Self-hosted
3. **Application domain:** `app.integratewise.ai` (or your subdomain)
4. **Session duration:** 24h (or as needed)
5. **Identity providers:** Select Google, GitHub, etc.
6. **Access policies:** Add Allow policy (e.g. `emails ends with @integratewise.ai`)
7. **Save**

### Tunnel (if app is internal)

If the app runs on a private server:

1. Install `cloudflared` and run:
   ```bash
   cloudflared tunnel create integratewise-web
   cloudflared tunnel route dns integratewise-web app.integratewise.ai
   cloudflared tunnel run integratewise-web --url http://localhost:3000
   ```
2. Or use Cloudflare Tunnel in the dashboard: Zero Trust → Networks → Tunnels → Create

---

## Part 2: Secure MCP Server via Cloudflare

Two options: **MCP Server Portals** (curated tools, observability) or **Access for SaaS** (OAuth on your own MCP Worker).

### Option A: MCP Server Portals (Recommended)

Centralizes multiple MCP servers behind one URL with Access policies.

1. **Cloudflare One** → Access controls → AI controls → MCP servers tab
2. **Add an MCP server:**
   - HTTP URL: `https://n8n.integratewise.online/mcp` (or your MCP endpoint)
   - Name: `IntegrateWise MCP`
   - Add Access policies (who can see this server)
3. **Create portal:**
   - Add an MCP server portal
   - Add MCP servers to the portal
   - Custom domain: `mcp.integratewise.ai`
   - Access policies: define allowed users
4. **Connect from MCP client** (e.g. Cursor, Claude):

   ```json
   {
     "mcpServers": {
       "integratewise": {
         "command": "npx",
         "args": ["-y", "mcp-remote@latest", "https://mcp.integratewise.ai/mcp"]
       }
     }
   }
   ```

5. Users authenticate via Cloudflare Access when connecting.

### Option B: Access for SaaS (OAuth on Your MCP Worker)

Use Cloudflare Access as OAuth provider for your own MCP Worker.

1. **Deploy MCP server** (e.g. IntegrateWise mcp-connector or Cloudflare example):
   ```bash
   npm create cloudflare@latest -- mcp-server-cf-access --template=cloudflare/ai/demos/remote-mcp-cf-access
   ```

2. **Create Access for SaaS app:**
   - Cloudflare One → Access → Applications → Add application
   - Type: **SaaS**
   - Auth: **OIDC**
   - Redirect URL: `https://<your-mcp-worker>.workers.dev/callback`
   - Copy: Client ID, Client secret, Token/Authorization/JWKS endpoints

3. **Configure Worker secrets:**
   ```bash
   npx wrangler secret put ACCESS_CLIENT_ID
   npx wrangler secret put ACCESS_CLIENT_SECRET
   npx wrangler secret put ACCESS_TOKEN_URL
   npx wrangler secret put ACCESS_AUTHORIZATION_URL
   npx wrangler secret put ACCESS_JWKS_URL
   npx wrangler secret put COOKIE_ENCRYPTION_KEY  # openssl rand -hex 32
   ```

4. **Connect:** `https://<your-mcp-worker>.workers.dev/mcp`

---

## IntegrateWise MCP Endpoints

| Environment | MCP URL |
|-------------|---------|
| Production | `https://n8n.integratewise.online/mcp` |
| Dev Portal (Glowing Pancake) | `https://n8n.glowingpancake.online/mcp-server/http` |

---

## Cursor / Claude MCP Config

Add to `.cursor/mcp.json` or Claude settings:

```json
{
  "mcpServers": {
    "integratewise": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.integratewise.ai/mcp"]
    }
  }
}
```

Use `mcp-remote@latest` (not `serverURL`) for proper portal session handling.

---

## Force Re-authentication

```bash
rm -rf ~/.mcp-auth
```

---

## References

- [MCP Server Portals](https://developers.cloudflare.com/cloudflare-one/applications/configure-apps/mcp-servers/mcp-portals)
- [Access for SaaS (MCP)](https://developers.cloudflare.com/cloudflare-one/applications/configure-apps/mcp-servers/saas-mcp)
- [Connect a private web application](https://developers.cloudflare.com/cloudflare-one/applications/configure-apps/self-hosted-apps/)
