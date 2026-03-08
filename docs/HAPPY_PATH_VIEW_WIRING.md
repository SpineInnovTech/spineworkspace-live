# Happy Path View Wiring

> Maps happy paths to required views, placeholders, and implementation priority. ~65 placeholders remain; wire happy-path-critical views first.

---

## Happy Path → Required Views

| Happy Path | L2 View IDs | Required Views | Status |
|------------|-------------|----------------|--------|
| **RevOps** | personal-today, pending-review, decision-log | HubTodayView, PendingReviewView, DecisionLogView | ✅ Wired |
| **Customer Success** | cs-today, at-risk, cs-decisions | CSTodayView, CSAtRiskView, CSDecisionLogView | ✅ Wired |
| **Founder** | founder-today, founder-projects, founder-decisions | FounderTodayView, FounderProjectsView, FounderDecisionsView | ✅ Wired |
| **Sales** | sales-today, sales-queue, sales-decisions | SalesTodayView, SalesQueueView, SalesDecisionsView | ✅ Wired |
| **Marketing** | marketing-today, marketing-queue, marketing-decisions | MarketingTodayView, MarketingQueueView, MarketingDecisionsView | ✅ Wired |
| **Product & Engineering** | incident-ops, devops-queue, devops-decisions | ProductEngineeringTodayView, ProductEngineeringQueueView, ProductEngineeringDecisionsView | ✅ Wired |
| **Finance** | finance-today, strategy, finance-decisions | FinanceTodayView, FinanceStrategyView, FinanceDecisionsView | ✅ Wired |
| **Service** | service-today, service-queue, service-decisions | ServiceTodayView, ServiceQueueView, ServiceDecisionsView | ✅ Wired |
| **Procurement** | procurement-today, procurement-queue, procurement-decisions | ProcurementTodayView, ProcurementQueueView, ProcurementDecisionsView | ✅ Wired |
| **IT Admin** | it-today, it-queue, it-decisions | ItAdminTodayView, ItAdminQueueView, ItAdminDecisionsView | ✅ Wired |
| **Student / Teacher** | student-today, at-risk, student-decisions | StudentTeacherTodayView, atRisk, StudentTeacherDecisionsView | ✅ Wired |
| **BizOps** | bizops-today, bizops-queue, bizops-decisions | BizopsTodayView, BizopsQueueView, BizopsDecisionsView | ✅ Wired |

---

## Placeholder → Happy Path Mapping

### Priority 1: Happy-Path Critical (Wire First)

| Placeholder | Happy Path | Action |
|-------------|------------|--------|
| ChurnRiskView | CS | → CSAtRiskView (useL2Recommendations viewId=at-risk) |
| (new) CSDecisionLogView | CS | Create (useL2Decisions viewId=cs-decisions) |
| (new) FounderTodayView | Founder | Create or reuse HubTodayView with viewId=founder-today |
| (new) ProjectsView (Founder) | Founder | Create or wire existing ProjectsView with useL2Recommendations viewId=projects |
| (new) FounderDecisionsView | Founder | Create (useL2Decisions viewId=founder-decisions) |
| (new) WorkTodayView | Frontline IC | Create (useL2Insights viewId=work-today) |
| (new) MyQueueView | Frontline IC | Create (useL2Recommendations viewId=my-queue) |
| (new) MyDecisionsView | Frontline IC | Create (useL2Decisions viewId=my-decisions) |

### Priority 2: Supporting Views

| Placeholder | Happy Path | Notes |
|-------------|------------|-------|
| HealthScoresView | CS | ✅ Exists (platform-health-view) |
| RecommendationEngineView | Multiple | L2 recommendations UI pattern |
| FinancialReportsView | Finance | Finance happy path |
| RevenueAnalyticsView | Finance | Finance happy path |

### Priority 3: Remaining ~65 (Implement as Features Needed)

Grouped by domain; implement when feature is prioritized:

- **Admin (16):** TenantListView, UserManagementView, RoleManagementView, SystemHealthView, FeatureFlagsView, ApiKeysView, BillingOverviewView, UsageAnalyticsView, SecuritySettingsView, DataRetentionView, BackupRestoreView, IntegrationStatusView, NotificationSettingsView, ComplianceReportsView, SystemConfigurationView, PerformanceMetricsView
- **CRM (5):** CrmDashboardView, ActivitiesView, CampaignsView, ReportsView, TerritoriesView
- **Operations (3):** OperationsDashboardView, GoalsMilestonesView, IqHubView
- **Knowledge (5):** DocumentsView, FaqView, TrainingMaterialsView, KnowledgeSearchView, ContentLibraryView
- **Spine (7):** SpineDashboardView, DataSourcesView, DataFlowView, SchemaManagementView, DataQualityView, MasterDataView, DataLineageView
- **Intelligence (6):** IntelligenceDashboardView, SignalsView, PredictiveAnalyticsView, AnomalyDetectionView, TrendAnalysisView, RecommendationEngineView
- **Sales (6):** SalesHubView, ForecastingView, QuotasView, SalesReportsView, TerritoryManagementView, CompetitiveAnalysisView
- **CS (8):** CustomersView, ClientDetailView, HealthScoresView, ChurnRiskView, ExpansionOpportunitiesView, CustomerJourneyView, SupportTicketsView, OnboardingView
- **Marketing (7):** CampaignManagerView, LeadGenerationView, ContentMarketingView, SocialMediaView, EmailMarketingView, SeoSemView, MarketingAnalyticsView
- **Finance (5):** FinancialReportsView, BudgetManagementView, ExpenseTrackingView, RevenueAnalyticsView, ProfitLossView
- **Projects (3):** ProjectDetailView, ProjectPlanningView, ResourceAllocationView
- **System (5):** SystemDashboardView, ArchitectureView, MonitoringView, LogsView, AlertsView
- **Act (1):** ActDashboardView

---

## Implementation Phases

### Phase 1: CS Happy Path (This Sprint)

1. Create `CSAtRiskView` — useL2Recommendations(domain=CUSTOMER_SUCCESS, viewId=at-risk)
2. Create `CSDecisionLogView` — useL2Decisions(domain=CUSTOMER_SUCCESS, viewId=cs-decisions)
3. Add to account-success modules: `atRisk`, `decisionLog`
4. Add to content-router CUSTOMER_SUCCESS map
5. Add to workspace-config CUSTOMER_SUCCESS workNavigation

### Phase 2: Founder Happy Path

1. FounderTodayView — useL2Insights(viewId=founder-today) or extend HubTodayView
2. ProjectsView (Founder) — useL2Recommendations(viewId=projects)
3. FounderDecisionsView — useL2Decisions(viewId=founder-decisions)
4. Add to PERSONAL or new FOUNDER domain

### Phase 3: Frontline IC Happy Path

1. WorkTodayView — useL2Insights(viewId=work-today)
2. MyQueueView — useL2Recommendations(viewId=my-queue)
3. MyDecisionsView — useL2Decisions(viewId=my-decisions)
4. Add to WORK domain or role-aware routing

### Phase 4: Remaining Placeholders

Implement as features are prioritized; no blocking dependency on happy paths.

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [HAPPY_PATH_CUSTOMER_SUCCESS](./HAPPY_PATH_CUSTOMER_SUCCESS.md) | CS flow |
| [HAPPY_PATH_FOUNDER_OPERATOR](./HAPPY_PATH_FOUNDER_OPERATOR.md) | Founder flow |
| [HAPPY_PATH_FRONTLINE_IC](./HAPPY_PATH_FRONTLINE_IC.md) | Frontline IC flow |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
