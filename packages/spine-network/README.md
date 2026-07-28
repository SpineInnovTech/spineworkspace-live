# IntegrateWise Spine Network

**"IntegrateWise Workbench runs on the IntegrateWise Spine Network."**

Connect any AI tool to the full IntegrateWise ecosystem through the Spine Network.

## What This Is

This is the **IntegrateWise Spine Network** — the platform engine and published plugin that powers IntegrateWise Workbench. It exposes the Spine as an MCP (Model Context Protocol) server.

- **IntegrateWise** — company and product brand
- **IntegrateWise Workbench** — the user-facing product surface
- **IntegrateWise Spine Network** — this package (engine + plugin)
- **IW Spine Tools** — the public MCP technical interface
- **Continuity** — Workbench module/outcome

AI tools like Cursor, Windsurf, Claude, and ChatGPT can connect to query connected data, get intelligence insights, and propose governed actions.

**Key principle:** All requests route through the Gateway — never direct database access. External AI tools get read access through the Spine's governed interface.

## Installation

```bash
# Via npm
npm install -g iw-spine-network

# Via npx (no install needed)
npx iw-spine-network
```

## Usage

### CLI (stdio transport)

```bash
# With environment variables
export IW_GATEWAY_URL=https://gateway.integratewise.ai
export IW_API_KEY=your-api-key
export IW_TENANT_ID=your-tenant-id

iw-spine-network

# Or with command-line args
iw-spine-network --gateway-url https://gateway.integratewise.ai --api-key YOUR_KEY
```

### In your MCP config (e.g., Cursor, Windsurf)

```json
{
  "mcpServers": {
    "iw-spine-network": {
      "command": "npx",
      "args": ["-y", "iw-spine-network"],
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
IntegrateWise Spine Network (this package)
  │
  ▼
Gateway (gateway.integratewise.ai)
  │
  ├── Spine Service (entity queries)
  ├── Intelligence (account insights)
  ├── Knowledge (search)
  └── Governance (action proposals)
```

## Publishing

This package is published to:
- npm as `iw-spine-network`
- Vercel Marketplace as "IntegrateWise Spine Network"
- MCP Directory as "IntegrateWise Spine Network"
- ChatGPT Plugin Store as "IntegrateWise Spine Network"
- Claude Connector Marketplace as "IntegrateWise Spine Network"

## Security

- All requests authenticated via API key
- Tenant isolation enforced at Gateway level
- Read-only by default — actions require governance review
- No direct database access — everything through the Spine

## License

UNLICENSED — IntegrateWise proprietary
