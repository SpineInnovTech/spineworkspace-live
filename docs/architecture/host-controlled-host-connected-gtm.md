# SpineWorkspace: Host-Controlled vs Host-Connected Deployment + GTM Architecture

> Canonical architecture for connector deployment models and go-to-market through plugin/MCP marketplaces.
> Generated: 2026-09-14 | Canon v2

---

## 1. Deployment Models

SpineWorkspace supports two connector deployment models. Both share the same Spine contracts,
governance fabric, and reconciliation pipeline. They differ in **who owns the connector runtime
and credentials**.

### 1.1 Host-Controlled (Platform-Owned)

**The platform owns everything.** SpineWorkspace operates the connector runtime, manages OAuth
apps, stores credentials, and dispatches actions on behalf of tenants.

```
┌─────────────────────────────────────────────────────────────┐
│                    SpineWorkspace Platform                     │
│                                                              │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐ │
│  │ Gateway   │──▶│ Govern   │──▶│ Hermes   │──▶│Connector │ │
│  │ (authz)   │   │ (policy) │   │ (plan)   │   │ (dispatch│ │
│  └──────────┘   └──────────┘   └──────────┘   └────┬─────┘ │
│                                                     │        │
│                                              ┌──────▼──────┐ │
│                                              │  Pipedream   │ │
│                                              │  Connect API │ │
│                                              └──────┬──────┘ │
│                                                     │        │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐        │        │
│  │ Spine    │◀──│Promotion │◀──│Reconcile │◀───────┘        │
│  │ (truth)  │   │ (write)  │   │ (verify) │                 │
│  └──────────┘   └──────────┘   └──────────┘                 │
└─────────────────────────────────────────────────────────────┘
         │                                        ▲
         ▼                                        │
┌──────────────────┐                    ┌──────────────────┐
│   Workbench UI   │                    │  External System │
│   (tenant view)  │                    │  (Salesforce,    │
│                  │                    │   HubSpot, etc.) │
└──────────────────┘                    └──────────────────┘
```

**Characteristics:**

- SpineWorkspace registers OAuth apps in each provider (Salesforce Connected App, HubSpot App, etc.)
- Pipedream Connect handles OAuth flow, token storage, token refresh
- Tenant connects via Pipedream Connect UI (hosted by SpineWorkspace)
- Platform dispatches actions via `POST /v1/connect/{project_id}/actions/run`
- Platform receives events via Pipedream webhooks
- Tenant never sees credentials

**Credential flow:**

```
Tenant clicks "Connect Salesforce"
  → SpineWorkspace creates Pipedream Connect token (POST /tokens)
  → Pipedream shows OAuth consent screen
  → Tenant authorizes
  → Pipedream stores tokens, fires webhook
  → SpineWorkspace registers connection in tenant_connections (status: healthy)
```

**Dispatch flow:**

```
Hermes plans execution
  → Connector dispatches via Pipedream (POST /actions/run)
  → Pipedream executes action against provider
  → Result returned (exports, ret, logs)
  → Connector stores outcome
  → Reconciliation observes via Pipedream (GET /accounts/{id})
  → Promotion writes to Spine
```

**When to use:**

- SaaS deployment (SpineWorkspace Cloud)
- Multi-tenant with shared infrastructure
- Tenant doesn't want to manage credentials
- Fastest time-to-value

---

### 1.2 Host-Connected (Tenant-Owned)

**The tenant owns the connector.** SpineWorkspace provides the governance fabric, but the tenant
brings their own connector runtime (Pipedream project, Composio account, or custom adapter).

```
┌─────────────────────────────────────────────────────────────┐
│                    SpineWorkspace Platform                     │
│                                                              │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐ │
│  │ Gateway   │──▶│ Govern   │──▶│ Hermes   │──▶│Connector │ │
│  │ (authz)   │   │ (policy) │   │ (plan)   │   │ (adapter)│ │
│  └──────────┘   └──────────┘   └──────────┘   └────┬─────┘ │
│                                                     │        │
│                                              ┌──────▼──────┐ │
│                                              │  ToolRuntime │ │
│                                              │  Port (SPI)  │ │
│                                              └──────┬──────┘ │
└─────────────────────────────────────────────────────┼────────┘
                                                      │
                    ┌─────────────────────────────────┼────────┐
                    │        Tenant Infrastructure    │        │
                    │                                 ▼        │
                    │  ┌────────────────────────────────────┐  │
                    │  │  Tenant's Pipedream Project        │  │
                    │  │  (or Composio, or custom adapter)  │  │
                    │  │                                    │  │
                    │  │  - Own OAuth apps                  │  │
                    │  │  - Own credentials                 │  │
                    │  │  - Own action configs              │  │
                    │  └──────────────┬─────────────────────┘  │
                    │                 │                         │
                    │                 ▼                         │
                    │  ┌────────────────────────────────────┐  │
                    │  │  External System                   │  │
                    │  │  (Salesforce, HubSpot, etc.)       │  │
                    │  └────────────────────────────────────┘  │
                    └──────────────────────────────────────────┘
```

**Characteristics:**

- Tenant creates their own Pipedream project (or uses Composio, Paragon, etc.)
- Tenant registers their own OAuth apps in each provider
- SpineWorkspace connects to tenant's connector via API key or webhook
- Platform dispatches actions through tenant's connector
- Tenant controls which actions are available
- Platform enforces governance regardless of connector

**Credential flow:**

```
Tenant creates Pipedream project
  → Tenant registers OAuth app in Salesforce
  → Tenant connects Salesforce in their Pipedream project
  → Tenant provides Pipedream API key to SpineWorkspace
  → SpineWorkspace registers connection in tenant_connections (status: healthy)
  → Platform can now dispatch actions through tenant's connector
```

**Dispatch flow:**

```
Hermes plans execution
  → Connector dispatches via tenant's Pipedream (POST /actions/run with tenant's key)
  → Tenant's Pipedream executes action against provider
  → Result returned
  → Connector stores outcome
  → Reconciliation observes
  → Promotion writes to Spine
```

**When to use:**

- Self-hosted / on-premise deployment
- Enterprise tenants with existing connector infrastructure
- Tenant requires full credential control
- Compliance requirements (credentials never leave tenant boundary)

---

## 2. Unified Adapter Architecture

Both models share the same `ToolRuntimePort` interface (GATE-13). The only difference is which
adapter implementation is bound at runtime.

```typescript
// packages/model-gateway/src/tool-runtime-port.ts
export interface ToolRuntimePort {
  execute(request: ToolExecutionRequest): Promise<ToolExecutionResult>;
  observe?(request: ToolObservationRequest): Promise<ToolObservationResult>;
}
```

**Adapter implementations:**

| Adapter                  | Model           | Credential Owner         | Dispatch Target              |
| ------------------------ | --------------- | ------------------------ | ---------------------------- |
| `PipedreamHostAdapter`   | Host-Controlled | Platform (SpineWorkspace) | Platform's Pipedream project |
| `PipedreamTenantAdapter` | Host-Connected  | Tenant                   | Tenant's Pipedream project   |
| `ComposioAdapter`        | Host-Connected  | Tenant                   | Tenant's Composio account    |
| `CustomAdapter`          | Host-Connected  | Tenant                   | Tenant's custom endpoint     |

**Binding at runtime:**

```typescript
// services/connector/src/index.ts
const adapter = createAdapter(connection.connection_type, {
  hostControlled: env.PIPEDREAM_CLIENT_ID && env.PIPEDREAM_CLIENT_SECRET,
  tenantApiKey: connection.api_key,
  projectId: connection.project_id ?? env.PIPEDREAM_PROJECT_ID,
});
```

---

## 3. GTM: Plugin Marketplace

The Plugin Marketplace is the **developer-facing** distribution channel. Plugins are
self-contained capability packages that extend SpineWorkspace with new connectors, actions,
and transformations.

### 3.1 Plugin Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Plugin Marketplace                         │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Plugin Registry (D1 + KV)                            │   │
│  │                                                      │   │
│  │  - Plugin manifest (name, version, capabilities)     │   │
│  │  - Capability declarations (intents, tools, effects) │   │
│  │  - Connector requirements (providers, scopes)        │   │
│  │  - Trust tier (verified, community, experimental)    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Plugin Runtime (isolated execution)                  │   │
│  │                                                      │   │
│  │  - Sandboxed execution (Cloudflare Workers / Durable │   │
│  │    Objects)                                           │   │
│  │  - Capability fabric integration (register semantic   │   │
│  │    + tool capabilities)                               │   │
│  │  - Governance hooks (pre/post dispatch)               │   │
│  │  - Spine access (read/write via API)                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Plugin SDK (@spineworkspace/plugin-sdk)               │   │
│  │                                                      │   │
│  │  - defineCapability() — declare semantic capability   │   │
│  │  - defineTool() — declare tool capability             │   │
│  │  - defineEffect() — declare effect signature          │   │
│  │  - defineGovernance() — declare governance hooks      │   │
│  │  - defineSpineAccess() — declare Spine read/write     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Plugin Manifest

```json
{
  "name": "@iw-plugin/salesforce-followup",
  "version": "1.0.0",
  "description": "Automated follow-up sequences in Salesforce",
  "author": "spineworkspace",
  "trust_tier": "verified",
  "capabilities": [
    {
      "type": "semantic",
      "id": "salesforce-followup",
      "name": "Salesforce Follow-Up",
      "description": "Create and manage follow-up tasks in Salesforce",
      "intents": ["create follow-up", "schedule reminder", "assign task"]
    },
    {
      "type": "tool",
      "id": "salesforce-create-task",
      "capabilityId": "salesforce-followup",
      "provider": "salesforce",
      "connectionType": "oauth",
      "operation": "create",
      "effectSignature": {
        "kind": "task",
        "operation": "create",
        "targetType": "Task"
      },
      "riskClass": "write",
      "scopes": ["api", "refresh_token"]
    }
  ],
  "connectors": [
    {
      "provider": "salesforce",
      "connectionType": "oauth",
      "requiredScopes": ["api", "refresh_token"]
    }
  ],
  "governance": {
    "preDispatch": "validate-followup-config",
    "postDispatch": "log-followup-outcome"
  }
}
```

### 3.3 Plugin GTM Strategy

| Phase        | Action                                                              | Outcome                      |
| ------------ | ------------------------------------------------------------------- | ---------------------------- |
| **Seed**     | Build 5 canonical plugins (Salesforce, HubSpot, Slack, Jira, Gmail) | Prove the model              |
| **Open**     | Publish plugin SDK + docs + marketplace                             | Third-party developers build |
| **Curate**   | Trust tiers (verified → community → experimental)                   | Quality control              |
| **Monetize** | Revenue share on premium plugins                                    | Sustainable ecosystem        |

**Plugin distribution:**

```
Developer publishes plugin
  → Marketplace reviews (automated + manual)
  → Plugin listed in marketplace
  → Tenant installs plugin
  → Plugin capabilities registered in tenant's capability fabric
  → Tenant's existing connections bind to plugin tools
  → Plugin actions governed by existing governance pipeline
```

---

## 4. GTM: MCP Marketplace

The MCP Marketplace is the **AI agent-facing** distribution channel. MCP servers expose
SpineWorkspace capabilities as tools that any AI agent (Claude, GPT, Gemini, custom) can
discover and invoke.

### 4.1 MCP Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    MCP Marketplace                            │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  MCP Server Registry                                  │   │
│  │                                                      │   │
│  │  - Server manifest (name, tools, resources)          │   │
│  │  - Tool declarations (name, description, params)     │   │
│  │  - Resource declarations (URIs, schemas)             │   │
│  │  - Authentication (API key, OAuth, Connect token)    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  MCP Gateway (auth + routing)                         │   │
│  │                                                      │   │
│  │  - Authenticate agent (API key → tenant)             │   │
│  │  - Route tool call to capability fabric              │   │
│  │  - Enforce governance (approval, risk)               │   │
│  │  - Return structured result                          │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  MCP Connectors (provider-specific)                   │   │
│  │                                                      │   │
│  │  @iw-mcp/salesforce — Salesforce tools               │   │
│  │  @iw-mcp/hubspot — HubSpot tools                     │   │
│  │  @iw-mcp/slack — Slack tools                         │   │
│  │  @iw-mcp/jira — Jira tools                           │   │
│  │  @iw-mcp/gmail — Gmail tools                         │   │
│  │  @iw-mcp/generic — Generic HTTP connector            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 MCP Server Manifest

```json
{
  "name": "@iw-mcp/salesforce",
  "version": "1.0.0",
  "description": "Salesforce CRM tools for SpineWorkspace",
  "capabilities": {
    "tools": [
      {
        "name": "salesforce_create_lead",
        "description": "Create a new lead in Salesforce",
        "inputSchema": {
          "type": "object",
          "properties": {
            "first_name": { "type": "string" },
            "last_name": { "type": "string" },
            "email": { "type": "string" },
            "company": { "type": "string" }
          },
          "required": ["last_name", "company"]
        }
      },
      {
        "name": "salesforce_update_opportunity",
        "description": "Update an opportunity in Salesforce",
        "inputSchema": {
          "type": "object",
          "properties": {
            "opportunity_id": { "type": "string" },
            "stage": { "type": "string" },
            "amount": { "type": "number" }
          },
          "required": ["opportunity_id"]
        }
      }
    ],
    "resources": [
      {
        "uri": "spine://tenant/{tenant_id}/contacts",
        "name": "Tenant Contacts",
        "description": "Access tenant's contact data from Spine"
      }
    ]
  },
  "authentication": {
    "type": "api_key",
    "header": "x-iw-api-key"
  }
}
```

### 4.3 MCP Gateway Flow

```
AI Agent calls MCP tool
  → MCP Gateway authenticates (API key → tenant)
  → Gateway resolves tool → capability → connection
  → Gateway enforces governance (approval required? risk class?)
  → If approval needed: queue for human approval, return pending
  → If auto-approve: dispatch via connector
  → Observe outcome
  → Reconcile + promote to Spine
  → Return structured result to agent
```

### 4.4 MCP GTM Strategy

| Phase         | Action                                       | Outcome                        |
| ------------- | -------------------------------------------- | ------------------------------ |
| **Core**      | Build MCP gateway + 5 core connectors        | Prove agent-to-action pipeline |
| **Publish**   | List on Pipedream MCP marketplace + npm      | Discovery by AI developers     |
| **Integrate** | Wire into Claude, GPT, Gemini as MCP servers | Native agent support           |
| **Expand**    | Community MCP server submissions             | Ecosystem growth               |

**MCP distribution channels:**

- Pipedream MCP Marketplace (already exists)
- npm (`@iw-mcp/*`)
- Smithery.ai
- Composio MCP
- Direct integration in AI platforms (Claude Desktop, Cursor, etc.)

---

## 5. Unified Data Flow

Both deployment models and both GTM channels share the same Spine contracts:

```
┌─────────────────────────────────────────────────────────────┐
│                    Spine (Single Source of Truth)             │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Entities  │  │Execution │  │ Memory   │  │ Signals  │   │
│  │ (contacts,│  │ Plans    │  │ (KB,     │  │ (intel,  │   │
│  │  deals,   │  │ (governed│  │  org     │  │  risks,  │   │
│  │  tasks)   │  │  actions)│  │  memory) │  │  opps)   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
│  All writes go through:                                      │
│  Intent → Capability → Connection → Governance → Approval   │
│  → Dispatch → Observe → Reconcile → Promotion → Spine       │
│                                                              │
│  All reads go through:                                       │
│  Query → Projection → Response                               │
└─────────────────────────────────────────────────────────────┘
         ▲                    ▲                    ▲
         │                    │                    │
┌────────┴────────┐  ┌────────┴────────┐  ┌────────┴────────┐
│  Plugin Market  │  │  MCP Market     │  │  Workbench UI   │
│  (developer)    │  │  (AI agent)     │  │  (human)        │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

---

## 6. Phase N Integration with Pipedream

### 6.1 Host-Controlled Phase N Flow

```
1. Tenant clicks "Connect Salesforce" in Workbench
2. SpineWorkspace creates Pipedream Connect token
3. Pipedream shows OAuth consent → tenant authorizes
4. Pipedream fires webhook → SpineWorkspace registers connection
5. Tenant creates execution plan (e.g., "Create follow-up task for Acme Corp")
6. Governance reviews plan → approves
7. Hermes dispatches via Connector → Pipedream (POST /actions/run)
8. Pipedream executes Salesforce action → returns result
9. Connector observes outcome (GET /accounts/{id})
10. Reconciliation verifies effect matches plan
11. Promotion writes to Spine (execution evidence + entity update)
12. Workbench shows updated state
```

### 6.2 Host-Connected Phase N Flow

```
1. Tenant creates Pipedream project + connects Salesforce
2. Tenant provides Pipedream API key to SpineWorkspace
3. SpineWorkspace registers connection in tenant_connections
4. Tenant creates execution plan
5. Governance reviews plan → approves
6. Hermes dispatches via Connector → tenant's Pipedream
7. Tenant's Pipedream executes Salesforce action → returns result
8. Connector observes outcome
9. Reconciliation verifies effect matches plan
10. Promotion writes to Spine
11. Workbench shows updated state
```

### 6.3 Evidence Requirements (Phase N Verification)

Each execution must produce:

- ✅ execution identifier (UUID)
- ✅ actor/principal (tenant + user)
- ✅ tenant (tenant_id)
- ✅ capability (tool_capability_id)
- ✅ target (Salesforce record ID)
- ✅ timestamp (ISO 8601)
- ✅ status (acknowledged / failed / pending)
- ✅ evidence (Pipedream response: exports, ret, logs)
- ✅ result (provider_reference)
- ✅ correlation/trace identifier (x-correlation-id)

---

## 7. Security Boundary

| Concern                | Host-Controlled        | Host-Connected                    |
| ---------------------- | ---------------------- | --------------------------------- |
| Credential storage     | Pipedream (managed)    | Tenant's Pipedream (self-managed) |
| Credential exposure    | Never leaves Pipedream | Never leaves tenant's infra       |
| API key rotation       | Platform manages       | Tenant manages                    |
| OAuth app registration | Platform registers     | Tenant registers                  |
| Scope control          | Platform defines       | Tenant defines                    |
| Audit trail            | Spine (platform)       | Spine (platform) + tenant logs    |

---

## 8. Implementation Status

| Component                    | Status     | Notes                                             |
| ---------------------------- | ---------- | ------------------------------------------------- |
| `ToolRuntimePort` (GATE-13)  | ✅ Done    | `packages/model-gateway/src/tool-runtime-port.ts` |
| `ConnectorCapabilityAdapter` | ✅ Done    | `services/hermes/src/connector-adapter.ts`        |
| Capability dispatch route    | ✅ Done    | `services/connector/src/routes/capability.ts`     |
| Loader dispatch route        | ✅ Done    | `services/loader/src/index.ts`                    |
| Nango adapter                | ✅ Done    | `services/loader/src/lib/nango.ts`                |
| Pipedream adapter            | 🔲 Pending | Needs: clientId, clientSecret, projectId          |
| Pipedream webhook receiver   | 🔲 Pending | Needs: webhook secret (have it)                   |
| Phase N test harness         | 🔲 Pending | End-to-end: dispatch → observe → promote          |
| Plugin SDK                   | 🔲 Pending | `@spineworkspace/plugin-sdk`                       |
| MCP Gateway                  | 🔲 Pending | `@iw-mcp/gateway`                                 |
