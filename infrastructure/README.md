# SpineWorkspace Infrastructure Registry

Centralized configuration and secrets management for the SpineWorkspace platform.

## Structure

```
infrastructure/
├── secrets/
│   ├── registry.yaml              # Single source of truth for all credentials
│   └── .audit.log                 # Secret access audit trail (gitignored)
│
├── config/
│   ├── .env.template              # Template for local development
│   ├── connectors/
│   │   └── catalog.yaml           # 65+ connector definitions
│   ├── mcp/
│   │   └── tools-registry.yaml    # MCP tools exposed by Spine Network
│   ├── spine-network/
│   │   └── manifest.yaml          # IW-Spine-Network Plugin + MCP manifests
│   └── adk/
│       └── manifest.yaml          # Application Development Kit configuration
│
└── README.md                       # This file
```

## Quick Start

### For Local Development

```bash
# 1. Copy template
cp infrastructure/config/.env.template .env.local

# 2. Sync secrets from registry
./scripts/secrets-manager.sh sync all dev

# 3. Done! All services can now load secrets
```

### For Adding a New Secret

1. Add entry to `infrastructure/secrets/registry.yaml`
2. Run: `./scripts/secrets-manager.sh validate`
3. Run: `./scripts/secrets-manager.sh sync all dev`
4. Update your service to read the new env var

## Registries

### 1. Secrets Registry (`infrastructure/secrets/registry.yaml`)

**Purpose:** Single source of truth for all infrastructure credentials

**Contains:**

- Canonical Neon and bounded operational-store configuration
- Redis connection strings (Upstash)
- Blob storage credentials (R2)
- Clerk identity, Nango/provider OAuth and approved model-provider secrets
- Service tokens (MCP, Spine Network)
- Webhook secrets (per provider)
- Feature flags and configuration

**Distribution Map:**

- Cloudflare Workers → Secrets Store (wrangler.toml)
- External Tools → Secrets API (secrets.infra.spineworkspace.com)
- Local Dev → .env.local (secrets-manager.sh sync)

**Example:**

```yaml
secrets:
  database_url:
    name: DATABASE_URL
    type: connection_string
    provider: neon
    scope: shared
    used_by: [spine, gateway, loader, intelligence]
    visibility: secret
```

### 2. Connector Catalog (`infrastructure/config/connectors/catalog.yaml`)

**Purpose:** Central registry for all 65+ connectors

**Contains:**

- Connector metadata (id, name, category, provider)
- Authentication type (OAuth2, API key)
- Supported entities (Account, Contact, Opportunity, etc.)
- Capabilities (read, write, webhooks, webhooks)
- OAuth callback URLs
- Webhook endpoints
- Sync configuration
- Field mappings

**Used By:**

- Marketplace UI (marketplace.spineworkspace.com)
- ADK discovery
- Connector activation pipeline
- Connector health monitoring

**Status Values:**

- `available` — Production-ready, verified with provider
- `beta` — Implemented, basic testing, awaiting provider verification
- `private_alpha` — Internal testing only
- `deprecated` — No longer maintained
- `coming_soon` — Planned, not yet implemented

**Example:**

```yaml
connectors:
  salesforce:
    id: salesforce
    name: Salesforce
    category: crm
    provider: salesforce
    auth_type: oauth2
    status: available
    supported_entities: [Account, Contact, Opportunity, Activity]
    capabilities: [read_entities, write_entities, webhooks]
```

### 3. MCP Tools Registry (`infrastructure/config/mcp/tools-registry.yaml`)

**Purpose:** Define the exact 19 public IW Spine Tools exposed by
IW-Spine-Network

**Contains:**

- Tool definitions (name, version, description)
- Input/output schemas (JSON schema)
- Semantic groups for Continuity, Context, Twin preparation, governed actions
  and Store in Spine
- Authentication requirements
- Rate limits

**Used By:**

- MCP clients (ChatGPT, Claude, Cursor, etc.)
- Tool discovery (/.well-known/mcp-manifest.json)
- IW-Spine-Network Plugin and IW-Spine-Network MCP

**Public inventory:** exactly the 19 names frozen in
`docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md`. UI resources are additive
and never add tools. Provider tools, internal ADK operations and the 55-tool MCP
Pool remain private.

**Example:**

```yaml
tools:
  get_active_context:
    name: get_active_context
    version: 1.0.0
    description: Return the tenant-authorized active context projection
    input_schema: { ... }
    output_schema: { ... }
```

### 4. IW-Spine-Network Manifests (`infrastructure/config/spine-network/manifest.yaml`)

**Purpose:** Distribution manifest for publishing Spine Network to marketplaces

**Contains:**

- Connector definition (name, description, authentication)
- Plugin-directory package (MCP app UI, skills and optional templates)
- MCP-marketplace package (remote 19 tools, optional UI, browser Workbench)
- Capabilities exposed in each distribution
- Endpoints (auth, API, MCP, marketplace)
- Rate limits and quotas
- Rollout phases and submission status
- Support resources

**Used By:**

- Marketplace submission process
- Distribution package builders
- Public documentation

**Distributions:**

- **IW-Spine-Network Plugin** for compatible Plugin Directories
- **IW-Spine-Network MCP** for MCP marketplaces/registries
- channel-native provider packages only when deeper OAuth/webhook/install
  semantics require them

**Example:**

```yaml
connector:
  id: iw-spine-network
  name: IW-Spine-Network
  distributions:
    plugin:
      platform: compatible_plugin_directory
      status: ready_for_submission
      includes: [mcp_app, ui_resources, skills]
    mcp:
      platform: mcp_registry
      status: ready_for_submission
      tool_contract: iw-spine-tools-19
```

### 5. ADK Manifest (`infrastructure/config/adk/manifest.yaml`)

**Purpose:** Application Development Kit configuration for external applications

**Contains:**

- Capability registry (what's available)
- Workspace configuration
- User permissions matrix
- Feature flags
- Rate limits and quotas
- Enterprise configuration

**Used By:**

- External apps at connection time (GET /api/v1/adk/manifest)
- Capability resolver
- Permission validation
- Quota enforcement

**Returned to External Apps:**

```json
{
  "adk_version": "1.0.0",
  "workspace": { "id": "...", "name": "..." },
  "authenticated_user": { "id": "...", "roles": [...] },
  "capabilities_available": [
    { "name": "Spine Entity Query", "available": true, "tools": [...] },
    { "name": "Twin Intelligence", "available": true, "tools": [...] },
    ...
  ],
  "connected_connectors": [...],
  "rate_limits": { "queries_per_minute": 100, ... }
}
```

## Secrets Manager CLI

Centralized distribution tool: `./scripts/secrets-manager.sh`

### Commands

```bash
# Sync secrets to all targets (dev environment)
./scripts/secrets-manager.sh sync all dev

# Sync specific service
./scripts/secrets-manager.sh sync mcp-connector test

# Validate registry integrity
./scripts/secrets-manager.sh validate

# Rotate a secret
./scripts/secrets-manager.sh rotate DESCOPE_PROJECT_ID

# Show audit log
./scripts/secrets-manager.sh audit 30
```

### What It Does

1. **Reads from:** `infrastructure/secrets/registry.yaml`
2. **Writes to:**
   - `.env.local` (local development)
   - `services/*/wrangler.toml` → Cloudflare Secrets Store (production)
3. **Logs:** `infrastructure/secrets/.audit.log` (all access, rotations)

## APIs Exposed to External Applications

### Secrets API

**Endpoint:** `secrets.infra.spineworkspace.com`

```bash
# Get shared secrets (service-to-service auth required)
GET /api/v1/secrets?scope=shared&environment=prod
Authorization: Bearer SERVICE_TOKEN

# Get environment-specific secrets
GET /api/v1/secrets?scope=environment&environment=test
Authorization: Bearer SERVICE_TOKEN
```

### Registry API

**Endpoint:** `registry.spineworkspace.com`

```bash
# Get all connectors (public, no auth)
GET /api/v1/connectors/catalog

# Get specific connector
GET /api/v1/connectors/salesforce

# Get MCP tools
GET /api/v1/mcp/tools

# Get Spine Network manifest
GET /api/v1/spine-network/manifest

# Get ADK manifest (requires auth + workspace membership)
GET /api/v1/adk/manifest
Authorization: Bearer ACCESS_TOKEN
```

## Service Integration

### How Services Use Secrets

**Cloudflare Workers:**

```toml
# services/gateway/wrangler.toml
[env.prod.vars]
DATABASE_URL = "{secret}"  # From Secrets Store
DESCOPE_PROJECT_ID = "..."

[env.prod.secrets]
DESCOPE_MANAGEMENT_KEY    # Value from Secrets Store
NANGO_SECRET_KEY
```

**Node.js Services:**

```bash
# Load from .env.local or process.env
const dbUrl = process.env.DATABASE_URL
const redisUrl = process.env.REDIS_URL
```

**External Tools (v0, Cursor):**

```bash
# Call Secrets API with service token
curl -H "Authorization: Bearer SERVICE_TOKEN" \
  https://secrets.infra.spineworkspace.com/api/v1/secrets?scope=shared
```

## Adding a New Connector

1. **Add to catalog:**

```yaml
# infrastructure/config/connectors/catalog.yaml
connectors:
  new_provider:
    id: new-provider
    name: New Provider
    category: crm
    provider: new_provider
    auth_type: oauth2
    status: beta
    supported_entities: [Entity1, Entity2]
    capabilities: [read_entities, write_entities]
    oauth_callback_url: https://api.spineworkspace.com/oauth/callback/new_provider
    webhook_endpoint: https://api.spineworkspace.com/webhooks/new_provider
```

2. **Add webhook secret (if applicable):**

```yaml
# infrastructure/secrets/registry.yaml
secrets:
  new_provider_webhook_secret:
    name: NEW_PROVIDER_WEBHOOK_SECRET
    type: webhook_secret
    provider: new_provider
    scope: environment
    visibility: secret
```

3. **Update connector catalog distribution:**

- Marketplace automatically loads from registry
- No code changes needed

## Rotation & Security

### Secret Rotation

```bash
./scripts/secrets-manager.sh rotate DESCOPE_PROJECT_ID
```

1. Prompts for new value
2. Updates infrastructure/secrets/registry.yaml
3. Audits the rotation (user, timestamp)
4. Syncs to all targets (dev/test/prod)

### Audit Trail

```bash
./scripts/secrets-manager.sh audit 30
```

Shows all secret access, rotations, and changes in last 30 days:

```json
{
  "timestamp": "2026-07-25T10:30:00Z",
  "user": "alice@spineworkspace.com",
  "action": "rotate_secret",
  "details": "secret=DESCOPE_PROJECT_ID rotated_by=alice@spineworkspace.com"
}
```

## Environment-Specific Overrides

Secrets can have environment-specific values:

```yaml
secrets:
  descope_project_id:
    name: DESCOPE_PROJECT_ID
    environments:
      dev: "P3FsuxiG33B1n0G6601XP9bn75Yp"
      test: "P3FsuxiG33B1n0G6601XP9bn75Yp"
      prod: "P2XyZ1234567890abcdefg" # Different prod value
```

When syncing:

```bash
./scripts/secrets-manager.sh sync all prod
# Uses prod-specific values from registry
```

## Next Steps

1. **Week 1:** Foundation (done ✓)
   - infrastructure/secrets/registry.yaml ✓
   - infrastructure/config/connectors/catalog.yaml ✓
   - infrastructure/config/mcp/tools-registry.yaml ✓
   - infrastructure/config/spine-network/manifest.yaml ✓
   - infrastructure/config/adk/manifest.yaml ✓

2. **Week 2:** APIs
   - Implement Secrets API service
   - Implement Registry API service
   - Implement ADK discovery endpoint

3. **Week 3:** Integration
   - Connect Marketplace to Registry API
   - Test external tool access

4. **Week 4:** Deployment
   - Deploy to test
   - Deploy to production
   - Monitor and verify

## References

- [Secrets Registry](./secrets/registry.yaml)
- [Connector Catalog](./config/connectors/catalog.yaml)
- [MCP Tools Registry](./config/mcp/tools-registry.yaml)
- [Spine Network Manifest](./config/spine-network/manifest.yaml)
- [ADK Manifest](./config/adk/manifest.yaml)
- [Secrets Manager CLI](../scripts/secrets-manager.sh)
