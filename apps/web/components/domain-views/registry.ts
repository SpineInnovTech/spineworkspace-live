"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";

const load = (loader: () => Promise<Record<string, any>>, name: string): ComponentType =>
  dynamic(() => loader().then((m) => ({ default: m[name] ?? m.default })), { ssr: false });

export const VIEW_COMPONENTS: Record<string, Record<string, ComponentType>> = {
  "account-success": {
    dashboard: load(() => import("./account-success/dashboard"), "AccountSuccessDashboard"),
    "cs-today": load(() => import("./account-success/views/cs-today-view"), "CSTodayView"),
    "csm-accounts-hub": load(
      () => import("./account-success/views/csm-accounts-hub"),
      "CSMAccountsHub"
    ),
    "intelligence-center": load(
      () => import("./account-success/views/intelligence-center"),
      "IntelligenceCenter"
    ),
    accounts: load(() => import("./account-success/accounts-view"), "AccountsView"),
    "account-master": load(
      () => import("./account-success/views/account-master-view"),
      "AccountMasterView"
    ),
    "account-health": load(
      () => import("./account-success/views/account-health-view"),
      "AccountHealthView"
    ),
    "at-risk": load(() => import("./account-success/views/at-risk-view"), "CSAtRiskView"),
    contacts: load(() => import("./account-success/contacts-view"), "ContactsView"),
    "account-team": load(
      () => import("./account-success/views/account-team-view"),
      "AccountTeamView"
    ),
    "people-team": load(() => import("./account-success/views/people-team-view"), "PeopleTeamView"),
    renewals: load(() => import("./account-success/renewals-view"), "RenewalsView"),
    "success-plans": load(
      () => import("./account-success/views/success-plans-view"),
      "SuccessPlansView"
    ),
    "risk-matrix": load(() => import("./account-success/risk-matrix-view"), "RiskMatrixView"),
    "risk-register": load(
      () => import("./account-success/views/risk-register-view"),
      "RiskRegisterView"
    ),
    "engagement-log": load(
      () => import("./account-success/views/engagement-log-view"),
      "EngagementLogView"
    ),
    meetings: load(() => import("./account-success/meetings-view"), "MeetingsView"),
    initiatives: load(() => import("./account-success/views/initiatives-view"), "InitiativesView"),
    "strategic-objectives": load(
      () => import("./account-success/views/strategic-objectives-view"),
      "StrategicObjectivesView"
    ),
    "stakeholder-outcomes": load(
      () => import("./account-success/views/stakeholder-outcomes-view"),
      "StakeholderOutcomesView"
    ),
    "business-context": load(
      () => import("./account-success/views/business-context-view"),
      "BusinessContextView"
    ),
    projects: load(() => import("./account-success/projects-view"), "ProjectsView"),
    tasks: load(() => import("./account-success/tasks-view"), "TasksView"),
    "task-manager": load(
      () => import("./account-success/views/task-manager-view"),
      "TaskManagerView"
    ),
    documents: load(() => import("./account-success/documents-view"), "DocumentsView"),
    capabilities: load(
      () => import("./account-success/views/capabilities-view"),
      "CapabilitiesView"
    ),
    "platform-health": load(
      () => import("./account-success/views/platform-health-view"),
      "PlatformHealthView"
    ),
    "value-streams": load(
      () => import("./account-success/views/value-streams-view"),
      "ValueStreamsView"
    ),
    insights: load(() => import("./account-success/views/insights-view"), "InsightsView"),
    "company-growth": load(
      () => import("./account-success/views/company-growth-view"),
      "CompanyGrowthView"
    ),
  },

  cs: {
    dashboard: load(() => import("./account-success/dashboard"), "AccountSuccessDashboard"),
    "csm-accounts-hub": load(
      () => import("./account-success/views/csm-accounts-hub"),
      "CSMAccountsHub"
    ),
    "intelligence-center": load(
      () => import("./account-success/views/intelligence-center"),
      "IntelligenceCenter"
    ),
    portfolio: load(() => import("./account-success/accounts-view"), "AccountsView"),
    "account-health": load(
      () => import("./account-success/views/account-health-view"),
      "AccountHealthView"
    ),
    "at-risk": load(() => import("./account-success/views/at-risk-view"), "CSAtRiskView"),
    contacts: load(() => import("./account-success/contacts-view"), "ContactsView"),
    renewals: load(() => import("./account-success/renewals-view"), "RenewalsView"),
    "success-plans": load(
      () => import("./account-success/views/success-plans-view"),
      "SuccessPlansView"
    ),
    "risk-matrix": load(() => import("./account-success/risk-matrix-view"), "RiskMatrixView"),
    "engagement-log": load(
      () => import("./account-success/views/engagement-log-view"),
      "EngagementLogView"
    ),
    meetings: load(() => import("./account-success/meetings-view"), "MeetingsView"),
    onboarding: load(
      () => import("./account-success/views/strategic-account-success"),
      "StrategicAccountSuccess"
    ),
    "stakeholder-outcomes": load(
      () => import("./account-success/views/stakeholder-outcomes-view"),
      "StakeholderOutcomesView"
    ),
    "value-streams": load(
      () => import("./account-success/views/value-streams-view"),
      "ValueStreamsView"
    ),
    expansion: load(
      () => import("./account-success/views/company-growth-view"),
      "CompanyGrowthView"
    ),
    satisfaction: load(() => import("./service/satisfaction-view"), "SatisfactionView"),
    analytics: load(() => import("./account-success/views/insights-view"), "InsightsView"),
  },

  sales: {
    dashboard: load(() => import("./salesops/dashboard"), "SalesOpsDashboard"),
    pipeline: load(() => import("./salesops/salesops-views"), "PipelineKanban"),
    deals: load(() => import("./salesops/salesops-views"), "DealsView"),
    contacts: load(() => import("./salesops/salesops-views"), "ContactsView"),
    activities: load(() => import("./salesops/salesops-views"), "ActivitiesView"),
    sequences: load(() => import("./salesops/salesops-views"), "SequencesView"),
    leads: load(() => import("./leads/leads-workbench"), "LeadsWorkbench"),
    territory: load(() => import("./revops/views/territories-view"), "RevopsTerritoriesView"),
    forecast: load(() => import("./revops/revops-views"), "ForecastView"),
    coaching: load(() => import("./salesops/views/enablement-view"), "SalesopsEnablementView"),
    proposals: load(() => import("./salesops/views/quotes-view"), "SalesopsQuotesView"),
    analytics: load(() => import("./salesops/salesops-views"), "SalesAnalyticsView"),
  },

  revops: {
    dashboard: load(() => import("./revops/dashboard"), "RevOpsDashboard"),
    pipeline: load(() => import("./revops/revops-views"), "PipelineView"),
    forecast: load(() => import("./revops/revops-views"), "ForecastView"),
    quota: load(() => import("./revops/revops-views"), "QuotaView"),
    capacity: load(() => import("./revops/views/capacity-view"), "RevopsCapacityView"),
    territories: load(() => import("./revops/views/territories-view"), "RevopsTerritoriesView"),
    commissions: load(() => import("./revops/views/commissions-view"), "RevopsCommissionsView"),
    cohorts: load(() => import("./revops/revops-views"), "CohortView"),
    team: load(() => import("./revops/revops-views"), "TeamView"),
    metrics: load(() => import("./revops/revops-views"), "MetricsView"),
    deals: load(() => import("./revops/views/deals-view"), "RevopsDealsView"),
    "decision-log": load(() => import("./revops/decision-log-view"), "RevOpsDecisionLogView"),
    "pending-review": load(() => import("./revops/pending-review-view"), "RevOpsPendingReviewView"),
    analytics: load(() => import("./revops/revops-views"), "AnalyticsView"),
  },

  marketing: {
    dashboard: load(() => import("./marketing/dashboard"), "MarketingDashboard"),
    campaigns: load(() => import("./marketing/marketing-views"), "MarketingCampaignsView"),
    content: load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    leads: load(() => import("./marketing/marketing-views"), "MarketingLeadsView"),
    "email-studio": load(() => import("./marketing/marketing-views"), "MarketingEmailView"),
    social: load(() => import("./marketing/marketing-views"), "MarketingSocialView"),
    blog: load(() => import("./marketing/marketing-views"), "MarketingBlogView"),
    website: load(() => import("./marketing/marketing-views"), "MarketingWebsiteView"),
    forms: load(() => import("./marketing/marketing-views"), "MarketingFormsView"),
    seo: load(() => import("./marketing/views/analytics-view"), "MarketingAnalyticsView"),
    attribution: load(() => import("./marketing/attribution-view"), "AttributionView"),
    audience: load(() => import("./marketing/views/leads-view"), "LeadsView"),
    analytics: load(() => import("./marketing/marketing-views"), "MarketingAnalyticsView"),
  },

  campaigns: {
    dashboard: load(() => import("./marketing/dashboard"), "MarketingDashboard"),
    active: load(() => import("./marketing/views/campaigns-view"), "CampaignsView"),
    pipeline: load(() => import("./salesops/salesops-views"), "PipelineKanban"),
    "content-calendar": load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    "ab-testing": load(() => import("./marketing/views/analytics-view"), "MarketingAnalyticsView"),
    audience: load(() => import("./marketing/views/leads-view"), "LeadsView"),
    attribution: load(() => import("./marketing/attribution-view"), "AttributionView"),
    templates: load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    budget: load(() => import("./finance/finance-views"), "FinanceBudgetView"),
    analytics: load(() => import("./marketing/marketing-views"), "MarketingAnalyticsView"),
  },

  finance: {
    dashboard: load(() => import("./finance/dashboard"), "FinanceDashboard"),
    revenue: load(() => import("./finance/views/revenue-view"), "FinanceRevenueView"),
    expenses: load(() => import("./finance/views/expenses-view"), "FinanceExpensesView"),
    invoices: load(() => import("./finance/views/invoices-view"), "FinanceInvoicesView"),
    "invoice-approvals": load(
      () => import("./finance/invoice-approvals-view"),
      "InvoiceApprovalsView"
    ),
    budgets: load(() => import("./finance/views/budgets-view"), "FinanceBudgetsView"),
    forecasting: load(() => import("./finance/views/forecasting-view"), "FinanceForecastingView"),
    payroll: load(() => import("./finance/views/payroll-view"), "FinancePayrollView"),
    tax: load(() => import("./finance/views/tax-view"), "FinanceTaxView"),
    banking: load(() => import("./finance/views/banking-view"), "FinanceBankingView"),
    investments: load(() => import("./finance/views/investments-view"), "FinanceInvestmentsView"),
    compliance: load(() => import("./finance/views/compliance-view"), "FinanceComplianceView"),
    analytics: load(() => import("./finance/finance-views"), "FinanceReportsView"),
  },

  operations: {
    dashboard: load(() => import("./bizops/dashboard"), "BizOpsDashboard"),
    "command-center": load(
      () => import("./bizops/ops-command-center-view"),
      "OpsCommandCenterView"
    ),
    "strategic-hub": load(() => import("./bizops/strategic-hub-view"), "StrategicHubView"),
    workflows: load(() => import("./bizops/workflows-view"), "WorkflowsView"),
    processes: load(() => import("./bizops/views/operations-center-view"), "OperationsCenterView"),
    logistics: load(() => import("./procurement/views/vendors-view"), "ProcurementVendorsView"),
    quality: load(() => import("../l1/bizops/views/governance-view"), "GovernanceView"),
    inventory: load(() => import("./it-admin/views/inventory-view"), "ItAdminInventoryView"),
    workforce: load(() => import("./bizops/views/human-resources-view"), "HumanResourcesView"),
    compliance: load(() => import("./bizops/views/legal-compliance-view"), "LegalComplianceView"),
    risk: load(() => import("./account-success/risk-matrix-view"), "RiskMatrixView"),
    facilities: load(() => import("./bizops/views/operations-center-view"), "OperationsCenterView"),
    sustainability: load(() => import("../l1/bizops/views/governance-view"), "GovernanceView"),
    "vendor-management": load(
      () => import("./procurement/views/vendors-view"),
      "ProcurementVendorsView"
    ),
    integrations: load(() => import("./bizops/integrations-view"), "IntegrationHub"),
    reporting: load(() => import("./bizops/metrics-view"), "MetricsView"),
    analytics: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },

  founder: {
    dashboard: load(() => import("./bizops/views/founder-ops-view"), "FounderOpsView"),
    cockpit: load(() => import("./bizops/views/cockpit-view"), "CockpitView"),
    "strategic-planning": load(
      () => import("./bizops/views/strategy-leadership-view"),
      "StrategyLeadershipView"
    ),
    "key-decisions": load(
      () => import("./personal/founder-decisions-view"),
      "FounderDecisionsView"
    ),
    "investor-relations": load(
      () => import("./bizops/views/business-intelligence-view"),
      "BusinessIntelligenceView"
    ),
    "board-prep": load(
      () => import("./bizops/views/strategy-leadership-view"),
      "StrategyLeadershipView"
    ),
    "team-performance": load(
      () => import("./bizops/views/human-resources-view"),
      "HumanResourcesView"
    ),
    culture: load(() => import("./bizops/views/human-resources-view"), "HumanResourcesView"),
    innovation: load(() => import("./personal/founder-projects-view"), "FounderProjectsView"),
    partnerships: load(() => import("./bizops/views/partnerships-view"), "PartnershipsView"),
    analytics: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },

  product: {
    dashboard: load(() => import("./product-engineering/dashboard"), "ProductDashboard"),
    roadmap: load(() => import("./product-engineering/product-views"), "ProductRoadmapView"),
    features: load(() => import("./product-engineering/product-views"), "ProductFeaturesView"),
    feedback: load(() => import("./product-engineering/product-views"), "ProductFeedbackView"),
    releases: load(() => import("./product-engineering/product-views"), "ProductReleasesView"),
    analytics: load(() => import("./product-engineering/product-views"), "ProductAnalyticsView"),
    users: load(
      () => import("./product-engineering/views/analytics-view"),
      "ProductEngineeringAnalyticsView"
    ),
  },

  engineering: {
    dashboard: load(() => import("./product-engineering/dashboard"), "ProductDashboard"),
    sprints: load(() => import("./product-engineering/product-views"), "ProductSprintsView"),
    tasks: load(() => import("./product-engineering/product-views"), "ProductTasksView"),
    bugs: load(() => import("./product-engineering/product-views"), "ProductBugsView"),
    "code-reviews": load(
      () => import("./product-engineering/views/code-reviews-view"),
      "ProductEngineeringCodeReviewsView"
    ),
    deployments: load(
      () => import("./product-engineering/views/deployments-view"),
      "ProductEngineeringDeploymentsView"
    ),
    architecture: load(
      () => import("./product-engineering/views/architecture-view"),
      "ArchitectureView"
    ),
    incidents: load(() => import("./product-engineering/incident-queue-view"), "IncidentQueueView"),
    performance: load(
      () => import("./product-engineering/views/analytics-view"),
      "ProductEngineeringAnalyticsView"
    ),
    testing: load(() => import("./product-engineering/views/bugs-view"), "ProductBugsView"),
    documentation: load(() => import("./product-engineering/views/projects-view"), "ProjectsView"),
    "technical-debt": load(
      () => import("./product-engineering/views/bugs-view"),
      "ProductBugsView"
    ),
    security: load(() => import("./it-admin/views/security-view"), "ItAdminSecurityView"),
    "data-flow": load(() => import("./product-engineering/views/data-flow-view"), "DataFlowView"),
    analytics: load(() => import("./product-engineering/product-views"), "ProductAnalyticsView"),
  },

  support: {
    dashboard: load(() => import("./service/dashboard"), "ServiceDashboard"),
    tickets: load(() => import("./service/tickets-view"), "TicketsView"),
    customers: load(() => import("./service/customers-view"), "CustomersView"),
    knowledge: load(() => import("./service/knowledge-view"), "KnowledgeView"),
    sla: load(() => import("./service/sla-dashboard-view"), "ServiceSLADashboardView"),
    escalations: load(() => import("./service/views/tickets-view"), "ServicesView"),
    satisfaction: load(() => import("./service/satisfaction-view"), "SatisfactionView"),
    analytics: load(() => import("./service/analytics-view"), "ServiceAnalyticsView"),
  },

  "technical-account-success": {
    dashboard: load(() => import("./account-success/dashboard"), "AccountSuccessDashboard"),
    "technical-health": load(
      () => import("./account-success/views/platform-health-view"),
      "PlatformHealthView"
    ),
    implementation: load(
      () => import("./account-success/views/strategic-account-success"),
      "StrategicAccountSuccess"
    ),
    integrations: load(() => import("./bizops/views/integrations-view"), "IntegrationsView"),
    "architecture-reviews": load(
      () => import("./product-engineering/views/architecture-view"),
      "ArchitectureView"
    ),
    "platform-usage": load(
      () => import("./account-success/views/platform-health-view"),
      "PlatformHealthView"
    ),
    "api-portfolio": load(
      () => import("./account-success/views/api-portfolio-view"),
      "ApiPortfolioView"
    ),
    "technical-roadmap": load(
      () => import("./product-engineering/product-views"),
      "ProductRoadmapView"
    ),
    escalations: load(() => import("./service/views/tickets-view"), "ServicesView"),
    documentation: load(() => import("./account-success/documents-view"), "DocumentsView"),
    analytics: load(() => import("./account-success/views/insights-view"), "InsightsView"),
  },

  "business-intelligence": {
    dashboard: load(
      () => import("./bizops/views/business-intelligence-view"),
      "BusinessIntelligenceView"
    ),
    reports: load(() => import("./finance/finance-views"), "FinanceReportsView"),
    "data-sources": load(() => import("./bizops/views/data-sources-view"), "DataSourcesView"),
    visualizations: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
    "scheduled-reports": load(() => import("./finance/finance-views"), "FinanceReportsView"),
    "data-quality": load(() => import("../l1/bizops/views/governance-view"), "GovernanceView"),
    analytics: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },

  "knowledge-management": {
    dashboard: load(
      () => import("./bizops/views/knowledge-management-view"),
      "KnowledgeManagementView"
    ),
    "knowledge-base": load(() => import("./personal/knowledge-hub-view"), "KnowledgeHubView"),
    documents: load(() => import("./bizops/documents-view"), "DocumentsView"),
    search: load(() => import("./personal/knowledge-hub-view"), "KnowledgeHubView"),
    taxonomies: load(() => import("../l1/bizops/views/governance-view"), "GovernanceView"),
    governance: load(() => import("../l1/bizops/views/governance-view"), "GovernanceView"),
    analytics: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },

  brandstore: {
    dashboard: load(() => import("./marketing/dashboard"), "MarketingDashboard"),
    assets: load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    guidelines: load(() => import("../l1/bizops/views/governance-view"), "GovernanceView"),
    templates: load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    "content-library": load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    "design-system": load(
      () => import("./product-engineering/views/architecture-view"),
      "ArchitectureView"
    ),
    media: load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    campaigns: load(() => import("./marketing/views/campaigns-view"), "CampaignsView"),
    reviews: load(() => import("./procurement/views/approvals-view"), "ProcurementApprovalsView"),
  },

  "book-of-records": {
    dashboard: load(() => import("./bizops/dashboard"), "BizOpsDashboard"),
    entities: load(() => import("./bizops/accounts-view"), "AccountsView"),
    projects: load(() => import("./personal/founder-projects-view"), "FounderProjectsView"),
    episodes: load(
      () => import("./account-success/views/engagement-log-view"),
      "EngagementLogView"
    ),
    decisions: load(() => import("./personal/founder-decisions-view"), "FounderDecisionsView"),
    learnings: load(() => import("./personal/knowledge-hub-view"), "KnowledgeHubView"),
    "audit-trail": load(
      () => import("./account-success/views/engagement-log-view"),
      "EngagementLogView"
    ),
    lineage: load(() => import("./product-engineering/views/data-flow-view"), "DataFlowView"),
    snapshots: load(() => import("./bizops/views/data-sources-view"), "DataSourcesView"),
    reconciliation: load(() => import("../l1/bizops/views/governance-view"), "GovernanceView"),
    compliance: load(() => import("./finance/views/compliance-view"), "FinanceComplianceView"),
  },

  ops: {
    dashboard: load(() => import("./it-admin/dashboard"), "ITAdminDashboard"),
    systems: load(() => import("./it-admin/it-admin-views"), "SystemsView"),
    incidents: load(() => import("./it-admin/views/incidents-view"), "ItAdminIncidentsView"),
    security: load(() => import("./it-admin/views/security-view"), "ItAdminSecurityView"),
    devices: load(() => import("./it-admin/views/devices-view"), "ItAdminDevicesView"),
    network: load(() => import("./it-admin/views/network-view"), "ItAdminNetworkView"),
    certificates: load(() => import("./it-admin/views/licensing-view"), "ItAdminLicensingView"),
    licenses: load(() => import("./it-admin/views/licensing-view"), "ItAdminLicensingView"),
    software: load(() => import("./it-admin/views/software-view"), "ItAdminSoftwareView"),
    access: load(() => import("./it-admin/views/access-view"), "ItAdminAccessView"),
    vendors: load(() => import("./it-admin/views/vendors-view"), "ItAdminVendorsView"),
    requests: load(() => import("./it-admin/views/requests-view"), "ItAdminRequestsView"),
    runbooks: load(() => import("./bizops/workflows-view"), "WorkflowsView"),
    "on-call": load(() => import("../l1/it-admin/views/admin-view"), "AdminView"),
    audits: load(() => import("./it-admin/views/audits-view"), "ItAdminAuditsView"),
    "data-flow": load(() => import("./it-admin/views/data-flow-view"), "DataFlowView"),
    analytics: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },
};

export function resolveViewComponent(projectionId: string, viewId: string): ComponentType | null {
  return VIEW_COMPONENTS[projectionId]?.[viewId] ?? null;
}
