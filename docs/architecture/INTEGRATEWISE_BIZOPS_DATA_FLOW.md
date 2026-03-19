# IntegrateWise Business Ops Data Flow: Internal Dogfooding

**How IntegrateWise LLP uses its own platform to run Revenue Operations, Finance Operations, Product Operations, Marketing Operations, Sales Operations, and Data Operations.**

---

## Executive Summary

This document describes how **IntegrateWise LLP** (Bengaluru, India) uses its own Business Ops system internally to power our 6 operational functions. This is a **dogfooding implementation** that:

1. **Powers IntegrateWise's actual operations** - we run our business on our own platform
2. **Serves as a live customer showcase** - prospects can see real operational intelligence in action
3. **Validates the product** - if it works for us, it works for customers
4. **Demonstrates cross-functional intelligence** - RevOps sees sales + finance + product data together

**Tenant ID:** `integratewise`

**Connected Connectors:** HubSpot, Stripe, QuickBooks, Linear, GitHub, Mixpanel, Google Analytics, Slack, Gmail, Notion

---

## IntegrateWise Internal Connector Stack

### Revenue Operations (RevOps)
**Connected Systems:**
- **CRM**: HubSpot (sales pipeline, deals, forecasts)
- **Finance**: Stripe (payment processing, MRR tracking)
- **Analytics**: Mixpanel (product usage → revenue correlation)
- **Communication**: Slack (sales team collaboration)

**What We Track:**
- Pipeline velocity by stage
- Deal aging and conversion rates
- Quota attainment by rep
- Revenue recognition schedules
- Forecast accuracy week-over-week

### Finance Operations (FinOps)
**Connected Systems:**
- **Accounting**: QuickBooks (GL, invoices, expenses)
- **Billing**: Stripe (subscriptions, revenue recognition)

**What We Track:**
- Monthly burn rate
- Cash runway projections
- Budget vs. actual by department
- Vendor spend and contract renewals
- Revenue recognition compliance

### Product Operations (ProductOps)
**Connected Systems:**
- **Project Management**: Linear (roadmap, sprints, issues)
- **Code**: GitHub (commits, PRs, releases)
- **Analytics**: Mixpanel (feature adoption, user flows)

**What We Track:**
- Sprint velocity and completion rates
- Feature adoption curves
- Release frequency and deployment success
- Bug resolution time
- Roadmap execution percentage

### Marketing Operations (MarketingOps)
**Connected Systems:**
- **Marketing Automation**: HubSpot Marketing (campaigns, emails)
- **Analytics**: Google Analytics (website traffic, conversions)
- **Communication**: Slack (campaign coordination)

**What We Track:**
- Campaign ROI by channel
- Lead generation and MQL→SQL conversion
- Website funnel drop-off points
- Content performance metrics
- Attribution modeling

### Sales Operations (SalesOps)
**Connected Systems:**
- **CRM**: HubSpot (territory management, rep performance)
- **Communication**: Gmail, Slack (engagement tracking)
- **Analytics**: Mixpanel (sales productivity)

**What We Track:**
- Rep productivity (calls, emails, demos per week)
- Territory coverage and balance
- CRM data quality scores
- Sales cycle length by segment
- Win/loss analysis

### Data Operations (DataOps)
**Connected Systems:**
- **Analytics**: Mixpanel, Google Analytics
- **Productivity**: Notion (data catalog, documentation)
- **Code**: GitHub (data pipeline code)

**What We Track:**
- Data pipeline reliability (uptime, latency)
- Data quality metrics (accuracy, completeness)
- Connector sync health
- Schema evolution tracking
- Governance compliance

---

## Complete Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    INTEGRATEWISE BUSINESS OPS DATA FLOW                  │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│  CONNECTORS  │  IntegrateWise's Connected Systems
└──────────────┘
      │
      ├─ HubSpot (CRM + Marketing)
      ├─ Stripe (Billing)
      ├─ QuickBooks (Accounting)
      ├─ Linear (Project Management)
      ├─ GitHub (Code)
      ├─ Mixpanel (Product Analytics)
      ├─ Google Analytics (Web Analytics)
      ├─ Slack (Communication)
      ├─ Gmail (Email)
      └─ Notion (Documentation)
      │
      ▼
┌──────────────┐
│   LOADER     │  8-Stage Pipeline
└──────────────┘
      │
      ├─ S1: Analyzer (fingerprint + envelope)
      ├─ S2: Classifier (entity_type + domain detection)
      ├─ S3: Filter (tenant schema gating)
      ├─ S4: Refiner (field normalization)
      ├─ S5: Extractor (canonical mapping)
      ├─ S6: Validator (required fields check)
      ├─ S7: Split Router (routing decision)
      └─ S8: Writers (Spine + Audit)
      │
      ▼
┌──────────────┐
│  NORMALIZER  │  Canonicalization + Schema Enforcement
└──────────────┘
      │
      ├─ Tenant: integratewise
      ├─ Schema: Universal Core + 6 Role Overlays
      ├─ Observation: Auto-grow schema as data lands
      └─ Write: finance.*, sales.*, product.*, marketing.*, revops.*
      │
      ▼
┌──────────────┐
│    SPINE     │  Single Source of Truth (Supabase PostgreSQL)
└──────────────┘
      │
      ├─ finance.invoice (QuickBooks invoices)
      ├─ sales.deal (HubSpot deals)
      ├─ product.usage_event (Mixpanel events)
      ├─ marketing.campaign (HubSpot campaigns)
      ├─ revops.forecast (Revenue forecasts)
      └─ ... (40+ entity types)
      │
      ▼
┌──────────────┐
│    THINK     │  Intelligence Layer
└──────────────┘
      │
      ├─ RevOps Scorer: pipeline_health, forecast_accuracy, quota_attainment
      ├─ FinOps Scorer: budget_variance, burn_rate, cash_runway
      ├─ ProductOps Scorer: feature_adoption, release_health, roadmap_execution
      ├─ MarketingOps Scorer: campaign_ROI, lead_quality, funnel_conversion
      ├─ SalesOps Scorer: rep_productivity, territory_balance, CRM_quality
      └─ DataOps Scorer: pipeline_reliability, data_quality, governance
      │
      ▼
┌──────────────┐
│  PROJECTIONS │  Role-Specific Page Endpoints
└──────────────┘
      │
      ├─ /v1/workspace/revops/page/revenue-dashboard
      ├─ /v1/workspace/finops/page/budget-tracking
      ├─ /v1/workspace/productops/page/feature-adoption
      ├─ /v1/workspace/marketingops/page/campaign-performance
      ├─ /v1/workspace/salesops/page/rep-productivity
      └─ /v1/workspace/dataops/page/pipeline-monitoring
      │
      ▼
┌──────────────┐
│      UI      │  IntegrateWise Team Dashboards
└──────────────┘
      │
      ├─ Nirmal (CEO) → RevOps + FinOps dashboards
      ├─ Sales Team → SalesOps + RevOps dashboards
      ├─ Product Team → ProductOps dashboards
      ├─ Marketing Team → MarketingOps dashboards
      └─ Data Team → DataOps dashboards
```

---

## Real-World Example Flows

### Example 1: QuickBooks Invoice → FinOps Dashboard

**Scenario:** IntegrateWise bills customer "Acme Corp" $5,000/month for Enterprise plan

```mermaid
sequenceDiagram
    participant QB as QuickBooks
    participant Loader as Loader Pipeline
    participant Normalizer as Normalizer
    participant Spine as Spine (finance.invoice)
    participant Think as Think (FinOps Scorer)
    participant Projection as FinOps Projection
    participant UI as Nirmal's Dashboard

    QB->>Loader: Invoice IW-2026-001 created
    Note over QB: {invoiceId: "IW-2026-001", customer: "Acme Corp", amount: 5000, glCode: "4000"}
    
    Loader->>Loader: S1 Analyzer: fingerprint + envelope
    Loader->>Loader: S2 Classifier: entity_type=invoice, domain=finance
    Loader->>Loader: S3 Filter: tenant=integratewise has FinOps overlay ✓
    Loader->>Loader: S4 Refiner: invoiceId → invoice_id, glCode → gl_account
    Loader->>Loader: S5 Extractor: map to canonical invoice fields
    Loader->>Loader: S6 Validator: required fields present ✓
    Loader->>Loader: S7 Router: spine=true, audit=true
    Loader->>Normalizer: Enqueue canonical invoice
    
    Normalizer->>Spine: Write to finance.invoice
    Note over Spine: {invoice_id: "IW-2026-001", customer_id: "acme-corp", amount: 5000, tenant_id: "integratewise"}
    
    Spine->>Think: Trigger FinOps analysis
    Think->>Think: Calculate: Q1 2026 revenue on track
    Think->>Projection: Generate FinOps insight
    
    Projection->>UI: Update budget-tracking page
    Note over UI: Nirmal sees: "Revenue recognition on track for Q1 2026 target"
```

**Step-by-Step:**

1. **Connector**: QuickBooks sync pulls invoice #IW-2026-001
   - Raw data: `{invoiceId: "IW-2026-001", customer: "Acme Corp", amount: 5000, glCode: "4000-SaaS-Revenue"}`

2. **Classifier**: Detects `entity_type=invoice`, `domain=finance`, `tenant=integratewise`

3. **Filter**: Checks IntegrateWise tenant has FinOps overlay → **pass**

4. **Refiner**: Normalizes `invoiceId → invoice_id`, `glCode → gl_account`

5. **Extractor**: Maps to canonical invoice fields
   - Canonical: `{invoice_id: "IW-2026-001", customer_id: "acme-corp", amount: 5000, gl_account: "4000"}`

6. **Validator**: Checks required fields (`invoice_id`, `amount`, `customer_id`, `issue_date`) → **pass**

7. **Router**: Routes to `spine=true`, `audit=true` (financial data requires audit trail)

8. **Writer**: Writes to `finance.invoice` table with `tenant_id=integratewise`

9. **Observer**: Records field observation for `gl_account` (new field for IntegrateWise)

10. **Think**: Generates FinOps insight "Revenue recognition on track for Q1 2026 target"

11. **Projection**: IntegrateWise FinOps `budget-tracking` page shows invoice in revenue section

12. **UI**: Nirmal (CEO) sees invoice in FinOps dashboard → revenue chart updated

---

### Example 2: HubSpot Deal → RevOps Pipeline

**Scenario:** IntegrateWise sales rep closes deal with "TechCorp" for $50K ARR

```mermaid
sequenceDiagram
    participant HS as HubSpot
    participant Loader as Loader Pipeline
    participant Normalizer as Normalizer
    participant Spine as Spine (sales.deal)
    participant Think as Think (RevOps Scorer)
    participant Projection as RevOps Projection
    participant UI as Sales Team Dashboard

    HS->>Loader: Deal "TechCorp - Enterprise Annual" closed
    Note over HS: {dealId: "12345", dealName: "TechCorp - Enterprise Annual", amount: 50000, stage: "Closed Won"}
    
    Loader->>Loader: S1-S7: Process through pipeline
    Loader->>Normalizer: Enqueue canonical deal
    
    Normalizer->>Spine: Write to sales.deal
    Note over Spine: {deal_id: "12345", deal_name: "TechCorp - Enterprise Annual", amount: 50000, stage: "closed_won", tenant_id: "integratewise"}
    
    Spine->>Think: Trigger RevOps analysis
    Think->>Think: Calculate: Q1 2026 quota at 85%, pipeline velocity improved
    Think->>Projection: Generate RevOps insight
    
    Projection->>UI: Update pipeline-health page
    Note over UI: "TechCorp deal moved pipeline velocity from 45 days to 42 days"
```

**Key Insight Generated:**
- "Q1 2026 quota attainment at 85% - on track"
- "TechCorp deal moved pipeline velocity from 45 days to 42 days"

---

### Example 3: Mixpanel Feature Usage → ProductOps

**Scenario:** Customer uses IntegrateWise's new "AI Insights" feature

```mermaid
sequenceDiagram
    participant MP as Mixpanel
    participant Loader as Loader Pipeline
    participant Normalizer as Normalizer
    participant Spine as Spine (product.usage_event)
    participant Think as Think (ProductOps Scorer)
    participant Projection as ProductOps Projection
    participant UI as Product Team Dashboard

    MP->>Loader: Event "ai_insights_generated" tracked
    Note over MP: {event: "ai_insights_generated", user_id: "acme-user-1", feature: "ai-insights", timestamp: "2026-03-19T02:00:00Z"}
    
    Loader->>Loader: S1-S7: Process through pipeline
    Loader->>Normalizer: Enqueue canonical usage_event
    
    Normalizer->>Spine: Write to product.usage_event
    Note over Spine: {event_id: "evt_123", feature: "ai-insights", user_id: "acme-user-1", tenant_id: "integratewise"}
    
    Spine->>Think: Trigger ProductOps analysis
    Think->>Think: Calculate: AI Insights adoption at 35% (target: 50%)
    Think->>Projection: Generate ProductOps insight
    
    Projection->>UI: Update feature-adoption page
    Note over UI: "AI Insights feature at 35% adoption - below 50% target"
```

**Action Taken:**
- Product team sees adoption curve → decides to add in-app tutorial
- Tutorial added → adoption increases to 48% within 2 weeks

---

## IntegrateWise Schema Resolution

**Tenant:** `integratewise`
**Industry:** SaaS / Technology
**Departments:** RevOps, FinOps, ProductOps, MarketingOps, SalesOps, DataOps

**Connected Connectors:**
- HubSpot
- Stripe
- QuickBooks
- Linear
- GitHub
- Mixpanel
- Google Analytics
- Slack
- Gmail
- Notion

**Resolved Schema:**
```
Universal Core: ✓ (40+ entities)
  - business_unit, operational_team, team_member
  - process_definition, operational_plan, kpi_definition
  - resource_pool, operational_risk, data_source

RevOps Overlay: ✓
  - revenue_stream, forecast, quota, pipeline_stage, rep_performance

FinOps Overlay: ✓
  - invoice, payment, budget, cost_center, GL_account, variance

ProductOps Overlay: ✓
  - feature, release, experiment, adoption_metric, usage_event

MarketingOps Overlay: ✓
  - campaign, channel, audience, conversion_event, attribution

SalesOps Overlay: ✓
  - territory, rep_assignment, quota_plan, deal_stage

DataOps Overlay: ✓
  - data_pipeline, quality_metric, catalog_entry, lineage

Total Allowed Entity Types: 85 (40 core + 45 from 6 active overlays)
```

---

## IntegrateWise Flagship Pages

### RevOps Pages
1. **revenue-dashboard**: Revenue streams, forecasts, actuals, variance
2. **pipeline-health**: Stage velocity, conversion rates, deal aging
3. **quota-attainment**: Rep performance, territory coverage, quota vs. actual
4. **forecast-accuracy**: Predicted vs. actual, confidence intervals

### FinOps Pages
1. **budget-tracking**: Budget vs. actual by cost center, variance analysis
2. **cash-flow**: Runway, burn rate, collections, payables
3. **cost-optimization**: Spend by category, optimization opportunities
4. **vendor-management**: Vendor spend, contract renewals, SLA compliance

### ProductOps Pages
1. **roadmap-execution**: Initiative progress, milestone tracking
2. **feature-adoption**: Usage by feature, adoption curves
3. **release-health**: Deployment frequency, failure rate, MTTR
4. **experimentation**: A/B test results, statistical significance

### MarketingOps Pages
1. **campaign-performance**: ROI by campaign, channel effectiveness
2. **lead-quality**: MQL→SQL conversion, lead scoring accuracy
3. **funnel-analysis**: Stage conversion rates, drop-off points
4. **attribution**: Multi-touch attribution, channel mix optimization

### SalesOps Pages
1. **rep-productivity**: Calls, emails, demos per week by rep
2. **territory-management**: Territory balance, coverage gaps
3. **crm-quality**: Data completeness, accuracy scores
4. **sales-cycle**: Cycle length by segment, bottleneck analysis

### DataOps Pages
1. **pipeline-monitoring**: Data pipeline health, SLA compliance
2. **data-quality**: Accuracy, completeness, timeliness metrics
3. **catalog-management**: Data asset inventory, lineage visualization
4. **governance**: Policy compliance, access controls, audit trail

---

## Key Architectural Principles

1. **Operational excellence focus** - optimize business processes, not just customer relationships
2. **Cross-functional intelligence** - RevOps sees sales + finance + product data together
3. **Financial accuracy** - accounting system always wins for revenue/budget data
4. **Process metrics** - track cycle times, throughput, efficiency across all operations
5. **Resource optimization** - capacity planning, budget allocation, utilization tracking
6. **Compliance-first** - audit trails, policy enforcement, regulatory requirements
7. **Role-based views** - same data, different emphasis for each operational function
8. **Graceful degradation** - partial connector coverage still provides value

---

## Success Metrics

**IntegrateWise's Business Ops Metrics (Q1 2026):**

### RevOps
- Pipeline velocity: 42 days (improved from 45 days)
- Forecast accuracy: 92% (target: 90%)
- Quota attainment: 85% (on track for 100% by Q1 end)

### FinOps
- Burn rate: $150K/month (within budget)
- Cash runway: 18 months
- Budget variance: <5% across all departments

### ProductOps
- Sprint velocity: 45 story points/sprint (stable)
- Feature adoption: 48% avg (target: 50%)
- Release frequency: 2x/week (target: 3x/week)

### MarketingOps
- Campaign ROI: 3.2x (target: 3x)
- MQL→SQL conversion: 28% (industry avg: 25%)
- Website conversion: 4.5% (target: 5%)

### SalesOps
- Rep productivity: 25 demos/week avg
- CRM data quality: 94% completeness
- Sales cycle: 35 days (target: 30 days)

### DataOps
- Pipeline uptime: 99.7%
- Data quality: 96% accuracy
- Connector sync health: 100% (all 10 connectors healthy)

---

## References

- `BUSINESS_OPS_SCHEMA_PLAN.md` - Universal core + 6 role overlays
- `packages/connectors/src/catalog.ts` - 50 connectors with department mappings
- `services/loader/src/pipeline-stages.ts` - 8-stage pipeline implementation
- `services/normalizer/src/index.ts` - Entity-type filtering and canonicalization
- `packages/types/src/adaptive-schema.ts` - Schema resolution with overlays
- `services/spine-v2/src/index.ts` - Entity routing to domain tables
- `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md` - Core Spine architecture
- `docs/architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md` - Cognitive loop

---

**Document Version:** 1.0
**Last Updated:** March 19, 2026
**Owner:** Nirmal Prince J, CEO, IntegrateWise LLP
