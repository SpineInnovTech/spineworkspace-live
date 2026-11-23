# Workbench Master Registry — generated appendix

**Class:** Alignment (generated). **Do not edit by hand.** Regenerate with `pnpm exec tsx scripts/docs/generate-workbench-master-registry.ts`.

**Describes commit:** `106d59ad83ae0f0ab76067d39735e8ef80e134bd` (docs/canonical-reconciliation-2026-11-15) · **Generated:** 2026-11-15 · **Shell IA:** `domain-shell-ia.v2-full-parity`

Governing document: [`../43-WORKBENCH-MASTER-REGISTRY.md`](../43-WORKBENCH-MASTER-REGISTRY.md).

## Status rules

- **iaRegistration:** Verified = present in DOMAIN_SHELL_WORK_MENUS (asserted by domain-shell-ia.test.ts).
- **componentWiring:** Partial = a projection-registry view manifest and/or a dedicated L1 component exists; data binding unproven. Disconnected = registered route renders the blank-first shell with neither.
- **runtimeData:** Not Assessed = no runtime evidence collected by this generator.

## Counts

```json
{
  "shellDomains": 13,
  "domainViewRows": 481,
  "byTier": {
    "My Work": 298,
    "My Team": 65,
    "My Organization": 53,
    "Domain Canvas": 65
  },
  "byWiring": {
    "Partial": 228,
    "Disconnected": 253
  },
  "sharedShellItems": 68,
  "sharedRouteMissing": 0,
  "roles": 12,
  "twinFacets": 17,
  "workbenchModes": 8,
  "sharedCanvasBlueprints": 12
}
```

## Business-domain taxonomy (proposed — D-01)

| Business domain | Shell id(s) | Note |
| --- | --- | --- |
| Executive & Strategy | founderops | founderops is labelled 'Founder & Business Ops'. |
| Sales & Pipeline | sales |  |
| Revenue Operations | revops |  |
| Customer Success | account-success, technical-account-success | Account Success and Technical Account Success are the first-priority specialized workflows. |
| Customer Support | support |  |
| Marketing & Demand Generation | marketing, content | content is a marketing sub-domain shell. |
| Finance & Billing | finance |  |
| Operations & Process | service, founderops | No dedicated shell id. service = professional-services delivery; business-operations views live in founderops. Gap G-47. |
| Product & Adoption | productengineering | Shares the productengineering shell with Engineering & Delivery. Gap G-47. |
| Engineering & Delivery | productengineering | Shares the productengineering shell with Product & Adoption. Gap G-47. |
| People & Talent | humanresources |  |
| Legal & Compliance | legal |  |
| Platform & Administration | — | Not a Work-domain shell by design: served by the shared Platform/Administration nav and apps/platform (Platform Console). |

## Roles (roles.ts)

| Role | Label | spineProjection | Resolved shell | Mapping | Modules | Default grant |
| --- | --- | --- | --- | --- | --- | --- |
| business-operations | Business Operations | bizops | founderops | Alias (Disconnected key) | 21 | business-ops |
| customer-success | Customer Success | cs | account-success | Alias (Disconnected key) | 16 | business-ops |
| finance | Finance | finance | finance | Direct | 10 | business-ops |
| founder | Founder (Customer Zero) | founder | founderops | Alias (Disconnected key) | 25 | admin |
| human-resources | Human Resources | hr | humanresources | Alias (Disconnected key) | 12 | business-ops |
| legal | Legal | legal | legal | Direct | 10 | business-ops |
| marketing | Marketing | marketing | marketing | Direct | 11 | business-ops |
| personal | Personal | personal | personal (not a canonical shell id) | Non-domain projection | 10 | developer |
| project-management | Project Management | pm | service | Alias (Disconnected key) | 14 | business-ops |
| sales | Sales | sales | sales | Direct | 15 | sales |
| support | Support | support | support | Direct | 13 | business-ops |
| technology | Technology | tech | productengineering | Alias (Disconnected key) | 12 | business-ops |

## Shared Human Workbench shell (SHARED_SHELL_NAV)

| Group | Item | Route | Route file |
| --- | --- | --- | --- |
| home | Home | /workspace/home | Verified |
| recents | Inbox | /workspace/inbox | Verified |
| recents | Tasks | /workspace/tasks | Verified |
| recents | My Queue | /workspace/queue | Verified |
| recents | Approvals | /workspace/approvals | Verified |
| recents | Notifications | /workspace/notifications | Verified |
| recents | Recent Work | /workspace/recent-work | Verified |
| recents | Favorites | /workspace/favorites | Verified |
| communications | Activity Feed | /workspace/communications/activity | Verified |
| communications | Email | /workspace/communications/email | Verified |
| communications | Calendar | /workspace/communications/calendar | Verified |
| communications | Meetings | /workspace/communications/meetings | Verified |
| communications | Chat | /workspace/communications/chat | Verified |
| communications | Calls | /workspace/communications/calls | Verified |
| communications | Documents Shared | /workspace/communications/documents | Verified |
| personal | Notes | /workspace/personal/notes | Verified |
| personal | Knowledge Base | /workspace/personal/knowledge | Verified |
| personal | Brainstorming Sessions | /workspace/personal/brainstorming | Verified |
| personal | Activity | /workspace/personal/activity | Verified |
| twin | Agents | /workspace/twin | Verified |
| twin | AI Models | /workspace/twin | Verified |
| twin | Knowledge | /workspace/twin | Verified |
| twin | Connected | /workspace/twin | Verified |
| twin | MCP | /workspace/twin | Verified |
| twin | Workflows | /workspace/twin | Verified |
| twin | Automation | /workspace/twin | Verified |
| twin | Memory | /workspace/twin | Verified |
| twin | Continuity | /workspace/twin | Verified |
| twin | Capability | /workspace/twin | Verified |
| twin | Governance | /workspace/twin | Verified |
| twin | API Keys | /workspace/twin | Verified |
| twin | Skills | /workspace/twin | Verified |
| twin | Plugins | /workspace/twin | Verified |
| twin | Proposals | /workspace/twin | Verified |
| twin | Executions | /workspace/twin | Verified |
| twin | Handoff | /workspace/twin | Verified |
| platform | Integrations Manager | /workspace/platform | Verified |
| platform | Connector Marketplace | /workspace/platform | Verified |
| platform | Activation Hub | /workspace/platform | Verified |
| platform | Capability Manager | /workspace/platform | Verified |
| platform | Pipelines | /workspace/platform | Verified |
| platform | Observability | /workspace/platform | Verified |
| administration | Organizations | /admin | Verified |
| administration | Users | /admin | Verified |
| administration | Roles | /admin | Verified |
| administration | Permissions | /admin | Verified |
| administration | Audit | /admin | Verified |
| administration | Billing | /admin | Verified |
| administration | Deployments | /admin | Verified |
| administration | Security | /admin | Verified |
| profile | My Profile | /workspace/profile | Verified |
| profile | Preferences | /workspace/profile | Verified |
| profile | Notifications | /workspace/profile | Verified |
| profile | Security & Sessions | /workspace/profile | Verified |
| profile | Personal AI & Memory Preferences | /workspace/profile | Verified |
| profile | Connected Accounts | /workspace/profile | Verified |
| profile | Plan & Usage | /workspace/profile | Verified |
| profile | Help & Support | /workspace/profile | Verified |
| profile | Sign Out | /workspace/profile | Verified |
| settings | My Profile | /workspace/settings | Verified |
| settings | Preferences | /workspace/settings | Verified |
| settings | Notifications | /workspace/settings | Verified |
| settings | Security & Sessions | /workspace/settings | Verified |
| settings | Personal AI & Memory Preferences | /workspace/settings | Verified |
| settings | Connected Accounts | /workspace/settings | Verified |
| settings | Plan & Usage | /workspace/settings | Verified |
| settings | Help & Support | /workspace/settings | Verified |
| settings | Keyboard shortcuts | /workspace/settings | Verified |

## Domain views

`*` after an action id = `requiresApproval: true` in the projection manifest.

### account-success — Customer Success

Roles: customer-success. Twin context: Account Twin; Customer Intelligence Agent; Renewal Risk Agent; Onboarding & Adoption Agent; Success Plan Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (account-success/dashboard → AccountSuccessDashboard) | dashboard | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | cs-today | CS Today | Dedicated L1 (account-success/cs-today → CSTodayView) | dashboard | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | csm-accounts-hub | CSM Accounts Hub | Dedicated L1 (account-success/csm-accounts-hub → CSMAccountsHub) | table | account | — | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | intelligence-center | Intelligence Center | Dedicated L1 (account-success/intelligence-center → IntelligenceCenter) | dashboard | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | accounts | Accounts | Dedicated L1 (account-success/accounts → CSAccountsView) | table | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | account-master | Account Master | Dedicated L1 (account-success/account-master → AccountMasterView) | table | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | contacts | Contacts | Dedicated L1 (account-success/contacts → ContactsView) | table | contact | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | customer-onboarding | Customer Onboarding & Implementation | Generic projection view | board | success_plan | — | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | adoption-usage | Adoption & Usage | Blank-first shell surface | — | — | — | cs.*, sales.*, analytics.health-score | Disconnected | Not Assessed |
| My Work | executive-business-reviews | Executive Business Reviews (QBR) | Blank-first shell surface | — | — | — | cs.*, sales.*, analytics.health-score | Disconnected | Not Assessed |
| My Work | account-health | Account Health | Dedicated L1 (account-success/account-health → AccountHealthView) | dashboard | health_score | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | at-risk | At Risk | Dedicated L1 (account-success/at-risk → CSAtRiskView) | table | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | risk-matrix | Risk Matrix | Dedicated L1 (account-success/risk-matrix → RiskMatrixView) | dashboard | risk | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | risk-register | Risk Register | Dedicated L1 (account-success/risk-register → RiskRegisterView) | table | risk | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | platform-health | Platform Health | Dedicated L1 (account-success/platform-health → PlatformHealthView) | dashboard | integration_health | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | engagement-log | Engagement Log | Dedicated L1 (account-success/engagement-log → EngagementLogView) | feed | engagement | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | initiatives | Initiatives | Dedicated L1 (account-success/initiatives → InitiativesView) | board | initiative | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | business-context | Business Context | Dedicated L1 (account-success/business-context → BusinessContextView) | canvas | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | projects | Projects | Dedicated L1 (account-success/projects → ProjectsView) | board | project | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | tasks | Tasks | Dedicated L1 (account-success/tasks → TasksView) | table | task | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | task-manager | Task Manager | Dedicated L1 (account-success/task-manager → TaskManagerView) | table | task | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | value-streams | Value Streams | Dedicated L1 (account-success/value-streams → ValueStreamsView) | dashboard | value_stream | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | insights | Insights | Dedicated L1 (account-success/insights → InsightsView) | feed | insight | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Work | company-growth | Company Growth | Dedicated L1 (account-success/company-growth → CompanyGrowthView) | dashboard | growth_metric | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Team | account-master | Account Master | Dedicated L1 (account-success/account-master → AccountMasterView) | table | account | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Team | account-team | Account Team | Dedicated L1 (account-success/account-team → AccountTeamView) | table | team_member | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Team | people-team | People & Team | Dedicated L1 (account-success/people-team → PeopleTeamView) | table | team_member | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Team | renewals | Renewals | Dedicated L1 (account-success/renewals → RenewalsView) | table | renewal | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Team | success-plans | Success Plans | Dedicated L1 (account-success/success-plans → SuccessPlansView) | canvas | success_plan | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Organization | strategic-objectives | Strategic Objectives | Dedicated L1 (account-success/strategic-objectives → StrategicObjectivesView) | canvas | objective | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Organization | stakeholder-outcomes | Stakeholder Outcomes | Dedicated L1 (account-success/stakeholder-outcomes → StakeholderOutcomesView) | table | outcome | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Organization | company-growth | Company Growth | Dedicated L1 (account-success/company-growth → CompanyGrowthView) | dashboard | growth_metric | open, create, propose | cs.*, sales.*, analytics.health-score | Partial | Not Assessed |
| My Organization | retention-analytics | Retention & NRR Cohorts | Blank-first shell surface | — | — | — | cs.*, sales.*, analytics.health-score | Disconnected | Not Assessed |
| Domain Canvas | account-360-canvas | Account 360 Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | customer-health-canvas | Customer Health Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | renewal-playbook-canvas | Renewal Playbook Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | joint-success-plan-canvas | Joint Success Plan Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | customer-journey-canvas | Customer Journey Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### technical-account-success — Customer Success

Roles: — (no role maps to this shell). Twin context: Technical Twin; Architecture Readiness Agent; Integration & API Health Agent; Technical Escalation Agent; POC & Migration Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (technical-account-success/dashboard → TechnicalAccountWorkbench) | dashboard | account | open, create, propose | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | tas-today | TAS Today | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | technical-accounts-hub | Technical Accounts Hub | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | intelligence-center | Technical Intelligence Center | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | accounts | Accounts | Dedicated L1 (technical-account-success/accounts → TacAccountsView) | table | account | open, create, propose | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | account-master | Account Master | Dedicated L1 (technical-account-success/account-master → AccountMasterView) | table | account_master | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | technical-account-360 | Technical Account 360 | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | solution-architecture | Solution Architecture | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | integration-landscape | Integration Landscape | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | api-portfolio | API Portfolio & Webhooks | Dedicated L1 (technical-account-success/api-portfolio → ApiPortfolioView) | table | api_portfolio | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | capability-assessment | Capability Assessment | Dedicated L1 (technical-account-success/capability-assessment → CapabilitiesView) | table | capability_assessment | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | platform-health | Platform Health | Dedicated L1 (technical-account-success/platform-health → PlatformHealthView) | dashboard | platform_health | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | technical-health-checks | Technical Health Checks | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | escalations | Escalations | Dedicated L1 (technical-account-success/escalations → TacEscalationsView) | table | escalation | open, create, propose | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | risk-matrix | Risk Matrix | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | risk-register | Technical Debt & Risk Register | Dedicated L1 (technical-account-success/risk-register → RiskRegisterView) | table | risk_register | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | poc-pilots | Proof of Concept & Pilots | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | architecture-reviews | Architecture Reviews & Decisions | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Work | engagement-log | Engagement Log | Dedicated L1 (technical-account-success/engagement-log → EngagementLogView) | table | engagement_log | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | initiatives | Initiatives | Dedicated L1 (technical-account-success/initiatives → InitiativesView) | board | initiatives | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | business-context | Business Context | Dedicated L1 (technical-account-success/business-context → BusinessContextView) | table | business_context | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | tasks | Tasks & Milestones | Dedicated L1 (technical-account-success/tasks → TaskManagerView) | table | task | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Work | value-streams | Value Streams & Insights | Dedicated L1 (technical-account-success/value-streams → ValueStreamsView) | table | value_streams | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Team | account-master | Account Master | Dedicated L1 (technical-account-success/account-master → AccountMasterView) | table | account_master | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Team | account-team | Technical Account Team | Dedicated L1 (technical-account-success/account-team → AccountTeamView) | table | account_team | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Team | escalations | Escalations Queue | Dedicated L1 (technical-account-success/escalations → TacEscalationsView) | table | escalation | open, create, propose | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Team | success-plans | Technical Success Plans | Dedicated L1 (technical-account-success/success-plans → SuccessPlansView) | table | success_plans | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Team | architecture-reviews | Architecture Review Board | Blank-first shell surface | — | — | — | engineering.*, cs.*, connectors.* | Disconnected | Not Assessed |
| My Organization | strategic-objectives | Strategic Objectives | Dedicated L1 (technical-account-success/strategic-objectives → StrategicObjectivesView) | board | strategic_objectives | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Organization | stakeholder-outcomes | Stakeholder Outcomes | Dedicated L1 (technical-account-success/stakeholder-outcomes → StakeholderOutcomesView) | table | stakeholder_outcomes | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Organization | platform-health | Platform Reliability Posture | Dedicated L1 (technical-account-success/platform-health → PlatformHealthView) | dashboard | platform_health | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| My Organization | api-portfolio | API & Integration Adoption | Dedicated L1 (technical-account-success/api-portfolio → ApiPortfolioView) | table | api_portfolio | — | engineering.*, cs.*, connectors.* | Partial | Not Assessed |
| Domain Canvas | technical-account-360-canvas | Technical Account 360 Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | solution-architecture-canvas | Solution Architecture Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | integration-topology-canvas | Integration Topology Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | escalation-rca-canvas | Escalation & RCA Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | technical-adoption-roadmap-canvas | Technical Adoption Roadmap Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### sales — Sales & Pipeline

Roles: sales. Twin context: Sales Twin; Prospecting Agent; Account Research Agent; Deal Analysis Agent; Sales Follow-Up Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (sales/dashboard → SalesOpsDashboard) | dashboard | pipeline_metric | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | sales-today | Sales Today | Dedicated L1 (sales/sales-today → SalesOpsDashboard) | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | sales-hub | Sales Hub | Dedicated L1 (salesops/sales-hub → SalesHubView) | dashboard | Sales Context | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | deal-intelligence | Deal Intelligence Center | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Work | pipeline | Pipeline | Dedicated L1 (sales/pipeline → PipelineView) | board | opportunity | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | deals | Deals | Dedicated L1 (sales/deals → DealsView) | table | deal | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | opportunities | Opportunities | Dedicated L1 (salesops/pipeline → PipelineView) | board | opportunity | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | leads | Leads & Qualification | Dedicated L1 (sales/leads → SalesLeadsView) | table | lead | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | prospecting | Prospecting | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Work | accounts | Accounts | Dedicated L1 (salesops/clients → ClientsView) | table | account | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | clients | Clients | Dedicated L1 (salesops/clients → ClientsView) | table | account | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | client-detail | Client 360 | Dedicated L1 (salesops/client-detail → ClientDetailView) | canvas | account | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | contacts | Contacts | Dedicated L1 (sales/contacts → ContactsView) | table | contact | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | stakeholders | Stakeholders & Buying Committee | Dedicated L1 (sales/stakeholders → StakeholdersView) | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | account-plans | Account Plans | Dedicated L1 (sales/account-plans → AccountPlansView) | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | sequences | Sales Sequences | Dedicated L1 (salesops/sequences → SequencesView) | table | sequence | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | activities | Activities | Dedicated L1 (sales/activities → ActivitiesView) | feed | activity | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | meetings | Meetings | Dedicated L1 (sales/meetings → MeetingsView) | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | quotes | Quotes & Proposals | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Work | pricing-discounts | Pricing & Discounts | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Work | contracts | Contracts & Negotiations | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Work | risks | Deal Risks & Competitor Tracking | Dedicated L1 (sales/risks → RisksView) | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | business-context | Business Context & Playbooks | Dedicated L1 (sales/business-context → BusinessContextView) | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Work | analytics | Sales Analytics | Dedicated L1 (salesops/analytics → SalesAnalyticsView) | dashboard | sales_metric | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Team | pipeline | Team Pipeline | Dedicated L1 (sales/pipeline → PipelineView) | board | opportunity | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Team | forecast | Forecast | Dedicated L1 (salesops/analytics → SalesAnalyticsView) | dashboard | forecast | open, create, propose | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Team | territory | Territory | Dedicated L1 (sales/territory → TerritoryView) | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Partial | Not Assessed |
| My Team | deal-approvals | Deal Approvals | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Team | performance | Sales Performance & Coaching | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Organization | revenue-commitments | Revenue Commitments | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Organization | win-loss | Win / Loss Analysis | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Organization | partner-channel | Partner & Channel Sales | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| My Organization | cs-handoffs | Customer Success Handoffs | Blank-first shell surface | — | — | — | sales.*, analytics.pipeline-velocity, email.* | Disconnected | Not Assessed |
| Domain Canvas | account-pursuit-canvas | Account Pursuit Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | pipeline-review-canvas | Pipeline Review Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | opportunity-meddpicc-canvas | Opportunity MEDDPICC Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | deal-desk-mutual-action-canvas | Deal Desk & Mutual Action Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | forecast-commit-canvas | Forecast Commit Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### revops — Revenue Operations

Roles: — (no role maps to this shell). Twin context: RevOps Twin; Forecast Agent; Funnel Analysis Agent; Revenue Reconciliation Agent; Territory Optimization Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (revops/dashboard → RevOpsDashboard) | dashboard | deal | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Work | revops-today | RevOps Today | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | revenue-command-center | Revenue Command Center | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | revenue-intelligence | Revenue Intelligence | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | revenue-lifecycle | Revenue Lifecycle | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | funnel-management | Funnel Management | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | pipeline | Pipeline | Dedicated L1 (revops/pipeline → PipelineView) | table | deal | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Work | deals | Deals | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | lead-routing | Lead Routing & SLA | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | forecasting | Forecasting | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | forecast | Forecast Scenarios | Dedicated L1 (revops/forecast → ForecastView) | dashboard | forecast | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Work | quotas | Quotas | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | territories | Territory Planning | Dedicated L1 (revops/territories → RevopsTerritoriesView) | table | territory | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Work | capacity | Capacity Modeling | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | commissions | Commissions & Compensation Ops | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | pricing-operations | Pricing Operations | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | health | Pipeline Health | Dedicated L1 (revops/health → MetricsView) | dashboard | deal | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Work | data-quality | Revenue Data Quality | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | reconciliation | Revenue Reconciliation | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | pending-review | Pending Review | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | decision-log | Decision Log | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Work | cohorts | Cohorts, Attribution & Metrics | Dedicated L1 (revops/cohorts → CohortView) | — | — | — | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Team | quota | Quota Attainment | Dedicated L1 (revops/quota → QuotaView) | table | quota | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Team | territories | Territory Assignments | Dedicated L1 (revops/territories → RevopsTerritoriesView) | table | territory | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Team | handoff | Cross-Team Handoffs | Dedicated L1 (revops/handoff → PipelineView) | table | handoff | open, create, propose | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Team | team | RevOps Team | Dedicated L1 (revops/team → TeamView) | — | — | — | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Team | process-governance | Revenue Process Governance | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Organization | revenue-planning | Revenue Planning & Annual Targets | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| My Organization | metrics | GTM Funnel & Magic Number | Dedicated L1 (revops/metrics → MetricsView) | — | — | — | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Organization | cohorts | Net Revenue Retention Cohorts | Dedicated L1 (revops/cohorts → CohortView) | — | — | — | revops.*, pipeline.*, forecast.* | Partial | Not Assessed |
| My Organization | revenue-systems | Revenue Systems Architecture | Blank-first shell surface | — | — | — | revops.*, pipeline.*, forecast.* | Disconnected | Not Assessed |
| Domain Canvas | revenue-architecture-canvas | Revenue Architecture Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | gtm-funnel-conversion-canvas | GTM Funnel Conversion Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | forecast-rollup-canvas | Forecast Rollup Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | territory-carve-canvas | Territory Carve Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | revenue-intelligence-canvas | Revenue Intelligence Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### marketing — Marketing & Demand Generation

Roles: marketing. Twin context: Marketing Twin; Campaign Analysis Agent; Demand Generation Agent; Attribution Agent; Launch Coordination Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (marketing/dashboard → MarketingDashboard) | dashboard | marketing_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | marketing-today | Marketing Today | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Work | marketing-strategy | Marketing Strategy & Plans | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Work | marketing-intelligence | Marketing Intelligence | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Work | campaigns | Campaigns | Dedicated L1 (marketing/campaigns → CampaignsView) | board | campaign | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | launches | Product Launches | Generic projection view | board | launch | — | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | events-webinars | Events & Webinars | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Work | marketing-calendar | Marketing Calendar | Generic projection view | calendar | marketing_event | — | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | audiences | Audiences | Generic projection view | table | audience | — | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | segmentation | Customer Segmentation | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Work | leads | Leads | Dedicated L1 (marketing/leads → LeadsView) | table | lead | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | lead-scoring | Lead Scoring | Generic projection view | table | lead | — | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | lead-nurturing | Lead Nurturing | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Work | forms | Forms & Conversion Optimization | Dedicated L1 (marketing/forms → MarketingFormsView) | table | form | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | email | Email | Dedicated L1 (marketing/email → MarketingEmailView) | table | Email Campaign | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | email-studio | Email Studio | Generic projection view | canvas | email_campaign | — | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | social | Social | Dedicated L1 (marketing/social → MarketingSocialView) | dashboard | social_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | content | Content | Dedicated L1 (marketing/content → ContentLibraryView) | table | content_asset | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | blog | Blog | Dedicated L1 (marketing/blog → MarketingBlogView) | table | Content | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | website | Website & SEO Performance | Dedicated L1 (marketing/website → WebsiteManagerView) | dashboard | web_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | marketing-automation | Marketing Automation | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Work | attribution | Attribution | Dedicated L1 (marketing/attribution → MarketingAttributionView) | dashboard | attribution_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Work | analytics | Analytics & Business Context | Dedicated L1 (marketing/analytics → MarketingAnalyticsView) | dashboard | marketing_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Team | marketing-calendar | Campaign Calendar | Generic projection view | calendar | marketing_event | — | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Team | launches | Product Launches | Generic projection view | board | launch | — | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Team | campaign-approvals | Campaign Approvals | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Team | budget-spend | Budget & Spend | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| My Team | leads | Marketing-to-Sales Handoffs | Dedicated L1 (marketing/leads → LeadsView) | table | lead | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Organization | attribution | Pipeline Attribution | Dedicated L1 (marketing/attribution → MarketingAttributionView) | dashboard | attribution_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Organization | analytics | Demand Generation ROI | Dedicated L1 (marketing/analytics → MarketingAnalyticsView) | dashboard | marketing_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Organization | website | Brand & Market Reach | Dedicated L1 (marketing/website → WebsiteManagerView) | dashboard | web_metric | open, create, propose | marketing.*, analytics.*, email.* | Partial | Not Assessed |
| My Organization | competitive-intelligence | Competitive & Market Intelligence | Blank-first shell surface | — | — | — | marketing.*, analytics.*, email.* | Disconnected | Not Assessed |
| Domain Canvas | campaign-architecture-canvas | Campaign Architecture Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | audience-icp-segmentation-canvas | Audience & ICP Segmentation Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | multi-touch-attribution-canvas | Multi-Touch Attribution Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | product-launch-gtm-canvas | Product Launch GTM Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | demand-generation-funnel-canvas | Demand Generation Funnel Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### content — Marketing & Demand Generation

Roles: — (no role maps to this shell). Twin context: Content Twin; Editorial Planning Agent; Brand Voice & Governance Agent; Content Repurposing Agent; Content Performance Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (content/dashboard → ContentWorkbench) | dashboard | content_metric | open, create, propose | content.* | Partial | Not Assessed |
| My Work | content-today | Content Today | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | editorial-hub | Editorial Hub | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | content-intelligence | Content Intelligence | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | content-strategy | Content Strategy & Pillars | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | topic-research | Topic Clusters & SEO Research | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | editorial-briefs | Editorial Briefs | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | calendar | Content Calendar | Dedicated L1 (content/calendar → ContentCalendarView) | calendar | content_event | open, create, propose | content.* | Partial | Not Assessed |
| My Work | publishing-queue | Publishing Queue | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | articles | Articles & Long-Form | Dedicated L1 (content/articles → ContentArticlesView) | table | article | open, create, propose | content.* | Partial | Not Assessed |
| My Work | content-library | Content Library | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | assets | Assets & Media | Generic projection view | table | Media Asset | open, create, propose | content.* | Partial | Not Assessed |
| My Work | media-studio | Media & Video Studio | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | templates | Templates & Snippets | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | guidelines | Brand Guidelines | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | messaging-matrix | Messaging & Voice Matrix | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | campaigns | Campaign Assets | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | sales-collateral | Sales Enablement Collateral | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | knowledge-assets | Product & Help Documentation | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | reviews | Editorial Reviews & Approvals | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Work | distribution | Distribution & Repurposing | Generic projection view | table | Channel | open, create, propose | content.* | Partial | Not Assessed |
| My Work | analytics | Content Performance & Analytics | Generic projection view | dashboard | Content Metric | open, create, propose | content.* | Partial | Not Assessed |
| My Team | calendar | Editorial Calendar | Dedicated L1 (content/calendar → ContentCalendarView) | calendar | content_event | open, create, propose | content.* | Partial | Not Assessed |
| My Team | reviews | Review & Approval Queue | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Team | creative-intake | Creative Requests & Intake | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Team | assignments | Contributor & Writer Assignments | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Team | asset-refresh | Asset Refresh & Decay Queue | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Organization | guidelines | Brand Narrative & Guidelines | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Organization | articles | Published Knowledge Footprint | Dedicated L1 (content/articles → ContentArticlesView) | table | article | open, create, propose | content.* | Partial | Not Assessed |
| My Organization | campaigns | Pipeline-Influenced Content | Blank-first shell surface | — | — | — | content.* | Disconnected | Not Assessed |
| My Organization | analytics | Audience Engagement Impact | Generic projection view | dashboard | Content Metric | open, create, propose | content.* | Partial | Not Assessed |
| Domain Canvas | editorial-strategy-canvas | Editorial Strategy Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | story-narrative-arc-canvas | Story & Narrative Arc Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | brand-voice-messaging-canvas | Brand Voice & Messaging Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | campaign-creative-storyboard-canvas | Campaign Creative Storyboard Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | multi-channel-repurposing-canvas | Multi-Channel Repurposing Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### service — Operations & Process

Roles: project-management. Twin context: Service Twin; Delivery Orchestration Agent; Milestone & SOW Risk Agent; Resource Allocation Agent; Onboarding Handover Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (service/dashboard → ServiceDashboardView) | dashboard | service_metric | open, create, propose | service.* | Partial | Not Assessed |
| My Work | services-today | Services Today | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | delivery-hub | Delivery Command Hub | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | delivery-intelligence | Delivery Intelligence | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | customers | Customers | Dedicated L1 (service/customers → ServiceCustomersView) | table | customer | open, create, propose | service.* | Partial | Not Assessed |
| My Work | sow-scoping | Statements of Work (SOW) | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | projects | Engagements & Projects | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | implementation-plans | Onboarding & Implementation Plans | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | milestones | Milestones & Deliverables | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | resource-plan | Resource & Staffing Plan | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | timecards | Timecards & Billable Utilization | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | tickets | Service Requests & Tickets | Dedicated L1 (service/tickets → ServicesView) | board | ticket | open, create, propose | service.* | Partial | Not Assessed |
| My Work | change-orders | Change Orders & Scope Control | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | sla-dashboard | SLA Dashboard | Dedicated L1 (service/sla-dashboard → ServiceSlaDashboardView) | — | — | — | service.* | Partial | Not Assessed |
| My Work | escalations | Escalations | Dedicated L1 (service/escalations → ServiceEscalationsView) | board | Escalation | open, create, propose | service.* | Partial | Not Assessed |
| My Work | risk-register | Delivery Risks & Blockers | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | sessions | Delivery Sessions & Workshops | Dedicated L1 (service/sessions → SessionsView) | — | — | — | service.* | Partial | Not Assessed |
| My Work | go-live-readiness | Cutover & Go-Live Readiness | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | business-context | Business Context | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Work | knowledge | Delivery Knowledge & Playbooks | Dedicated L1 (service/knowledge → KnowledgeView) | table | Knowledge Article | open, create, propose | service.* | Partial | Not Assessed |
| My Work | satisfaction | Customer Satisfaction (CSAT) | Dedicated L1 (service/satisfaction → ServiceSatisfactionView) | — | — | — | service.* | Partial | Not Assessed |
| My Work | analytics | Time-to-Value & Margin Analytics | Dedicated L1 (service/analytics → ServiceAnalyticsView) | — | — | — | service.* | Partial | Not Assessed |
| My Team | utilization | Resource Utilization & Bench | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Team | schedule | Delivery Schedule & Capacity | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Team | escalations | Active Escalations | Dedicated L1 (service/escalations → ServiceEscalationsView) | board | Escalation | open, create, propose | service.* | Partial | Not Assessed |
| My Team | milestone-approvals | Milestone Sign-Off Approvals | Blank-first shell surface | — | — | — | service.* | Disconnected | Not Assessed |
| My Team | customers | Sales-to-Services & CS Handoffs | Dedicated L1 (service/customers → ServiceCustomersView) | table | customer | open, create, propose | service.* | Partial | Not Assessed |
| My Organization | analytics | Services Revenue & Delivery Margin | Dedicated L1 (service/analytics → ServiceAnalyticsView) | — | — | — | service.* | Partial | Not Assessed |
| My Organization | satisfaction | Customer Time-to-Value | Dedicated L1 (service/satisfaction → ServiceSatisfactionView) | — | — | — | service.* | Partial | Not Assessed |
| My Organization | sla-dashboard | Cross-Account SLA Posture | Dedicated L1 (service/sla-dashboard → ServiceSlaDashboardView) | — | — | — | service.* | Partial | Not Assessed |
| My Organization | knowledge | Delivery Methodology & Standards | Dedicated L1 (service/knowledge → KnowledgeView) | table | Knowledge Article | open, create, propose | service.* | Partial | Not Assessed |
| Domain Canvas | engagement-delivery-canvas | Engagement Delivery Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | implementation-go-live-roadmap-canvas | Implementation & Go-Live Roadmap Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | resource-staffing-allocation-canvas | Resource & Staffing Allocation Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | dependency-blocker-resolution-canvas | Dependency & Blocker Resolution Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | sales-to-services-to-cs-handover-canvas | Sales-to-Services-to-CS Handover Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### support — Customer Support

Roles: support. Twin context: Support Twin; Ticket Triage Agent; Resolution Research Agent; Escalation Agent; Support Quality Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (support/dashboard → SupportWorkbench) | dashboard | support_metric | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Work | support-today | Support Today | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | omnichannel-inbox | Omnichannel Inbox | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | support-intelligence | Support Intelligence | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | tickets | Ticket Queue | Dedicated L1 (support/tickets → SupportWorkbench) | table | ticket | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Work | case-management | Case Management | Generic projection view | table | ticket | — | support.*, knowledge.* | Partial | Not Assessed |
| My Work | ticket-assignment | Ticket Assignment & Routing | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | customers | Customers & Account Context | Dedicated L1 (service/customers → ServiceCustomersView) | table | customer | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Work | sessions | Support Sessions | Dedicated L1 (service/sessions → SessionsView) | feed | Support Session | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Work | sla-tracker | SLA Dashboard | Dedicated L1 (service/sla-dashboard → ServiceSlaDashboardView) | dashboard | sla_metric | — | support.*, knowledge.* | Partial | Not Assessed |
| My Work | sla-policies | SLA Policies & Entitlements | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | escalations | Escalations | Dedicated L1 (service/escalations → ServiceEscalationsView) | table | escalation | — | support.*, knowledge.* | Partial | Not Assessed |
| My Work | incident-management | Incident Management | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | problem-management | Problem Management | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | root-cause-analysis | Root Cause Analysis | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | resolution-verification | Resolution Verification | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | knowledge | Knowledge Base | Dedicated L1 (service/knowledge → KnowledgeView) | canvas | article | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Work | support-playbooks | Support Playbooks & Macros | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | support-automation | Support Automation & Deflection | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | quality-assurance | Quality Assurance | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Work | satisfaction | CSAT & Customer Sentiment | Dedicated L1 (service/satisfaction → ServiceSatisfactionView) | dashboard | csat_metric | — | support.*, knowledge.* | Partial | Not Assessed |
| My Work | analytics | Support Performance & Analytics | Dedicated L1 (service/analytics → ServiceAnalyticsView) | dashboard | support_metric | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Team | tickets | Team Queue & Assignments | Dedicated L1 (support/tickets → SupportWorkbench) | table | ticket | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Team | workforce-management | Workforce & Shift Coverage | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Team | escalations | Escalation Triage | Dedicated L1 (service/escalations → ServiceEscalationsView) | table | escalation | — | support.*, knowledge.* | Partial | Not Assessed |
| My Team | quality-assurance | Quality Assurance Reviews | Blank-first shell surface | — | — | — | support.*, knowledge.* | Disconnected | Not Assessed |
| My Team | knowledge | KB Gap & Authoring Queue | Dedicated L1 (service/knowledge → KnowledgeView) | canvas | article | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| My Organization | satisfaction | Customer Sentiment & CSAT | Dedicated L1 (service/satisfaction → ServiceSatisfactionView) | dashboard | csat_metric | — | support.*, knowledge.* | Partial | Not Assessed |
| My Organization | sla-tracker | Enterprise SLA Compliance Posture | Dedicated L1 (service/sla-dashboard → ServiceSlaDashboardView) | dashboard | sla_metric | — | support.*, knowledge.* | Partial | Not Assessed |
| My Organization | escalations | Account-Impacting Escalations | Dedicated L1 (service/escalations → ServiceEscalationsView) | table | escalation | — | support.*, knowledge.* | Partial | Not Assessed |
| My Organization | analytics | Product Defect Feedback Loop | Dedicated L1 (service/analytics → ServiceAnalyticsView) | dashboard | support_metric | open, create, propose | support.*, knowledge.* | Partial | Not Assessed |
| Domain Canvas | ticket-investigation-canvas | Ticket Investigation Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | escalation-war-room-canvas | Escalation War-Room Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | sla-posture-canvas | SLA Posture Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | customer-support-context-canvas | Customer Support Context Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | root-cause-resolution-canvas | Root Cause & Resolution Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### productengineering — Product & Adoption; Engineering & Delivery

Roles: technology. Twin context: Engineering Twin & Product Twin; Coding Agent; Code Review Agent; Testing Agent; Incident Investigation Agent; Feedback Synthesis Agent; Product Prioritization Agent; Adoption Analysis Agent; Roadmap Intelligence Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (product-engineering/dashboard → ProductDashboard) | dashboard | engineering_metric | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | engineering-today | Product & Engineering Today | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | product-portfolio | Product Portfolio & Strategy | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | feedback | Customer Feedback & Insights | Dedicated L1 (product-engineering/feedback → ProductFeedbackView) | table | Feedback | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | requirements-prds | Requirements & PRDs | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | roadmap | Roadmap | Dedicated L1 (product-engineering/roadmap → ProductRoadmapView) | board | feature | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | prioritization | Feature Prioritization | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | features | Features | Dedicated L1 (product-engineering/features → ProductsView) | table | feature | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | backlog | Product Backlog | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | projects | Projects | Dedicated L1 (product-engineering/projects → ProjectsView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | sprints | Sprints | Dedicated L1 (product-engineering/sprints → ProductSprintsView) | board | sprint | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | tasks | Tasks | Dedicated L1 (product-engineering/tasks → TasksView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | bugs | Bugs | Dedicated L1 (product-engineering/bugs → ProductBugsView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | architecture | Architecture & Technical Design | Dedicated L1 (product-engineering/architecture → ArchitectureView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | adr-log | Architecture Decisions (ADRs) | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | code-reviews | Code Reviews | Dedicated L1 (product-engineering/code-reviews → ProductEngineeringCodeReviewsView) | board | code_review | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | qa-testing | QA, Testing & Validation | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | runs | Job Runs & CI/CD | Dedicated L1 (product-engineering/runs → ReleaseControlView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | releases | Releases | Dedicated L1 (product-engineering/releases → ReleaseControlView) | table | Release | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | deployments | Deployments | Dedicated L1 (product-engineering/deployments → ProductEngineeringDeploymentsView) | table | deployment | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | incident-queue | Incident Queue | Dedicated L1 (product-engineering/incident-queue → ProductEngineeringIncidentQueueView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | data-flow | Data Flow | Dedicated L1 (product-engineering/data-flow → DataFlowView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | logs | Logs & Telemetry | Dedicated L1 (product-engineering/logs → ProductAnalyticsView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Work | tech-debt | Technical Debt & Dependencies | Blank-first shell surface | — | — | — | product.*, feature.*, release.* | Disconnected | Not Assessed |
| My Work | analytics | Adoption, DORA & Engineering Analytics | Dedicated L1 (product-engineering/analytics → ProductAnalyticsView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Team | sprints | Active Sprints | Dedicated L1 (product-engineering/sprints → ProductSprintsView) | board | sprint | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Team | releases | Release Readiness | Dedicated L1 (product-engineering/releases → ReleaseControlView) | table | Release | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Team | code-reviews | Code Review Queue | Dedicated L1 (product-engineering/code-reviews → ProductEngineeringCodeReviewsView) | board | code_review | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Team | incident-queue | Incident Response & On-Call | Dedicated L1 (product-engineering/incident-queue → ProductEngineeringIncidentQueueView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Team | projects | Engineering Capacity & Velocity | Dedicated L1 (product-engineering/projects → ProjectsView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Organization | roadmap | Product Roadmap Commitments | Dedicated L1 (product-engineering/roadmap → ProductRoadmapView) | board | feature | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Organization | feedback | Feature Adoption & Customer Impact | Dedicated L1 (product-engineering/feedback → ProductFeedbackView) | table | Feedback | open, create, propose | product.*, feature.*, release.* | Partial | Not Assessed |
| My Organization | incident-queue | System Reliability & Security Posture | Dedicated L1 (product-engineering/incident-queue → ProductEngineeringIncidentQueueView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| My Organization | analytics | Developer Productivity & DORA | Dedicated L1 (product-engineering/analytics → ProductAnalyticsView) | — | — | — | product.*, feature.*, release.* | Partial | Not Assessed |
| Domain Canvas | engineering-command-canvas | Engineering Command Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | system-architecture-adr-canvas | System Architecture & ADR Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | product-roadmap-bet-canvas | Product Roadmap & Bet Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | sprint-release-delivery-canvas | Sprint & Release Delivery Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | incident-timeline-postmortem-canvas | Incident Timeline & Postmortem Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### finance — Finance & Billing

Roles: finance. Twin context: Finance Twin; Reconciliation Agent; Financial Analysis Agent; Collections Support Agent; Expense Exception Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (finance/dashboard → FinanceDashboard) | dashboard | revenue_metric | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | finance-today | Finance Today | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | fpa-hub | Financial Planning & Analysis (FP&A) | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | forecasting | Forecasting & Scenario Models | Dedicated L1 (finance/forecasting → FinanceForecastingView) | dashboard | forecast | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | budgets | Budgets | Dedicated L1 (finance/budget → FinanceBudgetView) | dashboard | budget | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | profitability | Profitability & Unit Economics | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | revenue | Revenue & RevRec Schedules | Dedicated L1 (finance/revenue → FinanceRevenueView) | dashboard | revenue_metric | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | subscriptions | Subscriptions & Billing | Dedicated L1 (finance/revenue → FinanceRevenueView) | table | subscription | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | accounts-receivable | Accounts Receivable | Generic projection view | table | invoice | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | invoices | Invoices | Dedicated L1 (finance/invoices → FinanceInvoicesView) | table | invoice | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | invoice-approvals | Invoice Approvals | Dedicated L1 (finance/invoices → FinanceInvoicesView) | table | invoice | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | collections | Collections & Dunning | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | accounts-payable | Accounts Payable | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | expenses | Expenses | Dedicated L1 (finance/expenses → FinanceExpensesView) | table | expense | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | spend | Procurement & Spend | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | purchase-orders | Purchase Orders | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | vendors | Vendor Management | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | general-ledger | General Ledger | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Work | banking | Banking & Cash Flow | Dedicated L1 (finance/reports → FinanceReportsView) | dashboard | bank_account | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | payroll | Payroll | Dedicated L1 (finance/expenses → FinanceExpensesView) | table | payroll | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | tax | Tax | Dedicated L1 (finance/reports → FinanceReportsView) | table | tax_record | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | compliance | Financial Close & Reconciliation | Dedicated L1 (finance/reports → FinanceReportsView) | table | compliance_record | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Work | reports | Financial Statements & Reports | Dedicated L1 (finance/reports → FinanceReportsView) | dashboard | financial_report | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Team | compliance | Monthly Close Checklist | Dedicated L1 (finance/reports → FinanceReportsView) | table | compliance_record | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Team | invoice-approvals | Invoice & PO Approval Queue | Dedicated L1 (finance/invoices → FinanceInvoicesView) | table | invoice | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Team | collections | Collections & AR Aging | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Team | budgets | Department Budget Reviews | Dedicated L1 (finance/budget → FinanceBudgetView) | dashboard | budget | — | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Team | vendors | Vendor Renewals & Spend Controls | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| My Organization | reports | Financial Statements | Dedicated L1 (finance/reports → FinanceReportsView) | dashboard | financial_report | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Organization | revenue | ARR, Burn & Runway Posture | Dedicated L1 (finance/revenue → FinanceRevenueView) | dashboard | revenue_metric | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Organization | forecasting | Budget vs. Actuals | Dedicated L1 (finance/forecasting → FinanceForecastingView) | dashboard | forecast | open, create, propose | finance.*, analytics.revenue, billing.* | Partial | Not Assessed |
| My Organization | audit-controls | Audit & Financial Risk Posture | Blank-first shell surface | — | — | — | finance.*, analytics.revenue, billing.* | Disconnected | Not Assessed |
| Domain Canvas | financial-account-order-to-cash-canvas | Financial Account & Order-to-Cash Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | revenue-revrec-waterfall-canvas | Revenue & RevRec Waterfall Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | invoice-collections-triage-canvas | Invoice & Collections Triage Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | fp-a-runway-scenario-canvas | FP&A Runway & Scenario Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | month-end-close-dependency-canvas | Month-End Close Dependency Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### humanresources — People & Talent

Roles: human-resources. Twin context: HR Twin; Recruitment Coordination Agent; Onboarding Agent; Workforce Planning Agent; People Operations Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (humanresources/dashboard → HRWorkbench) | dashboard | hr_metric | open, create, propose | hr.* | Partial | Not Assessed |
| My Work | people-today | People Today | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | people | People Hub | Dedicated L1 (humanresources/people → HumanResourcesView) | — | — | — | hr.* | Partial | Not Assessed |
| My Work | employees | Employee Directory | Dedicated L1 (humanresources/employees → HumanResourcesView) | table | employee | open, create, propose | hr.* | Partial | Not Assessed |
| My Work | org-structure | Organization Structure | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | workforce-planning | Workforce & Headcount Planning | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | positions | Open Positions & Requisitions | Dedicated L1 (humanresources/positions → HumanResourcesView) | board | position | open, create, propose | hr.* | Partial | Not Assessed |
| My Work | recruitment | Recruitment Campaigns | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | candidates | Candidate Pipeline | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | onboarding | Employee Onboarding | Generic projection view | table | Onboarding Plan | open, create, propose | hr.* | Partial | Not Assessed |
| My Work | offboarding | Employee Offboarding | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | leave | Attendance & Leave | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | performance | Performance Management | Generic projection view | table | Review | open, create, propose | hr.* | Partial | Not Assessed |
| My Work | goals-development | Goals & Career Development | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | learning-training | Learning & Training | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | compensation | Compensation & Benefits | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | succession-planning | Succession Planning | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | engagement | Employee Engagement & Pulse | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | employee-relations | Employee Relations | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | human-resources | HR Policies | Dedicated L1 (humanresources/human-resources → HumanResourcesView) | — | — | — | hr.* | Partial | Not Assessed |
| My Work | hr-compliance | HR Compliance | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Work | people-analytics | People Analytics & Retention | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Team | positions | Hiring & Interview Pipeline | Dedicated L1 (humanresources/positions → HumanResourcesView) | board | position | open, create, propose | hr.* | Partial | Not Assessed |
| My Team | onboarding | Onboarding & Offboarding Checklists | Generic projection view | table | Onboarding Plan | open, create, propose | hr.* | Partial | Not Assessed |
| My Team | performance | Performance Review Cycles | Generic projection view | table | Review | open, create, propose | hr.* | Partial | Not Assessed |
| My Team | approvals | HR Approvals | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Team | service-queue | People Ops Service Queue | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Organization | workforce-planning | Workforce & Headcount Plan | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Organization | org-structure | Organization Design & Span | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Organization | engagement | Engagement & Retention Health | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| My Organization | succession-planning | Leadership & Succession Readiness | Blank-first shell surface | — | — | — | hr.* | Disconnected | Not Assessed |
| Domain Canvas | workforce-headcount-canvas | Workforce & Headcount Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | recruitment-funnel-rubric-canvas | Recruitment Funnel & Rubric Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | employee-30-60-90-lifecycle-canvas | Employee 30/60/90 Lifecycle Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | performance-calibration-canvas | Performance & Calibration Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | organization-design-canvas | Organization Design Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### legal — Legal & Compliance

Roles: legal. Twin context: Legal Twin; Contract Analysis Agent; Obligation Monitoring Agent; Legal Review Support Agent; Compliance Intelligence Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (legal/dashboard → LegalWorkbench) | dashboard | contract | open, create, propose | legal.*, contract.*, compliance.* | Partial | Not Assessed |
| My Work | legal-today | Legal Today | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | requests | Legal Requests & Intake | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | legal-decisions | Legal Decisions & Opinions | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | contracts | Contracts | Dedicated L1 (legal/contracts → LegalWorkbench) | table | contract | open, create, propose | legal.*, contract.*, compliance.* | Partial | Not Assessed |
| My Work | contract-repository | Contract Repository | Generic projection view | table | contract | — | legal.*, contract.*, compliance.* | Partial | Not Assessed |
| My Work | contract-lifecycle | Contract Lifecycle & Redlines | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | contract-approvals | Contract Approvals | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | customer-agreements | Customer Agreements (MSA / DPA / Order Forms) | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | vendor-agreements | Vendor Agreements | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | obligations | Obligations & Contract Commitments | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | legal-compliance | Legal Compliance | Dedicated L1 (legal/legal-compliance → LegalComplianceView) | — | — | — | legal.*, contract.*, compliance.* | Partial | Not Assessed |
| My Work | compliance-obligations | Compliance Obligations | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | privacy | Data Privacy & DPA Posture | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | policy-management | Policy Management | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | regulatory | Regulatory Calendar & Filings | Dedicated L1 (legal/regulatory → LegalComplianceView) | table | regulation | open, create, propose | legal.*, contract.*, compliance.* | Partial | Not Assessed |
| My Work | audit-evidence | Audit Evidence | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | legal-matters | Legal Matters & Disputes | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | intellectual-property | Intellectual Property & Trademarks | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | corporate-governance | Corporate Governance | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | entity-management | Entity Management | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Work | risk | Legal Risk Register | Dedicated L1 (legal/risk → LegalWorkbench) | table | risk | open, create, propose | legal.*, contract.*, compliance.* | Partial | Not Assessed |
| My Team | requests | Legal Intake & Review Queue | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Team | contract-approvals | Pending Contract Approvals | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Team | contract-lifecycle | Redline & Negotiation Tracker | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Team | audit-evidence | Compliance Audits | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Team | legal-matters | Matter & Outside Counsel Workload | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Organization | obligations | Enterprise Obligation & Renewal Exposure | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Organization | corporate-governance | Corporate & Board Governance | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| My Organization | risk | Enterprise Legal Risk Register | Dedicated L1 (legal/risk → LegalWorkbench) | table | risk | open, create, propose | legal.*, contract.*, compliance.* | Partial | Not Assessed |
| My Organization | privacy | Regulatory & Privacy Posture | Blank-first shell surface | — | — | — | legal.*, contract.*, compliance.* | Disconnected | Not Assessed |
| Domain Canvas | contract-redline-fallback-canvas | Contract Redline & Fallback Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | compliance-framework-mapping-canvas | Compliance Framework Mapping Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | account-obligation-sla-lineage-canvas | Account Obligation & SLA Lineage Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | legal-matter-strategy-canvas | Legal Matter Strategy Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | regulatory-privacy-risk-canvas | Regulatory & Privacy Risk Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |

### founderops — Executive & Strategy; Operations & Process

Roles: business-operations, founder. Twin context: Strategy Twin & Ops Twin; Executive Intelligence Agent; Strategy & Objectives Agent; Leadership Briefing Agent; Enterprise Risk Agent; Workflow Orchestration Agent; Bottleneck Analysis Agent; Dependency Coordination Agent; Operations Briefing Agent.

| Tier | View | Label | Component | Kind | Data contract | Actions | Capabilities | Wiring | Runtime |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| My Work | dashboard | Dashboard | Dedicated L1 (founderops/dashboard → FounderOpsWorkbench) | — | — | — | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | bizops-today | Founder & BizOps Today | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | command-center | Executive Command Center | Dedicated L1 (founderops/dashboard → FounderOpsWorkbench) | dashboard | ops_metric | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | operations-center | Operations Center & Cockpit | Generic projection view | dashboard | Operation | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | company-overview | Company Overview & Org 360 | Dedicated L1 (founderops/founder-ops → FounderOpsView) | dashboard | workspace | — | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | founder-ops | Founder Ops | Dedicated L1 (founderops/founder-ops → FounderOpsView) | dashboard | workspace | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | ceo | CEO Brief | Dedicated L1 (founderops/ceo → CEOView) | — | — | — | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | coo-ops | COO Operations | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | cio-cto | CIO / CTO Systems View | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | strategic-hub | Strategic Hub | Dedicated L1 (founderops/strategy-leadership → StrategyLeadershipView) | canvas | strategic_objective | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | strategy-leadership | Strategy & Leadership | Dedicated L1 (founderops/strategy-leadership → StrategyLeadershipView) | dashboard | strategic_objective | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | priorities | Company Goals & OKRs | Generic projection view | canvas | strategic_objective | — | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | initiatives | Strategic Initiatives | Generic projection view | board | Initiative | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | projects | Cross-Functional Projects | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | process-management | Process Management & Mapping | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | workflows | Workflows & Playbooks | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | resource-allocation | Resource & Capacity Allocation | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | dependencies | Cross-Team Dependencies & Bottlenecks | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | partnerships | Vendor & Partnership Operations | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | revenue | Revenue & Customer Pulse | Dedicated L1 (founderops/ceo → CEOView) | dashboard | revenue_metric | — | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | governance | Governance & Executive Decision Log | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Work | commitments | Executive Commitments | Generic projection view | board | Commitment | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | metrics | Business Intelligence & Metrics | Dedicated L1 (founderops/ceo → CEOView) | dashboard | kpi | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Work | analytics | Strategic Forecasting & Analytics | Dedicated L1 (founderops/coo → COOView) | dashboard | analytics_metric | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Team | strategy-leadership | Leadership Cadence & Staff Meetings | Dedicated L1 (founderops/strategy-leadership → StrategyLeadershipView) | dashboard | strategic_objective | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Team | initiatives | Cross-Functional Initiatives | Generic projection view | board | Initiative | open, create, propose | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Team | resource-allocation | Resource & Capacity Allocation | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Team | dependencies | Cross-Team Handoffs & Dependencies | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Team | exceptions | Operational Exceptions & SLAs | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Organization | priorities | Company OKRs & Strategic Priorities | Generic projection view | canvas | strategic_objective | — | workspace.home, strategy.*, analytics.* | Partial | Not Assessed |
| My Organization | board-investor | Board & Investor Relations | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Organization | department-performance | Department Performance Scorecard | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Organization | capital-allocation | Capital & Resource Allocation | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| My Organization | governance | Enterprise Risk & Governance Posture | Blank-first shell surface | — | — | — | workspace.home, strategy.*, analytics.* | Disconnected | Not Assessed |
| Domain Canvas | executive-command-canvas | Executive Command Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | company-strategy-okr-canvas | Company Strategy & OKR Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | cross-department-process-dependency-canvas | Cross-Department Process & Dependency Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | board-investor-narrative-canvas | Board & Investor Narrative Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
| Domain Canvas | enterprise-risk-scenario-canvas | Enterprise Risk & Scenario Canvas | Canvas mode (shared) | canvas | — | — | — | Disconnected | Not Assessed |
