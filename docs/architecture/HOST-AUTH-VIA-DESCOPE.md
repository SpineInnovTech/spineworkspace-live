# Host Authentication via Descope
## Complete Setup Guide

**Date:** 2026-09-25
**Status:** Infrastructure ready, keys need provisioning

---

## Architecture

Every host authenticates through Descope. No host has its own independent auth.

```
Host (Claude, Devin, ChatGPT, etc.)
        ↓
Descope Access Key (per host)
        ↓
Gateway validates JWT
        ↓
Tenant / Workspace / Roles resolved
        ↓
Host can access Spine, execute capabilities, contribute observations
```

## Host → Descope Key Mapping

| Host | Env Var | Status | Auth Method |
|---|---|---|---|
| claude-code | `DESCOPE_HOST_KEY_CLAUDE_CODE` | ⏳ Needs provisioning | descope-accesskey |
| cursor | `DESCOPE_HOST_KEY_CURSOR` | ⏳ Needs provisioning | descope-accesskey |
| opencode | `DESCOPE_HOST_KEY_OPENCODE` | ⏳ Needs provisioning | descope-accesskey |
| zed | `DESCOPE_HOST_KEY_ZED` | ⏳ Provisioned, gateway binding pending | descope-accesskey |
| devin | `DESCOPE_HOST_KEY_DEVIN` | ⏳ Needs provisioning | descope-accesskey (via MCP_TUNNEL_TOKEN) |
| codex | `MCP_TUNNEL_TOKEN` | ✅ Available | broker:local-mcppool |
| chatgpt | — | ⏳ Needs provisioning | OAuth via Nango |
| jules | — | ⏳ Needs provisioning | OAuth via Nango |

## Provisioning Steps

### 1. Create Descope Access Keys

In Descope Console → Access Keys → Create:

```
Name: claude-code-host
Project: P3HJyxnAdfub8F7R5kDaaYWyJWTW
Permissions: project:read, project:write
```

Repeat for each host.

### 2. Store in Infisical

```bash
infisical secrets set DESCOPE_HOST_KEY_CLAUDE_CODE --path="/" --env=dev --projectId=6b21acb7-79c9-48bf-82e7-bf1a4dc9c031
```

### 3. Set in Environment

```bash
export DESCOPE_HOST_KEY_CLAUDE_CODE=<key-from-infisical>
```

### 4. Verify

```bash
curl -H "Authorization: Bearer $DESCOPE_HOST_KEY_CLAUDE_CODE" https://gateway.dev.spineworkspace.com/health
```

## Token Lifecycle

```
Install host → Descope auth → access key created → stored in Infisical
Next session → read key from Infisical → host reconnects automatically
Key expired → refresh via Descope management API
Key revoked → host must re-authenticate
```

## MCP Tunnel Token

The `MCP_TUNNEL_TOKEN` is the shared tunnel token for MCP communication:
- Stored in Infisical: `MCP_TUNNEL_TOKEN=f7075839091dfb9c9c61539bb12052383c716a9d5a5881aa`
- Used by: codex, devin (via broker:local-mcppool)
- Purpose: Secure tunnel between host and MCP pool

## Key Principle

> **Every host authenticates through Descope. No host has its own independent auth. Credentials stay with the owning environment. Spine stores only references, never secrets.**
