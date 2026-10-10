# IW-Spine-Network

**"SpineWorkspace Workbench runs on IW-Spine-Network."**

Connect any AI tool to the full SpineWorkspace ecosystem through the Spine Network.

## What This Is

This package implements the **IW-Spine-Network** public distribution boundary.
It exposes the Spine through MCP and supports the two marketplace artifacts:

- **IW-Spine-Network Plugin** — MCP-backed app, focused embedded UI resources,
  workflow skills and optional templates for compatible AI hosts;
- **IW-Spine-Network MCP** — remote MCP server, optional focused MCP App UI,
  text/JSON fallback and browser Workbench launch.

- **SpineWorkspace** — company and product brand
- **SpineWorkspace Workbench** — the user-facing product surface
- **IW-Spine-Network** — public distribution identity
- **IW Spine Tools** — the public MCP technical interface
- **Continuity** — Workbench module/outcome

AI tools like Cursor, Windsurf, Claude and ChatGPT can connect to query
permitted Spine data, receive grounded context and prepare governed actions.

The Plugin's embedded UI is sandboxed by the host. It does not inspect the
host's DOM or inherit other app credentials. Other host apps participate only
through host composition, explicit delegated binding or a direct IW connector.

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
export IW_GATEWAY_URL=https://gateway.spineworkspace.com
export IW_API_KEY=your-api-key
export IW_TENANT_ID=your-tenant-id

iw-spine-network

# Or with command-line args
iw-spine-network --gateway-url https://gateway.spineworkspace.com --api-key YOUR_KEY
```

### In your MCP config (e.g., Cursor, Windsurf)

```json
{
  "mcpServers": {
    "iw-spine-network": {
      "command": "npx",
      "args": ["-y", "iw-spine-network"],
      "env": {
        "IW_GATEWAY_URL": "https://gateway.spineworkspace.com",
        "IW_API_KEY": "your-api-key"
      }
    }
  }
}
```

## Available Tools

The public inventory is frozen at exactly 29 semantic tools:

1. `get_my_continuity`
2. `get_active_context`
3. `get_my_focus`
4. `get_context`
5. `get_changes`
6. `get_related`
7. `get_history`
8. `get_commitments`
9. `get_decisions`
10. `get_permitted_memory`
11. `get_relevant_knowledge`
12. `ask_twin`
13. `assign_twin`
14. `get_prepared_work`
15. `get_available_actions`
16. `prepare_action`
17. `get_action_plan`
18. `approve_action`
19. `store_in_spine`
20. `get_goals`
21. `get_kpis`
22. `get_signals`
23. `get_work`
24. `get_evidence`
25. `get_business_context`
26. `get_context_continuity`
27. `get_entity_detail`
28. `get_change_impact`
29. `get_impact_summary`

Focused UI resources attach to these tools without adding more tools. Clients
without MCP App UI support receive meaningful text/JSON.

## Architecture

```
AI Tool (Cursor/Windsurf/Claude)
  │
  ▼
IW-Spine-Network (this package)
  │
  ▼
Gateway (gateway.spineworkspace.com)
  │
  ├── Spine Service (entity queries)
  ├── Intelligence (account insights)
  ├── Knowledge (search)
  └── Governance (action proposals)
```

## Publishing

This package supplies artifacts for:

- npm as `iw-spine-network`
- Plugin marketplaces/directories as **IW-Spine-Network Plugin**
- MCP marketplaces/registries as **IW-Spine-Network MCP**
- Vercel and provider marketplaces as their channel-native
  **IW-Spine-Network** package when required

Plugin installation resolves or creates an isolated customer tenant and applies
the Customer Zero-proven reference activation profile. It never shares the
Customer Zero tenant.

## Security

- Marketplace requests use OAuth and Gateway tenant resolution. API keys are
  reserved for explicitly supported CLI/service use.
- Tenant isolation enforced at Gateway level
- Read-only by default — actions require governance review
- No direct database access — everything through the Spine

## License

UNLICENSED — SpineWorkspace proprietary
