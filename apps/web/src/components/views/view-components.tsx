/**
 * View Components Registry
 * Maps component names from VIEW_REGISTRY to actual React components
 * Day 4: UI Polish + Integration
 */

// Core Views (Implemented)
export { default as TodayView } from "./TodayView";
export { default as Entity360View } from "./Entity360View";
export { default as ActHistoryView } from "./ActHistoryView";
export { default as AuditLogsView } from "./AuditLogsView";

// ─── Wired implementations (real views from separate files) ──────────────────

// Operations domain
export { PipelineView } from "./pipeline-view";
export { IntegrationsView } from "./integrations-view";
export { ContextView } from "./context-view";
export { SessionsView } from "./sessions-view";
export { ProjectsView } from "./projects-view";
export { KnowledgeView as KnowledgeBaseView } from "./knowledge-view";
export { KnowledgeDashboard as KnowledgeDashboardView } from "./knowledge-dashboard";
export { GovernDashboard as GovernDashboardView } from "./govern-dashboard";

// Sales domain (subdirectory implementations)
export { default as SalesDashboardView } from "./sales/today-view";
export { default as DealsView } from "./sales/deals-view";
export { default as ContactsView } from "./sales/contacts-view";
export { default as AccountsView } from "./sales/accounts-view";
export { default as LeadsView } from "./sales/leads-view";
export { default as OpportunitiesView } from "./sales/pipeline-view";
export { default as InsightsView } from "./sales/insights-view";
export { default as SituationsView } from "./sales/situations-view";
export { default as TasksView } from "./sales/tasks-view";

// Admin domain (subdirectory — named exports)
export { RolesView as AdminDashboardView } from "./admin/index";

// Customer Success domain
export { CSTodayView as CsDashboardView } from "./cs/index";

// Finance domain
export { FinanceTodayView as FinanceDashboardView } from "./finance/index";

// Marketing domain
export { MarketingTodayView as MarketingDashboardView } from "./marketing/index";

// Projects domain (subdirectory)
export { ProjectsTodayView as ProjectsDashboardView } from "./projects/index";

// ─── Remaining placeholders (implement as needed) ────────────────────────────

const ComponentNotImplemented = ({ componentName }: { componentName: string }) => (
  <div className="flex items-center justify-center min-h-[400px] p-4">
    <div className="text-center">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Component Not Implemented</h3>
      <p className="text-sm text-gray-600">
        The component "{componentName}" is not implemented yet.
      </p>
    </div>
  </div>
);

// Admin - remaining
export const TenantListView = () => <ComponentNotImplemented componentName="TenantListView" />;
export const TenantDetailView = () => <ComponentNotImplemented componentName="TenantDetailView" />;
export const UserManagementView = () => (
  <ComponentNotImplemented componentName="UserManagementView" />
);
export const RoleManagementView = () => (
  <ComponentNotImplemented componentName="RoleManagementView" />
);
export const SystemHealthView = () => <ComponentNotImplemented componentName="SystemHealthView" />;
export const FeatureFlagsView = () => <ComponentNotImplemented componentName="FeatureFlagsView" />;
export const ApiKeysView = () => <ComponentNotImplemented componentName="ApiKeysView" />;
export const BillingOverviewView = () => (
  <ComponentNotImplemented componentName="BillingOverviewView" />
);
export const UsageAnalyticsView = () => (
  <ComponentNotImplemented componentName="UsageAnalyticsView" />
);
export const SecuritySettingsView = () => (
  <ComponentNotImplemented componentName="SecuritySettingsView" />
);
export const DataRetentionView = () => (
  <ComponentNotImplemented componentName="DataRetentionView" />
);
export const BackupRestoreView = () => (
  <ComponentNotImplemented componentName="BackupRestoreView" />
);
export const IntegrationStatusView = () => (
  <ComponentNotImplemented componentName="IntegrationStatusView" />
);
export const NotificationSettingsView = () => (
  <ComponentNotImplemented componentName="NotificationSettingsView" />
);
export const ComplianceReportsView = () => (
  <ComponentNotImplemented componentName="ComplianceReportsView" />
);
export const SystemConfigurationView = () => (
  <ComponentNotImplemented componentName="SystemConfigurationView" />
);
export const PerformanceMetricsView = () => (
  <ComponentNotImplemented componentName="PerformanceMetricsView" />
);

// CRM - remaining
export const CrmDashboardView = () => <ComponentNotImplemented componentName="CrmDashboardView" />;
export const ActivitiesView = () => <ComponentNotImplemented componentName="ActivitiesView" />;
export const CampaignsView = () => <ComponentNotImplemented componentName="CampaignsView" />;
export const ReportsView = () => <ComponentNotImplemented componentName="ReportsView" />;
export const TerritoriesView = () => <ComponentNotImplemented componentName="TerritoriesView" />;

// Operations - remaining
export const OperationsDashboardView = () => (
  <ComponentNotImplemented componentName="OperationsDashboardView" />
);
export const GoalsMilestonesView = () => (
  <ComponentNotImplemented componentName="GoalsMilestonesView" />
);
export const IqHubView = () => <ComponentNotImplemented componentName="IqHubView" />;

// Knowledge - remaining
export const DocumentsView = () => <ComponentNotImplemented componentName="DocumentsView" />;
export const FaqView = () => <ComponentNotImplemented componentName="FaqView" />;
export const TrainingMaterialsView = () => (
  <ComponentNotImplemented componentName="TrainingMaterialsView" />
);
export const KnowledgeSearchView = () => (
  <ComponentNotImplemented componentName="KnowledgeSearchView" />
);
export const ContentLibraryView = () => (
  <ComponentNotImplemented componentName="ContentLibraryView" />
);

// Spine/SSOT - remaining
export const SpineDashboardView = () => (
  <ComponentNotImplemented componentName="SpineDashboardView" />
);
export const DataSourcesView = () => <ComponentNotImplemented componentName="DataSourcesView" />;
export const DataFlowView = () => <ComponentNotImplemented componentName="DataFlowView" />;
export const SchemaManagementView = () => (
  <ComponentNotImplemented componentName="SchemaManagementView" />
);
export const DataQualityView = () => <ComponentNotImplemented componentName="DataQualityView" />;
export const MasterDataView = () => <ComponentNotImplemented componentName="MasterDataView" />;
export const DataLineageView = () => <ComponentNotImplemented componentName="DataLineageView" />;

// Intelligence - remaining
export const IntelligenceDashboardView = () => (
  <ComponentNotImplemented componentName="IntelligenceDashboardView" />
);
export const SignalsView = () => <ComponentNotImplemented componentName="SignalsView" />;
export const PredictiveAnalyticsView = () => (
  <ComponentNotImplemented componentName="PredictiveAnalyticsView" />
);
export const AnomalyDetectionView = () => (
  <ComponentNotImplemented componentName="AnomalyDetectionView" />
);
export const TrendAnalysisView = () => (
  <ComponentNotImplemented componentName="TrendAnalysisView" />
);
export const RecommendationEngineView = () => (
  <ComponentNotImplemented componentName="RecommendationEngineView" />
);

// Sales - remaining
export const SalesHubView = () => <ComponentNotImplemented componentName="SalesHubView" />;
export const ForecastingView = () => <ComponentNotImplemented componentName="ForecastingView" />;
export const QuotasView = () => <ComponentNotImplemented componentName="QuotasView" />;
export const SalesReportsView = () => <ComponentNotImplemented componentName="SalesReportsView" />;
export const TerritoryManagementView = () => (
  <ComponentNotImplemented componentName="TerritoryManagementView" />
);
export const CompetitiveAnalysisView = () => (
  <ComponentNotImplemented componentName="CompetitiveAnalysisView" />
);

// Customer Success - remaining
export const CustomersView = () => <ComponentNotImplemented componentName="CustomersView" />;
export const ClientDetailView = () => <ComponentNotImplemented componentName="ClientDetailView" />;
export const HealthScoresView = () => <ComponentNotImplemented componentName="HealthScoresView" />;
export const ChurnRiskView = () => <ComponentNotImplemented componentName="ChurnRiskView" />;
export const ExpansionOpportunitiesView = () => (
  <ComponentNotImplemented componentName="ExpansionOpportunitiesView" />
);
export const CustomerJourneyView = () => (
  <ComponentNotImplemented componentName="CustomerJourneyView" />
);
export const SupportTicketsView = () => (
  <ComponentNotImplemented componentName="SupportTicketsView" />
);
export const OnboardingView = () => <ComponentNotImplemented componentName="OnboardingView" />;

// Marketing - remaining
export const CampaignManagerView = () => (
  <ComponentNotImplemented componentName="CampaignManagerView" />
);
export const LeadGenerationView = () => (
  <ComponentNotImplemented componentName="LeadGenerationView" />
);
export const ContentMarketingView = () => (
  <ComponentNotImplemented componentName="ContentMarketingView" />
);
export const SocialMediaView = () => <ComponentNotImplemented componentName="SocialMediaView" />;
export const EmailMarketingView = () => (
  <ComponentNotImplemented componentName="EmailMarketingView" />
);
export const SeoSemView = () => <ComponentNotImplemented componentName="SeoSemView" />;
export const MarketingAnalyticsView = () => (
  <ComponentNotImplemented componentName="MarketingAnalyticsView" />
);

// Finance - remaining
export const FinancialReportsView = () => (
  <ComponentNotImplemented componentName="FinancialReportsView" />
);
export const BudgetManagementView = () => (
  <ComponentNotImplemented componentName="BudgetManagementView" />
);
export const ExpenseTrackingView = () => (
  <ComponentNotImplemented componentName="ExpenseTrackingView" />
);
export const RevenueAnalyticsView = () => (
  <ComponentNotImplemented componentName="RevenueAnalyticsView" />
);
export const ProfitLossView = () => <ComponentNotImplemented componentName="ProfitLossView" />;

// Projects - remaining
export const ProjectDetailView = () => (
  <ComponentNotImplemented componentName="ProjectDetailView" />
);
export const ProjectPlanningView = () => (
  <ComponentNotImplemented componentName="ProjectPlanningView" />
);
export const ResourceAllocationView = () => (
  <ComponentNotImplemented componentName="ResourceAllocationView" />
);

// System - remaining
export const SystemDashboardView = () => (
  <ComponentNotImplemented componentName="SystemDashboardView" />
);
export const ArchitectureView = () => <ComponentNotImplemented componentName="ArchitectureView" />;
export const MonitoringView = () => <ComponentNotImplemented componentName="MonitoringView" />;
export const LogsView = () => <ComponentNotImplemented componentName="LogsView" />;
export const AlertsView = () => <ComponentNotImplemented componentName="AlertsView" />;

// Act - remaining
export const ActDashboardView = () => <ComponentNotImplemented componentName="ActDashboardView" />;
