"use client";

import type { ReactNode } from "react";
import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";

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
import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";
import type { DonorRuntimeAdapterId } from "@/lib/projection-registry/adapter-contract";
import type { DonorRuntimeBinding } from "@/lib/projection-registry/view-bindings";

export interface DomainViewAdapterProps {
  binding: DonorRuntimeBinding;
  viewLabel: string;
  entities: AuthorizedSpineEntity[];
  /** Synthesis payload slice — populated only when the binding declares
   * payloadContract; grouped by declared kind, undeclared kinds excluded. */
  entitiesByKind?: Record<string, AuthorizedSpineEntity[]>;
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

type DonorAdapterComponent = (props: DomainViewAdapterProps) => ReactNode;

export const DONOR_ADAPTER_COMPONENTS: Record<DonorRuntimeAdapterId, DonorAdapterComponent> = {
  "sales.pipeline": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesPipelineAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.deals": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesDealsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.contacts": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesContactsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.activities": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesActivitiesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.sequences": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesSequencesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.accounts": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesAccountsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.clients": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesClientsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.client-detail": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesClientDetailAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "sales.analytics": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesAnalyticsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <MarketingDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.campaigns": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.leads": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <LeadsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.forms": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <FormsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.email-studio": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <EmailStudioAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.content": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ContentAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.social": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SocialAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.website": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <WebsiteAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.attribution": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <AttributionAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "marketing.analytics": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <AnalyticsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <FinanceDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.revenue": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevenueAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.expenses": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ExpensesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.invoices": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <InvoicesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.invoice-approvals": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <InvoiceApprovalsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.budgets": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <BudgetsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.forecasting": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ForecastingAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.reports": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ReportsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.payroll": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <PayrollAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.banking": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <BankingAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.tax": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <TaxAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "finance.compliance": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ComplianceAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "productengineering.dashboard": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <EngineeringDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "productengineering.roadmap": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RoadmapAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "productengineering.features": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <FeaturesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "productengineering.sprints": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SprintsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "productengineering.deployments": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <DeploymentsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "productengineering.code-reviews": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <CodeReviewsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "revops.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevOpsDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "revops.pipeline": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevOpsPipelineAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "revops.forecast": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevOpsForecastAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "revops.quota": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevOpsQuotaAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "revops.health": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevOpsHealthAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "revops.territories": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevOpsTerritoriesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "revops.analytics": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RevOpsAnalyticsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "support.tickets": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SupportTicketsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "support.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SupportDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "support.customers": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SupportCustomersAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "support.knowledge": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SupportKnowledgeAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "support.sla-tracker": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SupportSlaTrackerAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "support.satisfaction": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SupportSatisfactionAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "support.analytics": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SupportAnalyticsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "content.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ContentDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "content.articles": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ContentArticlesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "personal.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <PersonalDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "personal.tasks": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <PersonalTasksAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "humanresources.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <HrDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "humanresources.employees": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <HrEmployeesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "humanresources.positions": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <HrPositionsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "legal.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <LegalDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "legal.contracts": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <LegalContractsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "legal.compliance": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <LegalComplianceAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "legal.regulatory": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <LegalRegulatoryAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "product.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ProductDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "product.roadmap": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ProductRoadmapAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "product.features": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ProductFeaturesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "product.releases": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ProductReleasesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "product.feedback": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ProductFeedbackAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "operations.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OperationsDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "operations.projects": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OperationsProjectsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "operations.sla": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OperationsSlaAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "operations.resources": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OperationsResourcesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "operations.schedule": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OperationsScheduleAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.active-campaigns": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsActiveAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.campaign-builder": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsBuilderAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.content-library": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsContentAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.email": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsEmailAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.social": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsSocialAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.forms": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsFormsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.attribution": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsAttributionAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "campaigns.performance": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CampaignsPerformanceAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "knowledge-management.dashboard": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <KnowledgeDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "knowledge-management.knowledge-hub": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <KnowledgeHubAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "knowledge-management.articles": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <KnowledgeArticlesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "knowledge-management.documents": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <KnowledgeDocumentsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "knowledge-management.policies": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <KnowledgePoliciesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "knowledge-management.procedures": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <KnowledgeProceduresAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "business-intelligence.dashboard": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <BiDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "business-intelligence.data-sources": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <BiDataSourcesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "business-intelligence.metrics": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <BiMetricsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "business-intelligence.analytics": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <BiAnalyticsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.systems": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsSystemsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.incidents": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsIncidentsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.security": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsSecurityAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.devices": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsDevicesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.network": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsNetworkAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.certificates": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsCertificatesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.licenses": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsLicensesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.software": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsSoftwareAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.access": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsAccessAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.vendors": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsVendorsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.requests": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsRequestsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.audits": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsAuditsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.data-flow": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsDataFlowAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "ops.analytics": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <OpsAnalyticsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "brandstore.content-library": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <BrandstoreContentAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "brandstore.assets": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <BrandstoreAssetsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "brandstore.campaigns": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <BrandstoreCampaignsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "founder.strategic-hub": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <FounderStrategicHubAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "founder.strategy-leadership": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <FounderStrategyLeadershipAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "founder.strategic-priorities": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <FounderStrategicPrioritiesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "founder.command-center": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <FounderCommandCenterAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "founder.metrics": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <FounderMetricsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "book-of-records.projects": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <BookOfRecordsProjectsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "technical-account-success.dashboard": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <TasDashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "technical-account-success.accounts": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <TasAccountsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "technical-account-success.tasks": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <TasTasksAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.at-risk": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <AtRiskAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.renewals": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RenewalsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.account-health": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <AccountHealthAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.success-plans": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <SuccessPlansAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.risk-register": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <RiskRegisterAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.engagement-log": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <EngagementLogAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.meetings": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <MeetingsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.calendar": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <CalendarAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.cs-today": ({
    entitiesByKind,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <CsTodayAdapter
      entitiesByKind={entitiesByKind ?? {}}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.contacts": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ContactsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.tasks": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <TasksAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.initiatives": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <InitiativesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.strategic-objectives": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <StrategicObjectivesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.stakeholder-outcomes": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <StakeholderOutcomesAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.risk-matrix": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <RiskMatrixAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.insights": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <InsightsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.dashboard": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <DashboardAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.accounts": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <AccountsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.account-master": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <AccountMasterAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.projects": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <ProjectsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.documents": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <DocumentsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.account-team": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <AccountTeamAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.people-team": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <PeopleTeamAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.intelligence-center": ({
    entitiesByKind,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <IntelligenceCenterAdapter
      entitiesByKind={entitiesByKind ?? {}}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.business-context": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <BusinessContextAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.strategic-account-success": ({
    entitiesByKind,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <StrategicAccountSuccessAdapter
      entitiesByKind={entitiesByKind ?? {}}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.company-growth": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <CompanyGrowthAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.value-streams": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <ValueStreamsAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.cs-accounts-hub": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <CsAccountsHubAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.cs-account-detail": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <CsAccountDetailAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
  "account-success.task-manager": ({
    entities,
    signals,
    provenance,
    selectedId,
    onSelect,
    now,
  }) => (
    <TaskManagerAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
};

export function DomainViewAdapter(props: DomainViewAdapterProps) {
  const Adapter = (DONOR_ADAPTER_COMPONENTS as Partial<Record<string, DonorAdapterComponent>>)[
    props.binding.receivingAdapter
  ];
  if (Adapter) return <Adapter {...props} />;

  return (
    <div
      role="status"
      aria-label="Donor adapter fallback"
      className="flex-1 overflow-y-auto"
    >
      <EditableDomainView
        domainId={props.binding.host || "workbench"}
        domainLabel={props.viewLabel || props.binding.host || "Workspace"}
        viewId={props.binding.viewKind}
        viewTitle={props.viewLabel || props.binding.viewKind}
        viewDescription="Clean operational workspace with structured context slots."
      />
    </div>
  );
}
