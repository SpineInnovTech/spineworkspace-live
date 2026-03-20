/**
 * Optimized Content Router
 *
 * Eliminates duplicates, standardizes patterns, and improves maintainability.
 * Uses helper functions to reduce repetitive mappings.
 */

import React, { Suspense } from "react";
import type { Domain } from "./workspace-config";
import { shouldRenderModule, getEmptyStateMessage, type ModuleData } from "./data-density-scorer";

// ─── Role-Domain Module Registries ──────────────────────────────────────────
import * as csModules from "../onboarding/role-domain/account-success/modules";
import * as salesModules from "../onboarding/role-domain/salesops/modules";
import * as revopsModules from "../onboarding/role-domain/revops/modules";
import * as bizopsModules from "../onboarding/role-domain/business-ops/modules";
import * as bizopsDomainModules from "../onboarding/role-domain/bizops/modules";
import * as itAdminModules from "../onboarding/role-domain/it-admin/modules";
import * as serviceModules from "../onboarding/role-domain/service/modules";
import * as procurementModules from "../onboarding/role-domain/procurement/modules";
import * as studentTeacherModules from "../onboarding/role-domain/student-teacher/modules";
import * as financeModules from "../onboarding/role-domain/finance/modules";
import * as productEngineeringModules from "../onboarding/role-domain/product-engineering/modules";
import * as marketingModules from "../onboarding/role-domain/marketing/modules";

// ─── SHARED HELPERS ────────────────────────────────────────────────────────
const lazyCache = new Map<string, React.LazyExoticComponent<React.ComponentType<any>>>();

function wrapNamedExport(loader: () => Promise<any>): () => Promise<{ default: any }> {
  return async () => {
    const module = await loader();
    return { default: module.default || module };
  };
}

function getLazyComponent(
  cacheKey: string,
  loader: () => Promise<any>
): React.LazyExoticComponent<React.ComponentType<any>> {
  if (!lazyCache.has(cacheKey)) {
    lazyCache.set(cacheKey, React.lazy(wrapNamedExport(loader)));
  }
  return lazyCache.get(cacheKey)!;
}

// Standard domain modules pattern
const createDomainWithStandardModules = (
  baseModules: Record<string, () => Promise<any>>,
  happyPathModules?: Record<string, () => Promise<any>>
) => ({
  ...baseModules,
  ...happyPathModules,
  "fabric-admin": baseModules.fabricAdmin,
  settings: baseModules.settings,
});

// Standard happy path modules
const createHappyPathModules = (prefix: string, modules: any) => ({
  [`${prefix}-today`]: modules[`${prefix}Today`],
  [`${prefix}-queue`]: modules[`${prefix}Queue`],
  [`${prefix}-decisions`]: modules[`${prefix}Decisions`],
});

// ─── PATH VALIDATION ────────────────────────────────────────────────────────
function validateModulePaths() {
  const missingModules: string[] = [];

  // Check that all MODULE_PATH_MAP paths have corresponding modules
  const WORK_PATHS = [
    "/work/dashboard",
    "/work/projects",
    "/work/accounts",
    "/work/contacts",
    "/work/meetings",
    "/work/docs",
    "/work/tasks",
    "/work/calendar",
    "/work/notes",
    // Add more paths as needed
  ];

  const PERSONAL_PATHS = [
    "/personal/dashboard",
    "/personal/calendar",
    "/personal/notes",
    // Add more paths as needed
  ];

  // This validation would be expanded to check all paths
  // For now, it's a placeholder for future validation

  return missingModules;
}

// ─── OPTIMIZED DOMAIN CONTENT MAP ────────────────────────────────────────
const DOMAIN_CONTENT_MAP: Record<Domain, Record<string, () => Promise<any>>> = {
  // ─── CUSTOMER SUCCESS ─────────────────────────────────────────────────────
  CUSTOMER_SUCCESS: createDomainWithStandardModules({
    dashboard: csModules.dashboard,
    "cs-today": csModules.csToday,
    accounts: csModules.accounts,
    contacts: csModules.contacts,
    "health-scores": csModules.healthScores,
    meetings: csModules.meetings,
    tasks: csModules.tasks,
    touchpoints: csModules.engagementLog,
    expansion: csModules.valueStreams,
    renewals: csModules.successPlans,
    risks: csModules.riskRegister,
    "at-risk": csModules.atRisk,
    "cs-decisions": csModules.decisionLog,
    // Deep views
    "account-master": csModules.accountMaster,
    "api-portfolio": csModules.apiPortfolio,
    "business-context": csModules.businessContext,
    capabilities: csModules.capabilities,
    "company-growth": csModules.companyGrowth,
    initiatives: csModules.initiatives,
    insights: csModules.insights,
    "people-team": csModules.peopleTeam,
    "product-client": csModules.productClient,
    "stakeholder-outcomes": csModules.stakeholderOutcomes,
    "strategic-objectives": csModules.strategicObjectives,
    "task-manager": csModules.taskManager,
    "account-health": csModules.accountHealth,
    "account-team": csModules.accountTeam,
    "tasks-cards": csModules.tasksCards,
    "fabric-admin": csModules.fabricAdmin,
    settings: csModules.settings,
  }),

  // ─── SALES ────────────────────────────────────────────────────────────────
  SALES: createDomainWithStandardModules(
    {
      dashboard: salesModules.dashboard,
      pipeline: salesModules.pipeline,
      deals: salesModules.deals,
      accounts: salesModules.contacts, // Sales uses contacts for accounts management
      contacts: salesModules.contacts,
      activities: salesModules.activities,
      meetings: salesModules.activities, // Sales uses activities for meetings
      forecasting: salesModules.forecasting,
      quotes: salesModules.quotes,
      "fabric-admin": salesModules.fabricAdmin,
      settings: salesModules.settings,
    },
    createHappyPathModules("sales", salesModules)
  ),

  // ─── MARKETING (Cleaned - No Duplicates) ───────────────────────────────────
  MARKETING: createDomainWithStandardModules(
    {
      dashboard: marketingModules.dashboard,
      campaigns: marketingModules.campaigns,
      leads: marketingModules.forms,
      analytics: marketingModules.attribution,
      email: marketingModules.emailStudio,
      social: marketingModules.social,
      blog: marketingModules.blog,
      website: marketingModules.websiteDashboard,
      attribution: marketingModules.attribution,
      forms: marketingModules.forms,
      seo: marketingModules.seo,
      media: marketingModules.media,
      pages: marketingModules.pages,
      theme: marketingModules.theme,
      "fabric-admin": marketingModules.fabricAdmin,
      settings: marketingModules.settings,
    },
    createHappyPathModules("marketing", marketingModules)
  ),

  // ─── REVOPS ───────────────────────────────────────────────────────────────
  REVOPS: createDomainWithStandardModules({
    dashboard: revopsModules.dashboard,
    // Consolidated revopsViews for multiple modules
    revenue: revopsModules.revopsViews,
    pipeline: revopsModules.revopsViews,
    forecasting: revopsModules.revopsViews,
    territories: revopsModules.revopsViews,
    quotas: revopsModules.revopsViews,
    "comp-plans": revopsModules.revopsViews,
    analytics: revopsModules.revopsViews,
    reports: revopsModules.revopsViews,
    "revenue-command": revopsModules.revopsViews,
    "pipeline-forecasting": revopsModules.revopsViews,
    "pending-review": revopsModules.pendingReview,
    "decision-log": revopsModules.decisionLog,
    "fabric-admin": revopsModules.fabricAdmin,
    settings: revopsModules.settings,
  }),

  // ─── PRODUCT & ENGINEERING ───────────────────────────────────────────────
  PRODUCT_ENGINEERING: createDomainWithStandardModules(
    {
      dashboard: productEngineeringModules.dashboard,
      "incident-queue": productEngineeringModules.incidentQueue,
      roadmap: productEngineeringModules.roadmap,
      features: productEngineeringModules.features,
      bugs: productEngineeringModules.bugs,
      sprints: productEngineeringModules.sprints,
      tasks: productEngineeringModules.tasks,
      releases: productEngineeringModules.releases,
      analytics: productEngineeringModules.analytics,
      feedback: productEngineeringModules.feedback,
      "fabric-admin": productEngineeringModules.fabricAdmin,
      settings: productEngineeringModules.settings,
    },
    createHappyPathModules("pe", productEngineeringModules)
  ),

  // ─── FINANCE ────────────────────────────────────────────────────────────
  FINANCE: createDomainWithStandardModules(
    {
      dashboard: financeModules.dashboard,
      revenue: financeModules.revenue,
      expenses: financeModules.expenses,
      invoices: financeModules.invoices,
      "invoice-approvals": financeModules.invoiceApprovals,
      reports: financeModules.reports,
      forecasting: financeModules.forecasting,
      budget: financeModules.budget,
      billing: financeModules.billing,
      accounting: financeModules.accounting,
      tax: financeModules.tax,
      payroll: financeModules.payroll,
      collections: financeModules.collections,
      "payment-portal": financeModules.paymentPortal,
      compliance: financeModules.compliance,
      "data-governance": financeModules.dataGovernance,
      "fabric-admin": financeModules.fabricAdmin,
      settings: financeModules.settings,
    },
    createHappyPathModules("finance", financeModules)
  ),

  // ─── CUSTOMER SERVICE ───────────────────────────────────────────────────
  SERVICE: createDomainWithStandardModules(
    {
      dashboard: serviceModules.dashboard,
      "sla-dashboard": serviceModules.slaDashboard,
      tickets: serviceModules.tickets,
      customers: serviceModules.customers,
      knowledge: serviceModules.knowledge,
      analytics: serviceModules.analytics,
      satisfaction: serviceModules.satisfaction,
      "fabric-admin": serviceModules.fabricAdmin,
      settings: serviceModules.settings,
    },
    createHappyPathModules("service", serviceModules)
  ),

  // ─── PROCUREMENT ─────────────────────────────────────────────────────────
  PROCUREMENT: createDomainWithStandardModules(
    {
      dashboard: procurementModules.dashboard,
      renewals: procurementModules.renewals,
      vendors: procurementModules.vendors,
      orders: procurementModules.orders,
      contracts: procurementModules.contracts,
      spend: procurementModules.spend,
      savings: procurementModules.savings,
      "fabric-admin": procurementModules.fabricAdmin,
      settings: procurementModules.settings,
    },
    createHappyPathModules("procurement", procurementModules)
  ),

  // ─── IT & ADMIN ───────────────────────────────────────────────────────────
  IT_ADMIN: createDomainWithStandardModules({
    dashboard: itAdminModules.dashboard,
    infrastructure: itAdminModules.infrastructure,
    systems: itAdminModules.systems,
    security: itAdminModules.security,
    networks: itAdminModules.networks,
    users: itAdminModules.users,
    devices: itAdminModules.devices,
    backups: itAdminModules.backups,
    monitoring: itAdminModules.monitoring,
    incidents: itAdminModules.incidents,
    maintenance: itAdminModules.maintenance,
    compliance: itAdminModules.compliance,
    audits: itAdminModules.audits,
    performance: itAdminModules.performance,
    capacity: itAdminModules.capacity,
    automation: itAdminModules.automation,
    integrations: itAdminModules.integrations,
    "it-insights": itAdminModules.itInsights,
    "security-alerts": itAdminModules.securityAlerts,
    "system-health": itAdminModules.systemHealth,
    "resource-utilization": itAdminModules.resourceUtilization,
    "compliance-reports": itAdminModules.complianceReports,
    "audit-logs": itAdminModules.auditLogs,
    "incident-response": itAdminModules.incidentResponse,
    "change-management": itAdminModules.changeManagement,
    "fabric-admin": itAdminModules.fabricAdmin,
    settings: itAdminModules.settings,
  }),

  // ─── STUDENT / TEACHER ────────────────────────────────────────────────────
  STUDENT_TEACHER: createDomainWithStandardModules(
    {
      dashboard: studentTeacherModules.dashboard,
      "at-risk": studentTeacherModules.atRisk,
      courses: studentTeacherModules.courses,
      assignments: studentTeacherModules.assignments,
      grades: studentTeacherModules.grades,
      discussions: studentTeacherModules.discussions,
      projects: studentTeacherModules.projects,
      "fabric-admin": studentTeacherModules.fabricAdmin,
      settings: studentTeacherModules.settings,
    },
    createHappyPathModules("student", studentTeacherModules)
  ),

  // ─── BUSINESS OPS (Optimized) ───────────────────────────────────────────────
  BIZOPS: createDomainWithStandardModules(
    {
      dashboard: bizopsModules.dashboard,
      projects: bizopsModules.workflows,
      workflows: bizopsModules.workflows,
      analytics: bizopsModules.analyticsView,
      accounts: bizopsModules.accounts,
      tasks: bizopsModules.tasks,
      docs: bizopsModules.documents,
      // Optimized: Remove redundant mappings
      "pipeline-view": bizopsModules.workflows,
      inventory: bizopsModules.analyticsView,
      "knowledge-space": bizopsModules.documents,
      "fabric-admin": bizopsModules.fabricAdmin,
      settings: bizopsModules.settings,
    },
    {
      "ops-command-center": bizopsDomainModules.opsCommandCenter,
      "bizops-today": bizopsDomainModules.bizopsToday,
      "bizops-queue": bizopsDomainModules.bizopsQueue,
      "bizops-decisions": bizopsDomainModules.bizopsDecisions,
    }
  ),

  // ─── PERSONAL ─────────────────────────────────────────────────────────────
  PERSONAL: {
    dashboard: bizopsModules.personalDashboard,
    "hub-home": bizopsModules.hubHome,
    "hub-today": bizopsModules.hubToday,
    "founder-today": bizopsModules.founderToday,
    "founder-projects": bizopsModules.founderProjects,
    "founder-decisions": bizopsModules.founderDecisions,
    "knowledge-hub": bizopsModules.knowledgeHub,
    tasks: bizopsModules.tasks,
    calendar: bizopsModules.calendarView,
    notes: bizopsModules.documents,
    projects: bizopsModules.workflows,
    docs: bizopsModules.documentStorage,
    bookmarks: bizopsModules.bookmarks,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },
};

// ─── UI COMPONENTS ────────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 w-1/3 rounded bg-[#D5DAE5]" />
      <div className="h-32 rounded bg-white shadow-sm ring-1 ring-[#E8ECF2]" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded bg-white shadow-sm ring-1 ring-[#E8ECF2]" />
        ))}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-full p-12">
      <div className="text-center space-y-4 max-w-md">
        <div className="w-14 h-14 rounded-full bg-white shadow-sm ring-1 ring-[#E8ECF2] flex items-center justify-center mx-auto">
          <span className="text-3xl opacity-60">📊</span>
        </div>
        <div className="font-medium text-[#5F6E93]">{message}</div>
      </div>
    </div>
  );
}

// ─── OPTIMIZED CONTENT ROUTER COMPONENT ───────────────────────────────────────
export interface ContentRouterProps {
  domain: Domain;
  moduleId: string;
  dataContext?: ModuleData;
  forceRender?: boolean;
}

export function ContentRouter({
  domain,
  moduleId,
  dataContext,
  forceRender = false,
}: ContentRouterProps) {
  const componentLoader = DOMAIN_CONTENT_MAP[domain]?.[moduleId];

  if (!componentLoader) {
    return (
      <div className="flex items-center justify-center h-full p-12">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-14 h-14 rounded-full bg-white shadow-sm ring-1 ring-[#E8ECF2] flex items-center justify-center mx-auto">
            <span className="text-3xl opacity-60">🔍</span>
          </div>
          <div className="font-medium text-[#5F6E93]">Module not found</div>
          <div className="rounded bg-white px-3 py-2 font-mono text-xs text-[#7B8AAD] ring-1 ring-[#E8ECF2]">
            {domain} / {moduleId}
          </div>
          <div className="text-xs text-[#7B8AAD]">
            Use the sidebar or ⌘K to navigate to an available module
          </div>
        </div>
      </div>
    );
  }

  if (dataContext && !forceRender) {
    const render = shouldRenderModule(dataContext, domain, "default");
    if (!render) {
      const message = getEmptyStateMessage(dataContext);
      return <EmptyState message={message} />;
    }
  }

  const cacheKey = `${domain}::${moduleId}`;
  const LazyComponent = getLazyComponent(cacheKey, componentLoader);

  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <LazyComponent />
    </Suspense>
  );
}
