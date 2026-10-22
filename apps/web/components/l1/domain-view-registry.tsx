"use client";

/**
 * Domain View Registry — labels, sections, and dynamic imports for L1 domains.
 *
 * **Filesystem SSOT for view inventory:** `apps/web/components/l1/<domain>/views/*.tsx`
 * (see `domain-views/domain-views-ssot.ts`, sync via `scripts/sync-domain-views-ssot.mjs`).
 * **Route ids:** `domain-route-manifest.ts` (merges views/ SSOT + legacy supplements).
 * **Runtime resolution:** `domain-view-runtime-registry.tsx` for Workbench projections.
 *
 * All views remain projections of Spine truth via useHydrateProjection — not tool dumps.
 */

import type { ComponentType } from "react";
import dynamic from "next/dynamic";

export interface DomainViewEntry {
  id: string;
  label: string;
  section?: string;
  component: ComponentType;
}

export interface DomainRegistryEntry {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  accentColor: string;
  gradient: string;
  spineProjection: string;
  views: DomainViewEntry[];
}

const load = (loader: () => Promise<{ [key: string]: any }>, name: string) =>
  dynamic(() => loader().then((m) => ({ default: m[name] })), { ssr: false });

/* ── account-success ─────────────────────────────────────────── */
const accountSuccessViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./account-success/dashboard"), "AccountSuccessDashboard"),
  },
  {
    id: "cs-today",
    label: "CS Today",
    component: load(() => import("@/components/domain-views/account-success/views/cs-today-view"), "CSTodayView"),
  },
  {
    id: "csm-accounts-hub",
    label: "CSM Accounts Hub",
    component: load(() => import("@/components/domain-views/account-success/views/csm-accounts-hub"), "CSMAccountsHub"),
  },
  {
    id: "intelligence-center",
    label: "Intelligence Center",
    component: load(() => import("@/components/domain-views/account-success/views/intelligence-center"), "IntelligenceCenter"),
  },
  {
    id: "accounts",
    label: "Accounts",
    component: load(() => import("./account-success/accounts-view"), "AccountsView"),
  },
  {
    id: "account-master",
    label: "Account Master",
    component: load(() => import("@/components/domain-views/account-success/views/account-master-view"), "AccountMasterView"),
  },
  {
    id: "account-health",
    label: "Account Health",
    component: load(() => import("@/components/domain-views/account-success/views/account-health-view"), "AccountHealthView"),
  },
  {
    id: "at-risk",
    label: "At Risk",
    component: load(() => import("@/components/domain-views/account-success/views/at-risk-view"), "CSAtRiskView"),
  },
  {
    id: "contacts",
    label: "Contacts",
    component: load(() => import("./account-success/contacts-view"), "ContactsView"),
  },
  {
    id: "account-team",
    label: "Account Team",
    component: load(() => import("@/components/domain-views/account-success/views/account-team-view"), "AccountTeamView"),
  },
  {
    id: "people-team",
    label: "People Team",
    component: load(() => import("@/components/domain-views/account-success/views/people-team-view"), "PeopleTeamView"),
  },
  {
    id: "renewals",
    label: "Renewals",
    component: load(() => import("./account-success/renewals-view"), "RenewalsView"),
  },
  {
    id: "success-plans",
    label: "Success Plans",
    component: load(() => import("@/components/domain-views/account-success/views/success-plans-view"), "SuccessPlansView"),
  },
  {
    id: "risk-matrix",
    label: "Risk Matrix",
    component: load(() => import("./account-success/risk-matrix-view"), "RiskMatrixView"),
  },
  {
    id: "risk-register",
    label: "Risk Register",
    component: load(() => import("@/components/domain-views/account-success/views/risk-register-view"), "RiskRegisterView"),
  },
  {
    id: "engagement-log",
    label: "Engagement Log",
    component: load(() => import("@/components/domain-views/account-success/views/engagement-log-view"), "EngagementLogView"),
  },
  {
    id: "meetings",
    label: "Meetings",
    component: load(() => import("./account-success/meetings-view"), "MeetingsView"),
  },
  {
    id: "initiatives",
    label: "Initiatives",
    component: load(() => import("@/components/domain-views/account-success/views/initiatives-view"), "InitiativesView"),
  },
  {
    id: "strategic-objectives",
    label: "Strategic Objectives",
    component: load(
      () => import("@/components/domain-views/account-success/views/strategic-objectives-view"),
      "StrategicObjectivesView"
    ),
  },
  {
    id: "stakeholder-outcomes",
    label: "Stakeholder Outcomes",
    component: load(
      () => import("@/components/domain-views/account-success/views/stakeholder-outcomes-view"),
      "StakeholderOutcomesView"
    ),
  },
  {
    id: "business-context",
    label: "Business Context",
    component: load(() => import("@/components/domain-views/account-success/views/business-context-view"), "BusinessContextView"),
  },
  {
    id: "projects",
    label: "Projects",
    component: load(() => import("./account-success/projects-view"), "ProjectsView"),
  },
  {
    id: "tasks",
    label: "Tasks",
    component: load(() => import("./account-success/tasks-view"), "TasksView"),
  },
  {
    id: "task-manager",
    label: "Task Manager",
    component: load(() => import("@/components/domain-views/account-success/views/task-manager-view"), "TaskManagerView"),
  },
  {
    id: "documents",
    label: "Documents",
    component: load(() => import("./account-success/documents-view"), "DocumentsView"),
  },
  {
    id: "capabilities",
    label: "Capabilities",
    component: load(() => import("@/components/domain-views/account-success/views/capabilities-view"), "CapabilitiesView"),
  },
  {
    id: "platform-health",
    label: "Platform Health",
    component: load(() => import("@/components/domain-views/account-success/views/platform-health-view"), "PlatformHealthView"),
  },
  {
    id: "value-streams",
    label: "Value Streams",
    component: load(() => import("@/components/domain-views/account-success/views/value-streams-view"), "ValueStreamsView"),
  },
  {
    id: "insights",
    label: "Insights",
    component: load(() => import("@/components/domain-views/account-success/views/insights-view"), "InsightsView"),
  },
  {
    id: "company-growth",
    label: "Company Growth",
    component: load(() => import("@/components/domain-views/account-success/views/company-growth-view"), "CompanyGrowthView"),
  },
  {
    id: "strategic-account-success",
    label: "Strategic Account Success",
    component: load(
      () => import("@/components/domain-views/account-success/views/strategic-account-success"),
      "StrategicAccountSuccess"
    ),
  },
  {
    id: "calendar",
    label: "CSM Calendar",
    component: load(() => import("./account-success/csm-calendar"), "CSMCalendarView"),
  },
];

/* ── bizops ──────────────────────────────────────────────────── */
const bizopsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./bizops/dashboard"), "BizOpsDashboard"),
  },
  {
    id: "bizops-today",
    label: "BizOps Today",
    component: load(() => import("@/components/domain-views/bizops/views/bizops-today-view"), "BizOpsTodayView"),
  },
  {
    id: "command-center",
    label: "Command Center",
    component: load(() => import("./bizops/ops-command-center-view"), "OpsCommandCenterView"),
  },
  {
    id: "operations-center",
    label: "Operations Center",
    component: load(() => import("@/components/domain-views/bizops/views/operations-center-view"), "OperationsCenterView"),
  },
  {
    id: "strategic-hub",
    label: "Strategic Hub",
    component: load(() => import("./bizops/strategic-hub-view"), "StrategicHubView"),
  },
  {
    id: "strategy-leadership",
    label: "Strategy & Leadership",
    component: load(
      () => import("@/components/domain-views/bizops/views/strategy-leadership-view"),
      "StrategyLeadershipView"
    ),
  },
  {
    id: "sales-hub",
    label: "Sales Hub",
    component: load(() => import("./bizops/sales-hub-view"), "SalesHubView"),
  },
  {
    id: "founder-ops",
    label: "Founder Ops",
    component: load(() => import("@/components/domain-views/bizops/views/founder-ops-view"), "FounderOpsView"),
  },
  {
    id: "ceo",
    label: "CEO",
    component: load(() => import("@/components/domain-views/bizops/views/ceo-view"), "CEOView"),
  },
  {
    id: "coo",
    label: "COO",
    component: load(() => import("@/components/domain-views/bizops/views/coo-view"), "COOView"),
  },
  {
    id: "cio-cto",
    label: "CIO / CTO",
    component: load(() => import("@/components/domain-views/bizops/views/cio-cto-view"), "CIOCTOView"),
  },
  {
    id: "business-intelligence",
    label: "Business Intelligence",
    component: load(
      () => import("@/components/domain-views/bizops/views/business-intelligence-view"),
      "BusinessIntelligenceView"
    ),
  },
  {
    id: "human-resources",
    label: "Human Resources",
    component: load(() => import("@/components/domain-views/bizops/views/human-resources-view"), "HumanResourcesView"),
  },
  {
    id: "legal-compliance",
    label: "Legal Compliance",
    component: load(() => import("@/components/domain-views/bizops/views/legal-compliance-view"), "LegalComplianceView"),
  },
  {
    id: "knowledge-management",
    label: "Knowledge Management",
    component: load(
      () => import("@/components/domain-views/bizops/views/knowledge-management-view"),
      "KnowledgeManagementView"
    ),
  },
  {
    id: "partnerships",
    label: "Partnerships",
    component: load(() => import("@/components/domain-views/bizops/views/partnerships-view"), "PartnershipsView"),
  },
  { id: "crm", label: "CRM", component: load(() => import("./bizops/crm-view"), "CRMView") },
  {
    id: "accounts",
    label: "Accounts",
    component: load(() => import("./bizops/accounts-view"), "AccountsView"),
  },
  {
    id: "clients",
    label: "Clients",
    component: load(() => import("./bizops/clients-view"), "ClientsView"),
  },
  {
    id: "tasks",
    label: "Tasks",
    component: load(() => import("./bizops/tasks-view"), "TasksView"),
  },
  {
    id: "calendar",
    label: "Calendar",
    component: load(() => import("./bizops/calendar-view"), "CalendarView"),
  },
  {
    id: "documents",
    label: "Documents",
    component: load(() => import("./bizops/documents-view"), "DocumentsView"),
  },
  {
    id: "workflows",
    label: "Workflows",
    component: load(() => import("./bizops/workflows-view"), "WorkflowsView"),
  },
  {
    id: "integrations",
    label: "Integrations",
    component: load(() => import("./bizops/integrations-view"), "IntegrationHub"),
  },
  {
    id: "metrics",
    label: "Metrics",
    component: load(() => import("./bizops/metrics-view"), "MetricsView"),
  },
  {
    id: "analytics",
    label: "Analytics",
    component: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },
];

/* ── finance ─────────────────────────────────────────────────── */
const financeViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./finance/dashboard"), "FinanceDashboard"),
  },
  {
    id: "revenue",
    label: "Revenue",
    component: load(() => import("./finance/finance-views"), "FinanceRevenueView"),
  },
  {
    id: "expenses",
    label: "Expenses",
    component: load(() => import("./finance/finance-views"), "FinanceExpensesView"),
  },
  {
    id: "invoices",
    label: "Invoices",
    component: load(() => import("./finance/finance-views"), "FinanceInvoicesView"),
  },
  {
    id: "invoice-approvals",
    label: "Invoice Approvals",
    component: load(() => import("./finance/invoice-approvals-view"), "InvoiceApprovalsView"),
  },
  {
    id: "reports",
    label: "Reports",
    component: load(() => import("./finance/finance-views"), "FinanceReportsView"),
  },
  {
    id: "forecasting",
    label: "Forecasting",
    component: load(() => import("./finance/finance-views"), "FinanceForecastingView"),
  },
  {
    id: "budget",
    label: "Budget",
    component: load(() => import("./finance/finance-views"), "FinanceBudgetView"),
  },
];

/* ── it-admin ────────────────────────────────────────────────── */
const itAdminViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./it-admin/dashboard"), "ITAdminDashboard"),
  },
  {
    id: "systems",
    label: "Systems",
    component: load(() => import("./it-admin/it-admin-views"), "SystemsView"),
  },
  {
    id: "incidents",
    label: "Incidents",
    component: load(() => import("./it-admin/it-admin-views"), "IncidentsView"),
  },
  {
    id: "vulnerabilities",
    label: "Vulnerabilities",
    component: load(() => import("./it-admin/it-admin-views"), "VulnerabilitiesView"),
  },
  {
    id: "certificates",
    label: "Certificates",
    component: load(() => import("./it-admin/it-admin-views"), "CertificatesView"),
  },
  {
    id: "licenses",
    label: "Licenses",
    component: load(() => import("./it-admin/it-admin-views"), "LicensesView"),
  },
];

/* ── leads ───────────────────────────────────────────────────── */
const leadsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Leads Workbench",
    component: load(() => import("./leads/leads-workbench"), "LeadsWorkbench"),
  },
];

/* ── support ───────────────────────────────────────────────────── */
const supportViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Support Workbench",
    component: load(() => import("./support/support-workbench"), "SupportWorkbench"),
  },
];

/* ── content ───────────────────────────────────────────────────── */
const contentViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Content Workbench",
    component: load(() => import("./content/content-workbench"), "ContentWorkbench"),
  },
  {
    id: "articles",
    label: "Articles",
    component: load(() => import("./content/content-views"), "ContentArticlesView"),
  },
  {
    id: "calendar",
    label: "Content Calendar",
    component: load(() => import("./content/content-views"), "ContentCalendarView"),
  },
];

/* ── humanresources ────────────────────────────────────────────── */
const humanresourcesViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "People Workbench",
    component: load(() => import("./humanresources/hr-workbench"), "HRWorkbench"),
  },
  {
    id: "human-resources",
    label: "People Ops",
    component: load(() => import("@/components/domain-views/bizops/views/human-resources-view"), "HumanResourcesView"),
  },
  {
    id: "people",
    label: "Directory",
    component: load(() => import("@/components/domain-views/bizops/views/human-resources-view"), "HumanResourcesView"),
  },
];

/* ── legal ─────────────────────────────────────────────────────── */
const legalViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Legal Workbench",
    component: load(() => import("./legal/legal-workbench"), "LegalWorkbench"),
  },
  {
    id: "legal-compliance",
    label: "Compliance",
    component: load(() => import("@/components/domain-views/bizops/views/legal-compliance-view"), "LegalComplianceView"),
  },
  {
    id: "contracts",
    label: "Contracts",
    component: load(() => import("./legal/legal-workbench"), "LegalWorkbench"),
  },
];

/* ── ops ───────────────────────────────────────────────────────── */
const opsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Ops Workbench",
    component: load(() => import("./ops/ops-workbench"), "OpsWorkbench"),
  },
  {
    id: "systems",
    label: "Systems",
    component: load(() => import("./it-admin/it-admin-views"), "SystemsView"),
  },
  {
    id: "incidents",
    label: "Incidents",
    component: load(() => import("./it-admin/it-admin-views"), "IncidentsView"),
  },
  {
    id: "vulnerabilities",
    label: "Vulnerabilities",
    component: load(() => import("./it-admin/it-admin-views"), "VulnerabilitiesView"),
  },
  {
    id: "certificates",
    label: "Certificates",
    component: load(() => import("./it-admin/it-admin-views"), "CertificatesView"),
  },
  {
    id: "licenses",
    label: "Licenses",
    component: load(() => import("./it-admin/it-admin-views"), "LicensesView"),
  },
  {
    id: "admin",
    label: "Admin",
    component: load(() => import("@/components/domain-views/it-admin/views/admin-view"), "AdminView"),
  },
  {
    id: "settings",
    label: "Settings",
    component: load(() => import("@/components/domain-views/it-admin/views/settings-view"), "SettingsView"),
  },
  {
    id: "data-flow",
    label: "Data Flow",
    component: load(() => import("@/components/domain-views/it-admin/views/data-flow-view"), "DataFlowView"),
  },
];

/* ── founderops ────────────────────────────────────────────────── */
const founderopsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Founder Overview",
    component: load(() => import("./founderops/founderops-workbench"), "FounderOpsWorkbench"),
  },
  {
    id: "founder-ops",
    label: "Founder Ops",
    component: load(() => import("@/components/domain-views/bizops/views/founder-ops-view"), "FounderOpsView"),
  },
  {
    id: "ceo",
    label: "CEO",
    component: load(() => import("@/components/domain-views/bizops/views/ceo-view"), "CEOView"),
  },
  {
    id: "coo",
    label: "COO",
    component: load(() => import("@/components/domain-views/bizops/views/coo-view"), "COOView"),
  },
  {
    id: "strategy-leadership",
    label: "Strategy & Leadership",
    component: load(
      () => import("@/components/domain-views/bizops/views/strategy-leadership-view"),
      "StrategyLeadershipView"
    ),
  },
];

/* ── business-intelligence (nest under BI host) ────────────────── */
const businessIntelligenceViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Intelligence Overview",
    component: load(
      () => import("@/components/domain-views/bizops/views/business-intelligence-view"),
      "BusinessIntelligenceView"
    ),
  },
  {
    id: "business-intelligence",
    label: "Business Intelligence",
    component: load(
      () => import("@/components/domain-views/bizops/views/business-intelligence-view"),
      "BusinessIntelligenceView"
    ),
  },
  {
    id: "metrics",
    label: "Metrics",
    component: load(() => import("@/components/domain-views/bizops/views/metrics-view"), "MetricsView"),
  },
  {
    id: "data-sources",
    label: "Data Sources",
    component: load(() => import("@/components/domain-views/bizops/views/data-sources-view"), "DataSourcesView"),
  },
  {
    id: "analytics",
    label: "Analytics",
    component: load(() => import("./bizops/analytics-view"), "OpsAnalyticsView"),
  },
];

/* ── campaigns (nest under marketing L1) ───────────────────────── */
const campaignsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Campaigns Overview",
    component: load(() => import("./marketing/dashboard"), "MarketingDashboard"),
  },
  {
    id: "campaigns",
    label: "Campaigns",
    component: load(() => import("@/components/domain-views/marketing/views/campaigns-view"), "CampaignsView"),
  },
  {
    id: "email",
    label: "Email Studio",
    component: load(() => import("@/components/domain-views/marketing/views/email-view"), "MarketingEmailView"),
  },
  {
    id: "social",
    label: "Social",
    component: load(() => import("@/components/domain-views/marketing/views/social-view"), "MarketingSocialView"),
  },
  {
    id: "forms",
    label: "Forms",
    component: load(() => import("@/components/domain-views/marketing/views/forms-view"), "MarketingFormsView"),
  },
  {
    id: "attribution",
    label: "Attribution",
    component: load(() => import("@/components/domain-views/marketing/views/attribution-view"), "MarketingAttributionView"),
  },
  {
    id: "content",
    label: "Content Library",
    component: load(() => import("@/components/domain-views/marketing/views/content-view"), "ContentLibraryView"),
  },
];

/* ── knowledge-management ──────────────────────────────────────── */
const knowledgeManagementViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Knowledge Overview",
    component: load(
      () => import("@/components/domain-views/bizops/views/knowledge-management-view"),
      "KnowledgeManagementView"
    ),
  },
  {
    id: "knowledge-management",
    label: "Knowledge Management",
    component: load(
      () => import("@/components/domain-views/bizops/views/knowledge-management-view"),
      "KnowledgeManagementView"
    ),
  },
  {
    id: "knowledge",
    label: "Knowledge Base",
    component: load(() => import("@/components/domain-views/service/views/knowledge-view"), "KnowledgeView"),
  },
];

/* ── technical-account-success ─────────────────────────────────── */
const technicalAccountSuccessViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./technical-account-success/tac-workbench"), "TechnicalAccountWorkbench"),
  },
  {
    id: "accounts",
    label: "Accounts",
    component: load(() => import("./technical-account-success/tac-views"), "TacAccountsView"),
  },
  {
    id: "account-master",
    label: "Account Master",
    component: load(
      () => import("@/components/domain-views/account-success/views/account-master-view"),
      "AccountMasterView"
    ),
  },
  {
    id: "account-team",
    label: "Account Team",
    component: load(() => import("@/components/domain-views/account-success/views/account-team-view"), "AccountTeamView"),
  },
  {
    id: "business-context",
    label: "Business Context",
    component: load(
      () => import("@/components/domain-views/account-success/views/business-context-view"),
      "BusinessContextView"
    ),
  },
  {
    id: "strategic-objectives",
    label: "Strategic Objectives",
    component: load(
      () => import("@/components/domain-views/account-success/views/strategic-objectives-view"),
      "StrategicObjectivesView"
    ),
  },
  {
    id: "capability-assessment",
    label: "Capability Assessment",
    component: load(() => import("@/components/domain-views/account-success/views/capabilities-view"), "CapabilitiesView"),
  },
  {
    id: "value-streams",
    label: "Value Streams",
    component: load(() => import("@/components/domain-views/account-success/views/value-streams-view"), "ValueStreamsView"),
  },
  {
    id: "api-portfolio",
    label: "API Portfolio",
    component: load(() => import("@/components/domain-views/account-success/views/api-portfolio-view"), "ApiPortfolioView"),
  },
  {
    id: "platform-health",
    label: "Platform Health",
    component: load(
      () => import("@/components/domain-views/account-success/views/platform-health-view"),
      "PlatformHealthView"
    ),
  },
  {
    id: "initiatives",
    label: "Initiatives",
    component: load(() => import("@/components/domain-views/account-success/views/initiatives-view"), "InitiativesView"),
  },
  {
    id: "risk-register",
    label: "Technical Debt & Risk Register",
    component: load(() => import("@/components/domain-views/account-success/views/risk-register-view"), "RiskRegisterView"),
  },
  {
    id: "escalations",
    label: "Escalations",
    component: load(() => import("./technical-account-success/tac-views"), "TacEscalationsView"),
  },
  {
    id: "stakeholder-outcomes",
    label: "Stakeholder Outcomes",
    component: load(
      () => import("@/components/domain-views/account-success/views/stakeholder-outcomes-view"),
      "StakeholderOutcomesView"
    ),
  },
  {
    id: "engagement-log",
    label: "Engagement Log",
    component: load(
      () => import("@/components/domain-views/account-success/views/engagement-log-view"),
      "EngagementLogView"
    ),
  },
  {
    id: "success-plans",
    label: "Success Plans",
    component: load(() => import("@/components/domain-views/account-success/views/success-plans-view"), "SuccessPlansView"),
  },
  {
    id: "tasks",
    label: "Tasks",
    component: load(() => import("@/components/domain-views/account-success/views/task-manager-view"), "TaskManagerView"),
  },
  {
    id: "insights",
    label: "Insights",
    component: load(() => import("@/components/domain-views/account-success/views/insights-view"), "InsightsView"),
  },
];

/* ── book-of-records ───────────────────────────────────────────── */
const bookOfRecordsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Records overview",
    component: load(
      () => import("./book-of-records/book-of-records-workbench"),
      "BookOfRecordsWorkbench"
    ),
  },
  {
    id: "projects",
    label: "Projects",
    component: load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsProjectsView"
    ),
  },
  {
    id: "entities",
    label: "Entities",
    component: load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsEntitiesView"
    ),
  },
  {
    id: "decisions",
    label: "Decisions",
    component: load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsDecisionsView"
    ),
  },
  {
    id: "audit-trail",
    label: "Audit Trail",
    component: load(
      () => import("./book-of-records/book-of-records-views"),
      "BookOfRecordsAuditTrailView"
    ),
  },
  {
    id: "episodes",
    label: "Episodes",
    component: load(() => import("./book-of-records/episodes-view"), "BookOfRecordsEpisodesView"),
  },
  {
    id: "learnings",
    label: "Learnings",
    component: load(() => import("./book-of-records/learnings-view"), "BookOfRecordsLearningsView"),
  },
  {
    id: "reconciliation",
    label: "Reconciliation",
    component: load(
      () => import("./book-of-records/reconciliation-view"),
      "BookOfRecordsReconciliationView"
    ),
  },
  {
    id: "lineage",
    label: "Data Lineage",
    component: load(() => import("./book-of-records/lineage-view"), "BookOfRecordsLineageView"),
  },
  {
    id: "snapshots",
    label: "Snapshots",
    component: load(
      () => import("./book-of-records/snapshots-view"),
      "BookOfRecordsSnapshotsView"
    ),
  },
  {
    id: "compliance",
    label: "Compliance",
    component: load(
      () => import("./book-of-records/compliance-view"),
      "BookOfRecordsComplianceView"
    ),
  },
];

/* ── marketing ───────────────────────────────────────────────── */
const marketingViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./marketing/dashboard"), "MarketingDashboard"),
  },
  {
    id: "campaigns",
    label: "Campaigns",
    component: load(() => import("./marketing/marketing-views"), "MarketingCampaignsView"),
  },
  {
    id: "leads",
    label: "Leads",
    component: load(() => import("./marketing/marketing-views"), "MarketingLeadsView"),
  },
  {
    id: "email",
    label: "Email Studio",
    component: load(() => import("./marketing/marketing-views"), "MarketingEmailView"),
  },
  {
    id: "social",
    label: "Social",
    component: load(() => import("./marketing/marketing-views"), "MarketingSocialView"),
  },
  {
    id: "blog",
    label: "Blog",
    component: load(() => import("./marketing/marketing-views"), "MarketingBlogView"),
  },
  {
    id: "website",
    label: "Website",
    component: load(() => import("./marketing/marketing-views"), "MarketingWebsiteView"),
  },
  {
    id: "forms",
    label: "Forms",
    component: load(() => import("./marketing/marketing-views"), "MarketingFormsView"),
  },
  {
    id: "attribution",
    label: "Attribution",
    component: load(() => import("./marketing/attribution-view"), "AttributionView"),
  },
  {
    id: "analytics",
    label: "Analytics",
    component: load(() => import("./marketing/marketing-views"), "MarketingAnalyticsView"),
  },
];

/* ── personal ────────────────────────────────────────────────── */
const personalViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./personal/dashboard"), "PersonalDashboard"),
  },
  {
    id: "home",
    label: "Hub Home",
    component: load(() => import("./personal/hub-home-view"), "HubHomeView"),
  },
  {
    id: "today",
    label: "Today",
    component: load(() => import("./personal/hub-today-view"), "HubTodayView"),
  },
  {
    id: "founder-today",
    label: "Founder Today",
    component: load(() => import("./personal/founder-today-view"), "FounderTodayView"),
  },
  {
    id: "founder-projects",
    label: "Founder Projects",
    component: load(() => import("./personal/founder-projects-view"), "FounderProjectsView"),
  },
  {
    id: "founder-decisions",
    label: "Decisions",
    component: load(() => import("./personal/founder-decisions-view"), "FounderDecisionsView"),
  },
  {
    id: "knowledge",
    label: "Knowledge Hub",
    component: load(() => import("./personal/knowledge-hub-view"), "KnowledgeHubView"),
  },
  {
    id: "bookmarks",
    label: "Bookmarks",
    component: load(() => import("./personal/bookmarks-view"), "BookmarksView"),
  },
  {
    id: "focus",
    label: "Focus",
    component: load(() => import("./personal/personal-views"), "FocusView"),
  },
  {
    id: "wealth",
    label: "Wealth Pilot",
    component: load(() => import("./personal/product-views"), "WealthPilotView"),
  },
  {
    id: "wellness",
    label: "Wellness Core",
    component: load(() => import("./personal/product-views"), "WellnessCoreView"),
  },
  {
    id: "learning",
    label: "Learning Desk",
    component: load(() => import("./personal/product-views"), "LearningDeskView"),
  },
  {
    id: "relationships",
    label: "Relationship Map",
    component: load(() => import("./personal/product-views"), "RelationshipMapView"),
  },
  {
    id: "whats-new",
    label: "What's New",
    component: load(() => import("./personal/whats-new-view"), "WhatsNewView"),
  },
];

/* ── procurement ─────────────────────────────────────────────── */
const procurementViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./procurement/dashboard"), "ProcurementDashboard"),
  },
  {
    id: "vendors",
    label: "Vendors",
    component: load(() => import("./procurement/procurement-views"), "VendorsView"),
  },
  {
    id: "orders",
    label: "Orders",
    component: load(() => import("./procurement/procurement-views"), "OrdersView"),
  },
  {
    id: "contracts",
    label: "Contracts",
    component: load(() => import("./procurement/procurement-views"), "ContractsView"),
  },
  {
    id: "renewals",
    label: "Renewals",
    component: load(() => import("./procurement/renewals-view"), "ProcurementRenewalsView"),
  },
  {
    id: "spend",
    label: "Spend",
    component: load(() => import("./procurement/procurement-views"), "SpendView"),
  },
  {
    id: "savings",
    label: "Savings",
    component: load(() => import("./procurement/procurement-views"), "SavingsView"),
  },
];

/* ── product-engineering ─────────────────────────────────────── */
const productViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./product-engineering/dashboard"), "ProductDashboard"),
  },
  {
    id: "roadmap",
    label: "Roadmap",
    component: load(() => import("./product-engineering/product-views"), "ProductRoadmapView"),
  },
  {
    id: "features",
    label: "Features",
    component: load(() => import("./product-engineering/product-views"), "ProductFeaturesView"),
  },
  {
    id: "bugs",
    label: "Bugs",
    component: load(() => import("./product-engineering/product-views"), "ProductBugsView"),
  },
  {
    id: "sprints",
    label: "Sprints",
    component: load(() => import("./product-engineering/product-views"), "ProductSprintsView"),
  },
  {
    id: "tasks",
    label: "Tasks",
    component: load(() => import("./product-engineering/product-views"), "ProductTasksView"),
  },
  {
    id: "releases",
    label: "Releases",
    component: load(() => import("./product-engineering/product-views"), "ProductReleasesView"),
  },
  {
    id: "incidents",
    label: "Incident Queue",
    component: load(() => import("./product-engineering/incident-queue-view"), "IncidentQueueView"),
  },
  {
    id: "feedback",
    label: "Feedback",
    component: load(() => import("./product-engineering/product-views"), "ProductFeedbackView"),
  },
  {
    id: "analytics",
    label: "Analytics",
    component: load(() => import("./product-engineering/product-views"), "ProductAnalyticsView"),
  },
];

/* ── revops ──────────────────────────────────────────────────── */
const revopsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./revops/dashboard"), "RevOpsDashboard"),
  },
  {
    id: "pipeline",
    label: "Pipeline",
    component: load(() => import("./revops/revops-views"), "PipelineView"),
  },
  {
    id: "forecast",
    label: "Forecast",
    component: load(() => import("./revops/revops-views"), "ForecastView"),
  },
  {
    id: "quota",
    label: "Quota",
    component: load(() => import("./revops/revops-views"), "QuotaView"),
  },
  {
    id: "cohorts",
    label: "Cohorts",
    component: load(() => import("./revops/revops-views"), "CohortView"),
  },
  { id: "team", label: "Team", component: load(() => import("./revops/revops-views"), "TeamView") },
  {
    id: "metrics",
    label: "Metrics",
    component: load(() => import("./revops/revops-views"), "MetricsView"),
  },
  {
    id: "analytics",
    label: "Analytics",
    component: load(() => import("./revops/revops-views"), "AnalyticsView"),
  },
  {
    id: "pending-review",
    label: "Pending Review",
    component: load(() => import("./revops/pending-review-view"), "RevOpsPendingReviewView"),
  },
  {
    id: "decision-log",
    label: "Decision Log",
    component: load(() => import("./revops/decision-log-view"), "RevOpsDecisionLogView"),
  },
];

/* ── salesops ────────────────────────────────────────────────── */
const salesopsViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./salesops/dashboard"), "SalesOpsDashboard"),
  },
  {
    id: "pipeline",
    label: "Pipeline",
    component: load(() => import("./salesops/salesops-views"), "PipelineKanban"),
  },
  {
    id: "deals",
    label: "Deals",
    component: load(() => import("./salesops/salesops-views"), "DealsView"),
  },
  {
    id: "contacts",
    label: "Contacts",
    component: load(() => import("./salesops/salesops-views"), "ContactsView"),
  },
  {
    id: "activities",
    label: "Activities",
    component: load(() => import("./salesops/salesops-views"), "ActivitiesView"),
  },
  {
    id: "sequences",
    label: "Sequences",
    component: load(() => import("./salesops/salesops-views"), "SequencesView"),
  },
  {
    id: "analytics",
    label: "Analytics",
    component: load(() => import("./salesops/salesops-views"), "SalesAnalyticsView"),
  },
];

/* ── service ─────────────────────────────────────────────────── */
const serviceViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./service/dashboard"), "ServiceDashboard"),
  },
  {
    id: "tickets",
    label: "Tickets",
    component: load(() => import("./service/tickets-view"), "TicketsView"),
  },
  {
    id: "customers",
    label: "Customers",
    component: load(() => import("./service/customers-view"), "CustomersView"),
  },
  {
    id: "knowledge",
    label: "Knowledge",
    component: load(() => import("./service/knowledge-view"), "KnowledgeView"),
  },
  {
    id: "csat",
    label: "Satisfaction",
    component: load(() => import("./service/satisfaction-view"), "SatisfactionView"),
  },
  {
    id: "sla",
    label: "SLA Dashboard",
    component: load(() => import("./service/sla-dashboard-view"), "ServiceSLADashboardView"),
  },
  {
    id: "analytics",
    label: "Analytics",
    component: load(() => import("./service/analytics-view"), "ServiceAnalyticsView"),
  },
];

/* ── student-teacher ─────────────────────────────────────────── */
const studentTeacherViews: DomainViewEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    component: load(() => import("./student-teacher/dashboard"), "StudentTeacherDashboard"),
  },
  {
    id: "students",
    label: "Students",
    component: load(() => import("./student-teacher/student-teacher-views"), "StudentsView"),
  },
  {
    id: "courses",
    label: "Courses",
    component: load(() => import("./student-teacher/student-teacher-views"), "CoursesView"),
  },
  {
    id: "assignments",
    label: "Assignments",
    component: load(() => import("./student-teacher/student-teacher-views"), "AssignmentsView"),
  },
  {
    id: "gradebook",
    label: "Gradebook",
    component: load(() => import("./student-teacher/student-teacher-views"), "GradebookView"),
  },
  {
    id: "at-risk",
    label: "At Risk",
    component: load(() => import("./student-teacher/at-risk-view"), "StudentTeacherAtRiskView"),
  },
];

/* ── registry ────────────────────────────────────────────────── */

export const domainRegistry: Record<string, DomainRegistryEntry> = {
  "account-success": {
    id: "account-success",
    label: "Account Success",
    shortLabel: "CS",
    description: "Customer health, renewals, and risk management",
    accentColor: "var(--iw-forest-bright)",
    gradient: "from-[var(--iw-domain-cs)] to-[var(--iw-forest-mid)]",
    spineProjection: "bizops",
    views: accountSuccessViews,
  },
  bizops: {
    id: "bizops",
    label: "Business Operations",
    shortLabel: "BizOps",
    description: "Operational command center across the organization",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-forest)] to-[var(--iw-gold)]",
    spineProjection: "bizops",
    views: bizopsViews,
  },
  finance: {
    id: "finance",
    label: "Finance",
    shortLabel: "Finance",
    description: "Revenue, expenses, invoices, and forecasting",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-gold)] to-[var(--iw-gold-light)]",
    spineProjection: "finance",
    views: financeViews,
  },
  "it-admin": {
    id: "it-admin",
    label: "IT Administration",
    shortLabel: "IT",
    description: "Systems, incidents, security, and licenses",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-domain-it)] to-[var(--iw-slate-mid)]",
    spineProjection: "bizops",
    views: itAdminViews,
  },
  leads: {
    id: "leads",
    label: "Leads",
    shortLabel: "Leads",
    description: "Lead capture, qualification, and routing",
    accentColor: "var(--iw-forest-bright)",
    gradient: "from-[var(--iw-forest-bright)] to-[var(--iw-forest-mid)]",
    spineProjection: "sales",
    views: leadsViews,
  },
  marketing: {
    id: "marketing",
    label: "Marketing",
    shortLabel: "Marketing",
    description: "Campaigns, content, attribution, and analytics",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-gold)] to-[var(--iw-gold-light)]",
    spineProjection: "marketing",
    views: marketingViews,
  },
  personal: {
    id: "personal",
    label: "Personal Workspace",
    shortLabel: "Personal",
    description: "Your individual productivity hub",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-forest)] to-[var(--iw-gold)]",
    spineProjection: "bizops",
    views: personalViews,
  },
  procurement: {
    id: "procurement",
    label: "Procurement",
    shortLabel: "Procure",
    description: "Vendors, contracts, spend, and savings",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-domain-procurement)] to-[var(--iw-forest-mid)]",
    spineProjection: "bizops",
    views: procurementViews,
  },
  "product-engineering": {
    id: "product-engineering",
    label: "Product Engineering",
    shortLabel: "Product",
    description: "Roadmap, sprints, releases, and incidents",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-domain-product)] to-[var(--iw-forest)]",
    spineProjection: "product",
    views: productViews,
  },
  revops: {
    id: "revops",
    label: "Revenue Operations",
    shortLabel: "RevOps",
    description: "Pipeline, forecast, quota, and revenue analytics",
    accentColor: "var(--iw-forest-bright)",
    gradient: "from-[var(--iw-domain-revops)] to-[var(--iw-slate-mid)]",
    spineProjection: "sales",
    views: revopsViews,
  },
  salesops: {
    id: "salesops",
    label: "Sales Operations",
    shortLabel: "SalesOps",
    description: "Deals, contacts, sequences, and sales analytics",
    accentColor: "var(--iw-forest-bright)",
    gradient: "from-[var(--iw-domain-sales)] to-[var(--iw-gold-light)]",
    spineProjection: "sales",
    views: salesopsViews,
  },
  service: {
    id: "service",
    label: "Service",
    shortLabel: "Service",
    description: "Tickets, customers, SLA, and satisfaction",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-forest-mid)] to-[var(--iw-forest-bright)]",
    spineProjection: "service",
    views: serviceViews,
  },
  "student-teacher": {
    id: "student-teacher",
    label: "Education",
    shortLabel: "Edu",
    description: "Students, courses, assignments, and grades",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-domain-education)] to-[var(--iw-gold-light)]",
    spineProjection: "bizops",
    views: studentTeacherViews,
  },
  support: {
    id: "support",
    label: "Support",
    shortLabel: "Support",
    description: "Ticket queue, breach posture, and account-anchored resolution",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-forest-mid)] to-[var(--iw-forest-bright)]",
    spineProjection: "support",
    views: supportViews,
  },
  content: {
    id: "content",
    label: "Content",
    shortLabel: "Content",
    description: "Asset pipeline from draft to published",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-gold-light)] to-[var(--iw-gold)]",
    spineProjection: "content",
    views: contentViews,
  },
  humanresources: {
    id: "humanresources",
    label: "People",
    shortLabel: "People",
    description: "Headcount posture and the individual record",
    accentColor: "var(--iw-domain-education)",
    gradient: "from-[var(--iw-domain-education)] to-[var(--iw-gold-light)]",
    spineProjection: "humanresources",
    views: humanresourcesViews,
  },
  legal: {
    id: "legal",
    label: "Legal",
    shortLabel: "Legal",
    description: "Contracts by renewal posture, risk, and review",
    accentColor: "var(--iw-slate)",
    gradient: "from-[var(--iw-slate)] to-[var(--iw-gold)]",
    spineProjection: "legal",
    views: legalViews,
  },
  ops: {
    id: "ops",
    label: "Operations",
    shortLabel: "Ops",
    description: "Incident command by severity and acknowledgement",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-forest-mid)] to-[var(--iw-slate)]",
    spineProjection: "ops",
    views: opsViews,
  },
  founderops: {
    id: "founderops",
    label: "Founder overview",
    shortLabel: "Founder",
    description: "Priorities, decisions, and next steps",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-gold)] to-[var(--iw-gold-light)]",
    spineProjection: "founderops",
    views: founderopsViews,
  },
  "technical-account-success": {
    id: "technical-account-success",
    label: "Technical accounts",
    shortLabel: "Tech Accts",
    description: "Technical health, risks, and adoption blockers per account",
    accentColor: "var(--iw-forest-bright)",
    gradient: "from-[var(--iw-forest-bright)] to-[var(--iw-forest-mid)]",
    spineProjection: "technical-account-success",
    views: technicalAccountSuccessViews,
  },
  "book-of-records": {
    id: "book-of-records",
    label: "Book of Records",
    shortLabel: "Records",
    description: "Canonical business records, projects, decisions, and audit",
    accentColor: "var(--iw-slate)",
    gradient: "from-[var(--iw-slate)] to-[var(--iw-gold)]",
    spineProjection: "book-of-records",
    views: bookOfRecordsViews,
  },
  "business-intelligence": {
    id: "business-intelligence",
    label: "Business Intelligence",
    shortLabel: "BI",
    description: "Cross-department metrics, trends, and governed insights",
    accentColor: "var(--iw-forest-mid)",
    gradient: "from-[var(--iw-forest-mid)] to-[var(--iw-gold)]",
    spineProjection: "business-intelligence",
    views: businessIntelligenceViews,
  },
  campaigns: {
    id: "campaigns",
    label: "Campaigns",
    shortLabel: "Campaigns",
    description: "Campaign execution, channels, and attribution in one work state",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-gold)] to-[var(--iw-gold-light)]",
    spineProjection: "campaigns",
    views: campaignsViews,
  },
  "knowledge-management": {
    id: "knowledge-management",
    label: "Knowledge Management",
    shortLabel: "Knowledge",
    description: "Org knowledge, procedures, and governed articles",
    accentColor: "var(--iw-slate)",
    gradient: "from-[var(--iw-slate)] to-[var(--iw-forest-mid)]",
    spineProjection: "knowledge-management",
    views: knowledgeManagementViews,
  },
  founder: {
    id: "founder",
    label: "Founder",
    shortLabel: "Founder",
    description: "Founder decision queue and leadership work state",
    accentColor: "var(--iw-gold)",
    gradient: "from-[var(--iw-gold)] to-[var(--iw-gold-light)]",
    spineProjection: "founder",
    views: founderopsViews,
  },
  product: {
    id: "product",
    label: "Product",
    shortLabel: "Product",
    description: "Product roadmap and delivery work state (nests Product Engineering L1)",
    accentColor: "var(--iw-forest-bright)",
    gradient: "from-[var(--iw-forest-bright)] to-[var(--iw-forest-mid)]",
    spineProjection: "product",
    views: productViews,
  },
};

export const domainIds = Object.keys(domainRegistry);

export function getDomain(domainId: string): DomainRegistryEntry | undefined {
  return domainRegistry[domainId];
}

export function getDomainView(domainId: string, viewId: string): DomainViewEntry | undefined {
  return domainRegistry[domainId]?.views.find((v) => v.id === viewId);
}
