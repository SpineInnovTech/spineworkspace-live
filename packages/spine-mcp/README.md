# @integratewise/spine-mcp

IntegrateWise Spine MCP Server — connect any AI tool to the full IW ecosystem through the Spine.

## What This Does

This package exposes the IntegrateWise Spine as an MCP (Model Context Protocol) server. AI tools like Cursor, Windsurf, Claude, and ChatGPT can connect to it to query your connected data, get intelligence insights, and propose governed actions.

**Key principle:** All requests route through the Gateway — never direct database access. External AI tools get read access through the Spine's governed interface.

## Installation

```bash
# Via npm
npm install -g @integratewise/spine-mcp

# Via npx (no install needed)
npx @integratewise/spine-mcp
```

## Usage

### CLI (stdio transport)

```bash
# With environment variables
export IW_GATEWAY_URL=https://gateway.integratewise.ai
export IW_API_KEY=your-api-key
export IW_TENANT_ID=your-tenant-id

iw-spine-mcp

# Or with command-line args
iw-spine-mcp --gateway-url https://gateway.integratewise.ai --api-key YOUR_KEY
```

### In your MCP config (e.g., Cursor, Windsurf)

```json
{
  "mcpServers": {
    "integratewise-spine": {
      "command": "npx",
      "args": ["-y", "@integratewise/spine-mcp"],
      "env": {
        "IW_GATEWAY_URL": "https://gateway.integratewise.ai",
        "IW_API_KEY": "your-api-key"
      }
    }
  }
}
```

## Available Tools

| Tool | Description |
|------|-------------|
| `spine_query_entities` | Query entities (accounts, contacts, deals, etc.) from all connected apps |
| `spine_get_entity` | Get a single entity by ID with full metadata |
| `spine_list_connectors` | List active connectors and their health status |
| `spine_get_account_intelligence` | Get account health, strategy, and recommendations |
| `spine_list_situations` | List active situations requiring attention |
| `spine_propose_action` | Propose a governed action (goes through review) |
| `spine_search_knowledge` | Search organizational knowledge layer |

## Architecture

```
AI Tool (Cursor/Windsurf/Claude)
  │
  ▼
@integratewise/spine-mcp (this package)
  │
  ▼
Gateway (gateway.integratewise.ai)
  │
  ├── Spine Service (entity queries)
  ├── Intelligence (account insights)
  ├── Knowledge (search)
  └── Governance (action proposals)
```

## Security

- All requests authenticated via API key
- Tenant isolation enforced at Gateway level
- Read-only by default — actions require governance review
- No direct database access — everything through the Spine

## License

UNLICENSED — IntegrateWise proprietary
