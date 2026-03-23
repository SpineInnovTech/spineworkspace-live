# Schema-Driven Architecture

## Overview

The schema-driven architecture connects `DOMAIN_SPINE_CONFIG` (schema) → Loader → Normalizer (8-stage) → Spine → BFF → UI across all 12 departments.

**Core Principle**: Schema is Backend IP - Frontend NEVER sees `entity_type` names or field names.

```
Backend: entity_type = "account", field = "health_score"
   ↓ BFF Transform
Frontend: section = "Account Management", label = "Health Score"
```

## Data Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SCHEMA-DRIVEN DATA FLOW                              │
└─────────────────────────────────────────────────────────────────────────────┘

  DOMAIN_SPINE_CONFIG
  (12 departments × 11 industries)
         │
         ▼
  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
  │    Loader    │───→│  Normalizer  │───→│    Spine     │
  │              │    │  (8 stages)  │    │  (1 entity   │
  │ • Fetches    │    │              │    │   = 1 table) │
  │   priority   │    │ S3: Filter   │    │              │
  │   fields     │    │ S5: Extract  │    │ • Accounts   │
  │   only       │    │ S6: Validate │    │ • Tasks      │
  └──────────────┘    └──────────────┘    │ • Insights   │
         │                   │             └──────────────┘
         │                   │                    │
         │                   └────────────────────┘
         │                            │
         ▼                            ▼
  ┌──────────────┐             ┌──────────────┐
  │   BFF/API    │             │   BFF/API    │
  │  (Transform) │             │  (Transform) │
  │              │             │              │
  │ • Technical  │             │ • Entity →   │
  │   names      │             │   Section    │
  │ • Organic    │             │ • Field →    │
  │   labels     │             │   Label      │
  └──────────────┘             └──────────────┘
         │                            │
         └────────────┬───────────────┘
                      ▼
               ┌──────────────┐
               │      UI      │
               │              │
               │ • Organic    │
               │   sections   │
               │ • User-friendly│
               │   labels     │
               └──────────────┘
```

## 1:1:1 Mapping

| Schema | Spine | UI |
|--------|-------|-----|
| `entity_type` | Table | Section |
| `priority_fields` | Columns | Fields |
| `industry` + `department` | Schema selection | View configuration |

## Normalizer 8-Stage Pipeline

### S1: Analyze
- Detect entity type from payload
- Resolve tenant schema
- Attach schema to message context

### S2: Classify
- Assign category and priority
- Mark high-value entities

### S3: Filter
```typescript
// Uses schema.entity_types
const isAllowed = schema.entity_types.includes(entityType);
if (!isAllowed) return null; // Drop entity
```

### S4: Refine
- Normalize field names across connectors
- Currency conversion
- Deduplication

### S5: Extract
```typescript
// Uses schema.priority_fields
const priorityFields = schema.priority_fields[entityType];
const extracted = {};
for (const field of priorityFields) {
  if (field in data) extracted[field] = data[field];
}
```

### S6: Validate
```typescript
// Validate field values
for (const field of priorityFields) {
  const error = validateField(field, data[field]);
  if (error) errors.push(error);
}
```

### S7: Sanity
- Anomaly detection
- AI-powered flagging (future)

### S8: Sectorize
- Write to Spine tables
- 1 entity_type = 1 table

## BFF Transform Layer

The BFF converts technical names to organic UI labels:

```typescript
// Backend data
{
  entity_type: "account",
  health_score: 85,
  arr: 100000,
  renewal_date: "2024-12-31"
}

// BFF transforms to
{
  section_id: "accounts",
  display_name: "Acme Corp",
  fields: [
    { label: "Health Score", value: "85", type: "score" },
    { label: "ARR", value: "$100,000", type: "currency" },
    { label: "Renewal Date", value: "Dec 31, 2024", type: "date" }
  ]
}
```

## Frontend Components

### SchemaSection
Renders a section of entities with organic labels only.

```tsx
<SchemaSection
  section={{
    id: "accounts",
    title: "Account Management",
    description: "Track customer health...",
    icon: "Users"
  }}
  entities={transformedEntities}
/>
```

### SchemaDashboard
Full dashboard with all sections.

```tsx
<SchemaDashboard
  view={bffResponse.view}
  isLoading={isLoading}
/>
```

## Schema Configuration

### Domain Spine Config (12 Departments)

```typescript
const DOMAIN_SPINE_CONFIG = {
  CUSTOMER_SUCCESS: {
    entity_types: [
      "account", "contact", "ticket", "engagement",
      "risk_register", "generated_insight", ...
    ],
    priority_fields: {
      account: ["health_score", "arr", "renewal_date", ...],
      risk_register: ["risk_level", "impact", "mitigation_strategy", ...],
      // ...
    }
  },
  // 11 more departments
};
```

### Industry Overrides

```typescript
const INDUSTRY_SPINE_BASE = {
  HEALTHCARE: {
    entity_types_extra: ["compliance_item", "patient_encounter"],
    priority_fields_override: {
      account: ["hipaa_status", "compliance_score", ...]
    }
  },
  // ...
};
```

## Organic Capability Map

Maps internal entity types to user-friendly descriptions:

```typescript
const ORGANIC_CAPABILITY_MAP = {
  CUSTOMER_SUCCESS: [
    { 
      id: "accounts", 
      title: "Account Management", 
      description: "Track customer health...",
      _entity_types: ["account", "people_team"]
    },
    // ...
  ]
};
```

## API Usage

### Hook

```typescript
const { view, isLoading } = useSchemaDashboard();
```

### BFF Endpoint

```
GET /bff/v1/dashboard?department=CUSTOMER_SUCCESS&tenant_id=xxx

Response:
{
  "view": {
    "department": "CUSTOMER_SUCCESS",
    "sections": [...],
    "entities": [...]
  },
  "meta": {
    "schema_version": "v1",
    "entity_count": 42
  }
}
```

## Security Principles

1. **Schema is Backend IP**
   - Frontend NEVER sees `entity_type` names
   - Frontend NEVER sees field names (`health_score`, `arr`)
   - BFF translates everything to organic labels

2. **Schema-Driven Fetching**
   - Loader only fetches `priority_fields` defined in schema
   - Normalizer filters and extracts based on schema
   - No arbitrary data ingestion

3. **Backend Validation**
   - All validation happens in Normalizer S6
   - Schema enforcement at every stage
   - No client-side schema manipulation

## Adding a New Department

1. Add to `DOMAIN_SPINE_CONFIG`:
```typescript
NEW_DEPT: {
  entity_types: ["entity1", "entity2", ...],
  priority_fields: {
    entity1: ["field1", "field2", ...],
  }
}
```

2. Add to `DEPARTMENT_TO_CONFIG_KEY`:
```typescript
NEW_DEPT: "NEW_DEPT"
```

3. Add to `ORGANIC_CAPABILITY_MAP`:
```typescript
NEW_DEPT: [
  { id: "capability1", title: "Capability Name", description: "...", _entity_types: [...] }
]
```

4. Update Normalizer to handle new entity types

5. Add UI components for new capabilities

## Testing

```typescript
// Test schema resolution
const schema = resolveTenantSchema(tenantId, "CUSTOMER_SUCCESS", "SAAS_TECH");
expect(schema.entity_types).toContain("account");

// Test BFF transform
const uiSection = schemaToUISections(schema)[0];
expect(uiSection.title).toBe("Account Management");

// Test normalizer filter
const isAllowed = isEntityTypeAllowed(schema, "account");
expect(isAllowed).toBe(true);
```
