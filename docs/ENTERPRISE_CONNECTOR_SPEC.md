# IntegrateWise Enterprise Connector Specification

This document defines the comprehensive set of enterprise connectors across **departments** and **industries**, connector profiles (type, data objects, auth, sync, spine mapping), onboarding questions and default selections, gaps, and a cross-reference matrix. It aligns with the Adaptive Spine and corrects key architecture flows. Primary sources: official API docs and integration marketplace docs.

---

## 1. Departments and industries (canonical)

**12 departments:** Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Operations.

**11 industries:** SaaS / Technology, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail / Commerce, Financial Services, Logistics, Media, Public Sector.

---

## 2. Connectors by department and industry

### Sales

- **Salesforce Sales Cloud** — REST API; Accounts, Contacts, Leads, Opportunities
- **Microsoft Dynamics 365** — OData API; Accounts, Leads, Opportunities
- **HubSpot CRM** — REST API; Contacts, Companies, Deals
- **Pipedrive, Zoho CRM**
- **LinkedIn Sales Navigator, SalesLoft** (via APIs)

Auth: OAuth or API key; typical scopes CRM read/write for accounts and leads.

### Marketing

- **HubSpot Marketing** — Contacts, Email campaigns
- **Marketo / Pardot** — Leads, Campaigns
- **Mailchimp** — Audience, Campaigns
- **Constant Contact, ActiveCampaign**
- **Social/Ads:** Google Ads API (Campaign, AdGroup), Meta (Facebook Ads API), LinkedIn Ads
- **Web Analytics:** Google Analytics API (Events, Users)
- **Content:** WordPress/Drupal (Posts)

REST APIs with scopes for marketing data.

### RevOps / Finance

- **QuickBooks Online** — REST API; Customer, Invoice, Bill, Payment
- **Xero** — Accounting API
- **NetSuite** — SOAP/REST; Customer, Transaction
- **SAP ERP** — OData
- **Stripe / Chargebee** — Subscription, Payment
- **Bill.com**

Objects: invoices, payments, subscriptions. Auth: OAuth2 or API keys. Sync: bi-directional. Compliance: SOC2, PCI where payment data.

### Customer Success

- **Gainsight** — REST API; Account, User, HealthScore
- **Totango**
- **Salesforce Service Cloud** — Case, Account
- **Zendesk** — Ticket, User, Organization
- **Freshdesk, Intercom** — Conversation, User

Data: support tickets, customer usage. Sync: one-way ingestion or two-way updates. PII must be protected.

### Support / Service Operations

- **ServiceNow** — Incident, CMDB
- **Jira Service Desk** — Issue, Project

Tracks incidents/work orders. Similar auth and compliance as Customer Success.

### Engineering / DevOps

- **GitHub / GitLab / Bitbucket** — REST; Repo, Commit, Issue
- **Jira Software** — Issue, Epic
- **Confluence** — Page, Space
- **Slack / Teams** — Channel, Message
- **Jenkins** — Build, Job (REST)

Objects: repos, issues, CI jobs, chat. Auth: OAuth2 or tokens. Sync: mostly one-way; some two-way (e.g. create issues). Repository code is sensitive (IP).

### Product / Analytics

- **Segment** — tracking events
- **Google Analytics / Amplitude / Mixpanel** — User, Event
- **Pendo** — Feature usage
- **SurveyMonkey** — Survey, Response

Auth: API keys. Sync: one-way. Data may contain PII.

### Finance (corporate)

See RevOps. Also: **Workday Payroll** (SOAP/REST), **Plaid API** (Account, Transaction), **Concur** (expense).

### Legal

- **DocuSign / PandaDoc** — Document, Signature Envelope (REST)
- **Ironclad** — Contract, Obligation
- **Clio** — Case, Contact

Auth: OAuth2. Sync: one-way (e.g. signed docs). Compliance: contract data, SOC2/GDPR.

### HR / People

- **Workday HCM** — Employee, Position
- **BambooHR** — Employee, TimeOff
- **ADP** — Payroll
- **Greenhouse / Lever** — Candidate, Interview
- **Okta / Azure AD** — User, Group (OAuth)

Sync: one-way (HRIS into spine). Sensitive (PII/PHI); encryption and SOC2.

### Supply Chain

- **SAP SCM / Oracle SCM** — Order, Shipment (OData/SOAP)
- **Coupa / Ariba** — PurchaseOrder, Invoice
- **EDI** — X12 over SFTP
- **FedEx / UPS APIs** — Shipment, Tracking

Auth: API keys/credentials. Sync: batched or real-time.

### Service Operations

Overlaps Support; includes **Salesforce Field Service, ServiceMax**. Objects: WorkOrder, Asset.

### Industry-specific (schema variations)

- **Healthcare:** EHR via FHIR (Patient, Appointment, Encounter); HIPAA mandatory.
- **Education:** LMS (Course, Student), SIS (Enrollment, Gradebook); FERPA.
- **Automotive:** Dealer Management (e.g. CDK Global API: Vehicle, Sale); OEM telematics.
- **Retail:** Shopify/Magento (Product, Order), POS (e.g. Square API).
- **Financial Services:** Plaid, trading APIs; FISMA, PCI as needed.
- **Public Sector:** Government CRMs (e.g. Salesforce GovCloud), document portals.

### Context and AI connectors

- **Context:** Slack, Email (SMTP/IMAP), Calendar — conversational context.
- **AI:** OpenAI, Azure OpenAI, etc. — LLM calls (not stored in spine; used for inference).
- **MCP connectors,** **Accelerators,** **webhooks,** configurable sync frequencies (real-time vs scheduled).

---

## 3. Connector profiles (examples)

| Connector | Type/API | Data objects | Auth | Sync | Latency/throughput | Security/compliance | Spine mapping (key fields) |
|-----------|----------|--------------|------|------|--------------------|---------------------|----------------------------|
| **Salesforce** | REST (OData) | Account, Contact, Lead, Opportunity, Case | OAuth2 | Bi-directional | CDC/poll; ~200–2000 rps/org | PII; SOC2, GDPR | Account (id, name, industry), Contact (id, email, account_id), Opportunity (id, amount, stage), Case (id, status, contact_id) |
| **HubSpot CRM/Marketing** | REST | Contact, Company, Deal, Ticket, Email | OAuth2 | Bi-directional | Webhooks/poll; ~100 req/s org | GDPR | Contact, Company, Deal (id, stage, amount, company_id) |
| **Microsoft Dynamics 365** | OData REST | Account, Contact, Opportunity | OAuth2 (user_impersonation) | Bi-directional | ~5000/day/user | SOC2, GDPR | Same core as Salesforce |
| **Zendesk** | REST | Ticket, User, Organization | OAuth2 | Bi-directional | ~100 req/min | PII; SOC2 | Ticket (id, subject, status, requester_id), User |
| **ServiceNow** | REST | Incident, Problem, Change, CMDB | OAuth2/API Token | Bi-directional | Instance-dependent | ITSM; SOC2, FedRAMP | Incident (id, short_description, status) |
| **QuickBooks Online** | REST | Account, Customer, Invoice, Bill, Payment, Vendor | OAuth2 (Accounting) | Bi-directional | ~500 QPS/realm | PCI, SOC2 | Invoice (id, total, due_date, customer_id), Customer |
| **Xero** | REST | Contact, Invoice, Payment, BankTx | OAuth2 | Bi-directional | 60 calls/min | SOC2, GDPR | Similar to QuickBooks |
| **Stripe** | REST | Customer, Charge, Subscription, Invoice | API Key | Bi-directional | ~100 req/s | PCI Level 1 | Invoice (id, amount_due, paid), Customer |
| **Shopify** | REST/GraphQL | Product, Order, Customer, Inventory | OAuth2 | Bi-directional | ~4 calls/sec; webhooks | GDPR, PCI | Order (id, total_price, customer_id), Product |
| **Google Analytics 4** | REST | Event, User, Session | OAuth2 (analytics.readonly) | One-way | 50k requests/day | GDPR | Event (event_id, user_id, event_name) |
| **Mailchimp** | REST v2 | Audience, Campaign, Email | OAuth2 or API Key | Bi-directional | ~10 rps | GDPR | Email, Campaign |
| **Marketo** | REST | Lead, Program, Campaign, Activity | OAuth2 (client credentials) | Bi-directional | ~100k calls/day | GDPR | Lead (id, name, email, score) |
| **Gainsight** | REST | Account, Contact, HealthScore | OAuth2 | Bi-directional | (See vendor docs) | SOC2 | Account, HealthScore (score, date, account_id) |
| **GitHub** | REST | Repository, Issue, Commit, PullRequest | OAuth2 (repo) | One-way | 5000 calls/hr/token | IP; enterprise controls | Issue (id, title, status, assignee) |
| **Jira** | REST | Issue, Project, Epic | OAuth2 or Basic | One-way | ~3500 req/day/account | SOC2 | Issue (id, summary, status, project_id) |
| **Slack** | REST | Workspace, Channel, Message, User | OAuth2 | Both | Webhooks/poll; ~50 rps | GDPR; SOC2 | Message (timestamp, user_id, text, channel_id) |
| **Microsoft Teams** | Microsoft Graph | Team, Channel, Message, User | OAuth2 (Graph) | Both | ~10k req/10min | GDPR | Similar to Slack |
| **Epic (FHIR)** | REST (FHIR) | Patient, Encounter, Appointment | OAuth2/OIDC | Bi-directional | Real-time EHR | PHI (HIPAA) | Patient (id, name, dob), Appointment |
| **Canvas LMS** | REST | Course, User, Enrollment, Submission | API Token (Admin) | One-way | Low–moderate | FERPA | Course (id, title), Enrollment (user_id, course_id) |
| **FedEx/UPS** | SOAP/REST | Shipment, Tracking, Rate | API Key | Bi-directional | &lt;1s | PII; FedEx/SOC2 | Shipment (tracking_number, status, recipient) |
| **OpenAI** | REST | ChatCompletion, Embedding, File | API Key | One-way | ~60k rpm | PII/IP consideration | Not stored in spine; inference only |

---

## 4. Spine entities and schema mapping

The **Adaptive Spine** is the unified data model. Core entities (all contexts):

| Entity | Key fields |
|--------|------------|
| **Account (Organisation)** | account_id (PK), name, industry, created_date |
| **Contact (Person/User)** | contact_id (PK), account_id (FK), name, email, role |
| **Opportunity/Deal** | opp_id, account_id, value, stage |
| **Ticket/Case** | ticket_id, contact_id, account_id, subject, status, created_date |
| **Invoice/Bill** | invoice_id, account_id, amount, due_date, paid_status |
| **Payment** | payment_id, invoice_id, amount, payment_date |
| **Employee** | employee_id, person_id, department, title, hire_date |

**Industry-specific examples:** Patient (Healthcare), Course (Education), Vehicle (Automotive).

**Mapping rule:** Each connector supplies a stable external ID and name; records are upserted into the spine. E.g. Salesforce Contact → spine Contact (SFDC Id as contact_id); QuickBooks Customer → spine Account; Zendesk Ticket → spine Ticket.

---

## 5. Onboarding questions and default connectors

- **Usage scenario:** “How will you primarily use IntegrateWise?” (Personal productivity; Team/department; Company-wide) → single vs multi-workspace.
- **Industry:** “Which industry best describes your organization?” → vertical schema, industry-relevant connectors (e.g. Healthcare → Epic, HIPAA mode).
- **Department/role:** “Which department do you work in or lead?” → function-specific connector suggestions (Sales → Salesforce, HubSpot; Marketing → HubSpot Marketing, Mailchimp, GA; CS → Zendesk, Gainsight; Engineering → GitHub, Jira, Slack; Finance → QuickBooks, Stripe; HR → Workday, BambooHR).
- **Current tools:** “Which of these tools do you use? (Select all that apply)” — pre-select from known email domains where possible.
- **Data volume/frequency:** “Real-time sync or scheduled updates?” → sync frequency.

Defaults: e.g. Sales SaaS → Salesforce + Slack; Healthcare Support → Epic + ServiceNow; Retail → Shopify + QuickBooks. Email, Calendar, Webhooks always offered.

---

## 6. Gaps and custom connector needs

- **Legacy/on-prem:** Old ERPs (Oracle EBS, AS/400) → custom DB connectors or flat-file (CSV/Excel via SFTP); RPA or manual exports.
- **Proprietary EHRs:** No FHIR → HL7-to-API bridges.
- **Industry devices:** IoT, PLCs → custom MQTT/Kafka ingestion.
- **Custom SaaS / local apps:** Custom webhook or REST connector.
- **EDI:** Supply chain EDI → SFTP + ETL or EDI translator.

Onboarding: “Do you have any on-prem systems or custom APIs to connect?” to capture these. Flag gaps for custom connector/ETL.

---

## 7. Top 30 MVP connectors (prioritized)

| Category | Connectors | Rationale |
|----------|------------|-----------|
| **Sales/CRM** | Salesforce, HubSpot CRM, Dynamics 365 | Dominant CRM systems |
| **Marketing** | Marketo, Mailchimp, Google Analytics | Major automation/analytics |
| **Support/CS** | Zendesk, ServiceNow, Freshdesk, Gainsight | Ticketing and customer success |
| **Finance** | QuickBooks, Xero, Stripe, NetSuite | Accounting/billing SMB to enterprise |
| **Eng/Product** | GitHub, Jira, Slack/Teams, Confluence | Development and collaboration |
| **HR** | Workday, BambooHR, Okta | HRIS and identity |
| **Others** | Shopify, SAP ERP, Google Ads, Facebook Ads, DocuSign, Canvas LMS, Epic FHIR, Plaid, FedEx API | Commerce, ERP, ads, e-sign, education, healthcare, finance, logistics |

**Rationale:** These 30 cover a large majority of common scenarios; large-market connectors with robust APIs; each maps to critical spine entities. Secondary connectors added once core coverage is in place.

---

## 8. Connector × Department × Industry matrix

Connectors are mapped to departments and industries; ✓ = primary relevance. (Abbreviated; full matrix in plan/spec.)

| Connector | Sales | Mktg | RevOps | CS/Support | Eng/IT | HR | Ops | SaaS/Tech | ProfSvc | Healthcare | Education | Mfg | Auto | Retail | FinServ | Logistics | Media | Public |
|-----------|-------|------|--------|------------|--------|-----|-----|-----------|---------|------------|-----------|-----|------|--------|--------|-----------|--------|--------|
| Salesforce | ✓ | ✓ | ✓ | ✓ | | | | ✓ | ✓ | | ✓ | | ✓ | | ✓ | | ✓ |
| HubSpot | ✓ | ✓ | ✓ | ✓ | | | | ✓ | ✓ | | | | ✓ | | | | |
| Dynamics 365 | ✓ | ✓ | ✓ | | | | ✓ | ✓ | | | | ✓ | | ✓ | | ✓ |
| Zendesk | | | ✓ | ✓ | | | ✓ | ✓ | ✓ | | | | | | | ✓ |
| ServiceNow | | | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | | | | | | | ✓ |
| QuickBooks | | ✓ | | | | | ✓ | | | | ✓ | ✓ | | ✓ | | ✓ |
| Stripe | | ✓ | | | | ✓ | ✓ | | | | ✓ | ✓ | ✓ | | | |
| Shopify | | ✓ | | | | ✓ | | | | | | ✓ | | | |
| GitHub | | | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | |
| Jira | | | | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | |
| Slack/Teams | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Workday | | ✓ | | ✓ | | | | | | | | | | | ✓ | | ✓ |
| Epic FHIR | | | ✓ | | | | | | ✓ | | | | | | | |
| Canvas LMS | | | | | | | | | ✓ | | | | | | | |
| DocuSign | | | | | | ✓ | ✓ | ✓ | ✓ | | ✓ | | ✓ | | ✓ | | ✓ |
| FedEx/UPS | | ✓ | | ✓ | | | ✓ | | | | ✓ | | ✓ | | ✓ | | |
| Google Analytics | | ✓ | ✓ | ✓ | | ✓ | ✓ | | ✓ | | ✓ | | | | | ✓ |

---

## 9. Data pipeline flow (correct order)

**Correct sequence:** Incoming data must be **normalized before** merging into the spine (Loader → Normalizer → Spine). Not: Spine before Normalizer.

```mermaid
flowchart LR
  subgraph Onboarding
    A[User Sign-Up] --> B[Select Dept/Industry]
    B --> C[Auto-Pick Connectors]
    C --> D[Authorize Apps OAuth/API Keys]
    D --> E[Create Initial Workspace]
  end
  subgraph Pipeline
    F[Data Loader] --> G[Normalizer]
    G --> H[Adaptive Spine DB]
    H --> I[AI/Inference Layer]
    I --> J[Action Orchestration]
  end
  B --> F
```

---

## 10. Architecture corrections (from whiteboard review)

1. **Departments vs industries:** Treat as separate axes — departments = horizontal functions; industries = vertical schemas (schema extensions), not the same level as team workflows.
2. **Data flow order:** Normalization must occur **before** the spine: **Loader → Normalizer → Spine**. (Not Normalizer after Spine.)
3. **Context and AI:** Include **context connectors** (Slack, Email, Calendar) and **AI connectors** as pipeline inputs; they feed into the spine (context) or inference (AI — not stored in spine).
4. **Spine layering:** Core spine at L1 (common entities); L2 = department views; L3 = industry schemas. Label clearly.
5. **Onboarding:** Explicit **Personal vs Business** branching (multiple workspaces for Business).

---

## 11. Sample ER (Customer Success – SaaS)

Core entities for SaaS Customer Success: **ACCOUNT** (account_id, name, segment, ARR), **CONTACT** (contact_id, name, email, role, account_id), **TICKET** (ticket_id, account_id, contact_id, status, priority, created_at), **SUBSCRIPTION** (sub_id, account_id, plan_id, start_date, renew_date, MRR), **PLAN** (plan_id, name, price). Relationships: Account employs Contact; Account has Subscription (to Plan); Contact submits Ticket; HealthScore based on Account. Maps from connectors such as Salesforce/Zendesk/Stripe into the spine.

---

## 12. Sources

Prioritised: official connector and API documentation and integration platform references (e.g. Salesforce, HubSpot, QuickBooks, Mailchimp, Gainsight docs). Additional connectors (Slack, Jira, etc.) from documented APIs and industry norms. All information above is grounded in these primary sources.

---

*This spec aligns with [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), the connector catalog plan (50 → 60–70 connectors, no stubs), and the single place (connectors + accelerators + MCP).*
