# Figma MCP Integration Guide

## Quick Start (5 minutes)

### 1. Generate Figma Personal Access Token

**Option A: Via Figma Website (Recommended)**
1. Go to [Figma Developer Settings](https://www.figma.com/developers/api#access-tokens)
2. Scroll to **"Personal access tokens"**
3. Click **"Generate new token"**
4. Name: `IntegrateWise MCP Server`
5. Copy the token (format: `figd_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

**Option B: Via API (using your clientID/clientSecret)**

```bash
curl -X POST "https://www.figma.com/api/oauth/token" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "grant_type=client_credentials"
```

### 2. Configure Token in Cloudflare

```bash
cd services/mcp-connector

# Set Figma token (paste when prompted)
npx wrangler secret put FIGMA_ACCESS_TOKEN

# Set production API key
echo "svc_bellcurve" | npx wrangler secret put MCP_CONNECTOR_API_KEY
```

### 3. Deploy MCP Connector

```bash
npx wrangler deploy
```

### 4. Verify Installation

```bash
# Check health endpoint (should show figma.* tools)
curl https://integratewise-mcp-connector.your-subdomain.workers.dev/health

# Test Figma connectivity
curl https://integratewise-mcp-connector.your-subdomain.workers.dev/test/figma
```

## Available Figma MCP Tools

Once configured, these 5 tools become available:

### 1. `figma.get_file`
```json
{
  "file_key": "abc123def456ghi789",
  "depth": 2
}
```
Fetches complete Figma file structure including pages, frames, and components.

### 2. `figma.get_components`
```json
{
  "file_key": "abc123def456ghi789"
}
```
Extracts all component definitions with their properties and variants.

### 3. `figma.get_node`
```json
{
  "file_key": "abc123def456ghi789",
  "node_id": "123:456"
}
```
Gets detailed information about a specific node/component.

### 4. `figma.export_image`
```json
{
  "file_key": "abc123def456ghi789",
  "node_id": "123:456",
  "format": "png",
  "scale": 2
}
```
Exports a node as an image (PNG, SVG, JPG).

### 5. `figma.get_comments`
```json
{
  "file_key": "abc123def456ghi789"
}
```
Retrieves all comments on a Figma file.

## Design System Sync Architecture

### Current Problem
Your UI has **3 competing design systems**:
- **Brand palette**: `#4154a3`, `#eb4379` (12 colors)
- **Antigravity**: `#4285f4`, `#7c3aed`, `#db2777` (5 gradient colors)
- **Figma L1/L2**: `#1b2544`, `#6b7dc4` (workspace theme)
- **Marketing**: `#059669`, `#0f1a15` (landing pages)
- **Bridge UI**: `#38b2ac`, `#4299e1`, `#9b66ff`, `#f64a8a`

**Result**: 40+ hardcoded hex values, inconsistent components, theme leakage.

### Solution: Figma as Single Source of Truth

```
Figma Design System
        ↓
MCP get_file → Extract tokens (colors, typography, spacing)
        ↓
Generate CSS Variables
        ↓
Auto-update components with correct tokens
        ↓
Visual regression tests
        ↓
Perfect UI consistency ✨
```

### Implementation Roadmap

#### Phase 1: Foundation (Today)
- ✅ MCP Connector with Figma tools
- 🔄 **YOU ARE HERE** → Add FIGMA_ACCESS_TOKEN
- Create `src/styles/figma-tokens.css` generator
- Replace hardcoded colors with CSS variables

#### Phase 2: Component Audit (This Week)
- Audit 51 landing/ui components for duplicates
- Consolidate Button, Card, Input variants
- Map all inline styles to Tailwind classes
- Create Figma component library

#### Phase 3: Automated Sync (Next Week)
- GitHub Action: Figma → tokens on commit
- Generate TypeScript token types
- Visual regression with Percy/Chromatic
- Document "Figma-first" workflow

## Testing Your Integration

### Manual Test

```bash
# 1. Check tools are enabled
curl https://your-mcp-worker.workers.dev/tools | grep figma

# Should output:
# "figma.get_file"
# "figma.get_components"
# "figma.get_node"
# "figma.export_image"
# "figma.get_comments"

# 2. Test with actual Figma file
export MCP_API_KEY="svc_bellcurve"
export MCP_WORKER="https://your-mcp-worker.workers.dev"

curl -X POST "$MCP_WORKER/invoke" \
  -H "Authorization: Bearer $MCP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "figma.get_file",
    "arguments": {
      "file_key": "YOUR_FIGMA_FILE_KEY"
    }
  }'
```

### Automated Test

Run the setup script:

```bash
cd services/mcp-connector
./scripts/setup-figma.sh
```

## Troubleshooting

### "Figma integration not configured"
- FIGMA_ACCESS_TOKEN not set in Cloudflare
- Token expired or invalid format
- Solution: Regenerate token and re-run `wrangler secret put`

### Tools not appearing in /tools
- Worker not deployed after setting token
- Solution: Run `wrangler deploy`

### Token verification fails
- Network connectivity issue
- Figma API downtime
- Solution: Check status at https://www.figma.com/api

## Security Best Practices

1. **Never commit tokens**: Use `wrangler secret put` exclusively
2. **Token permissions**: Generate with minimal required scopes
3. **Rotation**: Regenerate tokens quarterly
4. **Audit logging**: All tool invocations are logged with requestId
5. **Rate limiting**: Figma API has 1000 requests/hour limit

## Next Steps

Once Figma MCP is active:

1. **Design Token Sync**: Create script to pull colors, spacing, typography
2. **Component Generation**: Auto-generate React components from Figma
3. **Visual Testing**: Set up Chromatic for visual regression
4. **Documentation**: Create living style guide from Figma

---

**Status**: 🟡 Pending token configuration
**Blocker**: FIGMA_ACCESS_TOKEN not set in Cloudflare
**Action**: Run setup script above