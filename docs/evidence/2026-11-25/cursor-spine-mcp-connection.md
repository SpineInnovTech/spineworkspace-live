# Cursor connection to the published Spine Network MCP

Date: 2026-11-25
Scope: project Cursor MCP projection only. No Worker deploy, DNS change, or schema migration.

## What is published

The public agent door is already live:

| Probe | Result |
| --- | --- |
| `GET https://mcp.spineworkspace.com/` | 200. Server name IW-Spine-Network MCP. Auth `oauth2`. Availability `private_alpha`. Authorization server `https://auth.spineworkspace.com`. |
| `GET https://mcp.spineworkspace.com/mcp` | 401. `www-authenticate` points at `https://mcp.spineworkspace.com/.well-known/oauth-protected-resource/mcp`. |
| Protected-resource metadata | Resource `https://mcp.spineworkspace.com/mcp`. Authorization server `https://auth.spineworkspace.com`. Bearer header. |
| Authorization-server metadata | Issuer `https://auth.spineworkspace.com`. Endpoints include `/oauth/authorize`, `/oauth/token`, `/oauth/register`. PKCE `S256`. Grants include `authorization_code`. |
| `POST https://docs.spineworkspace.com/mcp` initialize | 200. Server name SpineWorkspace Documentation. |
| `GET https://mcp.dev.spineworkspace.com/mcp` | DNS does not resolve. |
| `GET https://perplexity-mcp.spineworkspace.com/mcp` | Cloudflare 530. Not connected. |

`services/mcp-connector/wrangler.toml` sets `MCP_EXTERNAL_OAUTH_ENABLED = "true"` in its env blocks, which is what allows dynamic client registration. This note did not call `POST /oauth/register`.

## What stays unpublished

The MCP Pool (`services/mcp-pool`) and its first-party workers (provider-management, integration-management, task-management, spine, continuity, deployment, dev-mcp) have no public route. `mcp-gateway.spineworkspace.com` answers initialize, then requires a bearer for `tools/list`, and its discovery document tells clients to use `https://mcp.spineworkspace.com/mcp`. It is not a second Cursor server.

## Cursor projection

`.cursor/mcp.json` entry `iw-spine` is the URL only. A static `Authorization` header was removed because an unset host key is sent as text and blocks Cursor's OAuth fallback.

Cursor still needs one sign-in. Desktop callback: `http://localhost:8787/callback`. Cloud and web callback: `https://www.cursor.com/agents/mcp/oauth/callback`.

## Boundary

No token, client secret, tenant id, or account id is in this note. No production mutation was performed.
