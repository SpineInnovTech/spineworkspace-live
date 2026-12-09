# Preserved screen target reference

Source: Pasted text(20261203-000910).txt, saved 3 December 2026. Retrieved for this handover on 9 December 2026.

This is the complete source target inventory, preserved for coverage and design handoff. It is not a current code/deployment audit. The source explicitly treats routes, screen IDs and contracts as targets and marks no domain screens complete in that inventory. Current implementation must be verified independently.

Apply the latest product names from the full KT: Spine Platform and Spine Workspace. Historical naming inside the source below is retained for traceability. The target contains 7 shared applications and 13 domain sections including D13 Platform & Administration. The 296 domain-specific screens were independently counted during extraction. Shared application/common Workbench screens are additional.

Do not adopt the illustrative registry example as an already implemented API/schema. Verify current registry definitions first.

Original source: https://chatgpt.com/library?file_id=libfile_9d7ce3791f1c8191a188f2c2e4c0c3ed&account_id=personal

---

# **Spine Workspace — Master Screen Inventory**

The screen architecture should follow the latest application grouping: **seven shared applications, 13 domain Human Workbenches and a common application shell.**

Each domain product package combines its Human Workbench with Agentic Home, Spine Fabric and Platform Console. Marketing distributes these packages, while One Auth and One Access control onboarding and access.

This inventory is the proposed target for Figma, UX Pilot, Lovable and frontend engineering—not a count of screens already implemented.

## **1. Application inventory**

| ID   | Application      | Target path                     | Access                  |
| ---- | ---------------- | ------------------------------- | ----------------------- |
| MKT  | Marketing        | `apps/marketing`                | Public                  |
| AUTH | One Auth         | `apps/one-auth`                 | Identity and onboarding |
| PLT  | Platform Console | `apps/platform`                 | Customer                |
| FAB  | Spine Fabric     | `apps/spine-fabric`             | Customer                |
| AI   | Agentic Home     | `apps/agentic-home`             | Customer                |
| ADM  | Platform Admin   | `apps/admin`                    | Internal operator       |
| DOC  | Documentation    | `apps/docs`                     | Public / restricted     |
| WB   | Human Workbench  | Independent domain repositories | Customer                |

## **2. Shared application shell**

These components are built once and reused across all authenticated customer applications.

| Screen or component   | Functional coverage                                    |
| --------------------- | ------------------------------------------------------ |
| Workspace Home        | Personalized landing destination                       |
| Application Switcher  | Human Workbench, Agentic Home, Fabric, Platform        |
| Domain Switcher       | Authorized domain packages                             |
| Organization Switcher | Authorized organizations                               |
| Workspace Switcher    | Personal, team and organization scope                  |
| Account Selector      | Account-level context                                  |
| Global Search         | Entities, records, documents, applications and actions |
| Command Palette       | Navigation and capability discovery                    |
| Notifications         | System and business notifications                      |
| Universal Inbox       | Messages, assignments and signals                      |
| Approvals Center      | Pending human decisions                                |
| Activity Center       | Recent actions and activity                            |
| Twin Inspector        | Contextual AI interactions                             |
| Context Inspector     | Source, lineage and entity context                     |
| User Profile          | Identity and preferences                               |
| Personal Settings     | Appearance, navigation and customization               |
| Help Center           | Support, documentation and feedback                    |
| Access Denied         | Authorization boundaries                               |
| Session Management    | Session expiry and reauthentication                    |
| Connection Status     | Gateway, context freshness and capability availability |

## **3. Marketing —&#x20;**`apps/marketing`

Public product discovery, commercial packaging and customer acquisition.

| Screen group          | Screens                                                                              |
| --------------------- | ------------------------------------------------------------------------------------ |
| Homepage              | Product landing page                                                                 |
| Product               | Product overview, Human Workbench, Application Mode, Canvas Mode, Agentic Home, Twin |
| Spine Fabric          | Fabric overview, Adaptive Spine, Business Context, Knowledge, Memory, Continuity     |
| Platform              | Platform overview, Integration Manager, Capability Fabric, Governance, Hermes        |
| Solutions             | Solutions overview, 13 individual domain landing pages                               |
| Business Models       | Product-based organizations, Services and consulting organizations                   |
| Industries            | Industry directory, Industry solution details                                        |
| Product Marketplace   | Package catalog, Package details, Package comparison                                 |
| Connector Marketplace | Connector catalog, Connector details, Integration categories                         |
| MCP Marketplace       | MCP server catalog, Server details                                                   |
| AI Ecosystem          | AI hosts, Host integration details, Spine Network MCP                                |
| Accelerators          | Plugins, Skills, Workflows, Accelerators and their detail pages                      |
| Pricing               | Pricing overview, Plan comparison, Usage model, Enterprise inquiry                   |
| Product Demonstration | Interactive product tour, Domain demos, Screenshots                                  |
| Developers            | Developer overview, API introduction, SDK introduction, MCP integration              |
| Trust                 | Security, Data ownership, Governance, Privacy                                        |
| Resources             | Blog, Article details, Guides, FAQs, Release announcements                           |
| Conversion            | Get Started, Request Access, Book Demo, Contact Sales                                |
| Customer Entry        | Sign In, Sign Up, Select Product Package, Connect AI Host                            |
| Legal                 | Terms, Privacy Policy, Cookie Policy                                                 |

### **Domain landing pages**

| ID      | Proposed marketing route             |
| ------- | ------------------------------------ |
| MKT-D01 | `/solutions/executive-strategy`      |
| MKT-D02 | `/solutions/sales`                   |
| MKT-D03 | `/solutions/revenue-operations`      |
| MKT-D04 | `/solutions/account-success`         |
| MKT-D05 | `/solutions/customer-support`        |
| MKT-D06 | `/solutions/marketing`               |
| MKT-D07 | `/solutions/finance`                 |
| MKT-D08 | `/solutions/business-operations`     |
| MKT-D09 | `/solutions/product-adoption`        |
| MKT-D10 | `/solutions/engineering`             |
| MKT-D11 | `/solutions/people-talent`           |
| MKT-D12 | `/solutions/legal-compliance`        |
| MKT-D13 | `/solutions/platform-administration` |

Every domain page presents its Human Workbench, Agentic Home, Spine Fabric, Platform Console, relevant integrations, skills, workflows, business outcomes and commercial entitlements.

The product website must distinguish available products, previews and planned offerings.&#x20;

Pasted text(20261202-070631).txt



## **4. One Auth —&#x20;**`apps/one-auth`

### **Authentication**

| ID      | Screen                      |
| ------- | --------------------------- |
| AUTH-01 | Welcome and Entry           |
| AUTH-02 | Sign In                     |
| AUTH-03 | Create Account              |
| AUTH-04 | Social Authentication       |
| AUTH-05 | AI Host Identity            |
| AUTH-06 | Enterprise SSO              |
| AUTH-07 | Email Verification          |
| AUTH-08 | OTP Verification            |
| AUTH-09 | Multi-factor Authentication |
| AUTH-10 | Forgot Password             |
| AUTH-11 | Reset Password              |
| AUTH-12 | Account Recovery            |
| AUTH-13 | Invitation Acceptance       |
| AUTH-14 | Organization Discovery      |
| AUTH-15 | Account Pending Approval    |
| AUTH-16 | Session Expired             |
| AUTH-17 | Access Denied               |
| AUTH-18 | Authorization Consent       |
| AUTH-19 | Connected Sessions          |
| AUTH-20 | Authentication Callback     |

### **Organization and product onboarding**

| ID     | Screen                                |
| ------ | ------------------------------------- |
| ONB-01 | Acquisition Source                    |
| ONB-02 | Product Package Selection             |
| ONB-03 | Create or Join Organization           |
| ONB-04 | Organization Profile                  |
| ONB-05 | Business Model Selection              |
| ONB-06 | Industry Selection                    |
| ONB-07 | Organization Size                     |
| ONB-08 | User Profile                          |
| ONB-09 | Department and Domain Selection       |
| ONB-10 | Role and Responsibilities             |
| ONB-11 | Account and Portfolio Scope           |
| ONB-12 | Create or Select Workspace            |
| ONB-13 | Team Membership                       |
| ONB-14 | Entitlement Resolution                |
| ONB-15 | Subscription and Plan Selection       |
| ONB-16 | One Access Initialization             |
| ONB-17 | Frontend Beacon Pairing               |
| ONB-18 | Adaptive Spine Initialization         |
| ONB-19 | Connector Discovery                   |
| ONB-20 | Connector Authorization               |
| ONB-21 | Connected AI Host Discovery           |
| ONB-22 | AI Host Authorization                 |
| ONB-23 | MCP Pool Initialization               |
| ONB-24 | Capability Discovery                  |
| ONB-25 | Domain Package Activation             |
| ONB-26 | Initial Context Discovery             |
| ONB-27 | Context Readiness                     |
| ONB-28 | Workbench Selection                   |
| ONB-29 | Workbench Preview                     |
| ONB-30 | Application / Canvas Mode Preferences |
| ONB-31 | Navigation Personalization            |
| ONB-32 | Twin Initialization                   |
| ONB-33 | Workspace Ready                       |

The uploaded specification already includes detailed identity and onboarding journeys through Workbench composition and Twin initialization. The numbering above consolidates that coverage into the latest product-package architecture.&#x20;

## **5. Platform Console —&#x20;**`apps/platform`

Customer-facing integration, capability and platform management.

| Navigation group      | Screens                                                                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                  | Platform Overview, Activity & Readiness, Platform Health, Quick Actions                                                                               |
| Product Marketplace   | Domain Packages, Package Details, Installed Packages, Package Activation, Entitlements                                                                |
| Connector Marketplace | Catalog, Connector Details, Supported Entities, Supported Operations, Compatibility                                                                   |
| MCP Marketplace       | MCP Catalog, Server Details, Tools, Transport Configuration, Version History                                                                          |
| Plugins               | Plugin Catalog, Plugin Details, Installed Plugins                                                                                                     |
| Skills                | Skill Catalog, Skill Details, Skill Activation                                                                                                        |
| Workflows             | Workflow Catalog, Workflow Details, Workflow Builder                                                                                                  |
| Accelerators          | Accelerator Catalog, Accelerator Details, Installed Accelerators                                                                                      |
| AI Hosts              | Host Directory, Connected Hosts, Host Details, Host Permissions, Host Activity                                                                        |
| Integration Manager   | Integrations Overview, Integration List, Integration Details, Create Integration, Connection Health, Sync History, Error Diagnostics                  |
| Activation Manager    | Activation Overview, Activation Queue, Activation Wizard, Dependency Validation, Activation History, Deactivation                                     |
| Configuration Manager | Configuration Overview, Connector Configuration, MCP Configuration, Environment Configuration, Secret References, Version History, Configuration Diff |
| Integration Routes    | Routes Overview, Route Builder, Route Details, Routing Conditions, Route Testing                                                                      |
| Mapping Manager       | Entity Mapping, Field Mapping, Transformation Rules, Schema Mapping, Mapping Validation                                                               |
| Capability Fabric     | Capability Overview, Capability Registry, Capability Details, Capability Dependencies                                                                 |
| MCP Pool              | Tenant MCP Pool, Server Bindings, Tool Bindings, Capability Bindings, Host Bindings, Role Bindings, Usage Limits                                      |
| MCP Registry          | Registered Servers, Tool Registry, Capability Discovery, Version Management                                                                           |
| Spine Network         | Network Overview, Network Map, Connected Applications, Registered Frontends, Connection Manifests                                                     |
| Pipelines             | Pipeline Overview, Pipeline Registry, Pipeline Builder, Pipeline Details, Pipeline Runs, Run Details                                                  |
| Normalization         | Normalization Stages, Processing Queue, Validation Results, Failed Records                                                                            |
| Events                | Event Backbone, Event Streams, Event Details, Dead-letter Queue, Retry Operations                                                                     |
| Governance            | Policy Overview, Policy Registry, Policy Details, Policy Builder, Approval Rules, Permission Policies                                                 |
| Approvals             | Approval Queue, Approval Details, Approval History, Delegated Approval                                                                                |
| Hermes                | Execution Overview, Execution Plans, Plan Inspection, Active Executions, Execution History, Execution Receipts                                        |
| Reconciliation        | Provider Readback, Reconciliation Results, Promotion Status, Failed Execution Recovery                                                                |
| Audit                 | Fortress Audit, Security Events, Authorization Decisions, Correlation Traces                                                                          |
| Developer Platform    | Developer Overview, API Reference, API Playground, MCP Playground, Webhooks, SDKs                                                                     |
| API Access            | API Keys, Service Principals, Capability Scopes, Key Creation, Credential Rotation, Revocation                                                        |
| Organization          | Organization Profile, Workspaces, Teams, Members, Invitations                                                                                         |
| One Access            | Roles, Permissions, Account Scopes, Access Policies, Access Review                                                                                    |
| Billing               | Subscription, Entitlements, Usage, Metering, Quotas, Invoices, Plan Management                                                                        |
| Observability         | Service Health, Integration Health, Capability Health, Performance, Alerts                                                                            |
| Settings              | General Settings, Security Settings, Notification Settings, Environment Settings, Feature Preferences                                                 |
| Support               | Support Cases, Case Details, Support Access Grants                                                                                                    |

**Boundary:** Platform Console manages integrations and capabilities. Spine Fabric owns the contextual data-management experience.

## **6. Spine Fabric —&#x20;**`apps/spine-fabric`

Spine Fabric deserves its own full navigation structure rather than a single data-store page.

### **Spine Fabric**

Unified contextual data and intelligence estate

**Structured Context**

**Unstructured Context**

**Adaptive Schema**

**Knowledge & Memory**

**Relationships**

**Continuity**

**Data Quality**

**Storage & Governance**

| Navigation group      | Screens                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Fabric Home           | Fabric Overview, Context Readiness, Data Estate, Recent Activity                                                    |
| Adaptive Spine        | Schema Overview, Canonical Schema, Organization Schema, Schema Explorer, Schema Versions, Schema Diff               |
| Schema Evolution      | Schema Proposals, Proposed Entities, Proposed Relationships, Validation Results, Schema Approval, Migration History |
| Entity Store          | Entity Types, Entity List, Entity360, Entity Details, Entity History, Entity Inspector                              |
| Relationship Store    | Relationship Explorer, Relationship Graph, Relationship Details, Relationship Types                                 |
| JSONB Store           | Collections, Collection Details, JSONB Document Explorer, Record Details, JSON Viewer, Query Explorer               |
| Book of Records       | Canonical Records, Record Versions, Record History, Source Evidence, Record Reconciliation                          |
| Context Bundles       | Context Bundle Registry, Bundle Details, Context Composition, Context History                                       |
| Projection Store      | Projection Registry, Projection Details, Domain Projections, Projection Preview, Projection Refresh History         |
| Event Store           | Event Streams, Event Explorer, Event Details, Event Timeline, Event Correlation                                     |
| Object Store          | Object Overview, Logical Buckets, Bucket Details, Object Browser, Object Metadata                                   |
| Files                 | File Explorer, File Details, File Preview, Upload, Processing History                                               |
| Documents             | Document Library, Document Viewer, Extracted Content, Document Metadata, Extraction Status                          |
| Media                 | Media Library, Image Viewer, Audio Viewer, Video Viewer, Media Metadata                                             |
| Vector Store          | Vector Indexes, Index Details, Embedding Records, Embedding Jobs, Index Health                                      |
| Semantic Search       | Semantic Search, Hybrid Search, Search Results, Source Evidence, Retrieval Inspector                                |
| Living Knowledge Base | Knowledge Home, Knowledge Collections, Knowledge Pages, Knowledge Graph, Source Documents                           |
| Organization Memory   | Memory Overview, Organizational Memory Records, Decisions, Business History                                         |
| Personal Memory       | Personal Memory Records, Preferences, Work Context, Memory History                                                  |
| Agentic Memory        | Agent Observations, Proposals, Execution Context, Outcomes, Agent Memory History                                    |
| Continuity            | Continuity Overview, Sessions, Checkpoints, Cross-host History, Resume Work, Continuity Timeline                    |
| Triage Queue          | Incoming Records, Classification, Validation, Duplicate Detection, Conflict Resolution, Memory Promotion            |
| Data Quality          | Quality Overview, Completeness, Freshness, Consistency, Duplicate Records, Quality Issues                           |
| Data Lineage          | Lineage Overview, Source-to-Record Graph, Transformation History, Provenance Inspector                              |
| Reconciliation        | Conflicts, Reconciliation Queue, Correction Proposals, Resolution History                                           |
| Storage               | Storage Overview, Usage by Store, Usage by Organization, Logical Storage Health                                     |
| Data Governance       | Access Policies, Retention Policies, Classification Policies, Data Export, Deletion Requests                        |
| Fabric Settings       | Schema Preferences, Search Preferences, Memory Policies, Processing Configuration                                   |

This expands the previously specified Fabric Store coverage, including JSONB, objects, files, vectors, records, projections, memory, quality and lineage.&#x20;

Pasted text(20261202-070631).txt



Physical infrastructure controls remain in Platform Admin. Fabric users operate through authorized logical data interfaces, never direct database credentials.

## **7. Agentic Home —&#x20;**`apps/agentic-home`

AI-native working environment powered by one dynamically role-aware Twin.

| Navigation group   | Screens                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| Twin Home          | Twin Overview, Current Objectives, Recommended Actions, Business Signals, Intelligence Activity       |
| Conversations      | New Conversation, Active Conversation, Chat History, Saved Conversations, Shared Conversations        |
| Conversation Tools | Model Selector, Tool Selector, Context Selector, Source Inspector, Attachment Manager                 |
| Agents             | Agent Registry, Agent Details, Agent Configuration, Agent Activity, Agent Runs                        |
| Models             | Model Catalog, Model Details, Model Providers, Model Preferences, Model Usage                         |
| AI Hosts           | Connected Hosts, Host Details, Host Capabilities, Host Sessions                                       |
| Tools              | Tool Registry, Tool Details, Available Tools, Tool Permissions, Tool Execution History                |
| MCP Capabilities   | Available MCP Servers, Available Tools, Capability Details, Capability Permissions                    |
| Plugins            | Available Plugins, Plugin Details, Installed Plugins                                                  |
| Skills             | Skill Library, Skill Details, Active Skills, Skill Execution                                          |
| Workflows          | Workflow Library, Workflow Details, Workflow Execution, Workflow History                              |
| Research           | Research Workspace, Research Sources, Research Results                                                |
| Business Context   | Context Explorer, Entity360, Context Bundles, Relevant Business Signals                               |
| Knowledge          | Knowledge Search, Retrieved Documents, Source Evidence                                                |
| Memory             | Organization Memory, Personal Memory, Agentic Memory                                                  |
| Continuity         | Session Continuity, Resume Work, Cross-host Context, Checkpoint History                               |
| Proposals          | Proposal Inbox, Proposal Details, Proposed Actions, Proposal Comparison                               |
| Execution Plans    | Plan Overview, Plan Details, Action Parameters, Plan Review                                           |
| Approvals          | Pending Approvals, Approval Details, Decision History                                                 |
| Execution          | Active Executions, Execution Progress, Execution Results, Execution History                           |
| Verification       | Provider Readback, Reconciliation Results, Verified Outcomes                                          |
| Objectives         | Assigned Objectives, Objective Details, Progress, Supporting Evidence                                 |
| Settings           | Twin Preferences, Model Preferences, Context Preferences, Memory Preferences, Tool Permissions, Usage |

All of these consume the same canonical Twin runtime, knowledge, memory, governance and Hermes capabilities.

## **8. Platform Admin —&#x20;**`apps/admin`

Strictly internal Spine InnovTech engineering and operator access.

| Navigation group          | Screens                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| Control Tower             | Global Overview, Platform KPIs, System Status, Operational Alerts                          |
| Tenant Administration     | Tenant Directory, Tenant Details, Tenant Lifecycle, Tenant Isolation, Tenant Usage         |
| Organizations             | Organization Directory, Organization Details, Workspace Directory                          |
| Identity Operations       | User Directory, Identity Details, Authentication Events, Session Operations                |
| Access Operations         | Role Registry, Global Policies, Authorization Diagnostics, Access Reviews                  |
| Infrastructure Estate     | Service Estate, Infrastructure Map, Compute Hosts, Runtime Environments                    |
| Cloudflare                | Worker Fleet, Worker Details, Routes, Bindings, Cron Jobs, Queues                          |
| Deployment Management     | Deployment Overview, Releases, Deployment Details, Promotion History, Rollback             |
| Storage Infrastructure    | Neon, D1, KV, R2, CouchDB, Redis and Vector Infrastructure health                          |
| Connector Operations      | Global Connector Registry, Connector Health, Provider Failures, Connector Versions         |
| MCP Operations            | Global MCP Registry, Server Health, Tenant Pool Operations, Tool Availability              |
| Application Registry      | Registered Applications, Application Versions, Beacon Registry, Pairing Diagnostics        |
| Product Registry          | Domain Packages, Package Versions, Publication Management, Product Availability            |
| Adaptive Spine Operations | Schema Registry, Schema Evolution, Tenant Schema Health, Migration Status                  |
| Intelligence Operations   | Agent Registry, Agent Health, Twin Runtime, Model Routing, Model Usage                     |
| Memory Operations         | Memory Pipeline Health, Triage Operations, Promotion Failures                              |
| Pipeline Operations       | Pipeline Fleet, Queue Operations, Failed Jobs, Dead-letter Recovery                        |
| Hermes Operations         | Execution Fleet, Execution Diagnostics, Retry and Reconciliation Operations                |
| Security                  | Security Overview, Threat Events, Credential Health, Secret References, Security Policies  |
| Fortress Audit            | Global Audit, Security Traces, Authorization Traces, Data Access Events                    |
| Observability             | Metrics, Logs, Traces, Dependencies, Latency, Error Rates                                  |
| Incidents                 | Incident Overview, Active Incidents, Incident Details, Incident Timeline, Postmortems      |
| Engineering Readiness     | Internal MCPs, Engineering Integrations, Tool Access, Secret Wiring, CI/CD Readiness       |
| Runtime Readiness         | Customer Connectors, Marketplace Readiness, Host Connectivity, Tenant Capability Readiness |
| Billing Operations        | Plans, Global Metering, Tenant Usage, Billing Events, Entitlements                         |
| Support Operations        | Support Queue, Customer Cases, Expiring Access Grants, Resolution History                  |
| Administration            | Operator Roles, Operator Accounts, Audit Export, Platform Settings                         |

The two readiness profiles remain distinct: internal engineering execution versus external customer runtime.

## **9. Documentation —&#x20;**`apps/docs`

| Navigation group | Screens and documentation families                                                                  |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| Home             | Documentation Homepage, Documentation Search                                                        |
| Getting Started  | Introduction, Quick Start, Product Selection                                                        |
| Onboarding       | Registration, Organization Setup, Workspace Setup, Domain Activation                                |
| Identity         | One Auth, One Access, Roles, Permissions, Account Scope                                             |
| Platform         | Platform Architecture, Services, Gateway, Capability Fabric                                         |
| Integration      | Connector Registry, Connector Setup, Integration Manager, Activation Manager, Configuration Manager |
| MCP              | MCP Registry, MCP Pool, MCP Marketplace, Tool Discovery                                             |
| Spine Network    | Spine Network MCP, AI Host Integration, Continuity                                                  |
| Spine Fabric     | Fabric Overview, Adaptive Spine, Entity Store, JSONB, Records, Relationships, Files, Vector Store   |
| Knowledge        | Knowledge Ingestion, Retrieval, Semantic Search, Source Evidence                                    |
| Memory           | Organization Memory, Personal Memory, Agentic Memory, Triage                                        |
| Workbench        | Human Workbench, Application Mode, Canvas Mode, Personalization                                     |
| Domain Guides    | Individual guides for all 13 domain Workbenches                                                     |
| Twin             | Twin Overview, Agents, Models, Skills, Tools, Workflows                                             |
| Governance       | Governance Policies, Approvals, Execution Plans, Hermes, Readback, Reconciliation                   |
| Developers       | Developer Quick Start, Frontend Beacon Pairing, Connection Manifest, SDK Packages                   |
| API Reference    | Operation Catalog, Authentication, Request Schemas, Response Schemas, Error Reference               |
| Webhooks         | Events, Subscriptions, Verification, Examples                                                       |
| Security         | Security Architecture, Tenant Isolation, Data Ownership, Credential Handling                        |
| Administration   | Organization Administration, Billing, Entitlements, Quotas                                          |
| Support          | Troubleshooting, FAQs, Known Issues                                                                 |
| Updates          | Changelog, Release Notes, Migration Guides                                                          |

API documentation should be generated from canonical contracts wherever possible.

# **Human Workbench**

All 13 domains share a reusable Human Workbench foundation. Domain repositories contribute their specialized business applications, projections, skills, workflows and Canvas templates.

## **10. Common Human Workbench screens**

These screens must exist across every domain.

| Navigation group   | Screens                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home               | Workspace Home, Today, Priority Work, Recent Activity, Quick Actions, Key Context, Goals Progress, Spine Insights                                   |
| My Work            | My Work Overview, My Inbox, My Tasks, My Queue, Assigned Work, Follow-ups, Approvals, Notifications                                                 |
| Work Management    | Task Details, Create Task, Task Board, Task Timeline, Recurring Tasks                                                                               |
| Activity           | Recent Work, Activity Feed, Work History, Favorites                                                                                                 |
| Communications     | Communications Home, Email Inbox, Email Thread, Compose Email, Calendar, Meetings, Meeting Details, Meeting Preparation, Meeting Notes, Calls, Chat |
| Personal           | Personal Dashboard, Notes, Note Editor, Knowledge Base, Brainstorming, Bookmarks, Personal Documents                                                |
| Goals & Objectives | Goals Overview, Objectives, Key Results, KPIs, Metrics, Target vs Actual, Goal Details, Progress Reviews                                            |
| Business Context   | Context Overview, Accounts, Account360, Entity360, Stakeholders, Relationships, Business Signals, Business Timeline                                 |
| Application Mode   | Dashboard View, Table View, Detail View, Kanban View, Calendar View, Timeline View, Chart View, Form View, Graph View                               |
| Canvas Mode        | Canvas Home, Documents, Pages, Subpages, Canvas Editor, Templates, Connected Tables, Formulas, Live Context Blocks, Capability Buttons              |
| Collaboration      | Comments, Mentions, Sharing, Document History, Decisions, Collaborative Review                                                                      |
| Twin               | Inline Twin, Contextual Inspector, Suggestions, Proposals, Proposal Details, Source Evidence                                                        |
| Governed Actions   | Action Composer, Execution Plan, Approval Review, Execution Status, Readback, Verified Outcome                                                      |
| Continuity         | Resume Work, Work Checkpoints, Session History, Cross-host Context                                                                                  |
| Settings           | Profile, Preferences, Customization, Navigation Settings, Dashboard Settings, Subscription, Connected Applications                                  |

The two working modes must operate on the same authorized context, not independent datasets.&#x20;

Pasted text(20261202-070631).txt



## **11. Domain-specific Human Workbench screens**

Domain-specific screen specifications

# **296**

Business domains

# **13**

Excludes shared Workbench screens and supporting applications.All 13 domains

296 screens shown

0 marked complete

**D01 — Executive & Strategy**

19 screens shown

0/19

Executive Overview

Business Performance

Strategic Objectives

OKR Portfolio

Organization Scorecard

Leadership Dashboard

Financial Performance

Revenue Intelligence

Customer Intelligence

Operational Performance

Market Intelligence

Strategic Initiatives

Business Risks

Decision Register

Board Reporting

Business Reviews

Scenario Planning

Cross-functional Dependencies

Executive Business Context

**D02 — Sales & Pipeline**

23 screens shown

0/23

Sales Today

Pipeline Overview

Accounts

Contacts

Leads

Prospects

Opportunities

Opportunity Details

Deals

Deal Room

Sales Forecast

Forecast Details

Territory Management

Quota Performance

Sales Activities

Meetings

Account Plans

Stakeholders

Competitive Intelligence

Deal Risks

Win/Loss Analysis

Sales Plays

Sales Business Context

**D03 — Revenue Operations**

21 screens shown

0/21

Revenue Overview

Revenue Funnel

Lifecycle Overview

Pipeline Health

Forecast Consolidation

Revenue Attribution

Lead Routing

Lead-to-Cash

Quote-to-Cash

Bookings

ARR & MRR

Revenue Waterfall

Revenue Leakage

Renewal Pipeline

Expansion Pipeline

Revenue Data Quality

CRM Hygiene

Territory & Capacity

Compensation Tracking

Revenue Analytics

Revenue Business Context

**D04 — Account Success & Technical Account Management**

37 screens shown

0/37

Account Success Today

Account Portfolio

Account360

Customer Health

Health Score Details

Customer Lifecycle

Onboarding Tracker

Success Plans

Success Plan Details

Customer Goals

Product Adoption

Usage Analytics

Value Realization

Customer Outcomes

Stakeholders

Relationship Map

Executive Sponsors

Customer Sentiment

Risk Register

Escalations

Support Overview

Renewals

Expansion Opportunities

QBR Workspace

EBR Workspace

Customer Meetings

Technical Account Overview

Technical Architecture

Integration Landscape

Environment Inventory

Technical Health

Technical Debt

Technical Roadmap

Technical Recommendations

Incident History

Change Management

Customer Business Context

**D05 — Customer Support**

20 screens shown

0/20

Support Today

Case Queue

Case Details

Ticket Board

SLA Dashboard

SLA Breaches

Customer Escalations

Priority Incidents

Incident Details

Problem Management

Root Cause Analysis

Knowledge Articles

Resolution Library

Customer Communications

Support Capacity

Agent Performance

CSAT

Support Trends

Defect Escalations

Support Business Context

**D06 — Marketing & Demand Generation**

21 screens shown

0/21

Marketing Overview

Campaign Portfolio

Campaign Details

Marketing Calendar

Audience Segments

Demand Generation

Lead Performance

Lead Scoring

Marketing Funnel

Content Calendar

Content Library

Channel Performance

Campaign Attribution

Marketing Spend

Campaign ROI

Website Performance

Events & Webinars

Brand Intelligence

Market Research

Competitive Intelligence

Marketing Business Context

**D07 — Finance & Billing**

22 screens shown

0/22

Finance Overview

Financial Scorecard

Revenue

Expenses

Cash Flow

Profit & Loss

Accounts Receivable

Accounts Payable

Invoice Directory

Invoice Details

Payment Tracking

Billing Operations

Subscriptions

Recurring Revenue

Budget Planning

Budget vs Actual

Financial Forecast

Cost Centers

Project Profitability

Collections

Financial Risks

Finance Business Context

**D08 — Operations & Process — Business Operations**

27 screens shown

0/27

Business Operations Overview

Business Intelligence

Operational Scorecard

Cross-functional Performance

Process Directory

Process Details

Process Maps

Process Performance

Operational KPIs

Projects

Project Details

Programs

Portfolio Management

Resource Allocation

Capacity Planning

Operational Bottlenecks

Dependency Map

Workflow Performance

Service Delivery

Engagement Management

Milestones

Utilization

Operational Risks

Vendor Management

Operational Decisions

Continuous Improvement

Operations Business Context

**D09 — Product & Adoption**

21 screens shown

0/21

Product Overview

Product Portfolio

Product Roadmap

Feature Directory

Feature Details

Feature Requests

Customer Feedback

Product Analytics

Adoption Overview

Feature Adoption

Usage Trends

User Cohorts

Activation Funnel

Retention Analysis

Product Experiments

Product Releases

Product Health

Product Issues

Opportunity Backlog

Product Objectives

Product Business Context

**D10 — Engineering & Delivery**

23 screens shown

0/23

Engineering Overview

Project Portfolio

Engineering Backlog

Issue Details

Sprint Planning

Sprint Board

Delivery Timeline

Release Management

Deployment Overview

Repository Overview

Pull Requests

Code Review Queue

CI/CD Pipeline

Build History

Architecture Inventory

Service Dependencies

Technical Debt

Engineering Incidents

Reliability Dashboard

Security Findings

Engineering Capacity

Delivery Metrics

Engineering Business Context

**D11 — People & Talent**

19 screens shown

0/19

People Overview

Employee Directory

Employee Details

Organization Chart

Team Directory

Workforce Planning

Recruitment Pipeline

Candidate Details

Hiring Plans

Employee Onboarding

Employee Offboarding

Performance Goals

Performance Reviews

Learning & Development

Skills Inventory

Employee Engagement

Retention Indicators

People Analytics

People Business Context

**D12 — Legal & Compliance**

21 screens shown

0/21

Legal Overview

Contract Directory

Contract Details

Contract Lifecycle

Contract Renewals

Legal Requests

Obligation Register

Compliance Dashboard

Regulatory Requirements

Policy Directory

Policy Reviews

Risk Register

Risk Assessments

Audit Planning

Audit Evidence

Legal Matters

Vendor Compliance

Privacy Requests

Remediation Plans

Compliance Calendar

Legal Business Context

**D13 — Platform & Administration**

22 screens shown

0/22

IT Operations Overview

Application Inventory

Application Details

Integration Portfolio

Integration Dependencies

Enterprise Architecture

Technology Landscape

Service Catalog

Service Health

Identity Overview

Access Requests

Access Reviews

IT Asset Inventory

Vendor Inventory

Technology Costs

License Management

Security Posture

Change Requests

Incident Overview

Infrastructure Dependencies

Technology Roadmap

IT Business Context

&#x20;Copy selected screen inventory

D04 Account Success & TAM and D08 Business Operations remain the initial implementation priorities. Existing detailed Workbench designs should be preserved instead of regenerated.

## **12. Domain package screen grouping**

Each commercially available domain product is assembled from four application experiences.

Product package composition explorerAccount Success & Technical Account Management

**Marketing & Product Marketplace**

Account Success & Technical Account Management product landing page

**One Auth · One Access**

Identity, organization and product entitlement

### **Account Success & Technical Account Management Workspace**

**Human Workbench**

# **37**

Specialized domain screen specifications, plus shared Workbench screens

Account Success Today

Account Portfolio

Account360

Customer Health

Health Score Details

Customer Lifecycle

\+ 31 additional domain screens

**Agentic Home**

Shared, role-aware application

Twin Home

Conversations

Agents & Models

Domain Skills

Domain Workflows

Proposals & Execution

**Spine Fabric**

Shared, domain-scoped context

Adaptive Schema

Domain Entities

Relationships

Business Records

Knowledge & Memory

Continuity

**Platform Console**

Shared, permission-aware management

Relevant Connectors

Integration Manager

Activation Manager

MCP Pool

Capabilities

Governance

**Spine Intelligence Platform**

Shared backend · Organization-scoped MCP Pool · Adaptive Spine

## **13. Mandatory cross-application journey screens**

These are especially important for proving the applications function as one product rather than disconnected interfaces.

| Journey                       | Screen sequence                                                                |
| ----------------------------- | ------------------------------------------------------------------------------ |
| Website-first acquisition     | Marketing → Domain Package → One Auth → Onboarding → Workbench                 |
| Marketplace-first acquisition | External AI Host → Spine Network → Authorization → Organization → Capabilities |
| Existing customer expansion   | Product Marketplace → New Domain Package → Entitlement → Activation            |
| Application switching         | Human Workbench → Agentic Home → Spine Fabric → Platform                       |
| Integration activation        | Connector Marketplace → Authorization → Configuration → Activation → Health    |
| Context ingestion             | Integration → Pipeline → Normalization → Spine Fabric → Workbench Projection   |
| Schema evolution              | Schema Proposal → Validation → Approval → Schema Promotion                     |
| Human–AI collaboration        | Workbench → Twin → Proposal → Canvas → Review                                  |
| Governed execution            | Proposal → Plan → Approval → Hermes → Readback → Reconciliation                |
| Operational continuity        | AI Host → Checkpoint → Human Workbench → Resume in another authorized host     |
| Developer integration         | Documentation → API Access → Beacon Pairing → Connection Manifest              |
| Incident recovery             | Platform Alert → Admin Incident → Recovery → Verification                      |

## **14. Mandatory screen states**

Every functional screen should implement the applicable states using shared components.

Loading

Populated

Empty

No search results

Unauthorized

Access denied

Session expired

Tenant selection required

Provider consent required

Disconnected

Synchronizing

Stale context

Degraded service

Read-only

Validation failed

Approval required

Execution pending

Execution failed

Backend unavailable

Feature not entitled

Coming soon

Local Sandbox

Live Gateway

Verified completion

## **15. Screen registry specification**

Every screen should be registered in a common frontend inventory that connects design, implementation, backend capability, deployment and Marketing availability.

```
screenId: WB-D04-ACCOUNT360
screenName: Account360

application: account-success-workbench
domain: account-success
package: domain.account-success

navigationGroup: business-context
route: /accounts/:accountId
mode: application

identity: one-auth
authorization: one-access

context:
  tenantRequired: true
  workspaceRequired: true
  accountRequired: true

projectionRef: account360
capabilityRegistry: mcp-registry
governance: required-for-governed-writes

marketing:
  productRef: account-success
  showcase: true

readiness:
  design: pending-verification
  frontend: pending-verification
  backendContract: pending-verification
  binding: pending-verification
  authenticatedTest: pending-verification
  deployment: pending-verification
```

This is an illustrative proposed registry contract, not an existing verified schema.

## **16. Final Figma / UX Pilot project organization**

```
00 — Product Architecture
01 — Master Screen Registry
02 — Design System
03 — Shared Component Library
04 — Shared Application Shell

05 — Marketing
06 — One Auth & Onboarding
07 — Platform Console
08 — Spine Fabric
09 — Agentic Home
10 — Platform Admin
11 — Documentation

12 — Human Workbench Foundation
13 — Application Mode
14 — Canvas Mode

15 — D01 Executive & Strategy
16 — D02 Sales & Pipeline
17 — D03 Revenue Operations
18 — D04 Account Success & TAM
19 — D05 Customer Support
20 — D06 Marketing
21 — D07 Finance & Billing
22 — D08 Business Operations
23 — D09 Product & Adoption
24 — D10 Engineering & Delivery
25 — D11 People & Talent
26 — D12 Legal & Compliance
27 — D13 Platform & Administration

28 — Domain Package Composition
29 — Cross-Application Journeys
30 — Interaction States
31 — Responsive Designs
32 — Developer Handoff
33 — Archived Designs
```

## **Final product structure**

Shared application implementations

# **7**

Independent domain Workbenches

# **13**

Domain product packages

# **13**

Customer-facing apps per domain

# **4**

### **One canonical Spine Intelligence Platform**

One Auth · One Access · Adaptive Spine · MCP Registry · Governance

**Build independently. Group by domain. Activate through entitlements. Distribute through Marketing and Marketplace.**

This inventory expands the earlier five-application specification to include standalone One Auth and Spine Fabric. Screen names, routes, IDs and package contracts are target specifications. Actual Figma designs, existing GitHub implementations and backend operation bindings must be reconciled before marking any screen complete.

