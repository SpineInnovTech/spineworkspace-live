# Flow Classifier: Routing Connectors to A, B, or C

## The Missing Piece

When a user connects a connector, we need to determine **which flow** it follows:
- **Flow A**: Structured data (CRM, Support) → Pipeline → Spine
- **Flow B**: Unstructured data (Email, Docs) → Pipeline → Spine + Knowledge
- **Flow C**: AI data (Chat, MCP) → D1 → Triage → Knowledge UI

## Classification at OAuth Callback

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                     OAUTH CALLBACK WITH FLOW CLASSIFIER                         │
└─────────────────────────────────────────────────────────────────────────────────┘

User clicks "Connect Zendesk"
         │
         ▼
┌─────────────────┐
│   OAuth Flow    │ (User authorizes in Zendesk)
│   (Browser)     │
└────────┬────────┘
         │ Redirect with code
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        TENANTS SERVICE /oauth/callback                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. Verify state token (CSRF protection)                                   │
│                                                                              │
│  2. Exchange code → access token                                           │
│                                                                              │
│  3. Test connection                                                        │
│                                                                              │
│  4. GET TENANT SCHEMA CONFIG                                               │
│     domains: ["CUSTOMER_SUCCESS"]                                          │
│     industry: "SaaS"                                                       │
│                                                                              │
│  5. ╔══════════════════════════════════════════════════════════════════╗   │
│     ║           FLOW CLASSIFIER (The Missing Piece)                    ║   │
│     ╠══════════════════════════════════════════════════════════════════╣   │
│     ║                                                                  ║   │
│     ║  Input: provider = "zendesk"                                     ║   │
│     ║                                                                  ║   │
│     ║  Registry Lookup:                                                ║   │
│     ║    zendesk → {                                                   ║   │
│     ║      category: "support",                                        ║   │
│     ║      defaultFlow: "A",  ◄── STRUCTURED                           ║   │
│     ║      entityTypes: ["ticket", "contact", "account"],              ║   │
│     ║      producesFiles: true                                         ║   │
│     ║    }                                                             ║   │
│     ║                                                                  ║   │
│     ║  Classification Result:                                          ║   │
│     ║    flowType: "A"                                                 ║   │
│     ║    entryService: "loader"                                        ║   │
│     ║    usesPipeline: true                                            ║   │
│     ║    usesTriage: false                                             ║   │
│     ║    spineWriteMode: "direct"                                      ║   │
│     ║    knowledgeWriteMode: "none"                                    ║   │
│     ║                                                                  ║   │
│     ╚══════════════════════════════════════════════════════════════════╝   │
│                                                                              │
│  6. Store connector + classification (atomic)                              │
│     - connectors table                                                     │
│     - connector_flow_classification table                                  │
│                                                                              │
│  7. Update tenant_spine_config.connected_connectors                        │
│                                                                              │
│  8. Route based on flowType:                                               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
   ┌─────┴─────┬─────────────┬─────────────┐
   │           │             │             │
   ▼           ▼             ▼             ▼
┌──────┐  ┌──────┐     ┌──────┐     ┌──────┐
│ FLOW │  │ FLOW │     │ FLOW │     │ SKIP │
│   A  │  │   B  │     │   C  │     │(Error│
│      │  │      │     │      │     │      │
└──┬───┘  └──┬───┘     └──┬───┘     └──────┘
   │         │            │
   ▼         ▼            ▼
Trigger   Trigger      Initialize
Creamy    Creamy       D1 Buffer
Sync      Sync         + Triage
(Flow A)  (Flow B)     (Flow C)
```

## Classification Registry

```typescript
// packages/types/src/flow-classifier.ts

const CONNECTOR_CLASSIFICATION_REGISTRY = {
  // FLOW A: Structured → Pipeline → Spine
  "zendesk": {
    category: "support",
    defaultFlow: "A",
    entityTypes: ["ticket", "contact", "account"],
    producesFiles: true,
  },
  "salesforce": {
    category: "crm",
    defaultFlow: "A",
    entityTypes: ["account", "contact", "opportunity"],
    producesFiles: false,
  },
  
  // FLOW B: Unstructured → Pipeline → Spine + Knowledge
  "gmail": {
    category: "communication",
    defaultFlow: "B",
    entityTypes: ["interaction_event", "contact"],
    producesFiles: true,
  },
  "slack": {
    category: "communication",
    defaultFlow: "B",
    entityTypes: ["interaction_event", "file"],
    producesFiles: true,
  },
  "notion": {
    category: "productivity",
    defaultFlow: "B",
    entityTypes: ["file", "task"],
    producesFiles: false,
  },
  
  // FLOW C: AI → D1 → Triage → Knowledge UI
  "ai-chat": {
    category: "ai",
    defaultFlow: "C",
    entityTypes: ["session", "insight"],
    producesFiles: false,
  },
  "mcp": {
    category: "ai",
    defaultFlow: "C",
    entityTypes: ["session"],
    producesFiles: false,
  },
};
```

## Stored Classification

```sql
-- connectors table
CREATE TABLE connectors (
  id UUID PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  status TEXT DEFAULT 'connected',
  access_token TEXT ENCRYPTED,
  metadata JSONB,
  created_at TIMESTAMP
);

-- NEW: connector_flow_classification table
CREATE TABLE connector_flow_classification (
  connector_id UUID PRIMARY KEY REFERENCES connectors(id),
  tenant_id TEXT NOT NULL,
  
  -- Classification (set at connection time)
  flow_type TEXT NOT NULL, -- 'A', 'B', or 'C'
  classified_at TIMESTAMP NOT NULL,
  classified_by TEXT DEFAULT 'system',
  
  -- Routing config (derived from classification)
  entry_service TEXT NOT NULL, -- 'loader' or 'knowledge'
  entry_endpoint TEXT NOT NULL,
  queue_name TEXT NOT NULL,
  uses_pipeline BOOLEAN NOT NULL,
  uses_triage BOOLEAN NOT NULL,
  
  -- Schema mapping
  source_entity_types TEXT[], -- ['ticket', 'contact']
  target_spine_entity_types TEXT[], -- ['ticket', 'contact']
  knowledge_enabled BOOLEAN NOT NULL,
  
  -- Can be changed later (rare)
  reclassifiable BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Index for routing lookups
CREATE INDEX idx_flow_class_connector ON connector_flow_classification(connector_id);
CREATE INDEX idx_flow_class_tenant ON connector_flow_classification(tenant_id);
```

## Runtime Routing

```typescript
// When sync is triggered, lookup classification

async function routeConnectorSync(connectorId: string) {
  // 1. Get stored classification
  const classification = await db
    .prepare("SELECT * FROM connector_flow_classification WHERE connector_id = ?")
    .bind(connectorId)
    .first();
  
  // 2. Route based on flow_type
  switch (classification.flow_type) {
    case "A":
      return await flowAProcessor.process({
        connectorId,
        entryService: classification.entry_service, // "loader"
        usesPipeline: classification.uses_pipeline, // true
        usesTriage: classification.uses_triage,     // false
        allowedEntityTypes: classification.target_spine_entity_types,
      });
      
    case "B":
      return await flowBProcessor.process({
        connectorId,
        entryService: classification.entry_service, // "loader"
        usesPipeline: classification.uses_pipeline, // true
        usesTriage: classification.uses_triage,     // false
        knowledgeEnabled: classification.knowledge_enabled, // true
        allowedEntityTypes: classification.target_spine_entity_types,
      });
      
    case "C":
      return await flowCProcessor.process({
        connectorId,
        entryService: classification.entry_service, // "knowledge"
        usesPipeline: classification.uses_pipeline, // false
        usesTriage: classification.uses_triage,     // true
        knowledgeEnabled: classification.knowledge_enabled, // true
      });
  }
}
```

## Flow Differences

| Aspect | Flow A (Structured) | Flow B (Context) | Flow C (AI) |
|--------|---------------------|------------------|-------------|
| **Connectors** | Zendesk, Salesforce, HubSpot, Stripe | Gmail, Slack, Notion, Drive | AI Chat, MCP, Custom AI |
| **Entry** | Loader → Pipeline | Loader → Pipeline | D1 Buffer |
| **Pipeline** | ✅ 8 stages | ✅ 8 stages | ❌ No pipeline |
| **Spine** | Direct write | Refs only | ❌ NEVER direct |
| **Knowledge** | ❌ No | ✅ Chunks | ✅ Compounding |
| **Triage** | ❌ No | ❌ No | ✅ Required |
| **Approval** | For actions only | For actions only | For ALL content |

## API Response Examples

### Flow A Response
```json
{
  "success": true,
  "connectorId": "conn_123",
  "provider": "zendesk",
  "flowType": "A",
  "flowName": "Structured Data Flow",
  "message": "Successfully connected Zendesk. Creamy sync started (Flow A: Structured Data Flow)",
  "nextSteps": [
    "Records will appear in Spine within 30 seconds",
    "Entity 360 will show structured data",
    "Full sync will complete in 3 days"
  ]
}
```

### Flow B Response
```json
{
  "success": true,
  "connectorId": "conn_456",
  "provider": "gmail",
  "flowType": "B",
  "flowName": "Unstructured Context Flow",
  "message": "Successfully connected Gmail. Creamy sync started (Flow B: Unstructured Context Flow)",
  "nextSteps": [
    "Documents and emails will be processed for context",
    "Knowledge search will include this content",
    "Files will be linked to relevant entities"
  ]
}
```

### Flow C Response
```json
{
  "success": true,
  "connectorId": "conn_789",
  "provider": "ai-chat",
  "flowType": "C",
  "flowName": "AI Knowledge Flow",
  "message": "Successfully connected AI Chat. AI connector initialized (Flow C: Knowledge UI). Data will be triaged before entering system.",
  "nextSteps": [
    "AI sessions will be captured",
    "Content will go through Triage Center for approval",
    "Approved content will compound in Knowledge UI",
    "AI can use this for future insights"
  ]
}
```

## Complete Wiring with Classifier

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         COMPLETE WIRING WITH CLASSIFIER                         │
└─────────────────────────────────────────────────────────────────────────────────┘

USER: "Connect Zendesk"
         │
         ▼
┌─────────────────┐
│  OAuth Flow     │
│  (Browser)      │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│  TENANTS /oauth/callback                                    │
│                                                              │
│  1. Exchange code → tokens                                  │
│  2. CLASSIFY: zendesk → Flow A                              │
│  3. Store connector + classification                        │
│  4. Route to Flow A handler                                 │
└────────────────────────┬────────────────────────────────────┘
                         │
          ┌──────────────┼──────────────┐
          │              │              │
          ▼              ▼              ▼
    ┌─────────┐   ┌─────────┐   ┌─────────┐
    │ FLOW A  │   │ FLOW B  │   │ FLOW C  │
    │ Zendesk │   │  Gmail  │   │ AI Chat │
    └───┬─────┘   └───┬─────┘   └───┬─────┘
        │             │             │
        ▼             ▼             ▼
   ┌─────────┐   ┌─────────┐   ┌─────────┐
   │ LOADER  │   │ LOADER  │   │   D1    │
   │ Service │   │ Service │   │ Buffer  │
   └────┬────┘   └────┬────┘   └────┬────┘
        │             │             │
        ▼             ▼             ▼
   ┌─────────┐   ┌─────────┐   ┌─────────┐
   │ PIPELINE│   │ PIPELINE│   │ TRIAGE  │
   │8 stages │   │8 stages │   │  BOT    │
   └────┬────┘   └────┬────┘   └────┬────┘
        │             │             │
   ┌────┴────┐   ┌────┴────┐   ┌────┴────┐
   │         │   │         │   │         │
   ▼         │   ▼         │   ▼         │
┌──────┐    │┌──────┐    │┌──────┐    │
│ SPINE│    ││ SPINE│    ││TRIAGE│    │
│direct│    ││ refs │    ││SPACE │    │
└──┬───┘    │└──┬───┘    │└──┬───┘    │
   │        │   │        │   │        │
   │        │   ▼        │   ▼        │
   │        │┌──────┐    │┌──────┐    │
   │        ││KNOW- │    ││APPRO-│    │
   │        ││LEDGE │    ││ VAL  │    │
   │        │└──────┘    │└──┬───┘    │
   │        │   │        │   │        │
   │        │   │        │   ▼        │
   │        │   │        │┌──────┐    │
   │        │   │        ││COMPO-│    │
   │        │   │        ││UNDING│    │
   │        │   │        │└──┬───┘    │
   └────────┴───┴────────┴───┘        │
                   │                  │
                   ▼                  │
            ┌─────────────┐           │
            │  ENTITY 360 │◄──────────┘
            │   (Fusion)  │
            └──────┬──────┘
                   │
                   ▼
            ┌─────────────┐
            │    THINK    │
            │  (AI Engine)│
            └─────────────┘
```

## Implementation Files

| File | Purpose |
|------|---------|
| `packages/types/src/flow-classifier.ts` | Classification registry and logic |
| `packages/types/src/wiring-constants.ts` | Flow routing with classification |
| `services/tenants/src/oauth-callback-with-classifier.ts` | OAuth handler using classifier |

## Summary

The **Flow Classifier** is the "traffic cop" that routes connectors to the correct flow:

1. **At OAuth callback time**, we classify the connector (A, B, or C)
2. **Store the classification** in the database (connector_flow_classification table)
3. **Route to the correct handler** based on flow_type
4. **Runtime sync** uses the stored classification for routing

This ensures:
- ✅ Zendesk → Flow A → Pipeline → Spine
- ✅ Gmail → Flow B → Pipeline → Spine + Knowledge  
- ✅ AI Chat → Flow C → D1 → Triage → Knowledge UI
