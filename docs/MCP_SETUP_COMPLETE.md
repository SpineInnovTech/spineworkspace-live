# IntegrateWise MCP Setup - Complete ✅

## Configuration Summary

Your Kiro MCP configuration has been set up to connect to your IntegrateWise backend with **16 tools** across 3 categories.

## 🔧 What Was Configured

### 1. Fixed JSON Syntax Error

- **Issue**: Trailing comma in `endpoint` URL on line 5
- **Fixed**: Removed the comma from the URL string
- **Status**: ✅ Resolved

### 2. Added IntegrateWise MCP Server

- **Server Name**: `integratewise-cloud`
- **Bridge Script**: `/Users/nirmal/Github/integratewise-live/scripts/integratewise-mcp-bridge.mjs`
- **Endpoint**: `https://gateway.integratewise.ai/api/v1/connector`
- **Protocol**: JSON-RPC over stdio → REST API bridge

### 3. Auto-Approved Read-Only Tools (10 tools)

These tools can be called without manual approval:

- `kb.list_recent` - List recent KB artifacts
- `kb.get_artifact` - Fetch artifact metadata
- `kb.search` - Search Knowledge Bank
- `kb.topic_list` - List topics
- `memory.read_conversational` - Read session history
- `memory.search_org` - Search org memory
- `figma.get_file` - Fetch Figma file
- `figma.get_components` - List Figma components
- `figma.get_node` - Get specific Figma node
- `figma.get_comments` - Fetch Figma comments

### 4. Write Tools (Require Approval - 6 tools)

These tools require manual approval for safety:

- `kb.write_session_summary` - Write AI session summaries
- `kb.write_article` - Create/update KB articles
- `kb.topic_upsert` - Create/update topic sync policies
- `memory.write_conversational` - Write session context
- `memory.upsert_org` - Upsert org memory
- `memory.propose` - Submit memory proposals
- `figma.export_image` - Export Figma node as image

## 🔐 Environment Variables Required

The MCP bridge requires these environment variables to be set:

```bash
export INTEGRATEWISE_MCP_TOKEN="your_jwt_token_or_mcp_api_key"
export INTEGRATEWISE_TENANT_ID="your_tenant_uuid"
```

### Where to Set Them

**Option 1: Shell Profile (Recommended)**
Add to `~/.zshrc` or `~/.bash_profile`:

```bash
# IntegrateWise MCP Configuration
export INTEGRATEWISE_MCP_TOKEN="your_token_here"
export INTEGRATEWISE_TENANT_ID="your_tenant_id_here"
```

Then reload: `source ~/.zshrc`

**Option 2: Environment File**
Create `~/.kiro/.env.integratewise` and load it:

```bash
# Add to shell profile
if [ -f ~/.kiro/.env.integratewise ]; then
  export $(cat ~/.kiro/.env.integratewise | grep -v '^#' | xargs)
fi
```

**Option 3: Kiro will prompt you**
When Kiro tries to use the MCP server, it will prompt for these values if not set.

## 🧪 Testing the Connection

Run the test script to verify everything works:

```bash
cd /Users/nirmal/Github/integratewise-live
./scripts/test-mcp-connection.sh
```

Expected output:

```
✅ Environment variables set
✅ Initialize successful
✅ Tools list retrieved
   Found 16 tools
✅ All tests passed!
```

## 📋 Complete Tool List

### Knowledge Bank Tools (7)

1. `kb.write_session_summary` - Write AI session summaries to KB
2. `kb.write_article` - Create/update KB articles
3. `kb.get_artifact` - Fetch artifact metadata and access pointers
4. `kb.list_recent` - List recent KB artifacts (filtered by topic/type)
5. `kb.search` - Search KB using Vertex AI Search
6. `kb.topic_upsert` - Create/update topic sync policies
7. `kb.topic_list` - List topics and sync policies

### Memory Layer Tools (5)

8. `memory.write_conversational` - Write conversational memory to Supabase
9. `memory.read_conversational` - Read conversational memory by session
10. `memory.upsert_org` - Upsert organizational memory entry
11. `memory.search_org` - Search org memory by category/key/content
12. `memory.propose` - Submit memory proposal to Triage Bot queue

### Figma Tools (4)

13. `figma.get_file` - Fetch Figma file document tree
14. `figma.get_components` - List published components
15. `figma.get_node` - Get specific node from file
16. `figma.get_comments` - Fetch all comments on file
17. `figma.export_image` - Export node as PNG/SVG/PDF

## 🔄 How It Works

```
┌─────────────┐
│   Kiro AI   │
└──────┬──────┘
       │ JSON-RPC (stdio)
       ▼
┌─────────────────────────────────┐
│ integratewise-mcp-bridge.mjs    │
│ (Local Node.js process)         │
└──────┬──────────────────────────┘
       │ HTTPS REST API
       ▼
┌─────────────────────────────────┐
│ gateway.integratewise.ai        │
│ /api/v1/connector               │
└──────┬──────────────────────────┘
       │ Service Binding
       ▼
┌─────────────────────────────────┐
│ integratewise-mcp-connector     │
│ (Cloudflare Worker)             │
│ • 16 MCP tools                  │
│ • Auth & tenant isolation       │
│ • Idempotency via KV            │
└─────────────────────────────────┘
```

## 🚀 Next Steps

1. **Set environment variables** (see above)
2. **Restart Kiro** or reconnect MCP servers from the MCP Server view
3. **Test the connection** using the test script
4. **Start using the tools** - Kiro can now:
   - Search your Knowledge Bank
   - Read/write session memories
   - Access Figma files
   - Propose organizational memory entries

## 📚 Related Documentation

- **MCP Bridge Script**: `/Users/nirmal/Github/integratewise-live/scripts/integratewise-mcp-bridge.mjs`
- **MCP Connector Service**: `/Users/nirmal/Github/integratewise-live/services/mcp-connector/`
- **Tool Definitions**: `/Users/nirmal/Github/integratewise-live/services/mcp-connector/src/handlers/tools.ts`
- **Gateway Routing**: `/Users/nirmal/Github/integratewise-live/services/gateway/src/index.ts`

## 🔒 Security Notes

- **Tenant Isolation**: All tools enforce tenant_id isolation server-side
- **HITL Gating**: Write operations require Triage Bot approval
- **Auth**: Bearer token (JWT) or MCP API key required
- **Idempotency**: Session writes are idempotent by session_id
- **Rate Limiting**: Gateway enforces rate limits per tenant

## ✅ Configuration Files Updated

1. `~/.kiro/settings/mcp.json` - Added integratewise-cloud MCP server
2. `~/.kiro/.env.integratewise` - Template for environment variables
3. `/Users/nirmal/Github/integratewise-live/scripts/test-mcp-connection.sh` - Connection test script

---

**Status**: ✅ Configuration Complete
**Date**: 2026-05-30
**Tools Available**: 16 (10 auto-approved, 6 require approval)
