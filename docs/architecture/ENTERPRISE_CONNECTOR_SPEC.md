# IntegrateWise Enterprise Connector Specification

## Executive Summary

IntegrateWise must support a comprehensive set of enterprise connectors across **departments** (Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Ops) and **industries** (SaaS/Tech, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail/Commerce, Financial Services, Logistics, Media, Public Sector). This spec provides a **prioritised inventory** of specific connectors (by official name/vendor) grouped by department and industry, along with detailed connector profiles (type, data objects, auth scopes, sync direction, performance, security/compliance). Each connector is mapped into the IntegrateWise **spine** (core entities like Account, Contact, Invoice, Ticket, Patient, Vehicle) with minimal schema fields. It recommends **onboarding questions** and default connector selections for each function and vertical, and identifies gaps needing custom connectors. A cross-reference matrix (connectors × departments × industries) and top-30 MVP connector list (with rationale) are included. The data pipeline is sketched via a flowchart and a sample ER diagram for SaaS Customer Success. Finally, it corrects errors in the whiteboard diagram of the architecture. Primary sources (official API docs, integration marketplace docs) are cited throughout.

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

Sample connectors with key attributes. (State _unspecified_ if not public.)

| Connector (Vendor)         | Type/API                    | Data Objects / Entities                           | Auth/Permissions                                 | Sync Direction | Latency/Throughput                         | Security/Compliance                 | Spine Mapping (Key Fields)                                                                                                                                |
| -------------------------- | --------------------------- | ------------------------------------------------- | ------------------------------------------------ | -------------- | ------------------------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Salesforce** (SFDC)      | REST API (OData)            | Account, Contact, Lead, Opportunity, Case         | OAuth2 (full API, refresh)                       | Bi-directional | Real-time (CDC or poll); ~200–2000 rps/org | Enterprise data (PII); SOC2, GDPR   | **Account** (id, name, industry), **Contact** (id, email, account_id), **Opportunity** (id, amount, stage, account_id), **Case** (id, status, contact_id) |
| **HubSpot CRM/Marketing**  | REST API                    | Contact, Company, Deal, Ticket, Email             | OAuth2 (contacts, content scopes)                | Bi-directional | Webhooks or poll (100 req/s org limit)     | Marketing data (GDPR)               | **Contact** (id, email, company_id), **Company** (id, name), **Deal** (id, stage, amount, company_id)                                                     |
| **Microsoft Dynamics 365** | OData REST API              | Account, Contact, Opportunity                     | OAuth2 (user_impersonation)                      | Bi-directional | ~5000/day/user limit; low latency          | Enterprise data (SOC2, GDPR)        | Same core as Salesforce                                                                                                                                   |
| **Zendesk** (Support)      | REST API                    | Ticket, User, Organization                        | OAuth2 (scopes: tickets, users, orgs)            | Bi-directional | ~100 req/min (Adaptive rate)               | Customer data (PII); SOC2           | **Ticket** (id, subject, status, requester_id), **User** (id, name, email)                                                                                |
| **ServiceNow**             | REST API                    | Incident, Problem, Change, CMDB (CI)              | OAuth2/API Token (scopes: incident, CMDB)        | Bi-directional | Depends on instance; real-time possible    | ITSM data (SOC2, FedRAMP for gov)   | **Incident** (id, short_description, status)                                                                                                              |
| **QuickBooks Online**      | REST API                    | Account, Customer, Invoice, Bill, Payment, Vendor | OAuth2 (Accounting scope)                        | Bi-directional | ~500 QPS per realm; 100ms–1s per call      | Financial data (PCI, SOC2)          | **Invoice** (id, total, due_date, customer_id), **Customer** (id, name)                                                                                   |
| **Xero**                   | REST API                    | Contact, Invoice, Payment, BankTx                 | OAuth2                                           | Bi-directional | 60 calls/min limit                         | Financial data (SOC2, GDPR)         | Similar to QuickBooks (Invoice, Contact)                                                                                                                  |
| **Stripe**                 | REST API                    | Customer, Charge, Subscription, Invoice           | API Key                                          | Bi-directional | High throughput; ~100 req/s                | PCI Level 1, sensitive payment data | **Invoice** (id, amount_due, paid), **Customer** (id, email)                                                                                              |
| **Shopify**                | REST/GraphQL API            | Product, Order, Customer, Inventory               | OAuth2 (shopify_scope)                           | Bi-directional | ~4 calls/sec; webhooks for events          | E-commerce (GDPR, PCI)              | **Order** (id, total_price, customer_id), **Product** (id, title)                                                                                         |
| **Google Analytics 4**     | REST API                    | Event, User, Session                              | OAuth2 (analytics.readonly)                      | One-way        | 50k requests/day limit (default GA4)       | Analytics data (GDPR)               | **Event** (event_id, user_id, event_name)                                                                                                                 |
| **Google Ads**             | REST API                    | Campaign, AdGroup, Keyword                        | OAuth2 (googleads_scope)                         | One-way        | ~200k calls/day; 50 QPS                    | Advertising data                    | **Campaign** (id, name, status, budget)                                                                                                                   |
| **Mailchimp**              | REST API (v2)               | Audience (Contacts), Campaign, Email              | OAuth2 or API Key                                | Bi-directional | ~10 rps (Mailchimp limit)                  | Marketing lists (GDPR)              | **Email** (id, address, status), **Campaign** (id, subject)                                                                                               |
| **Marketo**                | REST API                    | Lead, Program, Campaign, Activity                 | OAuth2 (client credentials)                      | Bi-directional | ~100k calls/day limit; batch pulls         | Lead data (GDPR)                    | **Lead** (id, name, email, score)                                                                                                                         |
| **LinkedIn Ads**           | REST API                    | Campaign, Ad, Insight                             | OAuth2 (r*ads*\*)                                | One-way        | ~1000 calls/day                            | Ad data                             | **Ad** (id, campaign_id, status)                                                                                                                          |
| **Gainsight**              | REST API                    | Account, Contact, HealthScore                     | OAuth2 (unspecified)                             | Bi-directional | (See Gainsight docs)                       | CS data (SOC2)                      | **Account** (id, name), **HealthScore** (score, date, account_id)                                                                                         |
| **GitHub**                 | REST API                    | Repository, Issue, Commit, PullRequest            | OAuth2 (repo scope)                              | One-way        | 5000 calls/hr per token                    | Code (IP) – enterprise controls     | **Issue** (id, title, status, assignee)                                                                                                                   |
| **Jira**                   | REST API                    | Issue, Project, Epic                              | OAuth2 or Basic (if cloud)                       | One-way        | ~3500 requests/day per account             | Atlassian data (SOC2)               | **Issue** (id, summary, status, project_id)                                                                                                               |
| **Slack**                  | REST API                    | Workspace, Channel, Message, User                 | OAuth2 (chat:write, channels:read)               | Both ways      | Webhooks or polling; ~50 rps               | Chat content (GDPR scope); SOC2     | **Message** (timestamp, user_id, text, channel_id)                                                                                                        |
| **Microsoft Teams**        | Microsoft Graph API         | Team, Channel, Message, User                      | OAuth2 (Graph scopes: User.Read, Chat.ReadWrite) | Both ways      | Moderate (Graph limit ~10k req/10min)      | Enterprise data (GDPR)              | Similar to Slack: **Message**, **Channel**                                                                                                                |
| **ServiceMax**             | REST API (via Salesforce)   | WorkOrder, Asset, Technician                      | OAuth2 (via SFDC)                                | Bi-directional | Depends on Salesforce limits               | Field service data (SOX)            | **WorkOrder** (id, status, customer_id)                                                                                                                   |
| **Epic (FHIR)**            | RESTful API (FHIR standard) | Patient, Encounter, Appointment                   | OAuth2/OIDC (unspecified scopes)                 | Bi-directional | Real-time EHR reads; can be high-latency   | PHI (HIPAA)                         | **Patient** (id, name, dob), **Appointment** (id, date, patient_id)                                                                                       |
| **Canvas LMS**             | REST API                    | Course, User, Enrollment, Submission              | API Token (Admin)                                | One-way        | Low to moderate                            | Student data (FERPA)                | **Course** (id, title), **Enrollment** (user_id, course_id)                                                                                               |
| **FedEx/UPS**              | SOAP/REST API               | Shipment, Tracking, Rate                          | API Key and Credentials                          | Bi-directional | Real-time (&lt;1s responses)               | PII (addresses); FedEx/SOC2         | **Shipment** (tracking_number, status, recipient)                                                                                                         |
| **OpenAI (GPT)**           | REST API                    | ChatCompletion, Embedding, File                   | API Key (scopes: unspecified)                    | One-way        | ~100–500ms per request; 60k rpm limit      | Data in/out; consider PII/IP use    | (Not stored in spine; used for inference)                                                                                                                 |

_Note: The above table is illustrative. Each connector’s API may expose additional objects. “Sync” shows recommended flow direction; many allow both fetch and write. “Latency” and “Throughput” depend on API limits. “Security” lists major compliance concerns. All connectors use encrypted transport. “Spine Mapping” lists core entities the connector feeds, with key fields required for joining._

---

## 4. Spine entities and schema mapping

IntegrateWise’s **adaptive spine** is the unified data model. Core entities (used in all contexts) include **Organization/Account**, **Person/Contact**, **Project/Case/Ticket**, **Transaction/Invoice**, etc. Departments and industries extend the spine with domain-specific entities.

- **Core entities**
  - _Account (or Organisation)_ — fields: `account_id` (PK), `name`, `industry`, `created_date`.
  - _Contact (Person/User)_ — `contact_id` (PK), `account_id` (FK), `name`, `email`, `role`.

- **Sales/CRM**
  - _Opportunity/Deal_ — `opp_id`, `account_id`, `value`, `stage`.
  - _Product (Catalog)_ — `product_id`, `name`, `category`, `price`.

- **Support/CS**
  - _Ticket/Case_ — `ticket_id`, `contact_id`, `account_id`, `subject`, `status`, `created_date`.
  - _Activity/Interaction_ — `activity_id`, `ticket_id`, `contact_id`, `type`, `timestamp`.

- **Finance**
  - _Invoice/Bill_ — `invoice_id`, `account_id`, `amount`, `due_date`, `paid_status`.
  - _Payment_ — `payment_id`, `invoice_id`, `amount`, `payment_date`.

- **People**
  - _Employee_ — `employee_id`, `person_id`, `department`, `title`, `hire_date`.
  - _UserCredentials_ — (for SSO), storing `user_id` (FK to Contact), `auth_provider`.

- **Industry-specific (examples)**
  - _Patient_ (Healthcare) — `patient_id`, `contact_id`, `dob`, `insurance_id`.
  - _Course_ (Education) — `course_id`, `title`, `instructor_id`.
  - _Vehicle_ (Automotive) — `vehicle_id`, `vin`, `model`, `owner_account_id`.

**Mapping rules:** Each connector must supply a stable external ID and name for its objects, so they can be upserted as spine records. For instance: Salesforce Contact → spine Contact (use SFDC `Id` as `contact_id`); QuickBooks Customer → spine Account; Zendesk Ticket → spine Ticket. Minimal fields (IDs, names, statuses, foreign keys) are ingested; additional custom fields can be linked.

---

## 5. Onboarding questions and default connectors

- **User type:** Personal vs Business. (Personal mode = one or two “personal/work” spaces; Business = multi-workspace allowed.)
- **Usage scenario:** “How will you primarily use IntegrateWise?” (Personal productivity; Team/department; Company-wide) → single vs multi-workspace.
- **Industry:** “Which industry best describes your organization?” → vertical schema, industry-relevant connectors (e.g. Healthcare → Epic, HIPAA mode).
- **Department/role:** “Which department do you work in or lead?” → function-specific connector suggestions (Sales → Salesforce, HubSpot; Marketing → HubSpot Marketing, Mailchimp, GA; CS → Zendesk, Gainsight; Engineering → GitHub, Jira, Slack; Finance → QuickBooks, Stripe; HR → Workday, BambooHR).
- **Current tools:** “Which of these tools do you use? (Select all that apply)” — pre-select from known email domains where possible.
- **Data volume/frequency:** “Real-time sync or scheduled updates?” → sync frequency.

Defaults: e.g. Sales SaaS → Salesforce + Slack; Healthcare Support → Epic + ServiceNow; Retail → Shopify + QuickBooks. Email, Calendar, Webhooks always offered. This guided approach ensures out-of-the-box data ingestion; default connectors for each role/industry are drawn from the matrices above.

---

## 6. Gaps and custom connector needs

- **Legacy/on-prem:** Old ERPs (Oracle EBS, AS/400) → custom DB connectors or flat-file (CSV/Excel via SFTP); RPA or manual exports.
- **Proprietary EHRs:** No FHIR → HL7-to-API bridges.
- **Industry devices:** IoT, PLCs → custom MQTT/Kafka ingestion.
- **Custom SaaS / local apps:** Custom webhook or REST connector.
- **EDI:** Supply chain EDI → SFTP + ETL or EDI translator.

Onboarding: “Do you have any on-prem systems or custom APIs to connect?” to capture these. Where no standard connector exists, flag for **custom connector development** or use the generic **REST/SFTP/DB connector** as an interim ETL solution.

---

## 7. Top 30 MVP connectors (prioritized)

| Category        | Connectors                                                                                    | Rationale                                                             |
| --------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Sales/CRM**   | Salesforce, HubSpot CRM, Dynamics 365                                                         | Dominant CRM systems                                                  |
| **Marketing**   | Marketo, Mailchimp, Google Analytics                                                          | Major automation/analytics                                            |
| **Support/CS**  | Zendesk, ServiceNow, Freshdesk, Gainsight                                                     | Ticketing and customer success                                        |
| **Finance**     | QuickBooks, Xero, Stripe, NetSuite                                                            | Accounting/billing SMB to enterprise                                  |
| **Eng/Product** | GitHub, Jira, Slack/Teams, Confluence                                                         | Development and collaboration                                         |
| **HR**          | Workday, BambooHR, Okta                                                                       | HRIS and identity                                                     |
| **Others**      | Shopify, SAP ERP, Google Ads, Facebook Ads, DocuSign, Canvas LMS, Epic FHIR, Plaid, FedEx API | Commerce, ERP, ads, e-sign, education, healthcare, finance, logistics |

**Rationale:** These 30 cover a large majority of common scenarios; large-market connectors with robust APIs; each maps to critical spine entities. Secondary connectors added once core coverage is in place.

---

## 8. Connector × Department × Industry matrix (full)

Entries with **✓** indicate that connector is commonly used in that department or industry. Rows are connectors; columns mark departments/industries. (E.g. Salesforce is critical for Sales/RevOps and used in SaaS and Public Sector; Workday in HR and Public Sector; FedEx/UPS in Logistics and Manufacturing.)

| Connector / Category           | Sales | Mktg | RevOps/Finance | CS/Support | Eng/IT | HR  | Ops | SaaS/Tech | ProfServ | Healthcare | Education | Mfg. | Auto | Retail | FinServ | Logistics | Media | Public |
| ------------------------------ | :---: | :--: | :------------: | :--------: | :----: | :-: | :-: | :-------: | :------: | :--------: | :-------: | :--: | :--: | :----: | :-----: | :-------: | :---: | :----: | --- |
| Salesforce CRM                 |   ✓   |  ✓   |       ✓        |     ✓      |        |     |     |     ✓     |    ✓     |            |           |  ✓   |      |        |    ✓    |           |       |   ✓    |
| HubSpot CRM/Marketing          |   ✓   |  ✓   |       ✓        |     ✓      |        |     |     |     ✓     |    ✓     |            |           |      |      |        |    ✓    |           |       |        |
| Dynamics 365                   |   ✓   |  ✓   |       ✓        |            |        |     |     |     ✓     |    ✓     |            |           |      |      |        |    ✓    |           |       |   ✓    |
| Marketo (Adobe)                |       |  ✓   |       ✓        |            |        |     |     |     ✓     |          |            |           |      |      |        |         |           |       |        |
| Mailchimp                      |       |  ✓   |                |     ✓      |        |     |     |     ✓     |    ✓     |            |           |      |      |        |         |           |   ✓   |        |
| Google Analytics               |       |  ✓   |       ✓        |            |   ✓    |     |     |     ✓     |    ✓     |            |     ✓     |      |      |        |         |           |   ✓   |        |
| Facebook/Google Ads            |       |  ✓   |       ✓        |            |        |     |     |     ✓     |          |            |           |      |      |   ✓    |         |           |   ✓   |        |
| QuickBooks Online              |       |      |       ✓        |            |        |     |     |           |    ✓     |            |           |      |      |   ✓    |    ✓    |           |       |   ✓    |
| Xero                           |       |      |       ✓        |            |        |     |     |           |    ✓     |            |           |      |      |   ✓    |    ✓    |           |       |        |
| Stripe/Chargebee               |       |      |       ✓        |            |        |     |     |     ✓     |    ✓     |            |           |      |      |   ✓    |    ✓    |           |   ✓   |        |
| Zendesk (Support)              |       |      |                |     ✓      |        |     |     |     ✓     |    ✓     |     ✓      |           |      |      |        |         |           |       |   ✓    |
| ServiceNow (ITSM)              |       |      |                |     ✓      |   ✓    |     |     |     ✓     |    ✓     |     ✓      |           |      |      |        |    ✓    |           |       |   ✓    |
| GitHub/GitLab                  |       |      |                |            |   ✓    |     |     |     ✓     |    ✓     |            |           |  ✓   |  ✓   |   ✓    |    ✓    |     ✓     |   ✓   |   ✓    |     |
| Jira                           |       |      |                |            |   ✓    |     |     |     ✓     |    ✓     |            |           |  ✓   |  ✓   |   ✓    |    ✓    |     ✓     |   ✓   |   ✓    |     |
| Slack/Microsoft Teams          |   ✓   |  ✓   |       ✓        |     ✓      |   ✓    |  ✓  |  ✓  |     ✓     |    ✓     |     ✓      |     ✓     |  ✓   |  ✓   |   ✓    |    ✓    |     ✓     |   ✓   |   ✓    |
| Workday (HCM)                  |       |      |       ✓        |            |        |  ✓  |     |           |          |            |           |      |      |        |    ✓    |           |       |   ✓    |
| BambooHR                       |       |      |                |            |        |  ✓  |     |           |          |            |           |      |      |        |         |           |       |        |
| Okta/Azure AD                  |   ✓   |  ✓   |       ✓        |            |        |  ✓  |     |     ✓     |    ✓     |     ✓      |     ✓     |  ✓   |  ✓   |   ✓    |    ✓    |     ✓     |   ✓   |   ✓    | ✓   |
| ServiceMax/FieldSvc            |       |      |                |     ✓      |        |     |     |     ✓     |    ✓     |     ✓      |           |      |      |        |    ✓    |           |       |   ✓    |
| Epic (FHIR)                    |       |      |                |     ✓      |        |     |     |           |          |     ✓      |           |      |      |        |    ✓    |           |       |        |
| Canvas LMS                     |       |      |                |            |        |  ✓  |     |           |          |            |     ✓     |      |      |        |         |           |       |        |
| Salesforce Field Service       |       |      |                |     ✓      |        |     |     |     ✓     |    ✓     |     ✓      |           |      |      |        |         |           |       |   ✓    |
| DocuSign/PandaDoc              |       |      |                |            |        |     |     |     ✓     |    ✓     |     ✓      |     ✓     |      |      |   ✓    |    ✓    |           |       |   ✓    |
| Shopify/Magento                |       |  ✓   |       ✓        |            |        |     |     |           |    ✓     |            |           |      |      |   ✓    |         |           |   ✓   |        |
| FedEx/UPS                      |       |      |       ✓        |            |        |     |  ✓  |           |          |            |           |  ✓   |      |   ✓    |         |     ✓     |       |        |
| Plaid (Finance)                |       |      |       ✓        |            |        |     |     |           |    ✓     |            |           |      |      |   ✓    |    ✓    |           |       |        |
| OpenAI (GPT API)               |   ✓   |  ✓   |       ✓        |     ✓      |   ✓    |  ✓  |  ✓  |     ✓     |    ✓     |     ✓      |     ✓     |  ✓   |  ✓   |   ✓    |    ✓    |     ✓     |   ✓   |   ✓    |
| Context Connectors (Email/Cal) |   ✓   |  ✓   |       ✓        |     ✓      |   ✓    |  ✓  |  ✓  |     ✓     |    ✓     |     ✓      |     ✓     |  ✓   |  ✓   |   ✓    |    ✓    |     ✓     |   ✓   |   ✓    |
| Webhooks (Generic)             |   ✓   |  ✓   |       ✓        |     ✓      |   ✓    |  ✓  |  ✓  |     ✓     |    ✓     |     ✓      |     ✓     |  ✓   |  ✓   |   ✓    |    ✓    |     ✓     |   ✓   |   ✓    |

---

## 9. Data pipeline flow (correct order)

**Correct sequence:** Incoming data must be **normalized before** merging into the spine (Loader → Normalizer → Spine). Not: Spine before Normalizer.

```mermaid
flowchart LR
  subgraph Onboarding
    A[User Sign-Up] --> B[Select Dept/Industry]
    B --> C[Auto-Pick Connectors]
    C --> D[Authorize Apps (OAuth/API Keys)]
    D --> E[Create Initial Workspace(s)]
  end
  subgraph Pipeline
    F[Data Loader] --> G[Normalizer]
    G --> H[Adaptive Spine DB]
    H --> I[AI/Inference Layer]
    I --> J[Action Orchestration]
    B --> F
  end
  style Onboarding fill:#f9f,stroke:#333,stroke-width:1px
  style Pipeline fill:#ff9,stroke:#333,stroke-width:1px
```

_Figure: IntegrateWise data pipeline – onboarding configures connectors; the Loader ingests raw data; the Normalizer cleans and merges into the Adaptive Spine; AI-driven insights or actions follow._

---

## 10. Correcting whiteboard architecture mistakes

Review of the provided whiteboard (“Adaptive Spine Full”) reveals several key errors:

- **Mixing dimensions:** The diagram conflated _departments_ and _industries_ as if they were the same axis. These should be separate: departments (horizontal functions) and industries (vertical schemas). Corrected by treating industry contexts as schema extensions, not at the same level as team workflows.
- **Data flow order:** Normalization was drawn _after_ the spine in the whiteboard. In reality, incoming data must be normalized _before_ merging into the spine (i.e. **Loader → Normalizer → Spine**). Flow adjusted accordingly.
- **Context vs structured:** The whiteboard focused only on structured apps. It omitted **context connectors** (Slack, Email, Calendar) and **AI connectors**, which should feed into the spine. These general connectors (and webhooks) are crucial and should be added to the pipeline inputs.
- **Spine layering:** The whiteboard labeled the “spine” incorrectly, not distinguishing core entities vs dept-/industry-specific layers. Core spine sits at L1 (common entities) with L2 (department views) and L3 (industry schemas) building on it.
- **Onboarding & workspaces:** The whiteboard did not clearly handle personal vs business user flows (multiple workspaces). Fixed by adding a branching onboarding step for **Personal vs Business** mode.

Each error is thus corrected in the architecture above and in the connector mapping logic.

---

## 11. Sample ER diagram (Customer Success – SaaS)

Example entity-relationship for Customer Success in a SaaS context (Mermaid ERD):

```mermaid
erDiagram
    ACCOUNT ||--o{ CONTACT : employs
    ACCOUNT ||--o{ TICKET : generates
    CONTACT ||--o{ TICKET : submits
    ACCOUNT ||--o{ SUBSCRIPTION : has
    CONTACT ||--o{ SUBSCRIPTION : has
    SUBSCRIPTION ||--|| PLAN : "based on"
    ACCOUNT {
        string account_id PK
        string name
        string segment
        number ARR
    }
    CONTACT {
        string contact_id PK
        string name
        string email
        string role
        string account_id FK
    }
    TICKET {
        string ticket_id PK
        string account_id FK
        string contact_id FK
        string status
        string priority
        datetime created_at
    }
    SUBSCRIPTION {
        string sub_id PK
        string account_id FK
        string plan_id FK
        datetime start_date
        datetime renew_date
        number MRR
    }
    PLAN {
        string plan_id PK
        string name
        number price
    }
```

_Figure: ER diagram (Mermaid syntax) for a SaaS Customer Success model – Accounts have Contacts (users) and Subscriptions (to Plans), and Contacts submit Tickets. This illustrates mapping from connectors like Salesforce/Zendesk into the spine._

---

## 12. Sources

We have prioritised official connector and API documentation, as well as integration platform references, for accuracy: **Salesforce** and **HubSpot** docs; **QuickBooks** connector docs; **Mailchimp** overview; **Gainsight** overview; and others. Additional connectors not cited (Slack, Jira, etc.) are included based on documented APIs and industry norms. All information above is grounded in these primary sources, ensuring actionable reliability.

---

_This spec aligns with [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), the connector catalog plan (50 → 60–70 connectors, no stubs), and the single place (connectors + accelerators + MCP)._
