# Spine Data Allocation Matrix & Domain Business KPI Blueprint

**Class:** CANONICAL BLUEPRINT  
**Status:** APPROVED  
**Related Canon:** [`00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`](00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md), [`ADR-2026-09-04-18`](adr/ADR-2026-09-04-18-holistic-spine-cloudflare-native-platform-architecture.md)

---

## Part 1: The Canonical Data Allocation Matrix ("Which Data Goes Into What")

Spine is a governed multi-tier contextual substrate. The following matrix governs where each category of enterprise business data is stored, cached, indexed, and processed across the platform stack.

| Platform Primitive             | Technology                                                                            | Data Hosted & Managed                                                                                                                                                                                              | Primary Query / Access Pattern                                                                       | Target Latency           |
| :----------------------------- | :------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- | :----------------------- |
| **Canonical Fortress**         | Neon PostgreSQL (partitioned schemas: `platform`, `spine`, `knowledge`, `continuity`) | **Durable System of Record**: All historical entities, versioned immutable revisions (`spine.entity_versions`), relationships graph, governance requests, audit trails, server-side 1536d pgvector embeddings.     | Relational SQL, ACID transactions, complex multi-join queries, historical time-travel.               | 50–150ms                 |
| **Fortress Bridge**            | Cloudflare Hyperdrive                                                                 | **Connection Pooling & Query Acceleration**: Secure pooling bridge connecting edge Workers to Neon PostgreSQL without connection exhaustion.                                                                       | Transparent TCP proxy for Postgres wire protocol with distributed caching.                           | <20ms cache, 50ms origin |
| **Operational Edge Store**     | Cloudflare D1                                                                         | **Active Projection & Workbench Cache**: Hot operational entities (last 90 days), active user tasks, expected field validation schemas (`spine_expected_fields`), sync cursors, workspace operational definitions. | Fast edge SQLite SQL queries powering user workbench page loads.                                     | <15–30ms                 |
| **Evidence & Content Store**   | Cloudflare R2                                                                         | **Immutable Blob Truth**: Raw email MIME payloads (`.eml`), email attachments (PDFs, spreadsheets, slide decks), customer contracts, invoice PDFs, raw webhook JSON payloads, exported datasets.                   | Key-based blob fetch (`evidence/{tenant_id}/{canonical_id}`), content hash verification (`SHA-256`). | 40–80ms                  |
| **Ephemeral State & Auth**     | Cloudflare KV                                                                         | **Ultra-Fast Global Edge Cache**: Session tokens, OAuth refresh token rotation locks, API rate-limit counters, connector health heartbeats, sub-minute operational context caches.                                 | Direct key lookup (`get(key)`).                                                                      | <5–10ms                  |
| **Stateful Coordination**      | Cloudflare Durable Objects                                                            | **Active Context & Coordination**: Active workspace context state machine, live collaborative locks, Continuity session state machines, MCP Pool routing & connection leases.                                      | In-memory actor messaging with persistent transactional storage per object.                          | <10ms                    |
| **Edge Vector Index**          | Cloudflare Vectorize                                                                  | **Edge Similarity Search**: 1536-dimensional embeddings for fast semantic deduplication, instant context chunk retrieval, memory similarity matching.                                                              | Vector nearest-neighbor search (`query(vector, topK)`).                                              | <25ms                    |
| **Edge Intelligence**          | Cloudflare Workers AI                                                                 | **Edge Inference**: Running `@cf/baai/bge-base-en-v1.5` embeddings, real-time intent triage, entity classification, sentiment analysis before writing to queues.                                                   | Edge REST inference API.                                                                             | 30–60ms                  |
| **AI Observability & Gateway** | Cloudflare AI Gateway                                                                 | **LLM Proxy & Guardrails**: Routes requests to external frontier models (Anthropic Claude, OpenAI GPT-4o, Google Gemini) with prompt caching, token budgets, and audit logging.                                    | Streaming HTTP proxy.                                                                                | 100–800ms                |
| **Instant Search**             | Cloudflare AI Search                                                                  | **Hybrid Text & Semantic Search**: Full-text and BM25/vector hybrid search across enterprise documentation, email history, and Slack archives.                                                                     | Search API queries.                                                                                  | <40ms                    |
| **Message Buffering**          | Cloudflare Queues                                                                     | **Asynchronous Pipelines**: Inbound webhook ingestion queues, outbox event publication queues, dead-letter queues, heavy embedding pipelines.                                                                      | At-least-once durable FIFO queue batches.                                                            | Async                    |
| **Process Orchestration**      | Cloudflare Workflows                                                                  | **Durable Multi-Step Workflows**: Ingestion → Normalization → Triage → Governed Promotion → Hermes Execution → Reconciliation.                                                                                     | Stateful workflow execution with durable sleep and retry mechanics.                                  | Async                    |
| **Execution Sandboxes**        | Cloudflare Sandboxes                                                                  | **Secure Code Execution**: Isolated execution of customer-defined transform scripts, third-party connector plugins, and Twin proposed write-back actions.                                                          | Isolated V8 / WebAssembly / containerized runtimes.                                                  | On-demand                |
| **Browser Automation**         | Cloudflare Browser Run                                                                | **Headless Browser Execution**: Automated browser sessions for web verification, DOM inspection, and capturing data from SaaS tools lacking webhooks/APIs.                                                         | Headless CDP / Puppeteer commands.                                                                   | On-demand                |
| **Polyglot Compute**           | Cloudflare Containers                                                                 | **Heavy Data & ML Runtimes**: Running Python Docling, audio transcription (Whisper), and high-throughput data transformations.                                                                                     | Containerized microservice endpoints.                                                                | On-demand                |

---

## Part 2: Tenant-Wide & Domain-Wide Details and Business KPIs

SpineWorkspace organizes all organizational business data around **13 Business Domains** anchored to the **Universal Account (`BaseAccount`)**.

### 1. The Universal Gravitational Anchor: `BaseAccount`

Every operational record links back to the customer/tenant Account. The invariant base schema defines:

- **Core Identity**: `id`, `tenant_id`, `name`, `legal_name`, `domain`, `industry`, `tier`, `lifecycle_stage`.
- **Cross-System External IDs**: `salesforce_id`, `hubspot_id`, `zendesk_id`, `intercom_id`, `stripe_customer_id`, `jira_organization_id`, `slack_channel_id`, `mixpanel_group_id`, `gong_account_id`.
- **Universal Commercial KPIs**: `arr`, `mrr`, `contract_value`, `renewal_date`, `days_to_renewal`.
- **Universal Operational Health**: `health_score` (0-100), `health_category` (critical, at_risk, healthy, champion), `churn_risk_score`, `unresolved_critical_incidents`.

---

### 2. The 13 Business Domains & Canonical KPI Catalog

| #      | Business Domain        | Key Canonical Objects & Records                                    | Core Enterprise KPIs (from `ENTERPRISE_KPI_CATALOG`)                                                                                                                                                                     | Formula & Contributing Fields                                                                                |
| :----- | :--------------------- | :----------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| **1**  | **Executive & BizOps** | Company, Workspace, Objectives, Strategic Projects, Board Metrics. | • `arr` (Annual Recurring Revenue)<br>• `mrr` (Monthly Recurring Revenue)<br>• `nrr` (Net Revenue Retention)<br>• `grr` (Gross Revenue Retention)<br>• `burn_rate` (Net Monthly Burn)<br>• `runway` (Cash Runway Months) | `((starting_arr + expansions - churn) / starting_arr) * 100`<br>`cash_balance / net_monthly_burn`            |
| **2**  | **Sales**              | Opportunities, Deals, Quotes, Proposals, Sales Reps, Territory.    | • `pipeline_value` (Total Open Value)<br>• `win_rate` (Closed-Won %)<br>• `sales_cycle_days` (Avg Days to Close)<br>• `quota_attainment` (% Quota Achieved)                                                              | `(count(closed_won) / count(closed_won + closed_lost)) * 100`<br>`(closed_won_revenue / quota_target) * 100` |
| **3**  | **RevOps**             | Pipelines, Stages, Conversion Gates, Quotas, Lead Routing.         | • `pipeline_coverage` (Ratio to Quota)<br>• `cac` (Customer Acquisition Cost)<br>• `ltv_to_cac` (LTV / CAC Ratio)                                                                                                        | `pipeline_value / remaining_quota`<br>`(sales_spend + marketing_spend) / new_customers`                      |
| **4**  | **Customer Success**   | Accounts, Health Scores, Onboarding Milestones, QBRs, Renewals.    | • `customer_health_score` (Composite 0-100)<br>• `renewal_rate` (% Renewals Secured)<br>• `time_to_value` (Days to Live Onboarding)<br>• `csm_sentiment_score` (1-5)                                                     | `weighted_avg(adoption, payment, tickets, usage)`<br>`avg(onboarding_completed - contract_start)`            |
| **5**  | **Support**            | Tickets, Incidents, Escalations, SLA Breaches, CSAT Ratings.       | • `sla_compliance` (% Tickets within SLA)<br>• `first_response_time_mins` (Avg Mins)<br>• `ticket_resolution_time_hrs` (Avg Hrs)<br>• `csat` (Customer Satisfaction %)                                                   | `(tickets_within_sla / total_resolved) * 100`<br>`avg(first_response_at - created_at)`                       |
| **6**  | **Marketing**          | Leads, Campaigns, Channels, Content, Ad Spend, Attribution.        | • `mql` (Marketing Qualified Leads)<br>• `pipeline_generated` ($ Sourced Pipeline)<br>• `roas` (Return on Ad Spend)                                                                                                      | `count(lead WHERE lifecycle_stage = 'mql')`<br>`campaign.revenue_attributed / campaign.spend`                |
| **7**  | **Finance & Billing**  | Invoices, Line Items, Subscriptions, Payments, Aging Buckets.      | • `dso` (Days Sales Outstanding)<br>• `gross_margin` (% Margin Retained)<br>• `overdue_ar` (Overdue Accounts Receivable)                                                                                                 | `(accounts_receivable / credit_sales) * days`<br>`((revenue - cogs) / revenue) * 100`                        |
| **8**  | **Operations**         | Operational Processes, Workflows, Approvals, Action Logs.          | • `cycle_time` (Process Duration)<br>• `automation_rate` (% Runs without Human Touch)                                                                                                                                    | `(automated_tasks / total_tasks) * 100`                                                                      |
| **9**  | **Product**            | Features, Releases, User Cohorts, Usage Telemetry, Adoption.       | • `feature_adoption` (% Accounts Active)<br>• `roadmap_attainment` (% Shipped on Time)                                                                                                                                   | `(accounts_using / total_active) * 100`                                                                      |
| **10** | **Engineering**        | Repositories, PRs, Deployments, Incidents, Bug Backlog.            | • `deployment_frequency` (Deploys / Week)<br>• `change_failure_rate` (% Rollbacks)                                                                                                                                       | `(failed_deployments / total_deployments) * 100`                                                             |
| **11** | **People & HR**        | Employees, Departments, Hiring Requisitions, Retention.            | • `headcount_growth` (% Headcount Delta)<br>• `employee_retention` (12-Mo Retention %)                                                                                                                                   | `((end_headcount - departures) / start_headcount) * 100`                                                     |
| **12** | **Legal & Compliance** | Contracts, NDAs, DPA Agreements, Redlines, Audit Evidence.         | • `contract_turnaround_days` (Avg Days)<br>• `compliance_posture` (% Audits Passed)                                                                                                                                      | `avg(contract_signed_at - contract_received_at)`                                                             |
| **13** | **Platform**           | Ingestion Pipelines, Connectors, Sync State, Hermes Executions.    | • `sync_latency_p95` (P95 Ingestion Lag)<br>• `connector_error_rate` (% Failed Syncs)<br>• `hermes_execution_success_rate` (%)                                                                                           | `(successful_executions / total_executions) * 100`                                                           |

---

## Part 3: Operational Business Fields vs Metadata Wrappers

Every operational record must contain both its **governance wrapper** and its **concrete business payload**:

```json
{
  "canonical_id": "ast_email_acme_renewal",
  "root_concept": "Asset",
  "operational_primitive": "Activity",
  "tenant_id": "tenant_123",
  "visibility_scope": "TENANT",

  "operational_business_payload": {
    "sender_name": "Sarah Chen",
    "sender_email": "sarah.chen@acme.com",
    "recipient_emails": ["nirmal@spineworkspace.com"],
    "cc_emails": ["procurement@acme.com"],
    "subject": "Urgent: Renewal Timeline & Pricing Discussion for Q3",
    "preview": "We reviewed the proposal for our $240,000 ARR enterprise renewal...",
    "body": "Hi Nirmal,\n\nWe reviewed the proposal. Before sign-off, we need clarification on...",
    "attachments": [
      {
        "filename": "Acme_Renewal_Redlines.pdf",
        "size_bytes": 245100,
        "content_type": "application/pdf",
        "storage_key": "evidence/tenant_123/Acme_Renewal_Redlines.pdf"
      }
    ],
    "has_attachments": true,
    "thread_id": "thread_acme_q3_001"
  },

  "associated_account_id": "org_acme_corp",
  "associated_deal_id": "out_acme_renewal_2026",
  "associated_kpis": {
    "deal_amount": 240000,
    "pipeline_stage": "negotiation",
    "account_health_score": 68
  }
}
```

This ensures that downstream consumers (Human Workbench, AI Twin, Ingestion Normalizers, Search Indexes) have instant access to real operational fields without needing to guess or parse arbitrary JSON.
