# SPINE INTELLIGENCE PLATFORM
## Complete Enterprise React Web Application — Master UX/UI Design and Frontend Build Specification

**Company:** Spine InnovTech Private Limited  
**Product ecosystem:** SpineWorkspace  
**Application type:** Enterprise React Web Application  
**Design target:** 400 numbered functional screens  
**Design approach:** Desktop-first, responsive, component-driven  
**Primary design resolution:** 1440 × 900  
**Architecture:** Shared headless intelligence platform with independently deployable frontend applications

---

# PART 1 — MASTER BUILD INSTRUCTION

Act as a Principal Product Designer, Enterprise UX Architect, Design System Architect and Senior React Frontend Engineer.

Design and generate the complete Spine Intelligence Platform web application.

This is not a marketing website, landing page, generic AI dashboard, chatbot, CRM or simple administration application.

Spine Intelligence Platform is a governed enterprise intelligence infrastructure platform that connects applications, AI hosts, MCP servers, models, agents, capabilities, business context, organizational knowledge, memory, workflows and human decisions.

Create the complete high-fidelity application experience, including every numbered screen in this specification.

Generate:

- Complete information architecture.
- Application navigation.
- Shared enterprise design system.
- Reusable React components.
- Resource management screens.
- Operational dashboards.
- Configuration consoles.
- Data tables.
- Interactive builders.
- Graph visualizations.
- Intelligence interfaces.
- Governance experiences.
- Administration interfaces.
- Authentication and onboarding.
- Connected interactive prototypes.
- Responsive application layouts.
- Engineering-ready frontend handoff.

Do not stop after creating the Platform Home.

Do not generate disconnected screens that look like separate products.

All 400 screens must belong to one consistent product ecosystem.

---

# PART 2 — PRODUCT VISION

Spine Intelligence Platform is the shared foundation for connected business work, organizational intelligence and governed AI execution.

Product philosophy:

**Context you own. AI you rent. Approval in between.**

**AI builds the context. Humans stay in control.**

The platform enables organizations to:

1. Connect their existing applications and business systems.
2. Discover available data, tools and capabilities.
3. Connect AI hosts and model providers.
4. Establish tenant-isolated MCP infrastructure.
5. Normalize and govern business context.
6. Maintain organizational knowledge and operational continuity.
7. Provide role-aware intelligence through Twin.
8. Orchestrate agents, tools and capabilities.
9. Automate operational workflows.
10. Review and approve consequential actions.
11. Verify execution against provider systems.
12. Monitor platform health, usage and operational outcomes.
13. Consume platform capabilities through independent applications, APIs and MCP clients.

The platform must be independently consumable without requiring customers to adopt SpineWorkspace Workbench.

---

# PART 3 — APPLICATION ARCHITECTURE

Design three distinct applications sharing the same design system and platform authority.

## Application A — Spine Intelligence Platform

Target hostname: platform.spineworkspace.com

Customer-facing platform management and intelligence application.

Includes:

- Platform Board.
- Platform Home.
- One Auth.
- One Access.
- Activation Hub.
- Integration Manager.
- Integration Console.
- Connector Marketplace.
- MCP Marketplace.
- Tenant MCP Pool.
- AI Hosts.
- AI Models.
- Agents.
- Capability Manager.
- AI Home.
- Twin Workbench.
- Spine Fabric.
- Business Context.
- Knowledge.
- Memory.
- Continuity.
- Automation.
- Governance.
- Observability.
- Organization administration.
- Security.
- Developer experience.
- Billing.
- Settings.

## Application B — SpineWorkspace Workbench

Target hostname: app.spineworkspace.com

Human and AI shared business workspace.

Includes:

- Business domain projections.
- My Work.
- Inbox.
- Tasks.
- Communications.
- Accounts.
- Goals.
- Objectives.
- Business metrics.
- Business context.
- Application Mode.
- Canvas Mode.
- Twin interactions.
- Governed business actions.

Workbench consumes Platform-owned capabilities and services.

## Application C — Spine Platform Admin

Proposed hostname: admin.spineworkspace.com

Restricted internal operator application.

Includes:

- Platform Console.
- One Access Console.
- Tenant operations.
- Identity diagnostics.
- Global registries.
- Runtime operations.
- Infrastructure management.
- Security operations.
- Deployment management.
- Operational recovery.
- Global observability.
- Billing operations.
- Internal administration.

Customer organization administration and internal platform administration must remain distinct.

## Shared architecture

All three applications consume one shared platform authority:

- One Auth.
- One Access.
- Gateway.
- Tenant and organization services.
- Integration services.
- MCP runtime.
- Capability registry.
- Intelligence runtime.
- Spine Fabric.
- Knowledge services.
- Memory and continuity.
- Twin.
- Governance.
- Execution.
- Audit.
- Observability.

Do not duplicate these services within individual applications or business domains.

---

# PART 4 — FRONTEND TECHNOLOGY

Generate an enterprise React web application using:

- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Radix UI.
- Lucide icons.
- Existing application routing conventions.
- TanStack Query or the existing server-state abstraction.
- TanStack Table or equivalent existing data table implementation.
- React Hook Form.
- Zod.
- Recharts or existing visualization components.
- React Flow or equivalent graph and workflow components.
- Accessible code editors and JSON viewers.

Use Vite for compatible existing React applications.

Preserve existing Next.js applications where applicable.

Do not migrate frameworks without a technical requirement.

Use shared frontend packages for:

- Design tokens.
- UI primitives.
- Application shells.
- Navigation.
- API clients.
- Authentication adapters.
- Authorization contracts.
- Domain components.
- Data tables.
- Charts.
- Forms.
- Workflow components.
- Error handling.
- State management.

Use existing platform APIs and authoritative service contracts.

Do not generate an alternative backend, authentication system, database, integration runtime or simulated business data store.

---

# PART 5 — DESIGN REFERENCES

Combine the strongest enterprise UX patterns from:

- Linear — navigation and interaction quality.
- Stripe Dashboard — administrative experiences.
- Vercel — infrastructure and deployments.
- Cloudflare — networking, security and observability.
- MuleSoft Anypoint Platform — enterprise integration.
- Workato — workflow automation.
- Postman — developer experience.
- Retool — operational application management.
- Neon — database administration.
- Supabase — infrastructure consoles.
- Datadog — telemetry and diagnostics.
- Coda — collaborative documents and connected tables.
- Superhuman Docs — contextual document experiences.

Create an original Spine product identity.

Do not directly clone these products.

---

# PART 6 — VISUAL DESIGN SYSTEM

## 6.1 Color tokens

Primary blue: #2563EB  
Primary hover: #1D4ED8  
Primary subtle: #DBEAFE  
Ice blue: #EAF4FF  
Application background: #F8FAFC  
Primary surface: #FFFFFF  
Secondary surface: #F1F5F9  
Primary text: #0F172A  
Secondary text: #475569  
Muted text: #64748B  
Subtle text: #94A3B8  
Default border: #E2E8F0  
Strong border: #CBD5E1  
Success: #15803D  
Warning: #D97706  
Error: #DC2626  
Information: #2563EB  
Neutral status: #64748B

Support light and dark themes through semantic design tokens.

Light theme is the primary design target.

## 6.2 Typography

Use Inter or an equivalent professional sans-serif.

- Display title: 32px.
- Page title: 26px.
- Section title: 18px.
- Card title: 14–16px.
- Body text: 14px.
- Table content: 13px.
- Form labels: 13px.
- Metadata: 12px.
- Technical identifiers: 12px monospace.

Use strong visual hierarchy without oversized headings.

## 6.3 Spacing and geometry

Use a 4px base spacing scale with an 8px primary layout rhythm.

Spacing tokens:

4, 8, 12, 16, 20, 24, 32, 40, 48, 64.

Component radii:

- Inputs: 6px.
- Buttons: 6px.
- Cards: 8px.
- Dialogs: 12px.
- Status indicators: context-dependent.

Use subtle borders and restrained shadows.

Avoid:

- Excessive gradients.
- Glassmorphism.
- Oversized rounded cards.
- Decorative AI illustrations.
- Biological spine imagery.
- Excessive whitespace.
- Inconsistent iconography.
- Marketing-style layouts inside operational consoles.

## 6.4 Brand

Use official Spine brand assets when supplied.

Represent Spine visually as connected intelligence, business context, data relationships and operational continuity.

Do not use anatomical spine imagery.

---

# PART 7 — GLOBAL APPLICATION SHELL

## 7.1 Desktop layout

Use the following default geometry:

- Top navigation: 56px height.
- Expanded sidebar: 248px width.
- Collapsed sidebar: 64px width.
- Main content: flexible width.
- Contextual right inspector: 360px width.
- Operational status bar: 28px height.
- Main content padding: 24px.
- Compact content padding: 16px.

Support resizing where appropriate.

## 7.2 Global top navigation

Include:

- Spine logo.
- Application launcher.
- Organization switcher.
- Workspace switcher.
- Business-account scope selector where applicable.
- Environment selector.
- Global search.
- Command palette.
- Twin entry.
- Approvals indicator.
- Notifications.
- Documentation.
- Help.
- User avatar.

Application launcher destinations:

- Platform.
- Workbench.
- Admin, when authorized.
- Documentation.

## 7.3 Sidebar

Create a reusable, collapsible navigation component.

Support:

- Grouped navigation.
- Nested navigation.
- Active route highlighting.
- Expandable groups.
- Favorites.
- Recent pages.
- Search.
- Permission-aware destinations.
- Count badges.
- Status indicators.
- Keyboard navigation.
- Persisted collapsed state.

Customer Platform navigation:

1. Overview.
2. Organization & Access.
3. Integrations.
4. AI & Capabilities.
5. Context & Knowledge.
6. Automation & Continuity.
7. Governance.
8. Operations.
9. Developers & Settings.

Use the supplied canonical Platform manifest to determine the final group labels, ordering and route ownership.

Expose AI Home and Twin as first-class destinations within Platform.

## 7.4 Main content header

Every operational screen must support:

- Breadcrumb.
- Page title.
- Page description.
- Scope indicator.
- Resource status.
- Primary action.
- Secondary actions.
- Contextual tabs.
- Search.
- Filters.
- View controls.

## 7.5 Contextual inspector

Use a reusable right-side inspector for:

- Record details.
- Related entities.
- Source provenance.
- Permissions.
- Operational history.
- Twin insights.
- Available actions.
- Governance requirements.
- Technical metadata.

The inspector must not replace full-page detail experiences or Twin Home.

## 7.6 Status bar

Display when relevant:

- Environment.
- Organization.
- Workspace.
- Connection state.
- Data freshness.
- Last verified synchronization.
- Projection or contract version.
- Operational status.

Never display a healthy or synchronized status without supporting evidence.

---

# PART 8 — REUSABLE COMPONENT LIBRARY

Create the following numbered reusable components before generating all screens.

## Foundation components

C001 — Brand Logo  
C002 — Typography System  
C003 — Color Token System  
C004 — Spacing System  
C005 — Icon System  
C006 — Theme Provider  
C007 — Responsive Layout Grid  
C008 — Application Shell  
C009 — Page Container  
C010 — Section Container

## Navigation components

C011 — Global Top Navigation  
C012 — Application Launcher  
C013 — Organization Switcher  
C014 — Workspace Switcher  
C015 — Business Account Scope Selector  
C016 — Environment Selector  
C017 — Sidebar  
C018 — Sidebar Navigation Group  
C019 — Sidebar Navigation Item  
C020 — Breadcrumb  
C021 — Page Header  
C022 — Page Tabs  
C023 — Command Palette  
C024 — Global Search  
C025 — Favorites Menu  
C026 — Recent Pages Menu  
C027 — User Profile Menu  
C028 — Notification Center  
C029 — Approval Counter  
C030 — Operational Status Bar

## Action and input components

C031 — Primary Button  
C032 — Secondary Button  
C033 — Tertiary Button  
C034 — Destructive Button  
C035 — Icon Button  
C036 — Split Button  
C037 — Dropdown Menu  
C038 — Text Input  
C039 — Search Input  
C040 — Text Area  
C041 — Select  
C042 — Multi-Select  
C043 — Combobox  
C044 — Checkbox  
C045 — Radio Group  
C046 — Toggle  
C047 — Date Picker  
C048 — Date Range Picker  
C049 — Time Picker  
C050 — Number Input  
C051 — Password Input  
C052 — Secret Input  
C053 — File Upload  
C054 — Tag Input  
C055 — Form Field  
C056 — Form Section  
C057 — Validation Message  
C058 — Wizard Stepper  
C059 — Filter Bar  
C060 — Saved Filter

## Data display components

C061 — Enterprise Data Table  
C062 — Table Toolbar  
C063 — Column Configuration  
C064 — Table Pagination  
C065 — Row Selection  
C066 — Bulk Action Bar  
C067 — Resource Card  
C068 — Metric Card  
C069 — KPI Trend Card  
C070 — Status Badge  
C071 — Health Indicator  
C072 — Freshness Indicator  
C073 — Permission Indicator  
C074 — Source Provenance Badge  
C075 — Entity Avatar  
C076 — Provider Logo  
C077 — User Avatar Group  
C078 — Property List  
C079 — Key-Value Inspector  
C080 — Description List  
C081 — Activity Timeline  
C082 — Event Timeline  
C083 — Version History  
C084 — Relationship List  
C085 — Resource Summary Card

## Visualization components

C086 — Line Chart  
C087 — Bar Chart  
C088 — Area Chart  
C089 — Donut Chart  
C090 — Heatmap  
C091 — Metric Sparkline  
C092 — Dependency Graph  
C093 — Entity Relationship Graph  
C094 — Workflow Canvas  
C095 — Integration Flow Canvas  
C096 — Workflow Node  
C097 — Workflow Connection Edge  
C098 — Execution Waterfall  
C099 — Trace Timeline  
C100 — Chart Filter Controls

## Operational components

C101 — Connector Card  
C102 — Connection Status Card  
C103 — Provider Account Card  
C104 — AI Host Card  
C105 — MCP Server Card  
C106 — MCP Tool Card  
C107 — Capability Card  
C108 — Model Card  
C109 — Agent Card  
C110 — Knowledge Source Card  
C111 — Data Stream Card  
C112 — Pipeline Stage Card  
C113 — Workflow Run Card  
C114 — Execution Result Card  
C115 — Incident Card  
C116 — Diagnostic Panel  
C117 — Connection Authorization Panel  
C118 — Credential Scope Inspector  
C119 — API Endpoint Card  
C120 — API Request Builder

## Technical and governance components

C121 — JSON Viewer  
C122 — Code Editor  
C123 — Schema Viewer  
C124 — Schema Mapping Editor  
C125 — Logs Explorer  
C126 — Trace Inspector  
C127 — Request and Response Viewer  
C128 — Permission Matrix  
C129 — Role Capability Matrix  
C130 — Policy Builder  
C131 — Approval Card  
C132 — Approval Review Panel  
C133 — Before-and-After Comparison  
C134 — Risk Assessment Panel  
C135 — Execution Plan Viewer  
C136 — Evidence Viewer  
C137 — Audit Record Viewer  
C138 — Reconciliation Panel  
C139 — Idempotency Metadata Panel  
C140 — Technical Resource Inspector

## Twin and business context components

C141 — Twin Insight Card  
C142 — Twin Proposal Card  
C143 — Twin Context Panel  
C144 — Twin Interaction Composer  
C145 — Twin Work Queue  
C146 — Goal Progress Card  
C147 — Objective Card  
C148 — Business Signal Card  
C149 — Context Coverage Card  
C150 — Entity 360 Header  
C151 — Account 360 Header  
C152 — Context Source Inspector  
C153 — Memory Record Card  
C154 — Continuity Session Card  
C155 — Context Handoff Panel  
C156 — Business Context Block  
C157 — Governed Action Block  
C158 — Knowledge Citation Block  
C159 — Document Block Editor  
C160 — Collaborative Canvas

## Feedback and overlay components

C161 — Modal Dialog  
C162 — Confirmation Dialog  
C163 — Contextual Drawer  
C164 — Right Inspector  
C165 — Popover  
C166 — Tooltip  
C167 — Toast Notification  
C168 — Inline Alert  
C169 — Skeleton Loader  
C170 — Progress Indicator  
C171 — Empty State  
C172 — Error State  
C173 — Permission Denied State  
C174 — Disconnected State  
C175 — Stale Data State  
C176 — Partial Data State  
C177 — Service Unavailable State  
C178 — Retry Panel  
C179 — Unsaved Changes Warning  
C180 — Approval Required State

All components must include applicable default, hover, active, selected, focused, disabled, loading and error variants.

Use semantic naming, reusable variants, accessible interactions and consistent spacing.

---

# PART 9 — PAGE TEMPLATES

Create 30 reusable page templates.

T01 — Authentication Page  
T02 — Guided Onboarding Wizard  
T03 — Operational Dashboard  
T04 — Resource List  
T05 — Resource Detail  
T06 — Marketplace Catalog  
T07 — Marketplace Resource Detail  
T08 — Configuration Form  
T09 — Integration Builder  
T10 — Workflow Builder  
T11 — Graph Explorer  
T12 — Entity 360  
T13 — Account 360  
T14 — Permission Matrix  
T15 — Activity Timeline  
T16 — Approval Inbox  
T17 — Approval Review  
T18 — Audit Explorer  
T19 — Execution Detail  
T20 — Logs Explorer  
T21 — Trace Explorer  
T22 — Developer Playground  
T23 — Knowledge Library  
T24 — Document and Canvas Editor  
T25 — Twin Home  
T26 — Business Workbench  
T27 — Organization Administration  
T28 — Billing and Usage  
T29 — Settings  
T30 — Operational Incident and Recovery

Every numbered screen must use one or more of these templates.

Do not create a completely different visual language for each module.

---

# PART 10 — COMPLETE NUMBERED SCREEN INVENTORY

Generate all 400 functional screens below.

Each screen must have:

- Unique global screen ID.
- Screen title.
- Owning application.
- Navigation group.
- Canonical parent page ID where applicable.
- Route or parent route.
- Screen purpose.
- Authorized audience.
- Required components.
- Data requirements.
- Primary and secondary actions.
- Related screens.
- Applicable operational states.
- API and capability dependencies.
- Governance requirements.
- Acceptance criteria.

Canonical Platform page identifiers PL01–PL42 must remain unchanged.

The S-series identifiers are design inventory identifiers, not replacements for existing production routes.

---

# MODULE 01 — ONE AUTH, ONBOARDING AND ACTIVATION

## S001–S025 | 25 screens

S001 — Platform Welcome  
S002 — Sign In  
S003 — Create Account  
S004 — Social Identity Selection  
S005 — Enterprise SSO Entry  
S006 — AI Host Identity Entry  
S007 — Authentication Callback  
S008 — Account Verification  
S009 — Account Recovery  
S010 — Invitation Acceptance  
S011 — Organization Selection  
S012 — Create Organization  
S013 — Organization Business Model  
S014 — Industry Selection  
S015 — Organization Profile  
S016 — Workspace Creation  
S017 — Role Selection  
S018 — Responsibilities and Domain Selection  
S019 — Connect AI Host  
S020 — Discover Available Applications  
S021 — Select and Authorize Connections  
S022 — Initial Context Synchronization  
S023 — Capability Activation Review  
S024 — Onboarding Completion  
S025 — Resume Onboarding and Recovery

Primary templates: T01, T02, T08.

Required components:

- Brand identity.
- Authentication forms.
- Social identity options.
- SSO configuration entry.
- Organization selector.
- Workspace selector.
- Stepper.
- Industry and role selectors.
- Provider cards.
- AI host cards.
- Permission review.
- Progress indicators.
- Activation checklist.
- Recovery panels.

Required journeys:

Web-first journey:

Website → Sign up → One Auth → Organization → Workspace → Role → AI Host → Connector Discovery → Authorization → Activation → Platform.

AI-host-first journey:

AI Host → Spine Network → One Auth → Organization Resolution → Workspace Binding → Discovery → Activation → Platform or Workbench.

Onboarding must be resumable.

Do not assume discovery automatically grants authorization.

---

# MODULE 02 — PLATFORM HOME AND OVERVIEW

## S026–S035 | 10 screens

S026 — Platform Home  
S027 — Getting Started Dashboard  
S028 — Activation Hub Overview  
S029 — Platform Readiness Dashboard  
S030 — Administrative Activity  
S031 — Notifications Center  
S032 — My Queue  
S033 — Favorites and Recent Resources  
S034 — Platform Usage Overview  
S035 — Platform Attention and Recommendations

Canonical parents: PL01, PL02, PL14, PL35, PL36.

Primary templates: T03, T04, T15.

Platform Home components:

- Organization summary.
- Workspace summary.
- Readiness scorecard.
- Connected applications count.
- Active integrations count.
- Available MCP tools.
- Enabled capabilities.
- AI host connectivity.
- Agent activity.
- Context coverage.
- Data freshness.
- Pending approvals.
- Automation activity.
- Platform health.
- Usage metrics.
- Recent activity.
- Twin recommendations.
- Attention-required table.
- Quick actions.

Every metric must link to its corresponding filtered records.

Show unavailable metrics as unavailable, not zero.

---

# MODULE 03 — ORGANIZATION AND ONE ACCESS

## S036–S055 | 20 screens

S036 — Organization Overview  
S037 — Organization Profile and Settings  
S038 — Organization Operating Model  
S039 — Organization Structure  
S040 — Workspace Registry  
S041 — Workspace Detail  
S042 — Create and Configure Workspace  
S043 — Business Account Scopes  
S044 — Business Account Scope Detail  
S045 — Teams Directory  
S046 — Team Detail  
S047 — Members Directory  
S048 — Member Detail  
S049 — Invite Member  
S050 — Invitations Management  
S051 — Roles Registry  
S052 — Role Detail  
S053 — Role and Permission Editor  
S054 — Effective Access Matrix  
S055 — One Access Self-Service

Canonical parents: PL03, PL04, PL05, PL06.

Primary templates: T04, T05, T08, T14, T27.

Required components:

- Organization cards.
- Organization hierarchy.
- Workspace table.
- Account scope selector.
- Member table.
- Team cards.
- Invitation form.
- Role editor.
- Permission matrix.
- Effective access inspector.
- Scope inheritance visualization.
- Access source explanation.
- Access review history.

Support product-based and service-based organizations.

Organization type, industry, department and role must influence available business context and Workbench projections.

---

# MODULE 04 — INTEGRATION MANAGER

## S056–S075 | 20 screens

S056 — Integration Manager Overview  
S057 — Connected Estate  
S058 — Connected Applications  
S059 — Application Connection Detail  
S060 — Connect Application Wizard  
S061 — Provider Accounts  
S062 — Provider Account Detail  
S063 — Consumer Bindings  
S064 — Consumer Binding Detail  
S065 — Connection Authentication  
S066 — Connection Permissions and Scopes  
S067 — Connection Credential Management  
S068 — Connection Health  
S069 — Connection Diagnostics  
S070 — Connection Reauthorization  
S071 — Data Stream Registry  
S072 — Data Stream Detail  
S073 — Synchronization History  
S074 — Connection Activity and Audit  
S075 — Connection Settings and Revocation

Canonical parents: PL09, PL10, PL11, PL14, PL15.

Primary templates: T03, T04, T05, T08, T19.

Required components:

- Connector cards.
- Connected estate summary.
- Provider account selector.
- Connection table.
- Consumer binding table.
- Authentication status.
- Credential scope inspector.
- Connection health indicators.
- Data stream cards.
- Synchronization timeline.
- Discovery results.
- Reauthorization wizard.
- Diagnostics panel.
- Revocation confirmation.
- Audit history.

Distinguish:

- Provider.
- Connector definition.
- Provider account.
- Connection.
- Credential authority.
- Consumer binding.
- Host-managed connection.
- Direct connection where supported.
- Discovered capability.
- Authorized capability.

Connection readiness must reflect multiple dimensions, including identity, authentication, scopes, binding, health and verified operations.

Do not create duplicate provider connections when an authorized existing connection can be reused.

---

# MODULE 05 — INTEGRATION CONSOLE

## S076–S095 | 20 screens

S076 — Integration Console Overview  
S077 — Integration Registry  
S078 — Integration Detail  
S079 — Create Integration  
S080 — Integration Flow Builder  
S081 — Trigger Configuration  
S082 — Source Configuration  
S083 — Destination Configuration  
S084 — Field Mapping Editor  
S085 — Transformation Editor  
S086 — Integration Conditions  
S087 — Integration Validation  
S088 — Integration Test Console  
S089 — Integration Executions  
S090 — Execution Detail  
S091 — Execution Trace  
S092 — Integration Error Management  
S093 — Retry and Recovery  
S094 — Integration Version History  
S095 — Integration Deployment and Settings

Canonical parent mapping: PL09, PL24, PL29, PL30, PL31, PL40, according to actual owner contracts.

Primary templates: T04, T05, T09, T19, T21.

Required components:

- Integration canvas.
- Trigger nodes.
- Source and destination nodes.
- Transformation nodes.
- Mapping editor.
- JSON schema viewer.
- Validation panel.
- Input and output inspector.
- Test execution controls.
- Execution timeline.
- Logs.
- Trace waterfall.
- Error details.
- Retry controls.
- Version comparison.
- Deployment status.

Integration Manager manages connections and connectivity.

Integration Console manages configured integration flows, transformations, execution and troubleshooting.

Keep these experiences distinct.

---

# MODULE 06 — CONNECTOR MARKETPLACE

## S096–S110 | 15 screens

S096 — Connector Marketplace Home  
S097 — Connector Categories  
S098 — Connector Search Results  
S099 — CRM and Revenue Connectors  
S100 — Communication and Collaboration Connectors  
S101 — Knowledge and Document Connectors  
S102 — Engineering and Project Connectors  
S103 — Finance and Operations Connectors  
S104 — Data and Infrastructure Connectors  
S105 — AI and Intelligence Connectors  
S106 — Connector Detail  
S107 — Connector Capability Explorer  
S108 — Connector Authentication Requirements  
S109 — Connector Installation and Authorization  
S110 — Installed Connectors Management

Canonical parents: PL12, PL11, PL14.

Primary templates: T06, T07, T08.

Required components:

- Marketplace search.
- Category navigation.
- Provider logos.
- Connector cards.
- Availability indicators.
- Installed status.
- Supported entities.
- Supported operations.
- Authentication requirements.
- Permission scopes.
- Capability preview.
- Connection reuse selector.
- Install or connect action.
- Documentation links.

Use recognizable provider identities such as Salesforce, HubSpot, Google Workspace, Microsoft 365, Slack, Notion, Linear, Jira, GitHub and Stripe.

Only show a connector as available when supported by the actual catalog.

Clearly distinguish host-managed, directly managed and custom connector mechanisms.

---

# MODULE 07 — MCP MARKETPLACE

## S111–S125 | 15 screens

S111 — MCP Marketplace Home  
S112 — MCP Server Categories  
S113 — MCP Server Search  
S114 — MCP Server Detail  
S115 — MCP Publisher Profile  
S116 — MCP Server Documentation  
S117 — MCP Tool Preview  
S118 — MCP Resource Preview  
S119 — MCP Prompt Preview  
S120 — MCP Compatibility Review  
S121 — MCP Security and Permission Review  
S122 — Add MCP Server Wizard  
S123 — MCP Authentication Configuration  
S124 — MCP Installation Review  
S125 — Installed MCP Servers

Canonical parents: PL13, PL14, PL15, PL41.

Primary templates: T06, T07, T08.

Required components:

- MCP server cards.
- Publisher information.
- Transport information.
- Server endpoint metadata.
- Compatibility indicators.
- Tool preview.
- Resource preview.
- Prompt preview.
- Authentication configuration.
- Security review.
- Permission review.
- Installation wizard.

Marketplace discovery does not grant execution authority.

Every installation must establish the correct tenant binding.

---

# MODULE 08 — SPINE NETWORK AND TENANT MCP POOL

## S126–S145 | 20 screens

S126 — Spine Network Overview  
S127 — Tenant MCP Pool  
S128 — MCP Server Registry  
S129 — MCP Server Detail  
S130 — Register Custom MCP Server  
S131 — MCP Transport Configuration  
S132 — MCP Server Authentication  
S133 — MCP Discovery Console  
S134 — MCP Discovery Results  
S135 — MCP Tool Registry  
S136 — MCP Tool Detail  
S137 — MCP Tool Schema Explorer  
S138 — MCP Tool Playground  
S139 — MCP Resources Explorer  
S140 — MCP Prompts Explorer  
S141 — MCP Tool Permissions  
S142 — Capability Route Bindings  
S143 — MCP Execution History  
S144 — MCP Execution Trace and Diagnostics  
S145 — MCP Publishing and Distribution

Canonical parents: PL13, PL15, PL16, PL41.

Primary templates: T03, T04, T05, T14, T19, T22.

Required components:

- Tenant MCP Pool dashboard.
- Server registry table.
- Tool registry table.
- Server health cards.
- Tool schema viewer.
- JSON request editor.
- Structured response viewer.
- Tool playground.
- Authentication configuration.
- Permission matrix.
- Capability binding editor.
- Routing visualization.
- Execution timeline.
- Trace inspector.
- Publication status.

Each tenant must have its own logically isolated MCP Pool.

Global catalogs and shared infrastructure may exist, but tenant credentials, bindings, enabled capabilities, permissions, quotas and audit records must remain isolated.

Tool testing must respect authorization and governance.

---

# MODULE 09 — AI HOSTS AND MODELS

## S146–S155 | 10 screens

S146 — AI Hosts Overview  
S147 — Connected AI Hosts  
S148 — AI Host Detail  
S149 — Connect AI Host  
S150 — Host Capabilities and Bindings  
S151 — AI Model Catalog  
S152 — AI Model Detail  
S153 — Model Provider Configuration  
S154 — Model Routing and Fallback  
S155 — Model Usage and Performance

Canonical parents: PL10, PL17.

Primary templates: T03, T04, T05, T08.

Required components:

- AI host cards.
- Host connection status.
- Host capability matrix.
- Model catalog.
- Model cards.
- Provider configuration.
- Routing rules.
- Fallback chain.
- Usage charts.
- Latency metrics.
- Cost and quota indicators.
- Model availability.

Support ChatGPT, Claude, Gemini, Cursor, Devin and compatible hosts when available.

Distinguish AI hosts from model providers and individual models.

---

# MODULE 10 — AGENTS AND INTELLIGENCE RUNTIME

## S156–S165 | 10 screens

S156 — Intelligence Runtime Overview  
S157 — Agent Registry  
S158 — Agent Detail  
S159 — Agent Configuration  
S160 — Agent Delegation and Responsibilities  
S161 — Agent Execution History  
S162 — Agent Execution Trace  
S163 — Sentinel Signals and Monitoring Rules  
S164 — Adaptive Tuning Console  
S165 — Intelligence Runtime Diagnostics

Canonical parents: PL18, PL20, PL21.

Primary templates: T03, T04, T05, T19, T21.

Required components:

- Agent registry.
- Agent cards.
- Delegation hierarchy.
- Responsibility mapping.
- Agent capability assignments.
- Execution history.
- Trace viewer.
- Sentinel rule builder.
- Signal cards.
- Adaptive tuning recommendations.
- Runtime health.
- Human intervention controls.

Agents must operate within authorized context and capability boundaries.

Adaptive tuning recommendations must not silently change production behavior.

---

# MODULE 11 — CAPABILITY MANAGER

## S166–S180 | 15 screens

S166 — Capability Manager Overview  
S167 — Capability Catalog  
S168 — Capability Detail  
S169 — Capability Configuration  
S170 — Capability Activation  
S171 — Capability Dependency Graph  
S172 — Capability Tool Bindings  
S173 — Capability Route Configuration  
S174 — Role-to-Capability Matrix  
S175 — Capability Permissions  
S176 — Capability Test Console  
S177 — Capability Execution History  
S178 — Capability Versions  
S179 — Skills, Plugins and Domain Packages  
S180 — Capability Readiness and Diagnostics

Canonical parents: PL15, PL16, PL19.

Primary templates: T03, T04, T05, T11, T14, T22.

Required components:

- Capability cards.
- Capability registry.
- Input and output contracts.
- Dependency graph.
- Tool binding editor.
- Role capability matrix.
- Policy indicators.
- Activation controls.
- Test playground.
- Execution results.
- Version history.
- Readiness indicators.

A capability is a governed business or technical operation.

A discovered tool is not automatically an enabled capability.

An enabled capability is not automatically authorized for every user.

---

# MODULE 12 — SPINE FABRIC AND BUSINESS CONTEXT

## S181–S200 | 20 screens

S181 — Spine Fabric Overview  
S182 — Business Context Dashboard  
S183 — Entity Explorer  
S184 — Entity 360  
S185 — Account 360  
S186 — Relationship Explorer  
S187 — Business Context Graph  
S188 — Context Sources  
S189 — Data Source Registry  
S190 — Data Source Detail  
S191 — Base Spine Schema Registry  
S192 — Schema Detail  
S193 — Schema Mapping Editor  
S194 — Identity Resolution  
S195 — Data Quality Dashboard  
S196 — Data Conflicts and Resolution  
S197 — Data Lineage and Provenance  
S198 — Business Signals and Events  
S199 — Context Coverage and Freshness  
S200 — Goals, Objectives and Metric Definitions

Canonical parents: PL22, PL23, PL24, PL25, PL39.

Primary templates: T03, T04, T05, T11, T12, T13.

Required components:

- Context coverage cards.
- Entity registry.
- Entity 360 header.
- Account 360 header.
- Relationship graph.
- Source provenance.
- Schema viewer.
- Mapping editor.
- Identity resolution comparison.
- Data quality metrics.
- Conflict review.
- Lineage visualization.
- Event timeline.
- Freshness indicators.
- Goal and metric cards.

Support entities including:

- Organizations.
- Accounts.
- Contacts.
- People.
- Opportunities.
- Contracts.
- Projects.
- Products.
- Tickets.
- Tasks.
- Meetings.
- Communications.
- Documents.
- Goals.
- Metrics.
- Risks.
- Decisions.
- Events.
- Signals.

Use canonical Account ID for account-scoped business context.

Clearly distinguish source facts, derived information, AI inferences and unresolved conflicts.

---

# MODULE 13 — KNOWLEDGE, MEMORY AND CONTINUITY

## S201–S215 | 15 screens

S201 — Knowledge Overview  
S202 — Knowledge Source Registry  
S203 — Knowledge Library  
S204 — Knowledge Document Detail  
S205 — Knowledge Ingestion  
S206 — Ingestion History  
S207 — Search and Retrieval Playground  
S208 — Memory Overview  
S209 — Organizational Memory  
S210 — Operational Continuity  
S211 — Conversational Continuity  
S212 — Memory Record Review  
S213 — Continuity Sessions  
S214 — Cross-Host Context Handoff  
S215 — Memory and Retention Policies

Canonical parents: PL26, PL27, PL28, PL38.

Primary templates: T03, T04, T05, T23, T24.

Required components:

- Knowledge source cards.
- Document library.
- Document preview.
- Source attribution.
- Retrieval results.
- Ingestion progress.
- Memory record cards.
- Memory review controls.
- Continuity session cards.
- Handoff panel.
- Retention configuration.
- Context visibility indicators.

Distinguish durable business truth, operational continuity and conversational memory.

Show what context is available, its source, freshness, ownership and authorization.

---

# MODULE 14 — AUTOMATION AND PIPELINES

## S216–S230 | 15 screens

S216 — Automation Overview  
S217 — Workflow Registry  
S218 — Workflow Templates  
S219 — Workflow Builder  
S220 — Workflow Detail  
S221 — Trigger and Schedule Configuration  
S222 — Workflow Action Configuration  
S223 — Workflow Conditions and Branching  
S224 — Workflow Test and Validation  
S225 — Pipeline Registry  
S226 — Pipeline Detail and Stages  
S227 — Pipeline Run History  
S228 — Workflow Run History  
S229 — Run Detail and Recovery  
S230 — Automation Versions and Publication

Canonical parents: PL29, PL30, PL31.

Primary templates: T03, T04, T05, T10, T19.

Required components:

- Workflow canvas.
- Trigger nodes.
- Connector nodes.
- MCP tool nodes.
- Context retrieval nodes.
- AI reasoning nodes.
- Condition nodes.
- Transformation nodes.
- Approval nodes.
- Governed execution nodes.
- Notification nodes.
- Node inspector.
- Input and output mapping.
- Schedule builder.
- Validation.
- Test execution.
- Run history.
- Retry and recovery.
- Version comparison.

Represent the normalization pipeline where applicable:

Analyze → Classify → Filter → Refine → Extract → Validate → Sanity → Normalize.

AI-generated workflows must remain subject to applicable governance.

---

# MODULE 15 — GOVERNANCE AND APPROVALS

## S231–S245 | 15 screens

S231 — Governance Overview  
S232 — Approval Inbox  
S233 — Approval Detail  
S234 — Action Proposal Registry  
S235 — Action Proposal Detail  
S236 — Execution Plan Review  
S237 — Policy Registry  
S238 — Policy Detail  
S239 — Policy Builder  
S240 — Governed Execution Registry  
S241 — Governed Execution Detail  
S242 — Provider Readback and Reconciliation  
S243 — Audit Trail  
S244 — Audit Evidence Detail  
S245 — Risk, Exceptions and Human Control

Canonical parents: PL32, PL33, PL34.

Primary templates: T03, T04, T16, T17, T18, T19.

Required components:

- Approval queue.
- Proposal cards.
- Requesting actor.
- Target resource.
- Context citations.
- Before-and-after comparison.
- Risk assessment.
- Policy evaluation.
- Exact execution plan.
- Plan identity and verification.
- Approve action.
- Reject action.
- Request changes.
- Execution timeline.
- Provider response.
- Readback evidence.
- Reconciliation result.
- Audit history.

Represent the governed lifecycle:

Context retrieval → Proposal → Execution plan → Plan freeze and verification → Required approval → Provider execution → Readback → Reconciliation → Verified promotion → Audit evidence.

Approval must apply to the exact authorized plan where required.

Do not imply every read, preference change or draft requires human approval.

Do not represent a successful API response as verified business completion without required readback and reconciliation.

---

# MODULE 16 — OBSERVABILITY AND OPERATIONS

## S246–S255 | 10 screens

S246 — Observability Overview  
S247 — Service Health  
S248 — Connector and MCP Health  
S249 — Intelligence Runtime Health  
S250 — Execution Monitoring  
S251 — Logs Explorer  
S252 — Trace Explorer and Detail  
S253 — Metrics Explorer  
S254 — Incidents and Alerts  
S255 — Operational Diagnostics and Recovery

Canonical parents: PL35, PL36.

Primary templates: T03, T20, T21, T30.

Required components:

- Service health matrix.
- Availability charts.
- Latency charts.
- Error rates.
- Throughput metrics.
- Logs explorer.
- Trace waterfall.
- Correlation IDs.
- Incident cards.
- Alert configuration.
- Dependency graph.
- Diagnostics.
- Recovery actions.

Support statuses:

- Healthy.
- Degraded.
- Disconnected.
- Unauthorized.
- Failed.
- Rate limited.
- Stale.
- Unknown.
- Not configured.

Never convert missing telemetry into a healthy status.

---

# MODULE 17 — DEVELOPER EXPERIENCE AND SECURITY

## S256–S265 | 10 screens

S256 — Developer Home  
S257 — API Explorer  
S258 — API Endpoint Detail  
S259 — API Playground  
S260 — Developer Applications and Registration  
S261 — API Keys and Service Identities  
S262 — Webhooks and Event Subscriptions  
S263 — Security and Enterprise Access  
S264 — Identity Providers, Sessions and Access Reviews  
S265 — Environments and Configuration Releases

Canonical parents: PL07, PL08, PL40, PL41.

Primary templates: T03, T04, T05, T08, T22.

Required components:

- API catalog.
- Endpoint documentation.
- Request builder.
- Response viewer.
- Authentication configuration.
- API key management.
- Service identity management.
- Developer application registration.
- Webhook configuration.
- Event subscription table.
- Security settings.
- Session registry.
- Environment selector.
- Configuration version history.

Use masked credentials.

Never display secrets unnecessarily.

Do not invent endpoint contracts.

Map API operations to existing versioned platform contracts.

---

# MODULE 18 — BILLING, SETTINGS AND SUPPORT

## S266–S275 | 10 screens

S266 — Subscription Overview  
S267 — Plans and Entitlements  
S268 — Usage, Budgets and Limits  
S269 — Billing History and Invoices  
S270 — Payment Methods and Billing Settings  
S271 — Data Lifecycle, Export and Retention  
S272 — My Profile  
S273 — Preferences and Appearance  
S274 — Notifications and Personal Connections  
S275 — Help, Documentation and Support

Canonical parents: PL36, PL37, PL38, PL42.

Primary templates: T03, T04, T08, T28, T29.

Required components:

- Subscription summary.
- Plan comparison.
- Entitlement table.
- Usage charts.
- Budget controls.
- Connected tool usage.
- Active stream usage.
- Operator seat usage.
- AI and execution usage.
- Invoice table.
- Payment method management.
- Data export controls.
- Retention settings.
- Profile editor.
- Appearance preferences.
- Support center.

Do not invent final pricing.

Use illustrative pricing only when explicitly identified as design fixture data.

---

# MODULE 19 — AI HOME AND TWIN WORKBENCH

## S276–S300 | 25 screens

S276 — AI Home  
S277 — Twin Home  
S278 — Twin Context Overview  
S279 — Twin Responsibilities  
S280 — Twin Goals and Objectives  
S281 — Twin Priorities  
S282 — Twin Work Queue  
S283 — Twin Active Work  
S284 — Twin Work Detail  
S285 — Twin Plans  
S286 — Twin Plan Detail  
S287 — Twin Proposals  
S288 — Twin Proposal Detail  
S289 — Twin Decisions and Approvals  
S290 — Twin Business Insights  
S291 — Twin Signals and Risks  
S292 — Twin Context Gaps  
S293 — Twin Connected Capabilities  
S294 — Twin Knowledge and Memory  
S295 — Twin Continuity  
S296 — Twin Cross-Host Handoff  
S297 — Twin Application Mode  
S298 — Twin Canvas Mode  
S299 — Twin Interaction and Activity History  
S300 — Twin Preferences and Human Control

Owning application: Spine Intelligence Platform.

Primary templates: T25, T26, T24, T17.

Required components:

- Twin Home dashboard.
- Role-aware context summary.
- Responsibilities panel.
- Goal progress.
- Priority work cards.
- Work queue.
- Active plans.
- Proposed actions.
- Decisions requiring human intervention.
- Context coverage.
- Business insights.
- Risk signals.
- Capability availability.
- Knowledge citations.
- Memory records.
- Continuity sessions.
- Interaction composer.
- Collaborative canvas.
- Governed action blocks.
- Human control settings.

Twin is one dynamically role-aware intelligence capability.

Do not create separate products called Founder Twin, Sales Twin, Engineering Twin or Customer Success Twin.

Twin adapts according to:

- Tenant.
- Organization.
- Workspace.
- Business-account scope.
- Role.
- Industry.
- Department.
- Responsibilities.
- Goals.
- Permissions.
- Connected applications.
- Available capabilities.
- Authorized context.
- Approval authority.

Twin is not merely a chatbot.

Its primary experience is business context, work, plans, proposals, decisions, intelligence and operational continuity.

AI Home and Twin Workbench must remain Platform-owned and independently consumable.

---

# MODULE 20 — INTERNAL PLATFORM ADMIN

## S301–S350 | 50 screens

S301 — Platform Admin Home  
S302 — Global Platform Health  
S303 — Tenant Registry  
S304 — Tenant Detail  
S305 — Tenant Provisioning  
S306 — Tenant Configuration  
S307 — Tenant Health and Usage  
S308 — Workspace Registry  
S309 — Workspace Diagnostics  
S310 — Global User Registry  
S311 — User Identity Detail  
S312 — One Access Console  
S313 — Identity Diagnostics  
S314 — Authentication Session Diagnostics  
S315 — Global Role and Policy Registry  
S316 — Global Connector Catalog  
S317 — Connector Registration  
S318 — Connector Version Management  
S319 — Connector Runtime Operations  
S320 — Connection Diagnostics  
S321 — Global MCP Catalog  
S322 — MCP Server Registration  
S323 — MCP Tenant Bindings  
S324 — MCP Tool Registry  
S325 — MCP Runtime Operations  
S326 — Global Capability Registry  
S327 — Capability Publication  
S328 — Capability Routing Operations  
S329 — Global Agent Registry  
S330 — Agent Runtime Operations  
S331 — AI Provider Management  
S332 — Global Model Routing  
S333 — Intelligence Runtime Operations  
S334 — Spine Fabric Operations  
S335 — Data Pipeline Operations  
S336 — Queue Monitoring  
S337 — Dead Letter Queue Management  
S338 — Service Registry  
S339 — Infrastructure Dependencies  
S340 — Deployment Environments  
S341 — Deployment History  
S342 — Release Management  
S343 — Feature Flags  
S344 — Global Observability  
S345 — Global Logs and Traces  
S346 — Global Audit and Evidence  
S347 — Security Operations  
S348 — Incident and Recovery Management  
S349 — Commercial, Usage and Billing Operations  
S350 — Internal Settings and Support Operations

Owning application: Spine Platform Admin.

Primary templates: T03, T04, T05, T14, T18, T20, T21, T27, T30.

Required components:

- Global tenant table.
- Tenant health dashboard.
- Tenant scope selector.
- Identity diagnostics.
- Effective access inspector.
- Global registry tables.
- Runtime configuration.
- Queue metrics.
- Dead letter queue explorer.
- Service dependency graph.
- Deployment timeline.
- Release controls.
- Environment management.
- Feature flag editor.
- Security events.
- Global logs.
- Incident management.
- Recovery controls.
- Commercial operations dashboard.
- Audit evidence.

Internal administration must be separately authorized.

Customer context access must be explicitly scoped, permitted and audited.

Do not provide unrestricted tenant impersonation or silent customer data access.

---

# MODULE 21 — SHARED SPINEWORKSPACE WORKBENCH

## S351–S400 | 50 screens

S351 — Workbench Home  
S352 — My Work  
S353 — My Inbox  
S354 — My Tasks  
S355 — My Queue  
S356 — My Approvals  
S357 — My Notifications  
S358 — Recent Work  
S359 — Favorites  
S360 — Global Business Search  
S361 — Email Workspace  
S362 — Email Detail  
S363 — Calendar Workspace  
S364 — Meeting Detail  
S365 — Chat and Communications  
S366 — Calls and Conversation Records  
S367 — Personal Notes  
S368 — Knowledge Workspace  
S369 — Brainstorming Workspace  
S370 — Personal Activity  
S371 — Business Domain Selector  
S372 — Executive and Strategy Workbench  
S373 — Sales and Pipeline Workbench  
S374 — Revenue Operations Workbench  
S375 — Customer Success Workbench  
S376 — Customer Support Workbench  
S377 — Marketing and Demand Generation Workbench  
S378 — Finance and Billing Workbench  
S379 — Operations and Process Workbench  
S380 — Product and Adoption Workbench  
S381 — Engineering and Delivery Workbench  
S382 — People and Talent Workbench  
S383 — Legal and Compliance Workbench  
S384 — Platform and Administration Workbench  
S385 — Business Account Registry  
S386 — Business Account 360  
S387 — Stakeholders and Relationships  
S388 — Goals and Objectives  
S389 — Business Metrics  
S390 — Risks and Opportunities  
S391 — Business Context Explorer  
S392 — Workbench Application Mode  
S393 — Workbench Canvas Mode  
S394 — Canvas Page and Subpage Navigation  
S395 — Connected Tables and Views  
S396 — Collaborative Document Editor  
S397 — Contextual Twin Inspector  
S398 — Governed Business Action Review  
S399 — Workbench Personalization  
S400 — Workbench Settings and Platform Handoff

Owning application: SpineWorkspace Workbench.

Primary templates: T03, T04, T12, T13, T24, T26.

Required components:

- Workbench shell.
- Domain-aware sidebar.
- Personal, Team and Organization scope controls.
- Priority work.
- Recent activity.
- Quick actions.
- Key business context.
- Goals progress.
- Spine insights.
- Task lists.
- Inbox.
- Calendar.
- Communications.
- Account 360.
- Relationship views.
- Business metrics.
- Editable canvas.
- Connected tables.
- Document blocks.
- Context citations.
- Twin inspector.
- Governed action blocks.

Workbench must support two complementary modes.

Application Mode:

Structured operational business applications with dashboards, tables, records, workflows and actions.

Canvas Mode:

Document-first collaborative workspaces with editable blocks, pages, subpages, connected tables, formulas, comments, business context and governed actions.

Both modes consume the same authoritative business context and capabilities.

Do not build separate platform services for each business domain.

The 13 domain landing screens are representative shared Workbench destinations. Their complete specialized sub-screen inventories may be expanded in subsequent domain design packages.

---

# PART 11 — CANONICAL PLATFORM BOARD PAGE MAPPING

Preserve the following 42 canonical pages from the supplied platform-page-manifest.json.

PL01 — Platform Overview — /overview  
PL02 — Administrative Activity & Notifications — /activity  
PL03 — Organization & Operating Model — /organization  
PL04 — Workspaces & Business-Account Scopes — /workspaces  
PL05 — Teams, Members & Invitations — /organization/members  
PL06 — Roles & Effective Access — /organization/roles  
PL07 — Security & Enterprise Access — /organization/security  
PL08 — Environments & Configuration Releases — /configuration  
PL09 — Integration Manager — /integrations  
PL10 — AI Hosts & Connected Estate — /integrations/hosts  
PL11 — Connections, Provider Accounts & Consumer Bindings — /connections  
PL12 — Connector Marketplace — /marketplace/connectors  
PL13 — MCP Marketplace — /marketplace/mcp  
PL14 — Activation Hub — /activation  
PL15 — MCP Pool & Capability Routing — /integrations/routes  
PL16 — Capability Manager — /capabilities  
PL17 — AI Models & Model Routing — /ai/models  
PL18 — Agents & Delegation — /ai/agents  
PL19 — Skills, Plugins & Domain Packages — /extensions  
PL20 — Sentinel Signals & Monitoring Rules — /ai/signals  
PL21 — Adaptive Tuning — /adaptation  
PL22 — Business Context & Coverage — /context  
PL23 — Base Spine & Schema Releases — /context/schemas  
PL24 — Mappings & Identity Resolution — /context/mappings  
PL25 — Data Quality & Provenance — /context/quality  
PL26 — Knowledge & Retrieval — /knowledge  
PL27 — Memory & Review — /memory  
PL28 — Continuity & Handoffs — /continuity  
PL29 — Automations & Workflows — /automations  
PL30 — Pipelines & Hydration — /pipelines  
PL31 — Schedules, Events & Run History — /runs  
PL32 — Policies & Controls — /governance/policies  
PL33 — Administrative Changes & Approvals — /governance/requests  
PL34 — Audit & Evidence — /audit  
PL35 — Health & Observability — /health  
PL36 — Usage, Budgets & Limits — /usage  
PL37 — Billing & Subscription — /billing  
PL38 — Data Lifecycle, Export & Retention — /data-lifecycle  
PL39 — Goals, Objectives & Metric Definitions — /context/metrics  
PL40 — APIs, Service Identities & Webhooks — /developer  
PL41 — Spine Tools & Host Publication — /developer/mcp  
PL42 — Application Settings & Support — /settings

These are canonical logical routes.

Do not assume every proposed operation is already implemented or deployed.

Map the 219 proposed operations in the manifest to existing owner contracts and actual implementation evidence.

Do not fabricate missing API endpoints.

---

# PART 12 — SCREEN STATE SYSTEM

Every applicable screen must support the following states.

ST01 — Initial loading  
ST02 — Skeleton loading  
ST03 — Ready  
ST04 — Empty  
ST05 — Not configured  
ST06 — Not connected  
ST07 — Disconnected  
ST08 — Permission denied  
ST09 — Unauthorized session  
ST10 — Partial data  
ST11 — Stale data  
ST12 — Synchronization in progress  
ST13 — Discovery in progress  
ST14 — Activation pending  
ST15 — Validation failed  
ST16 — Rate limited  
ST17 — Recoverable error  
ST18 — Service unavailable  
ST19 — Approval required  
ST20 — Approval pending  
ST21 — Approval rejected  
ST22 — Execution queued  
ST23 — Execution running  
ST24 — Execution failed  
ST25 — Execution accepted but not verified  
ST26 — Readback pending  
ST27 — Reconciliation required  
ST28 — Verified completion  
ST29 — Revoked  
ST30 — Archived

Do not count these states as additional functional screens.

Use state variants of the relevant numbered screen.

Every state must explain:

- What happened.
- Which resource is affected.
- Whether data is current.
- What the user is permitted to do.
- The next available action.

---

# PART 13 — INTERACTION PATTERNS

## Resource lists

Include:

- Search.
- Filters.
- Sorting.
- Pagination.
- Column visibility.
- Saved views.
- Row selection.
- Bulk actions where authorized.
- Row-level actions.
- Status.
- Last verified time.
- Resource owner.

## Resource detail

Include:

- Resource identity.
- Summary.
- Status.
- Scope.
- Overview tab.
- Configuration tab.
- Permissions tab.
- Activity tab.
- Diagnostics tab where relevant.
- Related resources.
- Audit history.
- Contextual actions.

## Configuration forms

Include:

- Logical sections.
- Inline validation.
- Required field indicators.
- Contextual help.
- Save draft where supported.
- Save or submit action.
- Unsaved changes protection.
- Version conflict handling.
- Approval requirements where applicable.

## Destructive actions

Include:

- Exact resource identity.
- Impact explanation.
- Dependency warnings.
- Required authorization.
- Confirmation.
- Approval when required.
- Verified outcome.

## Builders

Include:

- Main canvas.
- Node palette.
- Zoom controls.
- Minimap where appropriate.
- Node inspector.
- Validation.
- Input and output mapping.
- Version history.
- Test execution.
- Draft and published states.
- Execution history.

## Technical diagnostics

Include:

- Correlation ID.
- Request ID.
- Resource ID.
- Timestamp.
- Owner service.
- Error classification.
- Request and response metadata.
- Retry availability.
- Evidence.
- Recommended next permitted action.

---

# PART 14 — RESPONSIVE DESIGN AND ACCESSIBILITY

Design primarily for 1440px desktop.

Support:

- 1920px wide desktop.
- 1440px standard desktop.
- 1280px compact desktop.
- 1024px tablet.
- Mobile-compatible essential tasks.

Responsive behavior:

- Collapse sidebar at smaller widths.
- Convert contextual inspectors into drawers.
- Allow controlled horizontal scrolling for complex tables.
- Preserve critical actions.
- Stack dashboard sections where necessary.
- Keep form labels and validation readable.
- Avoid compressing complex graph editors into unusable layouts.

Accessibility requirements:

- WCAG 2.2 AA target.
- Keyboard navigation.
- Visible focus states.
- Accessible labels.
- Semantic landmarks.
- Accessible dialogs.
- Accessible data tables.
- Screen-reader status announcements.
- Color-independent status communication.
- Reduced-motion support.
- Sufficient contrast.

---

# PART 15 — CONNECTED PROTOTYPE JOURNEYS

Create at least 15 complete connected journeys.

## J01 — Web-first onboarding

S001 → S003 → S011 → S012 → S013 → S014 → S016 → S017 → S018 → S019 → S020 → S021 → S022 → S023 → S024 → S026.

## J02 — AI-host-first onboarding

S006 → S007 → S011 → S016 → S017 → S020 → S021 → S023 → S024 → S276.

## J03 — Connect business application

S096 → S106 → S107 → S108 → S109 → S059 → S066 → S068 → S072 → S073.

## J04 — Build integration

S076 → S079 → S080 → S081 → S082 → S083 → S084 → S085 → S087 → S088 → S095 → S089 → S090.

## J05 — Register MCP server

S111 → S114 → S120 → S121 → S122 → S123 → S124 → S127 → S133 → S134 → S135.

## J06 — Enable governed capability

S135 → S136 → S137 → S142 → S168 → S174 → S175 → S176 → S170 → S180.

## J07 — Connect AI host and model

S146 → S149 → S148 → S150 → S151 → S152 → S153 → S154 → S155.

## J08 — Business context hydration

S059 → S071 → S072 → S225 → S226 → S227 → S182 → S183 → S184 → S197.

## J09 — Governed Twin action

S277 → S281 → S287 → S288 → S236 → S233 → S241 → S242 → S244.

## J10 — Cross-host continuity

S277 → S294 → S295 → S296 → S214 → S213 → S276.

## J11 — Workflow automation

S216 → S218 → S219 → S221 → S222 → S223 → S224 → S230 → S228 → S229.

## J12 — Organization administration

S036 → S040 → S042 → S047 → S049 → S051 → S053 → S054 → S055.

## J13 — Developer integration

S256 → S260 → S261 → S257 → S258 → S259 → S262 → S268.

## J14 — Operational incident recovery

S246 → S254 → S252 → S251 → S255 → S093 → S090 → S244.

## J15 — Platform-to-Workbench

S026 → Application Launcher → S351 → S371 → S375 → S386 → S391 → S397 → S398 → S233 → S242.

Every journey must include meaningful transitions, validation, failure handling and recovery.

---

# PART 16 — PLATFORM AUTHORITY AND GOVERNANCE

Every application must respect the existing platform authority model.

Scope requests using verified context:

- Principal.
- Actor type.
- Delegated principal where applicable.
- Tenant.
- Organization.
- Workspace.
- Business account where applicable.
- Provider account where applicable.
- Resource.
- Client or AI host.
- Environment.
- Effective permissions.

A frontend selection does not establish authorization.

A hostname does not establish tenant membership.

A discovered connection does not establish access.

A discovered tool does not establish execution authority.

A successful request does not establish verified completion.

AI-generated information must not silently overwrite authoritative business truth.

Preserve:

- Source provenance.
- Record ownership.
- Data freshness.
- Resource versions.
- Execution correlation.
- Idempotency.
- Approval authority.
- Provider readback.
- Reconciliation.
- Audit evidence.

Use authoritative backend enforcement.

Do not implement security solely through hidden buttons or frontend route guards.

---

# PART 17 — REACT COMPONENT AND PACKAGE ORGANIZATION

Prefer the existing monorepo structure.

Use a logical frontend architecture equivalent to:

apps/
- platform/
- workbench/
- admin/

packages/
- design-tokens/
- ui/
- application-shell/
- navigation/
- platform-client/
- auth-client/
- access-control/
- shared-contracts/
- data-table/
- visualization/
- workflow-builder/
- integration-components/
- intelligence-components/
- governance-components/
- context-components/
- observability-components/
- canvas-components/
- test-fixtures/

Use this as a logical reference, not a mandate to rename existing packages.

Keep reusable components independent of business domain implementations.

Avoid:

- One oversized component containing entire applications.
- Repeated navigation definitions.
- Duplicate API clients.
- Hardcoded tenant identifiers.
- Hardcoded permission assumptions.
- Duplicate connector implementations.
- Unnecessary client-side copies of authoritative state.
- Hardcoded operational metrics.
- Fake successful executions.
- Mock authentication in production.
- Direct unauthorized database access.

Every frontend resource should use the correct platform owner contract.

---

# PART 18 — DESIGN DATA AND FIXTURES

Use consistent illustrative organization data for visual prototypes.

Example organization: Northstar Technologies.

Example business model: B2B SaaS.

Example roles:

- Organization Administrator.
- Platform Administrator.
- Integration Engineer.
- Business Operations Manager.
- Customer Success Manager.
- Developer.
- Security Administrator.

Example connected applications:

- HubSpot.
- Google Workspace.
- Slack.
- Linear.
- GitHub.
- Notion.

Example AI hosts:

- ChatGPT.
- Claude.
- Gemini.

All sample records must be clearly labeled as illustrative design fixtures.

Do not imply these applications are connected in the actual production environment.

Do not display fixture-based health, readiness or execution outcomes as live evidence.

---

# PART 19 — GENERATION PHASES

Generate the entire application in coherent batches.

## Phase 0 — Foundation

Generate:

- Design tokens.
- C001–C180 reusable components.
- T01–T30 page templates.
- Global application shell.
- Navigation registry.
- Screen registry.
- State system.
- Shared interaction patterns.

## Phase 1 — Authentication and Platform Home

Generate S001–S035.

35 functional screens.

## Phase 2 — Organization and Integrations

Generate S036–S095.

60 functional screens.

## Phase 3 — Marketplaces and MCP

Generate S096–S145.

50 functional screens.

## Phase 4 — Intelligence and Capabilities

Generate S146–S180.

35 functional screens.

## Phase 5 — Business Context and Knowledge

Generate S181–S215.

35 functional screens.

## Phase 6 — Automation and Governance

Generate S216–S245.

30 functional screens.

## Phase 7 — Operations, Developers and Settings

Generate S246–S275.

30 functional screens.

## Phase 8 — AI Home and Twin

Generate S276–S300.

25 functional screens.

## Phase 9 — Internal Platform Admin

Generate S301–S350.

50 functional screens.

## Phase 10 — Shared Workbench

Generate S351–S400.

50 functional screens.

## Phase 11 — Connected prototype validation

Connect J01–J15.

Validate navigation, screen consistency, permissions, component reuse, responsive behavior and interaction states.

Do not regenerate the design system for each phase.

Do not change established screen IDs.

---

# PART 20 — SCREEN REGISTRY AND COVERAGE TRACKING

Maintain a structured registry with the following fields:

- screenId.
- canonicalPageId.
- screenName.
- application.
- navigationGroup.
- route.
- parentRoute.
- templateId.
- componentIds.
- purpose.
- userRoles.
- requiredPermissions.
- dataOwners.
- dataRequirements.
- primaryActions.
- secondaryActions.
- relatedScreenIds.
- applicableStates.
- operationIds.
- governanceRequirements.
- designStatus.
- implementationStatus.
- verificationStatus.
- unresolvedDependencies.

Use frame naming conventions:

S026 | PL01 | Platform Home

S056 | PL09 | Integration Manager Overview

S127 | PL15 | Tenant MCP Pool

S277 | Twin Home

S301 | Admin | Platform Admin Home

S351 | Workbench | Workbench Home

For components:

C061 | Enterprise Data Table

For templates:

T04 | Resource List

For connected journeys:

J09 | Governed Twin Action

Every screen must appear exactly once in the functional screen inventory.

Responsive variants, dialogs, component variants and operational states should reference the parent screen.

---

# PART 21 — IMPLEMENTATION READINESS LEVELS

Track the following readiness levels separately.

L0 — Specified but not designed.

L1 — Screen designed or rendered.

L2 — Required operation mapped to an authoritative platform contract.

L3 — Frontend invokes the correct operation.

L4 — Live endpoint responds according to its contract.

L5 — Authorized user completes the operation with verified outcome.

L6 — Complete end-to-end journey includes required audit and execution evidence.

A high-fidelity UX Pilot prototype is not automatically L3, L4, L5 or L6.

Do not claim production readiness based on visual completeness.

---

# PART 22 — FINAL DELIVERABLES

Deliver:

1. Complete product information architecture.
2. Three application shells.
3. Complete navigation registry.
4. 400 individually numbered functional screens.
5. 180 reusable component specifications.
6. 30 reusable page templates.
7. 30 operational state definitions.
8. 15 connected prototype journeys.
9. Light and dark design tokens.
10. Responsive desktop and tablet layouts.
11. Accessible interaction patterns.
12. Editable Figma-ready designs where supported.
13. Reusable React components where supported.
14. Screen-to-component mapping.
15. Screen-to-canonical-page mapping.
16. Screen-to-operation mapping.
17. Screen coverage registry.
18. Frontend implementation handoff.
19. Unresolved backend dependency register.
20. Design and implementation readiness report.

---

# PART 23 — ACCEPTANCE CRITERIA

The design is complete only when:

- Every S001–S400 screen is represented.
- Every canonical PL01–PL42 page is mapped.
- The proposed 219 canonical operations are accounted for in the operation mapping.
- Every application uses the shared design system.
- Every navigation destination has a defined screen.
- Every major action has a defined interaction.
- Authentication and onboarding are coherent.
- Integration Manager and Integration Console remain distinct.
- Connector Marketplace and MCP Marketplace remain distinct.
- Tenant MCP Pool is a first-class platform destination.
- AI Home and Twin Workbench are first-class Platform capabilities.
- Twin is dynamically role-aware.
- Spine Fabric is represented as governed business context.
- Knowledge, memory and continuity are distinct.
- Governance includes required approval, execution, readback and reconciliation.
- Internal Admin is separately authorized.
- Workbench consumes shared platform services.
- Application Mode and Canvas Mode are supported.
- Loading, empty, failure and permission states are designed.
- No fake backend readiness is presented.
- No duplicate platform infrastructure is introduced.
- Existing architectural contracts are preserved.

If the generation system cannot produce all screens in one operation, generate sequential batches while preserving the same project, design system, component registry and screen numbering.

Do not silently omit screens.

Do not reduce the product to a representative dashboard.

Do not replace the existing architecture.

Build the complete Spine Intelligence Platform React web application experience.

Begin with Phase 0: Design System, Component Library, Page Templates, Global Application Shell, Navigation Registry and the complete 400-screen sitemap.

Then proceed through every numbered phase until the full design inventory is complete.
