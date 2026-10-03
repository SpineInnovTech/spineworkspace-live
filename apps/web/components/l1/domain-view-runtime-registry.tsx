"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";

const load = (loader: () => Promise<{ [key: string]: any }>, name: string) =>
  dynamic(() => loader().then((m) => ({ default: m[name] })), { ssr: false });

const runtimeDomainViewMap: Record<string, Record<string, ComponentType>> = {
  "account-success": {
    dashboard: load(() => import("./account-success/dashboard"), "AccountSuccessDashboard"),
    contacts: load(() => import("./account-success/contacts-view"), "ContactsView"),
    meetings: load(() => import("./account-success/meetings-view"), "MeetingsView"),
    projects: load(() => import("./account-success/projects-view"), "ProjectsView"),
    tasks: load(() => import("./account-success/tasks-view"), "TasksView"),
    documents: load(() => import("./account-success/documents-view"), "DocumentsView"),
    calendar: load(() => import("./account-success/csm-calendar"), "CSMCalendarView"),
    "account-master": load(
      () => import("./account-success/views/account-master-view"),
      "AccountMasterView"
    ),
    "account-health": load(
      () => import("./account-success/views/account-health-view"),
      "AccountHealthView"
    ),
    "account-team": load(() => import("./account-success/views/account-team-view"), "AccountTeamView"),
    "people-team": load(() => import("./account-success/views/people-team-view"), "PeopleTeamView"),
    "business-context": load(
      () => import("./account-success/views/business-context-view"),
      "BusinessContextView"
    ),
    "strategic-objectives": load(
      () => import("./account-success/views/strategic-objectives-view"),
      "StrategicObjectivesView"
    ),
    "stakeholder-outcomes": load(
      () => import("./account-success/views/stakeholder-outcomes-view"),
      "StakeholderOutcomesView"
    ),
    initiatives: load(() => import("./account-success/views/initiatives-view"), "InitiativesView"),
    "success-plans": load(() => import("./account-success/views/success-plans-view"), "SuccessPlansView"),
    "risk-register": load(() => import("./account-success/views/risk-register-view"), "RiskRegisterView"),
    "engagement-log": load(
      () => import("./account-success/views/engagement-log-view"),
      "EngagementLogView"
    ),
    "task-manager": load(() => import("./account-success/views/task-manager-view"), "TaskManagerView"),
    capabilities: load(() => import("./account-success/views/capabilities-view"), "CapabilitiesView"),
    "platform-health": load(
      () => import("./account-success/views/platform-health-view"),
      "PlatformHealthView"
    ),
    "value-streams": load(() => import("./account-success/views/value-streams-view"), "ValueStreamsView"),
    insights: load(() => import("./account-success/views/insights-view"), "InsightsView"),
    "company-growth": load(
      () => import("./account-success/views/company-growth-view"),
      "CompanyGrowthView"
    ),
    "cs-accounts-hub": load(() => import("./account-success/views/cs-accounts-view"), "CSAccountsView"),
    "cs-account-detail": load(() => import("./account-success/views/cs-account-detail-view"), "CSAccountDetailView"),
    "cs-contacts": load(() => import("./account-success/views/cs-contacts-view"), "CSContactsView"),
    "cs-meetings": load(() => import("./account-success/views/cs-meetings-view"), "CSMeetingsView"),
    "intelligence-center": load(
      () => import("./account-success/views/intelligence-center"),
      "IntelligenceCenter"
    ),
    "strategic-account-success": load(
      () => import("./account-success/views/strategic-account-success"),
      "StrategicAccountSuccess"
    ),
    "account-360": load(
      () => import("./account-success/views/account-360-view"),
      "Account360DomainView"
    ),
  },
  bizops: {
    "strategic-hub": load(() => import("./bizops/views/strategic-hub-view"), "StrategicHubView"),
    "sales-hub": load(() => import("./bizops/sales-hub-view"), "SalesHubView"),
    crm: load(() => import("./bizops/crm-view"), "CRMView"),
    clients: load(() => import("./bizops/clients-view"), "ClientsView"),
    calendar: load(() => import("./bizops/calendar-view"), "CalendarView"),
    documents: load(() => import("./bizops/documents-view"), "DocumentsView"),
    metrics: load(() => import("./bizops/views/metrics-view"), "MetricsView"),
    analytics: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
    "operations-center": load(
      () => import("./bizops/views/operations-center-view"),
      "OperationsCenterView"
    ),
    "strategy-leadership": load(
      () => import("./bizops/views/strategy-leadership-view"),
      "StrategyLeadershipView"
    ),
    ceo: load(() => import("./bizops/views/ceo-view"), "CEOView"),
    coo: load(() => import("./bizops/views/coo-view"), "COOView"),
    "cio-cto": load(() => import("./bizops/views/cio-cto-view"), "CIOCTOView"),
    "knowledge-management": load(
      () => import("./bizops/views/knowledge-management-view"),
      "KnowledgeManagementView"
    ),
    governance: load(() => import("./bizops/views/governance-view"), "GovernanceView"),
    cockpit: load(() => import("./bizops/views/cockpit-view"), "CockpitView"),
    "data-sources": load(() => import("./bizops/views/data-sources-view"), "DataSourcesView"),
    integrations: load(() => import("./bizops/views/integrations-view"), "IntegrationsView"),
    "iq-hub": load(() => import("./bizops/views/iq-hub-view"), "IQHubView"),
  },
  finance: {
    dashboard: load(() => import("./finance/dashboard"), "FinanceDashboard"),
    revenue: load(() => import("./finance/finance-views"), "FinanceRevenueView"),
    expenses: load(() => import("./finance/finance-views"), "FinanceExpensesView"),
    invoices: load(() => import("./finance/finance-views"), "FinanceInvoicesView"),
    reports: load(() => import("./finance/finance-views"), "FinanceReportsView"),
    forecasting: load(() => import("./finance/finance-views"), "FinanceForecastingView"),
    budget: load(() => import("./finance/finance-views"), "FinanceBudgetView"),
  },
  "it-admin": {
    dashboard: load(() => import("./it-admin/dashboard"), "ITAdminDashboard"),
    systems: load(() => import("./it-admin/it-admin-views"), "SystemsView"),
    incidents: load(() => import("./it-admin/it-admin-views"), "IncidentsView"),
    vulnerabilities: load(() => import("./it-admin/it-admin-views"), "VulnerabilitiesView"),
    certificates: load(() => import("./it-admin/it-admin-views"), "CertificatesView"),
    licenses: load(() => import("./it-admin/it-admin-views"), "LicensesView"),
    admin: load(() => import("./it-admin/views/admin-view"), "AdminView"),
    settings: load(() => import("./it-admin/views/settings-view"), "SettingsView"),
    "data-flow": load(() => import("./it-admin/views/data-flow-view"), "DataFlowView"),
  },
  marketing: {
    dashboard: load(() => import("./marketing/dashboard"), "MarketingDashboard"),
    campaigns: load(() => import("./marketing/views/campaigns-view"), "CampaignsView"),
    leads: load(() => import("./marketing/views/leads-view"), "LeadsView"),
    email: load(() => import("./marketing/views/email-view"), "MarketingEmailView"),
    social: load(() => import("./marketing/views/social-view"), "MarketingSocialView"),
    blog: load(() => import("./marketing/views/blog-view"), "MarketingBlogView"),
    website: load(() => import("./marketing/views/website-view"), "WebsiteManagerView"),
    content: load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
    forms: load(() => import("./marketing/views/forms-view"), "MarketingFormsView"),
    attribution: load(() => import("./marketing/views/attribution-view"), "MarketingAttributionView"),
    analytics: load(() => import("./marketing/views/analytics-view"), "MarketingAnalyticsView"),
  },
  personal: {
    focus: load(() => import("./personal/personal-views"), "FocusView"),
    knowledge: load(() => import("./personal/personal-views"), "KnowledgeView"),
    bookmarks: load(() => import("./personal/bookmarks-view"), "BookmarksView"),
    home: load(() => import("./personal/views/home-view"), "HomeView"),
    today: load(() => import("./personal/views/today-view"), "TodayView"),
    brainstorming: load(() => import("./personal/views/brainstorming-view"), "BrainstormingView"),
    profile: load(() => import("./personal/views/profile-view"), "ProfileView"),
    insights: load(() => import("./personal/views/insights-view"), "InsightsView"),
  },
  procurement: {
    dashboard: load(() => import("./procurement/dashboard"), "ProcurementDashboard"),
    vendors: load(() => import("./procurement/procurement-views"), "VendorsView"),
    orders: load(() => import("./procurement/procurement-views"), "OrdersView"),
    contracts: load(() => import("./procurement/procurement-views"), "ContractsView"),
    spend: load(() => import("./procurement/procurement-views"), "SpendView"),
    savings: load(() => import("./procurement/procurement-views"), "SavingsView"),
    "spend-insights": load(() => import("./procurement/views/spend-insights-view"), "SpendInsightsView"),
  },
  "product-engineering": {
    dashboard: load(() => import("./product-engineering/dashboard"), "ProductDashboard"),
    roadmap: load(() => import("./product-engineering/product-views"), "ProductRoadmapView"),
    features: load(() => import("./product-engineering/views/features-view"), "ProductsView"),
    bugs: load(() => import("./product-engineering/product-views"), "ProductBugsView"),
    sprints: load(() => import("./product-engineering/product-views"), "ProductSprintsView"),
    tasks: load(() => import("./product-engineering/views/tasks-view"), "TasksView"),
    releases: load(() => import("./product-engineering/views/releases-view"), "ReleaseControlView"),
    feedback: load(() => import("./product-engineering/product-views"), "ProductFeedbackView"),
    analytics: load(() => import("./product-engineering/product-views"), "ProductAnalyticsView"),
    architecture: load(() => import("./product-engineering/views/architecture-view"), "ArchitectureView"),
    "data-flow": load(() => import("./product-engineering/views/data-flow-view"), "DataFlowView"),
    projects: load(() => import("./product-engineering/views/projects-view"), "ProjectsView"),
  },
  revops: {
    dashboard: load(() => import("./revops/dashboard"), "RevOpsDashboard"),
    pipeline: load(() => import("./revops/revops-views"), "PipelineView"),
    forecast: load(() => import("./revops/revops-views"), "ForecastView"),
    quota: load(() => import("./revops/revops-views"), "QuotaView"),
    cohorts: load(() => import("./revops/revops-views"), "CohortView"),
    team: load(() => import("./revops/revops-views"), "TeamView"),
    metrics: load(() => import("./revops/revops-views"), "MetricsView"),
    analytics: load(() => import("./revops/revops-views"), "AnalyticsView"),
  },
  salesops: {
    dashboard: load(() => import("./salesops/dashboard"), "SalesOpsDashboard"),
    pipeline: load(() => import("./salesops/views/pipeline-view"), "PipelineView"),
    deals: load(() => import("./salesops/views/deals-view"), "DealsView"),
    contacts: load(() => import("./salesops/salesops-views"), "ContactsView"),
    activities: load(() => import("./salesops/salesops-views"), "ActivitiesView"),
    sequences: load(() => import("./salesops/salesops-views"), "SequencesView"),
    analytics: load(() => import("./salesops/salesops-views"), "SalesAnalyticsView"),
    "sales-hub": load(() => import("./salesops/views/sales-hub-view"), "SalesHubView"),
    clients: load(() => import("./salesops/views/clients-view"), "ClientsView"),
    "client-detail": load(() => import("./salesops/views/client-detail-view"), "ClientDetailView"),
  },
  service: {
    dashboard: load(() => import("./service/dashboard"), "ServiceDashboard"),
    csat: load(() => import("./service/satisfaction-view"), "SatisfactionView"),
    analytics: load(() => import("./service/analytics-view"), "ServiceAnalyticsView"),
    knowledge: load(() => import("./service/views/knowledge-view"), "KnowledgeView"),
    tickets: load(() => import("./service/views/tickets-view"), "ServicesView"),
    sessions: load(() => import("./service/views/sessions-view"), "SessionsView"),
  },
  "student-teacher": {
    dashboard: load(() => import("./student-teacher/dashboard"), "StudentTeacherDashboard"),
    students: load(() => import("./student-teacher/student-teacher-views"), "StudentsView"),
    courses: load(() => import("./student-teacher/student-teacher-views"), "CoursesView"),
    assignments: load(() => import("./student-teacher/student-teacher-views"), "AssignmentsView"),
    gradebook: load(() => import("./student-teacher/student-teacher-views"), "GradebookView"),
  },
  leads: {
    dashboard: load(() => import("./leads/leads-workbench"), "LeadsWorkbench"),
  },
  support: {
    dashboard: load(() => import("./support/support-workbench"), "SupportWorkbench"),
  },
  content: {
    dashboard: load(() => import("./content/content-workbench"), "ContentWorkbench"),
    articles: load(() => import("./content/content-views"), "ContentArticlesView"),
    calendar: load(() => import("./content/content-views"), "ContentCalendarView"),
  },
  humanresources: {
    dashboard: load(() => import("./humanresources/hr-workbench"), "HRWorkbench"),
    "human-resources": load(
      () => import("./bizops/views/human-resources-view"),
      "HumanResourcesView"
    ),
    people: load(() => import("./bizops/views/human-resources-view"), "HumanResourcesView"),
  },
  legal: {
    dashboard: load(() => import("./legal/legal-workbench"), "LegalWorkbench"),
    "legal-compliance": load(
      () => import("./bizops/views/legal-compliance-view"),
      "LegalComplianceView"
    ),
    contracts: load(() => import("./legal/legal-workbench"), "LegalWorkbench"),
  },
  ops: {
    dashboard: load(() => import("./ops/ops-workbench"), "OpsWorkbench"),
    systems: load(() => import("./it-admin/it-admin-views"), "SystemsView"),
    incidents: load(() => import("./it-admin/it-admin-views"), "IncidentsView"),
    vulnerabilities: load(() => import("./it-admin/it-admin-views"), "VulnerabilitiesView"),
    certificates: load(() => import("./it-admin/it-admin-views"), "CertificatesView"),
    licenses: load(() => import("./it-admin/it-admin-views"), "LicensesView"),
    admin: load(() => import("./it-admin/views/admin-view"), "AdminView"),
    settings: load(() => import("./it-admin/views/settings-view"), "SettingsView"),
    "data-flow": load(() => import("./it-admin/views/data-flow-view"), "DataFlowView"),
  },
  founderops: {
    dashboard: load(() => import("./founderops/founderops-workbench"), "FounderOpsWorkbench"),
    "founder-ops": load(() => import("./bizops/views/founder-ops-view"), "FounderOpsView"),
    ceo: load(() => import("./bizops/views/ceo-view"), "CEOView"),
    coo: load(() => import("./bizops/views/coo-view"), "COOView"),
    "strategy-leadership": load(
      () => import("./bizops/views/strategy-leadership-view"),
      "StrategyLeadershipView"
    ),
  },
  "business-intelligence": {
    dashboard: load(
      () => import("./bizops/views/business-intelligence-view"),
      "BusinessIntelligenceView"
    ),
    "business-intelligence": load(
      () => import("./bizops/views/business-intelligence-view"),
      "BusinessIntelligenceView"
    ),
    metrics: load(() => import("./bizops/views/metrics-view"), "MetricsView"),
    "data-sources": load(() => import("./bizops/views/data-sources-view"), "DataSourcesView"),
    analytics: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },
  campaigns: {
    dashboard: load(() => import("./marketing/dashboard"), "MarketingDashboard"),
    campaigns: load(() => import("./marketing/views/campaigns-view"), "CampaignsView"),
    email: load(() => import("./marketing/views/email-view"), "MarketingEmailView"),
    social: load(() => import("./marketing/views/social-view"), "MarketingSocialView"),
    forms: load(() => import("./marketing/views/forms-view"), "MarketingFormsView"),
    attribution: load(
      () => import("./marketing/views/attribution-view"),
      "MarketingAttributionView"
    ),
    content: load(() => import("./marketing/views/content-view"), "ContentLibraryView"),
  },
  "knowledge-management": {
    dashboard: load(
      () => import("./bizops/views/knowledge-management-view"),
      "KnowledgeManagementView"
    ),
    "knowledge-management": load(
      () => import("./bizops/views/knowledge-management-view"),
      "KnowledgeManagementView"
    ),
    knowledge: load(() => import("./service/views/knowledge-view"), "KnowledgeView"),
  },
  "technical-account-success": {
    dashboard: load(() => import("./technical-account-success/tac-workbench"), "TechnicalAccountWorkbench"),
    accounts: load(() => import("./technical-account-success/tac-views"), "TacAccountsView"),
    "integration-health": load(
      () => import("./technical-account-success/tac-views"),
      "TacIntegrationHealthView"
    ),
    escalations: load(
      () => import("./technical-account-success/tac-views"),
      "TacEscalationsView"
    ),
  },
  "book-of-records": {
    dashboard: load(
      () => import("./book-of-records/book-of-records-workbench"),
      "BookOfRecordsWorkbench"
    ),
    projects: load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsProjectsView"
    ),
    entities: load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsEntitiesView"
    ),
    decisions: load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsDecisionsView"
    ),
    "audit-trail": load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsAuditTrailView"
    ),
    episodes: load(
      () => import("./book-of-records/episodes-view"),
      "BookOfRecordsEpisodesView"
    ),
    learnings: load(
      () => import("./book-of-records/learnings-view"),
      "BookOfRecordsLearningsView"
    ),
    reconciliation: load(
      () => import("./book-of-records/reconciliation-view"),
      "BookOfRecordsReconciliationView"
    ),
    lineage: load(() => import("./book-of-records/lineage-view"), "BookOfRecordsLineageView"),
    snapshots: load(
      () => import("./book-of-records/snapshots-view"),
      "BookOfRecordsSnapshotsView"
    ),
    compliance: load(
      () => import("./book-of-records/compliance-view"),
      "BookOfRecordsComplianceView"
    ),
  },
};

/**
 * Projection ID → internal domain ID aliases.
 * Maps projection IDs (used in /workspace/work/{projectionId}/{view})
 * to internal domain IDs (used in runtimeDomainViewMap).
 * Thin/missing Work hosts nest onto parent L1 surfaces (nest-under-parent).
 */
const PROJECTION_TO_DOMAIN: Record<string, string> = {
  sales: "salesops",
  cs: "account-success",
  "account-success": "account-success",
  operations: "bizops",
  businessops: "bizops",
  productengineering: "product-engineering",
  product: "product-engineering",
  engineering: "product-engineering",
  support: "service",
  service: "service",
  founder: "founderops",
  founderops: "founderops",
  "business-intelligence": "business-intelligence",
  campaigns: "campaigns",
  "knowledge-management": "knowledge-management",
  humanresources: "humanresources",
  legal: "legal",
  ops: "ops",
  content: "content",
  marketing: "marketing",
};

function viewKeyCandidates(viewId: string): string[] {
  const trimmed = viewId.trim().replace(/^\/+|\/+$/g, "");
  if (!trimmed) return [];
  const base = trimmed.includes("/") ? trimmed.split("/").pop()! : trimmed;
  return base === trimmed ? [trimmed] : [trimmed, base];
}

export function getRuntimeDomainView(domainId: string, viewId: string): ComponentType | undefined {
  const domains = [domainId, PROJECTION_TO_DOMAIN[domainId]].filter(
    (value, index, all): value is string => Boolean(value) && all.indexOf(value) === index
  );
  const views = viewKeyCandidates(viewId);

  for (const domain of domains) {
    for (const view of views) {
      const hit = runtimeDomainViewMap[domain]?.[view];
      if (hit) return hit;
    }
  }

  return undefined;
}
