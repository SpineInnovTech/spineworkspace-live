# Product-Agnostic Business Ops Schema Plan

## Summary
Implement a **product-agnostic Business Operations domain model** with two layers:

1. **Universal Business Ops core** — works for any product base and business model
2. **Product profile overlays** — add product-specific operational dimensions, business metrics, process flows, and operational logic without changing the core architecture

The runtime contract becomes:

`connector/webhook/MCP input -> resource-type + trait classifier -> product profile + adaptive schema resolution -> Loader 8-stage pipeline -> Normalizer canonical Business Ops entities -> Spine truth -> Business Ops section projections -> UI`

This keeps the same architectural principles as Account Success/TAM, but focuses on operational excellence, business process optimization, and cross-functional operational intelligence. The same shell and projection model should support:
- Revenue Operations (RevOps) views
- Sales Operations (SalesOps) views
- Marketing Operations (MarketingOps) views
- Finance Operations (FinOps) views
- Product Operations (ProductOps) views
- Data Operations (DataOps) views
- any business function via profile overlays

## Implementation Changes

### 1. Split the schema into a universal core + product overlays

Use a **reference richness level** similar to Account Success/TAM, but generalized for business operations:

#### **Universal core entities**

**Organizational Structure:**
- `business_unit` — divisions, departments, teams, cost centers
- `operational_team` — cross-functional teams, pods, squads
- `team_member` — employees, contractors, operational roles
- `team_assignment` — role assignments, reporting lines, matrix relationships
- `operational_role` — standardized role definitions, responsibilities

**Business Processes:**
- `process_definition` — documented business processes, workflows
- `process_instance` — running process executions
- `process_step` — individual steps within processes
- `process_metric` — process performance indicators
- `process_dependency` — upstream/downstream dependencies

**Operational Planning:**
- `operational_plan` — quarterly/annual operational plans
- `operational_objective` — OKRs, goals, targets
- `key_result` — measurable outcomes
- `initiative` — strategic initiatives, projects
- `milestone` — key delivery points
- `dependency` — cross-team/cross-initiative dependencies

**Performance & Metrics:**
- `kpi_definition` — key performance indicator definitions
- `metric_snapshot` — point-in-time metric values
- `metric_history` — time-series metric data
- `performance_target` — goals, thresholds, benchmarks
- `performance_review` — periodic performance assessments
- `variance_analysis` — actual vs. target analysis

**Resource Management:**
- `resource_pool` — available capacity, budgets, assets
- `resource_allocation` — assigned resources to initiatives
- `capacity_plan` — future capacity requirements
- `utilization_metric` — resource utilization tracking
- `budget_line` — financial allocations
- `cost_center` — cost tracking entities

**Operational Risk:**
- `operational_risk` — process risks, execution risks
- `risk_mitigation` — mitigation plans and actions
- `risk_assessment` — risk scoring and impact analysis
- `compliance_requirement` — regulatory/policy requirements
- `audit_finding` — compliance gaps, issues
- `remediation_plan` — corrective action plans

**Collaboration & Communication:**
- `operational_meeting` — standups, reviews, planning sessions
- `decision_log` — key decisions and rationale
- `action_item` — tasks, follow-ups, commitments
- `status_update` — progress reports, blockers
- `escalation` — issues requiring leadership attention

**Data & Analytics:**
- `data_source` — systems of record, data feeds
- `data_pipeline` — ETL/ELT processes
- `data_quality_metric` — accuracy, completeness, timeliness
- `report_definition` — standard reports, dashboards
- `insight` — AI-generated operational insights
- `recommendation` — suggested optimizations

**Integration & Sync:**
- `external_system` — connected business systems
- `sync_configuration` — integration mappings
- `sync_log` — integration execution history
- `data_lineage` — source-to-truth traceability

#### **Product overlay entities**

**Revenue Operations overlays:**
- `revenue_stream` — product lines, service offerings
- `pricing_model` — pricing structures, tiers
- `deal_stage` — sales pipeline stages
- `forecast_category` — commit, best case, pipeline
- `quota_assignment` — sales targets by rep/team
- `commission_rule` — compensation logic

**Marketing Operations overlays:**
- `campaign` — marketing campaigns, programs
- `channel` — marketing channels, tactics
- `content_asset` — collateral, creative assets
- `lead_source` — attribution sources
- `conversion_funnel` — stage-based conversion tracking
- `marketing_qualified_metric` — MQL/SQL definitions

**Finance Operations overlays:**
- `financial_period` — fiscal periods, quarters
- `account_code` — chart of accounts
- `transaction_category` — expense categories
- `approval_workflow` — financial approval chains
- `reconciliation_rule` — accounting reconciliation logic
- `variance_threshold` — acceptable variance ranges

**Product Operations overlays:**
- `feature_flag` — feature rollout controls
- `release_train` — release schedules, cadences
- `product_metric` — usage, adoption, engagement
- `feedback_channel` — user feedback sources
- `experimentation_framework` — A/B test infrastructure
- `technical_debt_item` — known technical debt

**Data Operations overlays:**
- `data_catalog_entry` — data asset metadata
- `schema_definition` — data structure definitions
- `data_governance_policy` — data handling rules
- `data_access_control` — permissions, roles
- `data_quality_rule` — validation rules
- `pipeline_orchestration` — workflow definitions

Make product-specific semantics configurable through a **product profile**, not through the core schema.

Example: A SaaS company might define `revenue stream`, `pricing model`, `feature flag`, and `product metric` overlays; a professional services firm might define `project portfolio`, `resource allocation`, `utilization tracking`, and `delivery milestone` overlays using the same structure.

### 2. Add role lenses: RevOps, SalesOps, MarketingOps, FinOps, ProductOps, DataOps

Treat each operational function as **a lens over the same Spine-backed domain**, not separate data models.

#### **RevOps lens**
- pipeline health and velocity
- forecast accuracy
- quota attainment
- deal progression and conversion
- revenue recognition
- pricing and packaging optimization
- sales and marketing alignment
- customer lifecycle value

#### **SalesOps lens**
- territory management
- quota and capacity planning
- sales process optimization
- CRM data quality
- sales enablement effectiveness
- rep productivity and performance
- pipeline coverage and health
- sales tool stack optimization

#### **MarketingOps lens**
- campaign performance and ROI
- lead generation and quality
- funnel conversion optimization
- channel effectiveness
- content performance
- marketing attribution
- budget allocation and spend
- marketing technology stack

#### **FinOps lens**
- budget vs. actual tracking
- cost allocation and optimization
- financial planning and analysis
- cash flow management
- procurement and vendor management
- financial compliance
- revenue recognition
- profitability analysis

#### **ProductOps lens**
- product roadmap execution
- feature adoption and usage
- product-market fit metrics
- release quality and velocity
- customer feedback synthesis
- experimentation results
- technical health and debt
- product analytics and insights

#### **DataOps lens**
- data pipeline reliability
- data quality and freshness
- schema evolution management
- data governance compliance
- analytics infrastructure health
- query performance optimization
- data catalog completeness
- data access and security

All lenses read the same canonical entities, but each page/section contract chooses a different emphasis and weighting.

### 3. Make product profiles first-class

Introduce a **product profile registry** that defines, for each business model:

- operational process taxonomy
- business metric families
- resource types and allocation models
- planning cadences and cycles
- risk categories and compliance requirements
- important collaboration patterns
- recommended connectors
- expected fields and derived sections

This profile is resolved together with:
- company industry / size / maturity
- operational function / role
- tenant-grown schema
- connected connectors
- resource-type and trait classification

So the resolved schema becomes:

`universal core + role lens + product profile + tenant-grown observations`

This lets the same Business Ops system support:
- SaaS companies (subscription, usage-based, hybrid)
- Professional services (project-based, retainer)
- E-commerce (transaction-based, marketplace)
- Manufacturing (inventory, supply chain)
- Financial services (regulated, compliance-heavy)
- Healthcare (clinical, operational)
- Education (enrollment, outcomes)

without re-architecting the UI or ingestion flow.

### 4. Keep connector mapping fact-based, not UI-based

Connectors should bind only to **canonical Business Ops fact families**, never to pages or widgets.

Define shared fact families:

**Core operational facts:**
- `org_structure` — teams, departments, roles, reporting
- `planning` — objectives, key results, initiatives, milestones
- `execution` — process instances, tasks, status updates
- `performance` — KPIs, metrics, targets, actuals
- `resources` — capacity, allocation, utilization, budgets
- `collaboration` — meetings, decisions, actions, escalations
- `risk_compliance` — risks, controls, audits, remediation

**Function-specific facts:**
- `revenue` — pipeline, deals, forecasts, bookings, revenue
- `sales` — territories, quotas, activities, opportunities
- `marketing` — campaigns, leads, conversions, attribution
- `finance` — transactions, budgets, forecasts, variances
- `product` — features, releases, usage, feedback, experiments
- `data` — pipelines, quality, catalogs, governance

**Integration facts:**
- `system_integration` — connected systems, sync status
- `data_lineage` — source mappings, transformations
- `sync_health` — freshness, errors, coverage

Use **per-field precedence** within each fact family.

Use the classifier + product profile to decide which facts are relevant for the tenant's business model and role lens.

Loader and Normalizer continue to prune everything that is outside the resolved schema.

### 5. Use the classifier and 8-stage pipeline as the enforcement layer

The existing resource-type / trait / adaptive-schema path should become the core routing mechanism.

#### **Classifier responsibility**
- infer resource type / business function / role lens / domain
- identify likely canonical entity type
- tag overlay types such as revenue stream, campaign, budget line, feature flag, data pipeline

#### **Loader responsibility**
- resolve product profile + tenant adaptive schema before extraction
- run bounded extraction for only schema-relevant facts
- pass resolved entity and field constraints into the 8-stage path

#### **Normalizer responsibility**
- canonicalize into universal core or overlay entities
- prune non-allowed fields
- preserve lineage, proof, and source freshness
- write only to Spine canonical entities

This keeps the current product rule intact: **not ETL, only Spine-needed extraction**.

### 6. Make page/section projections the only UI contract

Use **role-aware section contracts** for Business Ops pages.

#### Shared flagship pages:

**Cross-functional pages:**
- `ops_overview` — operational health dashboard
- `team_directory` — org structure, team members, roles
- `planning_hub` — objectives, initiatives, milestones
- `performance_dashboard` — KPIs, metrics, trends
- `resource_management` — capacity, allocation, utilization
- `risk_register` — operational risks, compliance
- `collaboration_center` — meetings, decisions, actions
- `insights_feed` — AI-generated operational insights
- `integrations_health` — system sync status

**RevOps-specific pages:**
- `revenue_dashboard` — bookings, revenue, forecasts
- `pipeline_health` — coverage, velocity, conversion
- `forecast_accuracy` — commit vs. actual tracking
- `pricing_analytics` — pricing performance, optimization
- `customer_lifecycle` — acquisition, expansion, retention

**SalesOps-specific pages:**
- `territory_planning` — territory assignments, coverage
- `quota_management` — quota setting, attainment tracking
- `sales_productivity` — rep performance, activity metrics
- `crm_health` — data quality, adoption, usage
- `sales_enablement` — training, content, tools

**MarketingOps-specific pages:**
- `campaign_performance` — ROI, engagement, conversion
- `lead_management` — generation, quality, routing
- `channel_analytics` — channel effectiveness, spend
- `content_performance` — asset usage, engagement
- `attribution_analysis` — multi-touch attribution

**FinOps-specific pages:**
- `budget_tracking` — budget vs. actual, variances
- `cost_optimization` — spend analysis, savings opportunities
- `financial_planning` — forecasts, scenarios, models
- `vendor_management` — contracts, spend, performance
- `compliance_dashboard` — controls, audits, findings

**ProductOps-specific pages:**
- `roadmap_execution` — planned vs. delivered features
- `feature_adoption` — usage, engagement, satisfaction
- `release_health` — quality, velocity, incidents
- `feedback_synthesis` — customer requests, themes
- `experimentation_results` — A/B tests, outcomes

**DataOps-specific pages:**
- `pipeline_monitoring` — reliability, latency, errors
- `data_quality_dashboard` — accuracy, completeness, freshness
- `catalog_management` — data assets, lineage, ownership
- `governance_compliance` — policies, access, audits
- `analytics_performance` — query speed, resource usage

Each section returns:
- `status: ready | partial | empty`
- `coverage` — % of expected data available
- `freshness` — last update timestamp
- `proof` — source systems and lineage
- `actions` — recommended next steps
- `data` — section-specific payload

The UI keeps a stable shell. Only the section payloads and emphasis change by:
- role lens (RevOps, SalesOps, MarketingOps, etc.)
- product profile (SaaS, services, e-commerce, etc.)
- connected capability depth

## Interfaces and Types

Standardize these shared contracts:

```typescript
// Product profile for business operations
interface BusinessOpsProductProfile {
  id: string;
  name: string;
  businessModel: 'saas' | 'services' | 'ecommerce' | 'manufacturing' | 'financial' | 'healthcare' | 'education' | 'custom';
  
  // Operational dimensions
  processTaxonomy: ProcessCategory[];
  metricFamilies: MetricFamily[];
  resourceTypes: ResourceType[];
  planningCadences: PlanningCadence[];
  riskCategories: RiskCategory[];
  
  // Function-specific overlays
  revenueOverlay?: RevenueOpsOverlay;
  salesOverlay?: SalesOpsOverlay;
  marketingOverlay?: MarketingOpsOverlay;
  financeOverlay?: FinanceOpsOverlay;
  productOverlay?: ProductOpsOverlay;
  dataOverlay?: DataOpsOverlay;
  
  // Recommended integrations
  recommendedConnectors: ConnectorType[];
  
  // Schema extensions
  customFields: CustomFieldDefinition[];
  derivedSections: DerivedSectionDefinition[];
}

// Role lens for business operations
type BusinessOpsRoleLens = 
  | 'revops'
  | 'salesops'
  | 'marketingops'
  | 'finops'
  | 'productops'
  | 'dataops'
  | 'general_ops';

// Canonical entity types
type BusinessOpsCanonicalEntityType =
  // Org structure
  | 'business_unit'
  | 'operational_team'
  | 'team_member'
  | 'team_assignment'
  | 'operational_role'
  
  // Processes
  | 'process_definition'
  | 'process_instance'
  | 'process_step'
  | 'process_metric'
  | 'process_dependency'
  
  // Planning
  | 'operational_plan'
  | 'operational_objective'
  | 'key_result'
  | 'initiative'
  | 'milestone'
  | 'dependency'
  
  // Performance
  | 'kpi_definition'
  | 'metric_snapshot'
  | 'metric_history'
  | 'performance_target'
  | 'performance_review'
  | 'variance_analysis'
  
  // Resources
  | 'resource_pool'
  | 'resource_allocation'
  | 'capacity_plan'
  | 'utilization_metric'
  | 'budget_line'
  | 'cost_center'
  
  // Risk
  | 'operational_risk'
  | 'risk_mitigation'
  | 'risk_assessment'
  | 'compliance_requirement'
  | 'audit_finding'
  | 'remediation_plan'
  
  // Collaboration
  | 'operational_meeting'
  | 'decision_log'
  | 'action_item'
  | 'status_update'
  | 'escalation'
  
  // Data & Analytics
  | 'data_source'
  | 'data_pipeline'
  | 'data_quality_metric'
  | 'report_definition'
  | 'insight'
  | 'recommendation'
  
  // Integration
  | 'external_system'
  | 'sync_configuration'
  | 'sync_log'
  | 'data_lineage';

// Fact families for connector binding
type BusinessOpsFactFamily =
  // Core operational
  | 'org_structure'
  | 'planning'
  | 'execution'
  | 'performance'
  | 'resources'
  | 'collaboration'
  | 'risk_compliance'
  
  // Function-specific
  | 'revenue'
  | 'sales'
  | 'marketing'
  | 'finance'
  | 'product'
  | 'data'
  
  // Integration
  | 'system_integration'
  | 'data_lineage'
  | 'sync_health';

// Field binding rule
interface FieldBindingRule {
  factFamily: BusinessOpsFactFamily;
  entityType: BusinessOpsCanonicalEntityType;
  fieldName: string;
  connectorPrecedence: ConnectorType[];
  transformationRules?: TransformationRule[];
  validationRules?: ValidationRule[];
}

// Resolved schema
interface ResolvedBusinessOpsSchema {
  // Core configuration
  tenantId: string;
  productProfile: BusinessOpsProductProfile;
  roleLens: BusinessOpsRoleLens[];
  
  // Allowed entities and fields
  allowedEntityTypes: BusinessOpsCanonicalEntityType[];
  allowedFieldsByEntity: Record<BusinessOpsCanonicalEntityType, string[]>;
  
  // Derived capabilities
  derivedSectionAvailability: Record<BusinessOpsSectionId, SectionAvailability>;
  connectorCapabilityCoverage: ConnectorCoverageMap;
  
  // Schema metadata
  schemaVersion: string;
  lastUpdated: string;
  adaptiveExtensions: AdaptiveSchemaExtension[];
}

// Section contract
interface BusinessOpsSectionContract<T = unknown> {
  sectionId: BusinessOpsSectionId;
  status: 'ready' | 'partial' | 'empty';
  coverage: number; // 0-100
  freshness: {
    lastUpdated: string;
    staleness: 'fresh' | 'stale' | 'very_stale';
  };
  proof: {
    sources: SourceSystem[];
    lineage: DataLineage[];
  };
  actions: RecommendedAction[];
  data: T;
}

// Section IDs
type BusinessOpsSectionId =
  // Cross-functional
  | 'ops_overview'
  | 'team_directory'
  | 'planning_hub'
  | 'performance_dashboard'
  | 'resource_management'
  | 'risk_register'
  | 'collaboration_center'
  | 'insights_feed'
  | 'integrations_health'
  
  // RevOps
  | 'revenue_dashboard'
  | 'pipeline_health'
  | 'forecast_accuracy'
  | 'pricing_analytics'
  | 'customer_lifecycle'
  
  // SalesOps
  | 'territory_planning'
  | 'quota_management'
  | 'sales_productivity'
  | 'crm_health'
  | 'sales_enablement'
  
  // MarketingOps
  | 'campaign_performance'
  | 'lead_management'
  | 'channel_analytics'
  | 'content_performance'
  | 'attribution_analysis'
  
  // FinOps
  | 'budget_tracking'
  | 'cost_optimization'
  | 'financial_planning'
  | 'vendor_management'
  | 'compliance_dashboard'
  
  // ProductOps
  | 'roadmap_execution'
  | 'feature_adoption'
  | 'release_health'
  | 'feedback_synthesis'
  | 'experimentation_results'
  
  // DataOps
  | 'pipeline_monitoring'
  | 'data_quality_dashboard'
  | 'catalog_management'
  | 'governance_compliance'
  | 'analytics_performance';

// Page projection
interface BusinessOpsPageProjection {
  pageId: string;
  roleLens: BusinessOpsRoleLens;
  sections: BusinessOpsSectionContract[];
  metadata: {
    generatedAt: string;
    schemaVersion: string;
    coverageScore: number;
  };
}
```

`ResolvedBusinessOpsSchema` should include:
- allowed entity types
- allowed fields by entity
- active role lens(es)
- active product profile
- derived section availability
- connector capability coverage

## Test Plan

### Product-agnostic routing
- The same core schema works for SaaS, services, e-commerce, and manufacturing business models without code changes to the shell
- Product profile overlays activate/deactivate correctly based on business model

### Role lens behavior
- RevOps, SalesOps, MarketingOps, FinOps, ProductOps, and DataOps projections differ correctly while using the same canonical entities
- Multi-lens views (e.g., RevOps + SalesOps) combine correctly without duplication

### Connector precedence
- CRM, ERP, marketing automation, financial systems, product analytics, and collaboration sources resolve correctly per field
- Field-level precedence rules work across fact families
- Conflicting sources are resolved deterministically

### Schema gate
- Non-profile / non-schema fields are dropped before Spine write
- Overlay entities only appear when product profile includes them
- Tenant-grown schema extensions are validated against profile constraints

### Projection fidelity
- Flagship pages remain rich and useful with `ready/partial/empty` states
- Section-level coverage and freshness tracking works correctly
- Actions and recommendations are contextually relevant

### Partial coverage
- A tenant with only CRM + financial system still gets useful RevOps views
- A tenant with product analytics + support gets useful ProductOps views
- Missing data sources result in `partial` or `empty` section states, not errors

### Proof and freshness
- Each section carries source proof and recency
- Data lineage is traceable from UI back to source systems
- Staleness indicators surface when data is outdated

### Overlay safety
- Product-specific overlays do not leak into tenants whose product profile does not include them
- Revenue overlays don't appear for non-revenue business models
- Marketing overlays don't appear when marketing function is not active

### Cross-domain integration
- Business Ops entities can reference Account Success entities (e.g., initiatives linked to accounts)
- Business Ops entities can reference TAM entities (e.g., technical risks linked to operational risks)
- Cross-domain queries work efficiently

### Performance
- Large operational datasets (10K+ team members, 100K+ metrics) perform well
- Time-series queries for metric history are optimized
- Aggregations for dashboards are pre-computed where appropriate

## Assumptions and Defaults

- The Business Ops schema is the **richness benchmark** for operational intelligence, not a literal one-shot SQL migration
- We are building a **generic Business Operations architecture** for any business model and operational function
- Product-specific concepts are handled through **product profile overlays**, not hardcoded domain tables
- The UI reads **section projections only**
- The current adaptive schema + classifier + Loader + 8-stage Normalizer path remains the foundation and is expanded rather than replaced
- Business Ops coexists with Account Success/TAM as a peer domain, sharing the same Spine infrastructure
- Role lenses can be combined (e.g., a user can have both RevOps and SalesOps lenses active)
- Product profiles can be hybrid (e.g., a company can have both SaaS and services revenue streams)

## Integration with Account Success/TAM

Business Ops should integrate seamlessly with Account Success/TAM:

### Shared entities
- `account` — both domains reference the same accounts
- `team_member` — same people appear in both operational and customer-facing roles
- `initiative` — can be customer-facing (Account Success) or internal (Business Ops)
- `risk` — operational risks can impact customer success and vice versa
- `metric` — some metrics span both domains (e.g., NRR, churn)

### Cross-domain relationships
- Business Ops `operational_objective` can link to Account Success `success_plan`
- Business Ops `resource_allocation` can reference Account Success `account_team_assignment`
- Business Ops `performance_metric` can include customer success KPIs
- Account Success `risk` can trigger Business Ops `remediation_plan`

### Unified projections
- Executive dashboards can combine Business Ops and Account Success metrics
- Team views can show both operational and customer-facing responsibilities
- Risk registers can aggregate operational and customer risks
- Insights can correlate operational performance with customer outcomes

## Migration Path

### Phase 1: Core infrastructure
1. Define `BusinessOpsProductProfile` registry
2. Implement `BusinessOpsRoleLens` routing
3. Create universal core entity schemas
4. Build classifier extensions for Business Ops resource types

### Phase 2: Fact families and connectors
1. Define `BusinessOpsFactFamily` taxonomy
2. Implement field binding rules
3. Add connector mappings for common Business Ops sources (Salesforce, HubSpot, NetSuite, Jira, etc.)
4. Build Loader extensions for Business Ops extraction

### Phase 3: Overlays and profiles
1. Implement RevOps overlay
2. Implement SalesOps overlay
3. Implement MarketingOps overlay
4. Implement FinOps overlay
5. Implement ProductOps overlay
6. Implement DataOps overlay
7. Create default product profiles (SaaS, services, e-commerce)

### Phase 4: Projections and UI
1. Build cross-functional page projections
2. Build function-specific page projections
3. Implement section contracts with coverage/freshness/proof
4. Create unified Business Ops shell UI
5. Add role-based view switching

### Phase 5: Integration and optimization
1. Connect Business Ops to Account Success/TAM
2. Build cross-domain queries and projections
3. Optimize time-series and aggregation queries
4. Add AI-powered insights for Business Ops
5. Implement operational recommendations engine

## Success Metrics

- **Schema flexibility:** Support 5+ business models without core schema changes
- **Role coverage:** All 6 operational lenses (RevOps, SalesOps, MarketingOps, FinOps, ProductOps, DataOps) fully functional
- **Connector breadth:** 20+ Business Ops connectors mapped to fact families
- **Projection quality:** 90%+ of sections return `ready` or `partial` (not `empty`) for typical tenants
- **Performance:** Dashboard loads in <2s for 10K+ operational entities
- **Cross-domain:** Business Ops ↔ Account Success/TAM queries work seamlessly
- **Proof fidelity:** 100% of data has traceable lineage to source systems
- **Adaptive schema:** Tenant-grown fields integrate without manual schema updates

---

**Next Steps:**
1. Review and validate Business Ops entity taxonomy with stakeholders
2. Define initial product profiles for target business models
3. Map existing connector catalog to Business Ops fact families
4. Prototype RevOps lens as first implementation
5. Build cross-domain integration layer with Account Success/TAM
