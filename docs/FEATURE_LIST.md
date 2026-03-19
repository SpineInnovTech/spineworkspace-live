# IntegrateWise OS — Feature List

**Purpose:** Structured feature list by layer, flow, and domain, with product-facing framing for how the Spine / SSOT delivers value across different users and teams.

**References:** [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md), [PRODUCT_ARCHITECTURE.md](PRODUCT_ARCHITECTURE.md), [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md), [POSITIONING_AND_GTM.md](POSITIONING_AND_GTM.md).

---

## 0. Product Features Framed the Right Way

IntegrateWise should not be framed as “a set of integrations plus AI.” The product story is:

1. **Adaptive Spine (SSOT)** — one truth-and-context layer across tools.
2. **Workspace by role** — each department sees a shaped operating surface.
3. **Governed intelligence** — AI proposes from real context and waits for approval.

### 0.1 Why the Spine fits everyone

| Audience                     | What the Spine gives them                                                      | Why it matters                                                   |
| ---------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| **Customer Success**         | One account memory across CRM, support, product usage, docs, and conversations | Better churn prevention, renewals, expansion, and prioritization |
| **Sales / RevOps**           | Unified deal, account, activity, and pipeline context                          | Better forecasting, cleaner execution, fewer blind spots         |
| **Support**                  | Linked case, customer, and conversation truth                                  | Faster triage and fewer repeated handoffs                        |
| **Product / Engineering**    | Product usage, incidents, feedback, and customer impact tied together          | Better roadmap and operational decisions                         |
| **Finance / Ops**            | Billing, contracts, obligations, and approvals in context                      | More control and fewer disconnected workflows                    |
| **Leadership**               | Cross-functional truth with signals and pending actions                        | Better visibility into what changed and what matters now         |
| **Individuals / Executives** | One memory layer for commitments, docs, tasks, and conversations               | Less context switching and better continuity                     |

### 0.2 Feature pillars

| Pillar                      | What it means                                                                 |
| --------------------------- | ----------------------------------------------------------------------------- |
| **Adaptive Spine**          | Schema grows by industry, department, connected systems, and observed usage   |
| **Role-shaped workspace**   | L1 changes by department while L2 intelligence stays universal                |
| **Three trust-aware flows** | Structured, unstructured, and AI content follow different trust boundaries    |
| **Entity 360**              | Truth + context + signals for a complete decision surface                     |
| **Governed execution**      | AI proposes, human approves, system acts, outcomes write back                 |
| **Compounding knowledge**   | Decisions, evidence, and approved learning make the system stronger over time |

---

## 1. L0 — Onboarding

| Feature                        | Description                                                                          | Status  |
| ------------------------------ | ------------------------------------------------------------------------------------ | ------- |
| Entry + AI Insights            | Name, DOB; AI personality → working style, strengths, growth areas                   | Partial |
| AI Loader Demo                 | Natural language input → structured actions across tools                             | Partial |
| Context Selection              | Productivity Hub (OS) or CS Platform; signup (Google OAuth / email)                  | Wired   |
| Tool Connect + First Hydration | Connect 1–2 tools (OAuth/upload); backfill via 8-stage pipeline; workspace bootstrap | Wired   |
| Who/Why + domain               | Drives initial domain, recommended connectors, first Work modules (Phase 5)          | Pending |

---

## 2. L1 — Context-Aware Workspace

| Feature                 | Description                                                                                                               | Status                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Two views               | Personal (`PERSONAL`), Work (domain from L0 + `?domain=`)                                                                 | Wired                          |
| Nav by context (CTX)    | 12 departments + Executive; CTX → module list                                                                             | Wired                          |
| Domain shells           | PersonalShell, AccountSuccessShell, RevOpsShell, etc.; domain-specific nav                                                | Partial                        |
| Content routing         | L1Module → view component; DOMAIN_CONTENT_MAP; fallback for stub domains                                                  | Wired                          |
| Modules (examples)      | Home, Pipeline, Deals, Accounts, Contacts, Docs, Tasks, Approvals, Analytics, Knowledge Space, Campaigns, Workflows, etc. | Partial (per department)       |
| 12 Departments coverage | Sales, Marketing, RevOps, CS, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Ops                | See DESIGN_SOURCES_INTEGRATION |

---

## 3. L2 — Cognitive Components

| Feature                     | Description                                                  | Status  |
| --------------------------- | ------------------------------------------------------------ | ------- |
| Truth (Spine) UI            | Full schema / field-level view                               | Wired   |
| Context UI                  | Unstructured context surfaced in workspace                   | Wired   |
| Knowledge UI                | Documents, search, topics, sessions (IQ Hub), Knowledge Base | Wired   |
| Evidence Drawer             | Entity-linked evidence; source attribution                   | Wired   |
| Signals                     | Situations, action proposals from THINK                      | Wired   |
| Think                       | Entity 360 → action proposals; tenant-scoped                 | Wired   |
| Govern                      | Hard gate; policy check; no execution without approval token | Wired   |
| HITL                        | Pending/Approved/Rejected queue; BFF + actions table         | Wired   |
| Act                         | Connector write-back; re-ingest to pipeline                  | Wired   |
| Adjust                      | Denial → decision_memory; feedback to Think                  | Wired   |
| Audit Trail                 | audit_log; evidence; role/domain routing                     | Partial |
| Agent Config / Digital Twin | Twin, proactive, memories; agent routes                      | Wired   |

---

## 4. L3 — Backend & Data

| Feature                           | Description                                                                                               | Status |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- | ------ |
| Gateway                           | JWT + RBAC; path → Worker; CORS and auth headers                                                          | Wired  |
| BFF (workflow)                    | tenant-config, dashboard, projection, readiness, initialize, HITL, evidence, audit                        | Wired  |
| Connector service                 | Sync (creamy/needed/delta), OAuth, list/authorize/callback/status; MCP under connector                    | Wired  |
| 8-stage pipeline                  | Analyzer → Sectorizer; tenant filter (S3); Spine-shaped output                                            | Wired  |
| Normalizer                        | Tenant allowed entity types; sectorize → Spine (Supabase)                                                 | Wired  |
| Spine (Supabase)                  | tenant_spine_config; domain/industry schemas; Entity 360 view                                             | Wired  |
| Knowledge                         | Documents, embeddings, ai_sessions, entity linking                                                        | Wired  |
| Intelligence (Think, Govern, Act) | Entity 360 → proposals; Govern gate; Act write-back                                                       | Wired  |
| Accelerators                      | health-score, churn-prediction, revenue-forecast, pipeline-velocity, nps-analysis, data-quality, registry | Wired  |
| No-Hallucination Library          | llm.txt, context.json, .well-known/ai-context.json                                                        | Wired  |
| Webhooks                          | HubSpot, Salesforce, Stripe, GitHub, Slack, etc. → Loader / Billing                                       | Wired  |

---

## 5. Flows A, B, C

| Flow       | Feature                                                                                | Status |
| ---------- | -------------------------------------------------------------------------------------- | ------ |
| **Flow A** | Structured tool data (CRM, ERP, billing) → Connector → Pipeline → Spine                | Wired  |
| **Flow A** | Sync phases: creamy, needed, delta; tenant-scoped                                      | Wired  |
| **Flow B** | Unstructured docs (PDF, email, Notion) → ingest → entity link → Spine + Knowledge      | Wired  |
| **Flow C** | AI chat / MCP; session capture; knowledge-first path with no direct Spine truth writes | Wired  |
| **Flow C** | MCP tools, save_session_memory, capture_session → Knowledge only                       | Wired  |

---

## 6. Governance & Security

| Feature                  | Description                                                                                                                                                                                                                      | Status  |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Approval token           | x-approval-token; no execution without token                                                                                                                                                                                     | Wired   |
| HITL queue               | getApprovalQueue, hitlAction(actionId, decision)                                                                                                                                                                                 | Wired   |
| Audit log                | Actions + evidence; audit endpoint                                                                                                                                                                                               | Wired   |
| Tenant isolation         | tenant_id; tenant_spine_config; BFF/Loader/Normalizer scope by tenant                                                                                                                                                            | Wired   |
| RBAC                     | Roles (admin, super_admin, owner); Admin UI (src.bak)                                                                                                                                                                            | Partial |
| Entitlements             | EntitlementEnforcement, withEntitlement; invite gated by plan                                                                                                                                                                    | Partial |
| **Analytics visibility** | **Tenant/org-level Analytics (ARR, health, reports) is admin-only.** Sidebar and command palette show “Analytics” only for admin/owner/super_admin. Profile page keeps user-scoped stats (tasks, goals, intelligence used) only. | Wired   |

---

## 7. Integrations (high level)

| Category       | Feature                                         | Status  |
| -------------- | ----------------------------------------------- | ------- |
| CRM            | HubSpot, Salesforce, etc.; OAuth; sync to spine | Partial |
| Billing        | Stripe, Chargebee, etc.; webhooks               | Wired   |
| Support        | Zendesk, Intercom; tickets, contacts            | Stub    |
| Engineering    | GitHub, Jira, Linear; repos, issues             | Stub    |
| Knowledge / AI | MCP server, tool invoke, session capture        | Wired   |
| Webhooks       | 20+ connector webhooks; signature verification  | Wired   |

Detailed catalog: [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md).

---

## 8. By phase (priority features)

| Phase | Key features to complete                                                                       |
| ----- | ---------------------------------------------------------------------------------------------- |
| 1     | Real modules for 1–2 fallback domains (e.g. Incident Queue, Invoice Approvals); nav checklist  |
| 2     | Flagship department (RevOps or CS): full Flow A/B/C, AI recommendation → approve → act → audit |
| 3     | One CRM/ERP path end-to-end + health UI; one doc type → Knowledge/analytics; signals → Work    |
| 4     | Approval queues UI (Pending/Approved/Rejected); audit log view; role/domain routing            |
| 5     | Onboarding → recommended connectors + first Work modules; Getting Started → hydrated Work      |

---

_Feature status is indicative; per-department and per-industry detail is in DESIGN_SOURCES_INTEGRATION.md. For blueprint and architecture, see PRODUCT_BLUEPRINT.md and PRODUCT_ARCHITECTURE.md._
