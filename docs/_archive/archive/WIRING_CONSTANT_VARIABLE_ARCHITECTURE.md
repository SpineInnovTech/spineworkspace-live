# Wiring Architecture: Constant Flow + Variable Schema

> **Principle**: Same wiring sequence for all flows, different schemas per department/industry.

## The Pattern

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CONSTANT (Never Changes)                            │
│                                                                              │
│   OAuth → Loader → Pipeline → Spine → Entity 360 → Think → Govern → HITL → Act│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Inject at each stage
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          VARIABLE (Tenant-Specific)                         │
│                                                                              │
│   {                                                                          │
│     tenantId: "t_123",                                                      │
│     domains: ["CUSTOMER_SUCCESS", "SERVICE"],                               │
│     industry: "SaaS",                                                       │
│     allowedEntityTypes: ["account", "contact", "ticket", "engagement"],    │
│     connectedConnectors: ["zendesk", "salesforce", "gmail"],               │
│     factFamilies: {                                                         │
│       zendesk: ["support_service", "risks"],                               │
│       salesforce: ["account_commercial"],                                  │
│       gmail: ["engagements"]                                               │
│     }                                                                        │
│   }                                                                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## How It Works

### 1. Constant: Flow Sequence

```typescript
const FLOW_SEQUENCE = [
  { stage: "oauth",     service: "tenants",      endpoint: "/v1/connectors/:provider/callback" },
  { stage: "loader",    service: "loader",       endpoint: "/api/v1/sync/trigger" },
  { stage: "pipeline",  service: "normalizer",   endpoint: "/queue/pipeline" },
  { stage: "spine",     service: "spine-v2",     endpoint: "/v1/spine/:entity_type" },
  { stage: "entity360", service: "workflow",     endpoint: "/v1/views/account-360" },
  { stage: "think",     service: "intelligence", endpoint: "/v1/think/analyze" },
  { stage: "govern",    service: "intelligence", endpoint: "/v1/govern/evaluate" },
  { stage: "hitl",      service: "workflow",     endpoint: "/v1/hitl/queue" },
  { stage: "act",       service: "intelligence", endpoint: "/v1/act/execute" },
];
```

### 2. Variable: Schema Config (per Tenant)

```typescript
const schemaConfig = {
  tenantId: "t_123",
  domains: ["CUSTOMER_SUCCESS"],  // ← Changes by department
  industry: "SaaS",               // ← Changes by industry
  allowedEntityTypes: [           // ← Derived from domains
    "account", "contact", "ticket", 
    "engagement", "risk", "success_plan"
  ],
  connectedConnectors: ["zendesk", "salesforce"],  // ← Changes by user selection
};
```

### 3. Execution: Constant + Variable

```typescript
// At each stage, pass both
for (const step of FLOW_SEQUENCE) {
  await callService({
    service: step.service,           // ← Constant
    endpoint: step.endpoint,         // ← Constant
    schema: schemaConfig,            // ← Variable
    data: payload,
  });
}
```

## Stage-by-Stage Wiring

| Stage | Constant (Service) | Variable (Schema Used) |
|-------|-------------------|------------------------|
| **OAuth** | `tenants` service | `connectedConnectors` list |
| **Loader** | `loader` service | `allowedEntityTypes` filter |
| **Pipeline** | `normalizer` 8 stages | `domains` → entity type filter |
| **Spine** | `spine-v2` writer | Entity tables per `allowedEntityTypes` |
| **Entity 360** | `workflow` fusion | All Spine + Knowledge by schema |
| **Think** | `intelligence` | Fact families from `connectedConnectors` |
| **Govern** | `intelligence` | Policies per `domains` |
| **HITL** | `workflow` | Approval queues per `domains` |
| **Act** | `intelligence` | Write-back to `connectedConnectors` |

## Flow Types (Same Constant, Different Output)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ FLOW A: Structured (CRM, Support tickets)                                   │
│                                                                              │
│   OAuth → Loader → Pipeline → Spine (truth) → Entity 360                    │
│                                    ↑                                         │
│                              No Knowledge                                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ FLOW B: Unstructured (Email, Docs, Chat)                                    │
│                                                                              │
│   OAuth → Loader → Pipeline → Spine (refs) ─┬─→ Entity 360                  │
│                               ↓             │                                │
│                         Knowledge (chunks) ─┘                                │
│                                                                              │
│   Dual write: Spine refs + Knowledge chunks                                  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ FLOW C: AI/Knowledge (Chat, MCP)                                            │
│                                                                              │
│   OAuth → D1 Buffer → Triage Bot → Triage Space → User Approval             │
│                                                              ↓               │
│                                                    Compounding Space         │
│                                                              ↓               │
│                                            Entity 360 (if linked)           │
│                                                                              │
│   NEVER direct to Spine. Only via Act → write-back → re-ingestion           │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Schema Variations by Domain

| Domain | Allowed Entity Types | Typical Connectors |
|--------|---------------------|-------------------|
| **SALES** | account, contact, deal, opportunity, activity | Salesforce, HubSpot, Gmail |
| **CUSTOMER_SUCCESS** | account, contact, ticket, engagement, success_plan, risk | Zendesk, Intercom, Salesforce |
| **SERVICE** | ticket, contact, account, resolution | Freshdesk, Front, Help Scout |
| **PRODUCT_ENGINEERING** | project, issue, ticket, pull_request, deployment | Jira, GitHub, Linear |

## Code Example

```typescript
import { getFlowSequence, FLOW_TYPE_ROUTING } from "@integratewise/types";

// Constant: Same for all tenants
const sequence = getFlowSequence("A", {
  // Variable: Different per tenant
  tenantId: "t_123",
  domains: ["CUSTOMER_SUCCESS"],
  industry: "SaaS",
  allowedEntityTypes: ["account", "contact", "ticket"],
  fieldBindings: [...]
});

// Execute
for (const { stage, routing, schema } of sequence) {
  console.log(`Stage: ${stage} → ${routing.service}`);
  console.log(`Schema allows: ${schema.allowedEntityTypes.join(", ")}`);
  
  // Call the service with schema context
  await fetch(`https://${routing.service}${routing.endpoint}`, {
    method: routing.method,
    headers: { "x-tenant-id": schema.tenantId },
    body: JSON.stringify({ schema, data })
  });
}
```

## Benefits

1. **Single Wiring Definition**: One place to change the flow sequence
2. **Schema-Driven**: Each tenant gets their own schema injected
3. **Type-Safe**: Constants are typed, variables are validated
4. **Testable**: Can test wiring separately from schema logic
5. **Composable**: Easy to add new stages or flows
