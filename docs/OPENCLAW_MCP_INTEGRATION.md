# OpenClaw MCP Integration for IntegrateWise

This guide explains how to use OpenClaw as an MCP (Model Context Protocol) server within the IntegrateWise ecosystem.

## Overview

[OpenClaw](https://openclaw.ai) is a personal AI assistant gateway that can be integrated with IntegrateWise through MCP. This allows Cursor IDE and other MCP-compatible tools to:

- Send messages to OpenClaw AI agents
- Access OpenClaw's memory and knowledge base
- Run automated tasks through OpenClaw
- Leverage OpenClaw's multi-channel capabilities

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Cursor / Claude IDE                      │
│                      (MCP Client)                           │
└──────────────────────┬──────────────────────────────────────┘
                       │ MCP Protocol (stdio)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              IntegrateWise MCP Configuration                │
│                   (.cursor/mcp.json)                        │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ openclaw    │  │ integratewise│  │ github/cloudflare  │  │
│  │   (MCP)     │  │   (MCP)      │  │      (MCP)         │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
└─────────┼────────────────┼────────────────────┼─────────────┘
          │                │                    │
          ▼                ▼                    ▼
┌─────────────────┐ ┌──────────────┐ ┌──────────────────────┐
│ OpenClaw Gateway│ │ IntegrateWise│ │   External APIs      │
│ ws://localhost  │ │   Gateway    │ │                      │
└────────┬────────┘ └──────────────┘ └──────────────────────┘
         │
         ▼
┌────────────────────────────────────────┐
│         OpenClaw AI Assistant          │
│  - Claude/GPT/other LLM models         │
│  - Memory & Knowledge Base             │
│  - Multi-channel (Telegram, Discord)   │
│  - Tools & Skills                      │
└────────────────────────────────────────┘
```

## Installation & Setup

### 1. Quick Setup (Recommended)

Run the setup script:

```bash
./scripts/setup-openclaw-mcp.sh
```

This will:
- Check/install OpenClaw
- Start the OpenClaw gateway
- Configure MCP settings
- Create environment file

### 2. Manual Setup

#### Step 1: Install OpenClaw

```bash
# Install OpenClaw globally
npm install -g openclaw@latest

# Verify installation
npx openclaw --version
```

#### Step 2: Configure OpenClaw

```bash
# Run interactive onboarding
npx openclaw onboard --dev

# Or configure for LAN access (allows remote connections)
npx openclaw config set gateway.bind lan
```

#### Step 3: Start OpenClaw Gateway

```bash
# Start gateway
npx openclaw gateway --bind lan --port 18789

# Or use the startup script
~/.openclaw/start-gateway.sh lan
```

#### Step 4: Get Your Auth Token

```bash
# From config file
cat ~/.openclaw/openclaw.json | grep token

# Or using CLI
npx openclaw config get gateway.auth.token
```

#### Step 5: Configure Cursor MCP

The OpenClaw MCP is already configured in `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "openclaw": {
      "command": "npx",
      "args": ["-y", "openclaw-mcp"],
      "env": {
        "OPENCLAW_GATEWAY_URL": "ws://127.0.0.1:18789",
        "OPENCLAW_AUTH_TOKEN": "your-token-here"
      }
    }
  }
}
```

#### Step 6: Restart Cursor

Restart Cursor IDE to load the new MCP configuration. When prompted, enter:
- **Gateway URL**: `ws://127.0.0.1:18789` (or your LAN IP)
- **Auth Token**: From step 4

## Configuration Options

### Local Development (Default)

```json
{
  "OPENCLAW_GATEWAY_URL": "ws://127.0.0.1:18789"
}
```

Access only from your local machine.

### LAN Access (Same Network)

```bash
# Get your local IP
ifconfig | grep "inet " | grep -v 127.0.0.1 | head -1

# Configure OpenClaw for LAN
npx openclaw config set gateway.bind lan

# Use LAN URL in MCP config
{
  "OPENCLAW_GATEWAY_URL": "ws://192.168.0.200:18789"
}
```

### Public Access (With Tunnel)

For remote access, use a tunnel service:

**Option 1: ngrok**
```bash
npx ngrok http 18789
# Use the wss:// URL in MCP config
```

**Option 2: Cloudflare Tunnel**
```bash
cloudflared tunnel --url http://localhost:18789
```

**Option 3: Tailscale (Recommended)**
```bash
# Install and start Tailscale
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up

# Use Tailscale IP
{
  "OPENCLAW_GATEWAY_URL": "ws://100.x.x.x:18789"
}
```

## Using OpenClaw MCP in Cursor

Once configured, you can use OpenClaw through Cursor's agent mode:

### Example Prompts

```
"Ask OpenClaw to help me design a database schema for user management"
```

```
"Use OpenClaw to search my knowledge base for information about REST API best practices"
```

```
"Have OpenClaw remember that we decided to use PostgreSQL for this project"
```

```
"Ask OpenClaw to review this code and suggest improvements"
```

### Available Tools

The OpenClaw MCP provides tools such as:

| Tool | Description |
|------|-------------|
| `openclaw_chat` | Send a message to OpenClaw and get a response |
| `openclaw_agent_run` | Run an OpenClaw agent with specific instructions |
| `openclaw_memory_search` | Search OpenClaw's memory/knowledge base |
| `openclaw_memory_store` | Store information in OpenClaw's memory |
| `openclaw_task_schedule` | Schedule a task through OpenClaw |

## Integration with IntegrateWise

### Combining OpenClaw with IntegrateWise MCP

You can use both MCP servers together:

```
"Search IntegrateWise for the Acme Corp account details, 
 then ask OpenClaw to suggest a customer success strategy"
```

```
"Use OpenClaw to draft an email, then save it to IntegrateWise 
 knowledge base for future reference"
```

### Workflow Example

1. **Data Retrieval** (IntegrateWise MCP):
   ```
   "Get the latest conversation history for customer ABC Corp"
   ```

2. **Analysis** (OpenClaw MCP):
   ```
   "Ask OpenClaw to analyze this conversation and identify key concerns"
   ```

3. **Action** (IntegrateWise MCP):
   ```
   "Create a follow-up task in IntegrateWise based on OpenClaw's analysis"
   ```

## Troubleshooting

### Gateway Connection Issues

**Problem**: Cannot connect to OpenClaw gateway

**Solutions**:
```bash
# Check if gateway is running
npx openclaw health

# Check port
lsof -i :18789

# Restart gateway
pkill -f "openclaw gateway"
npx openclaw gateway --bind lan --port 18789
```

### Authentication Errors

**Problem**: "Invalid token" or authentication failed

**Solutions**:
```bash
# Get current token
npx openclaw config get gateway.auth.token

# Generate new token if needed
npx openclaw config set gateway.auth.token $(openssl rand -hex 32)
```

### MCP Connection Issues

**Problem**: Cursor cannot connect to OpenClaw MCP

**Solutions**:
1. Check `OPENCLAW_GATEWAY_URL` is correct in MCP config
2. Verify `OPENCLAW_AUTH_TOKEN` matches the gateway token
3. Restart Cursor IDE
4. Check MCP logs in Cursor Output panel

### Port Conflicts

**Problem**: Port 18789 already in use

**Solutions**:
```bash
# Find process using port
lsof -i :18789

# Kill process
kill -9 $(lsof -t -i :18789)

# Or use different port
npx openclaw gateway --port 18800
# Update MCP config to use ws://127.0.0.1:18800
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENCLAW_GATEWAY_URL` | WebSocket URL for OpenClaw gateway | `ws://127.0.0.1:18789` |
| `OPENCLAW_AUTH_TOKEN` | Authentication token for gateway | (from config) |
| `OPENCLAW_HOME` | OpenClaw home directory | `~/.openclaw` |

## Advanced Configuration

### Custom OpenClaw Profile

Create a dev profile for IntegrateWise:

```bash
# Create profile
npx openclaw --profile integratewise onboard --dev

# Start with profile
npx openclaw --profile integratewise gateway

# Config location: ~/.openclaw-integratewise/
```

### Auto-Start on Login (macOS)

```bash
# Enable auto-start
launchctl load ~/Library/LaunchAgents/com.openclaw.gateway.plist

# Disable auto-start
launchctl unload ~/Library/LaunchAgents/com.openclaw.gateway.plist
```

### Docker Deployment

```yaml
# docker-compose.yml
version: '3'
services:
  openclaw:
    image: openclaw/openclaw:latest
    ports:
      - "18789:18789"
    volumes:
      - ./openclaw-data:/data
    environment:
      - OPENCLAW_GATEWAY_TOKEN=your-token-here
```

## Security Considerations

1. **Token Management**: Keep your auth token secure and rotate regularly
2. **Network Access**: Use LAN mode only on trusted networks
3. **Public Exposure**: Always use HTTPS/WSS and authentication for public access
4. **Firewall**: Configure firewall rules to restrict access to port 18789

## Resources

- [OpenClaw Documentation](https://docs.openclaw.ai)
- [OpenClaw GitHub](https://github.com/openclaw/openclaw)
- [MCP Protocol Specification](https://modelcontextprotocol.io)
- [IntegrateWise MCP Bridge](../scripts/integratewise-mcp-bridge.mjs)

## Support

For issues related to:
- **OpenClaw**: [OpenClaw Discord](https://discord.gg/openclaw) or GitHub issues
- **IntegrateWise MCP**: Contact IntegrateWise team
- **Cursor MCP**: Cursor support or documentation
