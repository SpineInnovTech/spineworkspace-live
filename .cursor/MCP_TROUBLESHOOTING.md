# Cursor MCP Troubleshooting Guide

## 🔧 Fixed Configuration

I've updated `.cursor/mcp.json` with hardcoded values (no input prompts).

**Key changes:**
- ✅ Uses LIVE MCP endpoint: `https://integratewise-mcp-connector.connect-a1b.workers.dev`
- ✅ Hardcoded tokens (no more `${input:...}` placeholders)
- ✅ Simpler config format

## 🚀 To Make It Work in Cursor

### Step 1: Reload Cursor Window
1. Open Cursor
2. Press `Cmd+Shift+P` (or `Ctrl+Shift+P` on Windows)
3. Type "Developer: Reload Window"
4. Press Enter

### Step 2: Verify MCP is Loading
1. Open Cursor Settings (`Cmd+,`)
2. Search for "MCP"
3. You should see 4 servers:
   - ✅ figma
   - ✅ openclaw  
   - ✅ integratewise-cloud
   - ✅ github

### Step 3: Test in Chat
1. Open a new chat
2. Look for the 🔨 (tools) icon in the chat input
3. Click it - you should see IntegrateWise tools:
   - `kb.write_session_summary`
   - `kb.write_article`
   - `kb.get_artifact`
   - `kb.list_recent`
   - `kb.search`
   - `kb.topic_upsert`
   - `figma.get_file`
   - `figma.export_image`
   - etc.

## 🐛 If Still Not Working

### Check 1: Is the bridge script executable?
```bash
cd /Users/nirmal/Github/integratewise-live
node scripts/integratewise-mcp-bridge.mjs --help 2>&1 | head -5
```

### Check 2: Test MCP manually
```bash
cd /Users/nirmal/Github/integratewise-live
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | \
  INTEGRATEWISE_MCP_URL="https://integratewise-mcp-connector.connect-a1b.workers.dev" \
  INTEGRATEWISE_MCP_TOKEN="test-token" \
  INTEGRATEWISE_TENANT_ID="integratewise-live" \
  node scripts/integratewise-mcp-bridge.mjs 2>/dev/null | jq '.result.tools | length'
```

Should output: `12`

### Check 3: Cursor MCP logs
1. Open Cursor DevTools (`Cmd+Option+I`)
2. Go to Console tab
3. Search for "mcp" or "integratewise"
4. Look for errors

### Check 4: File paths
Make sure the path in mcp.json is correct relative to your workspace:
```json
"args": ["scripts/integratewise-mcp-bridge.mjs"]
```

This assumes Cursor's working directory is `/Users/nirmal/Github/integratewise-live`

## 🔄 Alternative: Direct HTTP MCP

If the stdio bridge doesn't work, you can use the MCP endpoint directly:

```bash
# List tools
curl https://integratewise-mcp-connector.connect-a1b.workers.dev/tools

# Invoke a tool
curl -X POST https://integratewise-mcp-connector.connect-a1b.workers.dev/invoke \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "kb.search",
    "arguments": {
      "tenant_id": "integratewise-live",
      "query": "architecture"
    }
  }'
```

## ✅ Verified Working

The MCP connector is LIVE and responding:
- **Endpoint:** https://integratewise-mcp-connector.connect-a1b.workers.dev
- **Tools:** 12 tools available
- **Status:** ✅ Operational

Tested commands:
```bash
# Health check
curl https://integratewise-mcp-connector.connect-a1b.workers.dev/health
# → {"status":"ok", ...}

# Tools list
curl https://integratewise-mcp-connector.connect-a1b.workers.dev/tools | jq '.tools | length'
# → 12
```

## 🆘 Still Broken?

Send me:
1. Screenshot of Cursor MCP settings
2. Output of: `cat /Users/nirmal/Github/integratewise-live/.cursor/mcp.json`
3. Any error messages from Cursor console
