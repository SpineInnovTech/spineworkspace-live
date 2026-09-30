# Profiles

This directory contains user and workspace configuration profiles for Kiro and other AI agents.

## Files

| File | Description |
|------|-------------|
| `user-profile.json` | User preferences, agent configurations, MCP servers, models, billing settings, IDE settings, swarm config |
| `workspace-profile.json` | Project architecture, services, packages, agent configurations, billing, IDE, agent-focused, swarm config |
| `README.md` | This documentation |

## user-profile.json

Contains user-level configuration:

- **User Identity**: Name, email, preferences
- **Kiro Settings**: Update mode, Perplexity, Omnicopilot, agent trust, editor settings
- **Agent Focused**: MCP mode enabled, swarm enabled, omniroute routing
- **Agents**: 52+ enabled agents from Zed registry, Devin, Opencode, Qwen, etc.
- **Models**: 3142 models across 6 providers (Cloudflare, OmniRoute, OpenCode, Gemini, Z.ai)
- **MCP Servers**: 58 servers across 7 categories
- **API Keys**: Managed keys and placeholders
- **IDE Settings**: Theme, fonts, timezone, autocorrect
- **Workflows**: Skills and automation
- **Billing**: Minimal strategy with best-free default

## workspace-profile.json

Contains workspace-level configuration for SpineWorkspace/SpineWorkspace:

- **Architecture**: SpineWorkspace, SpineWorkspace, Spine Fabric concepts
- **Database**: Neon Postgres (canonical) + D1/SQLite (edge cache)
- **Services**: 14 core services (spine, connector, pipeline, gateway, hermes, etc.)
- **Packages**: 7 shared packages
- **Agents**: Enabled agents for workspace
- **IDE**: Kiro as primary MCP-enabled editor with agent-focused settings
- **Agent Focused**: MCP mode, swarm enabled, omniroute routing
- **Swarm**: Orchestration via kirocrew-conductor, session types (vibe/spec), autonomy modes
- **Tools**: MCP servers and dev tools
- **Workflow**: Model routing strategies
- **Project Structure**: Apps, services, packages organization

## IDE Configuration (Kiro)

Kiro is configured as the primary MCP-enabled editor:

```json
{
  "update.mode": "start",
  "Perplexity.enableTunnels": true,
  "omnicopilot.defaultReasoningEffort": "xhigh",
  "omnicopilot.exposeToAgentsWindow": true,
  "omnicopilot.defaultContextLength": 1280000,
  "omnicopilot.baseUrl": "http://localhost:20128",
  "kiroAgent.trust.defaultScope": "user",
  "editor.defaultFormatter": "openai.chatgpt"
}
```

## Agent-Focused Setup

Everything is configured for agent-driven development:

- **MCP Mode**: Enabled (`mcp_mode: true`)
- **Agent Routing**: OmniRoute (`auto/best-*` routes)
- **Swarm**: Enabled with kirocrew-conductor orchestration
- **Default Model**: `auto/best-free` (minimal billing)
- **Autonomy Mode**: `autopilot`
- **Session Type**: `spec` (specification-driven)

## Model Routing

| Use Case | Model Route |
|----------|-------------|
| Default | `auto/best-free` |
| High Complexity | `auto/best-reasoning` |
| Coding Tasks | `auto/best-coding-fast` |
| Vision Tasks | `auto/best-vision` |
| Chat | `auto/best-chat` |

## Swarm Configuration

Kiro swarm uses kirocrew-conductor for orchestration:

- **Session Types**: vibe (creative), spec (specification-driven)
- **Autonomy Modes**: autopilot (full), supervised (partial)
- **Orchestration**: kirocrew-conductor

## Billing Strategy

Both profiles use a **minimal billing strategy**:
- Default model: `auto/best-free`
- Route to free models first
- Monitor daily/weekly/monthly usage
- Alerts at 100/500/2000 daily usage

## Last Updated

2026-09-06
