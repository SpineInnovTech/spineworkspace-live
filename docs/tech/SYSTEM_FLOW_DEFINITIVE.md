# IntegrateWise — Definitive System Flow

> Based on the founder's design. This is the canonical flow.
> All code and docs must conform to this.

---

## THE CORE LOOP

```
Load → Store → Think → Act → Adjust → Repeat
```

---

## THREE DATA FLOWS

All three data families pass through classification and 8-stage normalization before entering the Spine. Once cleansed and normalized, Spine-shaped data is routed into each user's workspace.

### Flow A: Structured Data → Truth

**Sources:** CRMs (Salesforce, HubSpot), databases, billing (Stripe, NetSuite), product tools (Jira, Amplitude)

**Path:**

```
Source System API
    │
    ▼
CONNECTOR
    │  OAuth 2.0 authorization code flow
    │  Writes: Supabase `connectors` table (encrypted tokens, status)
    │  Caches: Cloudflare KV `CONNECTOR_STATUS` (installation mapping)
    │
    ▼
LOADER
    │  POST /internal/creamy (bounded first load, 30 days)
    │  POST /internal/background-sync (delta/full sync)
    │  Reads: Source system API using stored OAuth tokens
    │  Writes: Supabase `tenant_onboarding_state` (job progress)
    │  Sends: Each record as PipelineMessage to Cloudflare PIPELINE_QUEUE
    │         { stage: "analyze", source, tenant_id, payload, metadata: { trace_id, attempt: 0 } }
    │
    ▼
PIPELINE_QUEUE (Cloudflare Queue — async, durable)
    │
    ▼
NORMALIZER (8-stage processing)
    │
    ├── S1. ANALYZE
    │   │  Detects entity type from payload
    │   │  Reads: Supabase `tenant_spine_config` (schema resolution)
    │   │  Caches: KV `SCHEMA_CACHE` (5-min TTL) + in-memory
    │   │  Attaches: _entity_type, _resolved_schema
    │
    ├── S2. CLASSIFY
    │   │  Assigns priority (deals = high, contacts = normal)
    │   │  Pure logic — no DB call
    │
    ├── S3. FILTER
    │   │  Drops entity types not in tenant's allowed schema
    │   │  Drops data older than 90 days (except accounts/contacts)
    │   │  Idempotency check: D1 `entity_signatures` (content hash)
    │
    ├── S4. REFINE
    │   │  Normalizes source field names to canonical names
    │   │  Splits composites, extracts cross-reference IDs
    │   │  Pure transformation — no DB call
    │
    ├── S5. EXTRACT
    │   │  Keeps only fields defined in tenant schema
    │   │  Drops unknown fields — no data leakage
    │   │  Pure logic using schema from S1
    │
    ├── S6. VALIDATE
    │   │  Type checks: emails, dates, numbers
    │   │  Required field checks per entity type
    │   │  Pure logic — no DB call
    │
    ├── S7. SANITY
    │   │  Business rule validation (amount ranges, date sanity, health score bounds)
    │   │  Sanity score: starts 100, minus 10 per flag. Score < 70 → DLQ
    │   │  Optional: AI sanity check via OpenRouter for high-value entities
    │
    ├── S7.5. IDENTITY RESOLUTION
    │   │  Only for: account, contact, lead, opportunity, vendor, student
    │   │  Writes signature to D1 `entity_signatures`
    │   │  Queries D1 for matches from different source systems
    │   │  If match >= 0.7 confidence → D1 `merge_candidates` (status: pending)
    │   │  NEVER auto-merges. Entity ALWAYS proceeds to S8.
    │
    └── S8. SECTORIZE
        │  Writes to Spine via Spine-v2 Worker:
        │    Supabase: INSERT INTO spine.entities (...) ON CONFLICT DO UPDATE
        │    Supabase: INSERT INTO {department}.{table} (schema-routed)
        │    Version incremented on every upsert
        │  Enqueues: INTELLIGENCE_QUEUE (for Twin activation)

**Schema routing — Spine v2 routes entity types to department-specific tables:**

| Schema | Department | Entity types |
|--------|-----------|-------------|
| `spine` | Core | account, contact, goal, metric, signal, context_extraction, file, evidence_ref, action, note, calendar_event, bookmark, daily_reflection |
| `cs` | Customer Success | account_master, account_health, renewal, stakeholder_outcome, risk_register, value_stream, platform_health_metric, generated_insight, initiative, task/task_item, engagement/engagement_log, success_plan, business_context, strategic_objective, capability, api_portfolio, people_team |
| `sales` | Sales | deal, opportunity, lead, pipeline_stage, quote, sales_sequence, call_log, email_sequence, competitor_intel |
| `marketing` | Marketing | campaign, campaign_block, audience, interaction_event, delivery, landing_page, email_campaign, social_post, content_asset, attribution_touchpoint, ab_test, audience_segment, marketing_metric |
| `revops` | RevOps | quota, forecast, kpi, territory, comp_plan, revenue_metric, attribution, segment_rule |
| `eng` | Engineering | sprint, incident, deploy, bug, release, repository, pull_request, deployment, engineering_metric |
| `product` | Product | feature, usage_metric, feedback, roadmap_item |
| `support` | Support | ticket, csat, sla_policy, csat_survey, escalation, queue, agent_performance, service_metric, knowledge_article |
| `finance` | Finance | invoice, payment, rev_rec_schedule, cash_flow, expense, budget, revenue_entry, tax_filing, financial_report, vendor, cost_center, forecast_entry, compliance_item |
| `it` | IT Admin | system, device, user, change_request, vulnerability, backup, certificate, network_device, license, it_metric |
| `hr` | HR | employee, comp_band, employee_engagement, attrition_risk |
| `legal` | Legal | contract, clause, obligation |
| `sc` | Supply Chain | order, inventory, supplier, fulfilment |
| `svc` | Service Ops | work_order, asset, field_technician |
| `bizops` | BizOps | activity, workflow, okr, cross_dept_initiative, ops_metric |
| `procurement` | Procurement | purchase_order, spend_category, savings_initiative, approval_request, compliance_check, procurement_metric |
| `industry_edu` | Education | course, assignment, grade, attendance, discussion, learning_objective, intervention, student_metric |
| `industry_saas` | SaaS (industry overlay) | product_usage, subscription |
| `industry_ps` | Professional Services (industry overlay) | project, resource_allocation |
| `industry_hc` | Healthcare (industry overlay) | patient, claim, provider |

Entity types not in this map fall back to `spine.entities` (the universal table).

This is Spine v2. It has 18 schemas covering 12 departments + 3 industry overlays + core spine + legal + supply chain + service ops. Every entity type is routed to its correct department table at S8.
```

**Failure handling:** 3 retries with backoff (30s, 60s, 90s). After 3 → DLQ_QUEUE → Supabase `normalization_errors`.

---

### Flow B: Unstructured Data → Context

**Sources:** Notion, Google Drive, Confluence, Gmail, Slack, SharePoint, Dropbox

**Path:**

```
Source System API → CONNECTOR → LOADER → PIPELINE_QUEUE → NORMALIZER (same 8 stages)
    │
    │  At S8 (SECTORIZE):
    │    Writes metadata to Supabase spine.entities (document/email metadata)
    │    Sends content to KNOWLEDGE_QUEUE
    │
    ▼
KNOWLEDGE SERVICE
    │  Generates embeddings (Workers AI or external)
    │  Writes to Supabase:
    │    INSERT INTO context_extractions (tenant_id, entity_type, entity_id, content, embedding, source)
    │  Links unstructured content to entities via entity_type + entity_id
```

Documents, emails, PDFs stay intact and are connected to entities for Entity 360.

---

### Flow C: AI Sessions → Knowledge

**Sources:** ChatGPT, Claude, Gemini, Perplexity, Grok, MCP-based tools

**Path:**

```
AI conversation ends or user triggers save
    │
    ▼
GATEWAY → KNOWLEDGE SERVICE
    │  Writes session to D1 (edge buffer): ai_sessions
    │  Triage Bot processes: entity extraction, sentiment, key facts, confidence scoring
    │  Writes to Supabase: ai_memories (status: pending or auto-approved)
    │
    ▼
MEMORY CONSOLIDATOR (scheduled worker)
    │  Reads approved ai_memories
    │  Writes to Supabase: consolidated_memories
    │  Session, daily, and weekly summaries
```

**The boundary:**

- AI sessions NEVER write to Spine tables (spine.entities, cs.account_master, etc.)
- AI knowledge lives in its own governed space: ai_memories → consolidated_memories
- But AI knowledge IS visible at Entity 360 (see below)

---

## ENTITY 360 — WHERE ALL THREE FLOWS MEET

Entity 360 is the place where Truth, Context, and AI session summaries converge around a real entity. It is a read-only aggregate view. All three flows contribute to it, but only Flows A and B write to the Spine. Flow C contributes its governed knowledge without touching the Spine.

```
Entity 360
    │
    ├── Truth (from Spine — Flow A)
    │     Supabase: spine.entities, {department}.{table}
    │     Canonical structured data: accounts, contacts, deals, invoices
    │
    ├── Context (from Knowledge — Flow B)
    │     Supabase: context_extractions
    │     Emails, documents, meeting notes, conversation summaries
    │
    ├── AI Session Summaries (from Knowledge — Flow C, governed)
    │     Supabase: consolidated_memories
    │     Approved AI knowledge: decisions, preferences, insights, rules, facts
    │     Read-only contribution — Flow C never writes to Spine
    │
    └── Signals (generated by Twin from Truth + Context)
          Supabase: signals
          Proactive insights produced by the Twin after activation
```

**How it assembles:**

- Spine-v2 Worker reads in parallel from Supabase:
  1. Truth: `SELECT * FROM spine.entities WHERE spine_id = $id`
  2. Context: `SELECT * FROM context_extractions WHERE entity_id = $id`
  3. AI Knowledge: `SELECT * FROM consolidated_memories WHERE entity_id = $id`
  4. Signals: `SELECT * FROM signals WHERE entity_id = $id AND status = 'active'`
- Assembly time: < 200ms (parallel fetch)
- Cache: Cloudflare KV, 60-second TTL
- Every field carries source attribution

**The critical distinction:**

- Entity 360 READS from consolidated_memories (Flow C) — AI knowledge is visible here
- But Flow C NEVER WRITES to spine.entities — the Spine stays clean
- The Spine is the source of truth. AI knowledge is governed context that enriches the view.

---

## TWIN ACTIVATION — THINK

Once Entity 360 is assembled with Truth + Context + AI Knowledge, the Twin activates.

The Twin gets the full picture — the memory and insights from Truth and Context, plus the governed AI knowledge. With this complete understanding, the Twin starts working.

### What the Twin does

The Twin looks at the assembled Entity 360 and generates proactive insights and suggestions. These are not machine alerts — they are human-readable observations:

- "This customer's usage has been declining for 3 weeks while their renewal is 45 days away. The last QBR notes mention a budget freeze. This combination suggests disengagement before renewal."
- "Your top 3 accounts by value all show declining engagement this month. Consider scheduling executive check-ins."
- "Vendor Y's invoice is 22% above the contracted rate. The last communication mentioned renegotiation was possible."

Each insight comes with:

- What is happening (the observation)
- Why it matters (the reasoning, connecting multiple data points)
- What you could do about it (a suggested action)
- What happens if you ignore it (the risk)
- The evidence behind it (which data points, from which sources)
- A confidence level (how strong the evidence is)

### How the Twin produces insights

- Triggered by: INTELLIGENCE_QUEUE (after new data enters Spine via S8)
- Think Service calls Entity 360 assembler to get the full picture
- Evaluates 10 trigger conditions against the assembled data
- Each trigger that fires produces a proactive insight
- Writes insights to Supabase: `INSERT INTO signals (...)`
- Max 3 insights per entity per day (prevents noise)
- Insights feed back into Entity 360 (Signals layer) on next read

---

## HUMAN DECIDES — GOVERN / HITL

Based on the Twin's proactive insights and suggestions, the human decides.

The human sees the insight with its evidence. They evaluate:

- Is this accurate? (check the evidence)
- Is this actionable? (does it make sense to act on this now?)
- Should we proceed? (approve, modify, or dismiss)

### What happens next

**If the human approves:**

- The action moves to ACT
- ACT executes the approved workflow (send email, update CRM, schedule meeting, etc.)
- The execution result is re-ingested into the Spine (REPEAT)
- Entity 360 updates with the new data
- Twin learns from the approval (ADJUST)

**If the human modifies:**

- The human adjusts the proposed action
- Modified action goes to ACT
- Twin learns from the modification (ADJUST)

**If the human dismisses:**

- The insight is logged as dismissed
- Twin learns from the dismissal — future proposals improve
- No action is taken

### Governance is built-in

- Every approval/dismissal is logged to Supabase `governance_audit_log`
- Policy engine checks rules before execution (Supabase `policies` table)
- Evidence is attached to every decision
- Full audit trail: who decided, when, what evidence they saw, what action was taken

---

## ACT — EXECUTION

Agents and the Twin live ONLY in ACT. They do not participate in truth formation or Spine writes directly.

ACT executes approved workflows:

- Update a field in the connected CRM
- Send an email or Slack message
- Schedule a meeting
- Create a task
- Trigger a connector sync

Every action goes through Govern first. No exceptions.

Actions taken are re-ingested into the Spine via the normal pipeline (REPEAT). This keeps Entity 360 current.

---

## ADJUST — LEARNING

- Denied or edited actions update decision memory in consolidated_memories
- Twin learns from patterns: what gets approved, what gets dismissed, what gets modified
- Future proposals improve based on past human decisions
- This is how the system gets smarter over time — through governed human feedback, not unsupervised AI learning

---

## AI CHAT

AI Chat also works within this architecture:

- AI Chat reads from Entity 360 (Truth + Context + AI Knowledge + Signals)
- It has the full picture before the user even asks a question
- When the user asks something, the AI responds with grounded context
- If the AI generates new knowledge during the chat (a decision, an insight, a fact):
  - It goes through Flow C: session → triage → ai_memories → approval → consolidated_memories
  - It does NOT write to Spine
  - It becomes visible in Entity 360 only after approval

---

## KNOWLEDGE HUB (L2 Layer)

The Knowledge Hub is where Flow C lives in the UI. It is part of the L2 cognitive layer.

**Tabs:**

- **Triage Inbox:** Pending AI memories awaiting human review
  - Reads: `supabase.from("ai_memories").select("*").eq("status", "pending")`
- **Memories:** Approved verified knowledge
  - Reads: `supabase.from("consolidated_memories").select("*")`
- **Sessions:** AI conversation history
- **Topics:** Knowledge organized by subject
- **Search:** Across all knowledge

The Knowledge Hub is separate from the workspace views (which show Spine data). But both are visible to the user — workspace views show operational truth, Knowledge Hub shows governed AI knowledge.

---

## WORKSPACE READS

Frontend reads from Supabase directly. NOT through Gateway.

| View               | Supabase query                                                              | Table                 |
| ------------------ | --------------------------------------------------------------------------- | --------------------- |
| Accounts           | `supabase.from("entities").select("*").eq("entity_type", "account")`        | spine.entities        |
| Tasks              | `supabase.from("entities").select("*").eq("entity_type", "task_item")`      | spine.entities        |
| Contacts           | `supabase.from("entities").select("*").eq("entity_type", "contact")`        | spine.entities        |
| Calendar           | `supabase.from("entities").select("*").eq("entity_type", "calendar_event")` | spine.entities        |
| Signals            | `supabase.from("signals").select("*").eq("status", "active")`               | spine.signals         |
| Documents          | `supabase.from("context_extractions").select("*")`                          | context_extractions   |
| AI Memories        | `supabase.from("ai_memories").select("*")`                                  | ai_memories           |
| Verified Knowledge | `supabase.from("consolidated_memories").select("*")`                        | consolidated_memories |
| Audit trail        | `supabase.from("governance_audit_log").select("*")`                         | governance_audit_log  |

RLS enforces tenant isolation. JWT carries tenant_id. No Worker needed for reads.

---

## WORKSPACE WRITES

All writes go through Gateway. Never direct to Supabase from frontend.

| User action      | API call                        | Why Gateway                               |
| ---------------- | ------------------------------- | ----------------------------------------- |
| Create task      | POST /api/v1/workspace/entities | Validation + Spine write + audit          |
| Approve triage   | POST /api/v1/triage/approve     | Govern check + memory write + audit       |
| Merge duplicates | POST /api/v1/identity/merge     | Govern approval + multi-table + audit     |
| Connect tool     | POST /api/v1/connectors/connect | OAuth flow + connector service            |
| Execute action   | POST /api/v1/act/execute        | Govern gate + multi-service orchestration |

---

## USER JOURNEY

```
Landing → Signup (Supabase Auth) → Onboarding
    │
    │  Choose department + industry
    │  → tenant_spine_config activates (schema, entity types, priority fields)
    │
    ▼
CONNECT FIRST TOOL
    │  User connects Gmail
    │  → Loader extracts emails/tasks from Gmail
    │  → Pipeline processes → Spine populates
    │
    ▼
L1 WORKSPACE — DOMAIN-SPECIFIC LANDING WORKSPACE
    │
    │  L1 is the operational workspace. It shows domain-specific views:
    │  dashboards, accounts, tasks, contacts, calendar, documents, etc.
    │
    │  L1 hydrates SECTION BY SECTION based on which connectors are connected.
    │  Only sections with data are populated. Empty sections stay empty
    │  until the user connects the system that feeds them.
    │
    │  Example: User connects Gmail only
    │  ┌──────────────────────────────────────────────────┐
    │  │ Tasks section     → ✅ Hydrated (emails as tasks) │
    │  │ Accounts section  → ❌ Empty (no CRM connected)   │
    │  │ Contacts section  → ❌ Empty (no CRM connected)   │
    │  │ Calendar section  → ❌ Empty (no calendar tool)    │
    │  │ Revenue section   → ❌ Empty (no billing tool)     │
    │  │ Tickets section   → ❌ Empty (no support tool)     │
    │  └──────────────────────────────────────────────────┘
    │
    │  User connects Salesforce
    │  ┌──────────────────────────────────────────────────┐
    │  │ Tasks section     → ✅ Hydrated (Gmail)           │
    │  │ Accounts section  → ✅ Hydrated (Salesforce)      │
    │  │ Contacts section  → ✅ Hydrated (Salesforce)      │
    │  │ Calendar section  → ❌ Empty                      │
    │  │ Revenue section   → ❌ Empty                      │
    │  │ Tickets section   → ❌ Empty                      │
    │  └──────────────────────────────────────────────────┘
    │
    │  User connects Stripe + Zendesk + Google Calendar
    │  ┌──────────────────────────────────────────────────┐
    │  │ Tasks section     → ✅ Hydrated (Gmail)           │
    │  │ Accounts section  → ✅ Hydrated (Salesforce)      │
    │  │ Contacts section  → ✅ Hydrated (Salesforce)      │
    │  │ Calendar section  → ✅ Hydrated (Google Calendar)  │
    │  │ Revenue section   → ✅ Hydrated (Stripe)          │
    │  │ Tickets section   → ✅ Hydrated (Zendesk)         │
    │  └──────────────────────────────────────────────────┘
    │
    │  Each connector hydrates specific L1 sections.
    │  The workspace grows as the user connects more tools.
    │
    ▼
L2 INTELLIGENCE OVERLAY — ACTIVATES AS DATA ACCUMULATES
    │
    │  L2 is the cognitive layer. It sits on top of L1.
    │  It only activates when there is ENOUGH data across ENOUGH sources
    │  for the Twin to reason meaningfully.
    │
    │  Initially: L2 is empty. No insights. No signals. No AI suggestions.
    │
    │  As data accumulates across multiple connectors:
    │  → Entity 360 assembles richer profiles (Truth + Context from multiple sources)
    │  → Twin starts seeing patterns across systems
    │  → Proactive insights begin appearing
    │  → Knowledge Hub becomes useful (AI sessions have context to ground against)
    │  → HITL approvals start flowing
    │
    │  L2 components:
    │  - Twin proactive insights (signals panel)
    │  - Evidence panels (source attribution, confidence)
    │  - AI Chat (grounded in Entity 360 context)
    │  - Knowledge Hub (Triage Inbox, Memories, Sessions, Topics, Search)
    │  - HITL approval workflows
    │  - Decision memory
    │
    │  L2 is the reward for connecting enough systems.
    │  The more tools connected, the smarter L2 becomes.
    │
    ▼
ENTITY 360 (all three flows meet here)
    │  Truth (Flow A) + Context (Flow B) + AI Knowledge (Flow C, governed)
    │  Twin activates, reads the full picture
    │  Generates proactive insights and suggestions
    │
    ▼
HUMAN DECIDES
    │  Sees insights with evidence
    │  Approves, modifies, or dismisses
    │
    ▼
ACT (if approved) → execution → re-ingest into Spine → Entity 360 updates
ADJUST → Twin learns from human decisions → future proposals improve
```

### Which connectors hydrate which L1 sections

| Connector                        | L1 sections it hydrates                            |
| -------------------------------- | -------------------------------------------------- |
| Gmail / Outlook                  | Tasks (emails as tasks), Documents (email content) |
| Salesforce / HubSpot / Pipedrive | Accounts, Contacts, Deals, Pipeline                |
| Stripe / Chargebee / QuickBooks  | Revenue, Invoices, Billing, Subscriptions          |
| Zendesk / Freshdesk / Intercom   | Tickets, Support, SLA                              |
| Google Calendar / Calendly       | Calendar, Meetings                                 |
| Slack / Teams                    | Activities, Messages (context)                     |
| Jira / Linear / Asana            | Projects, Tasks, Sprints, Bugs                     |
| Notion / Google Drive / Dropbox  | Documents, Knowledge (context)                     |
| Amplitude / Mixpanel             | Analytics, Usage metrics                           |
| WhatsApp Business                | Messages, Orders (for SMB)                         |
| Tally / Razorpay                 | Invoices, Payments (for India SMB)                 |

### When L2 activates

L2 does not have a fixed activation point. It progressively lights up:

| Data state                           | L2 capability                                                                                            |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| 1 connector, few records             | L2 mostly empty. AI Chat available but limited context.                                                  |
| 2-3 connectors, 30 days of data      | Entity 360 starts assembling meaningful profiles. Twin may fire basic insights.                          |
| 4+ connectors, cross-system data     | Twin sees patterns across systems. Proactive insights become valuable. Knowledge Hub useful.             |
| Full stack connected, months of data | Full L2 active. Twin reasons across complete history. HITL flows are rich. AI Chat is deeply contextual. |

---

## COMPLETE DB CALL INVENTORY

### Supabase (PostgreSQL — SSOT)

| Table                                   | Who writes                       | Who reads                                      | Flow              |
| --------------------------------------- | -------------------------------- | ---------------------------------------------- | ----------------- |
| spine.entities                          | Normalizer S8 (via Spine Worker) | Frontend, Entity 360                           | A, B              |
| {dept}.{table} (cs.account_master etc.) | Normalizer S8                    | Frontend                                       | A                 |
| context_extractions                     | Knowledge Service                | Frontend, Entity 360                           | B                 |
| signals                                 | Think Service                    | Frontend, Entity 360                           | Generated by Twin |
| ai_memories                             | Knowledge Service (triage)       | Frontend (Knowledge Hub)                       | C                 |
| consolidated_memories                   | Memory Consolidator              | Frontend (Knowledge Hub), Entity 360, MCP read | C (approved)      |
| connectors                              | Connector Worker                 | Frontend                                       | Setup             |
| governance_audit_log                    | Govern Worker                    | Frontend                                       | All decisions     |
| tenant_spine_config                     | Onboarding / Admin               | Normalizer S1                                  | Setup             |
| normalization_errors                    | DLQ consumer                     | Admin                                          | Failures          |
| policies                                | Admin                            | Govern Worker                                  | Governance        |

### Cloudflare D1 (Edge operational)

| Table             | Who writes        | Who reads               |
| ----------------- | ----------------- | ----------------------- |
| entity_signatures | Normalizer S7.5   | Normalizer S7.5         |
| merge_candidates  | Normalizer S7.5   | Identity Resolution API |
| ai_sessions       | Knowledge Service | Triage Bot              |

### Cloudflare KV (Edge cache)

| Namespace        | Who writes       | Who reads     | TTL  |
| ---------------- | ---------------- | ------------- | ---- |
| SCHEMA_CACHE     | Normalizer S1    | Normalizer S1 | 5min |
| CONNECTOR_STATUS | Connector Worker | Gateway       | 5min |
| SIGNAL_CACHE     | Workflow Service | Gateway       | 60s  |
| RATE_LIMITS      | Gateway          | Gateway       | 60s  |

### Cloudflare Queues

| Queue              | Producer                | Consumer                |
| ------------------ | ----------------------- | ----------------------- |
| PIPELINE_QUEUE     | Loader, Webhook Ingress | Normalizer              |
| KNOWLEDGE_QUEUE    | Normalizer S5/S8        | Knowledge Service       |
| INTELLIGENCE_QUEUE | Normalizer S8           | Think Service           |
| SIGNAL_QUEUE       | Think Service           | Workflow Service        |
| DLQ_QUEUE          | Any stage on max retry  | DLQ consumer → Supabase |

### Integration Best Practices

**Idempotency:** Content hash SHA-256(tenant_id + entity_type + source + content). Stored in D1. Check before processing.

**Retry:** 3 attempts, exponential backoff (30s → 60s → 90s). After 3 → DLQ.

**DLQ:** Full context preserved. Written to Supabase normalization_errors. Replayable via admin API.

**Version tracking:** Monotonic version on spine.entities. Upsert increments. Highest version wins.

**Trace correlation:** Every message carries trace_id (UUID). Flows through entire pipeline. All logs reference it.

---

## THE KEY BOUNDARIES

1. **Spine is clean.** Only Flows A and B write to Spine tables. Flow C never touches Spine.

2. **Entity 360 shows everything.** Truth (A) + Context (B) + AI Knowledge (C, governed) + Signals (Twin). All three flows are visible here. But only A and B wrote to Spine to get there.

3. **Twin reads from Entity 360.** It gets the full picture — truth, context, AI knowledge, existing signals. Then it reasons and proposes.

4. **Human decides.** Twin gives proactive insights with evidence. Human approves, modifies, or dismisses. Nothing executes without approval.

5. **AI Chat reads from Entity 360.** It has full context before the user asks. New knowledge from chat goes through Flow C (triage → approval), never to Spine.

6. **Knowledge Hub is the L2 layer for Flow C.** Triage Inbox, Memories, Sessions, Topics, Search. Separate from workspace views but visible to the user.

7. **Actions re-ingest.** Approved actions execute via ACT, results flow back through the pipeline into Spine, Entity 360 updates, Twin re-evaluates. The loop continues.

---

_This is the founder's design. Entity 360 is where all three flows meet. The Twin activates there. The human decides. The Spine stays clean. All code must conform to this._
