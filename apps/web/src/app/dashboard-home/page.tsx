"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Users,
  Building2,
  Handshake,
  TicketCheck,
  FileText,
  Megaphone,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Link2,
  Link2Off,
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  Mail,
  Calendar,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Activity,
  BarChart3,
  Globe,
  ChevronRight,
  Bell,
  ArrowUpRight,
  ShieldCheck,
  Layers,
  Bot,
  Sparkles,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Plug,
  ChevronUp,
  ChevronDown,
  Target,
  Briefcase,
  BarChart2,
  ShoppingCart,
  Truck,
  Wrench,
  BookOpen,
  Scale,
  HeartPulse,
  GraduationCap,
  Factory,
  Car,
  CreditCard,
  Landmark,
  Plane,
  Radio,
  FileCheck,
  LayoutDashboard,
} from "lucide-react";

import {
  getTenantSpineConfig,
  getKPIs,
  listEntities,
  TenantSpineConfig,
  Metric,
  Entity,
} from "@/lib/api";

/* ═══════════════════════════════════════════════════════
   PERSONA MATRIX DATA (embedded for self-containment)
   ═══════════════════════════════════════════════════════ */

interface PersonaGreeting {
  overnight: string;
  critical: string;
  invite: string;
  chips: string[];
}

interface DepartmentMeta {
  name: string;
  entityVocabulary: string[];
  kpis: string[];
  suggestedConnectors: string[];
  twinGrammar: string;
  defaultGreeting: string;
}

const PERSONA_GREETINGS: Record<string, PersonaGreeting> = {
  sales_ae_saas: {
    overnight:
      "Pipeline Scout ran at 6 AM. Coverage at 3.1× against 4× — 5 deals slipped, 3 going cold.",
    critical: "CFO reply waiting on Skyline.",
    invite: "Want me to draft the CFO reply?",
    chips: ["Draft Reply", "View Skyline", "Schedule Follow-up", "Flag At-Risk"],
  },
  cs_csm_healthcare: {
    overnight:
      "Renewal Watchdog scanned 47 accounts. Mercy Health BAA stalled 18 days at stage 4.",
    critical: "Lisa Wong pattern matches 3 prior cases.",
    invite: "Should I escalate Mercy's BAA?",
    chips: ["Escalate BAA", "View Account", "Schedule QBR", "Pull History"],
  },
  revops_lead_financial: {
    overnight:
      "6 reconciliation issues pending. 4 deals slipping Q3→Q4 where Accounting has them in Q3.",
    critical: "Forecast variance 2.3% from yesterday.",
    invite: "Shall I flag the reconciliation deltas?",
    chips: ["Flag Deltas", "View Forecast", "Notify Sales", "Run Recon"],
  },
  marketing_content_retail: {
    overnight:
      "Winter launch post staged in Sanity. Hero image unsigned in DAM.",
    critical: "Last teaser pulled 1,400 organic visits.",
    invite: "Want me to compose the launch from Notion draft?",
    chips: ["Compose Launch", "Sign Image", "Schedule Post", "Preview Campaign"],
  },
  eng_em_manufacturing: {
    overnight:
      "P1 incident on Helix — bulk export timing out 02:14 UTC, deploy correlation 0.83.",
    critical: "Rollback candidate ready.",
    invite: "Should I pre-draft the rollback?",
    chips: ["Pre-draft Rollback", "View Incident", "Schedule Post-mortem", "Page On-Call"],
  },
  finance_fpa_saas: {
    overnight:
      "ARR rollup $1.42M committed, 0.7% variance. 3 renewal forecasts missing rev-rec mapping.",
    critical: "NetSuite delta: 4 invoices unsettled.",
    invite: "Want me to close the unsettled invoices?",
    chips: ["Close Invoices", "View ARR", "Reconcile Forecasts", "Alert AR"],
  },
  hr_hrbp_professional_services: {
    overnight:
      "Engagement declining 4 weeks in consulting practice. 11 flight-risk people identified.",
    critical: "I can defend with evidence.",
    invite: "Show me the defense?",
    chips: ["View Defense", "Schedule 1:1s", "Pull Engagement Data", "Alert Managers"],
  },
  product_pm_saas: {
    overnight:
      "Adoption funnel drops at step 3. 6 feature requests correlate to the drop.",
    critical: "Beta cohort engagement +12% over cohort 1.",
    invite: "Want me to prioritize the correlated requests?",
    chips: ["Prioritize Requests", "View Funnel", "Schedule Experiment", "Share Cohort"],
  },
  support_manager_saas: {
    overnight:
      "P0 queue clear. P1 backlog 12. SLA breach risk on 3 enterprise tickets.",
    critical: "Deflection pattern: 'export to CSV' returning empty rows.",
    invite: "Should I draft the KB fix?",
    chips: ["Draft KB Fix", "View Backlog", "Escalate Tickets", "Check SLA"],
  },
  legal_counsel_enterprise: {
    overnight:
      "3 NDAs awaiting counter-signature >48h. 1 contract redline vs. playbook.",
    critical: "SOC2 evidence pack 12 days from due date.",
    invite: "Want me to draft the SOC2 reminder?",
    chips: ["Draft Reminder", "View NDAs", "Compare Redline", "Pull Evidence"],
  },
  supply_chain_manager_logistics: {
    overnight:
      "Carrier exception rate +14% on Route-7. Lead time slipped on 2 critical SKUs.",
    critical: "Sourcing alternative flagged for Vendor-204.",
    invite: "Should I approve the alternative sourcing?",
    chips: ["Approve Sourcing", "View Route-7", "Contact Vendor", "Review Inventory"],
  },
  service_ops_field_manager_automotive: {
    overnight:
      "4 dispatch slots unassigned in NE region. 1 SLA at risk.",
    critical: "Uptime anomaly on tower 14 resolved.",
    invite: "Want me to reassign the dispatch slots?",
    chips: ["Reassign Slots", "View SLA Risk", "Schedule Maintenance", "Check Uptime"],
  },
};

const DEPARTMENT_META: Record<string, DepartmentMeta> = {
  sales: {
    name: "Sales",
    entityVocabulary: ["deal", "contact", "account", "opportunity", "activity", "stakeholder", "pipeline"],
    kpis: ["pipeline_coverage", "win_rate", "avg_deal_size", "sales_cycle", "quota_attainment", "forecast_accuracy"],
    suggestedConnectors: ["salesforce", "hubspot", "linkedin", "gmail", "calendar", "slack"],
    twinGrammar: "Terse. Action-oriented. Inline next step. No preamble.",
    defaultGreeting: "sales_ae_saas",
  },
  marketing: {
    name: "Marketing",
    entityVocabulary: ["campaign", "content", "channel", "audience", "attribution", "asset", "lead"],
    kpis: ["mql", "sql", "cac", "roi", "engagement_rate", "conversion_rate"],
    suggestedConnectors: ["marketo", "hubspot", "google_ads", "meta", "sanity", "buffer", "plausible"],
    twinGrammar: "Creative. Trend-aware. Visual-first. Cross-channel composition.",
    defaultGreeting: "marketing_content_retail",
  },
  revops: {
    name: "RevOps",
    entityVocabulary: ["forecast", "quota", "reconciliation", "coverage", "process", "bottleneck"],
    kpis: ["forecast_accuracy", "pipeline_coverage", "win_rate", "sales_cycle", "quota_attainment", "data_quality"],
    suggestedConnectors: ["salesforce", "hubspot", "netsuite", "stripe", "workday"],
    twinGrammar: "Analytical. Cross-functional. Process-obsessed. Reconciliation-first.",
    defaultGreeting: "revops_lead_financial",
  },
  "customer-success": {
    name: "Customer Success",
    entityVocabulary: ["health_score", "renewal", "expansion", "adoption", "nps", "qbr", "contract"],
    kpis: ["nrr", "gross_retention", "health_score", "adoption_rate", "time_to_value", "csat"],
    suggestedConnectors: ["gainsight", "zendesk", "notion", "slack", "certifymd"],
    twinGrammar: "Case-law-style reasoning. Cited evidence. One decision at a time. High caution near PHI.",
    defaultGreeting: "cs_csm_healthcare",
  },
  support: {
    name: "Support",
    entityVocabulary: ["ticket", "sla", "escalation", "deflection", "agent_load", "kb_article"],
    kpis: ["first_response_time", "resolution_time", "csat", "deflection_rate", "sla_breach_rate", "backlog"],
    suggestedConnectors: ["zendesk", "intercom", "freshdesk", "slack", "notion"],
    twinGrammar: "Empathetic. SLA-aware. Deflection-focused. Quick resolution.",
    defaultGreeting: "support_manager_saas",
  },
  engineering: {
    name: "Engineering",
    entityVocabulary: ["incident", "deploy", "sprint", "pr", "on_call", "post_mortem", "build"],
    kpis: ["mttr", "mtbf", "deploy_frequency", "change_failure_rate", "cycle_time", "bug_escape_rate"],
    suggestedConnectors: ["jira", "pagerduty", "github", "datadog", "sentry"],
    twinGrammar: "Tactical. Time-stamped. Action + rollback candidate + verification step.",
    defaultGreeting: "eng_em_manufacturing",
  },
  product: {
    name: "Product",
    entityVocabulary: ["roadmap", "feature", "adoption", "experiment", "feedback", "release"],
    kpis: ["feature_adoption", "time_to_market", "nps", "activation_rate", "retention_cohort", "experiment_win_rate"],
    suggestedConnectors: ["jira", "amplitude", "mixpanel", "notion", "figma"],
    twinGrammar: "Data-driven. User-centric. Experiment-aware. Cohort-comparative.",
    defaultGreeting: "product_pm_saas",
  },
  finance: {
    name: "Finance",
    entityVocabulary: ["invoice", "recurring_rev", "comp", "budget", "audit", "tax", "forecast"],
    kpis: ["arr", "mrr", "cash_flow", "burn_rate", "gross_margin", "collection_rate"],
    suggestedConnectors: ["netsuite", "stripe", "quickbooks", "workday", "salesforce"],
    twinGrammar: "Precise. Audit-aware. Variance-focused. Compliance-first.",
    defaultGreeting: "finance_fpa_saas",
  },
  legal: {
    name: "Legal",
    entityVocabulary: ["contract", "nda", "compliance", "dispute", "ip", "regulation", "clause"],
    kpis: ["contract_cycle_time", "risk_exposure", "compliance_rate", "dispute_resolution_time", "ip_filings"],
    suggestedConnectors: ["ironclad", "docuSign", "salesforce", "notion"],
    twinGrammar: "Cautious. Risk-averse. Clause-precise. Precedent-aware.",
    defaultGreeting: "legal_counsel_enterprise",
  },
  hr: {
    name: "HR",
    entityVocabulary: ["hire", "comp", "flight_risk", "engagement", "performance", "review", "benefit"],
    kpis: ["time_to_hire", "engagement_score", "turnover_rate", "offer_acceptance", "diversity_index", "compa_ratio"],
    suggestedConnectors: ["workday", "lattice", "greenhouse", "slack", "calendar"],
    twinGrammar: "High-censorship. Personal-data confidential. 0.94+ confidence only. One name at a time.",
    defaultGreeting: "hr_hrbp_professional_services",
  },
  "supply-chain": {
    name: "Supply Chain",
    entityVocabulary: ["inventory", "logistics", "vendor", "lead_time", "eta", "sku", "po"],
    kpis: ["inventory_turnover", "lead_time", "fill_rate", "stockout_rate", "cost_per_order", "vendor_performance"],
    suggestedConnectors: ["sap", "oracle", "coupa", "project44", "shipstation"],
    twinGrammar: "Operational. ETA-obsessed. Vendor-aware. Exception-driven.",
    defaultGreeting: "supply_chain_manager_logistics",
  },
  "service-operations": {
    name: "Service Operations",
    entityVocabulary: ["dispatch", "field_service", "uptime", "technician", "sla", "work_order"],
    kpis: ["first_time_fix_rate", "mean_time_to_repair", "dispatch_utilization", "customer_satisfaction", "sla_compliance", "parts_availability"],
    suggestedConnectors: ["servicemax", "salesforce", "workday", "slack"],
    twinGrammar: "Field-first. Uptime-obsessed. Dispatch-efficient. SLA-guarded.",
    defaultGreeting: "service_ops_field_manager_automotive",
  },
};

/* ═══════════════════════════════════════════════════════
   MOCK DATA GENERATORS
   ═══════════════════════════════════════════════════════ */

const KPI_LABELS: Record<string, string> = {
  pipeline_coverage: "Pipeline Coverage",
  win_rate: "Win Rate",
  avg_deal_size: "Avg Deal Size",
  sales_cycle: "Sales Cycle",
  quota_attainment: "Quota Attainment",
  forecast_accuracy: "Forecast Accuracy",
  mql: "MQLs",
  sql: "SQLs",
  cac: "CAC",
  roi: "Marketing ROI",
  engagement_rate: "Engagement Rate",
  conversion_rate: "Conv. Rate",
  nrr: "Net Revenue Retention",
  gross_retention: "Gross Retention",
  health_score: "Health Score",
  adoption_rate: "Adoption Rate",
  time_to_value: "Time to Value",
  csat: "CSAT",
  first_response_time: "First Response",
  resolution_time: "Resolution Time",
  deflection_rate: "Deflection Rate",
  sla_breach_rate: "SLA Breach",
  backlog: "Backlog",
  mttr: "MTTR",
  mtbf: "MTBF",
  deploy_frequency: "Deploy Freq.",
  change_failure_rate: "Change Fail Rate",
  cycle_time: "Cycle Time",
  bug_escape_rate: "Bug Escape Rate",
  feature_adoption: "Feature Adoption",
  time_to_market: "Time to Market",
  activation_rate: "Activation Rate",
  retention_cohort: "Retention Cohort",
  experiment_win_rate: "Exp. Win Rate",
  arr: "ARR",
  mrr: "MRR",
  cash_flow: "Cash Flow",
  burn_rate: "Burn Rate",
  gross_margin: "Gross Margin",
  collection_rate: "Collection Rate",
  contract_cycle_time: "Contract Cycle",
  risk_exposure: "Risk Exposure",
  compliance_rate: "Compliance Rate",
  dispute_resolution_time: "Dispute Resolution",
  ip_filings: "IP Filings",
  time_to_hire: "Time to Hire",
  engagement_score: "Engagement Score",
  turnover_rate: "Turnover Rate",
  offer_acceptance: "Offer Acceptance",
  diversity_index: "Diversity Index",
  compa_ratio: "Compa-Ratio",
  inventory_turnover: "Inventory Turnover",
  lead_time: "Lead Time",
  fill_rate: "Fill Rate",
  stockout_rate: "Stockout Rate",
  cost_per_order: "Cost per Order",
  vendor_performance: "Vendor Performance",
  first_time_fix_rate: "First-Time Fix",
  mean_time_to_repair: "MTTR",
  dispatch_utilization: "Dispatch Util.",
  customer_satisfaction: "Cust. Satisfaction",
  sla_compliance: "SLA Compliance",
  parts_availability: "Parts Availability",
  data_quality: "Data Quality",
};

const KPI_UNITS: Record<string, string> = {
  win_rate: "%",
  quota_attainment: "%",
  forecast_accuracy: "%",
  engagement_rate: "%",
  conversion_rate: "%",
  gross_retention: "%",
  health_score: "/100",
  adoption_rate: "%",
  csat: "/10",
  deflection_rate: "%",
  sla_breach_rate: "%",
  change_failure_rate: "%",
  bug_escape_rate: "%",
  feature_adoption: "%",
  activation_rate: "%",
  experiment_win_rate: "%",
  gross_margin: "%",
  collection_rate: "%",
  compliance_rate: "%",
  offer_acceptance: "%",
  diversity_index: "%",
  compa_ratio: "%",
  fill_rate: "%",
  stockout_rate: "%",
  vendor_performance: "/100",
  first_time_fix_rate: "%",
  sla_compliance: "%",
  parts_availability: "%",
  data_quality: "%",
  customer_satisfaction: "/10",
  pipeline_coverage: "×",
  avg_deal_size: "",
  arr: "",
  mrr: "",
  cash_flow: "",
  burn_rate: "",
  cac: "",
  roi: "",
  mql: "",
  sql: "",
  mttr: "h",
  mtbf: "d",
  deploy_frequency: "",
  cycle_time: "d",
  time_to_market: "d",
  retention_cohort: "%",
  contract_cycle_time: "d",
  risk_exposure: "",
  dispute_resolution_time: "d",
  ip_filings: "",
  time_to_hire: "d",
  engagement_score: "/100",
  turnover_rate: "%",
  inventory_turnover: "",
  lead_time: "d",
  cost_per_order: "",
  mean_time_to_repair: "h",
  dispatch_utilization: "%",
  backlog: "",
  first_response_time: "h",
  resolution_time: "h",
  time_to_value: "d",
  sales_cycle: "d",
};

function getMockKPIValue(key: string): number {
  const defaults: Record<string, number> = {
    pipeline_coverage: 3.1,
    win_rate: 28,
    avg_deal_size: 45000,
    sales_cycle: 42,
    quota_attainment: 87,
    forecast_accuracy: 94,
    mql: 1240,
    sql: 186,
    cac: 4200,
    roi: 340,
    engagement_rate: 4.2,
    conversion_rate: 12.5,
    nrr: 112,
    gross_retention: 94,
    health_score: 78,
    adoption_rate: 62,
    time_to_value: 14,
    csat: 8.4,
    first_response_time: 2.1,
    resolution_time: 6.4,
    deflection_rate: 34,
    sla_breach_rate: 2.3,
    backlog: 12,
    mttr: 1.8,
    mtbf: 14,
    deploy_frequency: 8.5,
    change_failure_rate: 3.2,
    cycle_time: 4.1,
    bug_escape_rate: 1.4,
    feature_adoption: 58,
    time_to_market: 21,
    activation_rate: 44,
    retention_cohort: 68,
    experiment_win_rate: 32,
    arr: 1420000,
    mrr: 118000,
    cash_flow: 340000,
    burn_rate: 210000,
    gross_margin: 72,
    collection_rate: 91,
    contract_cycle_time: 8,
    risk_exposure: 240000,
    compliance_rate: 97,
    dispute_resolution_time: 45,
    ip_filings: 3,
    time_to_hire: 18,
    engagement_score: 71,
    turnover_rate: 12,
    offer_acceptance: 78,
    diversity_index: 42,
    compa_ratio: 98,
    inventory_turnover: 8.4,
    lead_time: 7,
    fill_rate: 96,
    stockout_rate: 3.1,
    cost_per_order: 42,
    vendor_performance: 82,
    first_time_fix_rate: 88,
    mean_time_to_repair: 4.2,
    dispatch_utilization: 76,
    customer_satisfaction: 8.7,
    sla_compliance: 96,
    parts_availability: 92,
    data_quality: 89,
  };
  return defaults[key] ?? Math.floor(Math.random() * 100);
}

function generateMockKPIs(department: string): Metric[] {
  const meta = DEPARTMENT_META[department];
  if (!meta) return [];
  return meta.kpis.slice(0, 6).map((key, i) => ({
    id: `mock-kpi-${i}`,
    key,
    value: getMockKPIValue(key),
    unit: KPI_UNITS[key] || undefined,
    category: department,
    created_at: new Date().toISOString(),
  }));
}

function generateMockEntities(department: string): Entity[] {
  const meta = DEPARTMENT_META[department];
  const vocab = meta?.entityVocabulary ?? ["contact", "company"];

  const templates: Record<string, Partial<Entity>[]> = {
    deal: [
      { title: "Skyline Enterprise License", status: "Negotiation", priority: "high", owner: "Alex Chen" },
      { title: "Q4 Expansion — Acme Corp", status: "Proposal", priority: "high", owner: "Jordan Lee" },
      { title: "Mid-Market Pilot", status: "Discovery", priority: "medium", owner: "Sam Rivera" },
    ],
    contact: [
      { title: "Sarah Chen — CTO", status: "Qualified", priority: "high", owner: "Alex Chen" },
      { title: "Marcus Webb — VP Sales", status: "Engaged", priority: "high", owner: "Jordan Lee" },
      { title: "Priya Patel — CFO", status: "New", priority: "medium", owner: "Sam Rivera" },
    ],
    account: [
      { title: "Acme Corp", status: "Enterprise", priority: "high", owner: "Alex Chen" },
      { title: "GlobalTech", status: "Mid-Market", priority: "medium", owner: "Jordan Lee" },
      { title: "BrightWave LLC", status: "SMB", priority: "low", owner: "Sam Rivera" },
    ],
    opportunity: [
      { title: "North America Q4", status: "Committed", priority: "high", owner: "Alex Chen" },
      { title: "APAC Expansion", status: "Upside", priority: "medium", owner: "Jordan Lee" },
    ],
    activity: [
      { title: "Demo call — Skyline", status: "Completed", priority: "medium", owner: "Alex Chen" },
      { title: "Follow-up email — Acme", status: "Pending", priority: "high", owner: "Jordan Lee" },
    ],
    stakeholder: [
      { title: "Decision Board — Acme", status: "Active", priority: "high", owner: "Alex Chen" },
      { title: "Champion Map — Skyline", status: "In Progress", priority: "medium", owner: "Jordan Lee" },
    ],
    pipeline: [
      { title: "Q4 Pipeline", status: "On Track", priority: "high", owner: "Alex Chen" },
      { title: "FY2026 Pipeline", status: "Building", priority: "medium", owner: "Sam Rivera" },
    ],
    campaign: [
      { title: "Winter Launch 2025", status: "Running", priority: "high", owner: "Morgan Dale" },
      { title: "Re-Engagement Drip", status: "Draft", priority: "medium", owner: "Morgan Dale" },
      { title: "Webinar Series Q1", status: "Scheduled", priority: "medium", owner: "Alex Chen" },
    ],
    content: [
      { title: "Product Launch Blog", status: "Draft", priority: "high", owner: "Morgan Dale" },
      { title: "Case Study — Acme", status: "Review", priority: "medium", owner: "Jordan Lee" },
      { title: "Winter Landing Page", status: "Published", priority: "medium", owner: "Morgan Dale" },
    ],
    channel: [
      { title: "Organic Search", status: "Active", priority: "high", owner: "Morgan Dale" },
      { title: "Paid Social", status: "Active", priority: "high", owner: "Alex Chen" },
    ],
    audience: [
      { title: "Enterprise ICP", status: "Validated", priority: "high", owner: "Morgan Dale" },
      { title: "SMB Prospects", status: "Expanding", priority: "medium", owner: "Jordan Lee" },
    ],
    attribution: [
      { title: "Q4 Attribution Model", status: "Live", priority: "high", owner: "Morgan Dale" },
    ],
    asset: [
      { title: "Brand Guidelines v3", status: "Approved", priority: "medium", owner: "Jordan Lee" },
    ],
    lead: [
      { title: "Inbound — Product Page", status: "New", priority: "high", owner: "Morgan Dale" },
      { title: "Event — SaaStr 2025", status: "Nurture", priority: "medium", owner: "Alex Chen" },
    ],
    forecast: [
      { title: "Q4 Revenue Forecast", status: "Committed", priority: "high", owner: "Sam Rivera" },
      { title: "FY2026 Top-Down", status: "Draft", priority: "medium", owner: "Jordan Lee" },
    ],
    quota: [
      { title: "AE Quota Plan Q4", status: "Active", priority: "high", owner: "Sam Rivera" },
      { title: "SDR Ramp Plan", status: "Review", priority: "medium", owner: "Jordan Lee" },
    ],
    reconciliation: [
      { title: "September Close", status: "Pending", priority: "high", owner: "Sam Rivera" },
      { title: "Q3 Booking vs. Cash", status: "In Progress", priority: "high", owner: "Jordan Lee" },
    ],
    coverage: [
      { title: "Pipeline Coverage Q4", status: "3.1×", priority: "medium", owner: "Alex Chen" },
    ],
    process: [
      { title: "Lead Routing v2", status: "Live", priority: "medium", owner: "Sam Rivera" },
    ],
    bottleneck: [
      { title: "Legal Review Queue", status: "Blocked", priority: "high", owner: "Jordan Lee" },
    ],
    health_score: [
      { title: "Mercy Health", status: "At Risk", priority: "high", owner: "Alex Chen" },
      { title: "BrightWave LLC", status: "Healthy", priority: "medium", owner: "Jordan Lee" },
      { title: "GlobalTech", status: "Declining", priority: "high", owner: "Sam Rivera" },
    ],
    renewal: [
      { title: "Acme Corp — Q4 Renewal", status: "At Risk", priority: "high", owner: "Alex Chen" },
      { title: "Skyline — Annual", status: "On Track", priority: "medium", owner: "Jordan Lee" },
    ],
    expansion: [
      { title: "GlobalTech Upsell", status: "Opportunity", priority: "high", owner: "Alex Chen" },
    ],
    adoption: [
      { title: "Feature X Rollout", status: "62%", priority: "medium", owner: "Jordan Lee" },
    ],
    nps: [
      { title: "Q3 NPS Survey", status: "Live", priority: "medium", owner: "Sam Rivera" },
    ],
    qbr: [
      { title: "Mercy Health Q3 QBR", status: "Scheduled", priority: "high", owner: "Alex Chen" },
      { title: "BrightWave Q2 Review", status: "Completed", priority: "medium", owner: "Jordan Lee" },
    ],
    contract: [
      { title: "Acme Corp MSA", status: "Active", priority: "high", owner: "Sam Rivera" },
      { title: "Skyline BAA", status: "Stalled", priority: "high", owner: "Alex Chen" },
    ],
    ticket: [
      { title: "API Integration Failure", status: "In Progress", priority: "high", owner: "Dev Team" },
      { title: "Export to CSV Empty", status: "Investigating", priority: "medium", owner: "Support Team" },
      { title: "Login Redirect Loop", status: "Resolved", priority: "low", owner: "Dev Team" },
    ],
    sla: [
      { title: "Enterprise Response SLA", status: "Compliant", priority: "high", owner: "Support Team" },
      { title: "Resolution SLA", status: "At Risk", priority: "high", owner: "Support Team" },
    ],
    escalation: [
      { title: "Skyline Escalation", status: "L2", priority: "high", owner: "Support Team" },
    ],
    deflection: [
      { title: "KB-4412 — Export Guide", status: "Live", priority: "medium", owner: "Support Team" },
    ],
    agent_load: [
      { title: "Week 42 Load", status: "High", priority: "medium", owner: "Support Team" },
    ],
    kb_article: [
      { title: "Troubleshooting Exports", status: "Published", priority: "medium", owner: "Support Team" },
      { title: "SSO Setup Guide", status: "Draft", priority: "low", owner: "Support Team" },
    ],
    incident: [
      { title: "Helix Bulk Export Timeout", status: "P1", priority: "critical", owner: "Dev Team" },
      { title: "CDN Cache Miss Spike", status: "P2", priority: "high", owner: "Dev Team" },
      { title: "DB Connection Pool", status: "Resolved", priority: "medium", owner: "Dev Team" },
    ],
    deploy: [
      { title: "v2.14.3 — Hotfix", status: "Rolling", priority: "high", owner: "Dev Team" },
      { title: "v2.15.0 — Feature", status: "Staged", priority: "medium", owner: "Dev Team" },
    ],
    sprint: [
      { title: "Sprint 42", status: "In Progress", priority: "high", owner: "Dev Team" },
      { title: "Sprint 43", status: "Planning", priority: "medium", owner: "Dev Team" },
    ],
    pr: [
      { title: "PR-1842 — Auth refactor", status: "Review", priority: "high", owner: "Dev Team" },
      { title: "PR-1843 — CSV fix", status: "Merged", priority: "medium", owner: "Dev Team" },
    ],
    on_call: [
      { title: "Week 42 — Platform", status: "Active", priority: "high", owner: "Dev Team" },
    ],
    post_mortem: [
      { title: "Helix P1 — Oct 14", status: "Draft", priority: "medium", owner: "Dev Team" },
    ],
    build: [
      { title: "main — #4821", status: "Passing", priority: "medium", owner: "Dev Team" },
    ],
    roadmap: [
      { title: "Q4 Roadmap", status: "Committed", priority: "high", owner: "Product Team" },
      { title: "FY2026 Planning", status: "Draft", priority: "medium", owner: "Product Team" },
    ],
    feature: [
      { title: "Advanced Analytics", status: "In Development", priority: "high", owner: "Product Team" },
      { title: "Mobile App v2", status: "Discovery", priority: "medium", owner: "Product Team" },
    ],
    experiment: [
      { title: "Onboarding Flow A/B", status: "Running", priority: "high", owner: "Product Team" },
    ],
    feedback: [
      { title: "Q3 User Feedback", status: "Synthesized", priority: "medium", owner: "Product Team" },
    ],
    release: [
      { title: "v2.15.0", status: "Staged", priority: "high", owner: "Product Team" },
    ],
    invoice: [
      { title: "INV-2025-0842", status: "Unpaid", priority: "high", owner: "Finance Team" },
      { title: "INV-2025-0841", status: "Paid", priority: "medium", owner: "Finance Team" },
      { title: "INV-2025-0840", status: "Overdue", priority: "high", owner: "Finance Team" },
    ],
    recurring_rev: [
      { title: "ARR Rollup Oct", status: "Committed", priority: "high", owner: "Finance Team" },
    ],
    comp: [
      { title: "Q4 Comp Review", status: "In Progress", priority: "high", owner: "Finance Team" },
    ],
    budget: [
      { title: "FY2026 Budget", status: "Draft", priority: "high", owner: "Finance Team" },
    ],
    audit: [
      { title: "SOC2 Evidence Pack", status: "Due in 12 days", priority: "high", owner: "Finance Team" },
    ],
    tax: [
      { title: "Q3 Tax Filing", status: "Submitted", priority: "medium", owner: "Finance Team" },
    ],
    nda: [
      { title: "Vendor NDA — CloudOps", status: "Awaiting Signature", priority: "medium", owner: "Legal Team" },
      { title: "Partner NDA — DataBridge", status: "Counter-signed", priority: "medium", owner: "Legal Team" },
    ],
    compliance: [
      { title: "SOC2 Type II", status: "In Progress", priority: "high", owner: "Legal Team" },
      { title: "GDPR Article 30", status: "Complete", priority: "medium", owner: "Legal Team" },
    ],
    dispute: [
      { title: "Vendor Billing Dispute", status: "Mediation", priority: "high", owner: "Legal Team" },
    ],
    ip: [
      { title: "Patent App — AI Routing", status: "Filed", priority: "medium", owner: "Legal Team" },
    ],
    regulation: [
      { title: "HIPAA BAA — Mercy", status: "Stalled", priority: "high", owner: "Legal Team" },
    ],
    clause: [
      { title: "Liability Cap — MSA v3", status: "Redlined", priority: "high", owner: "Legal Team" },
    ],
    hire: [
      { title: "Sr. Backend Engineer", status: "Interview", priority: "high", owner: "HR Team" },
      { title: "Product Designer", status: "Offer", priority: "medium", owner: "HR Team" },
    ],
    flight_risk: [
      { title: "Consulting Practice — 11 flagged", status: "Review", priority: "high", owner: "HR Team" },
    ],
    engagement: [
      { title: "Q3 Engagement Survey", status: "Declining", priority: "high", owner: "HR Team" },
    ],
    performance: [
      { title: "Mid-Year Reviews", status: "In Progress", priority: "medium", owner: "HR Team" },
    ],
    review: [
      { title: "Alex Chen — 360 Review", status: "Pending", priority: "medium", owner: "HR Team" },
    ],
    benefit: [
      { title: "Open Enrollment 2026", status: "Upcoming", priority: "medium", owner: "HR Team" },
    ],
    inventory: [
      { title: "SKU-7741 — Widget A", status: "Low", priority: "high", owner: "Supply Team" },
      { title: "SKU-7742 — Widget B", status: "In Stock", priority: "medium", owner: "Supply Team" },
    ],
    logistics: [
      { title: "Route-7 — Weekly", status: "Exception +14%", priority: "high", owner: "Supply Team" },
    ],
    vendor: [
      { title: "Vendor-204 — CloudSteel", status: "Review", priority: "high", owner: "Supply Team" },
      { title: "Vendor-205 — FastShip", status: "Approved", priority: "medium", owner: "Supply Team" },
    ],
    lead_time: [
      { title: "Widget A — 7 days", status: "Slipped", priority: "high", owner: "Supply Team" },
    ],
    eta: [
      { title: "PO-4492 — Oct 18", status: "On Time", priority: "medium", owner: "Supply Team" },
    ],
    sku: [
      { title: "SKU-7741", status: "Low", priority: "high", owner: "Supply Team" },
    ],
    po: [
      { title: "PO-4492", status: "Open", priority: "medium", owner: "Supply Team" },
      { title: "PO-4491", status: "Closed", priority: "low", owner: "Supply Team" },
    ],
    dispatch: [
      { title: "NE Region — Oct 15", status: "4 Unassigned", priority: "high", owner: "Service Team" },
    ],
    field_service: [
      { title: "Tower 14 — Maintenance", status: "Scheduled", priority: "medium", owner: "Service Team" },
    ],
    uptime: [
      { title: "Tower 14 — 99.97%", status: "Anomaly Resolved", priority: "medium", owner: "Service Team" },
    ],
    technician: [
      { title: "Jamie Torres — NE", status: "Available", priority: "medium", owner: "Service Team" },
    ],
    work_order: [
      { title: "WO-8812 — Tower 14", status: "Open", priority: "high", owner: "Service Team" },
    ],
  };

  const entities: Entity[] = [];
  let id = 0;
  const now = new Date();

  for (const type of vocab.slice(0, 5)) {
    const pool = templates[type] ?? [
      { title: `${type.charAt(0).toUpperCase() + type.slice(1)} Item`, status: "Active", priority: "medium", owner: "Team" },
    ];
    for (const tmpl of pool.slice(0, 2)) {
      id++;
      const updatedAt = new Date(now.getTime() - Math.random() * 86400000 * 3);
      entities.push({
        id: `e-${id}`,
        type,
        title: tmpl.title!,
        description: `Department ${meta?.name} — ${type}`,
        status: tmpl.status!,
        priority: tmpl.priority!,
        owner: tmpl.owner!,
        source: tmpl.owner!,
        category: meta?.name,
        tags: [department, type],
        metadata: {},
        created_at: new Date(updatedAt.getTime() - 86400000 * 7).toISOString(),
        updated_at: updatedAt.toISOString(),
      });
    }
  }
  return entities;
}

/* ═══════════════════════════════════════════════════════
   CONNECTOR ICONS & HELPERS
   ═══════════════════════════════════════════════════════ */

function connectorIcon(name: string): React.ReactNode {
  const n = name.toLowerCase();
  if (n.includes("salesforce")) return <Building2 className="w-4 h-4" />;
  if (n.includes("hubspot")) return <Target className="w-4 h-4" />;
  if (n.includes("slack")) return <MessageSquare className="w-4 h-4" />;
  if (n.includes("calendar")) return <Calendar className="w-4 h-4" />;
  if (n.includes("gmail") || n.includes("mail")) return <Mail className="w-4 h-4" />;
  if (n.includes("linkedin")) return <Users className="w-4 h-4" />;
  if (n.includes("stripe")) return <CreditCard className="w-4 h-4" />;
  if (n.includes("jira")) return <TicketCheck className="w-4 h-4" />;
  if (n.includes("github")) return <FileText className="w-4 h-4" />;
  if (n.includes("notion")) return <BookOpen className="w-4 h-4" />;
  if (n.includes("figma")) return <LayoutDashboard className="w-4 h-4" />;
  if (n.includes("netsuite")) return <Landmark className="w-4 h-4" />;
  if (n.includes("workday")) return <Briefcase className="w-4 h-4" />;
  if (n.includes("zendesk")) return <TicketCheck className="w-4 h-4" />;
  if (n.includes("intercom")) return <MessageSquare className="w-4 h-4" />;
  if (n.includes("greenhouse")) return <HeartPulse className="w-4 h-4" />;
  if (n.includes("datadog")) return <BarChart2 className="w-4 h-4" />;
  if (n.includes("sentry")) return <AlertCircle className="w-4 h-4" />;
  if (n.includes("pagerduty")) return <Zap className="w-4 h-4" />;
  if (n.includes("amplitude")) return <BarChart3 className="w-4 h-4" />;
  if (n.includes("mixpanel")) return <BarChart3 className="w-4 h-4" />;
  if (n.includes("marketo")) return <Megaphone className="w-4 h-4" />;
  if (n.includes("google")) return <Globe className="w-4 h-4" />;
  if (n.includes("meta")) return <Globe className="w-4 h-4" />;
  if (n.includes("sanity")) return <FileText className="w-4 h-4" />;
  if (n.includes("buffer")) return <Layers className="w-4 h-4" />;
  if (n.includes("plausible")) return <BarChart3 className="w-4 h-4" />;
  if (n.includes("quickbooks")) return <BookOpen className="w-4 h-4" />;
  if (n.includes("docusign") || n.includes("ironclad")) return <FileCheck className="w-4 h-4" />;
  if (n.includes("sap")) return <Factory className="w-4 h-4" />;
  if (n.includes("oracle")) return <Landmark className="w-4 h-4" />;
  if (n.includes("coupa")) return <ShoppingCart className="w-4 h-4" />;
  if (n.includes("project44") || n.includes("shipstation")) return <Truck className="w-4 h-4" />;
  if (n.includes("servicemax")) return <Wrench className="w-4 h-4" />;
  if (n.includes("shopify")) return <ShoppingCart className="w-4 h-4" />;
  if (n.includes("canvas")) return <GraduationCap className="w-4 h-4" />;
  if (n.includes("certifymd") || n.includes("epic")) return <HeartPulse className="w-4 h-4" />;
  if (n.includes("dealertrack")) return <Car className="w-4 h-4" />;
  if (n.includes("lattice")) return <Users className="w-4 h-4" />;
  if (n.includes("gainsight")) return <CheckCircle2 className="w-4 h-4" />;
  if (n.includes("freshdesk")) return <TicketCheck className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
}

function connectorLabel(name: string): string {
  return name
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatKPIValue(value: number, key: string, unit?: string): string {
  const monetaryKeys = new Set([
    "avg_deal_size", "arr", "mrr", "cash_flow", "burn_rate", "cac", "roi", "risk_exposure", "cost_per_order",
  ]);
  const isMonetary = monetaryKeys.has(key);
  if (unit === "%" || unit === "×" || unit === "/100" || unit === "/10") return `${value}${unit}`;
  if (unit === "h" || unit === "d") return `${value} ${unit}`;
  if (value >= 1000000 && isMonetary) return `$${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000 && isMonetary) return `$${(value / 1000).toFixed(0)}K`;
  if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return `${value}${unit || ""}`;
}

function kpiTrend(key: string): { direction: "up" | "down" | "neutral"; delta: string } {
  const goodUp = [
    "pipeline_coverage", "win_rate", "quota_attainment", "forecast_accuracy", "mql", "sql",
    "roi", "engagement_rate", "conversion_rate", "nrr", "gross_retention", "health_score",
    "adoption_rate", "csat", "deflection_rate", "deploy_frequency", "feature_adoption",
    "activation_rate", "retention_cohort", "experiment_win_rate", "arr", "mrr", "cash_flow",
    "gross_margin", "collection_rate", "compliance_rate", "offer_acceptance", "diversity_index",
    "compa_ratio", "inventory_turnover", "fill_rate", "vendor_performance", "first_time_fix_rate",
    "dispatch_utilization", "customer_satisfaction", "sla_compliance", "parts_availability",
    "data_quality", "engagement_score",
  ];
  const goodDown = [
    "sales_cycle", "cac", "first_response_time", "resolution_time", "sla_breach_rate",
    "backlog", "mttr", "change_failure_rate", "bug_escape_rate", "time_to_market",
    "burn_rate", "stockout_rate", "cost_per_order", "mean_time_to_repair", "lead_time",
    "turnover_rate", "time_to_hire", "contract_cycle_time", "risk_exposure", "dispute_resolution_time",
  ];
  if (goodUp.includes(key)) {
    return { direction: Math.random() > 0.3 ? "up" : "down", delta: `+${(Math.random() * 5 + 1).toFixed(1)}%` };
  }
  if (goodDown.includes(key)) {
    return { direction: Math.random() > 0.3 ? "down" : "up", delta: `-${(Math.random() * 5 + 1).toFixed(1)}%` };
  }
  return { direction: "neutral", delta: "0.0%" };
}

/* ═══════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════ */

function KPICard({ metric, index }: { metric: Metric; index: number }) {
  const label = KPI_LABELS[metric.key] || metric.key;
  const display = formatKPIValue(metric.value, metric.key, metric.unit);
  const trend = kpiTrend(metric.key);
  const TrendIcon = trend.direction === "up" ? TrendingUp : trend.direction === "down" ? TrendingDown : Minus;
  const trendColor = trend.direction === "up" ? "#10B981" : trend.direction === "down" ? "#EF4444" : "#9CA3AF";

  const accentColors = [
    { bg: "#EFF6FF", color: "#2563EB" },
    { bg: "#F0FDF4", color: "#10B981" },
    { bg: "#FFFBEB", color: "#F59E0B" },
    { bg: "#F5F3FF", color: "#7C3AED" },
    { bg: "#FDF2F8", color: "#EC4899" },
    { bg: "#F0F9FF", color: "#0EA5E9" },
  ];
  const accent = accentColors[index % accentColors.length];

  const icons = [Target, BarChart3, TrendingUp, Zap, Activity, Users];
  const Icon = icons[index % icons.length];

  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: accent.bg, color: accent.color }}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex items-center gap-1 text-[12px] font-medium" style={{ color: trendColor }}>
          <TrendIcon className="w-3.5 h-3.5" />
          {trend.delta}
        </div>
      </div>
      <div className="text-[24px] font-bold text-[#1F2937] leading-tight">{display}</div>
      <div className="text-[13px] text-[#6B7280] mt-0.5">{label}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════ */

export default function DashboardHomePage() {
  /* ── State ── */
  const [tenantConfig, setTenantConfig] = useState<TenantSpineConfig | null>(null);
  const [kpis, setKPIs] = useState<Metric[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [entitySearch, setEntitySearch] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);
  const [activeChip, setActiveChip] = useState<string | null>(null);
  const [connectorStatus, setConnectorStatus] = useState<Record<string, "connected" | "disconnected">>({});

  /* ── Derived ── */
  const department = tenantConfig?.department || "sales";
  const greetingId = tenantConfig?.twin_greeting_id || DEPARTMENT_META[department]?.defaultGreeting || "sales_ae_saas";
  const greeting = PERSONA_GREETINGS[greetingId] || PERSONA_GREETINGS["sales_ae_saas"];
  const deptMeta = DEPARTMENT_META[department];

  const filteredEntities = useMemo(() => {
    let list = entities;
    if (entitySearch) {
      const q = entitySearch.toLowerCase();
      list = list.filter((e) =>
        e.title.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q) ||
        e.status.toLowerCase().includes(q) ||
        (e.owner || "").toLowerCase().includes(q)
      );
    }
    if (sortConfig) {
      list = [...list].sort((a, b) => {
        const aVal = ((a as unknown) as Record<string, unknown>)[sortConfig.key];
        const bVal = ((b as unknown) as Record<string, unknown>)[sortConfig.key];
        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1;
        if (bVal == null) return -1;
        const cmp = String(aVal).localeCompare(String(bVal));
        return sortConfig.direction === "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [entities, entitySearch, sortConfig]);

  /* ── Fetch on mount ── */
  useEffect(() => {
    async function init() {
      setLoading(true);
      setError(null);

      try {
        // Get real JWT from localStorage
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Not authenticated. Please log in.");
          setLoading(false);
          return;
        }

        // 1. Fetch tenant spine config (via /auth/me)
        const me = await getTenantSpineConfig(token);
        const config: TenantSpineConfig = {
          tenant_id: me.tenantId,
          industry: me.industry,
          department: me.department,
          sub_role: me.subRole,
          user_type: "internal",
          company_size: me.companySize,
          enabled_entities: [],
          north_star_metric: "engagement",
          schema_version: "2.0",
          governance_posture: {},
          twin_greeting_id: `${me.department}_${me.subRole}_${me.industry}`,
          onboarding_complete: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setTenantConfig(config);
        const dept = config.department;

        // 2. Fetch KPIs (live API only — no mock fallback)
        const apiKPIs = await getKPIs(dept);
        setKPIs(apiKPIs);

        // 3. Fetch Entities (live API only — no mock fallback)
        const meta = DEPARTMENT_META[dept];
        const types = meta?.entityVocabulary.slice(0, 4).join(",") ?? "";
        const apiEntities = await listEntities({ type: types, limit: 20 });
        setEntities(apiEntities);
      } catch (err) {
        console.error("Dashboard init failed:", err);
        setError(err instanceof Error ? err.message : "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  /* ── Handlers ── */
  function handleSort(key: string) {
    setSortConfig((prev) => {
      if (prev?.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  }

  function handleToggleConnector(name: string) {
    setConnectorStatus((prev) => ({
      ...prev,
      [name]: prev[name] === "connected" ? "disconnected" : "connected",
    }));
  }

  /* ── Render ── */
  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-24">
      {/* ── Persona Greeting ── */}
      <div className="px-6 pt-5 pb-4">
        <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#2563EB]/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold text-[#1F2937]">
                Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}
                {tenantConfig ? ` — ${deptMeta?.name || department}` : ""}
              </h1>
              <p className="text-[11px] text-[#9CA3AF]">
                {tenantConfig
                  ? `${tenantConfig.industry} · ${tenantConfig.company_size} · ${tenantConfig.sub_role}`
                  : "Loading persona…"}
              </p>
            </div>
          </div>
          <div className="px-5 py-4 space-y-3">
            {/* Overnight */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0 mt-0.5">
                <MoonIcon className="w-3 h-3 text-[#2563EB]" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#2563EB] uppercase tracking-wide">Overnight</div>
                <p className="text-[13px] text-[#1F2937] leading-relaxed">{greeting.overnight}</p>
              </div>
            </div>
            {/* Critical */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#FEF2F2] flex items-center justify-center shrink-0 mt-0.5">
                <AlertCircle className="w-3 h-3 text-[#EF4444]" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#EF4444] uppercase tracking-wide">Critical</div>
                <p className="text-[13px] text-[#1F2937] font-medium leading-relaxed">{greeting.critical}</p>
              </div>
            </div>
            {/* Invite */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#F0FDF4] flex items-center justify-center shrink-0 mt-0.5">
                <MessageSquare className="w-3 h-3 text-[#10B981]" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#10B981] uppercase tracking-wide">Invite</div>
                <p className="text-[13px] text-[#6B7280] leading-relaxed">{greeting.invite}</p>
              </div>
            </div>
            {/* Chips */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {greeting.chips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => setActiveChip(chip)}
                  className={`px-3 py-1.5 text-[12px] font-medium rounded-full transition-all border ${
                    activeChip === chip
                      ? "bg-[#2563EB] text-white border-[#2563EB]"
                      : "bg-white text-[#2563EB] border-[#BFDBFE] hover:bg-[#EFF6FF]"
                  }`}
                >
                  {activeChip === chip && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── KPI Tiles ── */}
      <div className="px-6 pb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#2563EB]" />
            {deptMeta?.name || "Department"} KPIs
          </h2>
          <span className="text-[11px] text-[#9CA3AF]">
            {kpis.length} metrics · live
          </span>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-pulse">
                <div className="w-10 h-10 rounded-lg bg-[#F3F4F6] mb-3" />
                <div className="h-6 bg-[#F3F4F6] rounded w-2/3 mb-1" />
                <div className="h-4 bg-[#F3F4F6] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {kpis.slice(0, 6).map((kpi, i) => (
              <KPICard key={kpi.id} metric={kpi} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* ── Main Content Grid ── */}
      <div className="px-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Entity Table (2/3) */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#2563EB]" />
                <h2 className="text-[15px] font-semibold text-[#1F2937]">Entity Explorer</h2>
                <span className="text-[12px] text-[#9CA3AF]">({filteredEntities.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#9CA3AF]" />
                  <input
                    type="text"
                    placeholder="Search entities…"
                    value={entitySearch}
                    onChange={(e) => setEntitySearch(e.target.value)}
                    className="h-8 pl-8 pr-3 text-[12px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all w-48"
                  />
                </div>
                <button className="px-2.5 py-1.5 text-[12px] font-medium rounded-md border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F9FAFB] transition-colors flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5" />
                  Filter
                </button>
                <button className="px-2.5 py-1.5 text-[12px] font-medium rounded-md bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  New
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                    {[
                      { key: "title", label: "Name" },
                      { key: "type", label: "Type" },
                      { key: "status", label: "Status" },
                      { key: "owner", label: "Owner" },
                      { key: "updated_at", label: "Last Activity" },
                    ].map((col) => (
                      <th
                        key={col.key}
                        onClick={() => handleSort(col.key)}
                        className="px-5 py-2.5 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider cursor-pointer hover:bg-[#F3F4F6] transition-colors select-none"
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          {sortConfig?.key === col.key ? (
                            sortConfig.direction === "asc" ? (
                              <ChevronUp className="w-3 h-3 text-[#2563EB]" />
                            ) : (
                              <ChevronDown className="w-3 h-3 text-[#2563EB]" />
                            )
                          ) : (
                            <ChevronUp className="w-3 h-3 text-[#D1D5DB]" />
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="px-5 py-2.5 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]/60">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-5 py-3"><div className="h-4 bg-[#F3F4F6] rounded w-3/4" /></td>
                        <td className="px-5 py-3"><div className="h-4 bg-[#F3F4F6] rounded w-16" /></td>
                        <td className="px-5 py-3"><div className="h-4 bg-[#F3F4F6] rounded w-20" /></td>
                        <td className="px-5 py-3"><div className="h-4 bg-[#F3F4F6] rounded w-24" /></td>
                        <td className="px-5 py-3"><div className="h-4 bg-[#F3F4F6] rounded w-16" /></td>
                        <td className="px-5 py-3" />
                      </tr>
                    ))
                  ) : filteredEntities.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center">
                        <Search className="w-8 h-8 text-[#D1D5DB] mx-auto mb-2" />
                        <p className="text-[13px] text-[#9CA3AF]">No entities match your search.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredEntities.map((entity) => {
                      const statusColor = entity.status.toLowerCase().includes("risk") || entity.status.toLowerCase().includes("p1")
                        ? "#EF4444"
                        : entity.status.toLowerCase().includes("progress") || entity.status.toLowerCase().includes("active")
                        ? "#2563EB"
                        : entity.status.toLowerCase().includes("complete") || entity.status.toLowerCase().includes("resolved") || entity.status.toLowerCase().includes("paid") || entity.status.toLowerCase().includes("healthy")
                        ? "#10B981"
                        : entity.status.toLowerCase().includes("draft") || entity.status.toLowerCase().includes("pending")
                        ? "#F59E0B"
                        : "#6B7280";
                      return (
                        <tr
                          key={entity.id}
                          onClick={() => setSelectedEntity(entity)}
                          className={`hover:bg-[#F9FAFB] transition-colors cursor-pointer ${
                            selectedEntity?.id === entity.id ? "bg-[#EFF6FF]/50" : ""
                          }`}
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]">
                                {entityTypeIcon(entity.type)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[13px] font-semibold text-[#1F2937] truncate">{entity.title}</div>
                                {entity.description && (
                                  <div className="text-[11px] text-[#9CA3AF] truncate">{entity.description}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3">
                            <span className="text-[12px] text-[#6B7280] capitalize">{entity.type.replace(/_/g, " ")}</span>
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: `${statusColor}15`, color: statusColor }}
                            >
                              {entity.status}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-[12px] text-[#6B7280]">{entity.owner || "—"}</td>
                          <td className="px-5 py-3 text-[12px] text-[#9CA3AF]">
                            {timeAgo(entity.updated_at)}
                          </td>
                          <td className="px-5 py-3">
                            <button className="p-1 rounded-md hover:bg-[#F3F4F6] text-[#9CA3AF] transition-colors">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Suggested Connectors */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Plug className="w-5 h-5 text-[#10B981]" />
                <h2 className="text-[15px] font-semibold text-[#1F2937]">Suggested Connectors</h2>
              </div>
              <span className="text-[11px] text-[#9CA3AF]">{deptMeta?.suggestedConnectors.length || 0} recommended</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {(deptMeta?.suggestedConnectors ?? []).map((name) => {
                const isConnected = connectorStatus[name] === "connected" || (connectorStatus[name] == null && isConnectorConnected(name));
                return (
                  <div
                    key={name}
                    className="flex items-center gap-3 p-3 rounded-lg border border-[#E5E7EB] hover:border-[#2563EB]/30 hover:bg-[#EFF6FF]/30 transition-all"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]">
                      {connectorIcon(name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-[#1F2937] truncate">{connectorLabel(name)}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: isConnected ? "#10B981" : "#9CA3AF" }}
                        />
                        <span className="text-[11px] text-[#9CA3AF]">{isConnected ? "Connected" : "Disconnected"}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleConnector(name)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors ${
                        isConnected
                          ? "border border-[#E5E7EB] text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#EF4444] hover:border-[#FECACA]"
                          : "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                      }`}
                    >
                      {isConnected ? "Disconnect" : "Connect"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Sidebar (1/3) */}
        <div className="space-y-5">
          {/* Persona Summary */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-[15px] font-semibold text-[#1F2937]">Persona Profile</h2>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#6B7280]">Department</span>
                <span className="font-medium text-[#1F2937]">{deptMeta?.name || department}</span>
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#6B7280]">Industry</span>
                <span className="font-medium text-[#1F2937]">{tenantConfig?.industry || "SaaS"}</span>
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#6B7280]">North Star</span>
                <span className="font-medium text-[#1F2937]">
                  {KPI_LABELS[tenantConfig?.north_star_metric || ""] || tenantConfig?.north_star_metric || "Quota Attainment"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#6B7280]">Company Size</span>
                <span className="font-medium text-[#1F2937]">{tenantConfig?.company_size || "—"}</span>
              </div>
              <div className="pt-2 border-t border-[#E5E7EB]">
                <div className="text-[11px] text-[#9CA3AF] uppercase tracking-wide mb-1">Twin Grammar</div>
                <p className="text-[12px] text-[#6B7280] italic leading-relaxed">"{deptMeta?.twinGrammar || "—"}"</p>
              </div>
            </div>
          </div>

          {/* Enabled Entities */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-5 h-5 text-[#7C3AED]" />
              <h2 className="text-[15px] font-semibold text-[#1F2937]">Entity Vocabulary</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(deptMeta?.entityVocabulary ?? []).map((v) => (
                <span
                  key={v}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-full bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]/60"
                >
                  {v.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-5 h-5 text-[#F59E0B]" />
              <h2 className="text-[15px] font-semibold text-[#1F2937]">Workspace Health</h2>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-[12px] mb-1">
                  <span className="text-[#6B7280]">Data Quality</span>
                  <span className="font-medium text-[#1F2937]">89%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
                  <div className="h-full rounded-full bg-[#10B981]" style={{ width: "89%" }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[12px] mb-1">
                  <span className="text-[#6B7280]">Connector Sync</span>
                  <span className="font-medium text-[#1F2937]">72%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
                  <div className="h-full rounded-full bg-[#2563EB]" style={{ width: "72%" }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[12px] mb-1">
                  <span className="text-[#6B7280]">Governance Posture</span>
                  <span className="font-medium text-[#1F2937]">Strong</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
                  <div className="h-full rounded-full bg-[#7C3AED]" style={{ width: "94%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Twin Ambient Panel ── */}
      <div className="fixed bottom-4 right-4 z-50">
        <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_8px_30px_rgba(0,0,0,0.12)] w-80 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center gap-2 bg-[#F9FAFB]">
            <div className="w-7 h-7 rounded-full bg-[#2563EB] flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-[13px] font-semibold text-[#1F2937]">Twin</div>
              <div className="text-[10px] text-[#9CA3AF]">{deptMeta?.twinGrammar.slice(0, 40) || "Thinking…"}…</div>
            </div>
          </div>
          <div className="px-4 py-3">
            {selectedEntity ? (
              <div className="space-y-2">
                <div className="text-[11px] text-[#9CA3AF] uppercase tracking-wide">Currently Viewing</div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-[#F3F4F6] flex items-center justify-center text-[#6B7280]">
                    {entityTypeIcon(selectedEntity.type)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#1F2937] truncate">{selectedEntity.title}</div>
                    <div className="text-[11px] text-[#9CA3AF]">{selectedEntity.status} · {selectedEntity.owner}</div>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#E5E7EB]/60">
                  <div className="text-[11px] text-[#9CA3AF] uppercase tracking-wide mb-1">Proactive Suggestion</div>
                  <p className="text-[12px] text-[#6B7280] leading-relaxed">
                    {getProactiveSuggestion(selectedEntity.type, department)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-[11px] text-[#9CA3AF] uppercase tracking-wide">Proactive</div>
                <p className="text-[12px] text-[#6B7280] leading-relaxed">
                  {greeting.critical} {greeting.invite}
                </p>
                <div className="pt-2">
                  <button className="w-full px-3 py-1.5 text-[12px] font-medium rounded-md bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors flex items-center justify-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    {greeting.chips[0]}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer spacer */}
      <div className="h-8" />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════ */

function isConnectorConnected(name: string): boolean {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 100 > 30;
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function entityTypeIcon(type: string): React.ReactNode {
  switch (type) {
    case "contact": return <Users className="w-4 h-4" />;
    case "company": return <Building2 className="w-4 h-4" />;
    case "account": return <Building2 className="w-4 h-4" />;
    case "deal": return <Handshake className="w-4 h-4" />;
    case "opportunity": return <Handshake className="w-4 h-4" />;
    case "ticket": return <TicketCheck className="w-4 h-4" />;
    case "content": return <FileText className="w-4 h-4" />;
    case "campaign": return <Megaphone className="w-4 h-4" />;
    case "lead": return <Users className="w-4 h-4" />;
    case "activity": return <Activity className="w-4 h-4" />;
    case "stakeholder": return <Users className="w-4 h-4" />;
    case "pipeline": return <BarChart3 className="w-4 h-4" />;
    case "channel": return <Globe className="w-4 h-4" />;
    case "audience": return <Users className="w-4 h-4" />;
    case "attribution": return <BarChart3 className="w-4 h-4" />;
    case "asset": return <FileText className="w-4 h-4" />;
    case "forecast": return <BarChart3 className="w-4 h-4" />;
    case "quota": return <Target className="w-4 h-4" />;
    case "reconciliation": return <CheckCircle2 className="w-4 h-4" />;
    case "coverage": return <BarChart3 className="w-4 h-4" />;
    case "process": return <Layers className="w-4 h-4" />;
    case "bottleneck": return <AlertCircle className="w-4 h-4" />;
    case "health_score": return <HeartPulse className="w-4 h-4" />;
    case "renewal": return <RefreshCw className="w-4 h-4" />;
    case "expansion": return <TrendingUp className="w-4 h-4" />;
    case "adoption": return <Users className="w-4 h-4" />;
    case "nps": return <BarChart3 className="w-4 h-4" />;
    case "qbr": return <Calendar className="w-4 h-4" />;
    case "contract": return <FileCheck className="w-4 h-4" />;
    case "sla": return <Clock className="w-4 h-4" />;
    case "escalation": return <ArrowUp className="w-4 h-4" />;
    case "deflection": return <TrendingDown className="w-4 h-4" />;
    case "agent_load": return <Users className="w-4 h-4" />;
    case "kb_article": return <BookOpen className="w-4 h-4" />;
    case "incident": return <AlertCircle className="w-4 h-4" />;
    case "deploy": return <Zap className="w-4 h-4" />;
    case "sprint": return <Layers className="w-4 h-4" />;
    case "pr": return <GitPrIcon className="w-4 h-4" />;
    case "on_call": return <PhoneIcon className="w-4 h-4" />;
    case "post_mortem": return <FileText className="w-4 h-4" />;
    case "build": return <Wrench className="w-4 h-4" />;
    case "roadmap": return <MapIcon className="w-4 h-4" />;
    case "feature": return <Zap className="w-4 h-4" />;
    case "experiment": return <FlaskIcon className="w-4 h-4" />;
    case "feedback": return <MessageSquare className="w-4 h-4" />;
    case "release": return <RocketIcon className="w-4 h-4" />;
    case "invoice": return <CreditCard className="w-4 h-4" />;
    case "recurring_rev": return <TrendingUp className="w-4 h-4" />;
    case "comp": return <Users className="w-4 h-4" />;
    case "budget": return <Landmark className="w-4 h-4" />;
    case "audit": return <FileCheck className="w-4 h-4" />;
    case "tax": return <Scale className="w-4 h-4" />;
    case "nda": return <FileCheck className="w-4 h-4" />;
    case "compliance": return <ShieldCheck className="w-4 h-4" />;
    case "dispute": return <Scale className="w-4 h-4" />;
    case "ip": return <LockIcon className="w-4 h-4" />;
    case "regulation": return <BookOpen className="w-4 h-4" />;
    case "clause": return <FileText className="w-4 h-4" />;
    case "hire": return <Users className="w-4 h-4" />;
    case "flight_risk": return <Plane className="w-4 h-4" />;
    case "engagement": return <HeartPulse className="w-4 h-4" />;
    case "performance": return <BarChart3 className="w-4 h-4" />;
    case "review": return <FileCheck className="w-4 h-4" />;
    case "benefit": return <HeartPulse className="w-4 h-4" />;
    case "inventory": return <Layers className="w-4 h-4" />;
    case "logistics": return <Truck className="w-4 h-4" />;
    case "vendor": return <Building2 className="w-4 h-4" />;
    case "lead_time": return <Clock className="w-4 h-4" />;
    case "eta": return <Clock className="w-4 h-4" />;
    case "sku": return <TagIcon className="w-4 h-4" />;
    case "po": return <FileText className="w-4 h-4" />;
    case "dispatch": return <Truck className="w-4 h-4" />;
    case "field_service": return <Wrench className="w-4 h-4" />;
    case "uptime": return <Activity className="w-4 h-4" />;
    case "technician": return <Users className="w-4 h-4" />;
    case "work_order": return <FileText className="w-4 h-4" />;
    default: return <Layers className="w-4 h-4" />;
  }
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getProactiveSuggestion(type: string, department: string): string {
  const suggestions: Record<string, string[]> = {
    sales: [
      "Pipeline Scout identified 3 similar deals closed with faster follow-up. Draft a sequence?",
      "This contact opened pricing 4 times today. Ready to engage?",
      "Opportunity stage unchanged for 12 days. Schedule a stakeholder call?",
    ],
    marketing: [
      "This campaign segment underperforms by 18%. Reallocate budget?",
      "Content asset has 0 shares. Consider a refresh?",
      "Lead quality score dropped. Review targeting?",
    ],
    revops: [
      "Data quality score below threshold. Run enrichment?",
      "Forecast delta detected. Reconcile with Salesforce?",
      "Process bottleneck identified. Recommend automation?",
    ],
    "customer-success": [
      "Health score trending down. Schedule wellness check?",
      "Usage dropped 40% this week. Proactive outreach?",
      "QBR overdue by 11 days. Book now?",
    ],
    support: [
      "Similar ticket resolved in 14 min. Apply KB shortcut?",
      "SLA breach in 2 hours. Escalate to L2?",
      "Deflection opportunity: auto-suggest article?",
    ],
    engineering: [
      "Rollback plan validated. Execute with 1-click?",
      "Incident pattern matches last week. Link runbook?",
      "Deploy window opens in 30 min. Queue release?",
    ],
    product: [
      "6 users requested this feature this week. Prioritize?",
      "Adoption funnel drops at step 3. Run experiment?",
      "Competitor launched similar. Analyze gap?",
    ],
    finance: [
      "Invoice approaching 30 days. Send reminder?",
      "Rev-rec mapping missing. Request from Sales?",
      "Cash flow variance flagged. Review?",
    ],
    legal: [
      "NDA counter-signature pending 48h. Reminder?",
      "Redline deviates from playbook. Compare clauses?",
      "SOC2 evidence due in 12 days. Pull docs?",
    ],
    hr: [
      "Candidate in stage 3 for 9 days. Nudge hiring manager?",
      "Flight-risk pattern detected. Schedule 1:1?",
      "Compa-ratio edge case flagged. Review band?",
    ],
    "supply-chain": [
      "Lead time slipped 2 days. Expedite PO?",
      "Vendor score dropped. Initiate review?",
      "Stockout risk on SKU-7741. Reorder?",
    ],
    "service-operations": [
      "Dispatch slot unassigned 45 min. Reassign?",
      "Parts unavailable for WO-8812. Source alternate?",
      "SLA breach in 1 hour. Escalate?",
    ],
  };
  const list = suggestions[department] || suggestions["sales"];
  const hash = type.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return list[hash % list.length];
}

/* Inline SVG icons for missing Lucide equivalents */
function GitPrIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <path d="M6 9v6" />
      <path d="M13 6h3a2 2 0 0 1 2 2v7" />
    </svg>
  );
}
function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function MapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 21 18 21 2 16 6 8 2 1 6" />
      <line x1="8" x2="8" y1="2" y2="18" />
      <line x1="16" x2="16" y1="6" y2="22" />
    </svg>
  );
}
function FlaskIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2v7.31" /><path d="M14 2v7.31" /><path d="M8.5 2h7" /><path d="M14 9.3a6.5 6.5 0 0 1 5.5 5.92V21H4.5v-5.78a6.5 6.5 0 0 1 5.5-5.92" /><path d="M12 21v-8" />
    </svg>
  );
}
function RocketIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}
function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function TagIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58a2.45 2.45 0 0 0 0-3.42L12 2Z" /><path d="M7 7h.01" />
    </svg>
  );
}
