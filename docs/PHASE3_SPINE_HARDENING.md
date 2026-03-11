# Phase 3: Spine Hardening — Field Depth & Loader Maps
## "Making the Spine rich enough for deep intelligence"

---

## Priority Domain Coverage (Sales/CSM/Finance)

### Target: 200+ fields per priority domain

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FIELD DEPTH TARGETS                               │
├─────────────────────────────────────────────────────────────────────────────┤
│  DOMAIN        │ TARGET FIELDS │ TABLES    │ STATUS                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Sales         │     200+      │    8      │ 🔄 IN PROGRESS               │
│  CSM           │     220+      │   12      │ 🔄 IN PROGRESS               │
│  Finance       │     180+      │    6      │ 🔄 IN PROGRESS               │
│  Marketing     │     150+      │    6      │ ⏳ QUEUED                    │
│  Support       │     160+      │    5      │ ⏳ QUEUED                    │
│  Engineering   │     140+      │    5      │ ⏳ QUEUED                    │
│  HR            │     120+      │    4      │ ⏳ QUEUED                    │
│  Legal         │     100+      │    4      │ ⏳ QUEUED                    │
│  Projects      │     130+      │    4      │ ⏳ QUEUED                    │
│  Executive     │      80+      │    3      │ ⏳ QUEUED                    │
│  BizOps        │     110+      │    4      │ ⏳ QUEUED                    │
│  Personal      │      90+      │    5      │ ⏳ QUEUED                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Sales Domain — Deep Field Specification

### Core Tables (8 tables, 200+ fields)

```sql
-- 1. sal_opportunities (60 fields) — The deal backbone
CREATE TABLE sal_opportunities (
  -- Identity
  opp_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  source_system TEXT NOT NULL, -- 'Salesforce', 'HubSpot'
  source_id TEXT NOT NULL,
  
  -- Core Deal Data
  opp_name TEXT NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  owner_id UUID REFERENCES iw_users(id),
  
  -- Financial
  amount NUMERIC(15,2),
  arr NUMERIC(15,2), -- Annual Recurring Revenue
  mrr NUMERIC(15,2), -- Monthly Recurring Revenue
  tcv NUMERIC(15,2), -- Total Contract Value
  acv NUMERIC(15,2), -- Annual Contract Value
  currency_code TEXT DEFAULT 'USD',
  
  -- Pipeline
  stage_name TEXT NOT NULL,
  stage_order INTEGER,
  forecast_category TEXT, -- 'Pipeline', 'Best Case', 'Commit', 'Closed'
  probability INTEGER CHECK (probability >= 0 AND probability <= 100),
  
  -- Dates
  created_date TIMESTAMP,
  close_date DATE,
  last_activity_date TIMESTAMP,
  next_step_date TIMESTAMP,
  
  -- MEDDPICC (Enterprise sales methodology)
  metrics TEXT,          -- Quantifiable benefits
  economic_buyer_id UUID, -- Who signs
  decision_criteria TEXT[], -- What they evaluate on
  decision_process TEXT, -- How they decide
  identify_pain TEXT,    -- Their pain points
  champion_id UUID,      -- Internal advocate
  competition TEXT[],    -- Who else they're considering
  meddpicc_score INTEGER CHECK (meddpicc_score >= 0 AND meddpicc_score <= 100),
  
  -- Forecasting
  forecast_amount NUMERIC(15,2), -- amount * probability
  push_count INTEGER DEFAULT 0, -- How many times close_date pushed
  
  -- Product
  product_lines TEXT[],
  seats INTEGER,
  usage_tier TEXT,
  
  -- Source
  lead_source TEXT,
  campaign_id UUID,
  
  -- Engagement
  activity_count_30d INTEGER DEFAULT 0,
  email_count_30d INTEGER DEFAULT 0,
  meeting_count_30d INTEGER DEFAULT 0,
  
  -- Flags
  is_closed BOOLEAN DEFAULT false,
  is_won BOOLEAN,
  is_upsell BOOLEAN DEFAULT false,
  is_new_logo BOOLEAN DEFAULT false,
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  -- Metadata
  custom_fields JSONB DEFAULT '{}',
  _metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(tenant_id, source_system, source_id)
);

-- 2. sal_forecasts (25 fields)
CREATE TABLE sal_forecasts (
  forecast_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Hierarchy
  period TEXT NOT NULL, -- '2026-Q1', '2026-March'
  period_type TEXT NOT NULL, -- 'QUARTER', 'MONTH', 'WEEK'
  
  -- Owner hierarchy
  owner_id UUID REFERENCES iw_users(id),
  territory_id UUID,
  
  -- Commitments
  quota NUMERIC(15,2),
  best_case NUMERIC(15,2),
  commit NUMERIC(15,2),
  closed_won NUMERIC(15,2),
  
  -- Calculated
  attainment_pct NUMERIC(5,2), -- closed_won / quota
  gap_to_quota NUMERIC(15,2), -- quota - closed_won
  coverage_ratio NUMERIC(5,2), -- (best_case + commit) / gap_to_quota
  
  -- Pipeline health
  open_pipeline NUMERIC(15,2),
  avg_deal_size NUMERIC(15,2),
  avg_sales_cycle_days INTEGER,
  win_rate_pct NUMERIC(5,2),
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(tenant_id, period, owner_id)
);

-- 3. sal_territories (20 fields)
CREATE TABLE sal_territories (
  territory_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  territory_name TEXT NOT NULL,
  territory_code TEXT,
  
  -- Hierarchy
  parent_territory_id UUID REFERENCES sal_territories(territory_id),
  hierarchy_level INTEGER DEFAULT 1,
  
  -- Assignment rules
  region TEXT,
  country_codes TEXT[],
  state_codes TEXT[],
  postal_code_ranges TEXT[],
  company_sizes TEXT[],
  industries TEXT[],
  
  -- Quotas
  annual_quota NUMERIC(15,2),
  q1_quota NUMERIC(15,2),
  q2_quota NUMERIC(15,2),
  q3_quota NUMERIC(15,2),
  q4_quota NUMERIC(15,2),
  
  -- Team
  assigned_rep_ids UUID[],
  manager_id UUID REFERENCES iw_users(id),
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. sal_quotas (15 fields)
CREATE TABLE sal_quotas (
  quota_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  user_id UUID REFERENCES iw_users(id) NOT NULL,
  territory_id UUID REFERENCES sal_territories(territory_id),
  
  period TEXT NOT NULL, -- '2026-Q1'
  period_type TEXT NOT NULL, -- 'QUARTER', 'MONTH', 'ANNUAL'
  
  -- Split by product/revenue type
  new_business_quota NUMERIC(15,2) DEFAULT 0,
  expansion_quota NUMERIC(15,2) DEFAULT 0,
  renewal_quota NUMERIC(15,2) DEFAULT 0,
  total_quota NUMERIC(15,2) NOT NULL,
  
  -- Splits
  product_splits JSONB DEFAULT '{}', -- {'Product A': 0.6, 'Product B': 0.4}
  
  -- Achievement
  achieved_amount NUMERIC(15,2) DEFAULT 0,
  attainment_pct NUMERIC(5,2) DEFAULT 0,
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(tenant_id, user_id, period)
);

-- 5. sal_leads (30 fields)
CREATE TABLE sal_leads (
  lead_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  source_system TEXT NOT NULL,
  source_id TEXT NOT NULL,
  
  -- Contact info
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  title TEXT,
  company_name TEXT,
  company_size TEXT,
  industry TEXT,
  
  -- Source
  lead_source TEXT,
  lead_source_detail TEXT,
  campaign_id UUID,
  
  -- Scoring
  lead_score INTEGER DEFAULT 0, -- 0-100
  behavioral_score INTEGER DEFAULT 0,
  demographic_score INTEGER DEFAULT 0,
  
  -- Status
  status TEXT, -- 'OPEN', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'DISQUALIFIED'
  
  -- Conversion
  converted_opp_id UUID,
  converted_contact_id UUID,
  converted_date TIMESTAMP,
  
  -- Engagement
  first_touch_date TIMESTAMP,
  last_activity_date TIMESTAMP,
  touch_count INTEGER DEFAULT 0,
  
  -- Assignment
  owner_id UUID REFERENCES iw_users(id),
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(tenant_id, source_system, source_id)
);

-- 6. sal_compensation (25 fields)
CREATE TABLE sal_compensation (
  comp_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  user_id UUID REFERENCES iw_users(id) NOT NULL,
  period TEXT NOT NULL,
  
  -- Commission plan
  plan_name TEXT,
  ote NUMERIC(15,2), -- On-Target Earnings
  base_salary NUMERIC(15,2),
  variable_comp NUMERIC(15,2),
  
  -- Accelerators
  accelerator_threshold NUMERIC(5,2), -- % of quota
  accelerator_rate NUMERIC(5,2), -- Multiplier
  
  -- Performance
  closed_won_amount NUMERIC(15,2),
  quota_attainment_pct NUMERIC(5,2),
  
  -- Commission calc
  base_commission NUMERIC(15,2),
  accelerator_commission NUMERIC(15,2),
  spiff_amount NUMERIC(15,2),
  clawback_amount NUMERIC(15,2),
  total_commission NUMERIC(15,2),
  
  -- Payout
  payout_status TEXT, -- 'PENDING', 'APPROVED', 'PAID'
  payout_date DATE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(tenant_id, user_id, period)
);

-- 7. sal_activity (20 fields)
CREATE TABLE sal_activity (
  activity_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  source_system TEXT,
  source_id TEXT,
  
  -- Links
  opp_id UUID REFERENCES sal_opportunities(opp_id),
  account_id UUID,
  contact_id UUID,
  owner_id UUID REFERENCES iw_users(id),
  
  -- Activity data
  activity_type TEXT, -- 'CALL', 'EMAIL', 'MEETING', 'DEMO', 'PROPOSAL'
  subject TEXT,
  description TEXT,
  
  -- Timing
  activity_date TIMESTAMP,
  duration_minutes INTEGER,
  
  -- Outcomes
  outcome TEXT, -- 'COMPLETED', 'NO_SHOW', 'RESCHEDULED'
  next_steps TEXT,
  follow_up_date TIMESTAMP,
  
  -- Metadata
  is_key_moment BOOLEAN DEFAULT false,
  sentiment TEXT, -- 'POSITIVE', 'NEUTRAL', 'NEGATIVE'
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- 8. sal_competitors (10 fields)
CREATE TABLE sal_competitors (
  competitor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  competitor_name TEXT NOT NULL,
  competitor_type TEXT, -- 'DIRECT', 'INDIRECT', 'STATUS_QUO'
  
  -- Win/loss tracking
  deals_competed INTEGER DEFAULT 0,
  deals_won_against INTEGER DEFAULT 0,
  win_rate_pct NUMERIC(5,2),
  
  -- Analysis
  strengths TEXT[],
  weaknesses TEXT[],
  pricing_comparison TEXT,
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_opps_tenant_account ON sal_opportunities(tenant_id, account_id) WHERE is_closed = false;
CREATE INDEX idx_opps_tenant_owner ON sal_opportunities(tenant_id, owner_id, close_date);
CREATE INDEX idx_opps_forecast ON sal_opportunities(tenant_id, forecast_category, close_date);
CREATE INDEX idx_forecasts_period ON sal_forecasts(tenant_id, period, owner_id);
CREATE INDEX idx_leads_score ON sal_leads(tenant_id, lead_score DESC) WHERE status = 'OPEN';
```

---

## 2. CSM Domain — Deep Field Specification

### Core Tables (12 tables, 220+ fields)

```sql
-- 1. csm_account_master (50 fields) — The account heartbeat
CREATE TABLE csm_account_master (
  account_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  source_system TEXT NOT NULL,
  source_id TEXT NOT NULL,
  
  -- Identity
  account_name TEXT NOT NULL,
  domain TEXT,
  industry TEXT,
  company_size TEXT,
  
  -- Ownership
  csm_id UUID REFERENCES iw_users(id),
  account_exec_id UUID REFERENCES iw_users(id),
  
  -- Financial
  arr NUMERIC(15,2),
  mrr NUMERIC(15,2),
  contract_value NUMERIC(15,2),
  
  -- Lifecycle
  onboarding_status TEXT, -- 'NOT_STARTED', 'IN_PROGRESS', 'COMPLETE'
  onboarding_start_date DATE,
  onboarding_end_date DATE,
  onboarding_health_score INTEGER, -- 0-100
  
  -- Health
  health_score INTEGER CHECK (health_score >= 0 AND health_score <= 100),
  health_trend TEXT, -- 'IMPROVING', 'STABLE', 'DECLINING'
  last_health_calculation TIMESTAMP,
  
  -- Renewal
  contract_start_date DATE,
  contract_end_date DATE,
  renewal_date DATE,
  renewal_term_months INTEGER,
  renewal_risk_level TEXT, -- 'NONE', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
  renewal_likelihood INTEGER, -- 0-100
  renewal_amount_at_risk NUMERIC(15,2),
  
  -- Engagement
  last_contact_date DATE,
  last_meeting_date DATE,
  next_qbr_date DATE,
  engagement_frequency TEXT, -- 'WEEKLY', 'MONTHLY', 'QUARTERLY'
  
  -- Adoption
  license_utilization_pct NUMERIC(5,2),
  feature_adoption_score INTEGER, -- 0-100
  power_user_count INTEGER,
  total_user_count INTEGER,
  
  -- Support
  open_ticket_count INTEGER DEFAULT 0,
  avg_ticket_resolution_days NUMERIC(5,2),
  escalated_ticket_count INTEGER DEFAULT 0,
  nps_score INTEGER,
  
  -- Outcomes
  outcomes_achieved INTEGER DEFAULT 0,
  outcomes_planned INTEGER DEFAULT 0,
  roi_reported TEXT, -- Customer's stated ROI
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  -- Flags
  is_strategic BOOLEAN DEFAULT false,
  is_at_risk BOOLEAN DEFAULT false,
  churned_date DATE,
  churn_reason TEXT,
  
  -- Metadata
  custom_fields JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(tenant_id, source_system, source_id)
);

-- 2. cs_health_scores (20 fields) — Historical health tracking
CREATE TABLE cs_health_scores (
  score_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  score_date DATE NOT NULL,
  overall_score INTEGER,
  
  -- Component scores
  product_usage_score INTEGER,
  support_health_score INTEGER,
  engagement_score INTEGER,
  sentiment_score INTEGER,
  business_outcome_score INTEGER,
  
  -- Weights (can vary by account tier)
  product_weight NUMERIC(3,2) DEFAULT 0.25,
  support_weight NUMERIC(3,2) DEFAULT 0.20,
  engagement_weight NUMERIC(3,2) DEFAULT 0.25,
  sentiment_weight NUMERIC(3,2) DEFAULT 0.15,
  outcome_weight NUMERIC(3,2) DEFAULT 0.15,
  
  -- Change tracking
  score_change_30d INTEGER,
  score_change_90d INTEGER,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. cs_risk_register (25 fields)
CREATE TABLE cs_risk_register (
  risk_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Risk details
  risk_type TEXT, -- 'CHURN', 'CONTRACTION', 'DOWNSIZE', 'COMPETITOR', 'STAKEHOLDER'
  risk_category TEXT, -- 'PRODUCT', 'ENGAGEMENT', 'ECONOMIC', 'ORGANIZATIONAL'
  risk_description TEXT NOT NULL,
  risk_level TEXT, -- 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
  
  -- Detection
  detected_date TIMESTAMP DEFAULT NOW(),
  detected_by TEXT, -- 'AI', 'CSM', 'SYSTEM'
  detection_source TEXT, -- 'HEALTH_SCORE', 'SENTIMENT', 'SUPPORT_TICKET'
  
  -- Context linking
  source_context_id UUID, -- Links to context_extractions
  
  -- Impact
  arr_at_risk NUMERIC(15,2),
  probability_pct INTEGER,
  impact_score INTEGER, -- 1-10
  risk_score INTEGER, -- probability * impact
  
  -- Mitigation
  mitigation_plan TEXT,
  mitigation_owner_id UUID REFERENCES iw_users(id),
  target_resolution_date DATE,
  
  -- Status tracking
  status TEXT DEFAULT 'OPEN', -- 'OPEN', 'MITIGATING', 'MONITORING', 'RESOLVED', 'REALIZED'
  resolved_date DATE,
  resolution_notes TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. cs_engagement_log (20 fields)
CREATE TABLE cs_engagement_log (
  engagement_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Engagement details
  engagement_type TEXT, -- 'QBR', 'EBR', 'CHECK_IN', 'TRAINING', 'WORKSHOP'
  engagement_date DATE,
  duration_minutes INTEGER,
  
  -- Participants
  csm_id UUID REFERENCES iw_users(id),
  customer_attendees JSONB, -- [{name, title, email}]
  internal_attendees UUID[],
  
  -- Content
  agenda TEXT,
  notes TEXT,
  customer_sentiment TEXT, -- 'POSITIVE', 'NEUTRAL', 'NEGATIVE'
  
  -- Outcomes
  action_items JSONB,
  decisions_made JSONB,
  next_meeting_date DATE,
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. cs_platform_health (20 fields) — Product usage metrics
CREATE TABLE cs_platform_health (
  metric_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Metric details
  metric_category TEXT, -- 'ADOPTION', 'ENGAGEMENT', 'PERFORMANCE', 'RELIABILITY'
  metric_name TEXT NOT NULL,
  metric_value NUMERIC(15,4),
  metric_unit TEXT,
  
  -- Benchmarking
  benchmark_value NUMERIC(15,4), -- Industry average
  target_value NUMERIC(15,4), -- Customer's target
  
  -- Trends
  value_30d_ago NUMERIC(15,4),
  value_90d_ago NUMERIC(15,4),
  trend_direction TEXT, -- 'UP', 'DOWN', 'FLAT'
  trend_pct_change NUMERIC(7,2),
  
  -- Alerting
  is_below_target BOOLEAN DEFAULT false,
  alert_threshold NUMERIC(15,4),
  last_alert_sent TIMESTAMP,
  
  measured_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 6. cs_stakeholder_map (15 fields)
CREATE TABLE cs_stakeholder_map (
  stakeholder_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Contact info
  name TEXT NOT NULL,
  title TEXT,
  email TEXT,
  phone TEXT,
  
  -- Influence mapping
  influence_level TEXT, -- 'DECISION_MAKER', 'INFLUENCER', 'USER', 'BLOCKER'
  relationship_strength INTEGER, -- 1-10
  
  -- Engagement
  last_contact_date DATE,
  engagement_frequency TEXT,
  
  -- Sentiment
  sentiment_score INTEGER, -- -100 to 100
  
  -- Outcomes owned
  owned_outcomes TEXT[],
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. cs_outcomes (15 fields) — Business outcomes tracking
CREATE TABLE cs_outcomes (
  outcome_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Outcome details
  outcome_name TEXT NOT NULL,
  outcome_description TEXT,
  outcome_category TEXT, -- 'EFFICIENCY', 'REVENUE', 'RISK_REDUCTION', 'COMPLIANCE'
  
  -- Target & measurement
  target_value NUMERIC(15,4),
  current_value NUMERIC(15,4),
  target_unit TEXT,
  
  -- Status
  outcome_status TEXT, -- 'PLANNED', 'IN_PROGRESS', 'ACHIEVED', 'AT_RISK', 'MISSED'
  target_date DATE,
  achieved_date DATE,
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 8. cs_playbook_runs (15 fields)
CREATE TABLE cs_playbook_runs (
  run_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Playbook details
  playbook_name TEXT NOT NULL,
  playbook_type TEXT, -- 'ONBOARDING', 'RENEWAL', 'ESCALATION', 'EXPANSION'
  
  -- Status
  status TEXT, -- 'NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'
  progress_pct INTEGER DEFAULT 0,
  
  -- Timing
  started_date DATE,
  target_completion_date DATE,
  completed_date DATE,
  
  -- Owner
  owner_id UUID REFERENCES iw_users(id),
  
  -- Tasks
  total_tasks INTEGER DEFAULT 0,
  completed_tasks INTEGER DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 9. cs_expansion_opportunities (15 fields)
CREATE TABLE cs_expansion_opportunities (
  expansion_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Opportunity details
  opportunity_type TEXT, -- 'UPSELL', 'CROSS_SELL', 'RENEWAL_EXPANSION'
  product_line TEXT,
  potential_arr NUMERIC(15,2),
  
  -- Qualification
  qualification_score INTEGER, -- 0-100
  likelihood_pct INTEGER,
  expected_close_date DATE,
  
  -- Status
  status TEXT, -- 'IDENTIFIED', 'QUALIFIED', 'PROPOSED', 'CLOSED_WON', 'CLOSED_LOST'
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 10. cs_nps_surveys (15 fields)
CREATE TABLE cs_nps_surveys (
  survey_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Survey details
  survey_date DATE,
  respondent_email TEXT,
  respondent_role TEXT,
  
  -- Scores
  nps_score INTEGER, -- 0-10
  nps_category TEXT, -- 'DETRACTOR', 'PASSIVE', 'PROMOTER'
  
  -- Feedback
  feedback_category TEXT,
  verbatim_feedback TEXT,
  
  -- Follow-up
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_owner_id UUID REFERENCES iw_users(id),
  follow_up_status TEXT,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- 11. cs_renewal_forecasts (15 fields)
CREATE TABLE cs_renewal_forecasts (
  forecast_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Forecast details
  period TEXT NOT NULL, -- '2026-Q1'
  renewal_date DATE,
  
  -- Current contract
  current_arr NUMERIC(15,2),
  
  -- Forecast
  forecasted_arr NUMERIC(15,2),
  forecast_category TEXT, -- 'COMMIT', 'LIKELY', 'AT_RISK', 'UNLIKELY'
  
  -- Breakdown
  base_renewal NUMERIC(15,2),
  expected_expansion NUMERIC(15,2),
  expected_contraction NUMERIC(15,2),
  
  -- Variance
  variance_from_current NUMERIC(15,2),
  variance_pct NUMERIC(5,2),
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 12. cs_usage_events (aggregated) (15 fields)
CREATE TABLE cs_usage_events (
  event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES csm_account_master(account_id),
  
  -- Event summary
  event_date DATE NOT NULL,
  
  -- Metrics
  total_logins INTEGER,
  unique_users INTEGER,
  total_actions INTEGER,
  
  -- Feature usage
  features_used TEXT[],
  top_feature TEXT,
  
  -- API metrics
  api_calls INTEGER,
  api_errors INTEGER,
  avg_response_time_ms INTEGER,
  
  -- Storage
  storage_used_gb NUMERIC(10,2),
  
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(tenant_id, account_id, event_date)
);

-- Indexes
CREATE INDEX idx_accounts_health ON csm_account_master(tenant_id, health_score) WHERE is_at_risk = true;
CREATE INDEX idx_accounts_renewal ON csm_account_master(tenant_id, renewal_date) WHERE churned_date IS NULL;
CREATE INDEX idx_risks_open ON cs_risk_register(tenant_id, risk_level) WHERE status = 'OPEN';
CREATE INDEX idx_health_history ON cs_health_scores(tenant_id, account_id, score_date DESC);
```

---

## 3. Finance Domain — Deep Field Specification

### Core Tables (6 tables, 180+ fields)

```sql
-- 1. fin_invoice_headers (45 fields)
CREATE TABLE fin_invoice_headers (
  invoice_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  source_system TEXT NOT NULL,
  source_id TEXT NOT NULL,
  
  -- Identity
  invoice_number TEXT NOT NULL,
  
  -- Links
  account_id UUID REFERENCES csm_account_master(account_id),
  opp_id UUID REFERENCES sal_opportunities(opp_id),
  contract_id UUID,
  
  -- Financial
  total_usd NUMERIC(15,2),
  subtotal_usd NUMERIC(15,2),
  tax_amount_usd NUMERIC(15,2),
  discount_usd NUMERIC(15,2),
  balance_usd NUMERIC(15,2),
  
  -- Currency
  currency_code TEXT DEFAULT 'USD',
  exchange_rate NUMERIC(10,6) DEFAULT 1.0,
  total_local NUMERIC(15,2),
  
  -- Dates
  invoice_date DATE,
  due_date DATE,
  paid_date DATE,
  
  -- Status
  status TEXT, -- 'DRAFT', 'SENT', 'VIEWED', 'PARTIAL', 'PAID', 'OVERDUE', 'DISPUTED'
  payment_terms TEXT, -- 'NET_30', 'NET_60', 'DUE_ON_RECEIPT'
  
  -- Aging
  aging_bucket TEXT, -- 'CURRENT', '1_30', '31_60', '61_90', 'OVER_90'
  days_overdue INTEGER DEFAULT 0,
  dso_days INTEGER, -- Days Sales Outstanding
  
  -- AR
  ar_classification TEXT, -- 'CURRENT', 'COLLECTION', 'BAD_DEBT'
  collection_stage TEXT, -- 'REMINDER', 'FOLLOW_UP', 'ESCALATION', 'LEGAL'
  
  -- Recognition
  rev_rec_start_date DATE,
  rev_rec_end_date DATE,
  deferred_revenue NUMERIC(15,2),
  recognized_revenue NUMERIC(15,2),
  
  -- Dispute
  is_disputed BOOLEAN DEFAULT false,
  dispute_reason TEXT,
  dispute_date DATE,
  dispute_resolution TEXT,
  
  -- Payment
  payment_method TEXT,
  payment_reference TEXT,
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(tenant_id, invoice_number)
);

-- 2. fin_revenue_recognition (30 fields)
CREATE TABLE fin_revenue_recognition (
  rec_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Links
  invoice_id UUID REFERENCES fin_invoice_headers(invoice_id),
  account_id UUID,
  
  -- Schedule
  recognition_period TEXT, -- '2026-03' (month)
  recognition_date DATE,
  
  -- Amounts
  total_contract_value NUMERIC(15,2),
  recognized_to_date NUMERIC(15,2),
  deferred_balance NUMERIC(15,2),
  period_recognition NUMERIC(15,2),
  
  -- Method
  recognition_method TEXT, -- 'STRAIGHT_LINE', 'USAGE_BASED', 'MILESTONE'
  service_period_start DATE,
  service_period_end DATE,
  
  -- Forecast
  forecasted_recognition NUMERIC(15,2),
  variance_amount NUMERIC(15,2),
  variance_pct NUMERIC(5,2),
  
  -- Compliance
  compliance_status TEXT, -- 'COMPLIANT', 'REVIEW', 'NON_COMPLIANT'
  audit_notes TEXT,
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. fin_cash_flow (25 fields)
CREATE TABLE fin_cash_flow (
  flow_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Period
  period TEXT NOT NULL, -- '2026-Q1'
  period_type TEXT, -- 'MONTH', 'QUARTER', 'YEAR'
  
  -- Operating
  cash_from_operations NUMERIC(15,2),
  cash_from_revenue NUMERIC(15,2),
  cash_paid_for_expenses NUMERIC(15,2),
  
  -- Investing
  cash_from_investing NUMERIC(15,2),
  
  -- Financing
  cash_from_financing NUMERIC(15,2),
  
  -- Summary
  beginning_cash NUMERIC(15,2),
  ending_cash NUMERIC(15,2),
  net_change NUMERIC(15,2),
  
  -- Forecast
  projected_ending_cash NUMERIC(15,2),
  variance_from_projection NUMERIC(15,2),
  
  -- Metrics
  burn_rate_monthly NUMERIC(15,2),
  runway_months NUMERIC(5,2),
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(tenant_id, period)
);

-- 4. fin_budget_vs_actual (25 fields)
CREATE TABLE fin_budget_vs_actual (
  budget_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Classification
  department TEXT,
  cost_center TEXT,
  account_category TEXT, -- 'REVENUE', 'COGS', 'OPERATING_EXPENSE'
  account_code TEXT,
  account_name TEXT,
  
  -- Period
  period TEXT NOT NULL,
  
  -- Values
  budget_amount NUMERIC(15,2),
  actual_amount NUMERIC(15,2),
  variance_amount NUMERIC(15,2),
  variance_pct NUMERIC(5,2),
  
  -- Forecast
  forecast_amount NUMERIC(15,2),
  forecast_variance NUMERIC(15,2),
  
  -- Year-to-date
  ytd_budget NUMERIC(15,2),
  ytd_actual NUMERIC(15,2),
  ytd_variance NUMERIC(15,2),
  
  -- Status
  status TEXT, -- 'ON_TRACK', 'AT_RISK', 'OVER_BUDGET'
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. fin_collections (30 fields)
CREATE TABLE fin_collections (
  collection_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  invoice_id UUID REFERENCES fin_invoice_headers(invoice_id),
  account_id UUID,
  
  -- Amount
  amount_due NUMERIC(15,2),
  amount_collected NUMERIC(15,2),
  remaining_balance NUMERIC(15,2),
  
  -- Timeline
  invoice_date DATE,
  due_date DATE,
  days_outstanding INTEGER,
  
  -- Collection activity
  last_contact_date DATE,
  contact_count INTEGER DEFAULT 0,
  next_action_date DATE,
  next_action_type TEXT, -- 'CALL', 'EMAIL', 'ESCALATE', 'LEGAL'
  
  -- Status
  collection_status TEXT, -- 'CURRENT', 'FOLLOW_UP', 'ESCALATED', 'PROMISE_TO_PAY', 'DISPUTED', 'PAID'
  
  -- Promise to pay
  promise_date DATE,
  promise_amount NUMERIC(15,2),
  promise_kept BOOLEAN,
  
  -- Notes
  collection_notes TEXT,
  
  -- Owner
  collector_id UUID REFERENCES iw_users(id),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 6. fin_metrics (25 fields) — Pre-calculated financial metrics
CREATE TABLE fin_metrics (
  metric_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  
  -- Period
  period TEXT NOT NULL,
  period_type TEXT,
  
  -- AR Metrics
  total_ar NUMERIC(15,2),
  current_ar NUMERIC(15,2),
  overdue_ar NUMERIC(15,2),
  dso NUMERIC(5,2), -- Days Sales Outstanding
  
  -- Revenue Metrics
  recognized_revenue NUMERIC(15,2),
  deferred_revenue NUMERIC(15,2),
  
  -- Efficiency
  collection_effectiveness_pct NUMERIC(5,2),
  bad_debt_pct NUMERIC(5,2),
  
  -- Forecast accuracy
  revenue_forecast_accuracy NUMERIC(5,2),
  cash_forecast_accuracy NUMERIC(5,2),
  
  -- Goal linkage
  goal_refs UUID[] DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(tenant_id, period)
);

-- Indexes
CREATE INDEX idx_invoices_aging ON fin_invoice_headers(tenant_id, aging_bucket) WHERE status = 'OVERDUE';
CREATE INDEX idx_collections_status ON fin_collections(tenant_id, collection_status) WHERE collection_status != 'PAID';
CREATE INDEX idx_rev_rec_period ON fin_revenue_recognition(tenant_id, recognition_period);
```

