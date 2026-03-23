# IntegrateWise UI Review: Schema Selection & 12×11 Industry/Dept Model

## Executive Summary

| Aspect | Status | Notes |
|--------|--------|-------|
| **Schema Selection UI** | ✅ Complete | 4-step onboarding with schema preview |
| **12×11 Model** | ✅ Implemented | 12 departments × 11 industries |
| **Dynamic Schema** | ✅ Working | Runtime composition with tenant-grown extensions |
| **Schema Completeness** | ⚠️ Good | Could improve with visual schema builder |

---

## 1. Schema Selection Flow

### Onboarding Steps (6-Step Journey)

```
Step 1: Identity          → Brand/domain selection
Step 2: Domain            → Department + Industry (12×11)
Step 3: Connectors        → Flow A/B/C selection  
Step 4: Schema            → Preview derived entity types
Step 5: AI Loader         → Creamy Layer (90 days)
Step 6: Activate          → Normalizer + Workspace
```

### Files
- `apps/web/src/components/onboarding/OnboardingFlow.tsx` - Main flow controller
- `apps/web/src/components/onboarding/steps/DomainStep.tsx` - Dept/Industry selection
- `apps/web/src/components/onboarding/SchemaSelector.tsx` - Schema preview

---

## 2. The 12×11 Adaptive Spine Model

### 12 Departments (Functional Traits)

| ID | Label | UI Domain | Description |
|----|-------|-----------|-------------|
| CUSTOMER_SUCCESS | Customer Success | CUSTOMER_SUCCESS | Support, account management, retention |
| SALES | Sales | SALES | Pipeline management, revenue operations |
| REVOPS | Revenue Operations | REVOPS | Cross-functional revenue optimization |
| MARKETING | Marketing | MARKETING | Campaigns, leads, brand management |
| ENGINEERING | Engineering | PRODUCT_ENGINEERING | Delivery, reliability, technical execution |
| PRODUCT | Product | PRODUCT_ENGINEERING | Product management and development |
| SUPPORT | Support | SERVICE | Tickets, SLAs, customer service |
| SERVICE_OPS | Service Operations | SERVICE | Process, quality, operational excellence |
| FINANCE | Finance | FINANCE | Financial operations and accounting |
| LEGAL | Legal | BIZOPS | Contracts, compliance, legal operations |
| HR | Human Resources | BIZOPS | People operations and talent management |
| SUPPLY_CHAIN | Supply Chain | PROCUREMENT | Vendors, procurement, inventory |

### 11 Industries (Vertical Base)

| ID | Label | Extra Entity Types |
|----|-------|-------------------|
| SAAS_TECH | SaaS / Technology | (baseline only) |
| PROFESSIONAL_SERVICES | Professional Services | contract, project, timesheet |
| HEALTHCARE | Healthcare | contract, compliance_item, patient_encounter |
| EDUCATION | Education | student, course, enrollment |
| MANUFACTURING | Manufacturing | work_order, supplier, inventory_snapshot |
| AUTOMOTIVE | Automotive | vehicle, part, warranty |
| RETAIL_COMMERCE | Retail / Commerce | order, inventory, sku |
| FINANCIAL_SERVICES | Financial Services | compliance_item, risk_assessment |
| LOGISTICS | Logistics | shipment, carrier, warehouse |
| MEDIA | Media | content_asset, license, royalty |
| PUBLIC_SECTOR | Public Sector | compliance_item, contract, grant |

### Mapping: Department → Domain Config

```typescript
// 12 departments map to 9-10 domain configs
DEPARTMENT_TO_CONFIG_KEY = {
  SALES: "SALES",
  MARKETING: "MARKETING", 
  REVOPS: "REVOPS",
  CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
  SUPPORT: "SERVICE",
  ENGINEERING: "PRODUCT_ENGINEERING",
  PRODUCT: "PRODUCT_ENGINEERING",
  FINANCE: "FINANCE",
  LEGAL: "BIZOPS",        // Shared
  HR: "BIZOPS",           // Shared
  SUPPLY_CHAIN: "PROCUREMENT",
  SERVICE_OPS: "SERVICE",
}
```

---

## 3. Schema Architecture: Dynamic vs Static

### Schema is DYNAMIC (Runtime Composition)

The schema is **NOT hardcoded** per tenant. It's composed at runtime from 3 layers:

```
┌─────────────────────────────────────────────────────────────┐
│  LAYER 3: Tenant-Grown Schema (spine_schema_registry)      │
│  - Entity types discovered during syncs                     │
│  - Fields observed from actual data                         │
│  - Grows organically as connectors sync                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  LAYER 2: Industry Profile (INDUSTRY_SPINE_BASE)           │
│  - Extra entity types per vertical                          │
│  - Field overrides (e.g., HIPAA for healthcare)            │
│  - 11 industry profiles                                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  LAYER 1: Department Baseline (DOMAIN_SPINE_CONFIG)        │
│  - Core entity types for department function                │
│  - Priority fields for each entity type                     │
│  - 9-10 department configurations                           │
└─────────────────────────────────────────────────────────────┘
```

### Schema Resolution Flow

```typescript
// 1. User selects: Department + Industry
const department = "CUSTOMER_SUCCESS";
const industry = "SAAS_TECH";

// 2. API call: GET /api/v1/workspace/schema-template
const config = getSpineConfig(industry, department);

// 3. Runtime composition
function getSpineConfig(industry, department) {
  // Layer 1: Department baseline
  const base = DOMAIN_SPINE_CONFIG[department];
  
  // Layer 2: Industry extras
  const industryExtras = INDUSTRY_SPINE_BASE[industry];
  
  // Combine: base + extras
  return {
    entity_types: [...base.entity_types, ...industryExtras.entity_types_extra],
    priority_fields: merge(base.priority_fields, industryExtras.priority_fields_override)
  };
}
```

---

## 4. Entity Type Coverage by Department

| Department | Entity Types | Key Entities |
|------------|--------------|--------------|
| SALES | 12 | account, opportunity, contact, lead, pipeline_stage, quote, territory, sales_sequence |
| MARKETING | 14 | campaign, contact, account, lead, landing_page, email_campaign, social_post, content_asset, audience_segment |
| REVOPS | 14 | account, opportunity, contact, campaign, pipeline_stage, forecast, quota, territory, comp_plan, revenue_metric, attribution |
| CUSTOMER_SUCCESS | 19 | account, contact, success_plan, ticket, engagement, contract, strategic_objective, risk_register, stakeholder_outcome, task |
| SERVICE | 12 | ticket, contact, account, sla_policy, knowledge_article, csat_survey, escalation, queue, agent_performance |
| PRODUCT_ENGINEERING | 16 | task, feature, bug, sprint, release, incident, repository, pull_request, deployment, roadmap_item, engineering_metric |
| FINANCE | 14 | invoice, contract, account, opportunity, expense, budget, revenue_entry, payment, tax_filing, financial_report, vendor |
| PROCUREMENT | 11 | vendor, contract, purchase_order, invoice, spend_category, renewal_tracker, savings_initiative, approval_request |
| BIZOPS | 14 | account, contact, opportunity, task, campaign, project, workflow, kpi, okr, cross_dept_initiative, resource_allocation |

---

## 5. API Endpoints

### Schema Template (Onboarding Preview)
```
GET /api/v1/workspace/schema-template?department=CUSTOMER_SUCCESS&industry=SAAS_TECH

Response:
{
  "department": "CUSTOMER_SUCCESS",
  "industry": "SAAS_TECH", 
  "configKey": "CUSTOMER_SUCCESS",
  "entityTypes": ["account", "contact", "success_plan", "ticket", ...],
  "priorityFields": {
    "account": ["arr", "mrr", "health_score", ...],
    "ticket": ["subject", "status", "priority", ...]
  }
}
```

### Initialize Spine (Post-Selection)
```
POST /api/v1/workspace/initialize-spine
{
  "domain": "CUSTOMER_SUCCESS",
  "industry": "SAAS_TECH",
  "department": "CUSTOMER_SUCCESS",
  "connectors": [...]
}
```

---

## 6. UI Components Review

### DomainStep.tsx ✅
- Clean 2-column grid for department selection
- Icons for each department (visual recognition)
- Progressive disclosure (industry appears after dept selection)
- Department descriptions help users choose

### SchemaSelector.tsx ✅
- Shows entity type count
- Displays entity types as tags
- Explains 12×11 model
- Shows loading state while fetching template

### Improvements Needed ⚠️

1. **Visual Schema Builder**: Instead of just showing tags, show a visual graph of entity relationships
2. **Industry-Specific Explanations**: Show users WHY certain entity types are included for their industry
3. **Field-Level Preview**: Currently only shows entity types, not the priority fields
4. **Comparison View**: Allow users to compare schemas between departments

---

## 7. Schema Growth (Tenant-Grown)

### How Schema Evolves

```
Initial Setup (Onboarding)
    ↓
Sync Connectors (Loader + Pipeline)
    ↓
Discover New Fields (Normalizer)
    ↓
Write to spine_schema_registry
    ↓
Schema Grows Automatically
    ↓
Router Picks Up New Fields
    ↓
UI Shows New Capabilities
```

### Key Tables

| Table | Purpose |
|-------|---------|
| `tenant_spine_config` | Tenant's domains, industry, active_ctx |
| `spine_schema_registry` | Grown entity types and fields |
| `spine_expected_fields` | Priority fields baseline |

---

## 8. Recommendations

### High Priority
1. **Add field-level preview** to SchemaSelector - show priority fields, not just entity types
2. **Industry-specific onboarding copy** - explain why certain entities matter for their industry
3. **Schema comparison tool** - let users see differences between departments before choosing

### Medium Priority  
4. **Visual entity relationship graph** - show how entities connect (account → contacts → tickets)
5. **Schema completeness score** - gamify schema coverage like readiness scoring
6. **Custom entity type requests** - allow users to request entities not in baseline

### Low Priority
7. **Schema versioning** - show schema evolution over time
8. **Export schema documentation** - generate PDF of tenant's schema
9. **Schema simulator** - preview data volume based on schema selection

---

## 9. Files Reference

### Frontend
- `apps/web/src/components/onboarding/OnboardingFlow.tsx` - Main flow
- `apps/web/src/components/onboarding/steps/DomainStep.tsx` - Dept/industry selection
- `apps/web/src/components/onboarding/SchemaSelector.tsx` - Schema preview
- `apps/web/src/components/onboarding/steps/ConnectorStep.tsx` - Connector selection

### Backend
- `services/workflow/src/index.ts` - Schema template API, DOMAIN_SPINE_CONFIG
- `packages/types/src/adaptive-schema.ts` - Schema resolution logic
- `packages/types/src/wiring-constants.ts` - Flow routing constants

### Configuration
- `DOMAIN_SPINE_CONFIG` - Department baselines (services/workflow/src/index.ts:651)
- `INDUSTRY_SPINE_BASE` - Industry extras (services/workflow/src/index.ts:1953)
- `DEPARTMENT_TO_CONFIG_KEY` - 12-dept mapping (services/workflow/src/index.ts:1934)

---

## 10. Summary

The IntegrateWise schema system is **sophisticated and well-architected**:

✅ **12×11 model fully implemented** - 12 departments, 11 industries  
✅ **Dynamic schema composition** - Runtime merge of dept + industry + tenant-grown  
✅ **Schema preview in onboarding** - Users see what they'll get  
✅ **Tenant-grown schema** - Schema evolves with actual data  
✅ **Backend API complete** - `/schema-template`, `/initialize-spine`  

⚠️ **UI could enhance visualization** - Field-level preview, entity relationship graphs  
⚠️ **Industry explanations** - Help users understand WHY entities are selected  

**Overall Grade: A-** - Solid foundation, room for UX polish.
