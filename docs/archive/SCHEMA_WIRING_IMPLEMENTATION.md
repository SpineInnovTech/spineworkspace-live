# Schema Wiring Implementation Summary

## What Was Built

### 1. Shared Schema Types (`packages/types/src/schema.ts`)

**Core Types:**
- `SpineConfigShape` - Shape of department schema config
- `ResolvedSchema` - Fully resolved schema for a tenant
- `NormalizerStage` - 8-stage pipeline types
- `OrganicCapability` - User-friendly capability descriptions
- `ValidationError` - Field validation errors

**Constants:**
- `DOMAIN_SPINE_CONFIG` - 12 departments with entity_types and priority_fields
- `DEPARTMENT_TO_CONFIG_KEY` - Department ID mapping
- `INDUSTRY_SPINE_BASE` - Industry-specific overrides
- `ORGANIC_CAPABILITY_MAP` - Frontend-facing capability descriptions

**Functions:**
- `getSpineConfig(industry, department)` - Composes base + industry override
- `normalizeDepartmentId(raw)` - Normalizes legacy department IDs
- `resolveTenantSchema(...)` - Resolves full schema for tenant
- `isEntityTypeAllowed(schema, entityType)` - S3 Filter logic
- `getPriorityFields(schema, entityType)` - S5 Extract logic
- `validateFieldValue(field, value)` - S6 Validate logic
- `fieldToOrganicLabel(fieldName)` - BFF transform helper
- `entityToOrganicSection(entityType)` - BFF section mapping

### 2. Schema Accessor (`packages/types/src/schema-accessor.ts`)

**SchemaAccessor Class:**
- `resolveSchema(tenantId, department, industry)` - Resolves with caching
- `filterEntityType(schema, entityType)` - S3 stage helper
- `extractFields(schema, entityType)` - S5 stage helper
- `validateField(field, value)` - S6 stage helper
- `validateEntity(schema, entityType, data)` - Full entity validation
- `getCapabilities(department)` - Get organic capabilities
- `toOrganicLabel(fieldName)` - Transform to UI label
- `toOrganicSection(entityType)` - Transform to section title

**Pipeline Helpers:**
- `stage3Filter(schema, inputs)` - S3 Filter implementation
- `stage5Extract(schema, input)` - S5 Extract implementation
- `stage6Validate(schema, input)` - S6 Validate implementation
- `createPipelineMessage(...)` - Create pipeline message

**Types:**
- `PipelineMessage` - 8-stage pipeline message
- `PipelineEntity` - Entity within pipeline
- `StageResult` - Stage processing result
- `SchemaCache` - Cache interface
- `SchemaDatabase` - Database interface

### 3. BFF Transform Layer (`packages/types/src/bff-transform.ts`)

**Transform Functions:**
- `schemaToUISections(schema)` - Convert schema to UI sections
- `transformEntityForUI(schema, entity)` - Transform single entity
- `transformEntitiesForUI(schema, entities)` - Transform multiple entities
- `buildDashboardView(schema, entities)` - Complete dashboard view
- `buildBFFResponse(schema, spineData)` - BFF API response builder

**Loader Integration:**
- `buildConnectorFetchConfig(schema, entityType)` - Connector fetch config
- `getRequiredConnectors(schema)` - Required connectors for schema

**UI Types:**
- `UISection` - UI section definition
- `UIField` - UI field definition
- `UITransformedEntity` - Transformed entity for UI
- `UIDashboardView` - Complete dashboard view

### 4. Normalizer Integration (`services/normalizer/src/index.ts`)

**Updated Stages:**
- **S1 (Analyze)**: Resolves schema using `resolveSchemaForTenant()`
- **S3 (Filter)**: Uses `SchemaAccessor.filterEntityType()` to drop non-schema entities
- **S5 (Extract)**: Uses `SchemaAccessor.extractFields()` to prune to priority fields
- **S6 (Validate)**: Uses `SchemaAccessor.validateEntity()` for field validation

**Caching:**
- In-memory schema cache (5 min TTL)
- KV cache integration (24 hour TTL)

### 5. React UI Components (`apps/web/src/components/schema-driven/`)

**SchemaSection.tsx:**
- Renders section with organic labels only
- Displays entities with field badges
- Loading and empty states
- Click handlers for interaction

**SchemaDashboard.tsx:**
- Full dashboard with all sections
- Grid layout (1-3 columns)
- Summary header
- Loading skeleton

**useSchemaDashboard.ts:**
- React Query hook for dashboard data
- Polling support
- Error handling
- Cache management

## Architecture Principles

### 1. Schema is Backend IP
- Frontend NEVER sees `entity_type` names
- Frontend NEVER sees field names (`health_score`, `arr`)
- BFF translates technical names to organic labels

### 2. 1:1:1 Mapping
- 1 Schema Entity Type = 1 Spine Table = 1 UI Section
- Schema drives everything vertically

### 3. Schema-Driven Pipeline
- **Loader**: Fetches only `priority_fields` defined in schema
- **Normalizer S3**: Filters to `entity_types` allowed by schema
- **Normalizer S5**: Extracts only `priority_fields` per entity
- **Normalizer S6**: Validates field values
- **BFF**: Transforms technical names to organic labels
- **UI**: Renders sections based on schema

## Data Flow

```
Schema (Backend IP)
    ↓
Loader → Fetches priority_fields only
    ↓
Normalizer S3 → Filters entity_types
Normalizer S5 → Extracts priority_fields
Normalizer S6 → Validates values
Normalizer S8 → Writes to Spine
    ↓
Spine (1 entity = 1 table)
    ↓
BFF → Transforms to organic labels
    ↓
UI (Organic labels only)
```

## Usage Examples

### Backend: Resolve Schema
```typescript
import { resolveTenantSchema } from '@integratewise/types';

const schema = resolveTenantSchema(tenantId, 'CUSTOMER_SUCCESS', 'SAAS_TECH');
// schema.entity_types = ['account', 'ticket', 'engagement', ...]
// schema.priority_fields.account = ['health_score', 'arr', 'renewal_date', ...]
```

### Normalizer: Filter Entity
```typescript
import { SchemaAccessor } from '@integratewise/types';

const accessor = new SchemaAccessor({ cache: env.KV });
const isAllowed = accessor.filterEntityType(schema, 'account');
// Returns true (account is in CUSTOMER_SUCCESS schema)
```

### BFF: Transform for UI
```typescript
import { buildBFFResponse } from '@integratewise/types';

const response = buildBFFResponse(schema, spineData);
// response.view.sections = [{id: 'accounts', title: 'Account Management', ...}]
// response.view.entities = [{display_name: 'Acme', fields: [{label: 'Health Score', value: 85}]}]
```

### Frontend: Render Dashboard
```tsx
import { SchemaDashboard, useSchemaDashboard } from '@/components/schema-driven';

function Dashboard() {
  const { view, isLoading } = useSchemaDashboard();
  return <SchemaDashboard view={view} isLoading={isLoading} />;
}
```

## File Structure

```
packages/types/src/
├── schema.ts              # Core schema types and constants
├── schema-accessor.ts     # Service-side schema resolution
├── bff-transform.ts       # BFF transform layer
└── index.ts               # Exports

services/normalizer/src/
└── index.ts               # Updated with schema-driven stages

apps/web/src/
├── components/schema-driven/
│   ├── SchemaSection.tsx      # Section component
│   ├── SchemaDashboard.tsx    # Dashboard component
│   └── index.ts               # Exports
└── hooks/
    └── useSchemaDashboard.ts  # Data fetching hook

docs/
├── SCHEMA_DRIVEN_ARCHITECTURE.md  # Architecture documentation
└── SCHEMA_WIRING_IMPLEMENTATION.md # This file
```

## Next Steps

1. **Deploy Types Package**: Run `pnpm --filter @integratewise/types build`
2. **Update Normalizer**: Deploy with `SCHEMA_CACHE` KV binding
3. **Update BFF**: Add `/bff/v1/dashboard` endpoint using transform layer
4. **Test End-to-End**: Verify schema-driven flow from Loader → UI
5. **Add More Departments**: Extend DOMAIN_SPINE_CONFIG for remaining departments
