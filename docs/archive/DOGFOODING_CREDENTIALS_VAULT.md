# Dogfooding Credentials Vault Setup

## Your Live MCP Endpoint
```
https://integratewise-mcp-connector.connect-a1b.workers.dev
```

## Required Credentials for Daily Ops

### 1. AI Provider (REQUIRED)
You already have this configured:
- `OPENROUTER_API_KEY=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`

### 2. Email Service (REQUIRED for Morning Brief)
**Option A: SendGrid** (Recommended)
1. Sign up at https://sendgrid.com
2. Create API Key with "Mail Send" permissions
3. Add to vault: `SENDGRID_API_KEY=SG.xxx`

**Option B: Resend** (Easier setup)
1. Sign up at https://resend.com
2. Get API Key
3. Add to vault: `RESEND_API_KEY=re_xxx`

### 3. MCP Connector Token
Currently using placeholder. Generate a real JWT:
```bash
# From your .secrets directory
export MCP_CONNECTOR_API_KEY="iw-live-$(openssl rand -hex 16)"
```

### 4. Calendar Integration (for Morning Brief)
**Google Calendar:**
1. Go to https://console.cloud.google.com
2. Enable Google Calendar API
3. Create OAuth credentials
4. Add: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`

### 5. Task/Project Management
**Linear:**
1. Get API key from https://linear.app/settings/api
2. Add: `LINEAR_API_KEY=lin_api_xxx`

## Credentials Vault Structure

```typescript
// Add to your .env or credentials store
MCP_ENDPOINT=https://integratewise-mcp-connector.connect-a1b.workers.dev
MCP_CONNECTOR_API_KEY=your-generated-jwt

// Email
SENDGRID_API_KEY=SG.xxx
RESEND_API_KEY=re_xxx
SUPPORT_EMAIL=hello@integratewise.ai

// AI
OPENROUTER_API_KEY=sk-or-v1-xxx
DEFAULT_AI_MODEL=anthropic/claude-3.5-sonnet

// Calendar
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_REFRESH_TOKEN=xxx

// Tasks
LINEAR_API_KEY=lin_api_xxx
```

## Quick Test

Test your MCP endpoint:
```bash
curl https://integratewise-mcp-connector.connect-a1b.workers.dev/health
```

Test with AI:
```bash
curl https://integratewise-think.connect-a1b.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Generate a morning brief for IntegrateWise"}'
```
