# Content Routing Audit — L1ModuleContent Coverage

**Purpose:** Audit every nav item from CTX_MODULES against L1ModuleContent to ensure no 404s/blanks for in-scope routes. Update DESIGN_SOURCES_INTEGRATION.md as modules are completed.

**Source:** workspace-shell.tsx `CTX_MODULES` and l1-module-content.tsx routing logic.

---

## 1. All unique modules across contexts

From CTX_MODULES (all contexts combined):

| Module              | Explicit handler           | Fallback        | Status      | Notes                      |
| ------------------- | -------------------------- | --------------- | ----------- | -------------------------- |
| **Home**            | ✅ `<HomePage />`          | —               | **Covered** | Domain-specific dashboard  |
| **Accounts**        | ✅ `<AccountsView />`      | —               | **Covered** | Cross-domain accounts      |
| **Contacts**        | ✅ `<ContactsView />`      | —               | **Covered** | Cross-domain contacts      |
| **Tasks**           | ✅ `<TasksView />`         | —               | **Covered** | Cross-domain tasks         |
| **Calendar**        | ✅ `<CalendarView />`      | —               | **Covered** | Cross-domain calendar      |
| **Docs**            | ✅ `<DocsView />`          | —               | **Covered** | Cross-domain docs          |
| **Analytics**       | ✅ `<AnalyticsView />`     | —               | **Covered** | Cross-domain analytics     |
| **Projects**        | ✅ `<ProjectsView />`      | —               | **Covered** | Used by CS, PM, etc.       |
| **Meetings**        | ✅ `<MeetingsView />`      | —               | **Covered** | CS, Sales, etc.            |
| **Pipeline**        | ✅ `<PipelineView />`      | —               | **Covered** | Sales, RevOps              |
| **Deals**           | ✅ `<DealsView />`         | —               | **Covered** | Sales, RevOps              |
| **Forecasting**     | ✅ `<ForecastingView />`   | —               | **Covered** | Sales, RevOps              |
| **Activities**      | ✅ `<ActivitiesView />`    | —               | **Covered** | Sales                      |
| **Quotes**          | ✅ `<QuotesView />`        | —               | **Covered** | Sales                      |
| **Campaigns**       | ✅ `<CampaignsView />`     | —               | **Covered** | Marketing                  |
| **Email Studio**    | ✅ `<EmailStudioView />`   | —               | **Covered** | Marketing                  |
| **Social**          | ✅ `<SocialView />`        | —               | **Covered** | Marketing                  |
| **Attribution**     | ✅ `<AttributionView />`   | —               | **Covered** | Marketing                  |
| **Forms**           | ✅ `<FormsView />`         | —               | **Covered** | Marketing                  |
| **Blog**            | ✅ `<BlogView />`          | —               | **Covered** | Marketing, Website         |
| **SEO**             | ✅ `<SeoView />`           | —               | **Covered** | Marketing, Website         |
| **Pages**           | ✅ `<PagesView />`         | —               | **Covered** | Marketing, Website         |
| **Media Library**   | ✅ `<MediaView />`         | —               | **Covered** | Marketing, Website         |
| **Theme**           | ✅ `<ThemeView />`         | —               | **Covered** | Marketing, Website         |
| **Website**         | ✅ `<WebsiteDashboard />`  | —               | **Covered** | Marketing                  |
| **Triage**          | ✅ `<TriageView />`        | —               | **Covered** | Support, BizOps            |
| **Knowledge Space** | ✅ `<PlaceholderView />`   | ✅ CardGridView | **Covered** | Support, PM, Tech, Product |
| **Team**            | ✅ `<UserManagement />`    | —               | **Covered** | HR, BizOps                 |
| **Workflows**       | ✅ `<WorkflowsView />`     | —               | **Covered** | Multiple domains           |
| **Risks**           | ✅ `<OpsAnalyticsView />`  | —               | **Covered** | CS (context-specific)      |
| **Expansion**       | ✅ `<ForecastingView />`   | —               | **Covered** | CS (context-specific)      |
| **Notes**           | —                          | ✅ CardGridView | **Covered** | BizOps fallback            |
| **RBAC**            | ✅ `<RBACManager />`       | —               | **Covered** | BizOps                     |
| **Approvals**       | ✅ `<GovernanceView />`    | —               | **Covered** | Finance, Legal, BizOps     |
| **Admin**           | ✅ `<TenantManager />`     | —               | **Covered** | BizOps                     |
| **AR/AP**           | ✅ `<ArApView />`          | —               | **Covered** | Finance                    |
| **Integrations**    | ✅ `<IntegrationsHub />`   | —               | **Covered** | System                     |
| **AI Chat**         | ✅ `<AIChat />`            | —               | **Covered** | System                     |
| **Settings**        | ✅ `<SettingsPage />`      | —               | **Covered** | System                     |
| **Subscriptions**   | ✅ `<SubscriptionsPage />` | —               | **Covered** | System                     |
| **Profile**         | ✅ `<ProfilePage />`       | —               | **Covered** | System                     |

---

## 2. Coverage verification

**Result:** ✅ All modules have coverage

- **Explicit handlers:** 33 modules have dedicated view components
- **CardGridView fallback:** 1 module ("Notes") uses the fallback
- **Context-specific:** 2 modules ("Risks", "Expansion") use context-specific views

**No gaps found.** Every module in CTX_MODULES is handled by either:

1. A specific view component (most common)
2. Context-specific mapping (`Expansion` → `ForecastingView`, `Risks` → `OpsAnalyticsView`)
3. CardGridView fallback (graceful degradation with search/filter UI)

---

## 3. Department status by real/stub modules

| CTX                  | Department       | Real modules                                                                                                                                    | Stub/fallback modules                                        | Status      |
| -------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------- |
| **CTX_CS**           | Customer Success | Home, Accounts, Contacts, Meetings, Projects, Analytics, Tasks, Calendar, Docs                                                                  | Risks (→ OpsAnalytics), Expansion (→ Forecasting), Workflows | **Partial** |
| **CTX_SALES**        | Sales            | Home, Pipeline, Deals, Accounts, Contacts, Forecasting, Activities, Quotes, Meetings, Tasks, Calendar, Docs, Analytics                          | —                                                            | **Partial** |
| **CTX_MARKETING**    | Marketing        | Home, Campaigns, Email Studio, Social, Attribution, Forms, Blog, SEO, Pages, Media Library, Theme, Website, Analytics, Contacts, Docs, Calendar | —                                                            | **Partial** |
| **CTX_REVOPS**       | RevOps           | Home, Pipeline, Deals, Accounts, Analytics, Workflows                                                                                           | —                                                            | **Partial** |
| **CTX_FINANCE**      | Finance          | Home, Approvals (→ GovernanceView), AR/AP, Accounts, Docs, Analytics                                                                            | —                                                            | **Partial** |
| **CTX_BIZOPS**       | BizOps           | Most modules (cross-domain access), RBAC, Approvals, Admin                                                                                      | Notes (→ CardGrid)                                           | **Partial** |
| **CTX_SUPPORT**      | Support          | Home, Triage, Accounts, Contacts, Tasks, Calendar, Analytics                                                                                    | Knowledge Space (→ Placeholder/CardGrid)                     | **Stub**    |
| **CTX_TECH**         | Engineering      | Home, Projects, Tasks, Docs, Analytics, Workflows                                                                                               | Knowledge Space (→ Placeholder/CardGrid)                     | **Stub**    |
| **CTX_PM**           | Product          | Home, Projects, Tasks, Docs, Meetings, Calendar, Analytics, Workflows                                                                           | Knowledge Space (→ Placeholder/CardGrid)                     | **Stub**    |
| **CTX_HR**           | HR               | Home, Team (→ UserManagement), Tasks, Docs, Meetings, Analytics                                                                                 | —                                                            | **Stub**    |
| **CTX_LEGAL**        | Legal            | Home, Docs, Tasks, Analytics, Approvals (→ GovernanceView)                                                                                      | —                                                            | **Stub**    |
| **CTX_PRODUCT**      | Product          | Home, Projects, Tasks, Docs, Analytics                                                                                                          | Knowledge Space (→ Placeholder/CardGrid)                     | **Stub**    |
| **CTX_SUPPLY_CHAIN** | Supply Chain     | Home, Accounts, Tasks, Analytics                                                                                                                | —                                                            | **Stub**    |
| **CTX_SERVICE_OPS**  | Service Ops      | Home, Accounts, Tasks, Analytics, Workflows                                                                                                     | —                                                            | **Stub**    |
| **CTX_EXECUTIVE**    | Executive        | Home, Analytics, Accounts, Docs                                                                                                                 | —                                                            | **Stub**    |

---

## 4. Next steps for completing departments

### 4.1 Priority: Complete Partial departments (5)

| Department           | Missing real modules                               | Action needed                                        |
| -------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| **Customer Success** | Success plans, risk management, expansion planning | Add SuccessPlansView, dedicated risk/expansion views |
| **Sales**            | No gaps                                            | Connect to real Spine data (currently mock)          |
| **Marketing**        | No gaps                                            | Connect to real Spine data (currently mock)          |
| **RevOps**           | No gaps                                            | Connect to real Spine data (currently mock)          |
| **Finance**          | Invoice approvals                                  | Wire InvoiceApprovalsView to real Spine data         |

### 4.2 Upgrade: Stub → Partial departments (7)

For each stub department:

1. **Add domain-specific modules** (beyond generic Home/Tasks/Docs/Analytics)
2. **Replace Knowledge Space placeholders** with real views
3. **Update ContentRouter** if needed
4. **Update DESIGN_SOURCES_INTEGRATION.md** status

| Department       | Suggested domain-specific modules                         |
| ---------------- | --------------------------------------------------------- |
| **Support**      | Ticket queue, SLA dashboard, escalation workflows         |
| **Engineering**  | Sprint planning, deployment tracking, incident management |
| **Product**      | Feature roadmap, user research, A/B test results          |
| **HR**           | Employee directory, performance reviews, onboarding       |
| **Legal**        | Contract management, compliance tracking, legal requests  |
| **Supply Chain** | Inventory management, vendor relationships, procurement   |
| **Service Ops**  | Service health, SLA monitoring, ops runbooks              |

---

## 5. Action items

1. **Update DESIGN_SOURCES_INTEGRATION.md** — Mark content routing as "Wired" for current state
2. **Add domain-specific modules** for stub departments (when prioritized)
3. **Connect Partial departments to real Spine data** (high priority)
4. **Document completion** in WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md

---

**Conclusion:** No routing gaps exist. All CTX_MODULES are covered by explicit views or CardGridView fallback. Focus should be on connecting existing views to real Spine data rather than building new routing.
