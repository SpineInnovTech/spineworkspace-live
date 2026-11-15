/** @vitest-environment jsdom */

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DONOR_ADAPTER_COMPONENTS } from "@/components/domain-views/domain-view-adapter";
import { SalesPipelineAdapter } from "@/components/domain-views/sales/pipeline-adapter";
import { SalesDealsAdapter } from "@/components/domain-views/sales/deals-adapter";
import { SalesContactsAdapter } from "@/components/domain-views/sales/contacts-adapter";
import { SalesActivitiesAdapter } from "@/components/domain-views/sales/activities-adapter";
import { SalesSequencesAdapter } from "@/components/domain-views/sales/sequences-adapter";
import { SalesDashboardAdapter } from "@/components/domain-views/sales/dashboard-adapter";
import { SalesAccountsAdapter } from "@/components/domain-views/sales/accounts-adapter";
import { SalesClientsAdapter } from "@/components/domain-views/sales/clients-adapter";
import { SalesClientDetailAdapter } from "@/components/domain-views/sales/client-detail-adapter";
import { SalesAnalyticsAdapter } from "@/components/domain-views/sales/analytics-adapter";
import { MarketingDashboardAdapter } from "@/components/domain-views/marketing/dashboard-adapter";
import { CampaignsAdapter } from "@/components/domain-views/marketing/campaigns-adapter";
import { LeadsAdapter } from "@/components/domain-views/marketing/leads-adapter";
import { FormsAdapter } from "@/components/domain-views/marketing/forms-adapter";
import { EmailStudioAdapter } from "@/components/domain-views/marketing/email-studio-adapter";
import { ContentAdapter } from "@/components/domain-views/marketing/content-adapter";
import { SocialAdapter } from "@/components/domain-views/marketing/social-adapter";
import { WebsiteAdapter } from "@/components/domain-views/marketing/website-adapter";
import { AttributionAdapter } from "@/components/domain-views/marketing/attribution-adapter";
import { AnalyticsAdapter } from "@/components/domain-views/marketing/analytics-adapter";
import { FinanceDashboardAdapter } from "@/components/domain-views/finance/dashboard-adapter";
import { RevenueAdapter } from "@/components/domain-views/finance/revenue-adapter";
import { ExpensesAdapter } from "@/components/domain-views/finance/expenses-adapter";
import { InvoicesAdapter } from "@/components/domain-views/finance/invoices-adapter";
import { InvoiceApprovalsAdapter } from "@/components/domain-views/finance/invoice-approvals-adapter";
import { BudgetsAdapter } from "@/components/domain-views/finance/budgets-adapter";
import { ForecastingAdapter } from "@/components/domain-views/finance/forecasting-adapter";
import { ReportsAdapter } from "@/components/domain-views/finance/reports-adapter";
import { PayrollAdapter } from "@/components/domain-views/finance/payroll-adapter";
import { BankingAdapter } from "@/components/domain-views/finance/banking-adapter";
import { TaxAdapter } from "@/components/domain-views/finance/tax-adapter";
import { ComplianceAdapter } from "@/components/domain-views/finance/compliance-adapter";
import { EngineeringDashboardAdapter } from "@/components/domain-views/productengineering/dashboard-adapter";
import { RoadmapAdapter } from "@/components/domain-views/productengineering/roadmap-adapter";
import { FeaturesAdapter } from "@/components/domain-views/productengineering/features-adapter";
import { SprintsAdapter } from "@/components/domain-views/productengineering/sprints-adapter";
import { DeploymentsAdapter } from "@/components/domain-views/productengineering/deployments-adapter";
import { CodeReviewsAdapter } from "@/components/domain-views/productengineering/code-reviews-adapter";
import { RevOpsDashboardAdapter } from "@/components/domain-views/revops/dashboard-adapter";
import { RevOpsPipelineAdapter } from "@/components/domain-views/revops/pipeline-adapter";
import { RevOpsForecastAdapter } from "@/components/domain-views/revops/forecast-adapter";
import { RevOpsQuotaAdapter } from "@/components/domain-views/revops/quota-adapter";
import { RevOpsHealthAdapter } from "@/components/domain-views/revops/health-adapter";
import { RevOpsTerritoriesAdapter } from "@/components/domain-views/revops/territories-adapter";
import { RevOpsAnalyticsAdapter } from "@/components/domain-views/revops/analytics-adapter";
import { SupportDashboardAdapter } from "@/components/domain-views/support/dashboard-adapter";
import { SupportTicketsAdapter } from "@/components/domain-views/support/tickets-adapter";
import { SupportCustomersAdapter } from "@/components/domain-views/support/customers-adapter";
import { SupportKnowledgeAdapter } from "@/components/domain-views/support/knowledge-adapter";
import { SupportSlaTrackerAdapter } from "@/components/domain-views/support/sla-tracker-adapter";
import { SupportSatisfactionAdapter } from "@/components/domain-views/support/satisfaction-adapter";
import { SupportAnalyticsAdapter } from "@/components/domain-views/support/analytics-adapter";
import { ContentDashboardAdapter } from "@/components/domain-views/content/dashboard-adapter";
import { ContentArticlesAdapter } from "@/components/domain-views/content/articles-adapter";
import { PersonalDashboardAdapter } from "@/components/domain-views/personal/dashboard-adapter";
import { PersonalTasksAdapter } from "@/components/domain-views/personal/tasks-adapter";
import { HrDashboardAdapter } from "@/components/domain-views/humanresources/dashboard-adapter";
import { HrEmployeesAdapter } from "@/components/domain-views/humanresources/employees-adapter";
import { HrPositionsAdapter } from "@/components/domain-views/humanresources/positions-adapter";
import { LegalDashboardAdapter } from "@/components/domain-views/legal/dashboard-adapter";
import { LegalContractsAdapter } from "@/components/domain-views/legal/contracts-adapter";
import { LegalComplianceAdapter } from "@/components/domain-views/legal/compliance-adapter";
import { LegalRegulatoryAdapter } from "@/components/domain-views/legal/regulatory-adapter";
import { ProductDashboardAdapter } from "@/components/domain-views/product/dashboard-adapter";
import { ProductRoadmapAdapter } from "@/components/domain-views/product/roadmap-adapter";
import { ProductFeaturesAdapter } from "@/components/domain-views/product/features-adapter";
import { ProductReleasesAdapter } from "@/components/domain-views/product/releases-adapter";
import { ProductFeedbackAdapter } from "@/components/domain-views/product/feedback-adapter";
import { OperationsDashboardAdapter } from "@/components/domain-views/operations/dashboard-adapter";
import { OperationsProjectsAdapter } from "@/components/domain-views/operations/projects-adapter";
import { OperationsSlaAdapter } from "@/components/domain-views/operations/sla-adapter";
import { OperationsResourcesAdapter } from "@/components/domain-views/operations/resources-adapter";
import { OperationsScheduleAdapter } from "@/components/domain-views/operations/schedule-adapter";
import { CampaignsDashboardAdapter } from "@/components/domain-views/campaigns/dashboard-adapter";
import { CampaignsActiveAdapter } from "@/components/domain-views/campaigns/active-campaigns-adapter";
import { CampaignsBuilderAdapter } from "@/components/domain-views/campaigns/campaign-builder-adapter";
import { CampaignsContentAdapter } from "@/components/domain-views/campaigns/content-library-adapter";
import { CampaignsEmailAdapter } from "@/components/domain-views/campaigns/email-adapter";
import { CampaignsSocialAdapter } from "@/components/domain-views/campaigns/social-adapter";
import { CampaignsFormsAdapter } from "@/components/domain-views/campaigns/forms-adapter";
import { CampaignsAttributionAdapter } from "@/components/domain-views/campaigns/attribution-adapter";
import { CampaignsPerformanceAdapter } from "@/components/domain-views/campaigns/performance-adapter";
import { KnowledgeDashboardAdapter } from "@/components/domain-views/knowledge-management/dashboard-adapter";
import { KnowledgeHubAdapter } from "@/components/domain-views/knowledge-management/knowledge-hub-adapter";
import { KnowledgeArticlesAdapter } from "@/components/domain-views/knowledge-management/articles-adapter";
import { KnowledgeDocumentsAdapter } from "@/components/domain-views/knowledge-management/documents-adapter";
import { KnowledgePoliciesAdapter } from "@/components/domain-views/knowledge-management/policies-adapter";
import { KnowledgeProceduresAdapter } from "@/components/domain-views/knowledge-management/procedures-adapter";
import { BiDashboardAdapter } from "@/components/domain-views/business-intelligence/dashboard-adapter";
import { BiDataSourcesAdapter } from "@/components/domain-views/business-intelligence/data-sources-adapter";
import { BiMetricsAdapter } from "@/components/domain-views/business-intelligence/metrics-adapter";
import { BiAnalyticsAdapter } from "@/components/domain-views/business-intelligence/analytics-adapter";
import { OpsDashboardAdapter } from "@/components/domain-views/ops/dashboard-adapter";
import { OpsSystemsAdapter } from "@/components/domain-views/ops/systems-adapter";
import { OpsIncidentsAdapter } from "@/components/domain-views/ops/incidents-adapter";
import { OpsSecurityAdapter } from "@/components/domain-views/ops/security-adapter";
import { OpsDevicesAdapter } from "@/components/domain-views/ops/devices-adapter";
import { OpsNetworkAdapter } from "@/components/domain-views/ops/network-adapter";
import { OpsCertificatesAdapter } from "@/components/domain-views/ops/certificates-adapter";
import { OpsLicensesAdapter } from "@/components/domain-views/ops/licenses-adapter";
import { OpsSoftwareAdapter } from "@/components/domain-views/ops/software-adapter";
import { OpsAccessAdapter } from "@/components/domain-views/ops/access-adapter";
import { OpsVendorsAdapter } from "@/components/domain-views/ops/vendors-adapter";
import { OpsRequestsAdapter } from "@/components/domain-views/ops/requests-adapter";
import { OpsAuditsAdapter } from "@/components/domain-views/ops/audits-adapter";
import { OpsDataFlowAdapter } from "@/components/domain-views/ops/data-flow-adapter";
import { OpsAnalyticsAdapter } from "@/components/domain-views/ops/analytics-adapter";
import { BrandstoreContentAdapter } from "@/components/domain-views/brandstore/content-library-adapter";
import { BrandstoreAssetsAdapter } from "@/components/domain-views/brandstore/assets-adapter";
import { BrandstoreCampaignsAdapter } from "@/components/domain-views/brandstore/campaigns-adapter";
import { FounderStrategicHubAdapter } from "@/components/domain-views/founder/strategic-hub-adapter";
import { FounderStrategyLeadershipAdapter } from "@/components/domain-views/founder/strategy-leadership-adapter";
import { FounderStrategicPrioritiesAdapter } from "@/components/domain-views/founder/strategic-priorities-adapter";
import { FounderCommandCenterAdapter } from "@/components/domain-views/founder/command-center-adapter";
import { FounderMetricsAdapter } from "@/components/domain-views/founder/metrics-adapter";
import { BookOfRecordsProjectsAdapter } from "@/components/domain-views/book-of-records/projects-adapter";
import { TasDashboardAdapter } from "@/components/domain-views/technical-account-success/dashboard-adapter";
import { TasAccountsAdapter } from "@/components/domain-views/technical-account-success/accounts-adapter";
import { TasTasksAdapter } from "@/components/domain-views/technical-account-success/tasks-adapter";
import { AtRiskAdapter } from "@/components/domain-views/account-success/at-risk-adapter";
import { RenewalsAdapter } from "@/components/domain-views/account-success/renewals-adapter";
import { AccountHealthAdapter } from "@/components/domain-views/account-success/account-health-adapter";
import { SuccessPlansAdapter } from "@/components/domain-views/account-success/success-plans-adapter";
import { RiskRegisterAdapter } from "@/components/domain-views/account-success/risk-register-adapter";
import { EngagementLogAdapter } from "@/components/domain-views/account-success/engagement-log-adapter";
import { MeetingsAdapter } from "@/components/domain-views/account-success/meetings-adapter";
import { CalendarAdapter } from "@/components/domain-views/account-success/calendar-adapter";
import { CsTodayAdapter } from "@/components/domain-views/account-success/cs-today-adapter";
import { ContactsAdapter } from "@/components/domain-views/account-success/contacts-adapter";
import { TasksAdapter } from "@/components/domain-views/account-success/tasks-adapter";
import { InitiativesAdapter } from "@/components/domain-views/account-success/initiatives-adapter";
import { StrategicObjectivesAdapter } from "@/components/domain-views/account-success/strategic-objectives-adapter";
import { StakeholderOutcomesAdapter } from "@/components/domain-views/account-success/stakeholder-outcomes-adapter";
import { RiskMatrixAdapter } from "@/components/domain-views/account-success/risk-matrix-adapter";
import { InsightsAdapter } from "@/components/domain-views/account-success/insights-adapter";
import { DashboardAdapter } from "@/components/domain-views/account-success/dashboard-adapter";
import { AccountsAdapter } from "@/components/domain-views/account-success/accounts-adapter";
import { AccountMasterAdapter } from "@/components/domain-views/account-success/account-master-adapter";
import { ProjectsAdapter } from "@/components/domain-views/account-success/projects-adapter";
import { DocumentsAdapter } from "@/components/domain-views/account-success/documents-adapter";
import { AccountTeamAdapter } from "@/components/domain-views/account-success/account-team-adapter";
import { PeopleTeamAdapter } from "@/components/domain-views/account-success/people-team-adapter";
import { IntelligenceCenterAdapter } from "@/components/domain-views/account-success/intelligence-center-adapter";
import { BusinessContextAdapter } from "@/components/domain-views/account-success/business-context-adapter";
import { StrategicAccountSuccessAdapter } from "@/components/domain-views/account-success/strategic-account-success-adapter";
import { CompanyGrowthAdapter } from "@/components/domain-views/account-success/company-growth-adapter";
import { ValueStreamsAdapter } from "@/components/domain-views/account-success/value-streams-adapter";
import { CsAccountsHubAdapter } from "@/components/domain-views/account-success/cs-accounts-hub-adapter";
import { CsAccountDetailAdapter } from "@/components/domain-views/account-success/cs-account-detail-adapter";
import { TaskManagerAdapter } from "@/components/domain-views/account-success/task-manager-adapter";
import { synthesisEntitiesForView } from "@/components/projections/domain-view-shell";
import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";
import { DONOR_RUNTIME_ADAPTER_IDS } from "@/lib/projection-registry/adapter-contract";
import { projectionEntityPlural } from "@/lib/hooks/use-hydrate-projection";
import { getProjection } from "@/lib/projection-registry/registry";
import { resolveProjectionFromHost } from "@/lib/projection-registry/hosts";
import {
  ACCOUNT_SUCCESS_AUDIT_EXTRAS,
  ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS,
  ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS,
  ACCOUNT_SUCCESS_VIEW_DISPOSITIONS,
  REVIEWED_ACCOUNT_SUCCESS_VIEW_IDS,
  REVIEWED_SALES_VIEW_IDS,
  SALES_DONOR_RUNTIME_BINDINGS,
  SALES_VIEW_DISPOSITIONS,
  SALES_CAPABILITY_DISPOSITIONS,
  REVIEWED_MARKETING_VIEW_IDS,
  MARKETING_DONOR_RUNTIME_BINDINGS,
  MARKETING_VIEW_DISPOSITIONS,
  REVIEWED_FINANCE_VIEW_IDS,
  FINANCE_DONOR_RUNTIME_BINDINGS,
  FINANCE_VIEW_DISPOSITIONS,
  FINANCE_CAPABILITY_DISPOSITIONS,
  REVIEWED_PRODUCT_ENGINEERING_VIEW_IDS,
  PRODUCT_ENGINEERING_DONOR_RUNTIME_BINDINGS,
  PRODUCT_ENGINEERING_VIEW_DISPOSITIONS,
  PRODUCT_ENGINEERING_CAPABILITY_DISPOSITIONS,
  REVIEWED_REVOPS_VIEW_IDS,
  REVOPS_DONOR_RUNTIME_BINDINGS,
  REVOPS_VIEW_DISPOSITIONS,
  REVOPS_CAPABILITY_DISPOSITIONS,
  REVIEWED_SUPPORT_VIEW_IDS,
  SUPPORT_DONOR_RUNTIME_BINDINGS,
  SUPPORT_VIEW_DISPOSITIONS,
  SUPPORT_CAPABILITY_DISPOSITIONS,
  SERVICE_VIEW_DISPOSITIONS,
  SERVICE_CAPABILITY_DISPOSITIONS,
  REVIEWED_CONTENT_VIEW_IDS,
  CONTENT_DONOR_RUNTIME_BINDINGS,
  CONTENT_VIEW_DISPOSITIONS,
  CONTENT_CAPABILITY_DISPOSITIONS,
  REVIEWED_PERSONAL_VIEW_IDS,
  PERSONAL_DONOR_RUNTIME_BINDINGS,
  PERSONAL_VIEW_DISPOSITIONS,
  PERSONAL_CAPABILITY_DISPOSITIONS,
  REVIEWED_HUMANRESOURCES_VIEW_IDS,
  HUMANRESOURCES_DONOR_RUNTIME_BINDINGS,
  HUMANRESOURCES_VIEW_DISPOSITIONS,
  HUMANRESOURCES_CAPABILITY_DISPOSITIONS,
  REVIEWED_LEGAL_VIEW_IDS,
  LEGAL_DONOR_RUNTIME_BINDINGS,
  LEGAL_VIEW_DISPOSITIONS,
  LEGAL_CAPABILITY_DISPOSITIONS,
  REVIEWED_PRODUCT_VIEW_IDS,
  PRODUCT_DONOR_RUNTIME_BINDINGS,
  PRODUCT_VIEW_DISPOSITIONS,
  PRODUCT_CAPABILITY_DISPOSITIONS,
  REVIEWED_OPERATIONS_VIEW_IDS,
  OPERATIONS_DONOR_RUNTIME_BINDINGS,
  OPERATIONS_VIEW_DISPOSITIONS,
  OPERATIONS_CAPABILITY_DISPOSITIONS,
  BUSINESSOPS_VIEW_DISPOSITIONS,
  BUSINESSOPS_CAPABILITY_DISPOSITIONS,
  REVIEWED_CAMPAIGNS_VIEW_IDS,
  CAMPAIGNS_DONOR_RUNTIME_BINDINGS,
  CAMPAIGNS_VIEW_DISPOSITIONS,
  CAMPAIGNS_CAPABILITY_DISPOSITIONS,
  REVIEWED_KNOWLEDGE_MANAGEMENT_VIEW_IDS,
  KNOWLEDGE_MANAGEMENT_DONOR_RUNTIME_BINDINGS,
  KNOWLEDGE_MANAGEMENT_VIEW_DISPOSITIONS,
  KNOWLEDGE_MANAGEMENT_CAPABILITY_DISPOSITIONS,
  REVIEWED_BUSINESS_INTELLIGENCE_VIEW_IDS,
  BUSINESS_INTELLIGENCE_DONOR_RUNTIME_BINDINGS,
  BUSINESS_INTELLIGENCE_VIEW_DISPOSITIONS,
  BUSINESS_INTELLIGENCE_CAPABILITY_DISPOSITIONS,
  REVIEWED_OPS_VIEW_IDS,
  OPS_DONOR_RUNTIME_BINDINGS,
  OPS_VIEW_DISPOSITIONS,
  OPS_CAPABILITY_DISPOSITIONS,
  REVIEWED_BRANDSTORE_VIEW_IDS,
  BRANDSTORE_DONOR_RUNTIME_BINDINGS,
  BRANDSTORE_VIEW_DISPOSITIONS,
  BRANDSTORE_CAPABILITY_DISPOSITIONS,
  REVIEWED_FOUNDER_VIEW_IDS,
  FOUNDER_DONOR_RUNTIME_BINDINGS,
  FOUNDER_VIEW_DISPOSITIONS,
  FOUNDER_CAPABILITY_DISPOSITIONS,
  FOUNDEROPS_VIEW_DISPOSITIONS,
  FOUNDEROPS_CAPABILITY_DISPOSITIONS,
  REVIEWED_BOOK_OF_RECORDS_VIEW_IDS,
  BOOK_OF_RECORDS_DONOR_RUNTIME_BINDINGS,
  BOOK_OF_RECORDS_VIEW_DISPOSITIONS,
  BOOK_OF_RECORDS_CAPABILITY_DISPOSITIONS,
  ORGMEMORY_VIEW_DISPOSITIONS,
  ORGMEMORY_CAPABILITY_DISPOSITIONS,
  REVIEWED_TECHNICAL_ACCOUNT_SUCCESS_VIEW_IDS,
  TECHNICAL_ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS,
  TECHNICAL_ACCOUNT_SUCCESS_VIEW_DISPOSITIONS,
  TECHNICAL_ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS,
  MARKETING_CAPABILITY_DISPOSITIONS,
  compileDonorRuntimeBindings,
  donorRuntimeBindingKey,
  getDonorRuntimeBinding,
} from "@/lib/projection-registry/view-bindings";

const provenance: AuthorizedWorkbenchProvenance = {
  spine_read_at: "2026-08-09T08:00:00.000Z",
  knowledge_read_at: "2026-08-09T08:00:00.000Z",
  signals_read_at: "2026-08-09T08:00:00.000Z",
  composed_at: "2026-08-09T08:00:01.000Z",
  projection_version: "projection.v1",
  source_tenants: ["tenant-1"],
  entity_counts: { opportunity: 2 },
  signal_counts: { opportunity: 1 },
  knowledge_topics: 0,
  compose_duration_ms: 12,
  cache_hits: [],
  cache_misses: [],
};

function entity(
  id: string,
  name: string,
  metadata: Record<string, unknown>
): AuthorizedSpineEntity {
  return {
    id,
    entity_type: "opportunity",
    name,
    status: typeof metadata.stage === "string" ? metadata.stage : undefined,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  };
}

const opportunities = [
  entity("opp-1", "Acme renewal", {
    stage: "proposal",
    amount: 120000,
    currency: "USD",
    probability: 65,
    owner: "Maya",
    accountName: "Acme",
  }),
  entity("opp-2", "Globex expansion", {
    stage: "negotiation",
    amount: 450000,
    currency: "USD",
    probability: 85,
    owner: "Lee",
    accountName: "Globex",
  }),
];

const signal: AuthorizedSignal = {
  id: "signal-1",
  type: "engagement",
  severity: "high",
  entity_id: "opp-1",
  entity_type: "opportunity",
  title: "Champion engagement dropped",
  description: "No verified champion interaction in eight days.",
  data: {},
  created_at: "2026-08-09T07:50:00.000Z",
  acknowledged: false,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("explicit donor runtime bindings", () => {
  it("binds the complete accepted set to an exact pinned adapter", () => {
    const expected = REVIEWED_SALES_VIEW_IDS.map((viewId) => ({
      projectionId: "sales" as const,
      viewId,
    }));
    const compiled = compileDonorRuntimeBindings(SALES_DONOR_RUNTIME_BINDINGS, expected);
    expect([...compiled.keys()]).toEqual(expected.map(donorRuntimeBindingKey));
    expect(Object.keys(DONOR_ADAPTER_COMPONENTS)).toEqual([...DONOR_RUNTIME_ADAPTER_IDS]);
    expect(compiled.get("sales/pipeline")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "board",
        viewEntity: "opportunity",
        donor: expect.objectContaining({ commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb" }),
        receivingAdapter: "sales.pipeline",
      })
    );
    expect(compiled.get("sales/deals")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "table",
        viewEntity: "deal",
        receivingAdapter: "sales.deals",
      })
    );
    expect(compiled.get("sales/contacts")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "table",
        viewEntity: "contact",
        receivingAdapter: "sales.contacts",
      })
    );
    expect(compiled.get("sales/activities")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "feed",
        viewEntity: "activity",
        receivingAdapter: "sales.activities",
      })
    );
    expect(compiled.get("sales/sequences")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "table",
        viewEntity: "sequence",
        receivingAdapter: "sales.sequences",
      })
    );
    expect(compiled.get("sales/dashboard")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "pipeline_metric",
        receivingAdapter: "sales.dashboard",
      })
    );
    expect(compiled.get("sales/accounts")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "table",
        viewEntity: "account",
        receivingAdapter: "sales.accounts",
      })
    );
    expect(compiled.get("sales/clients")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "table",
        viewEntity: "account",
        receivingAdapter: "sales.clients",
      })
    );
    expect(compiled.get("sales/client-detail")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "account",
        receivingAdapter: "sales.client-detail",
      })
    );
    expect(compiled.get("sales/analytics")).toEqual(
      expect.objectContaining({
        host: "sales.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "sales_metric",
        receivingAdapter: "sales.analytics",
      })
    );

    const marketingExpected = REVIEWED_MARKETING_VIEW_IDS.map((viewId) => ({
      projectionId: "marketing" as const,
      viewId,
    }));
    const marketingCompiled = compileDonorRuntimeBindings(
      MARKETING_DONOR_RUNTIME_BINDINGS,
      marketingExpected
    );
    expect([...marketingCompiled.keys()]).toEqual(marketingExpected.map(donorRuntimeBindingKey));
    expect(marketingCompiled.get("marketing/dashboard")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "marketing_metric",
        receivingAdapter: "marketing.dashboard",
      })
    );
    expect(marketingCompiled.get("marketing/campaigns")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "board",
        viewEntity: "campaign",
        receivingAdapter: "marketing.campaigns",
      })
    );
    expect(marketingCompiled.get("marketing/leads")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "table",
        viewEntity: "lead",
        receivingAdapter: "marketing.leads",
      })
    );
    expect(marketingCompiled.get("marketing/forms")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "table",
        viewEntity: "form",
        receivingAdapter: "marketing.forms",
      })
    );
    expect(marketingCompiled.get("marketing/email-studio")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "email_campaign",
        receivingAdapter: "marketing.email-studio",
      })
    );
    expect(marketingCompiled.get("marketing/content")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "table",
        viewEntity: "content_asset",
        receivingAdapter: "marketing.content",
      })
    );
    expect(marketingCompiled.get("marketing/social")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "social_metric",
        receivingAdapter: "marketing.social",
      })
    );
    expect(marketingCompiled.get("marketing/website")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "web_metric",
        receivingAdapter: "marketing.website",
      })
    );
    expect(marketingCompiled.get("marketing/attribution")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "attribution_metric",
        receivingAdapter: "marketing.attribution",
      })
    );
    expect(marketingCompiled.get("marketing/analytics")).toEqual(
      expect.objectContaining({
        host: "marketing.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "marketing_metric",
        receivingAdapter: "marketing.analytics",
      })
    );
    expect(getDonorRuntimeBinding("marketing", "audiences")).toBeNull();

    const financeExpected = REVIEWED_FINANCE_VIEW_IDS.map((viewId) => ({
      projectionId: "finance" as const,
      viewId,
    }));
    const financeCompiled = compileDonorRuntimeBindings(
      FINANCE_DONOR_RUNTIME_BINDINGS,
      financeExpected
    );
    expect([...financeCompiled.keys()]).toEqual(financeExpected.map(donorRuntimeBindingKey));
    expect(financeCompiled.get("finance/dashboard")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "revenue_metric",
        receivingAdapter: "finance.dashboard",
      })
    );
    expect(financeCompiled.get("finance/revenue")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "revenue_metric",
        receivingAdapter: "finance.revenue",
      })
    );
    expect(financeCompiled.get("finance/expenses")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "table",
        viewEntity: "expense",
        receivingAdapter: "finance.expenses",
      })
    );
    expect(financeCompiled.get("finance/invoices")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "table",
        viewEntity: "invoice",
        receivingAdapter: "finance.invoices",
      })
    );
    expect(financeCompiled.get("finance/invoice-approvals")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "table",
        viewEntity: "invoice",
        receivingAdapter: "finance.invoice-approvals",
      })
    );
    expect(financeCompiled.get("finance/budgets")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "budget",
        receivingAdapter: "finance.budgets",
      })
    );
    expect(financeCompiled.get("finance/forecasting")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "forecast",
        receivingAdapter: "finance.forecasting",
      })
    );
    expect(financeCompiled.get("finance/reports")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "financial_report",
        receivingAdapter: "finance.reports",
      })
    );
    expect(financeCompiled.get("finance/payroll")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "table",
        viewEntity: "payroll",
        receivingAdapter: "finance.payroll",
      })
    );
    expect(financeCompiled.get("finance/banking")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "bank_account",
        receivingAdapter: "finance.banking",
      })
    );
    expect(financeCompiled.get("finance/tax")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "table",
        viewEntity: "tax_record",
        receivingAdapter: "finance.tax",
      })
    );
    expect(financeCompiled.get("finance/compliance")).toEqual(
      expect.objectContaining({
        host: "finance.spineworkspace.com",
        viewKind: "table",
        viewEntity: "compliance_record",
        receivingAdapter: "finance.compliance",
      })
    );
    expect(getDonorRuntimeBinding("finance", "subscriptions")).toBeNull();

    const productEngineeringExpected = REVIEWED_PRODUCT_ENGINEERING_VIEW_IDS.map((viewId) => ({
      projectionId: "productengineering" as const,
      viewId,
    }));
    const productEngineeringCompiled = compileDonorRuntimeBindings(
      PRODUCT_ENGINEERING_DONOR_RUNTIME_BINDINGS,
      productEngineeringExpected
    );
    expect([...productEngineeringCompiled.keys()]).toEqual(
      productEngineeringExpected.map(donorRuntimeBindingKey)
    );
    expect(productEngineeringCompiled.get("productengineering/dashboard")).toEqual(
      expect.objectContaining({
        host: "productengineering.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "engineering_metric",
        receivingAdapter: "productengineering.dashboard",
      })
    );
    expect(productEngineeringCompiled.get("productengineering/roadmap")).toEqual(
      expect.objectContaining({
        host: "productengineering.spineworkspace.com",
        viewKind: "board",
        viewEntity: "feature",
        receivingAdapter: "productengineering.roadmap",
      })
    );
    expect(productEngineeringCompiled.get("productengineering/features")).toEqual(
      expect.objectContaining({
        host: "productengineering.spineworkspace.com",
        viewKind: "table",
        viewEntity: "feature",
        receivingAdapter: "productengineering.features",
      })
    );
    expect(productEngineeringCompiled.get("productengineering/sprints")).toEqual(
      expect.objectContaining({
        host: "productengineering.spineworkspace.com",
        viewKind: "board",
        viewEntity: "sprint",
        receivingAdapter: "productengineering.sprints",
      })
    );
    expect(productEngineeringCompiled.get("productengineering/deployments")).toEqual(
      expect.objectContaining({
        host: "productengineering.spineworkspace.com",
        viewKind: "table",
        viewEntity: "deployment",
        receivingAdapter: "productengineering.deployments",
      })
    );
    expect(productEngineeringCompiled.get("productengineering/code-reviews")).toEqual(
      expect.objectContaining({
        host: "productengineering.spineworkspace.com",
        viewKind: "board",
        viewEntity: "code_review",
        receivingAdapter: "productengineering.code-reviews",
      })
    );
    expect(getDonorRuntimeBinding("productengineering", "releases")).toBeNull();
    expect(getDonorRuntimeBinding("productengineering", "adoption")).toBeNull();
    expect(getDonorRuntimeBinding("productengineering", "feedback")).toBeNull();

    const revopsExpected = REVIEWED_REVOPS_VIEW_IDS.map((viewId) => ({
      projectionId: "revops" as const,
      viewId,
    }));
    const revopsCompiled = compileDonorRuntimeBindings(
      REVOPS_DONOR_RUNTIME_BINDINGS,
      revopsExpected
    );
    expect([...revopsCompiled.keys()]).toEqual(revopsExpected.map(donorRuntimeBindingKey));
    expect(revopsCompiled.get("revops/dashboard")).toEqual(
      expect.objectContaining({
        host: "revops.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "deal",
        receivingAdapter: "revops.dashboard",
      })
    );
    expect(revopsCompiled.get("revops/pipeline")).toEqual(
      expect.objectContaining({
        host: "revops.spineworkspace.com",
        viewKind: "table",
        viewEntity: "deal",
        receivingAdapter: "revops.pipeline",
      })
    );
    expect(revopsCompiled.get("revops/forecast")).toEqual(
      expect.objectContaining({
        host: "revops.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "forecast",
        receivingAdapter: "revops.forecast",
      })
    );
    expect(revopsCompiled.get("revops/quota")).toEqual(
      expect.objectContaining({
        host: "revops.spineworkspace.com",
        viewKind: "table",
        viewEntity: "quota",
        receivingAdapter: "revops.quota",
      })
    );
    expect(revopsCompiled.get("revops/health")).toEqual(
      expect.objectContaining({
        host: "revops.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "deal",
        receivingAdapter: "revops.health",
      })
    );
    expect(revopsCompiled.get("revops/territories")).toEqual(
      expect.objectContaining({
        host: "revops.spineworkspace.com",
        viewKind: "table",
        viewEntity: "territory",
        receivingAdapter: "revops.territories",
      })
    );
    expect(revopsCompiled.get("revops/analytics")).toEqual(
      expect.objectContaining({
        host: "revops.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "revops_metric",
        receivingAdapter: "revops.analytics",
      })
    );
    expect(getDonorRuntimeBinding("revops", "handoff")).toBeNull();
    expect(getDonorRuntimeBinding("revops", "attribution")).toBeNull();

    const supportExpected = REVIEWED_SUPPORT_VIEW_IDS.map((viewId) => ({
      projectionId: "support" as const,
      viewId,
    }));
    const supportCompiled = compileDonorRuntimeBindings(
      SUPPORT_DONOR_RUNTIME_BINDINGS,
      supportExpected
    );
    expect([...supportCompiled.keys()]).toEqual(supportExpected.map(donorRuntimeBindingKey));
    expect(supportCompiled.get("support/dashboard")).toEqual(
      expect.objectContaining({
        host: "support.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "support_metric",
        receivingAdapter: "support.dashboard",
      })
    );
    expect(supportCompiled.get("support/tickets")).toEqual(
      expect.objectContaining({
        host: "support.spineworkspace.com",
        viewKind: "table",
        viewEntity: "ticket",
        receivingAdapter: "support.tickets",
      })
    );
    expect(supportCompiled.get("support/customers")).toEqual(
      expect.objectContaining({
        host: "support.spineworkspace.com",
        viewKind: "table",
        viewEntity: "customer",
        receivingAdapter: "support.customers",
      })
    );
    expect(supportCompiled.get("support/knowledge")).toEqual(
      expect.objectContaining({
        host: "support.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "article",
        receivingAdapter: "support.knowledge",
      })
    );
    expect(supportCompiled.get("support/sla-tracker")).toEqual(
      expect.objectContaining({
        host: "support.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "sla_metric",
        receivingAdapter: "support.sla-tracker",
      })
    );
    expect(supportCompiled.get("support/satisfaction")).toEqual(
      expect.objectContaining({
        host: "support.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "csat_metric",
        receivingAdapter: "support.satisfaction",
      })
    );
    expect(supportCompiled.get("support/analytics")).toEqual(
      expect.objectContaining({
        host: "support.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "support_metric",
        receivingAdapter: "support.analytics",
      })
    );
    expect(getDonorRuntimeBinding("support", "escalations")).toBeNull();
    expect(getDonorRuntimeBinding("support", "csat")).toBeNull();
    expect(getDonorRuntimeBinding("support", "sla")).toBeNull();
    expect(getDonorRuntimeBinding("support", "sessions")).toBeNull();
    expect(getDonorRuntimeBinding("service", "dashboard")).toBeNull();
    expect(getDonorRuntimeBinding("service", "tickets")).toBeNull();

    const contentExpected = REVIEWED_CONTENT_VIEW_IDS.map((viewId) => ({
      projectionId: "content" as const,
      viewId,
    }));
    const contentCompiled = compileDonorRuntimeBindings(
      CONTENT_DONOR_RUNTIME_BINDINGS,
      contentExpected
    );
    expect([...contentCompiled.keys()]).toEqual(contentExpected.map(donorRuntimeBindingKey));
    expect(contentCompiled.get("content/dashboard")).toEqual(
      expect.objectContaining({
        host: "content.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "content_metric",
        receivingAdapter: "content.dashboard",
      })
    );
    expect(contentCompiled.get("content/articles")).toEqual(
      expect.objectContaining({
        host: "content.spineworkspace.com",
        viewKind: "table",
        viewEntity: "article",
        receivingAdapter: "content.articles",
      })
    );
    expect(getDonorRuntimeBinding("content", "calendar")).toBeNull();
    expect(getDonorRuntimeBinding("content", "analytics")).toBeNull();
    expect(getDonorRuntimeBinding("content", "drafts")).toBeNull();
    expect(getDonorRuntimeBinding("content", "assets")).toBeNull();
    expect(getDonorRuntimeBinding("content", "distribution")).toBeNull();
    expect(getDonorRuntimeBinding("content", "approvals")).toBeNull();

    const personalExpected = REVIEWED_PERSONAL_VIEW_IDS.map((viewId) => ({
      projectionId: "personal" as const,
      viewId,
    }));
    const personalCompiled = compileDonorRuntimeBindings(
      PERSONAL_DONOR_RUNTIME_BINDINGS,
      personalExpected
    );
    expect([...personalCompiled.keys()]).toEqual(personalExpected.map(donorRuntimeBindingKey));
    expect(personalCompiled.get("personal/dashboard")).toEqual(
      expect.objectContaining({
        host: "personal.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "personal_metric",
        receivingAdapter: "personal.dashboard",
      })
    );
    expect(personalCompiled.get("personal/tasks")).toEqual(
      expect.objectContaining({
        host: "personal.spineworkspace.com",
        viewKind: "board",
        viewEntity: "task",
        receivingAdapter: "personal.tasks",
      })
    );
    expect(getDonorRuntimeBinding("personal", "notes")).toBeNull();
    expect(getDonorRuntimeBinding("personal", "calendar")).toBeNull();
    expect(getDonorRuntimeBinding("personal", "focus")).toBeNull();

    const humanresourcesExpected = REVIEWED_HUMANRESOURCES_VIEW_IDS.map((viewId) => ({
      projectionId: "humanresources" as const,
      viewId,
    }));
    const humanresourcesCompiled = compileDonorRuntimeBindings(
      HUMANRESOURCES_DONOR_RUNTIME_BINDINGS,
      humanresourcesExpected
    );
    expect([...humanresourcesCompiled.keys()]).toEqual(
      humanresourcesExpected.map(donorRuntimeBindingKey)
    );
    expect(humanresourcesCompiled.get("humanresources/dashboard")).toEqual(
      expect.objectContaining({
        host: "humanresources.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "hr_metric",
        receivingAdapter: "humanresources.dashboard",
      })
    );
    expect(humanresourcesCompiled.get("humanresources/employees")).toEqual(
      expect.objectContaining({
        host: "humanresources.spineworkspace.com",
        viewKind: "table",
        viewEntity: "employee",
        receivingAdapter: "humanresources.employees",
      })
    );
    expect(humanresourcesCompiled.get("humanresources/positions")).toEqual(
      expect.objectContaining({
        host: "humanresources.spineworkspace.com",
        viewKind: "board",
        viewEntity: "position",
        receivingAdapter: "humanresources.positions",
      })
    );
    expect(getDonorRuntimeBinding("humanresources", "benefits")).toBeNull();
    expect(getDonorRuntimeBinding("humanresources", "payroll")).toBeNull();

    const legalExpected = REVIEWED_LEGAL_VIEW_IDS.map((viewId) => ({
      projectionId: "legal" as const,
      viewId,
    }));
    const legalCompiled = compileDonorRuntimeBindings(LEGAL_DONOR_RUNTIME_BINDINGS, legalExpected);
    expect([...legalCompiled.keys()]).toEqual(legalExpected.map(donorRuntimeBindingKey));
    expect(legalCompiled.get("legal/dashboard")).toEqual(
      expect.objectContaining({
        host: "legal.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "contract",
        receivingAdapter: "legal.dashboard",
      })
    );
    expect(legalCompiled.get("legal/contracts")).toEqual(
      expect.objectContaining({
        host: "legal.spineworkspace.com",
        viewKind: "table",
        viewEntity: "contract",
        receivingAdapter: "legal.contracts",
      })
    );
    expect(legalCompiled.get("legal/compliance")).toEqual(
      expect.objectContaining({
        host: "legal.spineworkspace.com",
        viewKind: "table",
        viewEntity: "compliance",
        receivingAdapter: "legal.compliance",
      })
    );
    expect(legalCompiled.get("legal/regulatory")).toEqual(
      expect.objectContaining({
        host: "legal.spineworkspace.com",
        viewKind: "table",
        viewEntity: "regulation",
        receivingAdapter: "legal.regulatory",
      })
    );
    expect(getDonorRuntimeBinding("legal", "risk")).toBeNull();
    expect(getDonorRuntimeBinding("legal", "ip-portfolio")).toBeNull();
    expect(getDonorRuntimeBinding("legal", "disputes")).toBeNull();
    expect(getDonorRuntimeBinding("legal", "audits")).toBeNull();

    const productExpected = REVIEWED_PRODUCT_VIEW_IDS.map((viewId) => ({
      projectionId: "product" as const,
      viewId,
    }));
    const productCompiled = compileDonorRuntimeBindings(
      PRODUCT_DONOR_RUNTIME_BINDINGS,
      productExpected
    );
    expect([...productCompiled.keys()]).toEqual(productExpected.map(donorRuntimeBindingKey));
    expect(productCompiled.get("product/dashboard")).toEqual(
      expect.objectContaining({
        host: "product.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "feature",
        receivingAdapter: "product.dashboard",
      })
    );
    expect(productCompiled.get("product/roadmap")).toEqual(
      expect.objectContaining({
        host: "product.spineworkspace.com",
        viewKind: "board",
        viewEntity: "feature",
        receivingAdapter: "product.roadmap",
      })
    );
    expect(productCompiled.get("product/releases")).toEqual(
      expect.objectContaining({
        host: "product.spineworkspace.com",
        viewKind: "table",
        viewEntity: "release",
        receivingAdapter: "product.releases",
      })
    );
    expect(productCompiled.get("product/feedback")).toEqual(
      expect.objectContaining({
        host: "product.spineworkspace.com",
        viewKind: "table",
        viewEntity: "feedback",
        receivingAdapter: "product.feedback",
      })
    );
    expect(getDonorRuntimeBinding("product", "adoption")).toBeNull();

    const operationsExpected = REVIEWED_OPERATIONS_VIEW_IDS.map((viewId) => ({
      projectionId: "operations" as const,
      viewId,
    }));
    const operationsCompiled = compileDonorRuntimeBindings(
      OPERATIONS_DONOR_RUNTIME_BINDINGS,
      operationsExpected
    );
    expect([...operationsCompiled.keys()]).toEqual(operationsExpected.map(donorRuntimeBindingKey));
    expect(operationsCompiled.get("operations/dashboard")).toEqual(
      expect.objectContaining({
        host: "operations.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "project",
        receivingAdapter: "operations.dashboard",
      })
    );
    expect(operationsCompiled.get("operations/sla")).toEqual(
      expect.objectContaining({
        host: "operations.spineworkspace.com",
        viewKind: "table",
        viewEntity: "sla",
        receivingAdapter: "operations.sla",
      })
    );
    expect(operationsCompiled.get("operations/resources")).toEqual(
      expect.objectContaining({
        host: "operations.spineworkspace.com",
        viewKind: "table",
        viewEntity: "resource",
        receivingAdapter: "operations.resources",
      })
    );
    expect(operationsCompiled.get("operations/schedule")).toEqual(
      expect.objectContaining({
        host: "operations.spineworkspace.com",
        viewKind: "calendar",
        viewEntity: "schedule",
        receivingAdapter: "operations.schedule",
      })
    );
    expect(getDonorRuntimeBinding("operations", "utilization")).toBeNull();
    expect(getDonorRuntimeBinding("operations", "exceptions")).toBeNull();
    expect(getDonorRuntimeBinding("operations", "velocity")).toBeNull();
    expect(getDonorRuntimeBinding("operations", "initiatives")).toBeNull();
    for (const viewId of ["dashboard", "projects", "sla", "resources", "schedule"]) {
      expect(getDonorRuntimeBinding("businessops", viewId)).toBeNull();
    }

    const campaignsExpected = REVIEWED_CAMPAIGNS_VIEW_IDS.map((viewId) => ({
      projectionId: "campaigns" as const,
      viewId,
    }));
    const campaignsCompiled = compileDonorRuntimeBindings(
      CAMPAIGNS_DONOR_RUNTIME_BINDINGS,
      campaignsExpected
    );
    expect([...campaignsCompiled.keys()]).toEqual(campaignsExpected.map(donorRuntimeBindingKey));
    expect(campaignsCompiled.get("campaigns/dashboard")).toEqual(
      expect.objectContaining({
        host: "campaigns.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "campaign_metric",
        receivingAdapter: "campaigns.dashboard",
      })
    );
    expect(campaignsCompiled.get("campaigns/active-campaigns")).toEqual(
      expect.objectContaining({
        host: "campaigns.spineworkspace.com",
        viewKind: "board",
        viewEntity: "campaign",
        receivingAdapter: "campaigns.active-campaigns",
      })
    );
    expect(campaignsCompiled.get("campaigns/campaign-builder")).toEqual(
      expect.objectContaining({
        host: "campaigns.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "campaign",
        receivingAdapter: "campaigns.campaign-builder",
      })
    );
    expect(campaignsCompiled.get("campaigns/attribution")).toEqual(
      expect.objectContaining({
        host: "campaigns.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "attribution_metric",
        receivingAdapter: "campaigns.attribution",
      })
    );
    expect(getDonorRuntimeBinding("campaigns", "audience")).toBeNull();
    for (const viewId of [
      "campaigns",
      "content",
      "audiences",
      "experiments",
      "analytics",
      "calendar",
      "assets",
      "approvals",
    ]) {
      expect(getDonorRuntimeBinding("campaigns", viewId)).toBeNull();
    }

    const knowledgeManagementExpected = REVIEWED_KNOWLEDGE_MANAGEMENT_VIEW_IDS.map((viewId) => ({
      projectionId: "knowledge-management" as const,
      viewId,
    }));
    const knowledgeManagementCompiled = compileDonorRuntimeBindings(
      KNOWLEDGE_MANAGEMENT_DONOR_RUNTIME_BINDINGS,
      knowledgeManagementExpected
    );
    expect([...knowledgeManagementCompiled.keys()]).toEqual(
      knowledgeManagementExpected.map(donorRuntimeBindingKey)
    );
    expect(knowledgeManagementCompiled.get("knowledge-management/dashboard")).toEqual(
      expect.objectContaining({
        host: "knowledge-management.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "knowledge_metric",
        receivingAdapter: "knowledge-management.dashboard",
      })
    );
    expect(knowledgeManagementCompiled.get("knowledge-management/knowledge-hub")).toEqual(
      expect.objectContaining({
        host: "knowledge-management.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "article",
        receivingAdapter: "knowledge-management.knowledge-hub",
      })
    );
    expect(knowledgeManagementCompiled.get("knowledge-management/policies")).toEqual(
      expect.objectContaining({
        host: "knowledge-management.spineworkspace.com",
        viewKind: "table",
        viewEntity: "policy",
        receivingAdapter: "knowledge-management.policies",
      })
    );
    expect(getDonorRuntimeBinding("knowledge-management", "taxonomy")).toBeNull();
    for (const viewId of [
      "knowledge-home",
      "knowledge-base",
      "book-of-projects",
      "episodes",
      "decisions",
      "commitments",
      "learnings",
      "facts",
      "doctrine",
      "search",
      "triage",
      "activity",
    ]) {
      expect(getDonorRuntimeBinding("knowledge-management", viewId)).toBeNull();
    }

    const businessIntelligenceExpected = REVIEWED_BUSINESS_INTELLIGENCE_VIEW_IDS.map((viewId) => ({
      projectionId: "business-intelligence" as const,
      viewId,
    }));
    const businessIntelligenceCompiled = compileDonorRuntimeBindings(
      BUSINESS_INTELLIGENCE_DONOR_RUNTIME_BINDINGS,
      businessIntelligenceExpected
    );
    expect([...businessIntelligenceCompiled.keys()]).toEqual(
      businessIntelligenceExpected.map(donorRuntimeBindingKey)
    );
    expect(businessIntelligenceCompiled.get("business-intelligence/dashboard")).toEqual(
      expect.objectContaining({
        host: "business-intelligence.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "bi_metric",
        receivingAdapter: "business-intelligence.dashboard",
      })
    );
    expect(businessIntelligenceCompiled.get("business-intelligence/data-sources")).toEqual(
      expect.objectContaining({
        host: "business-intelligence.spineworkspace.com",
        viewKind: "table",
        viewEntity: "data_source",
        receivingAdapter: "business-intelligence.data-sources",
      })
    );
    expect(businessIntelligenceCompiled.get("business-intelligence/metrics")).toEqual(
      expect.objectContaining({
        host: "business-intelligence.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "kpi",
        receivingAdapter: "business-intelligence.metrics",
      })
    );
    for (const viewId of ["dashboards", "reports", "data-explorer"]) {
      expect(getDonorRuntimeBinding("business-intelligence", viewId)).toBeNull();
    }
    for (const viewId of [
      "command-center",
      "iq-hub",
      "forecast",
      "benchmarks",
      "insights",
      "cohorts",
      "executive-summary",
      "signal-explorer",
    ]) {
      expect(getDonorRuntimeBinding("business-intelligence", viewId)).toBeNull();
    }

    const opsExpected = REVIEWED_OPS_VIEW_IDS.map((viewId) => ({
      projectionId: "ops" as const,
      viewId,
    }));
    const opsCompiled = compileDonorRuntimeBindings(OPS_DONOR_RUNTIME_BINDINGS, opsExpected);
    expect([...opsCompiled.keys()]).toEqual(opsExpected.map(donorRuntimeBindingKey));
    expect(opsCompiled.get("ops/dashboard")).toEqual(
      expect.objectContaining({
        host: "ops.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "ops_metric",
        receivingAdapter: "ops.dashboard",
      })
    );
    expect(opsCompiled.get("ops/systems")).toEqual(
      expect.objectContaining({
        host: "ops.spineworkspace.com",
        viewKind: "table",
        viewEntity: "system",
        receivingAdapter: "ops.systems",
      })
    );
    expect(opsCompiled.get("ops/data-flow")).toEqual(
      expect.objectContaining({
        host: "ops.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "data_flow",
        receivingAdapter: "ops.data-flow",
      })
    );
    for (const viewId of ["runbooks", "on-call"]) {
      expect(getDonorRuntimeBinding("ops", viewId)).toBeNull();
    }
    for (const viewId of [
      "command-center",
      "platform-health",
      "vulnerabilities",
      "admin",
      "settings",
      "deployments",
      "observability",
      "changes",
      "release-control",
    ]) {
      expect(getDonorRuntimeBinding("ops", viewId)).toBeNull();
    }

    const brandstoreExpected = REVIEWED_BRANDSTORE_VIEW_IDS.map((viewId) => ({
      projectionId: "brandstore" as const,
      viewId,
    }));
    const brandstoreCompiled = compileDonorRuntimeBindings(
      BRANDSTORE_DONOR_RUNTIME_BINDINGS,
      brandstoreExpected
    );
    expect([...brandstoreCompiled.keys()]).toEqual(brandstoreExpected.map(donorRuntimeBindingKey));
    expect(brandstoreCompiled.get("brandstore/content-library")).toEqual(
      expect.objectContaining({
        host: "brandstore.spineworkspace.com",
        viewKind: "table",
        viewEntity: "content_asset",
        receivingAdapter: "brandstore.content-library",
      })
    );
    expect(brandstoreCompiled.get("brandstore/campaigns")).toEqual(
      expect.objectContaining({
        host: "brandstore.spineworkspace.com",
        viewKind: "board",
        viewEntity: "campaign",
        receivingAdapter: "brandstore.campaigns",
      })
    );
    for (const viewId of [
      "dashboard",
      "guidelines",
      "templates",
      "design-system",
      "media",
      "reviews",
    ]) {
      expect(getDonorRuntimeBinding("brandstore", viewId)).toBeNull();
    }
    for (const viewId of [
      "brand-home",
      "brand-system",
      "logo-system",
      "colors",
      "typography",
      "asset-library",
      "requests",
      "approvals",
      "usage",
    ]) {
      expect(getDonorRuntimeBinding("brandstore", viewId)).toBeNull();
    }

    const founderExpected = REVIEWED_FOUNDER_VIEW_IDS.map((viewId) => ({
      projectionId: "founder" as const,
      viewId,
    }));
    const founderCompiled = compileDonorRuntimeBindings(
      FOUNDER_DONOR_RUNTIME_BINDINGS,
      founderExpected
    );
    expect([...founderCompiled.keys()]).toEqual(founderExpected.map(donorRuntimeBindingKey));
    expect(founderCompiled.get("founder/strategic-hub")).toEqual(
      expect.objectContaining({
        host: "founder.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "strategic_objective",
        receivingAdapter: "founder.strategic-hub",
      })
    );
    expect(founderCompiled.get("founder/command-center")).toEqual(
      expect.objectContaining({
        host: "founder.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "ops_metric",
        receivingAdapter: "founder.command-center",
      })
    );
    for (const viewId of [
      "company-overview",
      "founder-ops",
      "revenue",
      "pipeline-overview",
      "analytics",
      "agent-activity",
      "cockpit",
      "business-intelligence",
      "operations-center",
      "company-health",
      "decisions",
      "commitments",
      "risks",
      "initiatives",
    ]) {
      expect(getDonorRuntimeBinding("founder", viewId)).toBeNull();
    }
    for (const view of getProjection("founderops").views) {
      expect(getDonorRuntimeBinding("founderops", view.id)).toBeNull();
    }

    const bookOfRecordsExpected = REVIEWED_BOOK_OF_RECORDS_VIEW_IDS.map((viewId) => ({
      projectionId: "book-of-records" as const,
      viewId,
    }));
    const bookOfRecordsCompiled = compileDonorRuntimeBindings(
      BOOK_OF_RECORDS_DONOR_RUNTIME_BINDINGS,
      bookOfRecordsExpected
    );
    expect([...bookOfRecordsCompiled.keys()]).toEqual(
      bookOfRecordsExpected.map(donorRuntimeBindingKey)
    );
    expect(bookOfRecordsCompiled.get("book-of-records/projects")).toEqual(
      expect.objectContaining({
        host: "book-of-records.spineworkspace.com",
        viewKind: "table",
        viewEntity: "project",
        receivingAdapter: "book-of-records.projects",
      })
    );
    for (const viewId of [
      "dashboard",
      "entities",
      "episodes",
      "decisions",
      "learnings",
      "audit-trail",
      "lineage",
      "snapshots",
      "reconciliation",
      "compliance",
      "overview",
      "commitments",
      "facts",
      "doctrines",
      "patterns",
      "evolution",
      "triage",
      "entity-links",
      "governance",
    ]) {
      expect(getDonorRuntimeBinding("book-of-records", viewId)).toBeNull();
    }
    for (const view of getProjection("orgmemory").views) {
      expect(getDonorRuntimeBinding("orgmemory", view.id)).toBeNull();
    }

    const tasExpected = REVIEWED_TECHNICAL_ACCOUNT_SUCCESS_VIEW_IDS.map((viewId) => ({
      projectionId: "technical-account-success" as const,
      viewId,
    }));
    const tasCompiled = compileDonorRuntimeBindings(
      TECHNICAL_ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS,
      tasExpected
    );
    expect([...tasCompiled.keys()]).toEqual(tasExpected.map(donorRuntimeBindingKey));
    expect(tasCompiled.get("technical-account-success/dashboard")).toEqual(
      expect.objectContaining({
        host: "technical-account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "account",
        receivingAdapter: "technical-account-success.dashboard",
      })
    );
    for (const viewId of [
      "implementations",
      "integration-health",
      "api-portfolio",
      "technical-reviews",
      "escalations",
      "connectors",
      "inbox",
      "memory",
      "account-detail",
      "implementation-health",
      "risks",
      "adoption",
      "milestones",
      "architecture",
      "success-plan",
    ]) {
      expect(getDonorRuntimeBinding("technical-account-success", viewId)).toBeNull();
    }
  });

  it("fails closed for an unreviewed view and rejects incomplete or dishonest bindings", () => {
    expect(getDonorRuntimeBinding("sales", "forecast")).toBeNull();
    const binding = SALES_DONOR_RUNTIME_BINDINGS[0]!;
    const expected = [
      {
        projectionId: "sales" as const,
        viewId: "pipeline",
        host: "sales.spineworkspace.com",
        viewKind: "board" as const,
        viewEntity: "opportunity",
      },
    ];
    expect(() => compileDonorRuntimeBindings([], expected)).toThrow(/missing/i);
    expect(() =>
      compileDonorRuntimeBindings(
        [{ ...binding, donor: { ...binding.donor, commit: "main" } }],
        expected
      )
    ).toThrow(/40-character/i);
    expect(() =>
      compileDonorRuntimeBindings([{ ...binding, host: "finance.spineworkspace.com" }], expected)
    ).toThrow(/host/i);
  });

  it("does not fabricate donor provenance for unmatched manifest views", () => {
    const sales = getProjection("sales");
    const unmatched = sales.views.find((view) => view.id === "opportunities");
    expect(unmatched?.source).toBeUndefined();
    expect(unmatched?.metrics).toBeUndefined();
    expect(sales.views.some((view) => view.id === "playbooks")).toBe(false);
  });

  it("contains no donor hydration, network, auth, storage, or direct client", () => {
    for (const path of [
      "components/domain-views/sales/pipeline-adapter.tsx",
      "components/domain-views/account-success/at-risk-adapter.tsx",
      "components/domain-views/account-success/renewals-adapter.tsx",
      "components/domain-views/account-success/account-health-adapter.tsx",
      "components/domain-views/account-success/success-plans-adapter.tsx",
      "components/domain-views/account-success/risk-register-adapter.tsx",
      "components/domain-views/account-success/engagement-log-adapter.tsx",
      "components/domain-views/account-success/meetings-adapter.tsx",
      "components/domain-views/account-success/calendar-adapter.tsx",
      "components/domain-views/account-success/cs-today-adapter.tsx",
      "components/domain-views/account-success/contacts-adapter.tsx",
      "components/domain-views/account-success/tasks-adapter.tsx",
      "components/domain-views/account-success/initiatives-adapter.tsx",
      "components/domain-views/account-success/strategic-objectives-adapter.tsx",
      "components/domain-views/account-success/stakeholder-outcomes-adapter.tsx",
      "components/domain-views/account-success/risk-matrix-adapter.tsx",
      "components/domain-views/account-success/insights-adapter.tsx",
      "components/domain-views/account-success/dashboard-adapter.tsx",
      "components/domain-views/account-success/accounts-adapter.tsx",
      "components/domain-views/account-success/account-master-adapter.tsx",
      "components/domain-views/account-success/projects-adapter.tsx",
      "components/domain-views/account-success/documents-adapter.tsx",
      "components/domain-views/account-success/account-team-adapter.tsx",
      "components/domain-views/account-success/people-team-adapter.tsx",
      "components/domain-views/account-success/intelligence-center-adapter.tsx",
      "components/domain-views/account-success/business-context-adapter.tsx",
      "components/domain-views/account-success/strategic-account-success-adapter.tsx",
      "components/domain-views/account-success/company-growth-adapter.tsx",
      "components/domain-views/account-success/value-streams-adapter.tsx",
      "components/domain-views/account-success/cs-accounts-hub-adapter.tsx",
      "components/domain-views/account-success/cs-account-detail-adapter.tsx",
      "components/domain-views/account-success/task-manager-adapter.tsx",
      "components/domain-views/account-success/shared.tsx",
      "components/domain-views/sales/deals-adapter.tsx",
      "components/domain-views/sales/contacts-adapter.tsx",
      "components/domain-views/sales/activities-adapter.tsx",
      "components/domain-views/sales/sequences-adapter.tsx",
      "components/domain-views/sales/dashboard-adapter.tsx",
      "components/domain-views/sales/accounts-adapter.tsx",
      "components/domain-views/sales/clients-adapter.tsx",
      "components/domain-views/sales/client-detail-adapter.tsx",
      "components/domain-views/sales/analytics-adapter.tsx",
      "components/domain-views/sales/shared.tsx",
      "components/domain-views/marketing/dashboard-adapter.tsx",
      "components/domain-views/marketing/campaigns-adapter.tsx",
      "components/domain-views/marketing/leads-adapter.tsx",
      "components/domain-views/marketing/forms-adapter.tsx",
      "components/domain-views/marketing/email-studio-adapter.tsx",
      "components/domain-views/marketing/content-adapter.tsx",
      "components/domain-views/marketing/social-adapter.tsx",
      "components/domain-views/marketing/website-adapter.tsx",
      "components/domain-views/marketing/attribution-adapter.tsx",
      "components/domain-views/marketing/analytics-adapter.tsx",
      "components/domain-views/marketing/shared.tsx",
      "components/domain-views/finance/dashboard-adapter.tsx",
      "components/domain-views/finance/revenue-adapter.tsx",
      "components/domain-views/finance/expenses-adapter.tsx",
      "components/domain-views/finance/invoices-adapter.tsx",
      "components/domain-views/finance/invoice-approvals-adapter.tsx",
      "components/domain-views/finance/budgets-adapter.tsx",
      "components/domain-views/finance/forecasting-adapter.tsx",
      "components/domain-views/finance/reports-adapter.tsx",
      "components/domain-views/finance/payroll-adapter.tsx",
      "components/domain-views/finance/banking-adapter.tsx",
      "components/domain-views/finance/tax-adapter.tsx",
      "components/domain-views/finance/compliance-adapter.tsx",
      "components/domain-views/finance/shared.tsx",
      "components/domain-views/productengineering/dashboard-adapter.tsx",
      "components/domain-views/productengineering/roadmap-adapter.tsx",
      "components/domain-views/productengineering/features-adapter.tsx",
      "components/domain-views/productengineering/sprints-adapter.tsx",
      "components/domain-views/productengineering/deployments-adapter.tsx",
      "components/domain-views/productengineering/code-reviews-adapter.tsx",
      "components/domain-views/productengineering/shared.tsx",
      "components/domain-views/revops/dashboard-adapter.tsx",
      "components/domain-views/revops/pipeline-adapter.tsx",
      "components/domain-views/revops/forecast-adapter.tsx",
      "components/domain-views/revops/quota-adapter.tsx",
      "components/domain-views/revops/health-adapter.tsx",
      "components/domain-views/revops/territories-adapter.tsx",
      "components/domain-views/revops/analytics-adapter.tsx",
      "components/domain-views/revops/shared.tsx",
      "components/domain-views/support/dashboard-adapter.tsx",
      "components/domain-views/support/tickets-adapter.tsx",
      "components/domain-views/support/customers-adapter.tsx",
      "components/domain-views/support/knowledge-adapter.tsx",
      "components/domain-views/support/sla-tracker-adapter.tsx",
      "components/domain-views/support/satisfaction-adapter.tsx",
      "components/domain-views/support/analytics-adapter.tsx",
      "components/domain-views/support/shared.tsx",
      "components/domain-views/content/dashboard-adapter.tsx",
      "components/domain-views/content/articles-adapter.tsx",
      "components/domain-views/content/shared.tsx",
      "components/domain-views/personal/dashboard-adapter.tsx",
      "components/domain-views/personal/tasks-adapter.tsx",
      "components/domain-views/personal/shared.tsx",
      "components/domain-views/humanresources/dashboard-adapter.tsx",
      "components/domain-views/humanresources/employees-adapter.tsx",
      "components/domain-views/humanresources/positions-adapter.tsx",
      "components/domain-views/humanresources/shared.tsx",
      "components/domain-views/legal/dashboard-adapter.tsx",
      "components/domain-views/legal/contracts-adapter.tsx",
      "components/domain-views/legal/compliance-adapter.tsx",
      "components/domain-views/legal/regulatory-adapter.tsx",
      "components/domain-views/legal/shared.tsx",
      "components/domain-views/product/dashboard-adapter.tsx",
      "components/domain-views/product/roadmap-adapter.tsx",
      "components/domain-views/product/features-adapter.tsx",
      "components/domain-views/product/releases-adapter.tsx",
      "components/domain-views/product/feedback-adapter.tsx",
      "components/domain-views/product/shared.tsx",
      "components/domain-views/operations/dashboard-adapter.tsx",
      "components/domain-views/operations/projects-adapter.tsx",
      "components/domain-views/operations/sla-adapter.tsx",
      "components/domain-views/operations/resources-adapter.tsx",
      "components/domain-views/operations/schedule-adapter.tsx",
      "components/domain-views/operations/shared.tsx",
      "components/domain-views/campaigns/dashboard-adapter.tsx",
      "components/domain-views/campaigns/active-campaigns-adapter.tsx",
      "components/domain-views/campaigns/campaign-builder-adapter.tsx",
      "components/domain-views/campaigns/content-library-adapter.tsx",
      "components/domain-views/campaigns/email-adapter.tsx",
      "components/domain-views/campaigns/social-adapter.tsx",
      "components/domain-views/campaigns/forms-adapter.tsx",
      "components/domain-views/campaigns/attribution-adapter.tsx",
      "components/domain-views/campaigns/performance-adapter.tsx",
      "components/domain-views/campaigns/shared.tsx",
      "components/domain-views/knowledge-management/dashboard-adapter.tsx",
      "components/domain-views/knowledge-management/knowledge-hub-adapter.tsx",
      "components/domain-views/knowledge-management/articles-adapter.tsx",
      "components/domain-views/knowledge-management/documents-adapter.tsx",
      "components/domain-views/knowledge-management/policies-adapter.tsx",
      "components/domain-views/knowledge-management/procedures-adapter.tsx",
      "components/domain-views/knowledge-management/shared.tsx",
      "components/domain-views/business-intelligence/dashboard-adapter.tsx",
      "components/domain-views/business-intelligence/data-sources-adapter.tsx",
      "components/domain-views/business-intelligence/metrics-adapter.tsx",
      "components/domain-views/business-intelligence/analytics-adapter.tsx",
      "components/domain-views/business-intelligence/shared.tsx",
      "components/domain-views/ops/dashboard-adapter.tsx",
      "components/domain-views/ops/systems-adapter.tsx",
      "components/domain-views/ops/incidents-adapter.tsx",
      "components/domain-views/ops/security-adapter.tsx",
      "components/domain-views/ops/devices-adapter.tsx",
      "components/domain-views/ops/network-adapter.tsx",
      "components/domain-views/ops/certificates-adapter.tsx",
      "components/domain-views/ops/licenses-adapter.tsx",
      "components/domain-views/ops/software-adapter.tsx",
      "components/domain-views/ops/access-adapter.tsx",
      "components/domain-views/ops/vendors-adapter.tsx",
      "components/domain-views/ops/requests-adapter.tsx",
      "components/domain-views/ops/audits-adapter.tsx",
      "components/domain-views/ops/data-flow-adapter.tsx",
      "components/domain-views/ops/analytics-adapter.tsx",
      "components/domain-views/ops/shared.tsx",
      "components/domain-views/brandstore/content-library-adapter.tsx",
      "components/domain-views/brandstore/assets-adapter.tsx",
      "components/domain-views/brandstore/campaigns-adapter.tsx",
      "components/domain-views/brandstore/shared.tsx",
      "components/domain-views/founder/strategic-hub-adapter.tsx",
      "components/domain-views/founder/strategy-leadership-adapter.tsx",
      "components/domain-views/founder/strategic-priorities-adapter.tsx",
      "components/domain-views/founder/command-center-adapter.tsx",
      "components/domain-views/founder/metrics-adapter.tsx",
      "components/domain-views/founder/shared.tsx",
      "components/domain-views/book-of-records/projects-adapter.tsx",
      "components/domain-views/book-of-records/shared.tsx",
      "components/domain-views/technical-account-success/dashboard-adapter.tsx",
      "components/domain-views/technical-account-success/accounts-adapter.tsx",
      "components/domain-views/technical-account-success/tasks-adapter.tsx",
      "components/domain-views/technical-account-success/shared.tsx",
    ]) {
      const source = readFileSync(resolve(process.cwd(), path), "utf8");
      expect(source, path).not.toMatch(
        /useHydrateProjection|useSWR|fetch\s*\(|axios|supabase|localStorage|sessionStorage|provider/i
      );
    }
  });

  it("binds the reviewed Account Success set to exact pinned adapters", () => {
    const expected = REVIEWED_ACCOUNT_SUCCESS_VIEW_IDS.map((viewId) => ({
      projectionId: "account-success" as const,
      viewId,
    }));
    const compiled = compileDonorRuntimeBindings(ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS, expected);
    expect([...compiled.keys()]).toEqual(expected.map(donorRuntimeBindingKey));
    expect(compiled.get("account-success/at-risk")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "account",
        donor: expect.objectContaining({ commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb" }),
        receivingAdapter: "account-success.at-risk",
      })
    );
    expect(compiled.get("account-success/renewals")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "renewal",
        receivingAdapter: "account-success.renewals",
      })
    );
    expect(compiled.get("account-success/account-health")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "health_score",
        receivingAdapter: "account-success.account-health",
      })
    );
    expect(compiled.get("account-success/success-plans")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "success_plan",
        receivingAdapter: "account-success.success-plans",
      })
    );
    expect(compiled.get("account-success/risk-register")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "risk",
        receivingAdapter: "account-success.risk-register",
      })
    );
    expect(compiled.get("account-success/engagement-log")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "feed",
        viewEntity: "engagement",
        receivingAdapter: "account-success.engagement-log",
      })
    );
    expect(compiled.get("account-success/meetings")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "meeting",
        receivingAdapter: "account-success.meetings",
      })
    );
    expect(compiled.get("account-success/calendar")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "calendar",
        viewEntity: "event",
        receivingAdapter: "account-success.calendar",
      })
    );
    expect(compiled.get("account-success/cs-today")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "account",
        donor: expect.objectContaining({ commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb" }),
        receivingAdapter: "account-success.cs-today",
        payloadContract: expect.objectContaining({
          primaryKind: "account",
          allowedKinds: expect.arrayContaining(["account", "risk", "renewal", "task"]),
        }),
      })
    );
    expect(compiled.get("account-success/contacts")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "contact",
        receivingAdapter: "account-success.contacts",
      })
    );
    expect(compiled.get("account-success/tasks")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "task",
        receivingAdapter: "account-success.tasks",
      })
    );
    expect(compiled.get("account-success/initiatives")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "board",
        viewEntity: "initiative",
        receivingAdapter: "account-success.initiatives",
      })
    );
    expect(compiled.get("account-success/strategic-objectives")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "objective",
        receivingAdapter: "account-success.strategic-objectives",
      })
    );
    expect(compiled.get("account-success/stakeholder-outcomes")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "outcome",
        receivingAdapter: "account-success.stakeholder-outcomes",
      })
    );
    expect(compiled.get("account-success/risk-matrix")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "risk",
        receivingAdapter: "account-success.risk-matrix",
      })
    );
    expect(compiled.get("account-success/insights")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "feed",
        viewEntity: "insight",
        receivingAdapter: "account-success.insights",
      })
    );
    expect(compiled.get("account-success/dashboard")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "account",
        receivingAdapter: "account-success.dashboard",
      })
    );
    expect(compiled.get("account-success/accounts")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "account",
        receivingAdapter: "account-success.accounts",
      })
    );
    expect(compiled.get("account-success/account-master")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "account",
        receivingAdapter: "account-success.account-master",
      })
    );
    expect(compiled.get("account-success/projects")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "board",
        viewEntity: "project",
        receivingAdapter: "account-success.projects",
      })
    );
    expect(compiled.get("account-success/documents")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "document",
        receivingAdapter: "account-success.documents",
      })
    );
    expect(compiled.get("account-success/account-team")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "team_member",
        receivingAdapter: "account-success.account-team",
      })
    );
    expect(compiled.get("account-success/people-team")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "team_member",
        receivingAdapter: "account-success.people-team",
      })
    );
    expect(compiled.get("account-success/intelligence-center")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "account",
        receivingAdapter: "account-success.intelligence-center",
        payloadContract: expect.objectContaining({
          primaryKind: "account",
          allowedKinds: expect.arrayContaining(["account", "risk", "insight", "team_member"]),
        }),
      })
    );
    expect(compiled.get("account-success/business-context")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "account",
        receivingAdapter: "account-success.business-context",
      })
    );
    expect(compiled.get("account-success/strategic-account-success")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "canvas",
        viewEntity: "account",
        receivingAdapter: "account-success.strategic-account-success",
        payloadContract: expect.objectContaining({
          primaryKind: "account",
          allowedKinds: expect.arrayContaining(["account", "objective", "initiative", "outcome"]),
        }),
      })
    );
    expect(compiled.get("account-success/company-growth")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "growth_metric",
        receivingAdapter: "account-success.company-growth",
      })
    );
    expect(compiled.get("account-success/value-streams")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "value_stream",
        receivingAdapter: "account-success.value-streams",
      })
    );
    expect(compiled.get("account-success/cs-accounts-hub")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "account",
        receivingAdapter: "account-success.cs-accounts-hub",
      })
    );
    expect(compiled.get("account-success/cs-account-detail")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard",
        viewEntity: "account",
        receivingAdapter: "account-success.cs-account-detail",
      })
    );
    expect(compiled.get("account-success/cs-contacts")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "contact",
        receivingAdapter: "account-success.contacts",
      })
    );
    expect(compiled.get("account-success/cs-meetings")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "meeting",
        receivingAdapter: "account-success.meetings",
      })
    );
    expect(compiled.get("account-success/task-manager")).toEqual(
      expect.objectContaining({
        host: "account-success.spineworkspace.com",
        viewKind: "table",
        viewEntity: "task",
        receivingAdapter: "account-success.task-manager",
      })
    );
    expect(getDonorRuntimeBinding("account-success", "at-risk")?.viewEntity).toBe("account");
    expect(getDonorRuntimeBinding("account-success", "account-360")).toBeNull();
  });

  it("enforces synthesis contract consistency on the cs-today binding", () => {
    const synthesis = ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS.find(
      (binding) => binding.viewId === "cs-today"
    )!;
    const expected = [
      {
        projectionId: "account-success" as const,
        viewId: "cs-today",
        host: "account-success.spineworkspace.com",
        viewKind: "dashboard" as const,
        viewEntity: "account",
      },
    ];
    expect(() =>
      compileDonorRuntimeBindings(
        [
          {
            ...synthesis,
            payloadContract: { primaryKind: "risk", allowedKinds: [...synthesis.entityKinds] },
          },
        ],
        expected
      )
    ).toThrow(/primary kind/i);
    expect(() =>
      compileDonorRuntimeBindings(
        [
          {
            ...synthesis,
            payloadContract: { primaryKind: "account", allowedKinds: ["account", "deal"] },
          },
        ],
        expected
      )
    ).toThrow(/allowed kinds/i);
    const sliced = synthesisEntitiesForView(
      {
        workbench: {
          entities: {
            account: [entity("acct-1", "Acme", {})],
            risk: [entity("r-1", "Champion exit", {})],
            deal: [entity("d-1", "Undeclared deal", {})],
          },
        },
      },
      synthesis
    );
    expect(Object.keys(sliced).sort()).toEqual(["account", "risk"]);
    expect(sliced.account).toHaveLength(1);
    expect(sliced.risk).toHaveLength(1);
  });

  it("resolves the cs host alias to the canonical account-success projection without a parallel registry", () => {
    expect(resolveProjectionFromHost("cs.spineworkspace.com")).toBe("account-success");
    expect(resolveProjectionFromHost("cs.spineworkspace.com:443")).toBe("account-success");
    expect(resolveProjectionFromHost("account-success.spineworkspace.com")).toBe("account-success");
    // The alias carries no binding catalog of its own — lookups under the alias
    // id fail closed; only the canonical projection id resolves a binding.
    expect(getDonorRuntimeBinding("cs", "at-risk")).toBeNull();
    expect(getDonorRuntimeBinding("account-success", "at-risk")?.host).toBe(
      "account-success.spineworkspace.com"
    );
    // Donor-only view ids never invented for the alias: "health" is not a
    // manifest view and must not resolve under either host.
    expect(getDonorRuntimeBinding("account-success", "health")).toBeNull();
  });

  it("uses canonical irregular plurals for donor hydration compatibility", () => {
    expect(projectionEntityPlural("opportunity")).toBe("opportunities");
    expect(projectionEntityPlural("activity")).toBe("activities");
    expect(projectionEntityPlural("account")).toBe("accounts");
  });
});

describe("SalesPipelineAdapter", () => {
  function renderPipeline(records: AuthorizedSpineEntity[] = opportunities, onSelect = vi.fn()) {
    render(
      <SalesPipelineAdapter
        entities={records}
        signals={[signal]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders only real authorized records and supports keyboard selection", async () => {
    const user = userEvent.setup();
    const onSelect = renderPipeline();
    expect(screen.getByText("Acme renewal")).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
    expect(screen.queryByText(/GlobalRetail|TechFlow|Q4 Expansion/i)).toBeNull();
    const button = screen.getByRole("button", { name: "Select Acme renewal" });
    button.focus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("opp-1");
  });

  it("normalizes reviewed stage aliases and honestly exposes unmapped data", () => {
    renderPipeline([
      entity("opp-a", "Prospect", { stage: "prospect" }),
      entity("opp-b", "Closed won", { stage: "closed-won" }),
      entity("opp-c", "Mystery", { stage: "unknown" }),
    ]);
    expect(
      within(screen.getByRole("region", { name: "Discovery stage" })).getByText("Prospect")
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: "Won stage" })).getByText("Closed won")
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: "Unmapped stage" })).getByText("Mystery")
    ).toBeTruthy();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <SalesPipelineAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Sales pipeline" })).toBeTruthy();
    rerender(
      <SalesPipelineAdapter
        entities={[{ ...opportunities[0]!, entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Sales pipeline unavailable" })).toBeTruthy();
  });
});

describe("AtRiskAdapter", () => {
  function account(
    id: string,
    name: string,
    metadata: Record<string, unknown>,
    status?: string
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "account",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderAtRisk(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <AtRiskAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("flags only accounts with risk evidence and discloses the unflagged count", () => {
    renderAtRisk([
      account("acct-1", "Acme", { health_score: 42, arr: 120000, currency: "USD" }),
      account("acct-2", "Beta", { renewalRiskLevel: "High" }),
      account("acct-3", "Calm Co", { health_score: 95 }),
    ]);
    expect(screen.getByText("Acme")).toBeTruthy();
    expect(screen.getByText("Beta")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Select Calm Co" })).toBeNull();
    expect(screen.getByText(/1 additional authorized account/)).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
  });

  it("shows linked signal severity on flagged rows", () => {
    renderAtRisk(
      [account("acct-1", "Acme", { health_score: 40 })],
      [
        {
          ...signal,
          entity_id: "acct-1",
          entity_type: "account",
        },
      ]
    );
    expect(screen.getByLabelText("1 signal, worst high")).toBeTruthy();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <AtRiskAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty At Risk" })).toBeTruthy();
    rerender(
      <AtRiskAdapter
        entities={[{ ...entity("opp-x", "Wrong kind", {}), entity_type: "opportunity" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "At Risk unavailable" })).toBeTruthy();
  });

  it("shows an honest no-evidence state when nothing is flagged", () => {
    renderAtRisk([account("acct-9", "Steady", { health_score: 99 })]);
    expect(screen.getByRole("status", { name: "No at-risk accounts" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAtRisk([account("acct-1", "Acme", { health_score: 40 })]);
    await user.click(screen.getByRole("button", { name: "Select Acme" }));
    expect(onSelect).toHaveBeenCalledWith("acct-1");
  });

  it("surfaces read continuity and stale state", () => {
    renderAtRisk([account("acct-1", "Acme", { health_score: 40 })], [], vi.fn());
    expect(screen.getByText("Current")).toBeTruthy();
    const staleNow = new Date("2026-08-09T20:00:00.000Z");
    render(
      <AtRiskAdapter
        entities={[account("acct-2", "Old Co", { health_score: 40 })]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={staleNow}
      />
    );
    expect(screen.getByText("Stale")).toBeTruthy();
  });
});

describe("RenewalsAdapter", () => {
  function renewal(id: string, name: string, metadata: Record<string, unknown>) {
    return { ...entity(id, name, metadata), entity_type: "renewal" };
  }

  function renderRenewals(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <RenewalsAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("sorts by days-until-renewal and marks overdue renewals", () => {
    renderRenewals([
      renewal("ren-far", "Far out", { renewal_date: "2026-12-01T00:00:00.000Z" }),
      renewal("ren-soon", "Imminent", { renewal_date: "2026-08-14T00:00:00.000Z" }),
      renewal("ren-past", "Slipped", { renewal_date: "2026-08-01T00:00:00.000Z" }),
    ]);
    const rows = screen.getAllByRole("button", { name: /^Select / });
    expect(rows[0]!.getAttribute("aria-label")).toBe("Select Slipped");
    expect(rows[1]!.getAttribute("aria-label")).toBe("Select Imminent");
    expect(rows[2]!.getAttribute("aria-label")).toBe("Select Far out");
    expect(screen.getByText("8d overdue")).toBeTruthy();
    expect(screen.getByText("5d")).toBeTruthy();
  });

  it("surfaces missing renewal dates as Not available and counts them", () => {
    renderRenewals([
      renewal("ren-dated", "Dated", { renewal_date: "2026-09-01T00:00:00.000Z" }),
      renewal("ren-open", "Undated", {}),
    ]);
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
    expect(screen.getByText(/1 without a renewal date/)).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderRenewals([
      renewal("ren-1", "Acme renewal", { renewal_date: "2026-09-01T00:00:00.000Z" }),
    ]);
    await user.click(screen.getByRole("button", { name: "Select Acme renewal" }));
    expect(onSelect).toHaveBeenCalledWith("ren-1");
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <RenewalsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Renewals" })).toBeTruthy();
    rerender(
      <RenewalsAdapter
        entities={[{ ...entity("opp-x", "Wrong kind", {}), entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Renewals unavailable" })).toBeTruthy();
  });
});

describe("AccountHealthAdapter", () => {
  function healthRecord(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return { ...entity(id, name, metadata), entity_type: "health_score" };
  }

  function renderHealth(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <AccountHealthAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("bands scored records, sorts lowest first, and discloses unscored records", () => {
    renderHealth([
      healthRecord("hs-1", "Acme", { account_name: "Acme", score: 92 }),
      healthRecord("hs-2", "Beta", { account_name: "Beta", score: 45 }),
      healthRecord("hs-3", "Calm", { account_name: "Calm", score: 68 }),
      healthRecord("hs-4", "Mystery", {}),
    ]);
    const rows = screen.getAllByRole("button", { name: /^Select / });
    expect(rows[0]!.getAttribute("aria-label")).toBe("Select Beta");
    expect(rows[3]!.getAttribute("aria-label")).toBe("Select Mystery");
    expect(screen.getByText("at-risk", { selector: "span" })).toBeTruthy();
    expect(screen.getByText("critical", { selector: "span" })).toBeTruthy();
    expect(screen.getByText("healthy", { selector: "span" })).toBeTruthy();
    expect(screen.getByText(/1 without a score/)).toBeTruthy();
  });

  it("computes the average only over scored records", () => {
    renderHealth([
      healthRecord("hs-1", "A", { score: 60 }),
      healthRecord("hs-2", "B", { score: 80 }),
      healthRecord("hs-3", "C", {}),
    ]);
    expect(screen.getByText("70")).toBeTruthy();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <AccountHealthAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Account Health" })).toBeTruthy();
    rerender(
      <AccountHealthAdapter
        entities={[{ ...entity("acct-x", "Wrong kind", {}), entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Account Health unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderHealth([healthRecord("hs-1", "Acme", { score: 90 })]);
    await user.click(screen.getByRole("button", { name: "Select Acme" }));
    expect(onSelect).toHaveBeenCalledWith("hs-1");
  });
});

describe("SuccessPlansAdapter", () => {
  function plan(
    id: string,
    name: string,
    metadata: Record<string, unknown>,
    status?: string
  ): AuthorizedSpineEntity {
    return {
      ...entity(id, name, metadata),
      entity_type: "success_plan",
      status,
    };
  }

  function renderPlans(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <SuccessPlansAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups plans by observed status and discloses unspecified plans", () => {
    renderPlans([
      plan("sp-1", "Acme plan", { plan_status: "Active" }),
      plan("sp-2", "Beta plan", { plan_status: "Draft" }),
      plan("sp-3", "Calm plan", {}),
      plan("sp-4", "Delta plan", { plan_status: "Active" }),
    ]);
    expect(screen.getByRole("region", { name: "Active plans" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Draft plans" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Unspecified plans" })).toBeTruthy();
    expect(screen.getByText(/1 without a status/)).toBeTruthy();
    const active = screen.getByRole("region", { name: "Active plans" });
    expect(within(active).getAllByRole("article").length).toBe(2);
  });

  it("renders initiative, risk, objective counts and progress only from authorized metadata", () => {
    renderPlans([
      plan("sp-1", "Acme plan", {
        plan_status: "Active",
        account_name: "Acme",
        key_initiatives: ["Onboard", "Adopt"],
        top3Risks: ["Champion left"],
        strategicObjectivesCount: 3,
        progress: 40,
        next_qbr_date: "2026-10-01T00:00:00.000Z",
      }),
      plan("sp-2", "Bare plan", { plan_status: "Active" }),
    ]);
    expect(screen.getByText("2 initiatives")).toBeTruthy();
    expect(screen.getByText("1 risk")).toBeTruthy();
    expect(screen.getByText("3 objectives")).toBeTruthy();
    expect(screen.getByText("40% complete")).toBeTruthy();
    expect(screen.getByText(/QBR Oct 1, 2026/)).toBeTruthy();
    const bare = screen.getByRole("button", { name: "Select Bare plan" }).closest("article");
    expect(bare && within(bare).queryByText(/complete/)).toBeNull();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <SuccessPlansAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Success Plans" })).toBeTruthy();
    rerender(
      <SuccessPlansAdapter
        entities={[{ ...entity("acct-x", "Wrong kind", {}), entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Success Plans unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPlans([plan("sp-1", "Acme plan", { plan_status: "Active" })]);
    await user.click(screen.getByRole("button", { name: "Select Acme plan" }));
    expect(onSelect).toHaveBeenCalledWith("sp-1");
  });
});

describe("RiskRegisterAdapter", () => {
  function risk(
    id: string,
    name: string,
    metadata: Record<string, unknown>,
    status?: string
  ): AuthorizedSpineEntity {
    return { ...entity(id, name, metadata), entity_type: "risk", status };
  }

  function renderRisks(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <RiskRegisterAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("sorts by risk score descending and discloses unscored records", () => {
    renderRisks([
      risk("r-1", "Low one", { risk_score: 12, risk_level: "Low" }),
      risk("r-2", "Big one", { risk_score: 88, risk_level: "Critical" }),
      risk("r-3", "Unknown one", { risk_level: "Medium" }),
    ]);
    const rows = screen.getAllByRole("button", { name: /^Select / });
    expect(rows[0]!.getAttribute("aria-label")).toBe("Select Big one");
    expect(rows[1]!.getAttribute("aria-label")).toBe("Select Low one");
    expect(rows[2]!.getAttribute("aria-label")).toBe("Select Unknown one");
    expect(screen.getByText(/1 without a risk score/)).toBeTruthy();
  });

  it("renders level and score as separate evidence and never derives one from the other", () => {
    renderRisks([
      risk("r-1", "Scored but unlabeled", { risk_score: 95 }),
      risk("r-2", "Labeled but unscored", { risk_level: "Critical" }),
    ]);
    const row1 = screen.getByRole("button", { name: "Select Scored but unlabeled" }).closest("tr")!;
    expect(within(row1).getAllByText("Not available").length).toBeGreaterThan(0);
    expect(within(row1).queryByText("critical", { selector: "span" })).toBeNull();
    const row2 = screen.getByRole("button", { name: "Select Labeled but unscored" }).closest("tr")!;
    expect(within(row2).getByText("Critical")).toBeTruthy();
  });

  it("renders likelihood and impact scales only from authorized metadata", () => {
    renderRisks([
      risk("r-1", "Full", {
        risk_score: 70,
        probability: "High",
        probabilityScore: 4,
        impact: "Severe",
        impactScore: 5,
        mitigation_owner: "Pat",
      }),
    ]);
    expect(screen.getByText("High (4/5)")).toBeTruthy();
    expect(screen.getByText("Severe (5/5)")).toBeTruthy();
    expect(screen.getByText("Pat")).toBeTruthy();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <RiskRegisterAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Risk Register" })).toBeTruthy();
    rerender(
      <RiskRegisterAdapter
        entities={[{ ...entity("acct-x", "Wrong kind", {}), entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Risk Register unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderRisks([risk("r-1", "Big one", { risk_score: 88 })]);
    await user.click(screen.getByRole("button", { name: "Select Big one" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

describe("EngagementLogAdapter", () => {
  function engagement(id: string, name: string, metadata: Record<string, unknown>) {
    return { ...entity(id, name, metadata), entity_type: "engagement" };
  }

  function renderLog(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <EngagementLogAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("orders engagements newest-first and discloses undated records", () => {
    renderLog([
      engagement("e-1", "Old call", { engagement_date: "2026-08-01T10:00:00.000Z" }),
      engagement("e-2", "New QBR", { engagement_date: "2026-08-08T15:00:00.000Z" }),
      engagement("e-3", "Mystery note", {}),
    ]);
    const buttons = screen.getAllByRole("button", { name: /^Select / });
    expect(buttons[0]!.getAttribute("aria-label")).toBe("Select New QBR");
    expect(buttons[1]!.getAttribute("aria-label")).toBe("Select Old call");
    expect(buttons[2]!.getAttribute("aria-label")).toBe("Select Mystery note");
    expect(screen.getByText(/1 without a timestamp/)).toBeTruthy();
  });

  it("renders missing channel and timestamp as unavailable, not inferred", () => {
    renderLog([engagement("e-1", "Bare engagement", {})]);
    const item = screen.getByRole("button", { name: "Select Bare engagement" }).closest("article")!;
    expect(within(item).getAllByText("Not available").length).toBe(2);
    expect(within(item).queryByText(/Team:/)).toBeNull();
    expect(within(item).queryByText(/Customer:/)).toBeNull();
  });

  it("renders channel, timestamp, participants, topics, and action items from authorized metadata", () => {
    renderLog([
      engagement("e-1", "QBR", {
        engagement_type: "Quarterly Business Review",
        engagement_date: "2026-08-08T15:00:00.000Z",
        account_name: "Acme",
        sentiment: "Positive",
        attendeesTeam: ["Sam"],
        attendeesCustomer: ["Riley", "Jo"],
        topicsDiscussed: ["Adoption", "Renewal"],
        actionItems: ["Send recap", "Schedule follow-up"],
        next_engagement_date: "2026-11-01T00:00:00.000Z",
      }),
    ]);
    expect(screen.getByText("Quarterly Business Review")).toBeTruthy();
    expect(screen.getByText("Positive")).toBeTruthy();
    expect(screen.getByText(/Team: Sam/)).toBeTruthy();
    expect(screen.getByText(/Customer: Riley, Jo/)).toBeTruthy();
    expect(screen.getByText("Adoption")).toBeTruthy();
    expect(screen.getByText("2 action items")).toBeTruthy();
    expect(screen.getByText(/Next: Nov 1, 2026/)).toBeTruthy();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <EngagementLogAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Engagement Log" })).toBeTruthy();
    rerender(
      <EngagementLogAdapter
        entities={[{ ...entity("acct-x", "Wrong kind", {}), entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Engagement Log unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderLog([
      engagement("e-1", "QBR", { engagement_date: "2026-08-08T15:00:00.000Z" }),
    ]);
    await user.click(screen.getByRole("button", { name: "Select QBR" }));
    expect(onSelect).toHaveBeenCalledWith("e-1");
  });
});

describe("MeetingsAdapter", () => {
  function meeting(
    id: string,
    name: string,
    metadata: Record<string, unknown>,
    status?: string
  ): AuthorizedSpineEntity {
    return { ...entity(id, name, metadata), entity_type: "meeting", status };
  }

  function renderMeetings(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <MeetingsAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("sorts chronologically, counts upcoming, and discloses unscheduled meetings", () => {
    renderMeetings([
      meeting("m-1", "Later", { start_time: "2026-08-20T14:00:00.000Z" }),
      meeting("m-2", "Sooner", { start_time: "2026-08-10T09:00:00.000Z" }),
      meeting("m-3", "Past", { start_time: "2026-08-01T09:00:00.000Z" }),
      meeting("m-4", "Undated", {}),
    ]);
    const rows = screen.getAllByRole("button", { name: /^Select / });
    expect(rows[0]!.getAttribute("aria-label")).toBe("Select Past");
    expect(rows[1]!.getAttribute("aria-label")).toBe("Select Sooner");
    expect(rows[2]!.getAttribute("aria-label")).toBe("Select Later");
    expect(rows[3]!.getAttribute("aria-label")).toBe("Select Undated");
    expect(
      screen.getByText(
        (_, element) => element?.tagName === "P" && /2 upcoming/.test(element.textContent ?? "")
      )
    ).toBeTruthy();
    expect(screen.getByText(/1 without a start time/)).toBeTruthy();
  });

  it("renders participants, duration, and artifacts only from authorized metadata", () => {
    renderMeetings([
      meeting("m-1", "Full meeting", {
        start_time: "2026-08-10T09:00:00.000Z",
        type: "qbr",
        duration: 60,
        account_name: "Acme",
        participants: [{ name: "A" }, { name: "B" }, { name: "C" }],
        has_notes: true,
        follow_up_tasks: ["x", "y"],
      }),
      meeting("m-2", "Bare meeting", { start_time: "2026-08-11T09:00:00.000Z" }),
    ]);
    expect(screen.getByText("qbr")).toBeTruthy();
    expect(screen.getByText("60min")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
    expect(screen.getByText(/Notes · 2 follow-ups/)).toBeTruthy();
    const bare = screen.getByRole("button", { name: "Select Bare meeting" }).closest("tr")!;
    expect(within(bare).getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <MeetingsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty Meetings" })).toBeTruthy();
    rerender(
      <MeetingsAdapter
        entities={[{ ...entity("acct-x", "Wrong kind", {}), entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Meetings unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderMeetings([
      meeting("m-1", "Sooner", { start_time: "2026-08-10T09:00:00.000Z" }),
    ]);
    await user.click(screen.getByRole("button", { name: "Select Sooner" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("CalendarAdapter", () => {
  function calEvent(id: string, name: string, metadata: Record<string, unknown>) {
    return { ...entity(id, name, metadata), entity_type: "event" };
  }

  function renderCalendar(
    records: AuthorizedSpineEntity[],
    signals: AuthorizedSignal[] = [],
    onSelect = vi.fn()
  ) {
    render(
      <CalendarAdapter
        entities={records}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups events by scheduled day and discloses unscheduled events", () => {
    renderCalendar([
      calEvent("ev-1", "Mon AM", { date: "2026-08-10T09:00:00.000Z" }),
      calEvent("ev-2", "Mon PM", { date: "2026-08-10T14:00:00.000Z" }),
      calEvent("ev-3", "Tue", { date: "2026-08-11" }),
      calEvent("ev-4", "Floating", {}),
    ]);
    expect(screen.getByRole("region", { name: /Mon, Aug 10, 2026/ })).toBeTruthy();
    expect(screen.getByRole("region", { name: /Tue, Aug 11, 2026/ })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Unscheduled" })).toBeTruthy();
    expect(screen.getByText(/1 without a date/)).toBeTruthy();
    const monday = screen.getByRole("region", { name: /Mon, Aug 10/ });
    expect(within(monday).getAllByRole("article").length).toBe(2);
  });

  it("marks today relative to now and shows clock time only with time precision", () => {
    renderCalendar([
      calEvent("ev-1", "Today timed", { date: "2026-08-09T10:30:00.000Z" }),
      calEvent("ev-2", "Today all-day", { date: "2026-08-09" }),
    ]);
    expect(screen.getByRole("region", { name: "Today" })).toBeTruthy();
    const timed = screen.getByRole("button", { name: "Select Today timed" }).closest("article")!;
    expect(within(timed).queryByText(/\d{1,2}:\d{2}/)).toBeTruthy();
    const allDay = screen.getByRole("button", { name: "Select Today all-day" }).closest("article")!;
    expect(within(allDay).queryByText(/\d{1,2}:\d{2}/)).toBeNull();
  });

  it("renders type pill, duration, account, and attendees from authorized metadata", () => {
    renderCalendar([
      calEvent("ev-1", "Renewal checkpoint", {
        date: "2026-08-10T09:00:00.000Z",
        type: "renewal",
        duration: 30,
        account_name: "Acme",
        attendees: ["A", "B"],
      }),
    ]);
    expect(screen.getByText("renewal")).toBeTruthy();
    expect(screen.getByText("30min")).toBeTruthy();
    expect(screen.getByText("Acme")).toBeTruthy();
    expect(screen.getByText("2 attendees")).toBeTruthy();
  });

  it("reports empty and degraded entity-kind states honestly", () => {
    const { rerender } = render(
      <CalendarAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty CSM Calendar" })).toBeTruthy();
    rerender(
      <CalendarAdapter
        entities={[{ ...entity("acct-x", "Wrong kind", {}), entity_type: "account" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "CSM Calendar unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCalendar([
      calEvent("ev-1", "Renewal checkpoint", { date: "2026-08-10" }),
    ]);
    await user.click(screen.getByRole("button", { name: "Select Renewal checkpoint" }));
    expect(onSelect).toHaveBeenCalledWith("ev-1");
  });
});

describe("CsTodayAdapter (multi-kind synthesis surface)", () => {
  function record(
    id: string,
    type: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: type,
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function accountSignal(
    id: string,
    entityId: string,
    severity: AuthorizedSignal["severity"]
  ): AuthorizedSignal {
    return {
      id,
      type: "account_attention",
      severity,
      entity_id: entityId,
      entity_type: "account",
      title: `${severity} attention`,
      description: "Signal",
      data: {},
      created_at: "2026-08-09T07:50:00.000Z",
      acknowledged: false,
    };
  }

  function defaultKinds(): Record<string, AuthorizedSpineEntity[]> {
    return {
      account: [
        record("acct-1", "account", "Acme Corp", {
          health_score: 42,
          arr: 120000,
          csm: "Maya",
          renewal_date: "2026-09-01",
          status: "active",
        }),
        record("acct-2", "account", "Globex", { health_score: 88, status: "active" }),
      ],
      renewal: [
        record("ren-1", "renewal", "Acme renewal", {
          renewal_date: "2026-08-20",
          status: "open",
          account: "Acme Corp",
        }),
      ],
      task: [
        record("t-1", "task", "Prep QBR", { status: "open", due_date: "2026-08-12" }),
        record("t-2", "task", "Closed work", { status: "done" }),
      ],
      meeting: [
        record("m-1", "meeting", "Weekly sync", { start_time: "2026-08-10T15:00:00.000Z" }),
      ],
      risk: [
        record("r-1", "risk", "Champion exit", { severity: "critical", status: "open" }),
        record("r-2", "risk", "Adoption dip", {
          likelihood: "high",
          impact: "high",
          status: "open",
        }),
      ],
      insight: [
        record("i-1", "insight", "Usage dropped", {
          date_generated: "2026-08-08",
          insight_type: "risk",
        }),
      ],
    };
  }

  function renderToday(
    byKind: Record<string, AuthorizedSpineEntity[]> = defaultKinds(),
    signals: AuthorizedSignal[] = [
      accountSignal("sig-1", "acct-2", "critical"),
      accountSignal("sig-2", "acct-1", "low"),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CsTodayAdapter
        entitiesByKind={byKind}
        signals={signals}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized multi-kind sections and account evidence columns", () => {
    renderToday();
    const rows = screen.getAllByRole("row").slice(1);
    expect(within(rows[0]!).getByText("Acme Corp")).toBeTruthy();
    expect(within(rows[1]!).getByText("Globex")).toBeTruthy();
    expect(screen.getByText("Today truth")).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
    expect(screen.getByText("Maya")).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Renewals due soon/ })).toBeTruthy();
    expect(screen.getByText("Acme renewal")).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Open tasks/ })).toBeTruthy();
    expect(screen.getByText("Prep QBR")).toBeTruthy();
    expect(screen.queryByText("Closed work")).toBeNull();
    expect(screen.getByRole("heading", { name: /Upcoming meetings/ })).toBeTruthy();
    expect(screen.getByText("Weekly sync")).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Critical risks/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Recent insights/ })).toBeTruthy();
    expect(screen.getByText("Usage dropped")).toBeTruthy();
    expect(screen.getByLabelText("CS Today continuity")).toBeTruthy();
  });

  it("orders accounts by authorized health score, lowest first, unscored last", () => {
    renderToday({
      account: [
        record("acct-z", "account", "Zeta Corp", { health_score: 10 }),
        record("acct-a", "account", "Acme Corp", { health_score: 42 }),
        record("acct-u", "account", "Unscored Co", {}),
      ],
    });
    const rows = screen.getAllByRole("row").slice(1);
    expect(within(rows[0]!).getByText("Zeta Corp")).toBeTruthy();
    expect(within(rows[1]!).getByText("Acme Corp")).toBeTruthy();
    expect(within(rows[2]!).getByText("Unscored Co")).toBeTruthy();
  });

  it("surfaces explicit critical severity but never derives it from likelihood × impact", () => {
    renderToday();
    const critical = screen.getByRole("region", { name: "Critical risks" });
    expect(within(critical).getByText("Champion exit")).toBeTruthy();
    expect(within(critical).getByText(/severity critical/)).toBeTruthy();
    // High likelihood × high impact without an authorized severity is never
    // promoted into the critical section.
    expect(within(critical).queryByText("Adoption dip")).toBeNull();
    expect(screen.queryByText("Adoption dip")).toBeNull();
    expect(screen.getByText(/1 other authorized risk/)).toBeTruthy();
  });

  it("surfaces renewals inside 30 days but never a past renewal", () => {
    renderToday({
      renewal: [
        record("ren-past", "renewal", "Lapsed renewal", { renewal_date: "2026-07-01" }),
        record("ren-future", "renewal", "Upcoming renewal", { renewal_date: "2026-08-30" }),
        record("ren-far", "renewal", "Far renewal", { renewal_date: "2026-12-31" }),
      ],
    });
    const section = screen.getByRole("region", { name: "Renewals due soon" });
    expect(within(section).getByText("Upcoming renewal")).toBeTruthy();
    expect(screen.queryByText("Lapsed renewal")).toBeNull();
    expect(screen.queryByText("Far renewal")).toBeNull();
    expect(screen.getByText(/2 outside the 30-day window/)).toBeTruthy();
  });

  it("discloses tasks without authorized status instead of assuming them open", () => {
    renderToday({
      task: [
        record("t-open", "task", "Confirmed open", { status: "open" }),
        record("t-mystery", "task", "Mystery task", {}),
      ],
    });
    const section = screen.getByRole("region", { name: "Open tasks" });
    expect(within(section).getByText("Confirmed open")).toBeTruthy();
    expect(screen.queryByText("Mystery task")).toBeNull();
    expect(screen.getByText(/1 without a status/)).toBeTruthy();
  });

  it("cannot manufacture health, risk, or status from unrelated metadata", () => {
    renderToday({
      account: [
        record("acct-x", "account", "Strange Co", {
          churn_probability: 0.9,
          computed_band: "red",
          inferred_risk: "critical",
        }),
      ],
    });
    const row = screen.getByRole("row", { name: /Strange Co/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
    expect(screen.queryByText(/churn/i)).toBeNull();
    expect(screen.queryByText(/\bRed\b/)).toBeNull();
    expect(screen.getByText(/1 without an authorized health score/)).toBeTruthy();
  });

  it("renders an honest partial state when declared kinds are missing", () => {
    renderToday({
      account: [record("acct-1", "account", "Acme Corp", { health_score: 55 })],
    });
    expect(
      screen.getByText(
        (_, element) => element?.textContent === "1 authorized records across 1 kind"
      )
    ).toBeTruthy();
    expect(screen.getByText("No authorized renewals due within 30 days.")).toBeTruthy();
    expect(screen.getByText("No authorized open tasks were returned.")).toBeTruthy();
    expect(
      screen.getByText("No authorized risks carry an explicit critical severity.")
    ).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByLabelText("CS Today continuity")).toBeTruthy();
  });

  it("fails closed when the slice carries an undeclared kind", () => {
    renderToday({
      account: [record("acct-1", "account", "Acme Corp", {})],
      deal: [record("d-1", "deal", "Undeclared deal", {})],
    });
    expect(screen.getByRole("status", { name: "CS Today unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderToday({});
    expect(screen.getByRole("status", { name: "Empty CS Today" })).toBeTruthy();
  });

  it("discloses missing evidence rather than fabricating values", () => {
    renderToday({ account: [record("acct-b", "account", "Bare Co", {})] });
    expect(screen.getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText("Bare Co")).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderToday();
    await user.click(screen.getByRole("button", { name: "Select Globex" }));
    expect(onSelect).toHaveBeenCalledWith("acct-2");
  });

  it("flags stale spine reads in the continuity rail", () => {
    render(
      <CsTodayAdapter
        entitiesByKind={{ account: [record("acct-1", "account", "Acme Corp", {})] }}
        signals={[]}
        provenance={{ ...provenance, spine_read_at: "2026-08-09T05:00:00.000Z" }}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByText("Stale")).toBeTruthy();
  });
});

describe("ContactsAdapter", () => {
  function contact(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "contact",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderContacts(
    records: AuthorizedSpineEntity[] = [
      contact("ct-1", "Zoe Adams", {
        title: "VP Operations",
        account_name: "Acme Corp",
        role: "champion",
        sentiment: "positive",
        email: "zoe@acme.test",
        last_contact_date: "2026-08-05",
        email_count: 14,
        meeting_count: 3,
      }),
      contact("ct-2", "Aaron Bell", { account_name: "Globex" }),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ContactsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized relationship evidence verbatim and sorts by name", () => {
    renderContacts();
    const rows = screen.getAllByRole("row").slice(1);
    expect(within(rows[0]!).getByText("Aaron Bell")).toBeTruthy();
    expect(within(rows[1]!).getByText("Zoe Adams")).toBeTruthy();
    expect(screen.getByText("Relationship truth")).toBeTruthy();
    expect(screen.getByText("champion")).toBeTruthy();
    expect(screen.getByText("positive")).toBeTruthy();
    expect(screen.getByText("VP Operations")).toBeTruthy();
    expect(screen.getByText("zoe@acme.test")).toBeTruthy();
    expect(screen.getByText("14 emails · 3 meetings")).toBeTruthy();
    expect(screen.getByLabelText("Contacts continuity")).toBeTruthy();
  });

  it("never infers stakeholder importance — missing role and sentiment are disclosed", () => {
    renderContacts([contact("ct-b", "Bare Person", {})]);
    expect(screen.getByText("Bare Person")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThanOrEqual(5);
    expect(screen.queryByText(/champion|decision-maker|executive/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderContacts([]);
    expect(screen.getByRole("status", { name: "Empty contacts" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderContacts([{ ...contact("ct-x", "Wrong kind", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "Contacts unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderContacts();
    await user.click(screen.getByRole("button", { name: "Select Zoe Adams" }));
    expect(onSelect).toHaveBeenCalledWith("ct-1");
  });
});

describe("TasksAdapter", () => {
  function task(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "task",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderTasks(
    records: AuthorizedSpineEntity[] = [
      task("t-1", "Prepare QBR deck", {
        status: "in-progress",
        priority: "high",
        assignee: { name: "Maya", initials: "MA" },
        due_date: "2026-08-05",
        account_name: "Acme Corp",
      }),
      task("t-2", "Send renewal brief", {
        status: "todo",
        due_date: "2026-08-20",
        owner: "Lee",
      }),
      task("t-3", "Archive onboarding", { status: "done", due_date: "2026-08-01" }),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <TasksAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders execution evidence with open work first and authorized status verbatim", () => {
    renderTasks();
    const rows = screen.getAllByRole("row").slice(1);
    expect(within(rows[0]!).getByText("Prepare QBR deck")).toBeTruthy();
    expect(within(rows[1]!).getByText("Send renewal brief")).toBeTruthy();
    expect(within(rows[2]!).getByText("Archive onboarding")).toBeTruthy();
    expect(screen.getByText("Execution truth")).toBeTruthy();
    expect(screen.getByText("Maya")).toBeTruthy();
    expect(screen.getByText("Lee")).toBeTruthy();
    expect(screen.getByText("done")).toBeTruthy();
    expect(screen.getByLabelText("Tasks continuity")).toBeTruthy();
  });

  it("marks overdue only from an authoritative past due date plus open status", () => {
    renderTasks([
      task("t-open", "Past due open", { status: "in-progress", due_date: "2026-08-01" }),
      task("t-done", "Past due done", { status: "done", due_date: "2026-08-01" }),
      task("t-nostatus", "Past due unknown", { due_date: "2026-08-01" }),
      task("t-verbatim", "Marked by source", { status: "overdue" }),
    ]);
    const rows = screen.getAllByRole("row").slice(1);
    const rowFor = (name: string) => rows.find((row) => within(row).queryByText(name) !== null)!;
    // Open tasks sort before terminal; the derived Overdue badge appears only
    // on the open past-due task — verbatim "overdue" renders as status, and a
    // missing status never gets an inferred overdue or completion state.
    const open = rowFor("Past due open");
    expect(within(open).getByText("Overdue")).toBeTruthy();
    const unknown = rowFor("Past due unknown");
    expect(within(unknown).queryByText("Overdue")).toBeNull();
    expect(within(unknown).getAllByText("Not available").length).toBeGreaterThanOrEqual(1);
    const verbatim = rowFor("Marked by source");
    expect(within(verbatim).getByText("overdue")).toBeTruthy();
    expect(within(verbatim).queryByText("Overdue")).toBeNull();
    const done = rowFor("Past due done");
    expect(within(done).queryByText("Overdue")).toBeNull();
    expect(rows[rows.length - 1]).toBe(done);
  });

  it("renders an honest empty state", () => {
    renderTasks([]);
    expect(screen.getByRole("status", { name: "Empty tasks" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderTasks([{ ...task("t-x", "Wrong kind", {}), entity_type: "contact" }]);
    expect(screen.getByRole("status", { name: "Tasks unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderTasks();
    await user.click(screen.getByRole("button", { name: "Select Prepare QBR deck" }));
    expect(onSelect).toHaveBeenCalledWith("t-1");
  });
});

describe("InitiativesAdapter", () => {
  function initiative(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "initiative",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderInitiatives(
    records: AuthorizedSpineEntity[] = [
      initiative("ini-1", "Adoption sprint", {
        status: "On Track",
        phase: "Execution",
        priority: "P1",
        account: "Acme Corp",
        owner_mulesoft: "Maya",
        target_completion_date: "2026-09-15",
      }),
      initiative("ini-2", "QBR cadence", { status: "At Risk", priority: "P2" }),
      initiative("ini-3", "Untracked work", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <InitiativesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups initiatives by authorized lifecycle and renders evidence verbatim", () => {
    renderInitiatives([
      initiative("ini-1", "Adoption sprint", {
        status: "On Track",
        phase: "Execution",
        priority: "P1",
        account_name: "Acme Corp",
        owner_platform: "Maya",
        owner_customer: "Lee",
        target_completion_date: "2026-09-15",
        expected_annual_benefit_usd: 180000,
      }),
      initiative("ini-2", "QBR cadence", { status: "At Risk", phase: "Planning" }),
      initiative("ini-3", "Untracked work", {}),
    ]);
    // Grouping, verbatim evidence, and disclosure are the contract — copy text
    // may vary, so assertions target semantics rather than exact labels.
    expect(screen.getAllByText(/authorized initiative/).length).toBeGreaterThanOrEqual(1);
    const execution = screen.getByRole("region", { name: "Execution initiatives" });
    expect(within(execution).getByText("Adoption sprint")).toBeTruthy();
    expect(within(execution).getByText("On Track")).toBeTruthy();
    expect(within(execution).getAllByText(/P1/).length).toBeGreaterThanOrEqual(1);
    expect(within(execution).getAllByText(/Acme Corp/).length).toBeGreaterThanOrEqual(1);
    expect(within(execution).getAllByText(/Maya/).length).toBeGreaterThanOrEqual(1);
    expect(within(execution).getByText("Sep 15, 2026")).toBeTruthy();
    expect(within(execution).getByText("$180,000")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Planning initiatives" })).toBeTruthy();
    const unspecified = screen.getByRole("region", { name: "Unspecified initiatives" });
    expect(within(unspecified).getByText("Untracked work")).toBeTruthy();
    expect(screen.getAllByText(/without a (phase|status)/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByLabelText("Initiatives continuity")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderInitiatives([]);
    expect(screen.getByRole("status", { name: "Empty initiatives" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderInitiatives([{ ...initiative("i-x", "Wrong kind", {}), entity_type: "task" }]);
    expect(screen.getByRole("status", { name: "Initiatives unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderInitiatives();
    await user.click(screen.getByRole("button", { name: "Select Adoption sprint" }));
    expect(onSelect).toHaveBeenCalledWith("ini-1");
  });
});

describe("StrategicObjectivesAdapter", () => {
  function objective(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "objective",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderObjectives(
    records: AuthorizedSpineEntity[] = [
      objective("obj-1", "Cut onboarding time 40%", {
        strategic_pillar: "Growth",
        status: "On Track",
        health_indicator: "Green",
        progress_percent: 65,
        business_owner: "VP Success",
        business_driver: "Time to value",
        platform_relevance: "High",
        target_date: "2026-12-31",
        account_name: "Acme Corp",
        quantified_goal: "Onboarding under 30 days",
        business_value_usd: 250000,
      }),
      objective("obj-2", "Reduce churn", { strategic_pillar: "Retention", status: "At Risk" }),
      objective("obj-3", "Unaligned work", { progress_percent: 95 }),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <StrategicObjectivesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups objectives by authorized pillar and renders evidence verbatim", () => {
    renderObjectives();
    expect(screen.getAllByText(/authorized objective/).length).toBeGreaterThanOrEqual(1);
    const growth = screen.getByRole("region", { name: "Growth objectives" });
    expect(within(growth).getByText("Cut onboarding time 40%")).toBeTruthy();
    expect(within(growth).getByText("Green")).toBeTruthy();
    expect(within(growth).getByText("On Track")).toBeTruthy();
    expect(within(growth).getByText(/^65%.*progress$/)).toBeTruthy();
    expect(within(growth).getByText("Time to value")).toBeTruthy();
    expect(within(growth).getByText("High")).toBeTruthy();
    expect(within(growth).getByText("$250,000")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Retention objectives" })).toBeTruthy();
    expect(screen.getByLabelText("Strategic objectives continuity")).toBeTruthy();
  });

  it("never derives health from progress and discloses missing pillar", () => {
    renderObjectives();
    // obj-3 has 95% progress but no authorized health indicator — no health
    // chip is fabricated, and the missing pillar groups under Unspecified.
    const unspecified = screen.getByRole("region", { name: "Unspecified objectives" });
    expect(within(unspecified).getByText("Unaligned work")).toBeTruthy();
    expect(within(unspecified).getByText(/^95%.*progress$/)).toBeTruthy();
    expect(within(unspecified).queryByText(/Green|Amber|Red/)).toBeNull();
    expect(screen.getAllByText(/without a pillar/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/without a health indicator/).length).toBeGreaterThanOrEqual(1);
  });

  it("renders an honest empty state", () => {
    renderObjectives([]);
    expect(screen.getByRole("status", { name: "Empty strategic objectives" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderObjectives([{ ...objective("o-x", "Wrong kind", {}), entity_type: "initiative" }]);
    expect(screen.getByRole("status", { name: "Strategic objectives unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderObjectives();
    await user.click(screen.getByRole("button", { name: "Select Cut onboarding time 40%" }));
    expect(onSelect).toHaveBeenCalledWith("obj-1");
  });
});

describe("StakeholderOutcomesAdapter", () => {
  function outcome(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "outcome",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderOutcomes(
    records: AuthorizedSpineEntity[] = [
      outcome("oc-1", "Adoption milestone", {
        stakeholder_name: "Maya Chen",
        stakeholder_type: "Champion",
        owner: "Lee",
        success_metric_name: "Weekly active teams",
        baseline_value: 4,
        target_value: 12,
        current_value: 9,
        unit: "teams",
        status: "On Track",
        target_date: "2026-10-01",
      }),
      outcome("oc-2", "Cost reduction", { stakeholder_name: "Raj", status: "At Risk" }),
      outcome("oc-3", "Unmeasured outcome", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <StakeholderOutcomesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders stakeholder, target, and actual as independent verbatim evidence", () => {
    renderOutcomes();
    expect(screen.getByText("Outcome truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Adoption milestone/ });
    expect(within(row).getByText(/Maya Chen/)).toBeTruthy();
    expect(within(row).getByText(/Champion/)).toBeTruthy();
    expect(within(row).getByText("Lee")).toBeTruthy();
    expect(within(row).getByText("Weekly active teams")).toBeTruthy();
    expect(within(row).getByText("4 teams")).toBeTruthy();
    expect(within(row).getByText("12 teams")).toBeTruthy();
    expect(within(row).getByText("9 teams")).toBeTruthy();
    expect(within(row).getByText("On Track")).toBeTruthy();
    expect(within(row).getByText("Oct 1, 2026")).toBeTruthy();
    expect(screen.getByLabelText("Stakeholder outcomes continuity")).toBeTruthy();
  });

  it("discloses missing outcome evidence instead of normalizing to zero", () => {
    renderOutcomes();
    const row = screen.getByRole("row", { name: /Unmeasured outcome/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(5);
    expect(within(row).queryByText(/^0/)).toBeNull();
    expect(screen.getByText(/1 without a status/)).toBeTruthy();
    expect(screen.getByText(/2 without a current value/)).toBeTruthy();
  });

  it("never derives status or achievement from variance", () => {
    renderOutcomes([
      outcome("oc-x", "Under target", {
        target_value: 100,
        current_value: 10,
        unit: "seats",
      }),
    ]);
    const row = screen.getByRole("row", { name: /Under target/ });
    // 10/100 authorized values but no authorized achievement or status —
    // neither a computed 10% nor an inferred "At Risk" may appear.
    expect(within(row).getByText("100 seats")).toBeTruthy();
    expect(within(row).getByText("10 seats")).toBeTruthy();
    expect(within(row).queryByText(/10%/)).toBeNull();
    expect(within(row).queryByText(/at risk|behind|off track/i)).toBeNull();
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(2);
  });

  it("renders an honest empty state", () => {
    renderOutcomes([]);
    expect(screen.getByRole("status", { name: "Empty stakeholder outcomes" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderOutcomes([{ ...outcome("o-x", "Wrong kind", {}), entity_type: "risk" }]);
    expect(screen.getByRole("status", { name: "Stakeholder outcomes unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderOutcomes();
    await user.click(screen.getByRole("button", { name: "Select Adoption milestone" }));
    expect(onSelect).toHaveBeenCalledWith("oc-1");
  });
});

describe("RiskMatrixAdapter", () => {
  function risk(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "risk",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderRisks(
    records: AuthorizedSpineEntity[] = [
      risk("r-1", "Champion departure", {
        likelihood: "high",
        impact: "high",
        status: "active",
        owner: "Maya",
        account_name: "Acme Corp",
        detected_at: "2026-07-20",
        description: "Single-threaded relationship.",
      }),
      risk("r-2", "Adoption stall", { likelihood: "medium", impact: "low", status: "mitigating" }),
      risk("r-3", "Uncoordinated exposure", { status: "active" }),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RiskMatrixAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders the authorized distribution with independent verbatim coordinates", () => {
    renderRisks();
    expect(screen.getByText("Risk truth")).toBeTruthy();
    const cell = screen.getByRole("status", { name: "high likelihood × high impact" });
    expect(within(cell).getByText("1")).toBeTruthy();
    expect(screen.getByRole("status", { name: "medium likelihood × low impact" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Champion departure" });
    expect(card).toBeTruthy();
    const risks = screen.getByRole("region", { name: "Authorized risks" });
    expect(within(risks).getByText(/Likelihood: high · Impact: high/)).toBeTruthy();
    expect(within(risks).getByText("active")).toBeTruthy();
    expect(within(risks).getByText(/Owner: Maya/)).toBeTruthy();
    expect(within(risks).getByText(/Detected Jul 20, 2026/)).toBeTruthy();
    expect(screen.getByLabelText("Risk matrix continuity")).toBeTruthy();
  });

  it("keeps risks lacking coordinates visible outside the matrix", () => {
    renderRisks();
    const outside = screen.getByRole("region", { name: "Risks outside the matrix" });
    expect(within(outside).getByText("Uncoordinated exposure")).toBeTruthy();
    expect(
      within(outside).getByText(/Likelihood: Not available · Impact: Not available/)
    ).toBeTruthy();
    expect(screen.getByText(/1 outside the matrix/)).toBeTruthy();
  });

  it("never derives severity from likelihood × impact", () => {
    renderRisks();
    // r-1 sits at high × high — the donor mapped that cell to "Critical".
    // No authorized severity exists, so no severity label may appear.
    const risks = screen.getByRole("region", { name: "Authorized risks" });
    expect(within(risks).queryByText(/critical|severe/i)).toBeNull();
    // An explicitly authorized severity field does render verbatim.
    renderRisks([
      risk("r-9", "Authorized severity", {
        likelihood: "low",
        impact: "low",
        severity: "Critical",
      }),
    ]);
    expect(screen.getByText("Critical")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderRisks([]);
    expect(screen.getByRole("status", { name: "Empty risk matrix" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderRisks([{ ...risk("r-x", "Wrong kind", {}), entity_type: "outcome" }]);
    expect(screen.getByRole("status", { name: "Risk matrix unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderRisks();
    await user.click(screen.getByRole("button", { name: "Select Champion departure" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

describe("InsightsAdapter", () => {
  function insight(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "insight",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderInsights(
    records: AuthorizedSpineEntity[] = [
      insight("ins-1", "Expansion window detected", {
        insight_type: "opportunity",
        insight_text: "Usage crossed the expansion threshold",
        status: "New",
        date_generated: "2026-08-08",
        account_name: "Acme Corp",
        csm: "Maya",
        source: "twin-synthesis",
        confidence: 82,
        recommended_action: "Review expansion proposal",
        linked_metric: "Weekly active seats",
        linked_initiative: "Seats expansion",
      }),
      insight("ins-2", "Champion silence", {
        insight_type: "risk",
        date_generated: "2026-08-05",
        account_name: "Globex",
        status: "Acknowledged",
      }),
      insight("ins-3", "Undated synthesis", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <InsightsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("preserves provenance verbatim: type, status, generated date, source, confidence, evidence", () => {
    renderInsights();
    expect(screen.getByText("Insight truth")).toBeTruthy();
    const item = screen
      .getByRole("button", { name: "Select Expansion window detected" })
      .closest("li")!;
    const scope = within(item);
    expect(scope.getByText("opportunity")).toBeTruthy();
    expect(scope.getByText("New")).toBeTruthy();
    expect(scope.getByText(/Acme Corp/)).toBeTruthy();
    expect(scope.getByText(/Maya/)).toBeTruthy();
    expect(scope.getByText(/generated Aug 8, 2026/)).toBeTruthy();
    expect(scope.getByText(/via twin-synthesis/)).toBeTruthy();
    expect(scope.getByText(/confidence 82%/)).toBeTruthy();
    expect(scope.getByText(/Recommended: Review expansion proposal/)).toBeTruthy();
    expect(scope.getByText(/Evidence: Weekly active seats · Seats expansion/)).toBeTruthy();
    expect(screen.getByLabelText("Insights continuity")).toBeTruthy();
  });

  it("discloses missing provenance instead of synthesizing it", () => {
    renderInsights();
    const item = screen.getByRole("button", { name: "Select Undated synthesis" }).closest("li")!;
    const scope = within(item);
    expect(scope.getByText(/generated date unavailable/)).toBeTruthy();
    expect(scope.queryByText(/confidence/)).toBeNull();
    expect(scope.queryByText(/via /)).toBeNull();
    expect(scope.queryByText(/^New$|^Acknowledged$|^Actioned$|^Dismissed$/)).toBeNull();
    expect(screen.getByText(/1 without a generated timestamp/)).toBeTruthy();
  });

  it("never converts an insight into an action or inferred status", () => {
    renderInsights([
      insight("ins-x", "Bare synthesis", {
        recommended_action: "Call the champion",
        insight_text: "Champion engagement dropped",
      }),
    ]);
    const item = screen.getByRole("button", { name: "Select Bare synthesis" }).closest("li")!;
    const scope = within(item);
    // The recommendation is evidence text, never a control.
    expect(scope.getByText(/Recommended: Call the champion/)).toBeTruthy();
    expect(scope.queryByRole("button", { name: /call the champion/i })).toBeNull();
    // No authorized status → no fabricated lifecycle chip.
    expect(scope.queryByText(/^New$|^Acknowledged$|^Actioned$|^Dismissed$/)).toBeNull();
    expect(scope.queryByText(/open|pending|todo/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderInsights([]);
    expect(screen.getByRole("status", { name: "Empty insights" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderInsights([{ ...insight("i-x", "Wrong kind", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "Insights unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderInsights();
    await user.click(screen.getByRole("button", { name: "Select Expansion window detected" }));
    expect(onSelect).toHaveBeenCalledWith("ins-1");
  });
});

describe("DashboardAdapter", () => {
  function account(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "account",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderDashboard(
    records: AuthorizedSpineEntity[] = [
      account("a-1", "Acme Corp", {
        health_score: 92,
        arr: 120000,
        renewal_date: "2026-08-25",
      }),
      account("a-2", "Globex", { health_score: 68, arr: 80000, renewal_date: "2026-12-01" }),
      account("a-3", "Initech", { health_score: 41 }),
      account("a-4", "Umbrella", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <DashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("aggregates only values present in the authorized payload", () => {
    renderDashboard();
    expect(screen.getByText("Overview truth")).toBeTruthy();
    // 4 accounts, 3 scored, avg = round((92+68+41)/3) = 67
    expect(
      screen.getByText(
        (_content, el) => el?.textContent === "4 authorized accounts · 3 scored · 1 without a score"
      )
    ).toBeTruthy();
    expect(screen.getByText("67")).toBeTruthy();
    expect(screen.getByText("over 3 scored")).toBeTruthy();
    // ARR sums only the two accounts carrying arr
    expect(screen.getByText("$200,000")).toBeTruthy();
    expect(screen.getByText(/across 2 of 4/)).toBeTruthy();
    // Only Acme's renewal date falls inside 30d of now
    expect(screen.getByText("authorized dates only")).toBeTruthy();
    // Bands: 1 healthy, 1 at-risk, 1 critical, 1 unscored
    const dist = screen.getByLabelText("Health distribution");
    const rows = within(dist).getAllByRole("listitem");
    expect(within(rows[0]).getByText("1")).toBeTruthy();
    expect(within(rows[1]).getByText("1")).toBeTruthy();
    expect(within(rows[2]).getByText("1")).toBeTruthy();
    expect(within(rows[3]).getByText("1")).toBeTruthy();
    expect(screen.getByLabelText("Dashboard continuity")).toBeTruthy();
  });

  it("never assigns a score or state to unscored records", () => {
    renderDashboard([account("a-x", "Unmeasured Co", {})]);
    expect(
      screen.getByText(
        (_content, el) => el?.textContent === "1 authorized account · 0 scored · 1 without a score"
      )
    ).toBeTruthy();
    const dist = screen.getByLabelText("Health distribution");
    const rows = within(dist).getAllByRole("listitem");
    expect(within(rows[0]).getByText("0")).toBeTruthy();
    expect(within(rows[3]).getByText("1")).toBeTruthy();
    // No authorized scores → no average, no ARR sum, no lowest-scored list
    expect(screen.getAllByText("Not available").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("No authorized health scores were returned.")).toBeTruthy();
  });

  it("does not recompute health or renewal state from unrelated evidence", () => {
    renderDashboard([
      account("a-x", "Verbatim Co", {
        health_score: 95,
        renewal_date: "2026-09-01",
        signal_count: 7,
        open_risks: 3,
      }),
    ]);
    // Authorized 95 is healthy — the summary must not demote it because of
    // unrelated metadata fields the contract does not define.
    const dist = screen.getByLabelText("Health distribution");
    const rows = within(dist).getAllByRole("listitem");
    expect(within(rows[2]).getByText("1")).toBeTruthy();
    expect(within(rows[0]).getByText("0")).toBeTruthy();
    const lowest = screen.getByLabelText("Lowest scored accounts");
    expect(within(lowest).getByText("95")).toBeTruthy();
    expect(screen.queryByText(/3 risk|7 signal/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty dashboard" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderDashboard([{ ...account("a-x", "Wrong kind", {}), entity_type: "insight" }]);
    expect(screen.getByRole("status", { name: "Dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Initech" }));
    expect(onSelect).toHaveBeenCalledWith("a-3");
  });
});

describe("AccountsAdapter", () => {
  function account(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "account",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderAccounts(
    records: AuthorizedSpineEntity[] = [
      account("a-1", "Acme Corp", {
        tier: "Enterprise",
        industry: "Manufacturing",
        health_score: 82,
        arr: 120000,
        csm: "Maya",
        renewal_date: "2026-11-01",
      }),
      account("a-2", "Globex", { tier: "Mid-Market", health_score: 55, arr: 45000 }),
      account("a-3", "Umbrella", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <AccountsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders the portfolio verbatim from authorized account evidence", () => {
    renderAccounts();
    expect(screen.getByText("Portfolio truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Acme Corp/ });
    expect(within(row).getByText("Enterprise")).toBeTruthy();
    expect(within(row).getByText("Manufacturing")).toBeTruthy();
    expect(within(row).getByText("82")).toBeTruthy();
    expect(within(row).getByText("$120,000")).toBeTruthy();
    expect(within(row).getByText("Maya")).toBeTruthy();
    expect(within(row).getByText("Nov 1, 2026")).toBeTruthy();
    expect(screen.getByText(/1 without a score · 2 without a renewal date/)).toBeTruthy();
    expect(screen.getByLabelText("Accounts continuity")).toBeTruthy();
  });

  it("discloses missing business data instead of zeroing it", () => {
    renderAccounts();
    const row = screen.getByRole("row", { name: /Umbrella/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
    expect(within(row).queryByText(/^0|\$0/)).toBeNull();
  });

  it("never derives health or risk state from the portfolio summary", () => {
    renderAccounts([account("a-x", "Unscored Co", { arr: 500000, open_incidents: 9 })]);
    const row = screen.getByRole("row", { name: /Unscored Co/ });
    // High ARR and unrelated incident metadata do not synthesize a score or band.
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
    expect(within(row).queryByText(/healthy|critical|at risk|watch/i)).toBeNull();
    expect(screen.queryByText(/risk|healthy|critical/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderAccounts([]);
    expect(screen.getByRole("status", { name: "Empty accounts" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderAccounts([{ ...account("a-x", "Wrong kind", {}), entity_type: "task" }]);
    expect(screen.getByRole("status", { name: "Accounts unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAccounts();
    await user.click(screen.getByRole("button", { name: "Select Acme Corp" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("AccountMasterAdapter", () => {
  function account(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "account",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderMaster(
    records: AuthorizedSpineEntity[] = [
      account("am-1", "Acme Corp", {
        industry_vertical: "Manufacturing",
        industry_sub_sector: "Industrial IoT",
        geography: "Germany",
        employee_count: 4200,
        contract_type: "Enterprise",
        contract_start_date: "2025-01-01",
        contract_end_date: "2026-12-31",
        renewal_date: "2026-11-15",
        renewal_risk_level: "Medium",
        health_score: 74,
        health_score_trend_3m: "Declining",
        health_score_change: -6,
        arr: 240000,
        acv: 240000,
        customer_success_manager: "Maya Chen",
        account_executive: "Raj Patel",
        solutions_architect: "Lee Kim",
        primary_contact_name: "Anna Schmidt",
      }),
      account("am-2", "Bare Co", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <AccountMasterAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders the operating record verbatim: contract, renewal risk, trend, roster", () => {
    renderMaster();
    expect(screen.getByText("Account record truth")).toBeTruthy();
    const item = screen.getByRole("button", { name: "Select Acme Corp" }).closest("li")!;
    const scope = within(item);
    expect(scope.getByText(/Manufacturing · Industrial IoT · Germany/)).toBeTruthy();
    expect(scope.getByText(/4,200 employees/)).toBeTruthy();
    expect(scope.getByText(/Enterprise/)).toBeTruthy();
    expect(scope.getByText(/Jan 1, 2025–Dec 31, 2026/)).toBeTruthy();
    expect(scope.getByText(/Nov 15, 2026/)).toBeTruthy();
    expect(scope.getByText(/· Medium/)).toBeTruthy();
    expect(scope.getByText("74")).toBeTruthy();
    expect(scope.getByText("Declining")).toBeTruthy();
    expect(scope.getByText("-6")).toBeTruthy();
    expect(scope.getByText(/\$240,000 \/ \$240,000/)).toBeTruthy();
    expect(scope.getByText("Anna Schmidt")).toBeTruthy();
    expect(scope.getByText(/CSM Maya Chen · AE Raj Patel · SA Lee Kim/)).toBeTruthy();
    expect(screen.getByLabelText("Account master continuity")).toBeTruthy();
  });

  it("discloses missing record fields instead of fabricating a 360 composite", () => {
    renderMaster();
    const item = screen.getByRole("button", { name: "Select Bare Co" }).closest("li")!;
    const scope = within(item);
    expect(scope.getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
    expect(scope.getByText(/Assigned team: Not available/)).toBeTruthy();
    expect(screen.getByText(/1 without a contract type/)).toBeTruthy();
    expect(screen.getByText(/1 without an assigned team/)).toBeTruthy();
    // No synthesized composite labels — the record is a record, not a 360.
    expect(scope.queryByText(/360|scorecard|composite|overall/i)).toBeNull();
  });

  it("renders renewal risk and health trend only as verbatim evidence", () => {
    renderMaster([
      account("am-x", "Trendless Co", {
        health_score: 95,
        renewal_date: "2026-09-01",
      }),
    ]);
    const item = screen.getByRole("button", { name: "Select Trendless Co" }).closest("li")!;
    const scope = within(item);
    expect(scope.getByText("95")).toBeTruthy();
    expect(scope.getByText(/Sep 1, 2026/)).toBeTruthy();
    // No authorized trend or risk level → neither is invented.
    expect(scope.queryByText(/improving|stable|declining/i)).toBeNull();
    expect(scope.queryByText(/low risk|high risk|critical/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderMaster([]);
    expect(screen.getByRole("status", { name: "Empty account records" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderMaster([{ ...account("am-x", "Wrong kind", {}), entity_type: "insight" }]);
    expect(screen.getByRole("status", { name: "Account records unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderMaster();
    await user.click(screen.getByRole("button", { name: "Select Acme Corp" }));
    expect(onSelect).toHaveBeenCalledWith("am-1");
  });
});

describe("ProjectsAdapter", () => {
  function project(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "project",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderProjects(
    records: AuthorizedSpineEntity[] = [
      project("p-1", "Onboarding rollout", {
        status: "in-progress",
        objective: "Complete workspace onboarding",
        account_name: "Acme Corp",
        owner: "Maya",
        progress: 60,
        priority: "high",
        start_date: "2026-07-15",
        due_date: "2026-09-30",
        task_count: 10,
        completed_tasks: 6,
        tags: ["onboarding", "q3"],
      }),
      project("p-2", "Integration phase 2", {
        status: "planning",
        account_name: "Globex",
      }),
      project("p-3", "Unstatused effort", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ProjectsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups projects by authorized status and renders evidence verbatim", () => {
    renderProjects();
    expect(screen.getByText("Project truth")).toBeTruthy();
    const group = screen.getByLabelText("Status: in-progress");
    const item = within(group)
      .getByRole("button", { name: "Select Onboarding rollout" })
      .closest("li")!;
    const scope = within(item);
    expect(scope.getByText("Complete workspace onboarding")).toBeTruthy();
    expect(scope.getByText(/Acme Corp · Maya/)).toBeTruthy();
    expect(scope.getByText("high")).toBeTruthy();
    expect(scope.getByText(/Jul 15, 2026 → Sep 30, 2026/)).toBeTruthy();
    expect(scope.getByText("60%")).toBeTruthy();
    expect(scope.getByText("6/10 tasks")).toBeTruthy();
    expect(scope.getByText("onboarding · q3")).toBeTruthy();
    expect(screen.getByText(/1 without a status/)).toBeTruthy();
    expect(screen.getByLabelText("Projects continuity")).toBeTruthy();
  });

  it("marks a past due date as date evidence only — never project health", () => {
    renderProjects([
      project("p-x", "Late but not at-risk", {
        status: "in-progress",
        due_date: "2026-08-01",
        task_count: 7,
        budget_variance: -9000,
      }),
    ]);
    const item = screen.getByRole("button", { name: "Select Late but not at-risk" }).closest("li")!;
    const scope = within(item);
    expect(scope.getByText(/Aug 1, 2026 \(past due\)/)).toBeTruthy();
    // Overdue + open tasks + budget variance do not synthesize health.
    expect(scope.queryByText(/at risk|unhealthy|critical|blocked/i)).toBeNull();
  });

  it("does not mark terminal or unstatused projects past due", () => {
    renderProjects([
      project("p-done", "Finished late", { status: "completed", due_date: "2026-08-01" }),
      project("p-none", "No status", { due_date: "2026-08-01" }),
    ]);
    expect(screen.queryByText(/past due/)).toBeNull();
  });

  it("discloses missing evidence instead of fabricating completion", () => {
    renderProjects();
    const group = screen.getByLabelText("Status: Unspecified");
    const item = within(group)
      .getByRole("button", { name: "Select Unstatused effort" })
      .closest("li")!;
    const scope = within(item);
    expect(scope.getAllByText(/Not available/).length).toBeGreaterThanOrEqual(2);
    expect(scope.queryByText(/^0%|0 tasks|in-progress|planning/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderProjects([]);
    expect(screen.getByRole("status", { name: "Empty projects" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderProjects([{ ...project("p-x", "Wrong kind", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "Projects unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderProjects();
    await user.click(screen.getByRole("button", { name: "Select Onboarding rollout" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

describe("DocumentsAdapter", () => {
  function document_(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "document",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderDocuments(
    records: AuthorizedSpineEntity[] = [
      document_("d-1", "Q3 Success Plan.pdf", {
        type: "pdf",
        version: "v3",
        source: "google-drive",
        uploaded_by: "Maya Chen",
        uploaded_at: "2026-08-02",
        account_name: "Acme Corp",
        space: "account",
      }),
      document_("d-2", "Rollout checklist", {
        type: "docx",
        uploaded_by: "Raj",
        uploaded_at: "2026-08-05",
      }),
      document_("d-3", "Bare artifact", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <DocumentsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders artifact evidence verbatim: type, version, source, owner, timestamps, linkage", () => {
    renderDocuments();
    expect(screen.getByText("Artifact truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Q3 Success Plan\.pdf/ });
    expect(within(row).getByText("pdf")).toBeTruthy();
    expect(within(row).getByText("v3")).toBeTruthy();
    expect(within(row).getByText("google-drive")).toBeTruthy();
    expect(within(row).getByText("Maya Chen")).toBeTruthy();
    expect(within(row).getByText("Aug 2, 2026")).toBeTruthy();
    expect(within(row).getByText("Acme Corp · account")).toBeTruthy();
    expect(screen.getByText(/2 without a source · 1 without an owner/)).toBeTruthy();
    expect(screen.getByLabelText("Documents continuity")).toBeTruthy();
  });

  it("never promotes a document into canonical knowledge or lifecycle state", () => {
    renderDocuments([
      document_("d-x", "Old attached doc", {
        account_name: "Acme Corp",
        uploaded_at: "2024-01-01",
        version: "v12",
      }),
    ]);
    const row = screen.getByRole("row", { name: /Old attached doc/ });
    // Age, version count, and account linkage do not create lifecycle labels.
    expect(within(row).queryByText(/stale|final|approved|archived/i)).toBeNull();
    expect(screen.queryByText(/knowledge|promoted|synced|verified/i)).toBeNull();
  });

  it("discloses missing artifact evidence instead of defaulting it", () => {
    renderDocuments();
    const row = screen.getByRole("row", { name: /Bare artifact/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(5);
    expect(within(row).queryByText(/^v?0|draft|unknown/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDocuments([]);
    expect(screen.getByRole("status", { name: "Empty documents" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderDocuments([{ ...document_("d-x", "Wrong kind", {}), entity_type: "project" }]);
    expect(screen.getByRole("status", { name: "Documents unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDocuments();
    await user.click(screen.getByRole("button", { name: "Select Q3 Success Plan.pdf" }));
    expect(onSelect).toHaveBeenCalledWith("d-1");
  });
});

describe("AccountTeamAdapter", () => {
  function member(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "team_member",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderTeam(
    records: AuthorizedSpineEntity[] = [
      member("tm-1", "Maya Chen", {
        role: "CSM",
        company: "Internal",
        title: "Senior CSM",
        account_name: "Acme Corp",
        email: "maya@iw.test",
        phone: "+1 555 0100",
        status: "active",
        last_contact: "2026-08-05",
        key_responsibilities: ["Renewals", "Escalations"],
      }),
      member("tm-2", "Raj Patel", {
        role: "AE",
        company: "Internal",
        account_name: "Globex",
      }),
      member("tm-3", "Client Stakeholder", { company: "Client", title: "VP Ops" }),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <AccountTeamAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders assignment evidence verbatim: role, side, title, account, contact, status", () => {
    renderTeam();
    expect(screen.getByText("Assignment truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Maya Chen/ });
    expect(within(row).getByText("CSM")).toBeTruthy();
    expect(within(row).getByText("Internal")).toBeTruthy();
    expect(within(row).getByText("Senior CSM")).toBeTruthy();
    expect(within(row).getByText("Acme Corp")).toBeTruthy();
    expect(within(row).getByText(/maya@iw\.test/)).toBeTruthy();
    expect(within(row).getByText("active")).toBeTruthy();
    expect(within(row).getByText(/last Aug 5, 2026/)).toBeTruthy();
    expect(within(row).getByText(/Renewals · Escalations/)).toBeTruthy();
    expect(screen.getByText(/1 without an account linkage · 2 without a status/)).toBeTruthy();
    expect(screen.getByLabelText("Account team continuity")).toBeTruthy();
  });

  it("never infers accountability or engagement from assignment activity", () => {
    renderTeam([
      member("tm-x", "Busy Person", {
        role: "CSM",
        account_name: "Acme Corp",
        meetings_last_week: 12,
        email_count: 88,
      }),
    ]);
    const row = screen.getByRole("row", { name: /Busy Person/ });
    // High activity volume does not produce engagement or accountability labels.
    expect(within(row).queryByText(/engaged|champion|accountable|primary owner/i)).toBeNull();
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
  });

  it("renders an honest empty state", () => {
    renderTeam([]);
    expect(screen.getByRole("status", { name: "Empty account team" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderTeam([{ ...member("tm-x", "Wrong kind", {}), entity_type: "contact" }]);
    expect(screen.getByRole("status", { name: "Account team unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderTeam();
    await user.click(screen.getByRole("button", { name: "Select Maya Chen" }));
    expect(onSelect).toHaveBeenCalledWith("tm-1");
  });
});

describe("PeopleTeamAdapter", () => {
  function member(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "team_member",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderPeople(
    records: AuthorizedSpineEntity[] = [
      member("pt-1", "Maya Chen", {
        role: "CSM",
        department: "Customer Success",
        region: "EMEA",
        active_status: "Active",
        email: "maya@iw.test",
        accounts_assigned: ["Acme Corp", "Globex", "Initech"],
        total_arr_managed: 450000,
        avg_health_score: 71,
        at_risk_account_count: 1,
      }),
      member("pt-2", "Raj Patel", {
        role: "AE",
        region: "NA",
        account_count: 8,
      }),
      member("pt-3", "Unrostered", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <PeopleTeamAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders roster and workload evidence verbatim", () => {
    renderPeople();
    expect(screen.getByText("Roster truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Maya Chen/ });
    expect(within(row).getByText("CSM")).toBeTruthy();
    expect(within(row).getByText("Customer Success")).toBeTruthy();
    expect(within(row).getByText("EMEA")).toBeTruthy();
    expect(within(row).getByText("Active")).toBeTruthy();
    expect(within(row).getByText("3")).toBeTruthy();
    expect(within(row).getByText("$450,000")).toBeTruthy();
    expect(within(row).getByText("71")).toBeTruthy();
    expect(within(row).getByText(/1 at risk/)).toBeTruthy();
    expect(screen.getByText(/2 without a status · 1 without assigned accounts/)).toBeTruthy();
    expect(screen.getByLabelText("People team continuity")).toBeTruthy();
  });

  it("never converts workload or activity into stakeholder importance", () => {
    renderPeople([
      member("pt-x", "Heavy Load", {
        role: "CSM",
        account_count: 24,
        at_risk_account_count: 9,
        interaction_score: 99,
      }),
    ]);
    const row = screen.getByRole("row", { name: /Heavy Load/ });
    expect(within(row).getByText("24")).toBeTruthy();
    // Volume and risk counts do not synthesize importance or health verdicts.
    expect(within(row).queryByText(/critical|overloaded|key person|champion/i)).toBeNull();
    expect(screen.queryByText(/unhealthy|critical workload/i)).toBeNull();
  });

  it("discloses missing roster fields instead of defaulting them", () => {
    renderPeople();
    const row = screen.getByRole("row", { name: /Unrostered/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(5);
    expect(within(row).queryByText(/^0|\$0|0 at risk/)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderPeople([]);
    expect(screen.getByRole("status", { name: "Empty people team" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderPeople([{ ...member("pt-x", "Wrong kind", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "People team unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPeople();
    await user.click(screen.getByRole("button", { name: "Select Maya Chen" }));
    expect(onSelect).toHaveBeenCalledWith("pt-1");
  });
});

describe("IntelligenceCenterAdapter (multi-kind synthesis surface)", () => {
  function record(
    id: string,
    type: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: type,
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderCenter(
    byKind: Record<string, AuthorizedSpineEntity[]> = {
      account: [
        record("acct-1", "account", "Acme Corp", {
          health_score: 42,
          arr: 120000,
          renewal_date: "2026-08-20",
        }),
        record("acct-2", "account", "Globex", { health_score: 88, arr: 80000 }),
        record("acct-3", "account", "Unscored Co", {}),
      ],
      risk: [
        record("r-1", "risk", "Champion exit", { severity: "critical", status: "open" }),
        record("r-2", "risk", "Adoption dip", {
          likelihood: "high",
          impact: "high",
          status: "open",
        }),
        record("r-3", "risk", "Resolved risk", { status: "closed" }),
      ],
      insight: [record("i-1", "insight", "Usage dropped", { date_generated: "2026-08-08" })],
      team_member: [
        record("tm-1", "team_member", "Maya Chen", {
          role: "CSM",
          region: "West",
          account_count: 12,
          arr_managed: 900000,
          avg_health: 71,
          status: "Active",
        }),
      ],
    },
    onSelect = vi.fn()
  ) {
    render(
      <IntelligenceCenterAdapter
        entitiesByKind={byKind}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized rollups with coverage disclosure", () => {
    renderCenter();
    expect(screen.getByText("Intelligence truth")).toBeTruthy();
    expect(screen.getByText("65")).toBeTruthy(); // avg over 2 scored
    expect(screen.getByText("over 2 scored")).toBeTruthy();
    expect(screen.getByText("$200,000")).toBeTruthy();
    expect(screen.getByText("across 2 of 3")).toBeTruthy();
    expect(screen.getByText("authorized dates only")).toBeTruthy();
    expect(screen.getByLabelText("Intelligence Center continuity")).toBeTruthy();
  });

  it("groups authorized scores into disclosed buckets without inventing states", () => {
    renderCenter();
    const section = screen.getByRole("region", { name: "Score distribution" });
    expect(within(section).getByText("score 40–69")).toBeTruthy();
    expect(within(section).getByText("score ≥70")).toBeTruthy();
    expect(within(section).getByText("unscored")).toBeTruthy();
    // No canonical health band is manufactured.
    expect(within(section).queryByText(/healthy|at risk|critical/i)).toBeNull();
  });

  it("counts only authorized open risks and explicit critical severity", () => {
    renderCenter();
    expect(screen.getByText("verbatim severity only")).toBeTruthy();
    const open = screen.getByRole("region", { name: "Open risks" });
    expect(within(open).getByText("Champion exit")).toBeTruthy();
    expect(within(open).getByText("Adoption dip")).toBeTruthy();
    expect(within(open).queryByText("Resolved risk")).toBeNull();
    // High likelihood × high impact is never counted as critical: only r-1.
    const criticalCard = screen.getByText("Explicit critical").closest("div")!;
    expect(within(criticalCard).getByText("1")).toBeTruthy();
  });

  it("renders team coverage verbatim — never recomputed aggregates", () => {
    renderCenter();
    const section = screen.getByRole("region", { name: "Team coverage" });
    expect(within(section).getByText("Maya Chen")).toBeTruthy();
    expect(within(section).getByText("CSM")).toBeTruthy();
    expect(within(section).getByText("12")).toBeTruthy();
    expect(within(section).getByText("71")).toBeTruthy();
  });

  it("renders an honest partial state when declared kinds are missing", () => {
    renderCenter({ account: [record("acct-1", "account", "Acme Corp", { health_score: 55 })] });
    expect(
      screen.getByText(
        (_, element) => element?.textContent === "1 authorized records across 1 kind"
      )
    ).toBeTruthy();
    expect(screen.getByText("No authorized open risks were returned.")).toBeTruthy();
    expect(screen.getByText("No authorized team records were returned.")).toBeTruthy();
    expect(screen.getByText("No authorized insights were returned.")).toBeTruthy();
  });

  it("fails closed on undeclared kinds", () => {
    renderCenter({
      account: [record("acct-1", "account", "Acme Corp", {})],
      deal: [record("d-1", "deal", "Undeclared", {})],
    });
    expect(screen.getByRole("status", { name: "Intelligence Center unavailable" })).toBeTruthy();
  });

  it("fails closed when a record's entity_type does not match its bucket key", () => {
    renderCenter({
      account: [{ ...record("x", "deal", "Mislabeled", {}), entity_type: "deal" }],
    });
    expect(screen.getByRole("status", { name: "Intelligence Center unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderCenter({});
    expect(screen.getByRole("status", { name: "Empty Intelligence Center" })).toBeTruthy();
  });

  it("cannot manufacture portfolio state from unrelated metadata", () => {
    renderCenter({
      account: [
        record("acct-x", "account", "Strange Co", {
          predicted_health: 12,
          arr_estimate: 999999,
          renewal_probability: 0.2,
        }),
      ],
    });
    expect(screen.getByText(/over 0 scored/)).toBeTruthy();
    expect(screen.getByText("across 0 of 1")).toBeTruthy();
    expect(screen.queryByText(/12|999,999/)).toBeNull();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCenter();
    await user.click(screen.getByRole("button", { name: "Select Maya Chen" }));
    expect(onSelect).toHaveBeenCalledWith("tm-1");
  });
});

describe("BusinessContextAdapter", () => {
  function contextAccount(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "account",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderContext(
    records: AuthorizedSpineEntity[] = [
      contextAccount("acct-1", "Acme Corp", {
        business_model: "B2B SaaS",
        market_position: "Category leader",
        operating_environment: "Hybrid cloud",
        cloud_strategy: "Multi-cloud",
        data_classification: "Confidential",
        digital_maturity: "Advancing",
        it_complexity_score: 64,
        legacy_system_count: 7,
        key_business_challenges: ["Legacy ERP debt", "Data silos"],
        strategic_priorities_customer: ["AI adoption", "Cost reduction"],
        last_updated: "2026-08-01",
        updated_by: "Maya",
      }),
      contextAccount("acct-2", "Bare Co", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BusinessContextAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized context evidence verbatim", () => {
    renderContext();
    expect(screen.getByText("Context truth")).toBeTruthy();
    expect(screen.getByText("B2B SaaS · Category leader")).toBeTruthy();
    expect(screen.getByText("Advancing")).toBeTruthy();
    expect(screen.getByText("IT: 64/100")).toBeTruthy();
    expect(screen.getByText("Hybrid cloud")).toBeTruthy();
    expect(screen.getByText("Multi-cloud")).toBeTruthy();
    expect(screen.getByText("Confidential")).toBeTruthy();
    expect(screen.getByText("Legacy ERP debt")).toBeTruthy();
    expect(screen.getByText("AI adoption")).toBeTruthy();
    expect(screen.getByText(/legacy systems: 7 · updated Aug 1, 2026 · by Maya/)).toBeTruthy();
    expect(screen.getByLabelText("Business context continuity")).toBeTruthy();
  });

  it("discloses missing context evidence rather than normalizing it", () => {
    renderContext();
    expect(screen.getByText(/1 without a maturity rating/)).toBeTruthy();
    expect(screen.getByText(/1 without recorded challenges/)).toBeTruthy();
    const bareCard = screen.getByRole("button", { name: "Select Bare Co" }).closest("li")!;
    expect(within(bareCard).getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
    expect(within(bareCard).getByText("Update evidence unavailable")).toBeTruthy();
    // Missing maturity is disclosed, never replaced by a derived rating.
    expect(within(bareCard).queryByText(/Nascent|Developing|Advancing|Leading/)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderContext([]);
    expect(screen.getByRole("status", { name: "Empty business context" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderContext([{ ...contextAccount("acct-x", "Wrong kind", {}), entity_type: "risk" }]);
    expect(screen.getByRole("status", { name: "Business context unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderContext();
    await user.click(screen.getByRole("button", { name: "Select Acme Corp" }));
    expect(onSelect).toHaveBeenCalledWith("acct-1");
  });
});

// ─── Tranche 13 — remaining-view disposition audit ────────────────────────────
//
// Every canonical Account Success view carries a binding OR a disposition.
// A disposition records why an unbound view stays unbound (or what it would
// require) — it is not an adapter, and the bound count is never the goal.

describe("Account Success — remaining-view disposition audit", () => {
  const manifest = getProjection("account-success");
  const bound = new Set<string>(REVIEWED_ACCOUNT_SUCCESS_VIEW_IDS);
  const dispositions = new Map(
    ACCOUNT_SUCCESS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of ACCOUNT_SUCCESS_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...ACCOUNT_SUCCESS_VIEW_DISPOSITIONS,
      ...ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS,
      ...ACCOUNT_SUCCESS_AUDIT_EXTRAS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of ACCOUNT_SUCCESS_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    // Non-synthesis views must not smuggle a synthesis contract.
    for (const record of ACCOUNT_SUCCESS_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(
      ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId)
    );
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    // Capability surfaces must never appear in the view disposition table.
    for (const record of ACCOUNT_SUCCESS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });

  it("documents named audit candidates that are not manifest views", () => {
    const manifestIds = new Set(manifest.views.map((view) => view.id));
    for (const record of ACCOUNT_SUCCESS_AUDIT_EXTRAS) {
      expect(manifestIds.has(record.viewId)).toBe(false);
    }
    const extraIds = ACCOUNT_SUCCESS_AUDIT_EXTRAS.map((record) => record.viewId);
    expect(extraIds).toContain("qbrs");
    expect(extraIds).toContain("bizops");
  });
});

describe("StrategicAccountSuccessAdapter (multi-kind synthesis surface)", () => {
  function record(
    id: string,
    type: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: type,
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderStrategic(
    byKind: Record<string, AuthorizedSpineEntity[]> = {
      account: [
        record("acct-1", "account", "Acme Corp", {
          health_score: 40,
          arr: 120000,
          renewal_date: "2026-09-01",
          status: "active",
          industry_vertical: "SaaS",
        }),
        record("acct-2", "account", "Globex", {
          health_score: 90,
          arr: 300000,
          renewal_date: "2026-10-15",
          status: "active",
          industry_vertical: "Retail",
        }),
        record("acct-3", "account", "Initech", {
          status: "churned",
          industry_vertical: "SaaS",
        }),
      ],
      initiative: [
        record("init-1", "initiative", "Onboarding revamp", { status: "in_progress" }),
        record("init-2", "initiative", "Stalled rollout", { status: "blocked" }),
        record("init-3", "initiative", "Mystery effort", {}),
      ],
      objective: [record("obj-1", "objective", "Grow NRR", { status: "on_track" })],
      outcome: [record("out-1", "outcome", "Adoption target", {})],
    },
    onSelect = vi.fn()
  ) {
    render(
      <StrategicAccountSuccessAdapter
        entitiesByKind={byKind}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized rollups with coverage disclosure", () => {
    renderStrategic();
    expect(screen.getByText("Strategic truth")).toBeTruthy();
    expect(screen.getByText("65")).toBeTruthy(); // avg over 2 scored
    expect(screen.getByText("over 2 scored")).toBeTruthy();
    expect(screen.getByText("$420,000")).toBeTruthy();
    expect(screen.getByText("across 2 of 3")).toBeTruthy();
    expect(screen.getByLabelText("Strategic view continuity")).toBeTruthy();
  });

  it("counts verbatim statuses — never recomputes retention or posture", () => {
    renderStrategic();
    expect(screen.getByText("2 of 3")).toBeTruthy(); // 2 of 3 statused accounts carry "active"
    const posture = screen.getByRole("region", { name: "Execution posture" });
    expect(within(posture).getByText("Initiatives — active")).toBeTruthy();
    expect(within(posture).getByText("Initiatives — blocked")).toBeTruthy();
    expect(within(posture).getByText("Initiatives — no authorized status")).toBeTruthy();
    // No retention rate or health state is derived.
    expect(screen.queryByText(/retention|churn/i)).toBeNull();
  });

  it("groups industry mix verbatim with disclosed coverage", () => {
    renderStrategic();
    const mix = screen.getByRole("region", { name: "Industry mix" });
    expect(within(mix).getByText("SaaS")).toBeTruthy();
    expect(within(mix).getByText("Retail")).toBeTruthy();
    expect(within(mix).getByText(/\$120,000/)).toBeTruthy();
  });

  it("renders renewals inside 90 days from authorized dates only", () => {
    renderStrategic();
    const section = screen.getByRole("region", { name: "Renewals inside 90 days" });
    expect(within(section).getByText("Acme Corp")).toBeTruthy();
    expect(within(section).getByText("Globex")).toBeTruthy();
    // Initech has no authorized renewal date — not surfaced.
    expect(within(section).queryByText("Initech")).toBeNull();
  });

  it("renders an honest partial state when declared kinds are missing", () => {
    renderStrategic({ account: [record("acct-1", "account", "Acme Corp", {})] });
    expect(
      screen.getByText((_, element) =>
        (element?.textContent ?? "").startsWith("1 authorized records across 1 kind")
      )
    ).toBeTruthy();
    expect(screen.getByText("No authorized renewals due within 90 days.")).toBeTruthy();
  });

  it("fails closed on undeclared kinds or mislabeled records", () => {
    renderStrategic({
      account: [record("acct-1", "account", "Acme Corp", {})],
      deal: [record("d-1", "deal", "Undeclared", {})],
    });
    expect(screen.getByRole("status", { name: "Strategic view unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderStrategic({});
    expect(screen.getByRole("status", { name: "Empty strategic view" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderStrategic();
    await user.click(screen.getByRole("button", { name: "Select Globex" }));
    expect(onSelect).toHaveBeenCalledWith("acct-2");
  });
});

describe("CompanyGrowthAdapter", () => {
  function metric(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "growth_metric",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderGrowth(
    records: AuthorizedSpineEntity[] = [
      metric("gm-1", "Net revenue retention", {
        category: "Revenue",
        value: 118,
        unit: "%",
        trend: "improving",
        delta: "+4 pts",
        period: "Q3 2026",
        source: "finance",
      }),
      metric("gm-2", "Logo churn", {
        category: "Revenue",
        value: 3,
        unit: "%",
        trend: "stable",
      }),
      metric("gm-3", "CS headcount", { category: "Team", value: 14 }),
      metric("gm-4", "Unscoped metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CompanyGrowthAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric evidence verbatim, grouped by verbatim category", () => {
    renderGrowth();
    expect(screen.getByText("Growth truth")).toBeTruthy();
    const revenue = screen.getByRole("region", { name: "Metrics: Revenue" });
    expect(within(revenue).getByText("Net revenue retention")).toBeTruthy();
    expect(within(revenue).getByText("118")).toBeTruthy();
    expect(within(revenue).getAllByText("%").length).toBeGreaterThanOrEqual(1);
    expect(within(revenue).getByText(/trend improving/)).toBeTruthy();
    expect(within(revenue).getByText("+4 pts")).toBeTruthy();
    expect(within(revenue).getByText("Q3 2026")).toBeTruthy();
    expect(within(revenue).getByText("via finance")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Metrics: Team" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Metrics: Uncategorized" })).toBeTruthy();
    expect(screen.getByLabelText("Company growth continuity")).toBeTruthy();
  });

  it("discloses missing metric evidence rather than fabricating values", () => {
    renderGrowth();
    expect(screen.getByText(/1 without a value/)).toBeTruthy();
    expect(screen.getByText(/1 without a category/)).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Unscoped metric" }).closest("div")!;
    expect(within(card).getAllByText("Not available").length).toBeGreaterThanOrEqual(1);
    // A bare metric is never assigned a trend.
    expect(within(card).queryByText(/improving|declining|stable/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderGrowth([]);
    expect(screen.getByRole("status", { name: "Empty company growth" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderGrowth([{ ...metric("x", "Wrong", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "Company growth unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderGrowth();
    await user.click(screen.getByRole("button", { name: "Select CS headcount" }));
    expect(onSelect).toHaveBeenCalledWith("gm-3");
  });
});

describe("ValueStreamsAdapter", () => {
  function stream(
    id: string,
    name: string,
    metadata: Record<string, unknown>
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "value_stream",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderStreams(
    records: AuthorizedSpineEntity[] = [
      stream("vs-1", "Order-to-cash", {
        account: "Acme Corp",
        business_process: "Billing",
        process_owner: "RevOps",
        cycle_time_baseline_hours: 120,
        cycle_time_current_hours: 48,
        cycle_time_target_hours: 24,
        cycle_time_reduction_percent: 60,
        total_business_value_usd: 450000,
        operational_risk_level: "Medium",
        linked_strategic_objectives: ["obj-1", "obj-2"],
        enabled_capabilities: ["cap-1"],
      }),
      stream("vs-2", "Onboarding flow", {
        account: "Globex",
        cycle_time_baseline_hours: 80,
        cycle_time_current_hours: 10,
        total_business_value_usd: 120000,
      }),
      stream("vs-3", "Bare stream", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ValueStreamsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders independent cycle-time columns and verbatim risk evidence", () => {
    renderStreams();
    expect(screen.getByText("Value stream truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Order-to-cash/ });
    expect(within(row).getByText("120")).toBeTruthy();
    expect(within(row).getByText("48")).toBeTruthy();
    expect(within(row).getByText("24")).toBeTruthy();
    expect(within(row).getByText("60%")).toBeTruthy();
    expect(within(row).getByText("Medium")).toBeTruthy();
    expect(within(row).getByText(/2 objectives · 1 capability/)).toBeTruthy();
    expect(screen.getByText("$570,000")).toBeTruthy();
    expect(screen.getByText("across 2 of 3")).toBeTruthy();
    expect(screen.getByLabelText("Value streams continuity")).toBeTruthy();
  });

  it("never recomputes reduction from hour fields", () => {
    renderStreams();
    // vs-2 carries 80h baseline and 10h current (an 87.5% drop) but NO
    // authorized reduction field — the adapter must not invent the percent.
    const row = screen.getByRole("row", { name: /Onboarding flow/ });
    expect(within(row).getByText("80")).toBeTruthy();
    expect(within(row).getByText("10")).toBeTruthy();
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(1);
    expect(within(row).queryByText(/87|88%/)).toBeNull();
    // The average covers only the one record with an authorized reduction.
    expect(screen.getByText("over 1 with authorized reduction")).toBeTruthy();
  });

  it("discloses missing evidence rather than fabricating values", () => {
    renderStreams();
    expect(screen.getByText(/2 without a risk rating/)).toBeTruthy();
    const bare = screen.getByRole("row", { name: /Bare stream/ });
    expect(within(bare).getAllByText("Not available").length).toBeGreaterThanOrEqual(6);
  });

  it("renders an honest empty state", () => {
    renderStreams([]);
    expect(screen.getByRole("status", { name: "Empty value streams" })).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderStreams([{ ...stream("x", "Wrong", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "Value streams unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderStreams();
    await user.click(screen.getByRole("button", { name: "Select Onboarding flow" }));
    expect(onSelect).toHaveBeenCalledWith("vs-2");
  });
});

// ─── Sales Ops S1 — deals + contacts ─────────────────────────────────────────
//
// Single-kind entity surfaces. The key invariants: verbatim evidence only —
// probability is never a forecast, stage is never health, close date is
// never committed revenue, title is never buying authority, interaction
// volume is never relationship strength.

function salesEntity(
  id: string,
  type: string,
  name: string,
  metadata: Record<string, unknown>
): AuthorizedSpineEntity {
  return {
    id,
    entity_type: type,
    name,
    status: typeof metadata.status === "string" ? metadata.status : undefined,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  };
}

const SALES_NOW = new Date("2026-08-09T08:00:00.000Z");

describe("SalesDealsAdapter", () => {
  const fixture = [
    salesEntity("deal-1", "deal", "Acme Expansion", {
      stage: "proposal",
      amount: 85000,
      currency: "USD",
      probability: 60,
      owner: "Priya Nair",
      close_date: "2026-09-30",
      account_name: "Acme Corp",
    }),
    salesEntity("deal-2", "deal", "Globex Renewal", {
      stage: "negotiation",
      probability: 80,
      owner: "Sam Ortiz",
      close_date: "2026-08-20",
      account_name: "Globex",
    }),
    salesEntity("deal-3", "deal", "Initech New Logo", {}),
  ];

  function renderDeals(entities = fixture, onSelect = vi.fn(), selectedId: string | null = null) {
    render(
      <SalesDealsAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim stage, amount, probability, owner, close date, and account", () => {
    renderDeals();
    expect(screen.getByText("proposal")).toBeTruthy();
    expect(screen.getByText("negotiation")).toBeTruthy();
    expect(screen.getByText("$85,000")).toBeTruthy();
    expect(screen.getByText("60%")).toBeTruthy();
    expect(screen.getByText("Priya Nair")).toBeTruthy();
    expect(screen.getByText("Sep 30, 2026")).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never promotes probability into forecast, weighted pipeline, or win likelihood", () => {
    renderDeals([
      salesEntity("deal-x", "deal", "Big Deal", {
        stage: "proposal",
        probability: 95,
        amount: 500000,
        forecast_category: "commit",
        weighted_amount: 475000,
      }),
    ]);
    expect(screen.queryByText(/forecast|weighted|commit|likely|expected revenue/i)).toBeNull();
    expect(screen.getByText("95%")).toBeTruthy();
  });

  it("discloses missing stage, probability, and owner rather than inventing them", () => {
    renderDeals([salesEntity("deal-y", "deal", "Bare Deal", {})]);
    expect(screen.getByText(/without a stage/)).toBeTruthy();
    expect(screen.getByText(/without probability/)).toBeTruthy();
    expect(screen.getByText(/without an owner/)).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderDeals([salesEntity("acct-1", "account", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Deals unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDeals([]);
    expect(screen.getByRole("status", { name: "Empty deals" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDeals();
    await user.click(screen.getByRole("button", { name: "Select Acme Expansion" }));
    expect(onSelect).toHaveBeenCalledWith("deal-1");
  });
});

describe("SalesContactsAdapter", () => {
  const fixture = [
    salesEntity("ct-1", "contact", "Dana Reyes", {
      title: "VP Operations",
      account_name: "Acme Corp",
      email: "dana@acme.example",
      phone: "+1-555-0100",
      lifecycle: "customer",
      lead_score: 84,
      last_activity: "2026-08-07",
    }),
    salesEntity("ct-2", "contact", "Lee Wong", {
      title: "CEO",
      account_name: "Globex",
      meeting_count: 30,
      email_count: 90,
    }),
    salesEntity("ct-3", "contact", "Unlinked Person", {}),
  ];

  function renderContacts(
    entities = fixture,
    onSelect = vi.fn(),
    selectedId: string | null = null
  ) {
    render(
      <SalesContactsAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim title, account, email, phone, lifecycle, score, and last activity", () => {
    renderContacts();
    expect(screen.getByText("VP Operations")).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByText("dana@acme.example")).toBeTruthy();
    expect(screen.getByText("+1-555-0100")).toBeTruthy();
    expect(screen.getByText("customer")).toBeTruthy();
    expect(screen.getByText("84")).toBeTruthy();
    expect(screen.getByText("Aug 7, 2026")).toBeTruthy();
  });

  it("never promotes title or interaction volume into buying authority or relationship strength", () => {
    renderContacts([
      salesEntity("ct-x", "contact", "Power Person", {
        title: "CEO",
        meeting_count: 30,
        email_count: 90,
        lead_score: 99,
      }),
    ]);
    expect(
      screen.queryByText(/champion|economic buyer|decision.?maker|influencer|hot|warm|strong/i)
    ).toBeNull();
    expect(screen.getByText("CEO")).toBeTruthy();
    expect(screen.getByText("99")).toBeTruthy();
  });

  it("discloses missing title, account linkage, and contact channels", () => {
    renderContacts([salesEntity("ct-y", "contact", "Bare Contact", {})]);
    expect(screen.getByText(/without a title/)).toBeTruthy();
    expect(screen.getByText(/without an account linkage/)).toBeTruthy();
    expect(screen.getByText(/without email or phone/)).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderContacts([salesEntity("deal-1", "deal", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Contacts unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderContacts([]);
    expect(screen.getByRole("status", { name: "Empty contacts" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderContacts();
    await user.click(screen.getByRole("button", { name: "Select Dana Reyes" }));
    expect(onSelect).toHaveBeenCalledWith("ct-1");
  });
});

describe("CsAccountsHubAdapter", () => {
  function account(
    id: string,
    name: string,
    metadata: Record<string, unknown>,
    status?: string
  ): AuthorizedSpineEntity {
    return {
      id,
      entity_type: "account",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    };
  }

  function renderHub(
    records: AuthorizedSpineEntity[] = [
      account(
        "acct-1",
        "DataFlow Inc",
        {
          segment: "Enterprise",
          csm: "Sarah Kim",
          arr: 320000,
          health_score: 9.1,
          renewal_date: "2026-09-15T00:00:00.000Z",
          last_touch: "2026-08-05T00:00:00.000Z",
        },
        "healthy"
      ),
      account(
        "acct-2",
        "StartupXYZ",
        { segment: "SMB", csm: "Mike Lee", arr: 85000, renewal_date: "2027-06-01T00:00:00.000Z" },
        "at-risk"
      ),
      account("acct-3", "Quiet Corp", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CsAccountsHubAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim donor vocabulary with coverage-disclosed rollups", () => {
    renderHub();
    expect(screen.getByText("Accounts hub")).toBeTruthy();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized accounts")
    );
    expect(header.textContent).toContain("1 explicitly at-risk");
    const row = screen.getByRole("row", { name: /DataFlow Inc/ });
    expect(within(row).getByText("$320,000")).toBeTruthy();
    expect(within(row).getByText("9.1")).toBeTruthy();
    expect(within(row).getByText("Sep 15, 2026")).toBeTruthy();
    expect(within(row).getByText("Aug 5, 2026")).toBeTruthy();
    expect(screen.getByText("across 2 of 3")).toBeTruthy();
    expect(screen.getByLabelText("Accounts hub continuity")).toBeTruthy();
  });

  it("counts only authorized future renewals inside the 90-day window", () => {
    renderHub();
    // acct-1 renews 37 days out — inside; acct-2 renews ~10 months out —
    // outside; acct-3 has no date — outside.
    expect(screen.getByText("authorized dates only")).toBeTruthy();
    const dd = screen.getByText("Renewals ≤ 90 days").parentElement!;
    expect(within(dd).getByText("1")).toBeTruthy();
  });

  it("never infers risk or engagement state for statusless records", () => {
    renderHub();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized accounts")
    );
    expect(header.textContent).toContain("1 without a status");
    const disclosure = screen.getByText(
      (_, el) =>
        el?.tagName === "P" && (el.textContent ?? "").includes("without a last-touch record")
    );
    expect(disclosure.textContent).toContain("2 of 3");
    const quiet = screen.getByRole("row", { name: /Quiet Corp/ });
    expect(within(quiet).getAllByText("Not available").length).toBeGreaterThanOrEqual(6);
  });

  it("renders an honest empty state", () => {
    renderHub([]);
    expect(screen.getByRole("status", { name: "Empty accounts hub" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderHub([
      {
        ...account("x", "Wrong", {}),
        entity_type: "contact",
      },
    ]);
    expect(screen.getByRole("status", { name: "Accounts hub unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderHub();
    await user.click(screen.getByRole("button", { name: "Select StartupXYZ" }));
    expect(onSelect).toHaveBeenCalledWith("acct-2");
  });
});

describe("CsAccountDetailAdapter", () => {
  function account(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "account",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  it("renders per-account detail panels from authorized metadata only", () => {
    const onSelect = vi.fn();
    render(
      <CsAccountDetailAdapter
        entities={[
          account("acct-1", "DataFlow Inc", {
            status: "healthy",
            segment: "Enterprise",
            csm: "Sarah Kim",
            arr: 320000,
            health_score: 9.1,
            renewal_date: "2026-09-15T00:00:00.000Z",
          }),
          account("acct-2", "Bare Corp", {}),
        ]}
        signals={[]}
        provenance={provenance}
        selectedId="acct-1"
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    const panel = screen.getByLabelText("Account detail DataFlow Inc");
    expect(within(panel).getByText("Enterprise")).toBeTruthy();
    expect(within(panel).getByText("$320,000")).toBeTruthy();
    expect(within(panel).getByText("9.1")).toBeTruthy();
    const bare = screen.getByLabelText("Account detail Bare Corp");
    expect(within(bare).getByText("No authorized status")).toBeTruthy();
    expect(within(bare).getAllByText("Not available").length).toBeGreaterThanOrEqual(7);
    expect(screen.getByLabelText("Account detail continuity")).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    render(
      <CsAccountDetailAdapter
        entities={[{ ...account("x", "Wrong", {}), entity_type: "risk" }]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Account detail unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    render(
      <CsAccountDetailAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    expect(screen.getByRole("status", { name: "Empty account detail" })).toBeTruthy();
  });
});

describe("TaskManagerAdapter", () => {
  function task(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "task",
      name,
      status: typeof metadata.status === "string" ? metadata.status : undefined,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderManager(
    records: AuthorizedSpineEntity[] = [
      task("t-1", "Escalate renewal risk", {
        status: "Open",
        priority: "Critical",
        owner: "Sarah Kim",
        account: "DataFlow Inc",
        due_date: "2026-08-12T00:00:00.000Z",
        linked_risk: "risk-77",
        linked_initiative: "init-3",
        source: "jira",
        external_task_id: "CS-412",
      }),
      task("t-2", "Schedule QBR", {
        status: "In Progress",
        priority: "Low",
        account: "Nexlify",
      }),
      task("t-3", "Untriaged item", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <TaskManagerAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim linkage and ranks the authorized priority ladder", () => {
    renderManager();
    expect(screen.getByText("Task manager")).toBeTruthy();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized tasks")
    );
    expect(header.textContent).toContain("1 critical");
    expect(header.textContent).toContain("1 with linkage");
    const rows = screen.getAllByRole("row");
    // Critical first, Low second, unprioritized last.
    expect(rows[1].textContent).toContain("Escalate renewal risk");
    expect(rows[2].textContent).toContain("Schedule QBR");
    expect(rows[3].textContent).toContain("Untriaged item");
    const linked = screen.getByRole("row", { name: /Escalate renewal risk/ });
    expect(within(linked).getByText(/risk-77 · init-3/)).toBeTruthy();
    expect(within(linked).getByText("jira")).toBeTruthy();
    expect(screen.getByLabelText("Task manager continuity")).toBeTruthy();
  });

  it("discloses missing status and priority rather than inferring them", () => {
    renderManager();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized tasks")
    );
    expect(header.textContent).toContain("1 without a status");
    expect(header.textContent).toContain("1 unprioritized");
    const bare = screen.getByRole("row", { name: /Untriaged item/ });
    expect(within(bare).getAllByText("Not available").length).toBeGreaterThanOrEqual(6);
  });

  it("renders an honest empty state", () => {
    renderManager([]);
    expect(screen.getByRole("status", { name: "Empty task manager" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderManager([{ ...task("x", "Wrong", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "Task manager unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderManager();
    await user.click(screen.getByRole("button", { name: "Select Schedule QBR" }));
    expect(onSelect).toHaveBeenCalledWith("t-2");
  });
});

// ─── Sales Ops S2 — activities + sequences ───────────────────────────────────
//
// activities (feed/activity): chronological evidence — frequency is never
// engagement health, type is never outcome, recent is never momentum,
// undated records are disclosed and sorted last.
// sequences (table/sequence): verbatim execution evidence — enrollment is
// never success, replies are never qualified pipeline, metrics render as
// supplied numbers only and are never recomputed.

describe("SalesActivitiesAdapter", () => {
  const fixture = [
    salesEntity("act-1", "activity", "Follow-up call", {
      type: "call",
      owner: "Priya Nair",
      account_name: "Acme Corp",
      occurred_at: "2026-08-08",
      outcome: "connected",
      source: "dialer",
    }),
    salesEntity("act-2", "activity", "Pricing email", {
      type: "email",
      owner: "Sam Ortiz",
      deal_name: "Globex Renewal",
      occurred_at: "2026-08-05",
    }),
    salesEntity("act-3", "activity", "Undated note", { type: "note" }),
  ];

  function renderActivities(
    entities = fixture,
    onSelect = vi.fn(),
    selectedId: string | null = null
  ) {
    render(
      <SalesActivitiesAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim type, subject, owner, linkage, outcome, source, and timestamp", () => {
    renderActivities();
    expect(screen.getByText("call")).toBeTruthy();
    expect(screen.getByText("Follow-up call")).toBeTruthy();
    expect(screen.getByText("Priya Nair")).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByText("connected")).toBeTruthy();
    expect(screen.getByText("via dialer")).toBeTruthy();
    expect(screen.getByText("Aug 8, 2026")).toBeTruthy();
  });

  it("orders by authorized timestamp and sorts undated records last, disclosed", () => {
    renderActivities();
    expect(screen.getByText(/without a timestamp/)).toBeTruthy();
    const items = screen.getAllByRole("button", { name: /^Select / });
    const names = items.map((el) => el.getAttribute("aria-label"));
    expect(names[names.length - 1]).toBe("Select Undated note");
  });

  it("never promotes frequency or recency into engagement health or momentum", () => {
    renderActivities([
      salesEntity("act-x", "activity", "Busy week", {
        type: "email",
        occurred_at: "2026-08-09",
        weekly_volume: 42,
        touch_streak: 12,
      }),
    ]);
    expect(screen.queryByText(/engaged|healthy|momentum|streak|accelerat|hot/i)).toBeNull();
  });

  it("discloses missing outcome rather than calling it unsuccessful", () => {
    renderActivities([salesEntity("act-y", "activity", "No outcome", { type: "call" })]);
    expect(screen.getByText(/without an outcome/)).toBeTruthy();
    expect(screen.queryByText(/unsuccessful|failed|no answer/i)).toBeNull();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderActivities([salesEntity("deal-1", "deal", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Activities unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderActivities([]);
    expect(screen.getByRole("status", { name: "Empty activities" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderActivities();
    await user.click(screen.getByRole("button", { name: "Select Follow-up call" }));
    expect(onSelect).toHaveBeenCalledWith("act-1");
  });
});

describe("SalesSequencesAdapter", () => {
  const fixture = [
    salesEntity("seq-1", "sequence", "Q3 Outbound", {
      status: "active",
      owner: "Priya Nair",
      channel: "email",
      steps: 5,
      enrolled: 120,
      replied: 18,
      converted: 4,
      avg_open: 62,
    }),
    salesEntity("seq-2", "sequence", "Renewal Nurture", {
      status: "paused",
      steps: 3,
    }),
    salesEntity("seq-3", "sequence", "Bare Sequence", {}),
  ];

  function renderSequences(
    entities = fixture,
    onSelect = vi.fn(),
    selectedId: string | null = null
  ) {
    render(
      <SalesSequencesAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim status, steps, enrolled, replied, converted, and avg open", () => {
    renderSequences();
    expect(screen.getByText("active")).toBeTruthy();
    expect(screen.getByText("paused")).toBeTruthy();
    expect(screen.getByText("5")).toBeTruthy();
    expect(screen.getByText("120")).toBeTruthy();
    expect(screen.getByText("18")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("62%")).toBeTruthy();
    expect(screen.getByText(/Priya Nair · email/)).toBeTruthy();
  });

  it("never recomputes reply rate, conversion, effectiveness, or ROI", () => {
    renderSequences([
      salesEntity("seq-x", "sequence", "Metrics Bait", {
        status: "active",
        enrolled: 100,
        replied: 40,
        converted: 20,
      }),
    ]);
    // 40/100 replied and 20/100 converted must never appear as computed rates.
    expect(
      screen.queryByText(/40%|20%|response rate|reply rate|conversion|effectiveness|roi/i)
    ).toBeNull();
    expect(screen.getByText("100")).toBeTruthy();
    expect(screen.getByText("40")).toBeTruthy();
  });

  it("discloses missing metrics rather than zeroing them", () => {
    renderSequences([salesEntity("seq-y", "sequence", "No metrics", { status: "active" })]);
    expect(screen.getByText(/without authorized metrics/)).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
    expect(screen.queryByText(/^0$/)).toBeNull();
  });

  it("never treats sequence status as deal status or enrollment as success", () => {
    renderSequences([
      salesEntity("seq-z", "sequence", "Big list", {
        status: "active",
        enrolled: 9000,
      }),
    ]);
    expect(screen.queryByText(/successful|winning|performing|healthy/i)).toBeNull();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderSequences([salesEntity("act-1", "activity", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Sequences unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderSequences([]);
    expect(screen.getByRole("status", { name: "Empty sequences" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSequences();
    await user.click(screen.getByRole("button", { name: "Select Q3 Outbound" }));
    expect(onSelect).toHaveBeenCalledWith("seq-1");
  });
});

// ─── Sales S3 — dashboard + accounts + clients + client-detail + analytics ────
//
// dashboard (dashboard/pipeline_metric): metric rows render verbatim —
// value, unit, period, trend are independent authorized fields; the donor's
// computed win rate, stage roll-ups, and leaderboard are never inherited.
// accounts (table/account): verbatim account directory — status, owner,
// industry, ARR; the stub donor's mock KPIs are never rendered.
// clients (table/account): verbatim client relationship evidence — tier,
// status, health, revenue, primary contact; aggregate roll-ups are never
// computed.
// client-detail (canvas/account): per-record account evidence canvas —
// every field verbatim, engagement counts only when authorized.
// analytics (dashboard/sales_metric): verbatim metric rows — signed trend
// renders as the authorized figure, never a performance verdict.

describe("SalesDashboardAdapter", () => {
  const fixture = [
    salesEntity("pm-1", "pipeline_metric", "Win rate", {
      metric_name: "Win rate",
      category: "pipeline",
      value: 34,
      unit: "%",
      period: "Q3 2026",
      trend: "up",
    }),
    salesEntity("pm-2", "pipeline_metric", "Open pipeline", {
      metric_name: "Open pipeline value",
      value: 1250000,
      unit: "USD",
      period: "Q3 2026",
      trend: "flat",
    }),
    salesEntity("pm-3", "pipeline_metric", "Bare metric", {}),
  ];

  function renderDashboard(
    entities = fixture,
    onSelect = vi.fn(),
    selectedId: string | null = null
  ) {
    render(
      <SalesDashboardAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim metric name, value, unit, period, and trend", () => {
    renderDashboard();
    expect(screen.getByText("Sales truth")).toBeTruthy();
    expect(screen.getByText("Win rate")).toBeTruthy();
    expect(screen.getByText("34%")).toBeTruthy();
    expect(screen.getByText("Open pipeline value")).toBeTruthy();
    expect(screen.getByText("1,250,000")).toBeTruthy();
    expect(screen.getByText("USD")).toBeTruthy();
    expect(screen.getAllByText("Q3 2026").length).toBe(2);
    expect(screen.getByText("up")).toBeTruthy();
    expect(screen.getByText("flat")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives pipeline, forecast, or performance state from unrelated metrics", () => {
    renderDashboard([
      salesEntity("pm-x", "pipeline_metric", "Ratio", {
        value: 2.4,
        coverage_ratio: 2.4,
        forecast: "commit",
        win_rate: 62,
      }),
    ]);
    expect(screen.queryByText(/win rate|forecast|commit|coverage/i)).toBeNull();
    expect(screen.getByText("Ratio")).toBeTruthy();
    expect(screen.getByText("2.4")).toBeTruthy();
  });

  it("discloses a missing value rather than zero-filling", () => {
    renderDashboard([salesEntity("pm-y", "pipeline_metric", "Bare", {})]);
    expect(screen.getByText(/without a value/)).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderDashboard([salesEntity("deal-1", "deal", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Sales dashboard unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty sales dashboard" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Win rate" }));
    expect(onSelect).toHaveBeenCalledWith("pm-1");
  });
});

describe("SalesAccountsAdapter", () => {
  const fixture = [
    salesEntity("acct-1", "account", "Acme Corp", {
      status: "active",
      owner: "Priya Nair",
      industry: "Technology",
      segment: "enterprise",
      arr: 240000,
      currency: "USD",
    }),
    salesEntity("acct-2", "account", "Globex", {
      status: "prospect",
      owner: "Sam Ortiz",
      industry: "Manufacturing",
    }),
    salesEntity("acct-3", "account", "Initech", {}),
  ];

  function renderAccounts(
    entities = fixture,
    onSelect = vi.fn(),
    selectedId: string | null = null
  ) {
    render(
      <SalesAccountsAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim status, owner, industry, and ARR", () => {
    renderAccounts();
    expect(screen.getByText("Account truth")).toBeTruthy();
    expect(screen.getByText("active")).toBeTruthy();
    expect(screen.getByText("Priya Nair")).toBeTruthy();
    expect(screen.getByText("Technology")).toBeTruthy();
    expect(screen.getByText("$240,000")).toBeTruthy();
    expect(screen.getByText("enterprise")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("discloses missing status and owner rather than defaulting", () => {
    renderAccounts([salesEntity("acct-y", "account", "Bare Account", {})]);
    expect(screen.getByText(/without a status/)).toBeTruthy();
    expect(screen.getByText(/without an owner/)).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderAccounts([salesEntity("deal-1", "deal", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Accounts unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderAccounts([]);
    expect(screen.getByRole("status", { name: "Empty accounts" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAccounts();
    await user.click(screen.getByRole("button", { name: "Select Acme Corp" }));
    expect(onSelect).toHaveBeenCalledWith("acct-1");
  });
});

describe("SalesClientsAdapter", () => {
  const fixture = [
    salesEntity("cl-1", "account", "TechCorp India", {
      status: "active",
      tier: "signature",
      industry: "Technology",
      health_score: 92,
      total_revenue: 4500000,
      currency: "USD",
      primary_contact: "Ananya Rao",
    }),
    salesEntity("cl-2", "account", "Meridian Bank", {
      status: "onboarding",
      tier: "foundation",
      health_score: 100,
      total_revenue: 0,
      primary_contact: "Dev Shah",
    }),
    salesEntity("cl-3", "account", "Bare Client", {}),
  ];

  function renderClients(entities = fixture, onSelect = vi.fn(), selectedId: string | null = null) {
    render(
      <SalesClientsAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim tier, status, health, revenue, and primary contact", () => {
    renderClients();
    expect(screen.getByText("Client truth")).toBeTruthy();
    expect(screen.getByText("signature")).toBeTruthy();
    expect(screen.getByText("onboarding")).toBeTruthy();
    expect(screen.getByText("92")).toBeTruthy();
    expect(screen.getByText("$4,500,000")).toBeTruthy();
    expect(screen.getByText("Ananya Rao")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never promotes health score into a band or computes aggregate roll-ups", () => {
    renderClients([
      salesEntity("cl-x", "account", "Metric Co", {
        health_score: 97,
        total_revenue: 8000000,
        currency: "USD",
        engagement_count: 42,
      }),
    ]);
    expect(
      screen.queryByText(/healthy|at.?risk|thriving|average|total revenue|aggregate/i)
    ).toBeNull();
    expect(screen.getByText("97")).toBeTruthy();
    expect(screen.getByText("$8,000,000")).toBeTruthy();
  });

  it("discloses missing tier, health, and revenue evidence", () => {
    renderClients([salesEntity("cl-y", "account", "Bare Client", {})]);
    expect(screen.getByText(/without a tier/)).toBeTruthy();
    expect(screen.getByText(/without a health score/)).toBeTruthy();
    expect(screen.getByText(/without revenue evidence/)).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderClients([salesEntity("deal-1", "deal", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Clients unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderClients([]);
    expect(screen.getByRole("status", { name: "Empty clients" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderClients();
    await user.click(screen.getByRole("button", { name: "Select TechCorp India" }));
    expect(onSelect).toHaveBeenCalledWith("cl-1");
  });
});

describe("SalesClientDetailAdapter", () => {
  const fixture = [
    salesEntity("cd-1", "account", "TechCorp India", {
      status: "active",
      tier: "signature",
      industry: "Technology",
      size: "enterprise",
      health_score: 92,
      total_revenue: 4500000,
      currency: "USD",
      primary_contact: "Ananya Rao",
      owner: "Priya Nair",
      onboarding_date: "2026-01-15",
      last_touch: "2026-08-05",
    }),
    salesEntity("cd-2", "account", "Bare Client", {}),
  ];

  function renderDetail(entities = fixture, onSelect = vi.fn(), selectedId: string | null = null) {
    render(
      <SalesClientDetailAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim per-record detail fields", () => {
    renderDetail();
    expect(screen.getByText("Client detail")).toBeTruthy();
    const card = screen.getByLabelText("Client detail TechCorp India");
    expect(within(card).getByText("signature")).toBeTruthy();
    expect(within(card).getByText("Technology")).toBeTruthy();
    expect(within(card).getByText("enterprise")).toBeTruthy();
    expect(within(card).getByText("92")).toBeTruthy();
    expect(within(card).getByText("$4,500,000")).toBeTruthy();
    expect(within(card).getByText("Ananya Rao")).toBeTruthy();
    expect(within(card).getByText("Priya Nair")).toBeTruthy();
    expect(within(card).getByText("Jan 15, 2026")).toBeTruthy();
    expect(within(card).getByText("Aug 5, 2026")).toBeTruthy();
  });

  it("discloses missing fields as Not available rather than synthesizing a 360 composite", () => {
    renderDetail([salesEntity("cd-y", "account", "Sparse Client", {})]);
    const card = screen.getByLabelText("Client detail Sparse Client");
    expect(within(card).getAllByText("Not available").length).toBeGreaterThan(3);
    expect(screen.queryByText(/engagements|sessions|projects|composite/i)).toBeNull();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderDetail([salesEntity("sess-1", "session", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Client detail unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDetail([]);
    expect(screen.getByRole("status", { name: "Empty client detail" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDetail();
    await user.click(screen.getByRole("button", { name: "Select TechCorp India" }));
    expect(onSelect).toHaveBeenCalledWith("cd-1");
  });
});

describe("SalesAnalyticsAdapter", () => {
  const fixture = [
    salesEntity("sm-1", "sales_metric", "Win rate", {
      value: 34,
      unit: "%",
      trend: 4,
      period: "Q3 2026",
      category: "pipeline",
    }),
    salesEntity("sm-2", "sales_metric", "Avg deal cycle", {
      value: 21,
      unit: "days",
      trend: -3,
      period: "Q3 2026",
    }),
    salesEntity("sm-3", "sales_metric", "Bare metric", {}),
  ];

  function renderAnalytics(
    entities = fixture,
    onSelect = vi.fn(),
    selectedId: string | null = null
  ) {
    render(
      <SalesAnalyticsAdapter
        entities={entities}
        signals={[]}
        provenance={provenance}
        selectedId={selectedId}
        onSelect={onSelect}
        now={SALES_NOW}
      />
    );
    return onSelect;
  }

  it("renders verbatim value, unit, signed trend, and period", () => {
    renderAnalytics();
    expect(screen.getByText("Analytics truth")).toBeTruthy();
    expect(screen.getByText("34 %")).toBeTruthy();
    expect(screen.getByText("21 days")).toBeTruthy();
    expect(screen.getByText("+4%")).toBeTruthy();
    expect(screen.getByText("-3%")).toBeTruthy();
    expect(screen.getAllByText("Q3 2026").length).toBe(2);
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never recolors a signed trend into a performance verdict", () => {
    renderAnalytics([
      salesEntity("sm-x", "sales_metric", "Win rate", { value: 34, unit: "%", trend: -12 }),
    ]);
    expect(screen.queryByText(/declining|poor|strong|improving|failing/i)).toBeNull();
    expect(screen.getByText("-12%")).toBeTruthy();
  });

  it("discloses missing value and trend evidence rather than flat or zero", () => {
    renderAnalytics([salesEntity("sm-y", "sales_metric", "Bare", {})]);
    expect(screen.getByText(/without a value/)).toBeTruthy();
    expect(screen.getByText(/without trend evidence/)).toBeTruthy();
  });

  it("fails closed when the authorized payload mixes entity kinds", () => {
    renderAnalytics([salesEntity("pm-1", "pipeline_metric", "Wrong kind", {})]);
    expect(screen.getByRole("status", { name: "Sales analytics unavailable" })).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderAnalytics([]);
    expect(screen.getByRole("status", { name: "Empty sales analytics" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAnalytics();
    await user.click(screen.getByRole("button", { name: "Select Win rate" }));
    expect(onSelect).toHaveBeenCalledWith("sm-1");
  });
});

// ─── Sales closure — remaining-view disposition audit ───────────────────────
// Same law as Account Success and Marketing: every canonical Sales view
// carries a binding OR a disposition — never both, never neither.

describe("Sales — remaining-view disposition audit", () => {
  const manifest = getProjection("sales");
  const bound = new Set<string>(REVIEWED_SALES_VIEW_IDS);
  const dispositions = new Map(SALES_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of SALES_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...SALES_VIEW_DISPOSITIONS, ...SALES_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of SALES_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    for (const record of SALES_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(SALES_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of SALES_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Marketing M1 — dashboard + campaigns ────────────────────────────────────
//
// dashboard (dashboard/marketing_metric): metric rows render verbatim —
// value, unit, period, trend are independent authorized fields; no pipeline
// or ROI state is derived from unrelated metrics.
// campaigns (board/campaign): verbatim status groups; budget/leads/pipeline/
// progress are independent authorized fields — progress is never derived
// from dates or spend, and pipeline value is never called revenue.

describe("MarketingDashboardAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "marketing_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      metric("m-1", "MQLs", {
        metric_name: "MQLs",
        value: 412,
        unit: "count",
        period: "August",
        trend: "up",
      }),
      metric("m-2", "SQL conversion", {
        metric_name: "SQL conversion",
        value: 24,
        unit: "%",
        period: "August",
        trend: "flat",
      }),
      metric("m-3", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <MarketingDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim metric rows with coverage disclosure", () => {
    renderDashboard();
    expect(screen.getByText("Marketing truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /MQLs/ });
    expect(within(row).getByText("412")).toBeTruthy();
    expect(within(row).getByText("count")).toBeTruthy();
    expect(within(row).getByText("August")).toBeTruthy();
    expect(within(row).getByText("up")).toBeTruthy();
    const bare = screen.getByRole("row", { name: /Bare metric/ });
    expect(within(bare).getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
    expect(screen.getByLabelText("Marketing dashboard continuity")).toBeTruthy();
  });

  it("never derives pipeline or ROI from unrelated metadata", () => {
    renderDashboard([
      metric("m-x", "Traffic", { value: 900, computed_roi: 4.2, inferred_pipeline: 88000 }),
    ]);
    const row = screen.getByRole("row", { name: /Traffic/ });
    expect(within(row).getByText("900")).toBeTruthy();
    expect(within(row).queryByText(/4\.2|88,000|ROI|pipeline/i)).toBeNull();
  });

  it("discloses missing values rather than zeroing", () => {
    renderDashboard();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized metric")
    );
    expect(header.textContent).toContain("1 without a value");
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty marketing dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...metric("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Marketing dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select MQLs" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("CampaignsAdapter", () => {
  function campaign(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "campaign",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderCampaigns(
    records = [
      campaign(
        "c-1",
        "Q3 Outbound",
        {
          channel: "email",
          start_date: "2026-07-01T00:00:00.000Z",
          end_date: "2026-09-30T00:00:00.000Z",
          budget: 48000,
          leads_generated: 312,
          pipeline_generated: 620000,
          progress: 65,
        },
        "active"
      ),
      campaign("c-2", "Webinar series", { channel: "webinar" }, "paused"),
      campaign("c-3", "Bare campaign", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups by verbatim status and renders authorized fields per card", () => {
    renderCampaigns();
    expect(screen.getByText("Campaign truth")).toBeTruthy();
    expect(screen.getByLabelText("Status: active")).toBeTruthy();
    expect(screen.getByLabelText("Status: paused")).toBeTruthy();
    expect(screen.getByLabelText("Status: unspecified")).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Q3 Outbound" }).closest("article")!;
    expect(within(card).getByText("email")).toBeTruthy();
    expect(within(card).getByText("$48,000")).toBeTruthy();
    expect(within(card).getByText("312")).toBeTruthy();
    expect(within(card).getByText("$620,000")).toBeTruthy();
    expect(within(card).getByText("65%")).toBeTruthy();
    expect(screen.getByLabelText("Campaigns continuity")).toBeTruthy();
  });

  it("discloses missing status as its own bucket rather than assigning one", () => {
    renderCampaigns();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized campaign")
    );
    expect(header.textContent).toContain("1 without a status");
  });

  it("never derives progress from dates or spend", () => {
    renderCampaigns([
      campaign(
        "c-x",
        "Long runner",
        {
          start_date: "2026-01-01T00:00:00.000Z",
          end_date: "2026-12-31T00:00:00.000Z",
          budget: 90000,
          spend_to_date: 45000,
        },
        "active"
      ),
    ]);
    const card = screen.getByRole("button", { name: "Select Long runner" }).closest("article")!;
    expect(within(card).getByText("Progress").nextSibling?.textContent).toBe("Not available");
    expect(within(card).queryByText(/50%|half/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderCampaigns([]);
    expect(screen.getByRole("status", { name: "Empty campaigns" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderCampaigns([{ ...campaign("x", "Wrong", {}), entity_type: "lead" }]);
    expect(screen.getByRole("status", { name: "Campaigns unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCampaigns();
    await user.click(screen.getByRole("button", { name: "Select Webinar series" }));
    expect(onSelect).toHaveBeenCalledWith("c-2");
  });
});

// ─── Marketing M2 — leads + forms ────────────────────────────────────────────
//
// leads (table/lead): score/source/status/last-activity verbatim — a missing
// score is disclosed, never cold; recency is never engagement health.
// forms (table/form): views/submissions/conversion/CRM linkage verbatim —
// conversion is never recomputed from views ÷ submissions.

describe("LeadsAdapter", () => {
  function lead(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "lead",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderLeads(
    records = [
      lead(
        "l-1",
        "Priya Nair",
        {
          company: "Acme Corp",
          email: "priya@acme.example",
          source: "webinar",
          score: 82,
          last_activity: "2026-08-07T00:00:00.000Z",
        },
        "qualified"
      ),
      lead("l-2", "Sam Ortiz", { company: "Globex", source: "referral" }, "new"),
      lead("l-3", "Bare Lead", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <LeadsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim lead evidence with disclosure of missing fields", () => {
    renderLeads();
    expect(screen.getByText("Lead truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Priya Nair/ });
    expect(within(row).getByText("Acme Corp")).toBeTruthy();
    expect(within(row).getByText("webinar")).toBeTruthy();
    expect(within(row).getByText("qualified")).toBeTruthy();
    expect(within(row).getByText("82")).toBeTruthy();
    expect(within(row).getByText("Aug 7, 2026")).toBeTruthy();
    const bare = screen.getByRole("row", { name: /Bare Lead/ });
    expect(within(bare).getAllByText("Not available").length).toBeGreaterThanOrEqual(6);
    expect(screen.getByLabelText("Leads continuity")).toBeTruthy();
  });

  it("never treats a missing score as cold or recency as engagement", () => {
    renderLeads([
      lead("l-x", "No Score", {
        last_activity: "2026-08-09T00:00:00.000Z",
        engagement_heat: "hot",
      }),
    ]);
    const row = screen.getByRole("row", { name: /No Score/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
    expect(within(row).queryByText(/cold|hot|engaged|warm/i)).toBeNull();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized lead")
    );
    expect(header.textContent).toContain("1 unscored");
  });

  it("renders an honest empty state", () => {
    renderLeads([]);
    expect(screen.getByRole("status", { name: "Empty leads" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderLeads([{ ...lead("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Leads unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderLeads();
    await user.click(screen.getByRole("button", { name: "Select Sam Ortiz" }));
    expect(onSelect).toHaveBeenCalledWith("l-2");
  });
});

describe("FormsAdapter", () => {
  function form(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "form",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderForms(
    records = [
      form(
        "f-1",
        "Demo request",
        {
          type: "contact",
          views: 1840,
          submissions: 210,
          conversion_rate: 11.4,
          fields: ["name", "email", "company"],
          last_submission: "2026-08-08T00:00:00.000Z",
          crm_connected: "hubspot",
        },
        "live"
      ),
      form("f-2", "Newsletter", { type: "signup", views: 900, submissions: 45 }, "live"),
      form("f-3", "Bare form", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FormsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim form evidence including fields and CRM linkage", () => {
    renderForms();
    expect(screen.getByText("Form truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Demo request/ });
    expect(within(row).getByText("contact")).toBeTruthy();
    expect(within(row).getByText("live")).toBeTruthy();
    expect(within(row).getByText("1,840")).toBeTruthy();
    expect(within(row).getByText("210")).toBeTruthy();
    expect(within(row).getByText("11.4%")).toBeTruthy();
    expect(within(row).getByText("3 fields")).toBeTruthy();
    expect(within(row).getByText("Aug 8, 2026")).toBeTruthy();
    expect(within(row).getByText("hubspot")).toBeTruthy();
    expect(screen.getByLabelText("Forms continuity")).toBeTruthy();
  });

  it("never recomputes conversion from views ÷ submissions", () => {
    renderForms();
    // Newsletter has 900 views and 45 submissions (5.0%) but no authorized
    // rate — the adapter must not invent one.
    const row = screen.getByRole("row", { name: /Newsletter/ });
    expect(within(row).getByText("900")).toBeTruthy();
    expect(within(row).getByText("45")).toBeTruthy();
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(2);
    expect(within(row).queryByText(/5%|5\.0%/)).toBeNull();
  });

  it("discloses missing conversion rate and CRM linkage", () => {
    renderForms();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized form")
    );
    expect(header.textContent).toContain("2 without a conversion rate");
    expect(header.textContent).toContain("2 without CRM linkage");
  });

  it("renders an honest empty state", () => {
    renderForms([]);
    expect(screen.getByRole("status", { name: "Empty forms" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderForms([{ ...form("x", "Wrong", {}), entity_type: "lead" }]);
    expect(screen.getByRole("status", { name: "Forms unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderForms();
    await user.click(screen.getByRole("button", { name: "Select Newsletter" }));
    expect(onSelect).toHaveBeenCalledWith("f-2");
  });
});

// ─── Marketing M3 — email-studio + content ──────────────────────────────────
//
// email-studio (canvas/email_campaign): per-campaign evidence cards — sent/
// opens/clicks/bounces independent counts; rates never recomputed.
// content (table/content_asset): type/platform/status/publish/metrics/tags
// verbatim — engagement never recomputed from shares ÷ views.

describe("EmailStudioAdapter", () => {
  function campaign(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "email_campaign",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderStudio(
    records = [
      campaign(
        "e-1",
        "August newsletter",
        {
          type: "newsletter",
          sent: 4200,
          opens: 1810,
          clicks: 260,
          bounces: 38,
          date: "2026-08-05T00:00:00.000Z",
        },
        "sent"
      ),
      campaign("e-2", "Bare campaign", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <EmailStudioAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders per-campaign evidence cards with verbatim counts", () => {
    renderStudio();
    expect(screen.getByText("Email studio truth")).toBeTruthy();
    const card = screen.getByLabelText("Email campaign August newsletter");
    expect(
      within(card).getByText(
        (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("newsletter · ")
      )
    ).toBeTruthy();
    expect(within(card).getByText("sent")).toBeTruthy();
    expect(within(card).getByText("4,200")).toBeTruthy();
    expect(within(card).getByText("1,810")).toBeTruthy();
    expect(within(card).getByText("260")).toBeTruthy();
    expect(within(card).getByText("38")).toBeTruthy();
    expect(within(card).getByText(/Aug 5, 2026/)).toBeTruthy();
    expect(screen.getByLabelText("Email studio continuity")).toBeTruthy();
  });

  it("never recomputes open, click, or bounce rates from raw counts", () => {
    renderStudio();
    const card = screen.getByLabelText("Email campaign August newsletter");
    expect(within(card).queryByText(/43%|6\.2%|0\.9%|rate/i)).toBeNull();
  });

  it("discloses missing counts rather than zeroing", () => {
    renderStudio();
    const bare = screen.getByLabelText("Email campaign Bare campaign");
    expect(within(bare).getAllByText("Not available").length).toBeGreaterThanOrEqual(5);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized campaign")
    );
    expect(header.textContent).toContain("1 without a sent count");
  });

  it("renders an honest empty state", () => {
    renderStudio([]);
    expect(screen.getByRole("status", { name: "Empty email studio" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderStudio([{ ...campaign("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Email studio unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderStudio();
    await user.click(screen.getByRole("button", { name: "Select August newsletter" }));
    expect(onSelect).toHaveBeenCalledWith("e-1");
  });
});

describe("ContentAdapter", () => {
  function asset(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "content_asset",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderContent(
    records = [
      asset(
        "a-1",
        "Launch recap post",
        {
          type: "blog",
          platform: "website",
          published_at: "2026-08-02T00:00:00.000Z",
          views: 5400,
          shares: 88,
          engagement: 4.1,
          tags: ["launch", "recap"],
        },
        "published"
      ),
      asset("a-2", "Draft thread", { type: "social", platform: "linkedin" }),
      asset("a-3", "Bare asset", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ContentAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim asset evidence including tags", () => {
    renderContent();
    expect(screen.getByText("Content truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Launch recap post/ });
    expect(within(row).getByText("blog")).toBeTruthy();
    expect(within(row).getByText("website")).toBeTruthy();
    expect(within(row).getByText("published")).toBeTruthy();
    expect(within(row).getByText("Aug 2, 2026")).toBeTruthy();
    expect(within(row).getByText("5,400")).toBeTruthy();
    expect(within(row).getByText("88")).toBeTruthy();
    expect(within(row).getByText("4.1%")).toBeTruthy();
    expect(within(row).getByText(/launch · recap/)).toBeTruthy();
    expect(screen.getByLabelText("Content continuity")).toBeTruthy();
  });

  it("never recomputes engagement from shares ÷ views", () => {
    renderContent();
    const row = screen.getByRole("row", { name: /Draft thread/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
    expect(within(row).queryByText(/%/)).toBeNull();
  });

  it("discloses missing status and publish date honestly", () => {
    renderContent();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("authorized asset")
    );
    expect(header.textContent).toContain("2 without a status");
    expect(header.textContent).toContain("2 without a publish date");
  });

  it("renders an honest empty state", () => {
    renderContent([]);
    expect(screen.getByRole("status", { name: "Empty content library" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderContent([{ ...asset("x", "Wrong", {}), entity_type: "lead" }]);
    expect(screen.getByRole("status", { name: "Content library unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderContent();
    await user.click(screen.getByRole("button", { name: "Select Draft thread" }));
    expect(onSelect).toHaveBeenCalledWith("a-2");
  });
});

// ─── Marketing M4 — social + website ────────────────────────────────────────
//
// social (dashboard/social_metric): verbatim channel metric rows — ctr is
// never recomputed from clicks ÷ impressions and no channel verdict is made.
// website (dashboard/web_metric): verbatim page metrics — bounce rate renders
// only as authorized; seo score never becomes a health verdict.

describe("SocialAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "social_metric",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderSocial(
    records = [
      metric("s-1", "LinkedIn August", {
        platform: "linkedin",
        period: "2026-08-01T00:00:00.000Z",
        impressions: 40200,
        clicks: 1180,
        ctr: 2.9,
        engagement: 5.4,
        conversions: 96,
        cost: 2400,
        currency: "USD",
      }),
      metric("s-2", "Bare channel", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SocialAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim channel metrics including authorized ctr", () => {
    renderSocial();
    expect(screen.getByText("Social truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /LinkedIn August/ });
    expect(within(row).getByText("linkedin")).toBeTruthy();
    expect(within(row).getByText("Aug 1, 2026")).toBeTruthy();
    expect(within(row).getByText("40,200")).toBeTruthy();
    expect(within(row).getByText("1,180")).toBeTruthy();
    expect(within(row).getByText("2.9%")).toBeTruthy();
    expect(within(row).getByText("5.4%")).toBeTruthy();
    expect(within(row).getByText("96")).toBeTruthy();
    expect(within(row).getByText("$2,400")).toBeTruthy();
    expect(screen.getByLabelText("Social continuity")).toBeTruthy();
  });

  it("never recomputes ctr or engagement from raw counts", () => {
    renderSocial();
    const row = screen.getByRole("row", { name: /Bare channel/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(6);
    expect(within(row).queryByText(/%/)).toBeNull();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("metric record")
    );
    expect(header.textContent).toContain("1 without a platform");
    expect(header.textContent).toContain("1 without an impressions count");
  });

  it("renders an honest empty state", () => {
    renderSocial([]);
    expect(screen.getByRole("status", { name: "Empty social metrics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSocial([{ ...metric("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Social metrics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSocial();
    await user.click(screen.getByRole("button", { name: "Select LinkedIn August" }));
    expect(onSelect).toHaveBeenCalledWith("s-1");
  });
});

describe("WebsiteAdapter", () => {
  function page(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "web_metric",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderWebsite(
    records = [
      page(
        "w-1",
        "Pricing page",
        {
          slug: "/pricing",
          page_type: "landing",
          views: 12400,
          unique_visitors: 8300,
          bounce_rate: 41.2,
          conversions: 310,
          seo_score: 88,
          published_at: "2026-07-20T00:00:00.000Z",
        },
        "published"
      ),
      page("w-2", "Bare page", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <WebsiteAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim page metrics including seo score as a plain value", () => {
    renderWebsite();
    expect(screen.getByText("Website truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Pricing page/ });
    expect(within(row).getByText("/pricing")).toBeTruthy();
    expect(within(row).getByText("landing")).toBeTruthy();
    expect(within(row).getByText("published")).toBeTruthy();
    expect(within(row).getByText("12,400")).toBeTruthy();
    expect(within(row).getByText("8,300")).toBeTruthy();
    expect(within(row).getByText("41.2%")).toBeTruthy();
    expect(within(row).getByText("310")).toBeTruthy();
    expect(within(row).getByText("88")).toBeTruthy();
    expect(within(row).getByText("Jul 20, 2026")).toBeTruthy();
    expect(screen.getByLabelText("Website continuity")).toBeTruthy();
  });

  it("never promotes seo score into a health verdict", () => {
    renderWebsite();
    expect(screen.queryByText(/healthy|unhealthy|good seo|poor seo|needs work/i)).toBeNull();
  });

  it("discloses missing slug and publish date honestly", () => {
    renderWebsite();
    const row = screen.getByRole("row", { name: /Bare page/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(6);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("page metric")
    );
    expect(header.textContent).toContain("1 without a slug");
    expect(header.textContent).toContain("1 without a publish date");
  });

  it("renders an honest empty state", () => {
    renderWebsite([]);
    expect(screen.getByRole("status", { name: "Empty website metrics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderWebsite([{ ...page("x", "Wrong", {}), entity_type: "lead" }]);
    expect(screen.getByRole("status", { name: "Website metrics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderWebsite();
    await user.click(screen.getByRole("button", { name: "Select Pricing page" }));
    expect(onSelect).toHaveBeenCalledWith("w-1");
  });
});

// ─── Marketing M5 — attribution + analytics ─────────────────────────────────
//
// attribution (dashboard/attribution_metric): all three model values render
// side by side as independent authorized outputs — none privileged.
// analytics (dashboard/marketing_metric): verbatim metric rows — trend is the
// authorized figure, never a verdict; summary roll-ups are not fabricated.

describe("AttributionAdapter", () => {
  function attr(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "attribution_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderAttribution(
    records = [
      attr("at-1", "Paid search", {
        channel: "paid-search",
        revenue: 84000,
        first_touch: 120,
        last_touch: 210,
        multi_touch: 165,
        roi: 3.4,
        currency: "USD",
      }),
      attr("at-2", "Bare channel", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <AttributionAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders all three model values side by side as independent evidence", () => {
    renderAttribution();
    expect(screen.getByText("Attribution truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Paid search/ });
    expect(within(row).getByText("paid-search")).toBeTruthy();
    expect(within(row).getByText("$84,000")).toBeTruthy();
    expect(within(row).getByText("120")).toBeTruthy();
    expect(within(row).getByText("210")).toBeTruthy();
    expect(within(row).getByText("165")).toBeTruthy();
    expect(within(row).getByText("3.4x")).toBeTruthy();
    expect(screen.getByLabelText("Attribution continuity")).toBeTruthy();
  });

  it("never privileges one model into a headline conversion figure", () => {
    renderAttribution();
    expect(screen.queryByText(/attributed conversions|total conversions/i)).toBeNull();
    const headers = screen.getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toContain("First touch");
    expect(headers).toContain("Last touch");
    expect(headers).toContain("Multi-touch");
  });

  it("discloses a missing model column rather than assuming zero", () => {
    renderAttribution();
    const row = screen.getByRole("row", { name: /Bare channel/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("attribution record")
    );
    expect(header.textContent).toContain("1 without a channel");
    expect(header.textContent).toContain("1 without any authorized model value");
  });

  it("renders an honest empty state", () => {
    renderAttribution([]);
    expect(screen.getByRole("status", { name: "Empty attribution" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAttribution([{ ...attr("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Attribution unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAttribution();
    await user.click(screen.getByRole("button", { name: "Select Paid search" }));
    expect(onSelect).toHaveBeenCalledWith("at-1");
  });
});

describe("AnalyticsAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "marketing_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderAnalytics(
    records = [
      metric("m-1", "MQL volume", {
        value: 1280,
        unit: "leads",
        trend: 12.5,
        period: "Aug 2026",
        category: "funnel",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <AnalyticsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim metric rows including authorized trend", () => {
    renderAnalytics();
    expect(screen.getByText("Analytics truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /MQL volume/ });
    expect(within(row).getByText("funnel")).toBeTruthy();
    expect(within(row).getByText("1,280 leads")).toBeTruthy();
    expect(within(row).getByText("+12.5%")).toBeTruthy();
    expect(within(row).getByText("Aug 2026")).toBeTruthy();
    expect(screen.getByLabelText("Analytics continuity")).toBeTruthy();
  });

  it("never fabricates summary roll-ups or recolors trend into a verdict", () => {
    renderAnalytics();
    expect(screen.queryByText(/CAC|cost per lead|paid roi|lead-to-win/i)).toBeNull();
    expect(screen.queryByText(/improving|declining|healthy|unhealthy/i)).toBeNull();
  });

  it("discloses missing value and trend honestly", () => {
    renderAnalytics();
    const row = screen.getByRole("row", { name: /Bare metric/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without a value")
    );
    expect(header.textContent).toContain("1 without a value");
    expect(header.textContent).toContain("1 without trend evidence");
  });

  it("renders an honest empty state", () => {
    renderAnalytics([]);
    expect(screen.getByRole("status", { name: "Empty marketing analytics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAnalytics([{ ...metric("x", "Wrong", {}), entity_type: "lead" }]);
    expect(screen.getByRole("status", { name: "Marketing analytics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAnalytics();
    await user.click(screen.getByRole("button", { name: "Select MQL volume" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

// ─── Marketing closure — remaining-view disposition audit ───────────────────
// Same law as Account Success: every canonical Marketing view carries a
// binding OR a disposition — never both, never neither.

describe("Marketing — remaining-view disposition audit", () => {
  const manifest = getProjection("marketing");
  const bound = new Set<string>(REVIEWED_MARKETING_VIEW_IDS);
  const dispositions = new Map(
    MARKETING_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of MARKETING_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...MARKETING_VIEW_DISPOSITIONS, ...MARKETING_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of MARKETING_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    for (const record of MARKETING_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(MARKETING_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of MARKETING_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Finance F1 — dashboard + revenue ───────────────────────────────────────
//
// dashboard (dashboard/revenue_metric): verbatim metric rows — currency-aware
// only when authorized; no burn/runway/growth derivation.
// revenue (dashboard/revenue_metric): period-ordered rows — change renders
// only when authorized, never recomputed from adjacent rows; no MRR/ARR
// roll-up fabricated.

describe("FinanceDashboardAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "revenue_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      metric("r-1", "ARR", {
        metric_name: "Annual recurring revenue",
        category: "revenue",
        value: 4800000,
        unit: "USD",
        currency: "USD",
        period: "Aug 2026",
        trend: "up",
      }),
      metric("r-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FinanceDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim metrics with currency-aware values", () => {
    renderDashboard();
    expect(screen.getByText("Finance truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Annual recurring revenue/ });
    expect(within(row).getByText("revenue")).toBeTruthy();
    expect(within(row).getByText("$4,800,000")).toBeTruthy();
    expect(within(row).getByText("USD")).toBeTruthy();
    expect(within(row).getByText("Aug 2026")).toBeTruthy();
    expect(within(row).getByText("up")).toBeTruthy();
    expect(screen.getByLabelText("Finance dashboard continuity")).toBeTruthy();
  });

  it("never derives burn, runway, or growth from unrelated metrics", () => {
    renderDashboard();
    expect(screen.queryByText(/burn rate|runway|months runway/i)).toBeNull();
  });

  it("discloses missing value and category honestly", () => {
    renderDashboard();
    const row = screen.getByRole("row", { name: /Bare metric/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without a value")
    );
    expect(header.textContent).toContain("1 without a value");
    expect(header.textContent).toContain("1 without a category");
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty finance dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...metric("x", "Wrong", {}), entity_type: "invoice" }]);
    expect(screen.getByRole("status", { name: "Finance dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select ARR" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

describe("RevenueAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "revenue_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderRevenue(
    records = [
      metric("v-1", "Jul 2026", {
        period: "Jul 2026",
        stream: "subscription",
        amount: 412000,
        change: 4.2,
        currency: "USD",
      }),
      metric("v-2", "Aug 2026", {
        period: "Aug 2026",
        stream: "subscription",
        amount: 429000,
        currency: "USD",
      }),
      metric("v-3", "Bare record", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevenueAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders period rows with verbatim amount and authorized change", () => {
    renderRevenue();
    expect(screen.getByText("Revenue truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Jul 2026/ });
    expect(within(row).getByText("subscription")).toBeTruthy();
    expect(within(row).getByText("$412,000")).toBeTruthy();
    expect(within(row).getByText("+4.2%")).toBeTruthy();
    expect(screen.getByLabelText("Revenue continuity")).toBeTruthy();
  });

  it("never recomputes change from adjacent rows", () => {
    renderRevenue();
    const aug = screen.getByRole("row", { name: /Aug 2026/ });
    // Aug (429k) vs Jul (412k) ≈ +4.1% — must NOT appear; no authorized change.
    expect(within(aug).queryByText(/%/)).toBeNull();
    expect(within(aug).getByText("Not available")).toBeTruthy();
  });

  it("never fabricates MRR, ARR, or growth roll-ups", () => {
    renderRevenue();
    expect(screen.queryByText(/MRR|ARR|total revenue|growth rate/i)).toBeNull();
  });

  it("discloses missing amount and period honestly", () => {
    renderRevenue();
    const row = screen.getByRole("row", { name: /Bare record/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(2);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without an amount")
    );
    expect(header.textContent).toContain("1 without an amount");
    expect(header.textContent).toContain("1 without a period");
  });

  it("renders an honest empty state", () => {
    renderRevenue([]);
    expect(screen.getByRole("status", { name: "Empty revenue" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderRevenue([{ ...metric("x", "Wrong", {}), entity_type: "expense" }]);
    expect(screen.getByRole("status", { name: "Revenue unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderRevenue();
    await user.click(screen.getByRole("button", { name: "Select Jul 2026" }));
    expect(onSelect).toHaveBeenCalledWith("v-1");
  });
});

// ─── Finance F2 — expenses + invoices + invoice-approvals ───────────────────
//
// expenses: share-of-total verbatim only, never recomputed; no burn/runway.
// invoices: status verbatim, never re-derived from due date vs today.
// invoice-approvals: queue groups by authorized status; no UI-executed
// approve/reject; missing status disclosed, never assumed pending.

describe("ExpensesAdapter", () => {
  function expense(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "expense",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderExpenses(
    records = [
      expense(
        "e-1",
        "AWS August",
        {
          vendor: "AWS Web Services",
          category: "infrastructure",
          amount: 45210,
          share: 31.5,
          date: "2026-08-05T00:00:00.000Z",
          currency: "USD",
        },
        "posted"
      ),
      expense("e-2", "Bare expense", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ExpensesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim expense evidence including authorized share", () => {
    renderExpenses();
    expect(screen.getByText("Expense truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /AWS August/ });
    expect(within(row).getByText("AWS Web Services")).toBeTruthy();
    expect(within(row).getByText("infrastructure")).toBeTruthy();
    expect(within(row).getByText("$45,210")).toBeTruthy();
    expect(within(row).getByText("31.5%")).toBeTruthy();
    expect(within(row).getByText("Aug 5, 2026")).toBeTruthy();
    expect(within(row).getByText("posted")).toBeTruthy();
    expect(screen.getByLabelText("Expenses continuity")).toBeTruthy();
  });

  it("never recomputes share-of-total or fabricates burn and runway", () => {
    renderExpenses();
    expect(screen.queryByText(/burn rate|runway|total expenses/i)).toBeNull();
    const row = screen.getByRole("row", { name: /Bare expense/ });
    expect(within(row).queryByText(/%/)).toBeNull();
  });

  it("discloses missing amount and category honestly", () => {
    renderExpenses();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without an amount")
    );
    expect(header.textContent).toContain("1 without an amount");
    expect(header.textContent).toContain("1 without a category");
  });

  it("renders an honest empty state", () => {
    renderExpenses([]);
    expect(screen.getByRole("status", { name: "Empty expenses" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderExpenses([{ ...expense("x", "Wrong", {}), entity_type: "invoice" }]);
    expect(screen.getByRole("status", { name: "Expenses unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderExpenses();
    await user.click(screen.getByRole("button", { name: "Select AWS August" }));
    expect(onSelect).toHaveBeenCalledWith("e-1");
  });
});

describe("InvoicesAdapter", () => {
  function invoice(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "invoice",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderInvoices(
    records = [
      invoice(
        "i-1",
        "INV-089",
        {
          invoice_number: "INV-24-089",
          customer_name: "Acme Corp",
          amount: 45210,
          due_date: "2026-08-09T00:00:00.000Z",
          issue_date: "2026-07-25T00:00:00.000Z",
          currency: "USD",
        },
        "sent"
      ),
      invoice("i-2", "Bare invoice", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <InvoicesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim invoice evidence", () => {
    renderInvoices();
    expect(screen.getByText("Invoice truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /INV-24-089/ });
    expect(within(row).getByText("Acme Corp")).toBeTruthy();
    expect(within(row).getByText("$45,210")).toBeTruthy();
    expect(within(row).getByText("sent")).toBeTruthy();
    expect(within(row).getByText("Aug 9, 2026")).toBeTruthy();
    expect(within(row).getByText("Jul 25, 2026")).toBeTruthy();
    expect(screen.getByLabelText("Invoices continuity")).toBeTruthy();
  });

  it("never re-derives overdue status from due date vs today", () => {
    // Due date is today — a naive adapter would flag "overdue"; authorized
    // status stays "sent".
    renderInvoices();
    expect(screen.queryByText(/overdue|past due|aging/i)).toBeNull();
  });

  it("discloses missing status and due date honestly", () => {
    renderInvoices();
    const row = screen.getByRole("row", { name: /Bare invoice/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without a status")
    );
    expect(header.textContent).toContain("1 without a status");
    expect(header.textContent).toContain("1 without a due date");
  });

  it("renders an honest empty state", () => {
    renderInvoices([]);
    expect(screen.getByRole("status", { name: "Empty invoices" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderInvoices([{ ...invoice("x", "Wrong", {}), entity_type: "expense" }]);
    expect(screen.getByRole("status", { name: "Invoices unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderInvoices();
    await user.click(screen.getByRole("button", { name: "Select INV-089" }));
    expect(onSelect).toHaveBeenCalledWith("i-1");
  });
});

describe("InvoiceApprovalsAdapter", () => {
  function invoice(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "invoice",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderApprovals(
    records = [
      invoice(
        "a-1",
        "INV-091",
        {
          invoice_number: "INV-24-091",
          vendor: "Salesforce",
          amount: 12400,
          due_date: "2026-08-12T00:00:00.000Z",
          submitted_by: "J. Rivera",
          currency: "USD",
        },
        "pending"
      ),
      invoice(
        "a-2",
        "INV-092",
        {
          invoice_number: "INV-24-092",
          vendor: "WeWork",
          amount: 28500,
        },
        "approved"
      ),
      invoice("a-3", "Bare invoice", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <InvoiceApprovalsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders queue evidence grouped by authorized status counts", () => {
    renderApprovals();
    expect(screen.getByText("Approval truth")).toBeTruthy();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("pending")
    );
    expect(header.textContent).toContain("3 authorized invoices");
    expect(header.textContent).toContain("1 pending");
    expect(header.textContent).toContain("1 decided");
    expect(header.textContent).toContain("1 without a status");
    const row = screen.getByRole("row", { name: /INV-24-091/ });
    expect(within(row).getByText("Salesforce")).toBeTruthy();
    expect(within(row).getByText("$12,400")).toBeTruthy();
    expect(within(row).getByText("J. Rivera")).toBeTruthy();
    expect(screen.getByLabelText("Invoice approvals continuity")).toBeTruthy();
  });

  it("never exposes approve or reject execution controls", () => {
    renderApprovals();
    expect(screen.queryByRole("button", { name: /approve|reject/i })).toBeNull();
  });

  it("discloses a missing status rather than assuming pending", () => {
    renderApprovals();
    const row = screen.getByRole("row", { name: /Bare invoice/ });
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(4);
  });

  it("renders an honest empty state", () => {
    renderApprovals([]);
    expect(screen.getByRole("status", { name: "Empty invoice approvals" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderApprovals([{ ...invoice("x", "Wrong", {}), entity_type: "expense" }]);
    expect(screen.getByRole("status", { name: "Invoice approvals unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderApprovals();
    await user.click(screen.getByRole("button", { name: "Select INV-091" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

// ─── Finance F3 — budgets + forecasting + reports ───────────────────────────
//
// budgets: remaining/utilization verbatim-only — never allocated−spent or
// spent÷allocated. forecasting: variance verbatim-only, never actual−forecast.
// reports: verbatim cards; no margin/collections roll-ups fabricated.

describe("BudgetsAdapter", () => {
  function budget(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "budget",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderBudgets(
    records = [
      budget("b-1", "Engineering Q3", {
        team: "engineering",
        allocated: 900000,
        spent: 612000,
        remaining: 288000,
        utilization: 68,
        period: "Q3 2026",
        currency: "USD",
      }),
      budget("b-2", "Bare budget", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BudgetsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim budget evidence including authorized remaining and utilization", () => {
    renderBudgets();
    expect(screen.getByText("Budget truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Engineering Q3/ });
    expect(within(row).getByText("engineering")).toBeTruthy();
    expect(within(row).getByText("$900,000")).toBeTruthy();
    expect(within(row).getByText("$612,000")).toBeTruthy();
    expect(within(row).getByText("$288,000")).toBeTruthy();
    expect(within(row).getByText("68%")).toBeTruthy();
    expect(within(row).getByText("Q3 2026")).toBeTruthy();
    expect(screen.getByLabelText("Budgets continuity")).toBeTruthy();
  });

  it("never recomputes remaining or utilization", () => {
    renderBudgets([budget("b-9", "Partial", { allocated: 1000, spent: 400, currency: "USD" })]);
    const row = screen.getByRole("row", { name: /Partial/ });
    // 1000−400=600 and 40% must NOT appear — only authorized figures render.
    expect(within(row).queryByText("$600")).toBeNull();
    expect(within(row).queryByText(/40%/)).toBeNull();
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(3);
  });

  it("discloses missing allocated and spent figures honestly", () => {
    renderBudgets();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without an allocated")
    );
    expect(header.textContent).toContain("1 without an allocated figure");
    expect(header.textContent).toContain("1 without a spent figure");
  });

  it("renders an honest empty state", () => {
    renderBudgets([]);
    expect(screen.getByRole("status", { name: "Empty budgets" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderBudgets([{ ...budget("x", "Wrong", {}), entity_type: "invoice" }]);
    expect(screen.getByRole("status", { name: "Budgets unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderBudgets();
    await user.click(screen.getByRole("button", { name: "Select Engineering Q3" }));
    expect(onSelect).toHaveBeenCalledWith("b-1");
  });
});

describe("ForecastingAdapter", () => {
  function forecast(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "forecast",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderForecasting(
    records = [
      forecast("f-1", "Sep 2026", {
        period: "Sep 2026",
        scenario: "committed",
        forecast_amount: 450000,
        actual_amount: 447000,
        variance: -3000,
        currency: "USD",
      }),
      forecast("f-2", "Bare forecast", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ForecastingAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim forecast rows including authorized variance", () => {
    renderForecasting();
    expect(screen.getByText("Forecast truth")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Sep 2026/ });
    expect(within(row).getByText("committed")).toBeTruthy();
    expect(within(row).getByText("$450,000")).toBeTruthy();
    expect(within(row).getByText("$447,000")).toBeTruthy();
    expect(within(row).getByText("-$3,000")).toBeTruthy();
    expect(screen.getByLabelText("Forecasts continuity")).toBeTruthy();
  });

  it("never recomputes variance from forecast and actual", () => {
    renderForecasting([
      forecast("f-9", "Oct 2026", {
        period: "Oct 2026",
        forecast_amount: 500000,
        actual_amount: 510000,
        currency: "USD",
      }),
    ]);
    const row = screen.getByRole("row", { name: /Oct 2026/ });
    // 510000−500000=$10,000 must NOT appear — variance renders only when authorized.
    expect(within(row).queryByText("$10,000")).toBeNull();
    expect(within(row).getAllByText("Not available").length).toBeGreaterThanOrEqual(2);
  });

  it("never fabricates plan-attainment or confidence verdicts", () => {
    renderForecasting();
    expect(screen.queryByText(/attainment|best case|conservative|confidence/i)).toBeNull();
  });

  it("discloses missing figures honestly", () => {
    renderForecasting();
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without a forecast")
    );
    expect(header.textContent).toContain("1 without a forecast figure");
    expect(header.textContent).toContain("1 without an actual figure");
  });

  it("renders an honest empty state", () => {
    renderForecasting([]);
    expect(screen.getByRole("status", { name: "Empty forecasts" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderForecasting([{ ...forecast("x", "Wrong", {}), entity_type: "budget" }]);
    expect(screen.getByRole("status", { name: "Forecasts unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderForecasting();
    await user.click(screen.getByRole("button", { name: "Select Sep 2026" }));
    expect(onSelect).toHaveBeenCalledWith("f-1");
  });
});

describe("ReportsAdapter", () => {
  function report(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "financial_report",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderReports(
    records = [
      report("r-1", "Q3 board pack", {
        period: "Q3 2026",
        type: "board",
        summary: "Quarterly financial summary for the board.",
        generated_at: "2026-08-05T00:00:00.000Z",
      }),
      report("r-2", "Bare report", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ReportsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders verbatim report cards", () => {
    renderReports();
    expect(screen.getByText("Report truth")).toBeTruthy();
    const card = screen.getByLabelText("Financial report Q3 board pack");
    expect(within(card).getByText(/Q3 2026/)).toBeTruthy();
    expect(within(card).getByText("board")).toBeTruthy();
    expect(within(card).getByText(/Quarterly financial summary/)).toBeTruthy();
    expect(within(card).getByText(/Aug 5, 2026/)).toBeTruthy();
    expect(screen.getByLabelText("Reports continuity")).toBeTruthy();
  });

  it("never fabricates margin, collections, or cashflow roll-ups", () => {
    renderReports();
    expect(
      screen.queryByText(/gross margin|net margin|collections rate|operating cashflow/i)
    ).toBeNull();
  });

  it("discloses missing period, generation date, and summary honestly", () => {
    renderReports();
    const card = screen.getByLabelText("Financial report Bare report");
    expect(within(card).getAllByText(/Not available/).length).toBeGreaterThanOrEqual(3);
    const header = screen.getByText(
      (_, el) => el?.tagName === "P" && (el.textContent ?? "").includes("without a period")
    );
    expect(header.textContent).toContain("1 without a period");
    expect(header.textContent).toContain("1 without a generation date");
  });

  it("renders an honest empty state", () => {
    renderReports([]);
    expect(screen.getByRole("status", { name: "Empty financial reports" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderReports([{ ...report("x", "Wrong", {}), entity_type: "forecast" }]);
    expect(screen.getByRole("status", { name: "Financial reports unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderReports();
    await user.click(screen.getByRole("button", { name: "Select Q3 board pack" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

// ─── Finance F4 — payroll + banking + tax + compliance ──────────────────────
//
// All four donor views at a21b905 are auto-generated templates carrying
// generic mock vocabulary only — bound per canonical contract with canonical
// field vocabulary. subscriptions carries NO donor file at all → deferred
// (see finance disposition audit below).

describe("PayrollAdapter", () => {
  function payroll(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "payroll",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderPayroll(
    records = [
      payroll("p-1", "Adele Vance", {
        payee: "Adele Vance",
        department: "Engineering",
        period: "Aug 2026",
        gross: 9200,
        deductions: 2100,
        net: 7100,
        currency: "USD",
        pay_date: "2026-08-31T00:00:00.000Z",
      }),
      payroll("p-2", "Bare record", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <PayrollAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized payroll fields verbatim", () => {
    renderPayroll();
    const header = screen.getByText("Payroll truth").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(header?.textContent).toContain("1 without a payee");
    expect(header?.textContent).toContain("1 without a period");
    expect(screen.getByRole("button", { name: "Select Adele Vance" })).toBeTruthy();
    expect(screen.getByText("Engineering")).toBeTruthy();
    expect(screen.getByText("Aug 2026")).toBeTruthy();
    expect(screen.getByText("$9,200")).toBeTruthy();
    expect(screen.getByText("$2,100")).toBeTruthy();
    expect(screen.getByText("$7,100")).toBeTruthy();
  });

  it("never recomputes net from gross minus deductions", () => {
    renderPayroll([payroll("p-1", "Partial", { gross: 5000, deductions: 800, currency: "USD" })]);
    expect(screen.getByText("$5,000")).toBeTruthy();
    expect(screen.getByText("$800")).toBeTruthy();
    const cells = screen.getAllByText("Not available");
    expect(cells.length).toBeGreaterThan(0);
    expect(screen.queryByText("$4,200")).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderPayroll([]);
    expect(screen.getByRole("status", { name: "Empty payroll" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderPayroll([{ ...payroll("x", "Wrong", {}), entity_type: "expense" }]);
    expect(screen.getByRole("status", { name: "Payroll unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPayroll();
    await user.click(screen.getByRole("button", { name: "Select Adele Vance" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

describe("BankingAdapter", () => {
  function account(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "bank_account",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderBanking(
    records = [
      account("b-1", "Operating account", {
        institution: "Mercury",
        account_type: "checking",
        masked_number: "••••4821",
        balance: 812400,
        currency: "USD",
        as_of: "2026-08-08T00:00:00.000Z",
      }),
      account("b-2", "Bare account", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BankingAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized account fields verbatim", () => {
    renderBanking();
    const header = screen.getByText("Banking truth").parentElement;
    expect(header?.textContent).toContain("2 authorized accounts");
    expect(header?.textContent).toContain("1 without a balance");
    expect(header?.textContent).toContain("1 without an as-of date");
    expect(screen.getByRole("button", { name: "Select Operating account" })).toBeTruthy();
    expect(screen.getByText("Mercury")).toBeTruthy();
    expect(screen.getByText("checking")).toBeTruthy();
    expect(screen.getByText("••••4821")).toBeTruthy();
    expect(screen.getByText("$812,400")).toBeTruthy();
  });

  it("never sums balances into a fabricated cash position", () => {
    renderBanking([
      account("b-1", "A", { balance: 100, currency: "USD" }),
      account("b-2", "B", { balance: 200, currency: "USD" }),
    ]);
    expect(screen.getByText("$100")).toBeTruthy();
    expect(screen.getByText("$200")).toBeTruthy();
    expect(screen.queryByText("$300")).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderBanking([]);
    expect(screen.getByRole("status", { name: "Empty banking" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderBanking([{ ...account("x", "Wrong", {}), entity_type: "payroll" }]);
    expect(screen.getByRole("status", { name: "Banking unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderBanking();
    await user.click(screen.getByRole("button", { name: "Select Operating account" }));
    expect(onSelect).toHaveBeenCalledWith("b-1");
  });
});

describe("TaxAdapter", () => {
  function taxRecord(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "tax_record",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderTax(
    records = [
      taxRecord("t-1", "Q2 federal estimate", {
        jurisdiction: "US Federal",
        tax_type: "income",
        period: "Q2 2026",
        amount: 48200,
        currency: "USD",
        due_date: "2026-09-15T00:00:00.000Z",
        filed_at: "2026-09-10T00:00:00.000Z",
        status: "filed",
      }),
      taxRecord("t-2", "Bare record", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <TaxAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized tax fields verbatim", () => {
    renderTax();
    const header = screen.getByText("Tax truth").parentElement;
    expect(header?.textContent).toContain("2 authorized tax records");
    expect(header?.textContent).toContain("1 without a jurisdiction");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Q2 federal estimate" })).toBeTruthy();
    expect(screen.getByText("US Federal")).toBeTruthy();
    expect(screen.getByText("income")).toBeTruthy();
    expect(screen.getByText("Q2 2026")).toBeTruthy();
    expect(screen.getByText("$48,200")).toBeTruthy();
    expect(screen.getByText("filed")).toBeTruthy();
  });

  it("never derives filing status from the due date", () => {
    renderTax([
      taxRecord("t-1", "Unfiled record", {
        due_date: "2026-01-15T00:00:00.000Z",
      }),
    ]);
    const statuses = screen.getAllByText("Not available");
    expect(statuses.length).toBeGreaterThan(0);
    expect(screen.queryByText(/overdue|late|delinquent/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderTax([]);
    expect(screen.getByRole("status", { name: "Empty tax records" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderTax([{ ...taxRecord("x", "Wrong", {}), entity_type: "invoice" }]);
    expect(screen.getByRole("status", { name: "Tax records unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderTax();
    await user.click(screen.getByRole("button", { name: "Select Q2 federal estimate" }));
    expect(onSelect).toHaveBeenCalledWith("t-1");
  });
});

describe("ComplianceAdapter", () => {
  function compliance(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "compliance_record",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderCompliance(
    records = [
      compliance("c-1", "SOC 2 access control", {
        control_id: "CC6.1",
        framework: "SOC 2",
        status: "implemented",
        owner: "Security team",
        reviewed_at: "2026-07-15T00:00:00.000Z",
        due_date: "2026-10-01T00:00:00.000Z",
        evidence_ref: "evidence/cc61-2026.pdf",
      }),
      compliance("c-2", "Bare record", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ComplianceAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized compliance fields verbatim", () => {
    renderCompliance();
    const header = screen.getByText("Compliance truth").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(header?.textContent).toContain("1 without a framework");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select SOC 2 access control" })).toBeTruthy();
    expect(screen.getByText("CC6.1")).toBeTruthy();
    expect(screen.getByText("SOC 2")).toBeTruthy();
    expect(screen.getByText("implemented")).toBeTruthy();
    expect(screen.getByText("Security team")).toBeTruthy();
    expect(screen.getByText("evidence/cc61-2026.pdf")).toBeTruthy();
  });

  it("never derives audit readiness from review recency", () => {
    renderCompliance([
      compliance("c-1", "Stale review", {
        framework: "SOC 2",
        reviewed_at: "2024-01-01T00:00:00.000Z",
      }),
    ]);
    expect(screen.queryByText(/compliant|non-?compliant|audit.?ready|failing/i)).toBeNull();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("renders an honest empty state", () => {
    renderCompliance([]);
    expect(screen.getByRole("status", { name: "Empty compliance records" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderCompliance([{ ...compliance("x", "Wrong", {}), entity_type: "budget" }]);
    expect(screen.getByRole("status", { name: "Compliance records unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCompliance();
    await user.click(screen.getByRole("button", { name: "Select SOC 2 access control" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

// ─── Finance closure — remaining-view disposition audit ────────────────────
// Same law as Account Success and Marketing: every canonical Finance view
// carries a binding OR a disposition — never both, never neither.

describe("Finance — remaining-view disposition audit", () => {
  const manifest = getProjection("finance");
  const bound = new Set<string>(REVIEWED_FINANCE_VIEW_IDS);
  const dispositions = new Map(FINANCE_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of FINANCE_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...FINANCE_VIEW_DISPOSITIONS, ...FINANCE_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of FINANCE_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    for (const record of FINANCE_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(FINANCE_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of FINANCE_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Product Engineering — dashboard + roadmap + features + sprints ─────────
// ─── + deployments + code-reviews (closure tranche) ─────────────────────────
//
// Real donors: dashboard.tsx, releases-view.tsx, and product-views.tsx
// (roadmap/features/sprints) at a21b905. code-reviews' only donor is an
// auto-generated template — bound per canonical contract like finance F4.
// releases/adoption/feedback are catalog-appended non-canonical ids → deferred.

describe("EngineeringDashboardAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "engineering_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      metric("m-1", "Sprint velocity", {
        metric_name: "Sprint velocity",
        value: 34,
        unit: "points",
        trend: "up",
        period: "Sprint 42",
        category: "delivery",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <EngineeringDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized engineering metrics verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Engineering truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Sprint velocity" })).toBeTruthy();
    expect(screen.getByText("34")).toBeTruthy();
    expect(screen.getByText("points")).toBeTruthy();
    expect(screen.getByText("up")).toBeTruthy();
    expect(screen.getByText("Sprint 42")).toBeTruthy();
    expect(screen.getByText("delivery")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty engineering metrics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...metric("x", "Wrong", {}), entity_type: "sprint" }]);
    expect(screen.getByRole("status", { name: "Engineering metrics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Sprint velocity" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("RoadmapAdapter", () => {
  function item(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "feature",
      name,
      metadata,
      status,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderRoadmap(
    records = [
      item(
        "r-1",
        "Mobile sync",
        {
          quarter: "Q3 2026",
          theme: "Platform",
          owner: "Priya",
          priority: "high",
          effort: "L",
          description: "Offline-first sync engine",
        },
        "in_progress"
      ),
      item("r-2", "Bare item", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RoadmapAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups roadmap items by authorized status and renders fields verbatim", () => {
    renderRoadmap();
    const header = screen.getByText("Roadmap truth").parentElement;
    expect(header?.textContent).toContain("2 authorized items");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Mobile sync" })).toBeTruthy();
    expect(screen.getByText("Priya")).toBeTruthy();
    expect(screen.getByText(/Priority: high/)).toBeTruthy();
    expect(screen.getByText(/Effort: L/)).toBeTruthy();
    expect(screen.getByText("Offline-first sync engine")).toBeTruthy();
    const column = screen.getByRole("region", { name: "Status: in_progress" });
    expect(column.textContent).toContain("Mobile sync");
    expect(column.textContent).toContain("Q3 2026");
    expect(column.textContent).toContain("Platform");
    expect(column.textContent).not.toContain("Bare item");
  });

  it("renders an honest empty state", () => {
    renderRoadmap([]);
    expect(screen.getByRole("status", { name: "Empty roadmap" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderRoadmap([{ ...item("x", "Wrong", {}), entity_type: "sprint" }]);
    expect(screen.getByRole("status", { name: "Roadmap unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderRoadmap();
    await user.click(screen.getByRole("button", { name: "Select Mobile sync" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

describe("FeaturesAdapter", () => {
  function feature(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "feature",
      name,
      metadata,
      status,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderFeatures(
    records = [
      feature(
        "f-1",
        "SSO enforcement",
        {
          feature_id: "FEAT-112",
          progress: 65,
          owner: "Dana",
          team: "Platform",
        },
        "in_progress"
      ),
      feature("f-2", "Bare feature", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FeaturesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized feature fields verbatim", () => {
    renderFeatures();
    const header = screen.getByText("Feature truth").parentElement;
    expect(header?.textContent).toContain("2 authorized features");
    expect(header?.textContent).toContain("1 without a status");
    expect(header?.textContent).toContain("1 without an owner");
    expect(screen.getByRole("button", { name: "Select SSO enforcement" })).toBeTruthy();
    expect(screen.getByText("FEAT-112")).toBeTruthy();
    expect(screen.getByText("65%")).toBeTruthy();
    expect(screen.getByText("Dana")).toBeTruthy();
    expect(screen.getByText("Platform")).toBeTruthy();
    expect(screen.getByText("in progress")).toBeTruthy();
  });

  it("never derives progress from status", () => {
    renderFeatures([feature("f-1", "Shipped feature", {}, "shipped")]);
    expect(screen.getByText("shipped")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
    expect(screen.queryByText(/100%|0%/)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderFeatures([]);
    expect(screen.getByRole("status", { name: "Empty features" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderFeatures([{ ...feature("x", "Wrong", {}), entity_type: "deployment" }]);
    expect(screen.getByRole("status", { name: "Features unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderFeatures();
    await user.click(screen.getByRole("button", { name: "Select SSO enforcement" }));
    expect(onSelect).toHaveBeenCalledWith("f-1");
  });
});

describe("SprintsAdapter", () => {
  function sprint(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "sprint",
      name,
      metadata,
      status,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderSprints(
    records = [
      sprint(
        "s-1",
        "Sprint 42",
        {
          committed_points: 40,
          completed_points: 34,
          goal: "Ship sync beta",
          start_date: "2026-08-03T00:00:00.000Z",
          end_date: "2026-08-14T00:00:00.000Z",
        },
        "active"
      ),
      sprint("s-2", "Bare sprint", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SprintsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders committed and completed points as independent authorized fields", () => {
    renderSprints();
    const header = screen.getByText("Sprint truth").parentElement;
    expect(header?.textContent).toContain("2 authorized sprints");
    expect(screen.getByRole("button", { name: "Select Sprint 42" })).toBeTruthy();
    const column = screen.getByRole("region", { name: "Status: active" });
    expect(column.textContent).toContain("Sprint 42");
    expect(column.textContent).toContain("Committed:");
    expect(column.textContent).toContain("40");
    expect(column.textContent).toContain("Completed:");
    expect(column.textContent).toContain("34");
    expect(column.textContent).toContain("Ship sync beta");
    expect(column.textContent).not.toContain("85%");
  });

  it("never recomputes a completion rate", () => {
    renderSprints([
      sprint("s-1", "Points only", { committed_points: 50, completed_points: 25 }, "active"),
    ]);
    expect(screen.queryByText(/50%|25\/50|rate/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderSprints([]);
    expect(screen.getByRole("status", { name: "Empty sprints" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSprints([{ ...sprint("x", "Wrong", {}), entity_type: "feature" }]);
    expect(screen.getByRole("status", { name: "Sprints unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSprints();
    await user.click(screen.getByRole("button", { name: "Select Sprint 42" }));
    expect(onSelect).toHaveBeenCalledWith("s-1");
  });
});

describe("DeploymentsAdapter", () => {
  function deployment(
    id: string,
    name: string,
    metadata: Record<string, unknown>,
    status?: string
  ) {
    return {
      id,
      entity_type: "deployment",
      name,
      metadata,
      status,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDeployments(
    records = [
      deployment(
        "d-1",
        "API gateway rollout",
        {
          version: "v2.14.0",
          environment: "production",
          deployed_at: "2026-08-08T16:00:00.000Z",
        },
        "deployed"
      ),
      deployment("d-2", "Bare deployment", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <DeploymentsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized deployment fields verbatim", () => {
    renderDeployments();
    const header = screen.getByText("Deployment truth").parentElement;
    expect(header?.textContent).toContain("2 authorized deployments");
    expect(header?.textContent).toContain("1 without a status");
    expect(header?.textContent).toContain("1 without an environment");
    expect(screen.getByRole("button", { name: "Select API gateway rollout" })).toBeTruthy();
    expect(screen.getByText("v2.14.0")).toBeTruthy();
    expect(screen.getByText("production")).toBeTruthy();
    expect(screen.getByText("deployed")).toBeTruthy();
    expect(screen.getByText("Aug 8, 2026")).toBeTruthy();
  });

  it("never derives a release-frequency verdict", () => {
    renderDeployments([
      deployment("d-1", "One", { deployed_at: "2026-08-01T00:00:00.000Z" }, "deployed"),
      deployment("d-2", "Two", { deployed_at: "2026-08-02T00:00:00.000Z" }, "deployed"),
    ]);
    expect(screen.queryByText(/per week|frequency|cadence|\/w/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDeployments([]);
    expect(screen.getByRole("status", { name: "Empty deployments" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDeployments([{ ...deployment("x", "Wrong", {}), entity_type: "feature" }]);
    expect(screen.getByRole("status", { name: "Deployments unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDeployments();
    await user.click(screen.getByRole("button", { name: "Select API gateway rollout" }));
    expect(onSelect).toHaveBeenCalledWith("d-1");
  });
});

describe("CodeReviewsAdapter", () => {
  function review(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "code_review",
      name,
      metadata,
      status,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderReviews(
    records = [
      review(
        "cr-1",
        "Add retry policy",
        {
          author: "Kai",
          reviewer: "Mira",
          branch: "feat/retry-policy",
          updated_at: "2026-08-08T10:00:00.000Z",
        },
        "open"
      ),
      review("cr-2", "Bare review", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CodeReviewsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups reviews by authorized status and renders fields verbatim", () => {
    renderReviews();
    const header = screen.getByText("Code review truth").parentElement;
    expect(header?.textContent).toContain("2 authorized reviews");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Add retry policy" })).toBeTruthy();
    expect(screen.getByText("feat/retry-policy")).toBeTruthy();
    const column = screen.getByRole("region", { name: "Status: open" });
    expect(column.textContent).toContain("Kai");
    expect(column.textContent).toContain("Mira");
    expect(column.textContent).toContain("Aug 8, 2026");
  });

  it("never infers review latency or queue health", () => {
    renderReviews([
      review("cr-1", "Old review", { updated_at: "2025-01-01T00:00:00.000Z" }, "open"),
    ]);
    const column = screen.getByRole("region", { name: "Status: open" });
    expect(within(column).queryByText(/stale|aging|overdue|slow|blocked/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderReviews([]);
    expect(screen.getByRole("status", { name: "Empty code reviews" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderReviews([{ ...review("x", "Wrong", {}), entity_type: "sprint" }]);
    expect(screen.getByRole("status", { name: "Code reviews unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderReviews();
    await user.click(screen.getByRole("button", { name: "Select Add retry policy" }));
    expect(onSelect).toHaveBeenCalledWith("cr-1");
  });
});

// ─── Product Engineering closure — remaining-view disposition audit ────────
// Same law as Account Success, Marketing, and Finance: every manifest view
// carries a binding OR a disposition — never both, never neither.

describe("Product Engineering — remaining-view disposition audit", () => {
  const manifest = getProjection("productengineering");
  const bound = new Set<string>(REVIEWED_PRODUCT_ENGINEERING_VIEW_IDS);
  const dispositions = new Map(
    PRODUCT_ENGINEERING_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of PRODUCT_ENGINEERING_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...PRODUCT_ENGINEERING_VIEW_DISPOSITIONS,
      ...PRODUCT_ENGINEERING_CAPABILITY_DISPOSITIONS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of PRODUCT_ENGINEERING_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    for (const record of PRODUCT_ENGINEERING_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(
      PRODUCT_ENGINEERING_CAPABILITY_DISPOSITIONS.map((record) => record.viewId)
    );
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of PRODUCT_ENGINEERING_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── RevOps — dashboard + pipeline + forecast + quota + health + ────────────
// ─── territories + analytics (closure tranche) ──────────────────────────────
//
// Real donors: dashboard.tsx, revops-views.tsx (Pipeline/Forecast/Quota/
// Metrics) at a21b905. territories' only donor is an auto-generated
// template — bound per canonical contract like finance F4. handoff has no
// donor file at all and attribution is a catalog-appended non-canonical id —
// both deferred (see disposition audit below).

describe("RevOpsDashboardAdapter", () => {
  function deal(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "deal",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      deal("d-1", "Acme expansion", {
        account_name: "Acme Corp",
        stage: "negotiation",
        amount: 120000,
        currency: "USD",
        probability: 60,
        owner: "Sam",
        close_date: "2026-09-30T00:00:00.000Z",
      }),
      deal("d-2", "Bare deal", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevOpsDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized deal fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Revenue operations truth").parentElement;
    expect(header?.textContent).toContain("2 authorized deals");
    expect(header?.textContent).toContain("1 without a stage");
    expect(header?.textContent).toContain("1 without an amount");
    expect(screen.getByRole("button", { name: "Select Acme expansion" })).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByText("negotiation")).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
    expect(screen.getByText("60%")).toBeTruthy();
    expect(screen.getByText("Sam")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty revenue operations dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...deal("x", "Wrong", {}), entity_type: "quota" }]);
    expect(
      screen.getByRole("status", { name: "Revenue operations dashboard unavailable" })
    ).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Acme expansion" }));
    expect(onSelect).toHaveBeenCalledWith("d-1");
  });
});

describe("RevOpsPipelineAdapter", () => {
  function deal(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "deal",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderPipeline(
    records = [
      deal("d-1", "Globex renewal", {
        account_name: "Globex",
        stage: "proposal",
        amount: 85000,
        currency: "USD",
        probability: 45,
        owner: "Lee",
        close_date: "2026-10-15T00:00:00.000Z",
      }),
      deal("d-2", "Bare deal", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevOpsPipelineAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups deals by authorized stage and renders fields verbatim", () => {
    renderPipeline();
    const header = screen.getByText("Pipeline truth").parentElement;
    expect(header?.textContent).toContain("2 authorized deals");
    expect(header?.textContent).toContain("1 without a stage");
    const column = screen.getByRole("region", { name: "Stage: proposal" });
    expect(column.textContent).toContain("Globex renewal");
    expect(column.textContent).toContain("Globex");
    expect(column.textContent).toContain("$85,000");
    expect(column.textContent).toContain("45%");
    expect(column.textContent).toContain("Lee");
    expect(column.textContent).not.toContain("Bare deal");
  });

  it("never computes weighted value from amount and probability", () => {
    renderPipeline([
      deal("d-1", "Weighted check", {
        stage: "proposal",
        amount: 100000,
        currency: "USD",
        probability: 40,
      }),
    ]);
    const column = screen.getByRole("region", { name: "Stage: proposal" });
    expect(column.textContent).toContain("$100,000");
    expect(column.textContent).toContain("40%");
    expect(column.textContent).not.toContain("$40,000");
  });

  it("renders an honest empty state", () => {
    renderPipeline([]);
    expect(screen.getByRole("status", { name: "Empty pipeline" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderPipeline([{ ...deal("x", "Wrong", {}), entity_type: "forecast" }]);
    expect(screen.getByRole("status", { name: "Pipeline unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPipeline();
    await user.click(screen.getByRole("button", { name: "Select Globex renewal" }));
    expect(onSelect).toHaveBeenCalledWith("d-1");
  });
});

describe("RevOpsForecastAdapter", () => {
  function forecast(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "forecast",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderForecast(
    records = [
      forecast("f-1", "Q3 forecast", {
        period: "Q3 2026",
        closed: 163000,
        commit: 340000,
        best_case: 420000,
        forecast: 390000,
        quota: 500000,
        currency: "USD",
      }),
      forecast("f-2", "Bare forecast", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevOpsForecastAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized forecast fields verbatim", () => {
    renderForecast();
    const header = screen.getByText("Forecast truth").parentElement;
    expect(header?.textContent).toContain("2 authorized forecasts");
    expect(header?.textContent).toContain("1 without a period");
    expect(screen.getByRole("button", { name: "Select Q3 forecast" })).toBeTruthy();
    expect(screen.getByText("Q3 2026")).toBeTruthy();
    expect(screen.getByText("$163,000")).toBeTruthy();
    expect(screen.getByText("$340,000")).toBeTruthy();
    expect(screen.getByText("$420,000")).toBeTruthy();
    expect(screen.getByText("$390,000")).toBeTruthy();
    expect(screen.getByText("$500,000")).toBeTruthy();
  });

  it("never derives commit or best case from closed math", () => {
    renderForecast([
      forecast("f-1", "Closed only", { closed: 100000, forecast: 200000, currency: "USD" }),
    ]);
    expect(screen.getByText("$100,000")).toBeTruthy();
    expect(screen.getByText("$200,000")).toBeTruthy();
    // Donor math would produce commit = closed + forecast*0.75 = 250000 and
    // best = closed + forecast*1.2 = 340000 — neither may appear.
    expect(screen.queryByText("$250,000")).toBeNull();
    expect(screen.queryByText("$340,000")).toBeNull();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("renders an honest empty state", () => {
    renderForecast([]);
    expect(screen.getByRole("status", { name: "Empty forecasts" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderForecast([{ ...forecast("x", "Wrong", {}), entity_type: "deal" }]);
    expect(screen.getByRole("status", { name: "Forecasts unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderForecast();
    await user.click(screen.getByRole("button", { name: "Select Q3 forecast" }));
    expect(onSelect).toHaveBeenCalledWith("f-1");
  });
});

describe("RevOpsQuotaAdapter", () => {
  function quota(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "quota",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderQuota(
    records = [
      quota("q-1", "Ava Ruiz", {
        rep: "Ava Ruiz",
        period: "Q3 2026",
        quota: 400000,
        revenue: 310000,
        attainment: 78,
        deals: 12,
        currency: "USD",
      }),
      quota("q-2", "Bare quota", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevOpsQuotaAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized quota fields verbatim", () => {
    renderQuota();
    const header = screen.getByText("Quota truth").parentElement;
    expect(header?.textContent).toContain("2 authorized quotas");
    expect(header?.textContent).toContain("1 without a rep");
    expect(screen.getByRole("button", { name: "Select Ava Ruiz" })).toBeTruthy();
    expect(screen.getByText("Q3 2026")).toBeTruthy();
    expect(screen.getByText("$400,000")).toBeTruthy();
    expect(screen.getByText("$310,000")).toBeTruthy();
    expect(screen.getByText("78%")).toBeTruthy();
    expect(screen.getByText("12")).toBeTruthy();
  });

  it("never recomputes attainment from revenue over quota", () => {
    renderQuota([quota("q-1", "Partial", { quota: 200000, revenue: 150000, currency: "USD" })]);
    expect(screen.getByText("$200,000")).toBeTruthy();
    expect(screen.getByText("$150,000")).toBeTruthy();
    expect(screen.queryByText("75%")).toBeNull();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("renders an honest empty state", () => {
    renderQuota([]);
    expect(screen.getByRole("status", { name: "Empty quotas" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderQuota([{ ...quota("x", "Wrong", {}), entity_type: "deal" }]);
    expect(screen.getByRole("status", { name: "Quotas unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderQuota();
    await user.click(screen.getByRole("button", { name: "Select Ava Ruiz" }));
    expect(onSelect).toHaveBeenCalledWith("q-1");
  });
});

describe("RevOpsHealthAdapter", () => {
  function deal(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "deal",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderHealth(
    records = [
      deal("h-1", "Initech expansion", {
        account_name: "Initech",
        stage: "negotiation",
        amount: 64000,
        currency: "USD",
        health_score: 71,
        risk: "medium",
        close_date: "2026-09-20T00:00:00.000Z",
      }),
      deal("h-2", "Bare deal", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevOpsHealthAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized deal health fields verbatim", () => {
    renderHealth();
    const header = screen.getByText("Deal health truth").parentElement;
    expect(header?.textContent).toContain("2 authorized deals");
    expect(header?.textContent).toContain("1 without a health score");
    expect(screen.getByRole("button", { name: "Select Initech expansion" })).toBeTruthy();
    expect(screen.getByText("Initech")).toBeTruthy();
    expect(screen.getByText("71")).toBeTruthy();
    expect(screen.getByText("medium")).toBeTruthy();
  });

  it("never computes a health score from stage or dates", () => {
    renderHealth([
      deal("h-1", "Old deal", {
        stage: "proposal",
        close_date: "2025-01-01T00:00:00.000Z",
      }),
    ]);
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
    expect(screen.queryByText(/at.?risk|unhealthy|critical deal/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderHealth([]);
    expect(screen.getByRole("status", { name: "Empty deal health" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderHealth([{ ...deal("x", "Wrong", {}), entity_type: "quota" }]);
    expect(screen.getByRole("status", { name: "Deal health unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderHealth();
    await user.click(screen.getByRole("button", { name: "Select Initech expansion" }));
    expect(onSelect).toHaveBeenCalledWith("h-1");
  });
});

describe("RevOpsTerritoriesAdapter", () => {
  function territory(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "territory",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderTerritories(
    records = [
      territory("t-1", "West Enterprise", {
        owner: "Jordan",
        region: "US West",
        accounts: 34,
        quota: 1200000,
        currency: "USD",
      }),
      territory("t-2", "Bare territory", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevOpsTerritoriesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized territory fields verbatim", () => {
    renderTerritories();
    const header = screen.getByText("Territory truth").parentElement;
    expect(header?.textContent).toContain("2 authorized territories");
    expect(header?.textContent).toContain("1 without an owner");
    expect(screen.getByRole("button", { name: "Select West Enterprise" })).toBeTruthy();
    expect(screen.getByText("Jordan")).toBeTruthy();
    expect(screen.getByText("US West")).toBeTruthy();
    expect(screen.getByText("34")).toBeTruthy();
    expect(screen.getByText("$1,200,000")).toBeTruthy();
  });

  it("never infers coverage balance from account counts", () => {
    renderTerritories([
      territory("t-1", "A", { accounts: 100 }),
      territory("t-2", "B", { accounts: 2 }),
    ]);
    expect(screen.queryByText(/unbalanced|over.?loaded|under.?served|imbalance/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderTerritories([]);
    expect(screen.getByRole("status", { name: "Empty territories" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderTerritories([{ ...territory("x", "Wrong", {}), entity_type: "deal" }]);
    expect(screen.getByRole("status", { name: "Territories unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderTerritories();
    await user.click(screen.getByRole("button", { name: "Select West Enterprise" }));
    expect(onSelect).toHaveBeenCalledWith("t-1");
  });
});

describe("RevOpsAnalyticsAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "revops_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderAnalytics(
    records = [
      metric("m-1", "Win rate", {
        label: "Win rate",
        value: "32%",
        trend: "up",
        period: "Q3 2026",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <RevOpsAnalyticsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric fields verbatim", () => {
    renderAnalytics();
    const header = screen.getByText("Analytics truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Win rate" })).toBeTruthy();
    expect(screen.getByText("32%")).toBeTruthy();
    expect(screen.getByText("up")).toBeTruthy();
    expect(screen.getByText("Q3 2026")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderAnalytics([]);
    expect(screen.getByRole("status", { name: "Empty revenue operations analytics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAnalytics([{ ...metric("x", "Wrong", {}), entity_type: "deal" }]);
    expect(
      screen.getByRole("status", { name: "Revenue operations analytics unavailable" })
    ).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAnalytics();
    await user.click(screen.getByRole("button", { name: "Select Win rate" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

// ─── RevOps closure — remaining-view disposition audit ─────────────────────
// Same law as the other closed projections: every manifest view carries a
// binding OR a disposition — never both, never neither.

describe("RevOps — remaining-view disposition audit", () => {
  const manifest = getProjection("revops");
  const bound = new Set<string>(REVIEWED_REVOPS_VIEW_IDS);
  const dispositions = new Map(REVOPS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of REVOPS_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...REVOPS_VIEW_DISPOSITIONS, ...REVOPS_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of REVOPS_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    for (const record of REVOPS_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(REVOPS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of REVOPS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Support — dashboard + tickets + customers + knowledge + sla-tracker + ──
// ─── satisfaction + analytics (closure tranche) ─────────────────────────────
//
// Real donors: service/dashboard.tsx, service/customers-view.tsx,
// service/knowledge-view.tsx, service/sla-dashboard-view.tsx,
// service/satisfaction-view.tsx, service/analytics-view.tsx, and
// service/service-views.tsx (ServiceTicketsView) at a21b905 — the service
// donor directory backs the support projection per the donor catalog.
// escalations has no donor view anywhere (only an escalationRate aggregate)
// and csat/sla/sessions are catalog-appended non-canonical ids — all four
// deferred (see disposition audit below). The legacy 'service' projection is
// shadowed by 'support' via HOST_TO_PROJECTION and all its views defer.

describe("SupportDashboardAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "support_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      metric("m-1", "Open tickets", {
        value: 42,
        unit: "tickets",
        period: "today",
        trend: "up",
        recorded_at: "2026-08-09T00:00:00.000Z",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SupportDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Support truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Open tickets" })).toBeTruthy();
    expect(screen.getByText("42")).toBeTruthy();
    expect(screen.getByText("tickets")).toBeTruthy();
    expect(screen.getByText("today")).toBeTruthy();
    expect(screen.getByText("up")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty support dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...metric("x", "Wrong", {}), entity_type: "ticket" }]);
    expect(screen.getByRole("status", { name: "Support dashboard unavailable" })).toBeTruthy();
  });

  it("never fabricates the donor's hardcoded change copy or health coloring", () => {
    renderDashboard();
    expect(screen.queryByText(/vs last week|improvement/i)).toBeNull();
    expect(screen.queryByText(/healthy|critical|unhealthy|good|bad/i)).toBeNull();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Open tickets" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("SupportTicketsAdapter", () => {
  function ticket(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "ticket",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderTickets(
    records = [
      ticket("t-1", "Cannot sign in", {
        ticket_id: "T-1042",
        customer_name: "Acme Corp",
        priority: "high",
        status: "in_progress",
        assignee: "Riya",
        sla: "Gold 4h",
        created_at: "2026-08-08T10:00:00.000Z",
      }),
      ticket("t-2", "Bare ticket", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SupportTicketsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized ticket fields verbatim", () => {
    renderTickets();
    const header = screen.getByText("Ticket evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized tickets");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Cannot sign in" })).toBeTruthy();
    expect(screen.getByText("T-1042")).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByText("high")).toBeTruthy();
    expect(screen.getByText("in progress")).toBeTruthy();
    expect(screen.getByText("Riya")).toBeTruthy();
    expect(screen.getByText("Gold 4h")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderTickets([]);
    expect(screen.getByRole("status", { name: "Empty support tickets" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderTickets([{ ...ticket("x", "Wrong", {}), entity_type: "customer" }]);
    expect(screen.getByRole("status", { name: "Support tickets unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderTickets();
    await user.click(screen.getByRole("button", { name: "Select Cannot sign in" }));
    expect(onSelect).toHaveBeenCalledWith("t-1");
  });
});

describe("SupportCustomersAdapter", () => {
  function customer(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "customer",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderCustomers(
    records = [
      customer("c-1", "Acme Corp", {
        tier: "enterprise",
        health_score: 82,
        open_tickets: 3,
        avg_resolution_time: "4h",
      }),
      customer("c-2", "Bare customer", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SupportCustomersAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized customer fields verbatim", () => {
    renderCustomers();
    const header = screen.getByText("Customer evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized customers");
    expect(header?.textContent).toContain("1 without a health score");
    expect(screen.getByRole("button", { name: "Select Acme Corp" })).toBeTruthy();
    expect(screen.getByText("enterprise")).toBeTruthy();
    expect(screen.getByText("82")).toBeTruthy();
    expect(screen.getByText("4h")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderCustomers([]);
    expect(screen.getByRole("status", { name: "Empty support customers" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderCustomers([{ ...customer("x", "Wrong", {}), entity_type: "ticket" }]);
    expect(screen.getByRole("status", { name: "Support customers unavailable" })).toBeTruthy();
  });

  it("never converts a health score into a health verdict", () => {
    renderCustomers();
    expect(screen.queryByText(/healthy|unhealthy|at risk|critical|good|poor/i)).toBeNull();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCustomers();
    await user.click(screen.getByRole("button", { name: "Select Acme Corp" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

describe("SupportKnowledgeAdapter", () => {
  function article(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "article",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderKnowledge(
    records = [
      article("a-1", "Reset your password", {
        category: "Account",
        excerpt: "Steps to reset a forgotten password.",
        view_count: 1204,
        helpfulness_rating: 91,
        updated_at: "2026-08-05T00:00:00.000Z",
      }),
      article("a-2", "Bare article", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SupportKnowledgeAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized article fields verbatim", () => {
    renderKnowledge();
    const header = screen.getByText("Knowledge evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized articles");
    expect(screen.getByRole("button", { name: "Select Reset your password" })).toBeTruthy();
    expect(screen.getByText("Account")).toBeTruthy();
    expect(screen.getByText("Steps to reset a forgotten password.")).toBeTruthy();
    const card = screen.getByRole("article", { name: "Reset your password" });
    expect(card.textContent).toContain("1204");
    expect(card.textContent).toContain("91%");
  });

  it("renders an honest empty state", () => {
    renderKnowledge([]);
    expect(screen.getByRole("status", { name: "Empty support knowledge" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderKnowledge([{ ...article("x", "Wrong", {}), entity_type: "ticket" }]);
    expect(screen.getByRole("status", { name: "Support knowledge unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderKnowledge();
    await user.click(screen.getByRole("button", { name: "Select Reset your password" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("SupportSlaTrackerAdapter", () => {
  function sla(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "sla_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderSla(
    records = [
      sla("s-1", "First response", {
        target: "4h",
        actual: "3.2h",
        status: "within_sla",
      }),
      sla("s-2", "Bare metric", { breached: true }),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SupportSlaTrackerAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized SLA fields verbatim", () => {
    renderSla();
    const header = screen.getByText("SLA evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select First response" })).toBeTruthy();
    expect(screen.getByText("4h")).toBeTruthy();
    expect(screen.getByText("3.2h")).toBeTruthy();
    expect(screen.getByText("within sla")).toBeTruthy();
  });

  it("never derives breach state from a breached flag or target-vs-actual math", () => {
    renderSla();
    // The bare metric carries `breached: true` but no authorized status —
    // the adapter must disclose Not available, not derive a breach verdict.
    const bareRow = screen.getByRole("button", { name: "Select Bare metric" }).closest("tr");
    expect(bareRow?.textContent).toContain("Not available");
    expect(bareRow?.textContent).not.toMatch(/breach|within sla/i);
  });

  it("renders an honest empty state", () => {
    renderSla([]);
    expect(screen.getByRole("status", { name: "Empty SLA tracker" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSla([{ ...sla("x", "Wrong", {}), entity_type: "ticket" }]);
    expect(screen.getByRole("status", { name: "SLA tracker unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSla();
    await user.click(screen.getByRole("button", { name: "Select First response" }));
    expect(onSelect).toHaveBeenCalledWith("s-1");
  });
});

describe("SupportSatisfactionAdapter", () => {
  function csat(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "csat_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderSatisfaction(
    records = [
      csat("cs-1", "Overall CSAT", {
        score: 87,
        scale: "percent",
        response_count: 342,
        period: "Q3 2026",
        recorded_at: "2026-08-01T00:00:00.000Z",
      }),
      csat("cs-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SupportSatisfactionAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized satisfaction fields verbatim", () => {
    renderSatisfaction();
    const header = screen.getByText("Satisfaction evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a score");
    expect(screen.getByRole("button", { name: "Select Overall CSAT" })).toBeTruthy();
    expect(screen.getByText("87")).toBeTruthy();
    expect(screen.getByText("percent")).toBeTruthy();
    expect(screen.getByText("342")).toBeTruthy();
    expect(screen.getByText("Q3 2026")).toBeTruthy();
  });

  it("never recomputes a distribution or aggregate from partial records", () => {
    renderSatisfaction();
    expect(screen.queryByText(/distribution|1 star|2 star|5 star/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderSatisfaction([]);
    expect(screen.getByRole("status", { name: "Empty satisfaction view" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSatisfaction([{ ...csat("x", "Wrong", {}), entity_type: "ticket" }]);
    expect(screen.getByRole("status", { name: "Satisfaction view unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSatisfaction();
    await user.click(screen.getByRole("button", { name: "Select Overall CSAT" }));
    expect(onSelect).toHaveBeenCalledWith("cs-1");
  });
});

describe("SupportAnalyticsAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "support_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderAnalytics(
    records = [
      metric("m-1", "SLA compliance", {
        value: 96,
        unit: "percent",
        period: "30d",
        trend: "flat",
        recorded_at: "2026-08-09T00:00:00.000Z",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <SupportAnalyticsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric fields verbatim", () => {
    renderAnalytics();
    const header = screen.getByText("Support analytics evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(screen.getByRole("button", { name: "Select SLA compliance" })).toBeTruthy();
    const card = screen.getByRole("article", { name: "SLA compliance" });
    expect(card.textContent).toContain("96");
    expect(card.textContent).toContain("percent");
    expect(card.textContent).toContain("30d");
    expect(card.textContent).toContain("flat");
  });

  it("renders an honest empty state", () => {
    renderAnalytics([]);
    expect(screen.getByRole("status", { name: "Empty support analytics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAnalytics([{ ...metric("x", "Wrong", {}), entity_type: "ticket" }]);
    expect(screen.getByRole("status", { name: "Support analytics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAnalytics();
    await user.click(screen.getByRole("button", { name: "Select SLA compliance" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

// ─── Support closure — remaining-view disposition audit ────────────────────
// Same law as the other closed projections: every manifest view carries a
// binding OR a disposition — never both, never neither.

describe("Support — remaining-view disposition audit", () => {
  const manifest = getProjection("support");
  const bound = new Set<string>(REVIEWED_SUPPORT_VIEW_IDS);
  const dispositions = new Map(SUPPORT_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of SUPPORT_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...SUPPORT_VIEW_DISPOSITIONS, ...SUPPORT_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of SUPPORT_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    for (const record of SUPPORT_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(SUPPORT_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of SUPPORT_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Service (legacy alias) — disposition audit ────────────────────────────
// The 'service' projection is shadowed by 'support' via HOST_TO_PROJECTION.
// Every runtime view defers rather than binding a parallel service.*
// identity; capability surfaces are platform-links.

describe("Service — legacy-projection disposition audit", () => {
  const manifest = getProjection("service");
  const dispositions = new Map(SERVICE_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view a disposition — no service view is bound", () => {
    const missing: string[] = [];
    for (const view of manifest.views) {
      if (!dispositions.has(view.id)) missing.push(view.id);
      expect(getDonorRuntimeBinding("service", view.id)).toBeNull();
    }
    expect(missing).toEqual([]);
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...SERVICE_VIEW_DISPOSITIONS, ...SERVICE_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(SERVICE_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of SERVICE_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Content — dashboard + articles (closure tranche) ───────────────────────
//
// Real donor: marketing/views/content-view.tsx (ContentLibraryView) at
// a21b905. dashboard's only donor is an auto-generated template — bound per
// canonical contract like finance F4. calendar has no donor at all and
// analytics/drafts/assets/distribution/approvals are catalog-appended
// non-canonical ids — all deferred (see disposition audit below).

describe("ContentDashboardAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "content_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      metric("m-1", "Monthly reads", {
        value: 48200,
        unit: "reads",
        period: "Aug 2026",
        trend: "up",
        recorded_at: "2026-08-09T00:00:00.000Z",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ContentDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Content truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Monthly reads" })).toBeTruthy();
    expect(screen.getByText("48,200")).toBeTruthy();
    expect(screen.getByText("reads")).toBeTruthy();
    expect(screen.getByText("Aug 2026")).toBeTruthy();
    expect(screen.getByText("up")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty content dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...metric("x", "Wrong", {}), entity_type: "article" }]);
    expect(screen.getByRole("status", { name: "Content dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Monthly reads" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("ContentArticlesAdapter", () => {
  function article(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "article",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderArticles(
    records = [
      article("a-1", "Launch announcement", {
        type: "case_study",
        status: "published",
        platform: "website",
        published_at: "2026-08-01T00:00:00.000Z",
        views: 9200,
        shares: 310,
        engagement: 74,
      }),
      article("a-2", "Bare article", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ContentArticlesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized article fields verbatim", () => {
    renderArticles();
    const header = screen.getByText("Article evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized articles");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Launch announcement" })).toBeTruthy();
    expect(screen.getByText("case study")).toBeTruthy();
    expect(screen.getByText("published")).toBeTruthy();
    expect(screen.getByText("website")).toBeTruthy();
    expect(screen.getByText("9,200")).toBeTruthy();
    expect(screen.getByText("310")).toBeTruthy();
    expect(screen.getByText("74")).toBeTruthy();
  });

  it("never recomputes engagement as shares ÷ views", () => {
    renderArticles([article("a-3", "Partial evidence", { views: 1000, shares: 37 })]);
    const cells = screen
      .getByRole("button", { name: "Select Partial evidence" })
      .closest("tr")
      ?.querySelectorAll("td");
    // 37 ÷ 1000 = 3.7 must never appear as a derived engagement value —
    // the engagement cell discloses Not available.
    expect(cells?.[7]?.textContent).toBe("Not available");
    expect(cells?.[7]?.textContent).not.toContain("3.7");
  });

  it("renders an honest empty state", () => {
    renderArticles([]);
    expect(screen.getByRole("status", { name: "Empty content articles" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderArticles([{ ...article("x", "Wrong", {}), entity_type: "content_metric" }]);
    expect(screen.getByRole("status", { name: "Content articles unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderArticles();
    await user.click(screen.getByRole("button", { name: "Select Launch announcement" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

// ─── Content closure — remaining-view disposition audit ────────────────────
// Same law as the other closed projections: every manifest view carries a
// binding OR a disposition — never both, never neither.

describe("Content — remaining-view disposition audit", () => {
  const manifest = getProjection("content");
  const bound = new Set<string>(REVIEWED_CONTENT_VIEW_IDS);
  const dispositions = new Map(CONTENT_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of CONTENT_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...CONTENT_VIEW_DISPOSITIONS, ...CONTENT_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("declares requiredKinds containing the manifest entity on every synthesis disposition", () => {
    for (const record of CONTENT_VIEW_DISPOSITIONS) {
      if (record.disposition !== "synthesis") continue;
      const view = manifest.views.find((entry) => entry.id === record.viewId);
      expect(view).toBeTruthy();
      expect(record.requiredKinds).toBeTruthy();
      expect(record.requiredKinds).toContain(view!.entity);
    }
    for (const record of CONTENT_VIEW_DISPOSITIONS) {
      if (record.disposition === "synthesis") continue;
      expect(record.requiredKinds).toBeUndefined();
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(CONTENT_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of CONTENT_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Personal — dashboard + tasks (closure tranche) ─────────────────────────
//
// Real donors: personal/dashboard.tsx (PersonalDashboard) and
// bizops/tasks-view.tsx (TasksView) at a21b905. notes has no donor anywhere —
// deferred. calendar/focus/goals/bookmarks/journal are catalog-appended
// non-canonical ids — deferred (see disposition audit below).

describe("PersonalDashboardAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "personal_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      metric("m-1", "Tasks completed", {
        value: 7,
        unit: "tasks",
        period: "today",
        trend: "flat",
        recorded_at: "2026-08-09T00:00:00.000Z",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <PersonalDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Personal truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Tasks completed" })).toBeTruthy();
    expect(screen.getByText("7")).toBeTruthy();
    expect(screen.getByText("tasks")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty personal dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...metric("x", "Wrong", {}), entity_type: "task" }]);
    expect(screen.getByRole("status", { name: "Personal dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Tasks completed" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("PersonalTasksAdapter", () => {
  function task(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "task",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderTasks(
    records = [
      task(
        "t-1",
        "Write brief",
        { priority: "high", assignee: "Nirmal", due_date: "2026-08-10T00:00:00.000Z" },
        "todo"
      ),
      task(
        "t-2",
        "Review draft",
        { priority: "medium", due_date: "2020-01-01T00:00:00.000Z" },
        "in-progress"
      ),
      task("t-3", "Bare task", {}, undefined),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <PersonalTasksAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups tasks by authorized status verbatim", () => {
    renderTasks();
    const header = screen.getByText("Task evidence").parentElement;
    expect(header?.textContent).toContain("3 authorized tasks");
    expect(header?.textContent).toContain("3 statuses");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("region", { name: "Status: todo" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Status: in-progress" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Status: unspecified" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Select Write brief" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Write brief" }).closest("article");
    expect(card?.textContent).toContain("Nirmal");
  });

  it("never derives an overdue flag from due_date < now", () => {
    renderTasks();
    // The 2020 due date on 'Review draft' must not produce overdue/late text.
    const section = screen.getByRole("region", { name: "Status: in-progress" });
    expect(section.textContent).not.toMatch(/overdue|late|past due/i);
  });

  it("renders an honest empty state", () => {
    renderTasks([]);
    expect(screen.getByRole("status", { name: "Empty personal tasks" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderTasks([{ ...task("x", "Wrong", {}), entity_type: "personal_metric" }]);
    expect(screen.getByRole("status", { name: "Personal tasks unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderTasks();
    await user.click(screen.getByRole("button", { name: "Select Write brief" }));
    expect(onSelect).toHaveBeenCalledWith("t-1");
  });
});

// ─── Human Resources — dashboard + employees + positions (closure tranche) ──
//
// Real donor: bizops/views/human-resources-view.tsx (HumanResourcesView) at
// a21b905 — team-composition and hiring-pipeline vocabulary. benefits,
// onboarding, performance, payroll, and compliance are catalog-appended
// non-canonical ids — deferred (see disposition audit below).

describe("HrDashboardAdapter", () => {
  function metric(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "hr_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      metric("m-1", "Headcount", {
        value: 148,
        unit: "people",
        period: "Q3 2026",
        trend: "up",
        recorded_at: "2026-08-09T00:00:00.000Z",
      }),
      metric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <HrDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("People truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Headcount" })).toBeTruthy();
    expect(screen.getByText("148")).toBeTruthy();
    expect(screen.getByText("people")).toBeTruthy();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty HR dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...metric("x", "Wrong", {}), entity_type: "employee" }]);
    expect(screen.getByRole("status", { name: "HR dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Headcount" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("HrEmployeesAdapter", () => {
  function employee(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "employee",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderEmployees(
    records = [
      employee("e-1", "Asha Rao", {
        role: "Engineer",
        department: "Product",
        team: "Platform",
        utilization: 85,
        status: "active",
      }),
      employee("e-2", "Bare employee", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <HrEmployeesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized employee fields verbatim", () => {
    renderEmployees();
    const header = screen.getByText("Employee evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized employees");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Asha Rao" })).toBeTruthy();
    expect(screen.getByText("Engineer")).toBeTruthy();
    expect(screen.getByText("Product")).toBeTruthy();
    expect(screen.getByText("Platform")).toBeTruthy();
    expect(screen.getByText("85%")).toBeTruthy();
    expect(screen.getByText("active")).toBeTruthy();
  });

  it("never turns utilization into a capacity verdict", () => {
    renderEmployees();
    expect(screen.queryByText(/overallocated|underutilized|at capacity|bench/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderEmployees([]);
    expect(screen.getByRole("status", { name: "Empty employees" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderEmployees([{ ...employee("x", "Wrong", {}), entity_type: "position" }]);
    expect(screen.getByRole("status", { name: "Employees unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderEmployees();
    await user.click(screen.getByRole("button", { name: "Select Asha Rao" }));
    expect(onSelect).toHaveBeenCalledWith("e-1");
  });
});

describe("HrPositionsAdapter", () => {
  function position(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "position",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderPositions(
    records = [
      position(
        "p-1",
        "Senior Engineer",
        {
          department: "Product",
          location: "Remote",
          type: "Full-time",
          applicants: 12,
          days_open: 21,
        },
        "open"
      ),
      position("p-2", "Bare position", {}, undefined),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <HrPositionsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups positions by authorized status verbatim", () => {
    renderPositions();
    const header = screen.getByText("Position evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized positions");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("region", { name: "Status: open" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Status: unspecified" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Senior Engineer" }).closest("article");
    expect(card?.textContent).toContain("Product");
    expect(card?.textContent).toContain("Remote");
    expect(card?.textContent).toContain("12");
    expect(card?.textContent).toContain("21");
  });

  it("never derives hiring velocity or pipeline health", () => {
    renderPositions();
    const section = screen.getByRole("region", { name: "Status: open" });
    expect(
      within(section).queryByText(/time to fill|velocity|stale|stuck|healthy pipeline/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderPositions([]);
    expect(screen.getByRole("status", { name: "Empty positions" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderPositions([{ ...position("x", "Wrong", {}), entity_type: "employee" }]);
    expect(screen.getByRole("status", { name: "Positions unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPositions();
    await user.click(screen.getByRole("button", { name: "Select Senior Engineer" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

// ─── Personal + Human Resources closure — disposition audits ───────────────
// Same law as the other closed projections: every manifest view carries a
// binding OR a disposition — never both, never neither.

describe("Personal — remaining-view disposition audit", () => {
  const manifest = getProjection("personal");
  const bound = new Set<string>(REVIEWED_PERSONAL_VIEW_IDS);
  const dispositions = new Map(PERSONAL_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of PERSONAL_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...PERSONAL_VIEW_DISPOSITIONS, ...PERSONAL_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(PERSONAL_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of PERSONAL_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

describe("Human Resources — remaining-view disposition audit", () => {
  const manifest = getProjection("humanresources");
  const bound = new Set<string>(REVIEWED_HUMANRESOURCES_VIEW_IDS);
  const dispositions = new Map(
    HUMANRESOURCES_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("records no disposition for a bound view", () => {
    for (const record of HUMANRESOURCES_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...HUMANRESOURCES_VIEW_DISPOSITIONS,
      ...HUMANRESOURCES_CAPABILITY_DISPOSITIONS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(HUMANRESOURCES_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of HUMANRESOURCES_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Legal — bound adapter suites ──────────────────────────────────────────
// Donor vocabulary (legal-compliance-view.tsx @ a21b905): contracts render
// name/counterparty/type/value/status/end_date; compliance renders
// standard/issuing_body/scope/expiry_date/status; regulations render
// name/jurisdiction/compliance_deadline/status. Adapters render these fields
// verbatim — never the donor's "Expiring Soon" bucket, never a derived
// compliance verdict, never deadline urgency.

describe("LegalDashboardAdapter", () => {
  function contract(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "contract",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      contract("c-1", "Acme MSA", {
        counterparty: "Acme Corp",
        type: "msa",
        value: 120000,
        currency: "USD",
        status: "active",
        end_date: "2026-12-31",
      }),
      contract("c-2", "Bare contract", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <LegalDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized contract fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Legal truth").parentElement;
    expect(header?.textContent).toContain("2 authorized contracts");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Acme MSA" })).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByText("msa")).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
    expect(screen.getByText("Dec 31, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives expiry urgency, renewal likelihood, or contract health", () => {
    renderDashboard();
    expect(
      screen.queryByText(/expiring soon|expires soon|renewal risk|healthy|unhealthy|exposure/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty legal dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...contract("x", "Wrong", {}), entity_type: "regulation" }]);
    expect(screen.getByRole("status", { name: "Legal dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Acme MSA" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

describe("LegalContractsAdapter", () => {
  function contract(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "contract",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderContracts(
    records = [
      contract("c-1", "Globex NDA", {
        counterparty: "Globex",
        type: "nda",
        value: 45000,
        currency: "USD",
        status: "active",
        start_date: "2026-02-01",
        end_date: "2027-02-01",
      }),
      contract("c-2", "Bare contract", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <LegalContractsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized contract fields verbatim", () => {
    renderContracts();
    const header = screen.getByText("Contract evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized contracts");
    expect(header?.textContent).toContain("1 without a counterparty");
    expect(screen.getByRole("button", { name: "Select Globex NDA" })).toBeTruthy();
    expect(screen.getByText("Globex")).toBeTruthy();
    expect(screen.getByText("nda")).toBeTruthy();
    expect(screen.getByText("$45,000")).toBeTruthy();
    expect(screen.getByText("Feb 1, 2026")).toBeTruthy();
    expect(screen.getByText("Feb 1, 2027")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never buckets contracts into expiry or renewal categories", () => {
    renderContracts();
    expect(
      screen.queryByText(/expiring soon|expired|renewal due|auto.?renew|active contracts/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderContracts([]);
    expect(screen.getByRole("status", { name: "Empty contracts" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderContracts([{ ...contract("x", "Wrong", {}), entity_type: "compliance" }]);
    expect(screen.getByRole("status", { name: "Contracts unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderContracts();
    await user.click(screen.getByRole("button", { name: "Select Globex NDA" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

describe("LegalComplianceAdapter", () => {
  function compliance(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "compliance",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderCompliance(
    records = [
      compliance("k-1", "SOC 2 Type II", {
        standard: "SOC 2",
        issuing_body: "AICPA",
        scope: "Platform",
        expiry_date: "2027-03-31",
        status: "compliant",
      }),
      compliance("k-2", "Bare record", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <LegalComplianceAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized compliance fields verbatim", () => {
    renderCompliance();
    const header = screen.getByText("Compliance evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select SOC 2 Type II" })).toBeTruthy();
    expect(screen.getByText("SOC 2")).toBeTruthy();
    expect(screen.getByText("AICPA")).toBeTruthy();
    expect(screen.getByText("Platform")).toBeTruthy();
    expect(screen.getByText("Mar 31, 2027")).toBeTruthy();
    expect(screen.getByText("compliant")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives a compliance verdict from expiry or status", () => {
    renderCompliance();
    expect(
      screen.queryByText(/overdue|expired|violation|non.?compliant|audit.?ready|gap/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderCompliance([]);
    expect(screen.getByRole("status", { name: "Empty compliance records" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderCompliance([{ ...compliance("x", "Wrong", {}), entity_type: "contract" }]);
    expect(screen.getByRole("status", { name: "Compliance records unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCompliance();
    await user.click(screen.getByRole("button", { name: "Select SOC 2 Type II" }));
    expect(onSelect).toHaveBeenCalledWith("k-1");
  });
});

describe("LegalRegulatoryAdapter", () => {
  function regulation(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "regulation",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderRegulations(
    records = [
      regulation("r-1", "GDPR Article 30", {
        jurisdiction: "EU",
        compliance_deadline: "2026-10-01",
        status: "in_review",
      }),
      regulation("r-2", "Bare regulation", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <LegalRegulatoryAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized regulation fields verbatim", () => {
    renderRegulations();
    const header = screen.getByText("Regulatory evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized regulations");
    expect(header?.textContent).toContain("1 without a deadline");
    expect(screen.getByRole("button", { name: "Select GDPR Article 30" })).toBeTruthy();
    expect(screen.getByText("EU")).toBeTruthy();
    expect(screen.getByText("Oct 1, 2026")).toBeTruthy();
    expect(screen.getByText("in review")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives deadline urgency or regulatory posture", () => {
    renderRegulations();
    expect(screen.queryByText(/overdue|urgent|at risk|deadline missed|enforcement/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderRegulations([]);
    expect(screen.getByRole("status", { name: "Empty regulatory records" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderRegulations([{ ...regulation("x", "Wrong", {}), entity_type: "contract" }]);
    expect(screen.getByRole("status", { name: "Regulatory records unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderRegulations();
    await user.click(screen.getByRole("button", { name: "Select GDPR Article 30" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

// ─── Legal closure — disposition audit ─────────────────────────────────────
// Same law as the other closed projections: every manifest view carries a
// binding OR a disposition — never both, never neither. `risk` is deferred:
// no donor source carries canonical risk-record vocabulary; the donor's
// `at_risk` status is a label on other records, not a risk entity.

describe("Legal — remaining-view disposition audit", () => {
  const manifest = getProjection("legal");
  const bound = new Set<string>(REVIEWED_LEGAL_VIEW_IDS);
  const dispositions = new Map(LEGAL_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers risk explicitly rather than fabricating a risk register", () => {
    expect(dispositions.get("risk")?.disposition).toBe("defer");
    expect(dispositions.get("risk")?.rationale).toMatch(/risk/i);
    expect(getDonorRuntimeBinding("legal", "risk")).toBeNull();
  });

  it("records no disposition for a bound view", () => {
    for (const record of LEGAL_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...LEGAL_VIEW_DISPOSITIONS, ...LEGAL_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(LEGAL_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of LEGAL_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Product — bound adapter suites ────────────────────────────────────────
// Donor vocabulary (product-views.tsx @ a21b905): features render
// title/owner/progress; roadmap items render title/quarter/theme/status/
// owner/priority/effort; releases render version/status/release_date/
// features_count/bugs_fixed; feedback renders title/category/type/author/
// rating. Adapters render these verbatim — never the donor's progress-tier
// colors, never a delivery or sentiment verdict.

describe("ProductDashboardAdapter", () => {
  function feature(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "feature",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      feature("f-1", "SSO Login", {
        status: "in_progress",
        owner: "Priya",
        progress: 65,
      }),
      feature("f-2", "Bare feature", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ProductDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized feature fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Product truth").parentElement;
    expect(header?.textContent).toContain("2 authorized features");
    expect(header?.textContent).toContain("1 without an owner");
    expect(screen.getByRole("button", { name: "Select SSO Login" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select SSO Login" }).closest("article");
    expect(card?.textContent).toContain("Priya");
    expect(card?.textContent).toContain("in progress");
    expect(screen.getByText("65%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never turns progress into a delivery-confidence verdict", () => {
    renderDashboard();
    expect(screen.queryByText(/on track|at risk|behind|healthy|slipping|confidence/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty product dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...feature("x", "Wrong", {}), entity_type: "release" }]);
    expect(screen.getByRole("status", { name: "Product dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select SSO Login" }));
    expect(onSelect).toHaveBeenCalledWith("f-1");
  });
});

describe("ProductRoadmapAdapter", () => {
  function feature(id: string, name: string, metadata: Record<string, unknown>, status?: string) {
    return {
      id,
      entity_type: "feature",
      name,
      status,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderRoadmap(
    records = [
      feature(
        "r-1",
        "Mobile App",
        { quarter: "Q4 2026", theme: "Growth", owner: "Kai", priority: "high", effort: "L" },
        "planned"
      ),
      feature("r-2", "Bare item", {}, undefined),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ProductRoadmapAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups roadmap items by authorized status verbatim", () => {
    renderRoadmap();
    const header = screen.getByText("Roadmap truth").parentElement;
    expect(header?.textContent).toContain("2 authorized items");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("region", { name: "Status: planned" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Status: unspecified" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Mobile App" }).closest("article");
    expect(card?.textContent).toContain("Q4 2026");
    expect(card?.textContent).toContain("Growth");
    expect(card?.textContent).toContain("Kai");
    expect(card?.textContent).toContain("Priority: high");
    expect(card?.textContent).toContain("Effort: L");
  });

  it("never predicts delivery or ranks items", () => {
    renderRoadmap();
    const section = screen.getByRole("region", { name: "Status: planned" });
    expect(
      within(section).queryByText(/on track|slipping|committed|predicted|velocity/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderRoadmap([]);
    expect(screen.getByRole("status", { name: "Empty roadmap" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderRoadmap([{ ...feature("x", "Wrong", {}), entity_type: "release" }]);
    expect(screen.getByRole("status", { name: "Roadmap unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderRoadmap();
    await user.click(screen.getByRole("button", { name: "Select Mobile App" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

describe("ProductFeaturesAdapter", () => {
  function feature(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "feature",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderFeatures(
    records = [
      feature("f-1", "Dark Mode", {
        status: "in_progress",
        progress: 40,
        owner: "Mei",
        team: "Web",
      }),
      feature("f-2", "Bare feature", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ProductFeaturesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized feature fields verbatim", () => {
    renderFeatures();
    const header = screen.getByText("Feature evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized features");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Dark Mode" })).toBeTruthy();
    expect(screen.getByText("40%")).toBeTruthy();
    expect(screen.getByText("Mei")).toBeTruthy();
    expect(screen.getByText("Web")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never tiers progress into a health verdict", () => {
    renderFeatures();
    expect(screen.queryByText(/on track|at risk|blocked|healthy|nearly done|stalled/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderFeatures([]);
    expect(screen.getByRole("status", { name: "Empty features" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderFeatures([{ ...feature("x", "Wrong", {}), entity_type: "feedback" }]);
    expect(screen.getByRole("status", { name: "Features unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderFeatures();
    await user.click(screen.getByRole("button", { name: "Select Dark Mode" }));
    expect(onSelect).toHaveBeenCalledWith("f-1");
  });
});

describe("ProductReleasesAdapter", () => {
  function release(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "release",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderReleases(
    records = [
      release("rel-1", "v2.4", {
        version: "2.4.0",
        status: "deployed",
        release_date: "2026-08-01",
        features_count: 6,
        bugs_fixed: 11,
      }),
      release("rel-2", "Bare release", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ProductReleasesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized release fields verbatim", () => {
    renderReleases();
    const header = screen.getByText("Release evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized releases");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select v2.4" })).toBeTruthy();
    expect(screen.getByText("2.4.0")).toBeTruthy();
    expect(screen.getByText("deployed")).toBeTruthy();
    expect(screen.getByText("Aug 1, 2026")).toBeTruthy();
    expect(screen.getByText("6")).toBeTruthy();
    expect(screen.getByText("11")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives release readiness or rollout health", () => {
    renderReleases();
    expect(screen.queryByText(/ready to ship|rollout risk|go\/no.?go|stable|unstable/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderReleases([]);
    expect(screen.getByRole("status", { name: "Empty releases" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderReleases([{ ...release("x", "Wrong", {}), entity_type: "feature" }]);
    expect(screen.getByRole("status", { name: "Releases unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderReleases();
    await user.click(screen.getByRole("button", { name: "Select v2.4" }));
    expect(onSelect).toHaveBeenCalledWith("rel-1");
  });
});

describe("ProductFeedbackAdapter", () => {
  function feedback(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "feedback",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderFeedback(
    records = [
      feedback("fb-1", "Export to CSV", {
        category: "feature_request",
        type: "idea",
        author: "Customer A",
        rating: 4,
        body: "Please add CSV export",
      }),
      feedback("fb-2", "Bare feedback", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <ProductFeedbackAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized feedback fields verbatim", () => {
    renderFeedback();
    const header = screen.getByText("Feedback evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(header?.textContent).toContain("1 without an author");
    expect(screen.getByRole("button", { name: "Select Export to CSV" })).toBeTruthy();
    expect(screen.getByText("feature request")).toBeTruthy();
    expect(screen.getByText("idea")).toBeTruthy();
    expect(screen.getByText("Customer A")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("Please add CSV export")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never infers sentiment, demand, or prioritization", () => {
    renderFeedback();
    expect(
      screen.queryByText(/urgent|high demand|sentiment|top request|priority score|churn risk/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderFeedback([]);
    expect(screen.getByRole("status", { name: "Empty feedback" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderFeedback([{ ...feedback("x", "Wrong", {}), entity_type: "feature" }]);
    expect(screen.getByRole("status", { name: "Feedback unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderFeedback();
    await user.click(screen.getByRole("button", { name: "Select Export to CSV" }));
    expect(onSelect).toHaveBeenCalledWith("fb-1");
  });
});

// ─── Product closure — disposition audit ───────────────────────────────────
// `adoption` is deferred: no donor source carries adoption-record vocabulary
// at a21b905 — fabricating it from feature progress would be dishonest.

describe("Product — remaining-view disposition audit", () => {
  const manifest = getProjection("product");
  const bound = new Set<string>(REVIEWED_PRODUCT_VIEW_IDS);
  const dispositions = new Map(PRODUCT_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers adoption explicitly rather than fabricating adoption metrics", () => {
    expect(dispositions.get("adoption")?.disposition).toBe("defer");
    expect(dispositions.get("adoption")?.rationale).toMatch(/adoption/i);
    expect(getDonorRuntimeBinding("product", "adoption")).toBeNull();
  });

  it("records no disposition for a bound view", () => {
    for (const record of PRODUCT_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...PRODUCT_VIEW_DISPOSITIONS, ...PRODUCT_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(PRODUCT_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of PRODUCT_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Operations — bound adapter suites ─────────────────────────────────────
// Donor vocabulary: OperationsCenterView (project: name/status/progress/
// owner; resource_allocation: name/department/allocation_percent/utilization)
// + ServiceSLADashboardView (sla_metric: name/target/actual/status)
// + CalendarView (calendar_event: title/type/date/time/location/account).
// Adapters render authorized fields verbatim — never the donor's averaged
// utilization, allocation color tiers, or SLA breach derivations.

describe("OperationsDashboardAdapter", () => {
  function project(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "project",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderDashboard(
    records = [
      project("p-1", "ERP Migration", {
        status: "in_progress",
        progress_percent: 45,
        owner: "Ops Team",
        due_date: "2026-11-30",
      }),
      project("p-2", "Bare project", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <OperationsDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized project fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Operations truth").parentElement;
    expect(header?.textContent).toContain("2 authorized projects");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select ERP Migration" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select ERP Migration" }).closest("article");
    expect(card?.textContent).toContain("in progress");
    expect(card?.textContent).toContain("Ops Team");
    expect(card?.textContent).toContain("45%");
    expect(card?.textContent).toContain("Nov 30, 2026");
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never classifies projects as on-track or late", () => {
    renderDashboard();
    expect(
      screen.queryByText(/on track|behind schedule|overdue|active projects|health/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty operations dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...project("x", "Wrong", {}), entity_type: "resource" }]);
    expect(screen.getByRole("status", { name: "Operations dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select ERP Migration" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

describe("OperationsProjectsAdapter", () => {
  function project(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "project",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderProjects(
    records = [
      project("p-1", "Warehouse Upgrade", {
        status: "planned",
        progress_percent: 10,
        owner: "Logistics",
        due_date: "2027-01-15",
      }),
      project("p-2", "Bare project", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <OperationsProjectsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized project fields verbatim", () => {
    renderProjects();
    const header = screen.getByText("Project evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized projects");
    expect(header?.textContent).toContain("1 without an owner");
    expect(screen.getByRole("button", { name: "Select Warehouse Upgrade" })).toBeTruthy();
    expect(screen.getByText("planned")).toBeTruthy();
    expect(screen.getByText("10%")).toBeTruthy();
    expect(screen.getByText("Logistics")).toBeTruthy();
    expect(screen.getByText("Jan 15, 2027")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives project health from status or dates", () => {
    renderProjects();
    expect(screen.queryByText(/on track|overdue|at risk|stalled|active count/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderProjects([]);
    expect(screen.getByRole("status", { name: "Empty projects" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderProjects([{ ...project("x", "Wrong", {}), entity_type: "sla" }]);
    expect(screen.getByRole("status", { name: "Projects unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderProjects();
    await user.click(screen.getByRole("button", { name: "Select Warehouse Upgrade" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

describe("OperationsSlaAdapter", () => {
  function sla(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "sla",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderSla(
    records = [
      sla("s-1", "Response Time", {
        target: "4h",
        actual: "3.2h",
        status: "within_sla",
      }),
      sla("s-2", "Bare SLA", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <OperationsSlaAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized SLA fields verbatim", () => {
    renderSla();
    const header = screen.getByText("SLA evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Response Time" })).toBeTruthy();
    expect(screen.getByText("4h")).toBeTruthy();
    expect(screen.getByText("3.2h")).toBeTruthy();
    expect(screen.getByText("within sla")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never re-derives breach from target vs actual", () => {
    renderSla();
    expect(
      screen.queryByText(/breach|violated|within sla \(|compliance rate|attainment/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderSla([]);
    expect(screen.getByRole("status", { name: "Empty SLA records" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSla([{ ...sla("x", "Wrong", {}), entity_type: "project" }]);
    expect(screen.getByRole("status", { name: "SLA records unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSla();
    await user.click(screen.getByRole("button", { name: "Select Response Time" }));
    expect(onSelect).toHaveBeenCalledWith("s-1");
  });
});

describe("OperationsResourcesAdapter", () => {
  function resource(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "resource",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderResources(
    records = [
      resource("r-1", "Fulfillment Team", {
        department: "Ops",
        allocation_percent: 82,
        utilization: 74,
      }),
      resource("r-2", "Bare resource", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <OperationsResourcesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized resource fields verbatim", () => {
    renderResources();
    const header = screen.getByText("Resource evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized resources");
    expect(header?.textContent).toContain("1 without a department");
    expect(screen.getByRole("button", { name: "Select Fulfillment Team" })).toBeTruthy();
    expect(screen.getByText("Ops")).toBeTruthy();
    expect(screen.getByText("82%")).toBeTruthy();
    expect(screen.getByText("74%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives capacity or over-allocation verdicts", () => {
    renderResources();
    expect(
      screen.queryByText(/overallocated|over.?allocated|underutilized|at capacity|bench|average/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderResources([]);
    expect(screen.getByRole("status", { name: "Empty resources" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderResources([{ ...resource("x", "Wrong", {}), entity_type: "project" }]);
    expect(screen.getByRole("status", { name: "Resources unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderResources();
    await user.click(screen.getByRole("button", { name: "Select Fulfillment Team" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

describe("OperationsScheduleAdapter", () => {
  function schedule(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "schedule",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderSchedule(
    records = [
      schedule("e-1", "Vendor Review", {
        type: "meeting",
        date: "2026-08-12",
        time: "10:00",
        location: "HQ",
        account: "Acme",
      }),
      schedule("e-2", "Bare event", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <OperationsScheduleAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized schedule fields verbatim", () => {
    renderSchedule();
    const header = screen.getByText("Schedule evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(header?.textContent).toContain("1 without a date");
    expect(screen.getByRole("button", { name: "Select Vendor Review" })).toBeTruthy();
    expect(screen.getByText("meeting")).toBeTruthy();
    expect(screen.getByText("Aug 12, 2026")).toBeTruthy();
    expect(screen.getByText("10:00")).toBeTruthy();
    expect(screen.getByText("HQ")).toBeTruthy();
    expect(screen.getByText("Acme")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never buckets events into upcoming or overdue", () => {
    renderSchedule();
    expect(screen.queryByText(/upcoming|overdue|today'?s|past due|imminent/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderSchedule([]);
    expect(screen.getByRole("status", { name: "Empty schedule" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSchedule([{ ...schedule("x", "Wrong", {}), entity_type: "project" }]);
    expect(screen.getByRole("status", { name: "Schedule unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSchedule();
    await user.click(screen.getByRole("button", { name: "Select Vendor Review" }));
    expect(onSelect).toHaveBeenCalledWith("e-1");
  });
});

// ─── Operations + BusinessOps closure — disposition audits ─────────────────
// `utilization`, `exceptions`, `velocity` defer: no donor carries those
// record types at a21b905 (utilization is a resource field, not a record).
// `initiatives` defers as a catalog-appended non-canonical id. `businessops`
// is the legacy alias projection — its host resolves to `operations`, so
// every one of its views defers rather than duplicating a registry.

describe("Operations — remaining-view disposition audit", () => {
  const manifest = getProjection("operations");
  const bound = new Set<string>(REVIEWED_OPERATIONS_VIEW_IDS);
  const dispositions = new Map(
    OPERATIONS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers utilization rather than promoting a resource field into a record", () => {
    expect(dispositions.get("utilization")?.disposition).toBe("defer");
    expect(dispositions.get("utilization")?.rationale).toMatch(/utilization/i);
    expect(getDonorRuntimeBinding("operations", "utilization")).toBeNull();
  });

  it("records no disposition for a bound view", () => {
    for (const record of OPERATIONS_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...OPERATIONS_VIEW_DISPOSITIONS, ...OPERATIONS_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(OPERATIONS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of OPERATIONS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

describe("BusinessOps — legacy alias disposition audit", () => {
  const manifest = getProjection("businessops");
  const bound = new Set<string>(REVIEWED_OPERATIONS_VIEW_IDS);
  const dispositions = new Map(
    BUSINESSOPS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view a disposition — the alias carries no bindings", () => {
    const missing: string[] = [];
    for (const view of manifest.views) {
      if (!dispositions.has(view.id)) missing.push(view.id);
    }
    expect(missing).toEqual([]);
    for (const view of manifest.views) {
      expect(getDonorRuntimeBinding("businessops", view.id)).toBeNull();
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...BUSINESSOPS_VIEW_DISPOSITIONS,
      ...BUSINESSOPS_CAPABILITY_DISPOSITIONS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(BUSINESSOPS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of BUSINESSOPS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
    void bound;
  });
});

// ─── Campaigns — bound adapter suites ──────────────────────────────────────
// Donor vocabulary (marketing pool @ a21b905): campaign_metric rows render
// name/value/trend; campaigns render name/status/channel/budget/dates/leads/
// pipeline; content_asset renders title/type/platform/status/views/shares;
// email_campaign + social_metric render channel metrics (impressions/clicks/
// ctr/conversions/engagement/cost); form renders type/status/submissions/
// conversion_rate; attribution_metric renders channel/revenue/first_touch/
// last_touch/roi. Adapters render these verbatim — never recomputed rates,
// never derived verdicts.

function campaignMetric(id: string, name: string, metadata: Record<string, unknown>) {
  return {
    id,
    entity_type: "campaign_metric",
    name,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

function campaignRecord(
  id: string,
  name: string,
  metadata: Record<string, unknown>,
  status?: string
) {
  return {
    id,
    entity_type: "campaign",
    name,
    status,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

describe("CampaignsDashboardAdapter", () => {
  function renderDashboard(
    records = [
      campaignMetric("m-1", "MQLs", { value: 320, unit: "", trend: 8, period: "Q3" }),
      campaignMetric("m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized campaign metrics verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Campaign truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select MQLs" })).toBeTruthy();
    expect(screen.getByText("320")).toBeTruthy();
    expect(screen.getByText("+8%")).toBeTruthy();
    expect(screen.getByText("Q3")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never recomputes trend or scores campaign health", () => {
    renderDashboard();
    expect(screen.queryByText(/performing|underperforming|healthy|score|roas/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty campaigns dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...campaignMetric("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Campaigns dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select MQLs" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("CampaignsActiveAdapter", () => {
  function renderCampaigns(
    records = [
      campaignRecord(
        "c-1",
        "Launch Blast",
        {
          channel: "email",
          budget: 25000,
          currency: "USD",
          leads_generated: 120,
          pipeline_generated: 8,
        },
        "active"
      ),
      campaignRecord("c-2", "Bare campaign", {}, undefined),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsActiveAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups campaigns by authorized status verbatim", () => {
    renderCampaigns();
    const header = screen.getByText("Campaign truth").parentElement;
    expect(header?.textContent).toContain("2 authorized campaigns");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("region", { name: "Status: active" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Status: unspecified" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Launch Blast" }).closest("article");
    expect(card?.textContent).toContain("email");
    expect(card?.textContent).toContain("$25,000");
    expect(card?.textContent).toContain("120 leads");
    expect(card?.textContent).toContain("8 pipeline");
  });

  it("never scores or ranks campaign performance", () => {
    renderCampaigns();
    const section = screen.getByRole("region", { name: "Status: active" });
    expect(within(section).queryByText(/best|top performer|winning|roas|effective/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderCampaigns([]);
    expect(screen.getByRole("status", { name: "Empty campaigns" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderCampaigns([{ ...campaignRecord("x", "Wrong", {}), entity_type: "form" }]);
    expect(screen.getByRole("status", { name: "Campaigns unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCampaigns();
    await user.click(screen.getByRole("button", { name: "Select Launch Blast" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

describe("CampaignsBuilderAdapter", () => {
  function renderBuilder(
    records = [
      campaignRecord(
        "c-1",
        "Q4 Nurture",
        {
          status: "draft",
          channel: "email",
          budget: 12000,
          currency: "USD",
          start_date: "2026-10-01",
          end_date: "2026-12-15",
          progress: 30,
        },
        "draft"
      ),
      campaignRecord("c-2", "Bare campaign", {}, undefined),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsBuilderAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized campaign fields verbatim", () => {
    renderBuilder();
    const header = screen.getByText("Campaign canvas").parentElement;
    expect(header?.textContent).toContain("2 authorized campaigns");
    expect(header?.textContent).toContain("1 without a channel");
    const card = screen.getByRole("button", { name: "Select Q4 Nurture" }).closest("article");
    expect(card?.textContent).toContain("draft");
    expect(card?.textContent).toContain("email");
    expect(card?.textContent).toContain("$12,000");
    expect(card?.textContent).toContain("Oct 1, 2026");
    expect(card?.textContent).toContain("Dec 15, 2026");
    expect(card?.textContent).toContain("30%");
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("performs no assembly, scheduling, or launch actions", () => {
    renderBuilder();
    expect(
      screen.queryByRole("button", { name: /launch|publish|schedule|activate|deploy/i })
    ).toBeNull();
    expect(screen.queryByText(/ready to launch|schedule send/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderBuilder([]);
    expect(screen.getByRole("status", { name: "Empty campaign builder" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderBuilder([{ ...campaignRecord("x", "Wrong", {}), entity_type: "form" }]);
    expect(screen.getByRole("status", { name: "Campaign builder unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderBuilder();
    await user.click(screen.getByRole("button", { name: "Select Q4 Nurture" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

describe("CampaignsContentAdapter", () => {
  function asset(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "content_asset",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderContent(
    records = [
      asset("a-1", "Launch Video", {
        type: "video",
        platform: "linkedin",
        status: "published",
        views: 5400,
        shares: 210,
        published_at: "2026-07-20",
      }),
      asset("a-2", "Bare asset", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsContentAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized content fields verbatim", () => {
    renderContent();
    const header = screen.getByText("Content evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized assets");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Launch Video" })).toBeTruthy();
    expect(screen.getByText("video")).toBeTruthy();
    expect(screen.getByText("linkedin")).toBeTruthy();
    expect(screen.getByText("published")).toBeTruthy();
    expect(screen.getByText("5,400")).toBeTruthy();
    expect(screen.getByText("210")).toBeTruthy();
    expect(screen.getByText("Jul 20, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never recomputes engagement from shares over views", () => {
    renderContent();
    expect(screen.queryByText(/engagement rate|viral|top content|best performing/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderContent([]);
    expect(screen.getByRole("status", { name: "Empty content library" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderContent([{ ...asset("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Content library unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderContent();
    await user.click(screen.getByRole("button", { name: "Select Launch Video" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("CampaignsEmailAdapter", () => {
  function email(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "email_campaign",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderEmail(
    records = [
      email("e-1", "Welcome Series", {
        status: "active",
        impressions: 12000,
        clicks: 480,
        ctr: 4,
        conversions: 60,
        cost: 900,
        currency: "USD",
      }),
      email("e-2", "Bare campaign", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsEmailAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized email metrics verbatim", () => {
    renderEmail();
    const header = screen.getByText("Email evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized campaigns");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Welcome Series" })).toBeTruthy();
    expect(screen.getByText("12,000")).toBeTruthy();
    expect(screen.getByText("480")).toBeTruthy();
    expect(screen.getByText("4%")).toBeTruthy();
    expect(screen.getByText("60")).toBeTruthy();
    expect(screen.getByText("$900")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never recomputes CTR or judges deliverability", () => {
    renderEmail();
    expect(
      screen.queryByText(/deliverability|bounce rate|spam|inbox placement|effective ctr/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderEmail([]);
    expect(screen.getByRole("status", { name: "Empty email campaigns" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderEmail([{ ...email("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Email campaigns unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderEmail();
    await user.click(screen.getByRole("button", { name: "Select Welcome Series" }));
    expect(onSelect).toHaveBeenCalledWith("e-1");
  });
});

describe("CampaignsSocialAdapter", () => {
  function social(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "social_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderSocial(
    records = [
      social("s-1", "LinkedIn Reach", { channel: "linkedin", value: 8400, engagement: 3.1 }),
      social("s-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsSocialAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized social metrics verbatim", () => {
    renderSocial();
    const header = screen.getByText("Social evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select LinkedIn Reach" })).toBeTruthy();
    expect(screen.getByText("linkedin")).toBeTruthy();
    expect(screen.getByText("8400")).toBeTruthy();
    expect(screen.getByText("3.1%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives channel verdicts or virality", () => {
    renderSocial();
    expect(
      screen.queryByText(/viral|trending|best channel|winning|engagement rate vs/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderSocial([]);
    expect(screen.getByRole("status", { name: "Empty social metrics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSocial([{ ...social("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Social metrics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSocial();
    await user.click(screen.getByRole("button", { name: "Select LinkedIn Reach" }));
    expect(onSelect).toHaveBeenCalledWith("s-1");
  });
});

describe("CampaignsFormsAdapter", () => {
  function form(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "form",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderForms(
    records = [
      form("f-1", "Demo Request", {
        type: "lead_capture",
        status: "active",
        submissions: 342,
        conversion_rate: 12,
      }),
      form("f-2", "Bare form", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsFormsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized form fields verbatim", () => {
    renderForms();
    const header = screen.getByText("Form evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized forms");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Demo Request" })).toBeTruthy();
    expect(screen.getByText("lead capture")).toBeTruthy();
    expect(screen.getByText("342")).toBeTruthy();
    expect(screen.getByText("12%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never recomputes conversion or ranks forms", () => {
    renderForms();
    expect(
      screen.queryByText(/best converting|top form|conversion leader|underperforming/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderForms([]);
    expect(screen.getByRole("status", { name: "Empty forms" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderForms([{ ...form("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Forms unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderForms();
    await user.click(screen.getByRole("button", { name: "Select Demo Request" }));
    expect(onSelect).toHaveBeenCalledWith("f-1");
  });
});

describe("CampaignsAttributionAdapter", () => {
  function attribution(id: string, name: string, metadata: Record<string, unknown>) {
    return {
      id,
      entity_type: "attribution_metric",
      name,
      metadata,
      tenant_id: "tenant-1",
      created_at: "2026-08-01T08:00:00.000Z",
      updated_at: "2026-08-09T07:30:00.000Z",
    } as AuthorizedSpineEntity;
  }

  function renderAttribution(
    records = [
      attribution("at-1", "Paid Search", {
        channel: "paid_search",
        revenue: 88000,
        currency: "USD",
        first_touch: 42000,
        last_touch: 51000,
        roi: 320,
      }),
      attribution("at-2", "Bare record", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsAttributionAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized attribution fields verbatim", () => {
    renderAttribution();
    const header = screen.getByText("Attribution evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(header?.textContent).toContain("1 without a channel");
    expect(screen.getByRole("button", { name: "Select Paid Search" })).toBeTruthy();
    expect(screen.getByText("paid search")).toBeTruthy();
    expect(screen.getByText("$88,000")).toBeTruthy();
    expect(screen.getByText("42,000")).toBeTruthy();
    expect(screen.getByText("51,000")).toBeTruthy();
    expect(screen.getByText("320%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never privileges a model or recomputes ROI", () => {
    renderAttribution();
    expect(screen.queryByText(/best model|recommended model|true attribution|winner/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderAttribution([]);
    expect(screen.getByRole("status", { name: "Empty attribution" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAttribution([{ ...attribution("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Attribution unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAttribution();
    await user.click(screen.getByRole("button", { name: "Select Paid Search" }));
    expect(onSelect).toHaveBeenCalledWith("at-1");
  });
});

describe("CampaignsPerformanceAdapter", () => {
  function renderPerformance(
    records = [
      campaignMetric("p-1", "Pipeline Generated", {
        value: 240000,
        unit: "",
        trend: 14,
        channel: "email",
      }),
      campaignMetric("p-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <CampaignsPerformanceAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized performance metrics verbatim", () => {
    renderPerformance();
    const header = screen.getByText("Performance evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without trend evidence");
    expect(screen.getByRole("button", { name: "Select Pipeline Generated" })).toBeTruthy();
    expect(screen.getByText("240000")).toBeTruthy();
    expect(screen.getByText("+14%")).toBeTruthy();
    expect(screen.getByText("email")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never scores or ranks campaign performance", () => {
    renderPerformance();
    expect(screen.queryByText(/top performer|best|winning|leaderboard|score/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderPerformance([]);
    expect(screen.getByRole("status", { name: "Empty campaign performance" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderPerformance([{ ...campaignMetric("x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Campaign performance unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPerformance();
    await user.click(screen.getByRole("button", { name: "Select Pipeline Generated" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

// ─── Campaigns closure — disposition audit ─────────────────────────────────
// `audience` defers (same no-donor gap as marketing.audiences); the eight
// catalog-appended ids defer as non-canonical; seven capability surfaces are
// platform-linked.

describe("Campaigns — remaining-view disposition audit", () => {
  const manifest = getProjection("campaigns");
  const bound = new Set<string>(REVIEWED_CAMPAIGNS_VIEW_IDS);
  const dispositions = new Map(
    CAMPAIGNS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers audience explicitly rather than fabricating segments", () => {
    expect(dispositions.get("audience")?.disposition).toBe("defer");
    expect(dispositions.get("audience")?.rationale).toMatch(/audience/i);
    expect(getDonorRuntimeBinding("campaigns", "audience")).toBeNull();
  });

  it("records no disposition for a bound view", () => {
    for (const record of CAMPAIGNS_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...CAMPAIGNS_VIEW_DISPOSITIONS, ...CAMPAIGNS_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(CAMPAIGNS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of CAMPAIGNS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Knowledge Management — bound adapter suites ───────────────────────────
// Donor vocabulary (bizops pool @ a21b905): KnowledgeManagementView covers
// article/document/sop records with category, status, author, tags, and step
// counts; DocumentsView covers document records with type, owner, and updated
// dates; LegalComplianceView covers policy records with status and review
// dates. Adapters render these verbatim — nothing is recomputed and no
// quality, coverage, or compliance verdict is inferred.

function kmEntity(
  entityType: string,
  id: string,
  name: string,
  metadata: Record<string, unknown>,
  status?: string
) {
  return {
    id,
    entity_type: entityType,
    name,
    status,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

describe("KnowledgeDashboardAdapter", () => {
  function renderDashboard(
    records = [
      kmEntity("knowledge_metric", "km-1", "Articles Published", {
        value: 148,
        trend: 6,
        period: "Q3",
      }),
      kmEntity("knowledge_metric", "km-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <KnowledgeDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized knowledge metrics verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Knowledge truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Articles Published" })).toBeTruthy();
    expect(screen.getByText("148")).toBeTruthy();
    expect(screen.getByText("+6%")).toBeTruthy();
    expect(screen.getByText("Q3")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never scores coverage or freshness", () => {
    renderDashboard();
    expect(
      screen.queryByText(/coverage|gap analysis|documentation health|freshness score/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty knowledge dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([
      { ...kmEntity("knowledge_metric", "x", "Wrong", {}), entity_type: "article" },
    ]);
    expect(screen.getByRole("status", { name: "Knowledge dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Articles Published" }));
    expect(onSelect).toHaveBeenCalledWith("km-1");
  });
});

describe("KnowledgeHubAdapter", () => {
  function renderHub(
    records = [
      kmEntity("article", "a-1", "Onboarding Guide", {
        category: "operations",
        status: "published",
        author: "Priya",
        tags: ["onboarding", "sop"],
      }),
      kmEntity("article", "a-2", "Bare article", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <KnowledgeHubAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized article fields verbatim", () => {
    renderHub();
    const header = screen.getByText("Knowledge hub").parentElement;
    expect(header?.textContent).toContain("2 authorized articles");
    expect(header?.textContent).toContain("1 without a category");
    const card = screen.getByRole("button", { name: "Select Onboarding Guide" }).closest("article");
    expect(card?.textContent).toContain("operations");
    expect(card?.textContent).toContain("published");
    expect(card?.textContent).toContain("Priya");
    expect(card?.textContent).toContain("onboarding, sop");
  });

  it("never infers completeness or quality", () => {
    renderHub();
    expect(
      screen.queryByText(/complete|incomplete|quality score|needs review|verified/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderHub([]);
    expect(screen.getByRole("status", { name: "Empty knowledge hub" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderHub([{ ...kmEntity("article", "x", "Wrong", {}), entity_type: "policy" }]);
    expect(screen.getByRole("status", { name: "Knowledge hub unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderHub();
    await user.click(screen.getByRole("button", { name: "Select Onboarding Guide" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("KnowledgeArticlesAdapter", () => {
  function renderArticles(
    records = [
      kmEntity(
        "article",
        "a-1",
        "Expense Policy FAQ",
        {
          category: "finance",
          author: "Jordan",
          published_at: "2026-06-15",
          views: 412,
        },
        "published"
      ),
      kmEntity("article", "a-2", "Bare article", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <KnowledgeArticlesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized article fields verbatim", () => {
    renderArticles();
    const header = screen.getByText("Article evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized articles");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Expense Policy FAQ" })).toBeTruthy();
    expect(screen.getByText("finance")).toBeTruthy();
    expect(screen.getByText("published")).toBeTruthy();
    expect(screen.getByText("Jordan")).toBeTruthy();
    expect(screen.getByText("Jun 15, 2026")).toBeTruthy();
    expect(screen.getByText("412")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never ranks or scores articles", () => {
    renderArticles();
    expect(screen.queryByText(/most viewed|top article|popular|ranked|score/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderArticles([]);
    expect(screen.getByRole("status", { name: "Empty knowledge articles" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderArticles([{ ...kmEntity("article", "x", "Wrong", {}), entity_type: "document" }]);
    expect(screen.getByRole("status", { name: "Knowledge articles unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderArticles();
    await user.click(screen.getByRole("button", { name: "Select Expense Policy FAQ" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("KnowledgeDocumentsAdapter", () => {
  function renderDocuments(
    records = [
      kmEntity(
        "document",
        "d-1",
        "Vendor Agreement",
        {
          doc_type: "contract",
          category: "legal",
          owner: "Sam",
          updated_at: "2026-07-30",
        },
        "active"
      ),
      kmEntity("document", "d-2", "Bare document", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <KnowledgeDocumentsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized document fields verbatim", () => {
    renderDocuments();
    const header = screen.getByText("Document evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized documents");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Vendor Agreement" })).toBeTruthy();
    expect(screen.getByText("contract")).toBeTruthy();
    expect(screen.getByText("legal")).toBeTruthy();
    expect(screen.getByText("Sam")).toBeTruthy();
    expect(screen.getByText("Jul 30, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never infers staleness from dates", () => {
    renderDocuments();
    const table = screen.getByRole("table");
    expect(within(table).queryByText(/stale|outdated|expired|overdue/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDocuments([]);
    expect(screen.getByRole("status", { name: "Empty knowledge documents" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDocuments([{ ...kmEntity("document", "x", "Wrong", {}), entity_type: "article" }]);
    expect(screen.getByRole("status", { name: "Knowledge documents unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDocuments();
    await user.click(screen.getByRole("button", { name: "Select Vendor Agreement" }));
    expect(onSelect).toHaveBeenCalledWith("d-1");
  });
});

describe("KnowledgePoliciesAdapter", () => {
  function renderPolicies(
    records = [
      kmEntity(
        "policy",
        "p-1",
        "Data Retention",
        {
          owner: "Legal",
          effective_date: "2026-01-01",
          review_date: "2026-12-01",
        },
        "active"
      ),
      kmEntity("policy", "p-2", "Bare policy", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <KnowledgePoliciesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized policy fields verbatim", () => {
    renderPolicies();
    const header = screen.getByText("Policy evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized policies");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Data Retention" })).toBeTruthy();
    expect(screen.getByText("active")).toBeTruthy();
    expect(screen.getByText("Legal")).toBeTruthy();
    expect(screen.getByText("Jan 1, 2026")).toBeTruthy();
    expect(screen.getByText("Dec 1, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never infers compliance or enforcement from dates", () => {
    renderPolicies();
    const table = screen.getByRole("table");
    expect(
      within(table).queryByText(/compliant|non-compliant|enforced|overdue|expired/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderPolicies([]);
    expect(screen.getByRole("status", { name: "Empty policies" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderPolicies([{ ...kmEntity("policy", "x", "Wrong", {}), entity_type: "article" }]);
    expect(screen.getByRole("status", { name: "Policies unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPolicies();
    await user.click(screen.getByRole("button", { name: "Select Data Retention" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

describe("KnowledgeProceduresAdapter", () => {
  function renderProcedures(
    records = [
      kmEntity(
        "procedure",
        "pr-1",
        "Incident Escalation SOP",
        {
          category: "operations",
          owner: "Ops Team",
          steps_completed: 4,
          steps_total: 6,
        },
        "active"
      ),
      kmEntity("procedure", "pr-2", "Bare procedure", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <KnowledgeProceduresAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized procedure fields verbatim", () => {
    renderProcedures();
    const header = screen.getByText("Procedure evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized procedures");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Incident Escalation SOP" })).toBeTruthy();
    expect(screen.getByText("operations")).toBeTruthy();
    expect(screen.getByText("active")).toBeTruthy();
    expect(screen.getByText("Ops Team")).toBeTruthy();
    expect(screen.getByText("4/6")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never infers readiness from step completion", () => {
    renderProcedures();
    expect(screen.queryByText(/ready|incomplete|behind|on track|percent complete/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderProcedures([]);
    expect(screen.getByRole("status", { name: "Empty procedures" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderProcedures([{ ...kmEntity("procedure", "x", "Wrong", {}), entity_type: "article" }]);
    expect(screen.getByRole("status", { name: "Procedures unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderProcedures();
    await user.click(screen.getByRole("button", { name: "Select Incident Escalation SOP" }));
    expect(onSelect).toHaveBeenCalledWith("pr-1");
  });
});

// ─── Knowledge Management closure — disposition audit ──────────────────────
// `taxonomy` defers (zero taxonomy/ontology donor in components/l1); the
// twelve catalog-appended ids defer as non-canonical; seven capability
// surfaces are platform-linked.

describe("Knowledge Management — remaining-view disposition audit", () => {
  const manifest = getProjection("knowledge-management");
  const bound = new Set<string>(REVIEWED_KNOWLEDGE_MANAGEMENT_VIEW_IDS);
  const dispositions = new Map(
    KNOWLEDGE_MANAGEMENT_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers taxonomy explicitly rather than fabricating a hierarchy", () => {
    expect(dispositions.get("taxonomy")?.disposition).toBe("defer");
    expect(dispositions.get("taxonomy")?.rationale).toMatch(/taxonomy|ontology/i);
    expect(getDonorRuntimeBinding("knowledge-management", "taxonomy")).toBeNull();
  });

  it("records no disposition for a bound view", () => {
    for (const record of KNOWLEDGE_MANAGEMENT_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...KNOWLEDGE_MANAGEMENT_VIEW_DISPOSITIONS,
      ...KNOWLEDGE_MANAGEMENT_CAPABILITY_DISPOSITIONS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(
      KNOWLEDGE_MANAGEMENT_CAPABILITY_DISPOSITIONS.map((record) => record.viewId)
    );
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of KNOWLEDGE_MANAGEMENT_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Business Intelligence — bound adapter suites ──────────────────────────
// Donor vocabulary (bizops pool @ a21b905): BusinessIntelligenceView covers
// metric and data_source records; MetricsView covers kpi records with value,
// unit, and change direction. Adapters render these verbatim — nothing is
// recomputed, no variance is derived, and no health verdict is inferred.

function biEntity(
  entityType: string,
  id: string,
  name: string,
  metadata: Record<string, unknown>,
  status?: string
) {
  return {
    id,
    entity_type: entityType,
    name,
    status,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

describe("BiDashboardAdapter", () => {
  function renderDashboard(
    records = [
      biEntity("bi_metric", "b-1", "Cross-Dept Revenue", {
        value: 1240000,
        unit: "",
        target: 1500000,
        trend: 4,
      }),
      biEntity("bi_metric", "b-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BiDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized business metrics verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Business metric truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Cross-Dept Revenue" })).toBeTruthy();
    expect(screen.getByText("1,240,000")).toBeTruthy();
    expect(screen.getByText("1,500,000")).toBeTruthy();
    expect(screen.getByText("+4%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives variance or attainment against target", () => {
    renderDashboard();
    expect(screen.queryByText(/variance|attainment|of target|below target|on pace/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty BI dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...biEntity("bi_metric", "x", "Wrong", {}), entity_type: "kpi" }]);
    expect(screen.getByRole("status", { name: "BI dashboard unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Cross-Dept Revenue" }));
    expect(onSelect).toHaveBeenCalledWith("b-1");
  });
});

describe("BiDataSourcesAdapter", () => {
  function renderSources(
    records = [
      biEntity(
        "data_source",
        "ds-1",
        "Warehouse Feed",
        {
          type: "postgres",
          department: "revops",
          last_sync: "2026-08-08",
        },
        "connected"
      ),
      biEntity("data_source", "ds-2", "Bare source", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BiDataSourcesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized data source fields verbatim", () => {
    renderSources();
    const header = screen.getByText("Data source evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized sources");
    expect(header?.textContent).toContain("1 without a status");
    expect(screen.getByRole("button", { name: "Select Warehouse Feed" })).toBeTruthy();
    expect(screen.getByText("postgres")).toBeTruthy();
    expect(screen.getByText("revops")).toBeTruthy();
    expect(screen.getByText("connected")).toBeTruthy();
    expect(screen.getByText("Aug 8, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never infers health from sync recency and triggers no sync", () => {
    renderSources();
    const table = screen.getByRole("table");
    expect(within(table).queryByText(/healthy|stale|broken|degraded/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /sync|refresh|reconnect/i })).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderSources([]);
    expect(screen.getByRole("status", { name: "Empty data sources" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderSources([{ ...biEntity("data_source", "x", "Wrong", {}), entity_type: "kpi" }]);
    expect(screen.getByRole("status", { name: "Data sources unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderSources();
    await user.click(screen.getByRole("button", { name: "Select Warehouse Feed" }));
    expect(onSelect).toHaveBeenCalledWith("ds-1");
  });
});

describe("BiMetricsAdapter", () => {
  function renderMetrics(
    records = [
      biEntity("kpi", "k-1", "Net Revenue Retention", {
        category: "revenue",
        value: 118,
        unit: "%",
        target: 120,
        change_direction: "up",
      }),
      biEntity("kpi", "k-2", "Bare KPI", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BiMetricsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized KPI fields verbatim", () => {
    renderMetrics();
    const header = screen.getByText("KPI evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized KPIs");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Net Revenue Retention" })).toBeTruthy();
    expect(screen.getByText("revenue")).toBeTruthy();
    expect(screen.getByText("118%")).toBeTruthy();
    expect(screen.getByText("120")).toBeTruthy();
    expect(screen.getByText("up")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never scores KPIs against targets", () => {
    renderMetrics();
    expect(screen.queryByText(/on track|off track|missed|exceeded|attainment|score/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderMetrics([]);
    expect(screen.getByRole("status", { name: "Empty metrics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderMetrics([{ ...biEntity("kpi", "x", "Wrong", {}), entity_type: "data_source" }]);
    expect(screen.getByRole("status", { name: "Metrics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderMetrics();
    await user.click(screen.getByRole("button", { name: "Select Net Revenue Retention" }));
    expect(onSelect).toHaveBeenCalledWith("k-1");
  });
});

describe("BiAnalyticsAdapter", () => {
  function renderAnalytics(
    records = [
      biEntity("analytics_metric", "an-1", "Pipeline Conversion", {
        category: "sales",
        value: 23,
        trend: -2,
      }),
      biEntity("analytics_metric", "an-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BiAnalyticsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized analytics metrics verbatim", () => {
    renderAnalytics();
    const header = screen.getByText("Analytics evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(header?.textContent).toContain("1 without a value");
    expect(screen.getByRole("button", { name: "Select Pipeline Conversion" })).toBeTruthy();
    expect(screen.getByText("sales")).toBeTruthy();
    expect(screen.getByText("23")).toBeTruthy();
    expect(screen.getByText("-2%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never detects anomalies or synthesizes insights", () => {
    renderAnalytics();
    expect(screen.queryByText(/anomaly|anomalous|insight|unusual|spike|outlier/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderAnalytics([]);
    expect(screen.getByRole("status", { name: "Empty analytics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAnalytics([{ ...biEntity("analytics_metric", "x", "Wrong", {}), entity_type: "kpi" }]);
    expect(screen.getByRole("status", { name: "Analytics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAnalytics();
    await user.click(screen.getByRole("button", { name: "Select Pipeline Conversion" }));
    expect(onSelect).toHaveBeenCalledWith("an-1");
  });
});

// ─── Business Intelligence closure — disposition audit ─────────────────────
// dashboards/reports defer (donor hydrates the entity types but renders no
// record vocabulary); data-explorer defers (no query-record donor); eight
// catalog-appended ids defer as non-canonical; seven capability surfaces are
// platform-linked.

describe("Business Intelligence — remaining-view disposition audit", () => {
  const manifest = getProjection("business-intelligence");
  const bound = new Set<string>(REVIEWED_BUSINESS_INTELLIGENCE_VIEW_IDS);
  const dispositions = new Map(
    BUSINESS_INTELLIGENCE_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers the three vocabulary-less canonical views explicitly", () => {
    for (const viewId of ["dashboards", "reports", "data-explorer"]) {
      expect(dispositions.get(viewId)?.disposition).toBe("defer");
      expect(getDonorRuntimeBinding("business-intelligence", viewId)).toBeNull();
    }
  });

  it("records no disposition for a bound view", () => {
    for (const record of BUSINESS_INTELLIGENCE_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...BUSINESS_INTELLIGENCE_VIEW_DISPOSITIONS,
      ...BUSINESS_INTELLIGENCE_CAPABILITY_DISPOSITIONS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(
      BUSINESS_INTELLIGENCE_CAPABILITY_DISPOSITIONS.map((record) => record.viewId)
    );
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of BUSINESS_INTELLIGENCE_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Ops — bound adapter suites ────────────────────────────────────────────
// Donor vocabulary (it-admin pool @ a21b905): SystemsView supplies fleet/
// alert/device vocabulary; ITAdminDashboard supplies metric vocabulary;
// DataFlowView and AdminView supply flow/access vocabulary; the views/
// templates supply network/license/software/vendor/request/audit surfaces.
// Adapters render authorized records verbatim — no compliance, exposure, or
// health verdict is ever computed.

function opsEntity(
  entityType: string,
  id: string,
  name: string,
  metadata: Record<string, unknown>,
  status?: string
) {
  return {
    id,
    entity_type: entityType,
    name,
    status,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

type OpsAdapter = (props: {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (id: string) => void;
  now: Date;
}) => JSX.Element;

function renderOps(Adapter: OpsAdapter, records: AuthorizedSpineEntity[], onSelect = vi.fn()) {
  render(
    <Adapter
      entities={records}
      signals={[]}
      provenance={provenance}
      selectedId={null}
      onSelect={onSelect}
      now={new Date("2026-08-09T12:00:00.000Z")}
    />
  );
  return onSelect;
}

describe("OpsDashboardAdapter", () => {
  it("renders authorized ops metrics verbatim", () => {
    renderOps(OpsDashboardAdapter, [
      opsEntity("ops_metric", "m-1", "Fleet Uptime", {
        value: 99.97,
        unit: "%",
        trend: 0.1,
        period: "Q3",
      }),
      opsEntity("ops_metric", "m-2", "Bare metric", {}),
    ]);
    const header = screen.getByText("Ops truth").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(screen.getByRole("button", { name: "Select Fleet Uptime" })).toBeTruthy();
    expect(screen.getByText("99.97%")).toBeTruthy();
    expect(screen.getByText("+0.1%")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never computes a platform-health verdict", () => {
    renderOps(OpsDashboardAdapter, [opsEntity("ops_metric", "m-1", "Uptime", { value: 99 })]);
    expect(screen.queryByText(/healthy|degraded|slo breach|score/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsDashboardAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty ops dashboard" })).toBeTruthy();
    unmount();
    renderOps(OpsDashboardAdapter, [
      { ...opsEntity("ops_metric", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Ops dashboard unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsDashboardAdapter, [
      opsEntity("ops_metric", "m-1", "Uptime", { value: 1 }),
    ]);
    await user.click(screen.getByRole("button", { name: "Select Uptime" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("OpsSystemsAdapter", () => {
  it("renders authorized system fields verbatim", () => {
    renderOps(OpsSystemsAdapter, [
      opsEntity(
        "system",
        "s-1",
        "Core API",
        { type: "service", environment: "prod", owner: "Platform" },
        "active"
      ),
      opsEntity("system", "s-2", "Bare system", {}),
    ]);
    const header = screen.getByText("System evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized systems");
    expect(screen.getByText("service")).toBeTruthy();
    expect(screen.getByText("prod")).toBeTruthy();
    expect(screen.getByText("Platform")).toBeTruthy();
  });

  it("never scores compliance or health", () => {
    renderOps(OpsSystemsAdapter, [opsEntity("system", "s-1", "Core", {})]);
    expect(screen.queryByText(/compliant|non-compliant|healthy|degraded|patch/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsSystemsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty systems" })).toBeTruthy();
    unmount();
    renderOps(OpsSystemsAdapter, [
      { ...opsEntity("system", "x", "Wrong", {}), entity_type: "device" },
    ]);
    expect(screen.getByRole("status", { name: "Systems unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsSystemsAdapter, [opsEntity("system", "s-1", "Core", {})]);
    await user.click(screen.getByRole("button", { name: "Select Core" }));
    expect(onSelect).toHaveBeenCalledWith("s-1");
  });
});

describe("OpsIncidentsAdapter", () => {
  it("renders authorized incident fields verbatim", () => {
    renderOps(OpsIncidentsAdapter, [
      opsEntity(
        "incident",
        "i-1",
        "API latency spike",
        { severity: "high", assignee: "On-call", opened_at: "2026-08-08" },
        "open"
      ),
      opsEntity("incident", "i-2", "Bare incident", {}),
    ]);
    const header = screen.getByText("Incident evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized incidents");
    expect(screen.getByText("high")).toBeTruthy();
    expect(screen.getByText("On-call")).toBeTruthy();
    expect(screen.getByText("Aug 8, 2026")).toBeTruthy();
  });

  it("never computes triage verdicts or MTTR", () => {
    renderOps(OpsIncidentsAdapter, [opsEntity("incident", "i-1", "Spike", {})]);
    expect(screen.queryByText(/mttr|triage|escalat|aging|breach/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsIncidentsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty incidents" })).toBeTruthy();
    unmount();
    renderOps(OpsIncidentsAdapter, [
      { ...opsEntity("incident", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Incidents unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsIncidentsAdapter, [opsEntity("incident", "i-1", "Spike", {})]);
    await user.click(screen.getByRole("button", { name: "Select Spike" }));
    expect(onSelect).toHaveBeenCalledWith("i-1");
  });
});

describe("OpsSecurityAdapter", () => {
  it("renders authorized vulnerability fields verbatim", () => {
    renderOps(OpsSecurityAdapter, [
      opsEntity(
        "vulnerability",
        "v-1",
        "Safari patch gap",
        { severity: "critical", cve: "CVE-2024-XXXX", affected: 32 },
        "open"
      ),
      opsEntity("vulnerability", "v-2", "Bare vuln", {}),
    ]);
    const header = screen.getByText("Vulnerability evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized vulnerabilities");
    expect(screen.getByText("critical")).toBeTruthy();
    expect(screen.getByText("CVE-2024-XXXX")).toBeTruthy();
    expect(screen.getByText("32")).toBeTruthy();
  });

  it("never computes exposure or patch priority", () => {
    renderOps(OpsSecurityAdapter, [opsEntity("vulnerability", "v-1", "Gap", {})]);
    expect(screen.queryByText(/exposure|exploit|priority|urgent|attack surface/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsSecurityAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty vulnerabilities" })).toBeTruthy();
    unmount();
    renderOps(OpsSecurityAdapter, [
      { ...opsEntity("vulnerability", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Vulnerabilities unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsSecurityAdapter, [opsEntity("vulnerability", "v-1", "Gap", {})]);
    await user.click(screen.getByRole("button", { name: "Select Gap" }));
    expect(onSelect).toHaveBeenCalledWith("v-1");
  });
});

describe("OpsDevicesAdapter", () => {
  it("renders authorized device fields verbatim", () => {
    renderOps(OpsDevicesAdapter, [
      opsEntity(
        "device",
        "d-1",
        "MAC-JDOE-01",
        { user: "John Doe", model: "MacBook Pro", os: "macOS 14.3.1" },
        "compliant"
      ),
      opsEntity("device", "d-2", "Bare device", {}),
    ]);
    const header = screen.getByText("Device evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized devices");
    expect(screen.getByText("John Doe")).toBeTruthy();
    expect(screen.getByText("macOS 14.3.1")).toBeTruthy();
    expect(screen.getByText("compliant")).toBeTruthy();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsDevicesAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty devices" })).toBeTruthy();
    unmount();
    renderOps(OpsDevicesAdapter, [
      { ...opsEntity("device", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Devices unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsDevicesAdapter, [opsEntity("device", "d-1", "MAC-1", {})]);
    await user.click(screen.getByRole("button", { name: "Select MAC-1" }));
    expect(onSelect).toHaveBeenCalledWith("d-1");
  });
});

describe("OpsNetworkAdapter", () => {
  it("renders authorized network fields verbatim", () => {
    renderOps(OpsNetworkAdapter, [
      opsEntity("network", "n-1", "Prod VPC", { type: "vpc", scope: "us-east-1" }, "active"),
      opsEntity("network", "n-2", "Bare network", {}),
    ]);
    const header = screen.getByText("Network evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(screen.getByText("vpc")).toBeTruthy();
    expect(screen.getByText("us-east-1")).toBeTruthy();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsNetworkAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty network" })).toBeTruthy();
    unmount();
    renderOps(OpsNetworkAdapter, [
      { ...opsEntity("network", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Network unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsNetworkAdapter, [opsEntity("network", "n-1", "VPC", {})]);
    await user.click(screen.getByRole("button", { name: "Select VPC" }));
    expect(onSelect).toHaveBeenCalledWith("n-1");
  });
});

describe("OpsCertificatesAdapter", () => {
  it("renders authorized certificate fields verbatim", () => {
    renderOps(OpsCertificatesAdapter, [
      opsEntity(
        "certificate",
        "c-1",
        "api.example.com TLS",
        { issuer: "DigiCert", expires_at: "2027-02-01" },
        "active"
      ),
      opsEntity("certificate", "c-2", "Bare cert", {}),
    ]);
    const header = screen.getByText("Certificate evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized certificates");
    expect(screen.getByText("DigiCert")).toBeTruthy();
    expect(screen.getByText("Feb 1, 2027")).toBeTruthy();
  });

  it("discloses expiry without a countdown verdict", () => {
    renderOps(OpsCertificatesAdapter, [
      opsEntity("certificate", "c-1", "TLS", { expires_at: "2020-01-01" }),
    ]);
    const table = screen.getByRole("table");
    expect(within(table).queryByText(/expired|expiring|days left|overdue/i)).toBeNull();
    expect(within(table).getByText("Jan 1, 2020")).toBeTruthy();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsCertificatesAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty certificates" })).toBeTruthy();
    unmount();
    renderOps(OpsCertificatesAdapter, [
      { ...opsEntity("certificate", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Certificates unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsCertificatesAdapter, [
      opsEntity("certificate", "c-1", "TLS", {}),
    ]);
    await user.click(screen.getByRole("button", { name: "Select TLS" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

describe("OpsLicensesAdapter", () => {
  it("renders authorized license fields verbatim", () => {
    renderOps(OpsLicensesAdapter, [
      opsEntity(
        "license",
        "l-1",
        "CRM Seats",
        { vendor: "Acme", seats_total: 100, seats_used: 87, expires_at: "2027-01-15" },
        "active"
      ),
      opsEntity("license", "l-2", "Bare license", {}),
    ]);
    const header = screen.getByText("License evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized licenses");
    expect(screen.getByText("Acme")).toBeTruthy();
    expect(screen.getByText("87/100")).toBeTruthy();
    expect(screen.getByText("Jan 15, 2027")).toBeTruthy();
  });

  it("never recomputes seat utilization", () => {
    renderOps(OpsLicensesAdapter, [
      opsEntity("license", "l-1", "Seats", { seats_total: 100, seats_used: 87 }),
    ]);
    expect(screen.queryByText(/87%|utilization|over.*seat|unused/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsLicensesAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty licenses" })).toBeTruthy();
    unmount();
    renderOps(OpsLicensesAdapter, [
      { ...opsEntity("license", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Licenses unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsLicensesAdapter, [opsEntity("license", "l-1", "Seats", {})]);
    await user.click(screen.getByRole("button", { name: "Select Seats" }));
    expect(onSelect).toHaveBeenCalledWith("l-1");
  });
});

describe("OpsSoftwareAdapter", () => {
  it("renders authorized software fields verbatim", () => {
    renderOps(OpsSoftwareAdapter, [
      opsEntity(
        "software",
        "sw-1",
        "Fleet Agent",
        { category: "mdm", version: "4.2.1" },
        "deployed"
      ),
      opsEntity("software", "sw-2", "Bare software", {}),
    ]);
    const header = screen.getByText("Software evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized records");
    expect(screen.getByText("mdm")).toBeTruthy();
    expect(screen.getByText("4.2.1")).toBeTruthy();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsSoftwareAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty software" })).toBeTruthy();
    unmount();
    renderOps(OpsSoftwareAdapter, [
      { ...opsEntity("software", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Software unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsSoftwareAdapter, [opsEntity("software", "sw-1", "Agent", {})]);
    await user.click(screen.getByRole("button", { name: "Select Agent" }));
    expect(onSelect).toHaveBeenCalledWith("sw-1");
  });
});

describe("OpsAccessAdapter", () => {
  it("renders authorized access grants verbatim", () => {
    renderOps(OpsAccessAdapter, [
      opsEntity("access_grant", "g-1", "Prod DB read", {
        grantee: "Priya",
        role: "viewer",
        scope: "analytics-db",
        granted_at: "2026-07-01",
      }),
      opsEntity("access_grant", "g-2", "Bare grant", {}),
    ]);
    const header = screen.getByText("Access grant evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized grants");
    expect(screen.getByText("Priya")).toBeTruthy();
    expect(screen.getByText("viewer")).toBeTruthy();
    expect(screen.getByText("analytics-db")).toBeTruthy();
  });

  it("never flags grants as excessive or revokes them", () => {
    renderOps(OpsAccessAdapter, [opsEntity("access_grant", "g-1", "Grant", { role: "admin" })]);
    expect(screen.queryByText(/excessive|overprivileged|revoke|unused access|risky/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /revoke|approve|deny/i })).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsAccessAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty access grants" })).toBeTruthy();
    unmount();
    renderOps(OpsAccessAdapter, [
      { ...opsEntity("access_grant", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Access grants unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsAccessAdapter, [opsEntity("access_grant", "g-1", "Grant", {})]);
    await user.click(screen.getByRole("button", { name: "Select Grant" }));
    expect(onSelect).toHaveBeenCalledWith("g-1");
  });
});

describe("OpsVendorsAdapter", () => {
  it("renders authorized vendor fields verbatim", () => {
    renderOps(OpsVendorsAdapter, [
      opsEntity(
        "vendor",
        "v-1",
        "Acme Cloud",
        {
          category: "hosting",
          contract_value: 120000,
          currency: "USD",
          renewal_date: "2027-03-01",
        },
        "active"
      ),
      opsEntity("vendor", "v-2", "Bare vendor", {}),
    ]);
    const header = screen.getByText("Vendor evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized vendors");
    expect(screen.getByText("hosting")).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
    expect(screen.getByText("Mar 1, 2027")).toBeTruthy();
  });

  it("never aggregates spend or infers vendor risk", () => {
    renderOps(OpsVendorsAdapter, [opsEntity("vendor", "v-1", "Acme", { contract_value: 100 })]);
    expect(screen.queryByText(/total spend|risk|concentration|consolidat/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsVendorsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty vendors" })).toBeTruthy();
    unmount();
    renderOps(OpsVendorsAdapter, [
      { ...opsEntity("vendor", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Vendors unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsVendorsAdapter, [opsEntity("vendor", "v-1", "Acme", {})]);
    await user.click(screen.getByRole("button", { name: "Select Acme" }));
    expect(onSelect).toHaveBeenCalledWith("v-1");
  });
});

describe("OpsRequestsAdapter", () => {
  it("renders authorized request fields verbatim", () => {
    renderOps(OpsRequestsAdapter, [
      opsEntity(
        "request",
        "r-1",
        "New laptop",
        { type: "hardware", requester: "Sam", submitted_at: "2026-08-05" },
        "pending"
      ),
      opsEntity("request", "r-2", "Bare request", {}),
    ]);
    const header = screen.getByText("Request evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized requests");
    expect(screen.getByText("hardware")).toBeTruthy();
    expect(screen.getByText("Sam")).toBeTruthy();
    expect(screen.getByText("Aug 5, 2026")).toBeTruthy();
  });

  it("performs no approval or fulfillment action", () => {
    renderOps(OpsRequestsAdapter, [opsEntity("request", "r-1", "Laptop", {})]);
    expect(screen.queryByRole("button", { name: /approve|reject|fulfill|assign/i })).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsRequestsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty requests" })).toBeTruthy();
    unmount();
    renderOps(OpsRequestsAdapter, [
      { ...opsEntity("request", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Requests unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsRequestsAdapter, [opsEntity("request", "r-1", "Laptop", {})]);
    await user.click(screen.getByRole("button", { name: "Select Laptop" }));
    expect(onSelect).toHaveBeenCalledWith("r-1");
  });
});

describe("OpsAuditsAdapter", () => {
  it("renders authorized audit fields verbatim", () => {
    renderOps(OpsAuditsAdapter, [
      opsEntity(
        "audit",
        "a-1",
        "SOC2 Type II",
        { type: "compliance", auditor: "External Firm", audit_date: "2026-06-30" },
        "completed"
      ),
      opsEntity("audit", "a-2", "Bare audit", {}),
    ]);
    const header = screen.getByText("Audit evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized audits");
    expect(screen.getByText("compliance")).toBeTruthy();
    expect(screen.getByText("External Firm")).toBeTruthy();
    expect(screen.getByText("Jun 30, 2026")).toBeTruthy();
  });

  it("never infers audit readiness or findings", () => {
    renderOps(OpsAuditsAdapter, [opsEntity("audit", "a-1", "SOC2", {})]);
    expect(screen.queryByText(/ready|findings|passed|failed|gap/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsAuditsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty audits" })).toBeTruthy();
    unmount();
    renderOps(OpsAuditsAdapter, [
      { ...opsEntity("audit", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Audits unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsAuditsAdapter, [opsEntity("audit", "a-1", "SOC2", {})]);
    await user.click(screen.getByRole("button", { name: "Select SOC2" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("OpsDataFlowAdapter", () => {
  it("renders authorized flow fields verbatim", () => {
    renderOps(OpsDataFlowAdapter, [
      opsEntity(
        "data_flow",
        "f-1",
        "Warehouse sync",
        { source: "postgres", target: "warehouse" },
        "active"
      ),
      opsEntity("data_flow", "f-2", "Bare flow", {}),
    ]);
    const header = screen.getByText("Data flow evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized flows");
    const card = screen.getByRole("button", { name: "Select Warehouse sync" }).closest("article");
    expect(card?.textContent).toContain("postgres → warehouse");
    expect(card?.textContent).toContain("active");
  });

  it("never infers topology or throughput", () => {
    renderOps(OpsDataFlowAdapter, [opsEntity("data_flow", "f-1", "Sync", {})]);
    expect(screen.queryByText(/bottleneck|throughput|latency|dependency graph/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsDataFlowAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty data flow" })).toBeTruthy();
    unmount();
    renderOps(OpsDataFlowAdapter, [
      { ...opsEntity("data_flow", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Data flow unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsDataFlowAdapter, [opsEntity("data_flow", "f-1", "Sync", {})]);
    await user.click(screen.getByRole("button", { name: "Select Sync" }));
    expect(onSelect).toHaveBeenCalledWith("f-1");
  });
});

describe("OpsAnalyticsAdapter", () => {
  it("renders authorized ops analytics verbatim", () => {
    renderOps(OpsAnalyticsAdapter, [
      opsEntity("ops_metric", "an-1", "Incident Rate", {
        category: "reliability",
        value: 3.2,
        trend: -0.4,
      }),
      opsEntity("ops_metric", "an-2", "Bare metric", {}),
    ]);
    const header = screen.getByText("Ops analytics evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(screen.getByText("reliability")).toBeTruthy();
    expect(screen.getByText("3.2")).toBeTruthy();
    expect(screen.getByText("-0.4%")).toBeTruthy();
  });

  it("never detects anomalies or forecasts capacity", () => {
    renderOps(OpsAnalyticsAdapter, [opsEntity("ops_metric", "an-1", "Rate", { value: 1 })]);
    expect(screen.queryByText(/anomaly|forecast|capacity|unusual|spike/i)).toBeNull();
  });

  it("renders empty, fails closed on mixed, reports selection", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <OpsAnalyticsAdapter
        entities={[]}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={vi.fn()}
        now={new Date()}
      />
    );
    expect(screen.getByRole("status", { name: "Empty ops analytics" })).toBeTruthy();
    unmount();
    renderOps(OpsAnalyticsAdapter, [
      { ...opsEntity("ops_metric", "x", "Wrong", {}), entity_type: "system" },
    ]);
    expect(screen.getByRole("status", { name: "Ops analytics unavailable" })).toBeTruthy();
    unmount();
    const onSelect = renderOps(OpsAnalyticsAdapter, [
      opsEntity("ops_metric", "an-1", "Rate", { value: 1 }),
    ]);
    await user.click(screen.getByRole("button", { name: "Select Rate" }));
    expect(onSelect).toHaveBeenCalledWith("an-1");
  });
});

// ─── Ops closure — disposition audit ───────────────────────────────────────
// runbooks and on-call defer (no donor vocabulary in components/l1); nine
// catalog-appended ids defer as non-canonical; nine capability surfaces are
// platform-linked.

describe("Ops — remaining-view disposition audit", () => {
  const manifest = getProjection("ops");
  const bound = new Set<string>(REVIEWED_OPS_VIEW_IDS);
  const dispositions = new Map(OPS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers runbooks and on-call explicitly rather than fabricating records", () => {
    for (const viewId of ["runbooks", "on-call"]) {
      expect(dispositions.get(viewId)?.disposition).toBe("defer");
      expect(getDonorRuntimeBinding("ops", viewId)).toBeNull();
    }
  });

  it("records no disposition for a bound view", () => {
    for (const record of OPS_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...OPS_VIEW_DISPOSITIONS, ...OPS_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(OPS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of OPS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Brandstore — bound adapter suites ─────────────────────────────────────
// Donor vocabulary (marketing pool @ a21b905): ContentLibraryView supplies
// asset/content vocabulary; MarketingCampaignsView supplies campaign
// vocabulary. Adapters render authorized records verbatim — no brand
// verdict is ever computed.

function brandEntity(
  entityType: string,
  id: string,
  name: string,
  metadata: Record<string, unknown>,
  status?: string
) {
  return {
    id,
    entity_type: entityType,
    name,
    status,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

describe("BrandstoreContentAdapter", () => {
  function renderContent(
    records = [
      brandEntity(
        "content_asset",
        "b-1",
        "Launch Hero",
        { type: "image", platform: "web", published_at: "2026-07-01" },
        "published"
      ),
      brandEntity("content_asset", "b-2", "Bare asset", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BrandstoreContentAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized content fields verbatim", () => {
    renderContent();
    const header = screen.getByText("Brand content evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized assets");
    expect(screen.getByRole("button", { name: "Select Launch Hero" })).toBeTruthy();
    expect(screen.getByText("image")).toBeTruthy();
    expect(screen.getByText("web")).toBeTruthy();
    expect(screen.getByText("Jul 1, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never infers brand consistency", () => {
    renderContent();
    expect(screen.queryByText(/on-brand|off-brand|compliant|consistent/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderContent([]);
    expect(screen.getByRole("status", { name: "Empty brand content library" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderContent([{ ...brandEntity("content_asset", "x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Brand content library unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderContent();
    await user.click(screen.getByRole("button", { name: "Select Launch Hero" }));
    expect(onSelect).toHaveBeenCalledWith("b-1");
  });
});

describe("BrandstoreAssetsAdapter", () => {
  function renderAssets(
    records = [
      brandEntity(
        "asset",
        "a-1",
        "Primary Logo",
        { type: "logo", format: "svg", updated_at: "2026-07-15" },
        "approved"
      ),
      brandEntity("asset", "a-2", "Bare asset", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BrandstoreAssetsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized asset fields verbatim", () => {
    renderAssets();
    const header = screen.getByText("Asset evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized assets");
    expect(screen.getByRole("button", { name: "Select Primary Logo" })).toBeTruthy();
    expect(screen.getByText("logo")).toBeTruthy();
    expect(screen.getByText("svg")).toBeTruthy();
    expect(screen.getByText("Jul 15, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never infers usage or compliance verdicts", () => {
    renderAssets();
    expect(screen.queryByText(/misuse|violation|unauthorized|deprecated/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderAssets([]);
    expect(screen.getByRole("status", { name: "Empty brand assets" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAssets([{ ...brandEntity("asset", "x", "Wrong", {}), entity_type: "campaign" }]);
    expect(screen.getByRole("status", { name: "Brand assets unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAssets();
    await user.click(screen.getByRole("button", { name: "Select Primary Logo" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("BrandstoreCampaignsAdapter", () => {
  function renderCampaigns(
    records = [
      brandEntity(
        "campaign",
        "c-1",
        "Rebrand Push",
        { channel: "social", budget: 40000, currency: "USD", leads_generated: 65 },
        "active"
      ),
      brandEntity("campaign", "c-2", "Bare campaign", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BrandstoreCampaignsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups campaigns by authorized status verbatim", () => {
    renderCampaigns();
    const header = screen.getByText("Brand campaign truth").parentElement;
    expect(header?.textContent).toContain("2 authorized campaigns");
    expect(screen.getByRole("region", { name: "Status: active" })).toBeTruthy();
    const card = screen.getByRole("button", { name: "Select Rebrand Push" }).closest("article");
    expect(card?.textContent).toContain("social");
    expect(card?.textContent).toContain("$40,000");
    expect(card?.textContent).toContain("65 leads");
  });

  it("never ranks or scores campaigns", () => {
    renderCampaigns();
    const section = screen.getByRole("region", { name: "Status: active" });
    expect(within(section).queryByText(/best|top|winning|effective/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderCampaigns([]);
    expect(screen.getByRole("status", { name: "Empty brand campaigns" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderCampaigns([{ ...brandEntity("campaign", "x", "Wrong", {}), entity_type: "asset" }]);
    expect(screen.getByRole("status", { name: "Brand campaigns unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCampaigns();
    await user.click(screen.getByRole("button", { name: "Select Rebrand Push" }));
    expect(onSelect).toHaveBeenCalledWith("c-1");
  });
});

// ─── Brandstore closure — disposition audit ────────────────────────────────
// Six canonical views defer (no brand-metric, guideline, template,
// design-token, media, or review donor vocabulary in components/l1); nine
// catalog-appended ids defer as non-canonical; seven capability surfaces are
// platform-linked.

describe("Brandstore — remaining-view disposition audit", () => {
  const manifest = getProjection("brandstore");
  const bound = new Set<string>(REVIEWED_BRANDSTORE_VIEW_IDS);
  const dispositions = new Map(
    BRANDSTORE_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers the six vocabulary-less canonical views explicitly", () => {
    for (const viewId of [
      "dashboard",
      "guidelines",
      "templates",
      "design-system",
      "media",
      "reviews",
    ]) {
      expect(dispositions.get(viewId)?.disposition).toBe("defer");
      expect(getDonorRuntimeBinding("brandstore", viewId)).toBeNull();
    }
  });

  it("records no disposition for a bound view", () => {
    for (const record of BRANDSTORE_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...BRANDSTORE_VIEW_DISPOSITIONS, ...BRANDSTORE_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(BRANDSTORE_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of BRANDSTORE_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Founder — bound adapter suites ────────────────────────────────────────
// Donor vocabulary (bizops pool @ a21b905): StrategicHubView supplies
// strategic_objective + kpi ROI vocabulary; StrategyLeadershipView supplies
// objective progress vocabulary; MetricsView supplies ops_metric vocabulary.
// Adapters render authorized records verbatim — progress is never converted
// into at-risk, ROI is never recomputed, change direction is never derived.

function founderEntity(
  entityType: string,
  id: string,
  name: string,
  metadata: Record<string, unknown>,
  status?: string
) {
  return {
    id,
    entity_type: entityType,
    name,
    status,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

describe("FounderStrategicHubAdapter", () => {
  function renderHub(
    records = [
      founderEntity(
        "strategic_objective",
        "o-1",
        "Expand enterprise",
        { value: "Grow enterprise segment share", category: "growth" },
        "active"
      ),
      founderEntity("strategic_objective", "o-2", "Bare objective", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FounderStrategicHubAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized objective fields verbatim", () => {
    renderHub();
    const header = screen.getByText("Strategic-objective evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized objectives");
    expect(screen.getByRole("button", { name: "Select Expand enterprise" })).toBeTruthy();
    expect(screen.getByText("Grow enterprise segment share")).toBeTruthy();
    expect(screen.getByText("growth")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never scores or ranks objectives", () => {
    renderHub();
    expect(
      screen.queryByText(/strategic health|top objective|priority score|on track|off track/i)
    ).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderHub([]);
    expect(screen.getByRole("status", { name: "Empty strategic hub" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderHub([{ ...founderEntity("strategic_objective", "x", "Wrong", {}), entity_type: "kpi" }]);
    expect(screen.getByRole("status", { name: "Strategic hub unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderHub();
    await user.click(screen.getByRole("button", { name: "Select Expand enterprise" }));
    expect(onSelect).toHaveBeenCalledWith("o-1");
  });
});

describe("FounderStrategyLeadershipAdapter", () => {
  function renderLeadership(
    records = [
      founderEntity(
        "strategic_objective",
        "o-1",
        "North Star",
        {
          title: "Reach profitability",
          progress: 62,
          owner: "Nirmal",
          target_date: "2026-12-31",
        },
        "in_progress"
      ),
      founderEntity("strategic_objective", "o-2", "Bare objective", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FounderStrategyLeadershipAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized objective fields verbatim", () => {
    renderLeadership();
    const header = screen.getByText("Strategic-objective evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized objectives");
    expect(screen.getByRole("button", { name: "Select Reach profitability" })).toBeTruthy();
    expect(screen.getByText("62%")).toBeTruthy();
    expect(screen.getByText("Nirmal")).toBeTruthy();
    expect(screen.getByText("Dec 31, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never converts progress into a derived risk state", () => {
    renderLeadership();
    expect(screen.queryByText(/at risk|at-risk|behind|ahead|off track|on track/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderLeadership([]);
    expect(screen.getByRole("status", { name: "Empty strategy leadership" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderLeadership([
      { ...founderEntity("strategic_objective", "x", "Wrong", {}), entity_type: "kpi" },
    ]);
    expect(screen.getByRole("status", { name: "Strategy leadership unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderLeadership();
    await user.click(screen.getByRole("button", { name: "Select Reach profitability" }));
    expect(onSelect).toHaveBeenCalledWith("o-1");
  });
});

describe("FounderStrategicPrioritiesAdapter", () => {
  function renderPriorities(
    records = [
      founderEntity(
        "strategic_objective",
        "o-1",
        "Platform bet",
        { category: "product", value: "Invest in platform" },
        "active"
      ),
      founderEntity("strategic_objective", "o-2", "Hiring plan", { category: "people" }, "active"),
      founderEntity("strategic_objective", "o-3", "Uncategorized", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FounderStrategicPrioritiesAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("groups objectives by their authorized category verbatim", () => {
    renderPriorities();
    expect(screen.getByRole("region", { name: "Category: product" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Category: people" })).toBeTruthy();
    expect(screen.getByRole("region", { name: `Category: ${"Not available"}` })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Select Platform bet" })).toBeTruthy();
  });

  it("never sequences objectives into a derived priority order", () => {
    renderPriorities();
    expect(screen.queryByText(/priority order|ranked|p0|p1|top priority/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderPriorities([]);
    expect(screen.getByRole("status", { name: "Empty strategic priorities" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderPriorities([
      { ...founderEntity("strategic_objective", "x", "Wrong", {}), entity_type: "ops_metric" },
    ]);
    expect(screen.getByRole("status", { name: "Strategic priorities unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderPriorities();
    await user.click(screen.getByRole("button", { name: "Select Platform bet" }));
    expect(onSelect).toHaveBeenCalledWith("o-1");
  });
});

describe("FounderCommandCenterAdapter", () => {
  function renderCommandCenter(
    records = [
      founderEntity("ops_metric", "m-1", "Weekly Active Users", {
        value: 4200,
        unit: "number",
        change: 8,
        changeDirection: "up",
        source: "warehouse",
      }),
      founderEntity("ops_metric", "m-2", "Bare metric", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FounderCommandCenterAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized metric fields verbatim", () => {
    renderCommandCenter();
    const header = screen.getByText("Ops-metric evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized metrics");
    expect(screen.getByRole("button", { name: "Select Weekly Active Users" })).toBeTruthy();
    expect(screen.getByText("4,200")).toBeTruthy();
    expect(screen.getByText("+8%")).toBeTruthy();
    expect(screen.getByText("up")).toBeTruthy();
    expect(screen.getByText("warehouse")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives change direction from values", () => {
    renderCommandCenter([
      founderEntity("ops_metric", "m-3", "Down metric", {
        value: 10,
        change: -5,
        changeDirection: "up",
      }),
    ]);
    expect(screen.getByText("up")).toBeTruthy();
    expect(screen.queryByText("down")).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderCommandCenter([]);
    expect(screen.getByRole("status", { name: "Empty command center" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderCommandCenter([{ ...founderEntity("ops_metric", "x", "Wrong", {}), entity_type: "kpi" }]);
    expect(screen.getByRole("status", { name: "Command center unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderCommandCenter();
    await user.click(screen.getByRole("button", { name: "Select Weekly Active Users" }));
    expect(onSelect).toHaveBeenCalledWith("m-1");
  });
});

describe("FounderMetricsAdapter", () => {
  function renderFounderMetrics(
    records = [
      founderEntity("kpi", "k-1", "Platform initiative", {
        initiative: "Platform initiative",
        status: "active",
        investment: 120000,
        revenue: 300000,
        roi: 150,
        effort: "high",
        currency: "USD",
      }),
      founderEntity("kpi", "k-2", "Bare KPI", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <FounderMetricsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized KPI fields verbatim", () => {
    renderFounderMetrics();
    const header = screen.getByText("KPI evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized KPIs");
    expect(screen.getByRole("button", { name: "Select Platform initiative" })).toBeTruthy();
    expect(screen.getByText("$120,000")).toBeTruthy();
    expect(screen.getByText("$300,000")).toBeTruthy();
    expect(screen.getByText("150%")).toBeTruthy();
    expect(screen.getByText("high")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never recomputes ROI from investment and revenue", () => {
    renderFounderMetrics([
      founderEntity("kpi", "k-3", "Odd ROI", {
        initiative: "Odd ROI",
        investment: 100,
        revenue: 999999,
        roi: 7,
      }),
    ]);
    expect(screen.getByText("7%")).toBeTruthy();
    expect(screen.queryByText(/9999/)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderFounderMetrics([]);
    expect(screen.getByRole("status", { name: "Empty founder metrics" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderFounderMetrics([
      { ...founderEntity("kpi", "x", "Wrong", {}), entity_type: "ops_metric" },
    ]);
    expect(screen.getByRole("status", { name: "Founder metrics unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderFounderMetrics();
    await user.click(screen.getByRole("button", { name: "Select Platform initiative" }));
    expect(onSelect).toHaveBeenCalledWith("k-1");
  });
});

// ─── Founder + founderops closure — disposition audits ─────────────────────
// Six canonical founder views defer (no workspace, revenue-metric,
// pipeline-metric, analytics-metric, or agent-run donor vocabulary); eight
// catalog-appended ids defer as non-canonical; founderops defers its entire
// duplicate surface; eighteen capability surfaces are platform-linked.

describe("Founder — remaining-view disposition audit", () => {
  const manifest = getProjection("founder");
  const bound = new Set<string>(REVIEWED_FOUNDER_VIEW_IDS);
  const dispositions = new Map(FOUNDER_VIEW_DISPOSITIONS.map((record) => [record.viewId, record]));

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers the vocabulary-less canonical views explicitly", () => {
    for (const viewId of [
      "company-overview",
      "founder-ops",
      "revenue",
      "pipeline-overview",
      "analytics",
      "agent-activity",
    ]) {
      expect(dispositions.get(viewId)?.disposition).toBe("defer");
      expect(getDonorRuntimeBinding("founder", viewId)).toBeNull();
    }
  });

  it("records no disposition for a bound view", () => {
    for (const record of FOUNDER_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...FOUNDER_VIEW_DISPOSITIONS, ...FOUNDER_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(FOUNDER_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of FOUNDER_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

describe("Founderops — duplicate-projection disposition audit", () => {
  const manifest = getProjection("founderops");
  const dispositions = new Map(
    FOUNDEROPS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("defers every manifest view — founderops is a duplicate of canonical founder", () => {
    const missing: string[] = [];
    for (const view of manifest.views) {
      if (!dispositions.has(view.id)) missing.push(view.id);
      expect(getDonorRuntimeBinding("founderops", view.id)).toBeNull();
    }
    expect(missing).toEqual([]);
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...FOUNDEROPS_VIEW_DISPOSITIONS, ...FOUNDEROPS_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(FOUNDEROPS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of FOUNDEROPS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Book of Records — bound adapter suite ─────────────────────────────────
// Donor vocabulary (bizops pool @ a21b905): FounderOpsView renders project
// records (name, status, progress_percent). The adapter renders authorized
// fields verbatim — progress never becomes an at-risk derivation.

describe("BookOfRecordsProjectsAdapter", () => {
  function renderProjects(
    records = [
      {
        id: "p-1",
        entity_type: "project",
        name: "Spine migration",
        status: "active",
        metadata: { progress_percent: 64, owner: "Nirmal" },
        tenant_id: "tenant-1",
        created_at: "2026-08-01T08:00:00.000Z",
        updated_at: "2026-08-09T07:30:00.000Z",
      } as AuthorizedSpineEntity,
      {
        id: "p-2",
        entity_type: "project",
        name: "Bare project",
        metadata: {},
        tenant_id: "tenant-1",
        created_at: "2026-08-01T08:00:00.000Z",
        updated_at: "2026-08-09T07:30:00.000Z",
      } as AuthorizedSpineEntity,
    ],
    onSelect = vi.fn()
  ) {
    render(
      <BookOfRecordsProjectsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized project fields verbatim", () => {
    renderProjects();
    const header = screen.getByText("Project evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized projects");
    expect(screen.getByRole("button", { name: "Select Spine migration" })).toBeTruthy();
    expect(screen.getByText("64%")).toBeTruthy();
    expect(screen.getByText("active")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never converts progress into a derived risk state", () => {
    renderProjects();
    expect(screen.queryByText(/at risk|at-risk|behind|blocked|on track/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderProjects([]);
    expect(screen.getByRole("status", { name: "Empty projects" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderProjects([
      {
        id: "x",
        entity_type: "decision",
        name: "Wrong",
        metadata: {},
        tenant_id: "tenant-1",
        created_at: "2026-08-01T08:00:00.000Z",
        updated_at: "2026-08-09T07:30:00.000Z",
      } as AuthorizedSpineEntity,
    ]);
    expect(screen.getByRole("status", { name: "Projects unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderProjects();
    await user.click(screen.getByRole("button", { name: "Select Spine migration" }));
    expect(onSelect).toHaveBeenCalledWith("p-1");
  });
});

// ─── Book-of-Records + orgmemory closure — disposition audits ──────────────
// Ten canonical views defer (no record-metric, spine-entity, episode,
// decision, learning, audit-event, lineage, snapshot, reconciliation, or
// compliance-metric donor vocabulary); nine catalog-appended ids defer as
// non-canonical; orgmemory defers its entire duplicate surface; fourteen
// capability surfaces are platform-linked.

describe("Book of Records — remaining-view disposition audit", () => {
  const manifest = getProjection("book-of-records");
  const bound = new Set<string>(REVIEWED_BOOK_OF_RECORDS_VIEW_IDS);
  const dispositions = new Map(
    BOOK_OF_RECORDS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("defers the vocabulary-less canonical views explicitly", () => {
    for (const viewId of [
      "dashboard",
      "entities",
      "episodes",
      "decisions",
      "learnings",
      "audit-trail",
      "lineage",
      "snapshots",
      "reconciliation",
      "compliance",
    ]) {
      expect(dispositions.get(viewId)?.disposition).toBe("defer");
      expect(getDonorRuntimeBinding("book-of-records", viewId)).toBeNull();
    }
  });

  it("records no disposition for a bound view", () => {
    for (const record of BOOK_OF_RECORDS_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...BOOK_OF_RECORDS_VIEW_DISPOSITIONS,
      ...BOOK_OF_RECORDS_CAPABILITY_DISPOSITIONS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(
      BOOK_OF_RECORDS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId)
    );
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of BOOK_OF_RECORDS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

describe("Orgmemory — duplicate-projection disposition audit", () => {
  const manifest = getProjection("orgmemory");
  const dispositions = new Map(
    ORGMEMORY_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("defers every manifest view — orgmemory is a duplicate of canonical book-of-records", () => {
    const missing: string[] = [];
    for (const view of manifest.views) {
      if (!dispositions.has(view.id)) missing.push(view.id);
      expect(getDonorRuntimeBinding("orgmemory", view.id)).toBeNull();
    }
    expect(missing).toEqual([]);
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [...ORGMEMORY_VIEW_DISPOSITIONS, ...ORGMEMORY_CAPABILITY_DISPOSITIONS]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(ORGMEMORY_CAPABILITY_DISPOSITIONS.map((record) => record.viewId));
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of ORGMEMORY_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});

// ─── Technical Account Success — bound adapter suites ──────────────────────
// Donor vocabulary (account-success pool @ a21b905): AccountSuccessDashboard,
// AccountsView, and TasksView supply account/task vocabulary. Adapters render
// authorized fields verbatim — health scores are never re-banded and overdue
// is never re-derived from due dates.

function tasEntity(
  entityType: string,
  id: string,
  name: string,
  metadata: Record<string, unknown>,
  status?: string
) {
  return {
    id,
    entity_type: entityType,
    name,
    status,
    metadata,
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:30:00.000Z",
  } as AuthorizedSpineEntity;
}

describe("TasDashboardAdapter", () => {
  function renderDashboard(
    records = [
      tasEntity(
        "account",
        "a-1",
        "Acme Corp",
        { tier: "enterprise", healthScore: 72, arr: 240000, daysToRenewal: 45, currency: "USD" },
        "active"
      ),
      tasEntity("account", "a-2", "Bare account", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <TasDashboardAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized account fields verbatim", () => {
    renderDashboard();
    const header = screen.getByText("Technical account evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized accounts");
    expect(screen.getByRole("button", { name: "Select Acme Corp" })).toBeTruthy();
    expect(screen.getByText("enterprise")).toBeTruthy();
    expect(screen.getByText("72")).toBeTruthy();
    expect(screen.getByText("$240,000")).toBeTruthy();
    expect(screen.getByText("45")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never re-bands health scores into a verdict", () => {
    renderDashboard();
    expect(screen.queryByText(/healthy|at risk|at-risk|critical|churn/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderDashboard([]);
    expect(screen.getByRole("status", { name: "Empty technical account dashboard" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderDashboard([{ ...tasEntity("account", "x", "Wrong", {}), entity_type: "task" }]);
    expect(
      screen.getByRole("status", { name: "Technical account dashboard unavailable" })
    ).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderDashboard();
    await user.click(screen.getByRole("button", { name: "Select Acme Corp" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("TasAccountsAdapter", () => {
  function renderAccounts(
    records = [
      tasEntity(
        "account",
        "a-1",
        "Globex",
        { tier: "mid-market", healthScore: 55, arr: 96000, currency: "USD" },
        "active"
      ),
      tasEntity("account", "a-2", "Bare account", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <TasAccountsAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized account fields verbatim", () => {
    renderAccounts();
    const header = screen.getByText("Account evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized accounts");
    expect(screen.getByRole("button", { name: "Select Globex" })).toBeTruthy();
    expect(screen.getByText("mid-market")).toBeTruthy();
    expect(screen.getByText("55")).toBeTruthy();
    expect(screen.getByText("$96,000")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never filters accounts into derived health buckets", () => {
    renderAccounts();
    expect(screen.queryByText(/healthy|at risk|at-risk|critical|portfolio health/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderAccounts([]);
    expect(screen.getByRole("status", { name: "Empty technical accounts" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderAccounts([{ ...tasEntity("account", "x", "Wrong", {}), entity_type: "task" }]);
    expect(screen.getByRole("status", { name: "Technical accounts unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderAccounts();
    await user.click(screen.getByRole("button", { name: "Select Globex" }));
    expect(onSelect).toHaveBeenCalledWith("a-1");
  });
});

describe("TasTasksAdapter", () => {
  function renderTasks(
    records = [
      tasEntity(
        "task",
        "t-1",
        "Review SSO rollout",
        {
          title: "Review SSO rollout",
          priority: "high",
          assignee: "Priya",
          account: "Acme Corp",
          due_date: "2026-08-12",
        },
        "open"
      ),
      tasEntity("task", "t-2", "Bare task", {}),
    ],
    onSelect = vi.fn()
  ) {
    render(
      <TasTasksAdapter
        entities={records}
        signals={[]}
        provenance={provenance}
        selectedId={null}
        onSelect={onSelect}
        now={new Date("2026-08-09T12:00:00.000Z")}
      />
    );
    return onSelect;
  }

  it("renders authorized task fields verbatim", () => {
    renderTasks();
    const header = screen.getByText("Task evidence").parentElement;
    expect(header?.textContent).toContain("2 authorized tasks");
    expect(screen.getByRole("button", { name: "Select Review SSO rollout" })).toBeTruthy();
    expect(screen.getByText("high")).toBeTruthy();
    expect(screen.getByText("Priya")).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByText("Aug 12, 2026")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThan(0);
  });

  it("never derives overdue from the due date", () => {
    renderTasks([
      tasEntity("task", "t-3", "Old task", { title: "Old task", due_date: "2020-01-01" }, "open"),
    ]);
    expect(screen.getByText("Jan 1, 2020")).toBeTruthy();
    expect(screen.queryByText(/overdue|late|past due/i)).toBeNull();
  });

  it("renders an honest empty state", () => {
    renderTasks([]);
    expect(screen.getByRole("status", { name: "Empty technical tasks" })).toBeTruthy();
  });

  it("fails closed on a mixed payload", () => {
    renderTasks([{ ...tasEntity("task", "x", "Wrong", {}), entity_type: "account" }]);
    expect(screen.getByRole("status", { name: "Technical tasks unavailable" })).toBeTruthy();
  });

  it("reports selection through onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = renderTasks();
    await user.click(screen.getByRole("button", { name: "Select Review SSO rollout" }));
    expect(onSelect).toHaveBeenCalledWith("t-1");
  });
});

// ─── Technical Account Success closure — disposition audit ─────────────────
// The TAS surface follows the vendor-neutral Accounts Intelligence model
// (founder instruction, 2026-10-22): 18 canonical manifest views — dashboard,
// accounts, and tasks are reviewed TAS donor bindings; the other 15 reuse the
// account-success L1 views through the authorized projection path and are
// recorded as `preserve`. Seven capability surfaces are platform-linked.

describe("Technical Account Success — remaining-view disposition audit", () => {
  const manifest = getProjection("technical-account-success");
  const bound = new Set<string>(REVIEWED_TECHNICAL_ACCOUNT_SUCCESS_VIEW_IDS);
  const dispositions = new Map(
    TECHNICAL_ACCOUNT_SUCCESS_VIEW_DISPOSITIONS.map((record) => [record.viewId, record])
  );

  it("gives every manifest view exactly one disposition or binding — never both, never neither", () => {
    const missing: string[] = [];
    const double: string[] = [];
    for (const view of manifest.views) {
      const isBound = bound.has(view.id);
      const isDispositioned = dispositions.has(view.id);
      if (!isBound && !isDispositioned) missing.push(view.id);
      if (isBound && isDispositioned) double.push(view.id);
    }
    expect(missing).toEqual([]);
    expect(double).toEqual([]);
  });

  it("leads with the 18 canonical Accounts Intelligence views in order", () => {
    const canonical = [
      "dashboard",
      "accounts",
      "account-master",
      "account-team",
      "business-context",
      "strategic-objectives",
      "capability-assessment",
      "value-streams",
      "api-portfolio",
      "platform-health",
      "initiatives",
      "risk-register",
      "escalations",
      "stakeholder-outcomes",
      "engagement-log",
      "success-plans",
      "tasks",
      "insights",
    ];
    expect(manifest.views.slice(0, canonical.length).map((view) => view.id)).toEqual(canonical);
  });

  it("preserves the reused Accounts Intelligence views through the authorized projection path", () => {
    for (const viewId of [
      "account-master",
      "account-team",
      "business-context",
      "strategic-objectives",
      "capability-assessment",
      "value-streams",
      "api-portfolio",
      "platform-health",
      "escalations",
      "initiatives",
      "risk-register",
      "stakeholder-outcomes",
      "engagement-log",
      "success-plans",
      "insights",
    ]) {
      expect(dispositions.get(viewId)?.disposition).toBe("preserve");
    }
  });

  it("records no disposition for a bound view", () => {
    for (const record of TECHNICAL_ACCOUNT_SUCCESS_VIEW_DISPOSITIONS) {
      expect(bound.has(record.viewId)).toBe(false);
    }
  });

  it("requires a non-empty rationale on every disposition", () => {
    for (const record of [
      ...TECHNICAL_ACCOUNT_SUCCESS_VIEW_DISPOSITIONS,
      ...TECHNICAL_ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS,
    ]) {
      expect(record.rationale.trim().length).toBeGreaterThan(0);
    }
  });

  it("covers every capability surface without treating it as a view", () => {
    const capabilityIds = new Set([
      ...manifest.skills.map((entry) => entry.id),
      ...manifest.agents.map((entry) => entry.id),
      ...manifest.workflows.map((entry) => entry.id),
      ...manifest.contextAssembly.map((entry) => entry.id),
      ...manifest.aiModels.map((entry) => entry.id),
    ]);
    const recorded = new Set(
      TECHNICAL_ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS.map((record) => record.viewId)
    );
    for (const id of capabilityIds) {
      expect(recorded.has(id)).toBe(true);
    }
    for (const record of TECHNICAL_ACCOUNT_SUCCESS_VIEW_DISPOSITIONS) {
      expect(capabilityIds.has(record.viewId)).toBe(false);
    }
  });
});
