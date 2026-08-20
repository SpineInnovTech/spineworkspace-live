# IW-Spine-Network

**"IntegrateWise Workbench runs on IW-Spine-Network."**

Connect supported AI hosts to the governed IntegrateWise ecosystem through one
canonical Spine Network MCP boundary.

## What This Is

This package implements the **IW-Spine-Network** public, host-neutral
distribution boundary. It exposes the Spine through MCP and supports two forms:

- **IW-Spine-Network host adapters** — a channel-native plugin or configuration
  for OpenAI, Claude, Gemini, VS Code, Windsurf, Cursor, and compatible hosts;
- **IW-Spine-Network MCP** — remote MCP server, optional focused MCP App UI,
  text/JSON fallback and browser Workbench launch.

- **IntegrateWise** — company and product brand
- **IntegrateWise Workbench** — the user-facing product surface
- **IW-Spine-Network** — public distribution identity
- **IW Spine Tools** — the public MCP technical interface
- **Continuity** — Workbench module/outcome

AI tools like Cursor, Windsurf, Claude, Gemini, VS Code and ChatGPT can connect to query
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
export IW_GATEWAY_URL=https://gateway.integratewise.ai
export IW_API_KEY=your-api-key

iw-spine-network

# Or with command-line args
iw-spine-network --gateway-url https://gateway.integratewise.ai --api-key YOUR_KEY
```

### Remote MCP (preferred)

Hosts with Streamable HTTP and OAuth support connect to the canonical resource:

```json
{
  "mcpServers": {
    "iw-spine-network": {
      "type": "http",
      "url": "https://mcp.integratewise.ai/mcp"
    }
  }
}
```

One-Auth derives the user, tenant, workspace, consent and scopes from the
validated OAuth grant. Do not add tenant headers or tenant environment values.

### Local stdio fallback

Use the npm command only for hosts that cannot connect to the remote OAuth MCP
resource. Replace the API-key placeholder through the host's secret facility;
never commit a real key.

```json
{
  "mcpServers": {
    "iw-spine-network": {
      "command": "npx",
      "args": ["-y", "iw-spine-network@1.1.0"],
      "env": {
        "IW_GATEWAY_URL": "https://gateway.integratewise.ai",
        "IW_API_KEY": "your-api-key"
      }
    }
  }
}
```

Ready-to-copy host adapters ship in [`hosts/`](./hosts). They are examples, not
separate MCP implementations:

| Host | Shipped adapter | Connection |
| --- | --- | --- |
| OpenAI ChatGPT/Codex | `plugins/iw-spine-network` in the repository | Remote MCP + OAuth |
| Claude Code | `hosts/claude-code.mcp.json` | Remote MCP + OAuth |
| Gemini CLI | `hosts/gemini-cli.settings.json` | Remote MCP + OAuth |
| VS Code | `hosts/vscode.mcp.json` | Remote MCP + OAuth |
| Windsurf | `hosts/windsurf.mcp.json` | Remote MCP + OAuth |
| Cursor | `hosts/cursor.mcp.json` | npm stdio fallback |
| Other MCP hosts | `hosts/generic-remote.mcp.json` or `hosts/generic-stdio.mcp.json` | Capability-dependent |

The host remains responsible for its own configuration location and OAuth UX.
These adapters do not bundle One-Auth, connectors, the MCP Pool, or Spine schema.

## Available Tools

The public inventory is frozen at exactly 19 semantic tools:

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

Focused UI resources attach to these tools without adding more tools. Clients
without MCP App UI support receive meaningful text/JSON.

## Architecture

```
AI Host (OpenAI/Claude/Gemini/VS Code/Windsurf/Cursor)
  │
  ▼
IW-Spine-Network (this package)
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

This package supplies artifacts for:

- npm as `iw-spine-network`
- Host marketplaces/directories as their thin **IW-Spine-Network** adapter
- MCP marketplaces/registries as **IW-Spine-Network MCP**
- Vercel and provider marketplaces as their channel-native
  **IW-Spine-Network** package when required

Installation starts a connection flow; it does not create authority on its own.
One-Auth and the Gateway resolve an isolated customer tenant/workspace from the
validated identity, membership, consent and server-side activation state. The
adapter never shares Customer Zero or chooses a tenant.

## Security

- Marketplace requests use OAuth and Gateway tenant/workspace resolution.
  API keys are reserved for explicitly supported CLI/service use.
- The CLI never accepts or forwards a caller-selected tenant identifier. Tenant
  isolation is derived and enforced by the Gateway from the validated credential.
- Read-only by default — actions require governance review
- No direct database access — everything through the Spine

## License

UNLICENSED — IntegrateWise proprietary
