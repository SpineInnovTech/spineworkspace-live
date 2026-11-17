# Claude host connector coverage — 2026-11-17

Claude is a host. Its connectors are host-controlled capabilities: Claude owns those connections, and Spine references them without taking custody (AGENTS.md, *Connection ownership*). This record maps the 100 managed providers in `packages/connectors/src/managed-provision.ts` to the paths Claude offers today, and records how Claude should reach Spine.

## Decision

Do not install 100 provider connectors in Claude. Connect **Spine Network MCP** to Claude once, as a custom connector, and let the Capability Resolver choose the provider path (Host → Managed provider → IW-native).

- One gateway keeps the frozen MCP architecture: one public agent surface, minimal activation, governed execution.
- Provider connectors added directly to Claude bypass Govern/Hermes and evidence capture. They make Claude a second integration plane next to the product.
- Tool count degrades agent quality. 100 providers would load thousands of tools; Spine Network MCP exposes 29 semantic tools.
- Keep native Claude connectors only for tools the founder uses personally. Spine can treat those connectors as host-controlled capabilities.

## Spine Network MCP as a Claude custom connector

The owner adds it in claude.ai → Settings → Connectors → Add custom connector. An org connector also reaches Claude Desktop, mobile and Claude Code cloud sessions.

- URL: `https://mcp.spineworkspace.com/mcp`. This is the `iw-spine` endpoint in `config/capabilities/mcp-global.json`. In production it routes to the `spineworkspace-mcp-connector` worker (`services/mcp-connector/wrangler.toml`).
- Auth: OAuth. Leave client ID and secret empty, because Claude registers itself dynamically.

Source checks for this path:

- `POST /oauth/register` (dynamic client registration) is enabled when `MCP_EXTERNAL_OAUTH_ENABLED = "true"`. That value is set in all three env blocks of `services/mcp-connector/wrangler.toml`. When it is off, registration returns 403 `private_alpha_only`.
- Dynamic clients get `mcp:tools mcp:resources continuity:read`. They get `continuity:observe` only on request. Writes, execution and approval are never self-registered.
- PKCE S256 is required for public clients. Redirect URIs must match the registered URI exactly, so Claude's callback is accepted as registered.
- Refresh tokens are issued for authorization-code clients, so the connector should not need reauthorization every hour.
- `oauthClientHostId()` labels clients whose name contains "claude" as host `claude-desktop`.

## Claude Code project config

`{repo}/.mcp.json` is the **Devin** projection: key `servers`, `${input:…}` refs, and `DESCOPE_HOST_KEY_DEVIN`, as defined in `config/hosts/host-adapters.json`. Claude Code also reads `{repo}/.mcp.json`, but it expects the `mcpServers` key, so it loads no servers from that file. The file is unchanged. Rewriting it would break Devin.

- Local Claude Code reads the `~/.claude.json` projection from the Command Center. The Claude Code adapter needs `DESCOPE_HOST_KEY_CLAUDE_CODE`, which `docs/architecture/HOST-AUTH-VIA-DESCOPE.md` lists as needing provisioning.
- Claude Code cloud sessions reach Spine through the claude.ai custom connector above.
- Open architecture item: `host-adapters.json` assigns `{repo}/.mcp.json` to Devin only. Two hosts read that path. The Command Center owner should decide whether the path belongs to Claude Code (`mcpServers`) or to Devin.

## Coverage of the 100 managed providers

- **Connected**: a claude.ai org connector is connected.
- **Installed — action**: the connector is installed but needs reconnecting or connecting.
- **Plugin MCP**: a server ships with an installed Claude plugin. It asks for OAuth on first use.
- **Directory**: the connector is listed in the Claude directory but not installed.
- **Spine only**: no native Claude path was found. Spine Network MCP is the route.

Every row is also reachable through Spine Network MCP once the managed-provider account is authorized. HubSpot is outside the 100. It is a connected claude.ai connector and keeps its own authorization path in Spine.

| Claude path | Count |
| --- | ---: |
| Connected | 21 |
| Installed — action | 3 |
| Plugin MCP | 28 |
| Directory | 23 |
| Spine only | 25 |
| **Total** | **100** |

### CRM & Sales (11)

| Provider | Claude path | Note |
| --- | --- | --- |
| Salesforce | Plugin MCP | sales plugin |
| Pipedrive | Directory |  |
| Zoho CRM | Plugin MCP | small-business plugin |
| Copper | Spine only |  |
| Attio | Directory |  |
| Outreach | Plugin MCP | sales plugin |
| Gong | Plugin MCP | sales plugin |
| Apollo | Connected | Apollo.io |
| Dynamics 365 | Spine only | Microsoft 365 connector does not cover Dynamics |
| ZoomInfo | Plugin MCP | sales plugin |
| Salesloft | Directory |  |

### Support (5)

| Provider | Claude path | Note |
| --- | --- | --- |
| Zendesk | Spine only |  |
| Help Scout | Spine only |  |
| Kustomer | Spine only |  |
| Gorgias | Spine only |  |
| ServiceNow | Directory |  |

### Communication (8)

| Provider | Claude path | Note |
| --- | --- | --- |
| Intercom | Plugin MCP | customer-support / design / product plugins |
| Front | Spine only |  |
| Slack | Plugin MCP | 8 plugins; also a directory connector, not installed |
| Microsoft Teams | Connected | via Microsoft 365 |
| Zoom | Plugin MCP | sales / small-business plugins |
| Discord | Spine only |  |
| Gmail | Installed — action | needs reconnect |
| Microsoft Outlook | Connected | via Microsoft 365 |

### Productivity (22)

| Provider | Claude path | Note |
| --- | --- | --- |
| Google Calendar | Connected | connected, not enabled in chat |
| Notion | Connected |  |
| Google Drive | Connected |  |
| Google Sheets | Installed — action | installed, not connected |
| Dropbox | Directory |  |
| Microsoft OneDrive | Connected | via Microsoft 365 |
| Airtable | Plugin MCP | airtable plugin |
| Calendly | Plugin MCP | sales plugin |
| Asana | Installed — action | installed, not connected; also in plugins |
| monday.com | Plugin MCP | product / productivity / sales plugins |
| Trello | Plugin MCP | small-business plugin |
| ClickUp | Connected |  |
| Basecamp | Spine only |  |
| Confluence | Connected | via Atlassian |
| Box | Connected |  |
| Coda | Connected |  |
| SharePoint | Connected | via Microsoft 365 |
| Figma | Connected |  |
| Miro | Directory |  |
| Todoist | Directory |  |
| Egnyte | Plugin MCP | legal plugin |
| Microsoft 365 | Connected |  |

### Marketing (7)

| Provider | Claude path | Note |
| --- | --- | --- |
| Mailchimp | Plugin MCP | small-business plugin |
| Marketo | Spine only |  |
| Klaviyo | Plugin MCP | marketing plugin |
| Webflow | Connected |  |
| LinkedIn | Spine only | only hiring/ads tools in the directory |
| Canva | Connected |  |
| Typeform | Spine only |  |

### Finance (12)

| Provider | Claude path | Note |
| --- | --- | --- |
| QuickBooks | Plugin MCP | small-business plugin |
| Xero | Plugin MCP | small-business plugin |
| Freshbooks | Directory |  |
| Stripe | Plugin MCP | small-business plugin |
| Vyapar | Spine only |  |
| NetSuite | Directory |  |
| Brex | Directory |  |
| Expensify | Plugin MCP | small-business plugin |
| Bill.com | Directory | BILL |
| Sage | Spine only |  |
| Ramp | Plugin MCP | small-business plugin |
| Harvest | Spine only |  |

### Analytics (4)

| Provider | Claude path | Note |
| --- | --- | --- |
| Google Analytics 4 | Spine only | aggregators only (Supermetrics plugin) |
| Tableau | Spine only |  |
| Looker | Spine only |  |
| Power BI | Spine only |  |

### Engineering & Infrastructure (18)

| Provider | Claude path | Note |
| --- | --- | --- |
| GitHub | Plugin MCP | engineering plugin; native in Claude Code |
| GitLab | Spine only |  |
| Bitbucket | Directory | Atlassian MCP v2, not installed |
| Jira | Connected | via Atlassian |
| Linear | Connected |  |
| Azure DevOps | Spine only |  |
| Okta | Spine only |  |
| WorkOS | Directory |  |
| Datadog | Plugin MCP | engineering plugin; needs auth |
| Sentry | Directory |  |
| PagerDuty | Plugin MCP | engineering plugin |
| CircleCI | Connected |  |
| Cloudflare | Connected | Developer Platform; deprecated endpoint |
| Grafana | Directory | Grafana Cloud |
| New Relic | Directory |  |
| Postman | Directory |  |
| n8n | Directory |  |
| Netlify | Connected |  |

### Commerce (2)

| Provider | Claude path | Note |
| --- | --- | --- |
| Shopify | Plugin MCP | small-business plugin |
| BigCommerce | Spine only |  |

### HR & People (8)

| Provider | Claude path | Note |
| --- | --- | --- |
| Workday | Directory | Sana from Workday (agent bridge) |
| BambooHR | Directory |  |
| Greenhouse | Directory |  |
| Lever | Spine only |  |
| Gusto | Plugin MCP | small-business plugin |
| Rippling | Spine only |  |
| Deel | Directory |  |
| Lattice | Directory |  |

### Legal (1)

| Provider | Claude path | Note |
| --- | --- | --- |
| Docusign | Plugin MCP | legal / small-business plugins |

### Data Platforms (2)

| Provider | Claude path | Note |
| --- | --- | --- |
| Snowflake | Plugin MCP | data / finance plugins |
| Databricks | Plugin MCP | data / finance plugins |

## What was checked

- `ListConnectors` on the claude.ai org: 46 connectors installed, 28 connected. Gmail needs reconnecting.
- The `.mcp.json` of each installed Claude plugin, for the plugin-supplied MCP servers.
- `SearchMcpRegistry` for the 47 providers that had no connector or plugin.
- Source: `managed-provision.ts` (100 ids, 12 domains), `registry.ts` (Spine Network MCP, 29 tools), `mcp-global.json`, `host-adapters.json`, and the mcp-connector OAuth and DCR code.

## What this does not prove

- The live endpoint was not reached. This cloud sandbox and the fetch tool could not resolve or tunnel to any `spineworkspace.com` host, so the OAuth discovery documents and the full Claude custom-connector handshake are unverified.
- The directory search covers only part of the Claude directory. **Spine only** means no native path was found. It does not mean none exists.
- Plugin MCP servers were configured but not authorized. In this cloud session they failed with proxy refusals from the environment's network policy, not from missing configuration.
- Connector state is a snapshot from this date. It is L2 runtime data, and this record does not change any registry.
- Earlier guide `docs/evidence/2026-10-17/real-host-activation/chatgpt-connector-setup-guide.md` uses `gateway.spineworkspace.com/mcp`. The canonical registry uses `mcp.spineworkspace.com/mcp`. If the canonical URL fails the OAuth handshake, try the gateway URL and record which one works.
