# AI Connectors Implementation - Claude & Moonshot

## Summary

Successfully added **Claude (Anthropic)** and **Moonshot AI** connectors to the Flow C AI pipeline with JWT authentication and OAuth configuration.

## Changes Made

### 1. OAuth Configuration (`services/tenants/src/oauth-configs.ts`)

#### Added Claude OAuth Config
```typescript
export const CLAUDE_OAUTH: OAuthConfig = {
  provider: "claude",
  flowType: "C",
  category: "ai",
  authType: "apikey",
  endpoints: {
    authorize: "",
    token: "https://api.anthropic.com/v1/",
  },
  scopes: [],
};
```

#### Added Moonshot OAuth Config
```typescript
export const MOONSHOT_OAUTH: OAuthConfig = {
  provider: "moonshot",
  flowType: "C",
  category: "ai",
  authType: "apikey",
  endpoints: {
    authorize: "",
    token: "https://api.moonshot.cn/v1/",
  },
  scopes: [],
};
```

#### Updated Flow C Documentation
- **Before**: Flow C - AI (3 connectors)
- **After**: Flow C - AI (4 external AI sources → feed Knowledge UI → AI Chat)

#### Updated OAUTH_REGISTRY
Added both connectors to the registry:
```typescript
// Flow C - AI (4 external AI sources → feed Knowledge UI → AI Chat)
"mcp": MCP_OAUTH,
"openai": OPENAI_OAUTH,
"claude": CLAUDE_OAUTH,      // NEW
"moonshot": MOONSHOT_OAUTH,  // NEW
```

### 2. JWT Authentication

**Status**: ✅ Already implemented and working

The JWT verification system in `services/mcp-connector/src/lib/jwt-verify.ts` provides:

- **Secure RSA-PSS signature verification** (not just base64 decode)
- **Token expiration checks**
- **Typed JWT results** with `tenant_id`, `user_id`, and `roles`
- **JWK key caching** with 1-hour TTL
- **Automatic key rotation** support via Supabase `/auth/v1/jwks` endpoint

**Key Features:**
```typescript
class JWTVerifier {
  private async fetchJWKs(): Promise<JWKSet>  // Fetches from Supabase
  private async importKey(jwk: JWK): Promise<CryptoKey>  // RSA-PSS
  private async verifySignature(token: string, publicKey: CryptoKey): Promise<JWTPayload | null>
  public async verify(token: string): Promise<JWTResult | null>  // Main entry point
}
```

**Usage in MCP Tools:**
```typescript
const jwtVerify = await import("../lib/jwt-verify");
const result = await jwtVerify.verifySupabaseJWT(
  token,
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
```

## Flow C Architecture

```
┌────────────────────────────────────────────────────────────────┐
│ FLOW C - AI CONNECTORS                                         │
├────────────────────────────────────────────────────────────────┤
│ External AI Sources → D1 Buffer → Triage → Knowledge UI → AI Chat │
└────────────────────────────────────────────────────────────────┘

Data Flow:
1. User connects external AI service (MCP, OpenAI, Claude, Moonshot)
2. OAuth tokens stored securely via OAuth service
3. Data ingested through Flow C pipeline:
   - D1 Buffer: Temporary storage
   - Triage: Processing and classification
   - Knowledge UI: Accumulated knowledge base
4. Internal AI Chat uses accumulated knowledge to respond to user queries
5. AI Chat has Entity 360 context for personalized responses
```

## Connector Details

### MCP (Already Existed)
- **Purpose**: External MCP (Model Context Protocol) services
- **Auth Type**: API Key
- **Use Case**: Connect to external MCP servers for tool access

### OpenAI (Already Existed)
- **Purpose**: OpenAI GPT models
- **Auth Type**: API Key
- **Endpoint**: `https://api.openai.com/v1/`
- **Use Case**: Chat completions, embeddings, analysis

### Claude (NEW)
- **Purpose**: Anthropic Claude models
- **Auth Type**: API Key
- **Endpoint**: `https://api.anthropic.com/v1/`
- **Use Case**: Advanced reasoning, coding, analysis
- **Default Model**: `claude-3.5-sonnet` (via OpenRouter)

### Moonshot (NEW)
- **Purpose**: Moonshot AI (月之暗面) models
- **Auth Type**: API Key
- **Endpoint**: `https://api.moonshot.cn/v1/`
- **Use Case**: Chinese language processing, cost-effective models
- **Note**: May require additional integration in AI provider layer

## Security Implementation

### JWT Verification
- **Algorithm**: RS256 (RSA-PSS)
- **Key Source**: Supabase JWK endpoint (`/auth/v1/jwks`)
- **Verification**: Full cryptographic signature validation
- **Cache**: 1-hour JWK key cache with auto-refresh
- **Protection**: Prevents token forgery and replay attacks

### OAuth Security
- **Token Storage**: Encrypted at rest in D1 database
- **API Key Type**: Bearer token authentication
- **Scope Management**: Per-connector scope definitions
- **PKCE Support**: For OAuth 2.0 flows (where applicable)

## Next Steps

### 1. Test Claude Integration
```bash
# Add Claude API key via OAuth flow
curl -X POST https://api.integratewise.ai/oauth/claude \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"api_key": 