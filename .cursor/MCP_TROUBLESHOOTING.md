# Cursor MCP Troubleshooting Guide (Updated 2026-06-20)

## ✅ Current Recommended Config

Project provides:
- `.cursor/mcp.json` — primary for Cursor (uses `spineworkspace` server)
- `.vscode/mcp.json` — fallback / VS Code compat

Both use the stdio bridge + `cursor-iw` OAuth client (registered). Bridge auto-acquires short-lived tokens via client_credentials. No long-lived tokens stored in the json.

Global `~/.cursor/mcp.json` is also wired (use `spineworkspace`).

The old direct `https://.../mcp` entry and old mcp-connector URL are deprecated — bridge is required (DECISION 27).

## 🚀 To Make It Work in Cursor

### Step 1: Reload Cursor Window (required after mcp.json edits)
1. Open Cursor
2. Press `Cmd+Shift+P`
3. Type "Developer: Reload Window"
4. Press Enter
5. (Optional) Cmd+Shift+P → "MCP: Reload" or restart Cursor fully.

### Step 2: Verify MCP servers
1. Open Cursor Settings (`Cmd+,`)
2. Search for "MCP"
3. You should see (at minimum):
   - ✅ spineworkspace   ← this is the one for IW (uses cursor-iw client)
   - github / playwright etc.

### Step 3: Test in Agent / Chat
1. Open a new chat or Agent
2. Look for the tools / hammer icon
3. You should see SpineWorkspace tools (spine.*, kb.*, memory.read*, proposal.*, search.semantic, signal.* etc.)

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
