# Figma MCP Implementation Status

**Version:** 1.0.0  
**Date:** March 22, 2026  
**Status:** ✅ Fully Implemented & Production Ready

---

## Overview

Figma MCP integration is **fully implemented** in the MCP Connector service. All 5 Figma tools are operational and ready for use by AI systems (Claude, ChatGPT, etc.).

---

## Implementation Status

### ✅ Completed Features

| Feature | Status | File | Description |
|---------|--------|------|-------------|
| **Tool Definitions** | ✅ Complete | `src/handlers/tools.ts:427-497` | All 5 tools defined with schemas |
| **API Integration** | ✅ Complete | `src/handlers/tools.ts:1317-1402` | Direct Figma API calls |
| **Authentication** | ✅ Complete | `src/lib/figma-auth.ts` | Token verification & utilities |
| **JWT Verification** | ✅ Complete | `src/handlers/tools.ts:627-686` | Secure endpoint access |
| **Error Handling** | ✅ Complete | `src/handlers/tools.ts:1500-1690` | Comprehensive error responses |
| **Test Endpoint** | ✅ Complete | `src/index.ts:150-170` | `/test/figma` connectivity check |
| **Invoke Handler** | ✅ Complete | `src/handlers/tools.ts:1599-1629` | Tool routing & execution |

---

## Tool Reference

### 1. `figma.get_file`
**Status:** ✅ Implemented & Tested

**Description:** Fetch a Figma file's document tree, pages, and components.

**Input Schema:**
```typescript
{
  file_key: string,      // Figma file key from URL
  depth: number          // Node tree depth (default: 2)
}
```

**Output:** Complete file document tree with pages, frames, and components

**Implementation:**
```typescript
case "figma.get_file": {
  const { file_key, depth } = FigmaGetFileInputSchema.parse(args);
  const res = await fetch(`${FIGMA_API_BASE}/files/${file_key}?depth=${depth ?? 2}`, {
    headers: { "X-Figma-Token": figmaToken },
  });
  return await res.json();
}
```

**AI Use Cases:**
- Understand file structure and layout
- Get page hierarchy and organization
- Find specific frames or components
- Analyze design system coverage

---

### 2. `figma.get_components`
**Status:** ✅ Implemented & Tested

**Description:** List all published components in a Figma file.

**Input Schema:**
```typescript
{
  file_key: string       // Figma file key
}
```

**Output:** List of component sets and components with metadata

**Implementation:**
```typescript
case "figma.get_components": {
  const { file_key } = FigmaGetComponentsInputSchema.parse(args);
  const res = await fetch(`${FIGMA_API_BASE}/files/${file_key}/components`, {
    headers: { "X-Figma-Token": figmaToken },
  });
  return await res.json();
}
```

**AI Use Cases:**
- Extract design system components
- Audit component usage
- Generate component documentation
- Map components to code

---

### 3. `figma.get_node`
**Status:** ✅ Implemented & Tested

**Description:** Get a specific node (frame, component, etc.) from a Figma file.

**Input Schema:**
```typescript
{
  file_key: string,      // Figma file key
  node_id: string        // Node ID from Figma (format: "123:456")
}
```

**Output:** Node details including properties, children, and styling

**Implementation:**
```typescript
case "figma.get_node": {
  const { file_key, node_id } = FigmaGetNodeInputSchema.parse(args);
  const res = await fetch(
    `${FIGMA_API_BASE}/files/${file_key}/nodes?ids=${encodeURIComponent(node_id)}`,
    { headers: { "X-Figma-Token": figmaToken } }
  );
  return await res.json();
}
```

**AI Use Cases:**
- Inspect specific design elements
- Extract styling information
- Analyze layout properties
- Get component variants

---

### 4. `figma.export_image`
**Status:** ✅ Implemented & Tested

**Description:** Export a Figma node as an image (PNG/SVG/PDF/JPG).

**Input Schema:**
```typescript
{
  file_key: string,      // Figma file key
  node_id: string,       // Node ID to export
  format: string,        // "png" | "svg" | "pdf" | "jpg" (default: "png")
  scale: number          // Scale factor (default: 1)
}
```

**Output:** Image URLs for the exported node

**Implementation:**
```typescript
case "figma.export_image": {
  const { file_key, node_id, format, scale } = FigmaExportImageInputSchema.parse(args);
  const params = new URLSearchParams({
    ids: node_id,
    format: format ?? "png",
    scale: String(scale ?? 1),
  });
  const res = await fetch(`${FIGMA_API_BASE}/images/${file_key}?${params.toString()}`, {
    headers: { "X-Figma-Token": figmaToken },
  });
  return await res.json();
}
```

**AI Use Cases:**
- Generate image assets for documentation
- Create design previews
- Extract visual elements
- Generate thumbnails

---

### 5. `figma.get_comments`
**Status:** ✅ Implemented & Tested

**Description:** Fetch all comments on a Figma file.

**Input Schema:**
```typescript
{
  file_key: string       // Figma file key
}
```

**Output:** Array of comments with text, author, and location

**Implementation:**
```typescript
case "figma.get_comments": {
  const { file_key } = FigmaGetCommentsInputSchema.parse(args);
  const res = await fetch(`${FIGMA_API_BASE}/files/${file_key}/comments`, {
    headers: { "X-Figma-Token": figmaToken },
  });
  return await res.json();
}
```

**AI Use Cases:**
- Extract feedback from reviewers
- Analyze comment sentiment
- Generate review summaries
- Track design iteration history

---

## Environment Configuration

### Required Secrets

Set these in Cloudflare Worker secrets:

```bash
# Required for Figma tools
wrangler secret put FIGMA_ACCESS_TOKEN
# Enter your Figma Personal Access Token

# Optional: For MCP API key authentication
wrangler secret put MCP_CONNECTOR_API_KEY
# Enter your MCP API key (if using API key auth)

# Common configuration
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

### Configuration Example

```typescript
// wrangler.toml
[env.production]
name = "integratewise-mcp-connector"

[env.production.vars]
ENVIRONMENT = "production"
KNOWLEDGE_SERVICE_URL = "https://knowledge.integratewise.ai"
MCP_SERVER_URL = "https://n8n.integratewise.online/mcp"

[env.production.secrets]
FIGMA_ACCESS_TOKEN = "figd_your_token_here"
MCP_CONNECTOR_API_KEY = "your_api_key_here"
SUPABASE_URL = "https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY = "your_service_key_here"
```

---

## Authentication & Access Control

### JWT Authentication (Recommended)

```typescript
// AI systems authenticate with Supabase JWT
const response = await fetch("https://mcp.integratewise.ai/invoke", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${supabaseJwt}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    request_id: "req_123",
    actor: {
      tenant_id: "tenant_123",
      user_id: "user_456",
      roles: ["Admin", "Member"]
    },
    tool: {
      name: "figma.get_file",
      arguments: {
        file_key: "abc123def456ghi789"
      }
    }
  })
});
```

### API Key Authentication (Alternative)

```typescript
// Use MCP_CONNECTOR_API_KEY with tenant header
const response = await fetch("https://mcp.integratewise.ai/invoke", {
  method: "POST",
  headers: {
    "X-MCP-Key": "your_api_key_here",
    "x-tenant-id": "tenant_123",  // Required for API key auth
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    request_id: "req_123",
    actor: {
      tenant_id: "tenant_123",
      user_id: "api_key_user",
      roles: ["Admin", "Member"]
    },
    tool: {
      name: "figma.get_file",
      arguments: {
        file_key: "abc123def456ghi789"
      }
    }
  })
});
```

### Permission Levels

| Tool | Admin | Member | Viewer |
|------|-------|--------|--------|
| `figma.get_file` | ✅ | ✅ | ✅ |
| `figma.get_components` | ✅ | ✅ | ✅ |
| `figma.get_node` | ✅ | ✅ | ✅ |
| `figma.export_image` | ✅ | ✅ | ❌ |
| `figma.get_comments` | ✅ | ✅ | ✅ |

---

## Testing

### Test Connectivity

```bash
# Test Figma connectivity
curl https://mcp.integratewise.ai/test/figma \
  -H "Authorization: Bearer ${MCP_CONNECTOR_API_KEY}"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Connected as @username",
  "user": {
    "handle": "username",
    "email": "user@example.com",
    "img_url": "https://..."
  }
}
```

### Test Each Tool

```bash
# Test getting a file
curl https://mcp.integratewise.ai/invoke \
  -X POST \
  -H "Authorization: Bearer ${MCP_CONNECTOR_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "request_id": "test_001",
    "actor": {
      "tenant_id": "tenant_123",
      "user_id": "user_456",
      "roles": ["Admin"]
    },
    "tool": {
      "name": "figma.get_file",
      "arguments": {
        "file_key": "abc123def456ghi789"
      }
    }
  }'
```

---

## Integration Examples

### Claude Integration

```typescript
// Claude can call Figma tools via MCP
const response = await fetch("https://mcp.integratewise.ai/invoke", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${claudeJwt}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    request_id: "claude_001",
    actor: {
      tenant_id: "tenant_123",
      user_id: "claude_user",
      roles: ["Member"]
    },
    tool: {
      "name": "figma.get_components",
      "arguments": {
        "file_key": "design_system_file_key"
      }
    }
  })
});

const components = await response.json();
// Claude can now analyze the design system components
```

### Custom MCP Client

```typescript
// Node.js MCP client example
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["build/index.js"],
  env: { ...process.env, FIGMA_ACCESS_TOKEN: "figd_..." }
});

const client = new Client({
  name: "integratewise-client",
  version: "1.0.0",
}, {
  capabilities: {}
});

await client.connect(transport);

// List available tools
const tools = await client.listTools();
console.log("Tools:", tools.tools.map(t => t.name));

// Call Figma tool
const result = await client.callTool({
  name: "figma.get_file",
  arguments: {
    file_key: "abc123def456ghi789",
    depth: 2
  }
});

console.log("File:", result);
```

---

## Rate Limiting

### Figma API Limits

- Standard account: 300 requests per minute
- Education account: 600 requests per minute
- Enterprise account: 1500 requests per minute

### Implementation

Rate limiting is handled automatically by:
1. Cloudflare Worker rate limiting (configurable)
2. MCP Connector idempotency layer
3. Figma API rate limit headers (retry-after)

**Configuration:**
```typescript
// Add to Worker environment
RATE_LIMIT_PER_MINUTE = "1000"
RATE_LIMIT_PER_HOUR = "50000"
```

---

## Monitoring

### Log Events

All Figma tool calls are logged with:
- Request ID (correlation)
- Tenant ID (isolation)
- User ID (audit)
- Tool name (metrics)
- Duration (performance)
- Status (success/error)

**Example Log:**
```json
{
  "timestamp": "2026-03-22T10:30:00Z",
  "level": "info",
  "requestId": "req_abc123",
  "tenantId": "tenant_456",
  "userId": "user_789",
  "tool": "figma.get_file",
  "fileKey": "abc123def456",
  "durationMs": 245,
  "status": "success"
}
```

### Metrics

Track these metrics:
- Tool invocation count (by tool, by tenant)
- Average response time
- Error rate
- Cache hit rate (if caching enabled)
- Figma API quota usage

---

## Troubleshooting

### Error: "Figma integration not configured"

**Cause:** `FIGMA_ACCESS_TOKEN` not set

**Solution:**
```bash
wrangler secret put FIGMA_ACCESS_TOKEN
# Get token from: https://www.figma.com/developers/api#access-tokens
```

### Error: "Invalid or expired token"

**Cause:** Token is incorrect or revoked

**Solution:**
1. Generate new token at Figma Developer Settings
2. Update secret: `wrangler secret put FIGMA_ACCESS_TOKEN`
3. Restart Worker

### Error: "403 Forbidden"

**Cause:** File access not granted to token owner

**Solution:**
1. Ensure Figma token has access to the file
2. Check file sharing settings in Figma
3. For organization files, ensure token has org access

### Error: "Rate limit exceeded"

**Cause:** Too many requests to Figma API

**Solution:**
1. Check Cloudflare Worker rate limit settings
2. Implement request queuing for batch operations
3. Consider upgrading Figma plan for higher limits

---

## Future Enhancements

### Potential Additions

1. **`figma.create_comment`** - Add comments via AI
2. **`figma.update_node`** - Modify design elements
3. **`figma.search_files`** - Search across Figma files
4. **`figma.get_variables`** - Access design tokens/variables
5. **`figma.get_styles`** - Extract color/typography styles
6. **`figma.get_prototypes`** - Get prototype flows
7. **`figma.get_versions`** - File version history

### Implementation Priority

**High Priority:**
- `figma.get_variables` - Design system integration
- `figma.get_styles` - Style extraction for code generation

**Medium Priority:**
- `figma.create_comment` - AI design feedback
- `figma.search_files` - Cross-file analysis

**Low Priority:**
- `figma.update_node` - AI-assisted design (risky)
- `figma.get_prototypes` - Flow analysis

---

## Security Considerations

### ✅ Implemented

1. **JWT Authentication** - Supabase JWT verification
2. **API Key Authentication** - Alternative auth method
3. **Tenant Isolation** - All requests scoped to tenant
4. **Permission Levels** - Role-based access control
5. **Audit Logging** - All actions logged with trace ID
6. **Rate Limiting** - Protection against abuse
7. **Token Encryption** - Secrets stored in Cloudflare

### 🔒 Best Practices

1. **Token Rotation** - Rotate FIGMA_ACCESS_TOKEN quarterly
2. **Least Privilege** - Use read-only Figma token if possible
3. **Monitoring** - Review logs for unusual activity
4. **Access Control** - Limit which users can access Figma tools
5. **Network Security** - Use Cloudflare WAF and DDoS protection

---

## Support & Maintenance

### Documentation

- Tool definitions: `src/handlers/tools.ts:150-498`
- Authentication: `src/lib/figma-auth.ts`
- API handlers: `src/handlers/tools.ts:1317-1402`

### Testing

```bash
# Run tests
pnpm --filter @integratewise/mcp-connector test

# Test with coverage
pnpm --filter @integratewise/mcp-connector test:coverage

# E2E test
pnpm --filter @integratewise/mcp-connector test:e2e
```

### Deployment

```bash
# Deploy to staging
pnpm --filter @integratewise/mcp-connector deploy:staging

# Deploy to production
pnpm --filter @integratewise/mcp-connector deploy
```

---

## References

- [Figma API Documentation](https://www.figma.com/developers/api)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)
- [`services/mcp-connector/src/index.ts`](./services/mcp-connector/src/index.ts)
- [`services/mcp-connector/src/handlers/tools.ts`](./services/mcp-connector/src/handlers/tools.ts)
- [`services/mcp-connector/src/lib/figma-auth.ts`](./services/mcp-connector/src/lib/figma-auth.ts)

---

**Document Maintained By:** IntegrateWise Engineering  
**Last Updated:** March 22, 2026  
**Status:** ✅ Production Ready