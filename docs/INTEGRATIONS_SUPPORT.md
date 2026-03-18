# Integrations Support

**Purpose:** Catalog of supported and planned integrations (connectors) by department and category, with status and spine mapping. Full spec: [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md).

**References:** [PRODUCT_ARCHITECTURE.md](PRODUCT_ARCHITECTURE.md), [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md).

---

## 1. Integration model

| Concept               | Description                                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Connector**         | OAuth or API-key–based integration with a third-party provider. Sync (creamy / needed / delta) pushes entities to Pipeline → Normalizer → Spine.          |
| **Spine mapping**     | Connector entities map to **Resource Types + Traits** (1:Many). Entity types and canonical fields defined in Loader/Normalizer and `tenant_spine_config`. |
| **Webhooks**          | Provider sends events to Gateway (`/webhooks/:provider`); signature verification; optional forward to Loader/Pipeline.                                    |
| **No full migration** | Initial load: Phase 1 (creamy, capped), Phase 2 (needed, chunked). Ongoing: delta (`since`).                                                              |

---

## 2. By department — support status

| Department           | Connectors (examples)                                                           | Spine entity types (examples)                                                | Status  |
| -------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------- |
| **Sales**            | Salesforce, HubSpot, Microsoft Dynamics, Pipedrive, Zoho                        | account, contact, deal, opportunity, lead, activity, campaign                | Partial |
| **Marketing**        | HubSpot Marketing, Marketo, Mailchimp, Google Ads, Meta, LinkedIn Ads, GA       | campaign, lead, contact, audience                                            | Partial |
| **RevOps**           | CRM + billing (Stripe, Chargebee, QuickBooks, Xero, NetSuite)                   | pipeline_stage, forecast, quota, account, opportunity, invoice, subscription | Partial |
| **Customer Success** | Gainsight, Totango, Salesforce Service Cloud, Zendesk, Freshdesk, Intercom      | account, contact, ticket, engagement, risk_register, success_plan            | Partial |
| **Support**          | Zendesk, Intercom, ServiceNow, Jira Service Desk                                | ticket, contact, account, incident                                           | Stub    |
| **Engineering**      | GitHub, GitLab, Bitbucket, Jira Software, Confluence, Slack, Teams, Jenkins     | repo, commit, issue, sprint, deployment, project                             | Stub    |
| **Product**          | Segment, Google Analytics, Amplitude, Mixpanel, Pendo, SurveyMonkey             | event, user, feature_usage, survey, response                                 | Stub    |
| **Finance**          | Stripe, Chargebee, QuickBooks, Xero, NetSuite, Bill.com, Workday, Plaid, Concur | invoice, subscription, payment, customer, expense                            | Partial |
| **Legal**            | DocuSign, PandaDoc, Ironclad, Clio                                              | document, signature_envelope, contract, case                                 | Stub    |
| **HR**               | Workday, BambooHR, ADP, Greenhouse, Lever, Okta, Azure AD                       | employee, position, candidate, user, group                                   | Stub    |
| **Supply Chain**     | SAP SCM, Oracle SCM, Coupa, Ariba, FedEx, UPS, EDI                              | order, shipment, purchase_order, tracking                                    | Stub    |
| **Service Ops**      | ServiceNow, field service tools                                                 | incident, work_order, asset                                                  | Stub    |

---

## 3. By category — auth and sync

| Category                 | Auth                   | Sync direction                     | Notes                                                 |
| ------------------------ | ---------------------- | ---------------------------------- | ----------------------------------------------------- |
| **CRM**                  | OAuth2, API key        | Bi-directional or one-way ingest   | Accounts, contacts, deals, activities                 |
| **Billing / Payments**   | OAuth2, API key        | Bi-directional                     | Invoices, subscriptions, payments; PCI/SOC2           |
| **Support**              | OAuth2, API key        | One-way or two-way                 | Tickets, orgs, users; PII handling                    |
| **Productivity**         | OAuth2                 | One-way (ingest) or two-way        | Docs, tasks, calendar; Notion, Coda, Airtable, Sheets |
| **Engineering / DevOps** | OAuth2, tokens         | Mostly one-way; two-way for issues | Repos, issues, CI; IP-sensitive                       |
| **HR / Identity**        | OAuth2, SAML           | One-way (HRIS into spine)          | Employee, position; PII/PHI                           |
| **Webhooks**             | Signature verification | Event-driven                       | HubSpot, Salesforce, Stripe, GitHub, Slack, etc.      |

---

## 4. Gateway and pipeline wiring

| Path / flow                                   | Purpose                                                                                |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| `/api/v1/connector/*`, `/api/v1/connectors/*` | List, authorize, callback, status, sync; MCP (config, tools, invoke) under same prefix |
| Connector sync                                | CONNECTOR → PIPELINE_QUEUE → Loader (8-stage) → Normalizer → Spine                     |
| `/webhooks/:provider`                         | WEBHOOK_INGRESS → verify → Loader or CONNECTOR                                         |
| Billing webhooks                              | `/webhooks/billing` → INTERNAL_BILLING (Stripe, Razorpay)                              |

---

## 5. Top connectors (MVP / priority)

From ENTERPRISE_CONNECTOR_SPEC; prioritised for onboarding and Phase 2–3:

| Priority | Connector                     | Department(s)           | Rationale                                  |
| -------- | ----------------------------- | ----------------------- | ------------------------------------------ |
| 1        | **Salesforce**                | Sales, CS               | CRM + Service Cloud; Account Success spine |
| 2        | **HubSpot**                   | Sales, Marketing        | CRM + Marketing; broad adoption            |
| 3        | **Stripe**                    | RevOps, Finance         | Billing, subscriptions, webhooks           |
| 4        | **Zendesk**                   | Support, CS             | Tickets, orgs                              |
| 5        | **GitHub**                    | Engineering             | Repos, issues                              |
| 6        | **Notion / Coda / Airtable**  | Productivity, CS        | Docs, BYOT                                 |
| 7        | **Slack**                     | Engineering, cross-dept | Messages, workflows; connection layer      |
| 8        | **Gainsight / Totango**       | CS                      | Health, renewals, success plans            |
| 9        | **QuickBooks / Xero**         | Finance, RevOps         | Invoices, payments                         |
| 10       | **Google Workspace / Sheets** | Productivity            | Sheets, Drive                              |

---

## 6. Industry-specific extensions

Spine schema extends by industry (e.g. Healthcare: Patient, Claim, Provider, HIPAA; Automotive: Vehicle, VIN, warranty). Connectors that feed industry entities are mapped in Loader/Normalizer and `tenant_spine_config`. Per-industry connector list and depth: [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md); schema: [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) §2.

---

## 7. MCP and AI integrations

| Integration                  | Role                                                                     | Status                |
| ---------------------------- | ------------------------------------------------------------------------ | --------------------- |
| **MCP server**               | Tool discovery and invoke; session capture; Flow C (no Spine write)      | Wired                 |
| **AI providers**             | Claude, ChatGPT, etc. via MCP; context from Library + Knowledge          | Wired                 |
| **No-Hallucination Library** | llm.txt, context.json, .well-known/ai-context.json; grounding for Flow C | Wired                 |
| **Python Intelligence**      | Optional (ChurnShield, SuccessPilot, etc.); Normalizer → analyze         | Optional (dev-portal) |

---

_For connector profiles, onboarding questions, and cross-reference matrix see ENTERPRISE_CONNECTOR_SPEC.md. For request path and Flow A/B/C see HARDENING_AND_WIRING.md._
