/**
 * Content Router
 *
 * Maps (domain, moduleId) to lazy-loaded components. Domain comes from onboarding;
 * Work view is domain-driven (getWorkNavigation(domain)). Each domain's modules
 * must be backed by domain-specific design or implementation; see
 * DESIGN_SOURCES_INTEGRATION.md for per-domain status.
 *
 * Import paths live in role-domain/<domain>/modules.ts; this file maps
 * (domain, moduleId) → loader. React.lazy requires default exports;
 * named exports are wrapped via wrapNamedExport.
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
import * as serviceModules from "../onboarding/role-domain/service/modules";
import * as procurementModules from "../onboarding/role-domain/procurement/modules";
import * as studentTeacherModules from "../onboarding/role-domain/student-teacher/modules";
import * as financeModules from "../onboarding/role-domain/finance/modules";
import * as productEngineeringModules from "../onboarding/role-domain/product-engineering/modules";
import * as marketingModules from "../onboarding/role-domain/marketing/modules";

// Loading skeleton
function LoadingSkeleton() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 bg-white/5 rounded w-1/3" />
      <div className="h-32 bg-white/5 rounded" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-white/5 rounded" />
        ))}
      </div>
    </div>
  );
}

// Empty state component
function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-full p-12">
      <div className="text-center space-y-4 max-w-md">
        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto">
          <span className="text-2xl opacity-60">📊</span>
        </div>
        <div className="text-slate-400 text-sm">{message}</div>
        <div className="text-xs text-slate-500">
          This module will appear automatically once sufficient data is available
        </div>
      </div>
    </div>
  );
}

// ─── HELPER: Wrap named-export module for React.lazy ────────────────────────

/**
 * React.lazy requires `{ default: Component }`.
 * Our components export named functions (e.g. `export function SalesDashboard`).
 * This wrapper finds the first exported React component and re-exports it as default.
 */
function wrapNamedExport(loader: () => Promise<any>): () => Promise<{ default: React.ComponentType<any> }> {
  return () =>
    loader().then((mod) => {
      // If there's already a default export, use it
      if (mod.default) return mod;
      // Otherwise pick the first exported function (React component)
      const component = Object.values(mod).find(
        (v) => typeof v === "function"
      ) as React.ComponentType<any> | undefined;
      if (!component) {
        // Fallback: return a placeholder
        return { default: () => React.createElement("div", { className: "p-6 text-slate-400" }, "Component not found in module") };
      }
      return { default: component };
    });
}

// ─── LAZY COMPONENT CACHE ───────────────────────────────────────────────────
// React.lazy must NOT be called inside render. We cache lazy wrappers here.

const lazyCache = new Map<string, React.LazyExoticComponent<React.ComponentType<any>>>();

function getLazyComponent(
  cacheKey: string,
  loader: () => Promise<any>
): React.LazyExoticComponent<React.ComponentType<any>> {
  if (!lazyCache.has(cacheKey)) {
    lazyCache.set(cacheKey, React.lazy(wrapNamedExport(loader)));
  }
  return lazyCache.get(cacheKey)!;
}

// ─── DOMAIN CONTENT MAP (Registry-Backed) ──────────────────────────────────
//
// Each entry maps moduleId → loader function from the role-domain registries.
// Import paths live ONLY in the modules.ts files. Content-router never uses
// raw import() — it delegates to registry exports.

const DOMAIN_CONTENT_MAP: Record<Domain, Record<string, () => Promise<any>>> = {
  // ─── CUSTOMER SUCCESS ─────────────────────────────────────────────────────
  CUSTOMER_SUCCESS: {
    dashboard:               csModules.dashboard,
    accounts:                csModules.accounts,
    contacts:                csModules.contacts,
    "health-scores":         csModules.healthScores,
    meetings:                csModules.meetings,
    tasks:                   csModules.tasks,
    touchpoints:             csModules.engagementLog,
    expansion:               csModules.valueStreams,
    renewals:                csModules.successPlans,
    risks:                   csModules.riskRegister,
    "at-risk":               csModules.atRisk,
    "cs-decisions":          csModules.decisionLog,
    // Deep views
    "account-master":        csModules.accountMaster,
    "api-portfolio":         csModules.apiPortfolio,
    "business-context":      csModules.businessContext,
    capabilities:            csModules.capabilities,
    "company-growth":        csModules.companyGrowth,
    initiatives:             csModules.initiatives,
    insights:                csModules.insights,
    "people-team":           csModules.peopleTeam,
    "product-client":        csModules.productClient,
    "stakeholder-outcomes":  csModules.stakeholderOutcomes,
    "strategic-objectives":  csModules.strategicObjectives,
    "task-manager":          csModules.taskManager,
    "account-health":        csModules.accountHealth,
    "account-team":         csModules.accountTeam,
    "tasks-cards":          csModules.tasksCards,
    // Fabric Admin (system-wide)
    "fabric-admin":          bizopsModules.fabricAdmin,
    settings:                bizopsModules.settings,
  },

  // ─── SALES ────────────────────────────────────────────────────────────────
  SALES: {
    dashboard:    salesModules.dashboard,
    pipeline:     salesModules.pipeline,
    deals:        salesModules.deals,
    accounts:     salesModules.contacts,
    contacts:     salesModules.contacts,
    activities:   salesModules.activities,
    meetings:     salesModules.activities,
    forecasting:  salesModules.forecasting,
    quotes:       salesModules.quotes,
    "sales-today": salesModules.salesToday,
    "sales-queue": salesModules.salesQueue,
    "sales-decisions": salesModules.salesDecisions,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── MARKETING ────────────────────────────────────────────────────────────
  MARKETING: {
    dashboard:    marketingModules.dashboard,
    campaigns:   marketingModules.campaigns,
    leads:       marketingModules.forms,
    analytics:   marketingModules.attribution,
    email:       marketingModules.emailStudio,
    social:      marketingModules.social,
    blog:        marketingModules.blog,
    website:     marketingModules.websiteDashboard,
    attribution: marketingModules.attribution,
    forms:       marketingModules.forms,
    seo:         marketingModules.seo,
    media:       marketingModules.media,
    pages:       marketingModules.pages,
    theme:       marketingModules.theme,
    "marketing-today": marketingModules.marketingToday,
    "marketing-queue": marketingModules.marketingQueue,
    "marketing-decisions": marketingModules.marketingDecisions,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── REVOPS ───────────────────────────────────────────────────────────────
  REVOPS: {
    dashboard:    revopsModules.dashboard,
    revenue:      revopsModules.revopsViews,
    pipeline:     revopsModules.revopsViews,
    forecasting:  revopsModules.revopsViews,
    territories:  revopsModules.revopsViews,
    quotas:       revopsModules.revopsViews,
    "comp-plans": revopsModules.revopsViews,
    analytics:    revopsModules.revopsViews,
    reports:      revopsModules.revopsViews,
    "revenue-command": revopsModules.revopsViews,
    "pipeline-forecasting": revopsModules.revopsViews,
    "pending-review": revopsModules.pendingReview,
    "decision-log": revopsModules.decisionLog,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── PRODUCT & ENGINEERING ────────────────────────────────────────────────
  PRODUCT_ENGINEERING: {
    dashboard:  bizopsModules.dashboard,
    "incident-queue": productEngineeringModules.incidentQueue,
    "pe-today": productEngineeringModules.peToday,
    "pe-queue": productEngineeringModules.peQueue,
    "pe-decisions": productEngineeringModules.peDecisions,
    roadmap:    bizopsModules.workflows,
    features:   bizopsModules.tasks,
    bugs:       bizopsModules.tasks,
    sprints:    bizopsModules.workflows,
    tasks:      bizopsModules.tasks,
    releases:   bizopsModules.workflows,
    analytics:  bizopsModules.analyticsView,
    feedback:   bizopsModules.documents,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── FINANCE ──────────────────────────────────────────────────────────────
  FINANCE: {
    dashboard:    bizopsModules.dashboard,
    revenue:      bizopsModules.analyticsView,
    expenses:     bizopsModules.analyticsView,
    invoices:     bizopsModules.documents,
    "invoice-approvals": financeModules.invoiceApprovals,
    "finance-today": financeModules.financeToday,
    "finance-strategy": financeModules.financeStrategy,
    "finance-decisions": financeModules.financeDecisions,
    reports:      bizopsModules.analyticsView,
    forecasting:  bizopsModules.analyticsView,
    budget:       bizopsModules.analyticsView,
    billing:      bizopsModules.documents,
    accounting:   bizopsModules.analyticsView,
    tax:          bizopsModules.documents,
    payroll:      bizopsModules.analyticsView,
    collections:  bizopsModules.analyticsView,
    "payment-portal": bizopsModules.dashboard,
    compliance:   bizopsModules.documents,
    "data-governance": bizopsModules.documents,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── CUSTOMER SERVICE ─────────────────────────────────────────────────────
  SERVICE: {
    dashboard:    bizopsModules.dashboard,
    "sla-dashboard": serviceModules.slaDashboard,
    "service-today": serviceModules.serviceToday,
    "service-queue": serviceModules.serviceQueue,
    "service-decisions": serviceModules.serviceDecisions,
    tickets:      bizopsModules.tasks,
    customers:    bizopsModules.accounts,
    knowledge:    bizopsModules.documents,
    analytics:    bizopsModules.analyticsView,
    satisfaction: bizopsModules.analyticsView,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── PROCUREMENT ──────────────────────────────────────────────────────────
  PROCUREMENT: {
    dashboard:  bizopsModules.dashboard,
    renewals:   procurementModules.renewals,
    "procurement-today": procurementModules.procurementToday,
    "procurement-queue": procurementModules.procurementQueue,
    "procurement-decisions": procurementModules.procurementDecisions,
    vendors:    bizopsModules.accounts,
    orders:     bizopsModules.tasks,
    contracts:  bizopsModules.documents,
    spend:      bizopsModules.analyticsView,
    savings:    bizopsModules.analyticsView,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── IT & ADMIN ───────────────────────────────────────────────────────────
  IT_ADMIN: {
    dashboard:    bizopsModules.dashboard,
    users:        bizopsModules.userManagement,
    permissions:  bizopsModules.rbacManager,
    integrations: bizopsModules.integrationsHub,
    "audit-logs": bizopsModules.auditLogs,
    "it-today": bizopsModules.itAdminToday,
    "it-queue": bizopsModules.itAdminQueue,
    "it-decisions": bizopsModules.itAdminDecisions,
    compliance:   bizopsModules.approvalWorkflows,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── STUDENT / TEACHER ────────────────────────────────────────────────────
  STUDENT_TEACHER: {
    dashboard:    bizopsModules.dashboard,
    "at-risk":   studentTeacherModules.atRisk,
    "student-today": studentTeacherModules.studentToday,
    "student-decisions": studentTeacherModules.studentDecisions,
    courses:      bizopsModules.workflows,
    assignments:  bizopsModules.tasks,
    grades:       bizopsModules.analyticsView,
    discussions:  bizopsModules.documents,
    projects:     bizopsModules.workflows,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── BUSINESS OPS ─────────────────────────────────────────────────────────
  BIZOPS: {
    dashboard:  bizopsModules.dashboard,
    "ops-command-center": bizopsDomainModules.opsCommandCenter,
    "bizops-today": bizopsDomainModules.bizopsToday,
    "bizops-queue": bizopsDomainModules.bizopsQueue,
    "bizops-decisions": bizopsDomainModules.bizopsDecisions,
    projects:   bizopsModules.workflows,
    workflows:  bizopsModules.workflows,
    analytics:  bizopsModules.analyticsView,
    accounts:   bizopsModules.accounts,
    tasks:      bizopsModules.tasks,
    docs:       bizopsModules.documents,
    "pipeline-view": bizopsModules.workflows,
    inventory:  bizopsModules.analyticsView,
    "knowledge-space": bizopsModules.documents,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },

  // ─── PERSONAL ─────────────────────────────────────────────────────────────
  PERSONAL: {
    dashboard:   bizopsModules.personalDashboard,
    "hub-home": bizopsModules.hubHome,
    "hub-today": bizopsModules.hubToday,
    "founder-today": bizopsModules.founderToday,
    "founder-projects": bizopsModules.founderProjects,
    "founder-decisions": bizopsModules.founderDecisions,
    "knowledge-hub": bizopsModules.knowledgeHub,
    tasks:      bizopsModules.tasks,
    calendar:   bizopsModules.calendarView,
    notes:      bizopsModules.documents,
    projects:   bizopsModules.workflows,
    docs:       bizopsModules.documentStorage,
    bookmarks:  bizopsModules.bookmarks,
    "fabric-admin": bizopsModules.fabricAdmin,
    settings: bizopsModules.settings,
  },
};

// ─── CONTENT ROUTER COMPONENT ───────────────────────────────────────────────

export interface ContentRouterProps {
  domain: Domain;
  moduleId: string;
  dataContext?: ModuleData;
  forceRender?: boolean; // Bypass density check
}

export function ContentRouter({ 
  domain, 
  moduleId, 
  dataContext,
  forceRender = false 
}: ContentRouterProps) {
  // Check if component exists for this domain + moduleId
  const componentLoader = DOMAIN_CONTENT_MAP[domain]?.[moduleId];
  
  if (!componentLoader) {
    return (
      <div className="flex items-center justify-center h-full p-12">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mx-auto">
            <span className="text-3xl opacity-60">🔍</span>
          </div>
          <div className="text-slate-400 font-medium">Module not found</div>
          <div className="text-xs text-slate-500 font-mono bg-black/20 px-3 py-2 rounded">
            {domain} / {moduleId}
          </div>
          <div className="text-xs text-slate-500">
            Use the sidebar or ⌘K to navigate to an available module
          </div>
        </div>
      </div>
    );
  }
  
  // Apply data density scoring if dataContext provided
  if (dataContext && !forceRender) {
    const render = shouldRenderModule(dataContext, domain, "default");
    
    if (!render) {
      const message = getEmptyStateMessage(dataContext);
      return <EmptyState message={message} />;
    }
  }
  
  // Get or create cached lazy component
  const cacheKey = `${domain}::${moduleId}`;
  const LazyComponent = getLazyComponent(cacheKey, componentLoader);
  
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <LazyComponent />
    </Suspense>
  );
}

// ─── EXPORT DEFAULT COMPONENT ───────────────────────────────────────────────

export default ContentRouter;