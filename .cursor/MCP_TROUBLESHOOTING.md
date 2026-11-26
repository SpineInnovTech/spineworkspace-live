# Cursor MCP Troubleshooting Guide (Updated 2026-11-25)

## Current recommended config

The published first-party door is `https://mcp.spineworkspace.com/mcp`. `.cursor/mcp.json` names it `iw-spine` and stores only that URL. Cursor starts OAuth (authorization code + PKCE, dynamic client registration). Do not add a static `Authorization` header: an unset bearer stops the OAuth fallback.

Sign in once in Cursor when `iw-spine` shows Needs login. Desktop uses `http://localhost:8787/callback`. Cloud Agents and the web app use `https://www.cursor.com/agents/mcp/oauth/callback`.

`spineworkspace-docs` (`https://docs.spineworkspace.com/mcp`) is the docs search server and needs no bearer.

Internal Pool workers (provider, integration, task, spine, continuity, deployment, dev-mcp) have no public route. They are reached through `iw-spine`, which exposes the ratified public tools. They are not separate Cursor servers.

`.vscode/mcp.json` is a different surface. It still launches the local stdio bridge. That path needs a client credential that is not stored in this repo.

## To make it work in Cursor

### Step 1: Reload after the mcp.json edit
1. Open Cursor
2. Press `Cmd+Shift+P`
3. Type "Developer: Reload Window"
4. Press Enter

### Step 2: Sign in
1. Open Cursor Settings and search for MCP
2. Find `iw-spine`
3. Choose Connect / Needs login and finish the SpineWorkspace sign-in

### Step 3: Confirm tools
1. Open a new Agent chat
2. Open the tools list
3. `iw-spine` should list the ratified Spine Network tools after the sign-in. A 401 before sign-in is the server asking for that login.

### Quick local test (from repo root)
```bash
SPINEWORKSPACE_MCP_URL=https://mcp.spineworkspace.com \
SPINEWORKSPACE_TENANT_ID=spineworkspace \
SPINEWORKSPACE_CLIENT_ID=cursor-iw \
node scripts/spineworkspace-mcp-bridge.mjs <<'J' 2>&1 | head -c 200
{"jsonrpc":"2.0","id":1,"method":"tools/list"}
J
```
Expect tool count ~18-20 and a "Token acquired" log line.

## 🐛 If Still Not Working

### Check 1: Bridge with cursor client
```bash
cd /Users/nirmal/Github/spineworkspace-live
SPINEWORKSPACE_CLIENT_ID=cursor-iw node scripts/spineworkspace-mcp-bridge.mjs <<'J' 2>&1 | head -c 300
{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
J
```

### Check 2: Cursor MCP logs
1. Open Cursor DevTools (`Cmd+Option+I`)
2. Go to Console tab
3. Filter for "mcp", "spineworkspace", or "iw-mcp-bridge"
4. Check Output panel → MCP if available.

### Check 3: Paths & reload
- args must point at the relative `scripts/spineworkspace-mcp-bridge.mjs`
- Cursor cwd = the spineworkspace-live folder
- After editing mcp.json files: always run "Developer: Reload Window"

## 🔄 Direct HTTP MCP

Not supported for agents. Per DECISION 27 the bridge (stdio + client_credentials) is required. The configured `spineworkspace` server uses the bridge.

## 🆘 Still Broken?

Collect and share:
1. Cursor Settings MCP screenshot
2. `cat .cursor/mcp.json` (from inside the workspace)
3. Relevant DevTools console lines
4. Output from the "Quick local test" command shown above (cursor-iw)
