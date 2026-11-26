# SpineWorkspace / SpineWorkspace — Complete Agent Knowledgebase

**Version:** 1.0
**Date:** 2026-09-05
**Purpose:** Complete operating context for any agent working on this codebase.

---

## 1. Identity

### The three layers

```
SpineWorkspace  →  the product   →  humans + AI work from the same governed context
SpineWorkspace   →  the platform  →  connects ecosystem, preserves continuity, governs execution
Spine Fabric    →  the fabric    →  SSOT for business context and connection state
```

### One-sentence definition

> SpineWorkspace is where people and AI work together on business work, using shared contextual business memory and governed execution across the systems the organization already uses.

### What it is NOT

- Not a CRM replacement
- Not a chatbot
- Not a generic AI assistant
- Not a workflow automation tool
- Not an integration-only platform
- Not a replacement for every source application

---

## 2. Architecture

### Two databases

| Database        | Purpose                                       | Technology    | Key migration                       |
| --------------- | --------------------------------------------- | ------------- | ----------------------------------- |
| Canonical Spine | Real data, account-centric, department tables | Neon Postgres | `055_adaptive_spine_12x11_full.sql` |
| Edge Cache      | Fast reads, generic entity store, operational | D1/SQLite     | `080_canonical_spine_entities.sql`  |

### Data flow

```
Source Systems (CRM, Support, Billing, etc.)
  ↓
Connector Service (OAuth, sync)
  ↓
Loader (fetches data)
  ↓
Pipeline Queue
  ↓
Normalizer (validates, deduplicates, versions)
  ↓
Canonical Writer (promotes to Spine)
  ↓
Neon Postgres (canonical Spine)
  ↓
Projection Engine (composes views)
  ↓
Workbench (user-facing)
```

### Service architecture

All services are Cloudflare Workers. They communicate via service bindings, queues, and HTTP.

```
┌─────────────────────────────────────────────────────────┐
│                    Gateway (auth, routing)                │
├─────────────────────────────────────────────────────────┤
│  Connector  │  Loader  │  Pipeline  │  Normalizer       │
├─────────────────────────────────────────────────────────┤
│  Spine (D1 + Neon)  │  Projection  │  Workbench         │
├─────────────────────────────────────────────────────────┤
│  Hermes (execution)  │  Govern (approval)  │  Signals    │
├─────────────────────────────────────────────────────────┤
│  Twin Orchestrator  │  Intelligence  │  Knowledge        │
├─────────────────────────────────────────────────────────┤
│  Continuity  │  Task Management  │  Telemetry            │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Database Schema

### Neon Postgres — The Real Database

#### Root anchor: `spine.account`

Every department table references `account_id`. This is the universal anchor.

#### Core spine tables

| Table                      | Purpose                        | Key fields                                                         |
| -------------------------- | ------------------------------ | ------------------------------------------------------------------ |
| `spine.account`            | Root business entity           | account_id, tenant_id, account_name, industry_vertical, status     |
| `spine.contact`            | People attached to account     | contact_id, account_id, full_name, email, role, department         |
| `spine.goal`               | Strategic/operational targets  | goal_id, name, target_value, current_value, progress_pct           |
| `spine.metric`             | Central KPI store              | metric_id, account_id, category, name, current_value, target_value |
| `spine.signal`             | Derived deltas with scores     | signal_id, entity_type, entity_id, severity, delta_value           |
| `spine.context_extraction` | Extracted from emails/meetings | extraction_id, source_type, extracted_text, sentiment              |
| `spine.file`               | File storage references        | file_id, account_id, filename, storage_path                        |
| `spine.evidence_ref`       | Evidence citations             | evidence_id, entity_type, entity_id, evidence_type                 |
| `spine.action`             | Audit trail of actions         | action_id, entity_type, entity_id, actor_type, action_type         |
| `spine.audit_log`          | Full mutation audit            | audit_id, operation, before_state, after_state                     |

#### Department tables

| Schema        | Tables                                                          | Account FK |
| ------------- | --------------------------------------------------------------- | :--------: |
| `sales.*`     | deal, opportunity                                               |     ✓      |
| `marketing.*` | campaign, campaign_block, audience, interaction_event, delivery |            |
| `revops.*`    | quota, forecast, kpi                                            |            |
| `cs.*`        | account_health, renewal, outcome, risk_register                 |     ✓      |
| `support.*`   | ticket, csat                                                    |     ✓      |
| `eng.*`       | sprint, incident, deploy                                        |            |
| `product.*`   | feature, usage_metric                                           |            |
| `finance.*`   | invoice, payment, rev_rec_schedule, cash_flow                   |     ✓      |
| `legal.*`     | contract, clause, obligation                                    |     ✓      |
| `hr.*`        | employee, comp_band, engagement, attrition_risk                 |            |
| `sc.*`        | order, inventory, supplier, fulfilment                          |            |
| `svc.*`       | work_order, asset, field_technician                             |            |

#### Industry extensions

| Schema                 | Tables                       |
| ---------------------- | ---------------------------- |
| `industry_saas.*`      | product_usage, subscription  |
| `industry_ps.*`        | project, resource_allocation |
| `industry_hc.*`        | patient, claim, provider     |
| `industry_edu.*`       | student, enrollment          |
| `industry_mfg.*`       | bom, production_order        |
| `industry_auto.*`      | (vehicle, recall)            |
| `industry_retail.*`    | (inventory, channel)         |
| `industry_financial.*` | (account, transaction)       |
| `industry_logistics.*` | (shipment, route)            |
| `industry_media.*`     | (content, audience)          |
| `industry_public.*`    | (case, program)              |

### D1/SQLite — Edge Cache

| Table                     | Purpose                               |
| ------------------------- | ------------------------------------- |
| `spine_entities`          | Generic entity store (JSONB payload)  |
| `spine_relationships`     | Typed directed edges between entities |
| `spine_timeline`          | Append-only mutation history          |
| `spine_entity_resolution` | External ID → canonical ID mapping    |
| `spine_tenant_config`     | Tenant domains, industry, connectors  |
| `spine_root_concepts`     | 16 root concepts + 7 primitives       |
| `connections`             | OAuth connection state                |
| `connectors`              | Installed connector metadata          |
| `sync-jobs`               | Sync job tracking                     |
| `webhooks`                | Webhook registrations                 |
| `schemas`                 | Schema registry                       |
| `capabilities`            | Capability registry                   |
| `timeline_events`         | Event log                             |

---

## 4. Services

### `services/spine/` — The Canonical Spine

**Purpose:** Entity store, workbench discovery, activities, knowledge, memories.

| File                 | What it does                                                         |
| -------------------- | -------------------------------------------------------------------- |
| `schema.sql.ts`      | D1 schema for connections, connectors, sync-jobs, webhooks           |
| `canonical-store.ts` | Entity CRUD, relationships, timeline, entity resolution on D1        |
| `entity-store.ts`    | Generic entity store backed by D1                                    |
| `neon-workbench.ts`  | Neon routes for discovery, activities, entities, knowledge, memories |

**Key pattern:** `canonical-store.ts` uses append-only versioning. Every update creates a new version, never mutates in place.

### `services/connector/` — Connector Service

**Purpose:** OAuth, sync routing, capability dispatch.

| File                   | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `index.ts`             | Routes to loader, MCP, store via service bindings |
| `routes/internal.ts`   | Internal routes for connector management          |
| `routes/capability.ts` | Governed capability dispatch                      |
| `lib/nango.ts`         | Nango OAuth integration                           |
| `sync-producer.ts`     | Produces sync jobs                                |
| `sync-consumer.ts`     | Consumes sync results                             |

**Key pattern:** Connector service is a router. It delegates to loader, MCP, and store via service bindings. It doesn't do the work itself.

### `services/pipeline/` — Normalization Pipeline

**Purpose:** Validates, normalizes, deduplicates, promotes entities.

| File                            | What it does                                              |
| ------------------------------- | --------------------------------------------------------- |
| `normalizer/normalize.ts`       | Core normalization: validate, dedup, version, trust score |
| `normalizer/schemas/`           | Entity type schemas for validation                        |
| `normalizer/dlq.ts`             | Dead letter queue for failed normalizations               |
| `normalizer/identity-mapper.ts` | Maps external IDs to canonical IDs                        |
| `canonical/canonical-writer.ts` | Promotes normalized data to canonical Spine               |
| `memory-promoter.ts`            | Promotes memory through triage → governance → publish     |
| `spine/entity360-assembler.ts`  | Assembles360° entity view                                 |

**Key pattern:** Normalizer uses `generateDedupKey()` for content-based deduplication. Every entity gets a deterministic dedup key.

### `services/gateway/` — API Gateway

**Purpose:** Auth, routing, tenant resolution.

### `services/hermes/` — Execution Runtime

**Purpose:** Orchestrates approved execution. Retries, tool coordination, outcome collection.

### `services/govern/` — Governance Runtime

**Purpose:** Authority, risk, approval evaluation. Policy enforcement.

### `services/twin-orchestrator/` — Twin Runtime

**Purpose:** Reasoning, proposals, proactive monitoring.

| File                   | What it does                       |
| ---------------------- | ---------------------------------- |
| `reasoning.ts`         | OODA loop implementation           |
| `proposals.ts`         | Proposal generation and management |
| `proactive-monitor.ts` | Proactive monitoring and alerts    |
| `context.ts`           | Context assembly for Twin          |
| `coordination.ts`      | Multi-agent coordination           |

### `services/intelligence/` — AI Agents

**Purpose:** Triage, synthesis, specialized agents.

### `services/signals/` — Signal Engine

**Purpose:** Detects anomalies, generates signals from KPIs.

### `services/knowledge/` — Knowledge Base

**Purpose:** Searchable semantic representations, chunks, embeddings.

### `services/continuity/` — Continuity Assembler

**Purpose:** Assembles continuity context across sessions.

### `services/task-management/` — Task Scheduling

**Purpose:** Cron jobs, scheduled tasks, task templates.

### `services/loader/` — Data Loader

**Purpose:** Fetches data from connectors.

### `services/projection/` — Projection Engine

**Purpose:** Composes role/domain/context-specific views.

---

## 5. Packages

### `packages/spine-schema/` — Canonical Schema

**Purpose:** TypeScript types, KPIs, field definitions.

| File                            | What it is                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `spine-database-schema.ts`      | Maps 1:1 to Neon + D1 tables (60+ interfaces)                                |
| `account-anchor.ts`             | Universal Account Anchor, BridgeKeys, ActivityCounters, Connector governance |
| `universal-envelope.ts`         | Universal Spine Record Envelope (26 fields)                                  |
| `entities.ts`                   | Root concepts (Organization, Person, Team, etc.)                             |
| `business-context.ts`           | 10 Universal Field Groups + 13 Domain Context interfaces                     |
| `kpi.ts`                        | 71 KPIs with 12 business context fields each                                 |
| `kpi-families.ts`               | 13 KPI families with signal→work chains                                      |
| `signal.ts`                     | Signal contract (26 fields)                                                  |
| `work.ts`                       | Work contract (32 fields)                                                    |
| `canonical-object-inventory.ts` | Full field definitions for 32 canonical objects                              |
| `business-domain-coverage.ts`   | 13 domain coverage registrations                                             |
| `account-intelligence.ts`       | 14 tables, 233 fields (Accounts Intelligence)                                |
| `domain-schemas/*.ts`           | All 15 domains (77 interfaces, 1,373 fields)                                 |

### `packages/spine-entities/` — Entity Type Definitions

Defines entity types for the spine: account, capability, connection, connector, contact, platform-event, schema, sync-job, timeline, webhook.

### `packages/projection-engine/` — Projection Composition

Composes role/domain/context-specific views from Spine data.

### `packages/context-contracts/` — Context Assembly

Contracts for active context, entity context, entity360 formation.

### `packages/contracts/` — Shared Contracts

Authority, capabilities, commands, errors, events, marketplace, projections, runtime-status, surfaces.

### `packages/types/` — Shared TypeScript Types

Adaptive schema, business context enricher, platform stack.

### `packages/connectors/` — Connector Implementations

Actual connector implementations for various providers.

### `packages/workbenches/` — Workbench Configurations

Workbench section definitions for different roles and domains.

---

## 6. The Account-Centric Model

### The governing question

> "Which Account did this happen to, in which Domain, through which Connector Category, via which Connector, and what is the authoritative connection state?"

### The hierarchy

```
Account (root anchor)
  └── Domain
        └── Connector Category
              └── Connector
                    └── Connection
                          └── Event / Sync / Activity / KPI
```

### Bridge keys

Every table should carry these foreign keys to connect across domains:

| Bridge key               | Connects to          |
| ------------------------ | -------------------- |
| `account_id`             | Root anchor          |
| `linked_initiative_id`   | Strategic initiative |
| `linked_feature_id`      | Product feature      |
| `linked_opportunity_id`  | Sales opportunity    |
| `linked_ticket_id`       | Support ticket       |
| `linked_issue_id`        | Engineering issue    |
| `linked_contract_id`     | Legal contract       |
| `linked_invoice_id`      | Finance invoice      |
| `linked_campaign_id`     | Marketing campaign   |
| `linked_value_stream_id` | Value stream         |
| `linked_capability_id`   | Capability           |
| `linked_engagement_id`   | Engagement           |
| `linked_risk_id`         | Risk                 |
| `linked_decision_id`     | Decision             |
| `linked_work_id`         | Work unit            |
| `linked_person_id`       | Person/contact       |
| `linked_employee_id`     | Employee             |
| `linked_vendor_id`       | Vendor               |
| `linked_process_id`      | Process              |
| `linked_success_plan_id` | Success plan         |

### Activity counters

`AccountActivityCounters` (45 counters) tracks everything that happens across an account:

- Commercial: opportunities, pipeline, won revenue
- Support: tickets, escalations, SLA breaches
- Engagement: total, 30d, 90d, days since last
- Product: features adopted, API calls, error rate
- Risk: open, critical, risk score
- Contract/Financial: ARR, MRR, overdue invoices
- Initiative: active, completed, at risk
- Health: score, trend, renewal risk

---

## 7. Connector Governance

### The rule

> Once a connector is connected for an account, no other host or agent may reconnect it. It must fetch data from the spine.

### Connection state machine

```
DISCOVERED
  → PENDING_AUTHORIZATION
    → CONNECTING
      → CONNECTED
        → DEGRADED
          → DISCONNECTED
            → FAILED
              → RETIRED
```

### Uniqueness constraint

```sql
CREATE UNIQUE INDEX one_active_connection_per_account_connector
ON Account_Connector_Connection (Account_ID, Connector_ID)
WHERE Connection_State = 'CONNECTED' AND Is_Active = true;
```

### Duplicate blocking

If another host tries to connect an already-connected connector:

```
Spine returns: ALREADY_CONNECTED
Logs: DUPLICATE_CONNECTION_ATTEMPT_BLOCKED
Agent: Fetches data from spine instead
```

### Connector categories

CRM, Support, Billing, ERP, Identity, Email, Calendar, Data Warehouse, Product Analytics, Payments, Monitoring, Security, Communication, DevOps, Document Management, and more (30 total).

---

## 8. KPI System

### 71 KPIs across 13 domains

Each KPI has 12 business context fields:

| Field                      | Purpose                    | Example (ARR)                      |
| -------------------------- | -------------------------- | ---------------------------------- |
| `indicator_type`           | Leading/lagging/concurrent | `"lagging"`                        |
| `business_question`        | What it answers            | `"What is our total ARR?"`         |
| `decision_impact`          | What decisions it drives   | `["Board reporting", "Valuation"]` |
| `data_sources`             | Where data comes from      | `["stripe", "salesforce"]`         |
| `computation_dependencies` | Which KPIs feed it         | `["mrr"]`                          |
| `audience`                 | Who sees it                | `"board"`                          |
| `owner_role`               | Who owns it                | `"CFO"`                            |
| `default_signal_type`      | Signal on breach           | `undefined`                        |
| `good_looks_like`          | What good looks like       | `"Growing 20%+ YoY"`               |
| `bad_looks_like`           | What bad looks like        | `"Flat or declining"`              |
| `review_cadence`           | How often to review        | `"monthly"`                        |
| `computation_cadence`      | How often to compute       | `"daily"`                          |

### 13 KPI families

| Family          | Domain      | Members | Signals                                    |
| --------------- | ----------- | :-----: | ------------------------------------------ |
| Executive       | Executive   |    9    | cash_runway_change, unusual_burn           |
| Revenue         | Sales       |    8    | deal_stalled, pipeline_drop, quota_at_risk |
| RevOps          | RevOps      |    6    | —                                          |
| CustomerSuccess | CS          |    8    | renewal_risk, health_drop, usage_decline   |
| Support         | Support     |    7    | sla_breach, support_spike                  |
| Marketing       | Marketing   |    6    | campaign_underperformance                  |
| Finance         | Finance     |    6    | —                                          |
| Operations      | Operations  |    4    | —                                          |
| Product         | Product     |    5    | usage_decline                              |
| Engineering     | Engineering |    4    | deployment_regression                      |
| People          | People      |    3    | —                                          |
| Legal           | Legal       |    3    | contract_renewal_due                       |
| Platform        | Platform    |    4    | —                                          |

### KPI → Signal → Work chain

```
KPI breaches threshold
  → Signal generated (severity, priority, impact)
    → Work template triggered (work_type, objective)
      → Work allocated (human, twin, agent)
        → Execution through governed capabilities
          → Outcome verified and reconciled
```

---

## 9. Signal System

### Signal types

```
renewal_risk, pipeline_drop, support_spike, sla_breach,
cash_runway_change, usage_decline, deployment_regression,
campaign_underperformance, contract_renewal_due,
security_or_compliance_exception, deal_stalled, quota_at_risk,
customer_health_drop, champion_departure, unusual_burn
```

### Signal contract (26 fields)

signal_id, signal_type, domain, entity_type, entity_id, severity, priority, observed_at, detected_at, metric_refs, source_refs, evidence_refs, baseline, current_value, delta, delta_percent, threshold, direction, confidence, impact, recommended_work, capability_refs, owner_id, status, acknowledged_by, resolved_at

---

## 10. Work System

### Work contract (32 fields)

work_id, tenant_id, work_type, title, objective, status, priority, owner_id, initiator, human_participants, ai_participants, assigned_agent_ids, related_entity_ids, related_kpi_ids, context_contract, authority_context, evidence_refs, decision_refs, commitment_refs, dependency_ids, blocker_ids, next_action, due_at, handoff_state, current_holder, previous_holder, continuity_thread_id, proposal_refs, execution_plan_refs, outcome_refs, verification_state, reconciliation_state, last_context_at, updated_at

### Handoff states

```
human_holding → delegated_to_twin → delegated_to_agent → agent_proposing → human_reviewing → reconciled → completed
```

---

## 11. Domain Coverage

### 15 domains

| Domain                    | Primary objects                                                     | Key KPIs                                   |
| ------------------------- | ------------------------------------------------------------------- | ------------------------------------------ |
| Account Success           | CustomerHealthProfile, RenewalTracker, ExpansionOpportunity         | health_score, nrr, renewal_rate            |
| Technical Account Success | TechnicalAccountProfile, IntegrationLandscape, SolutionArchitecture | technical_maturity, integration_complexity |
| Sales                     | SalesPipeline, SalesActivity, LeadManagement                        | pipeline_value, win_rate, sales_cycle      |
| Marketing                 | CampaignPerformance, ContentPerformance, ABMTargetAccount           | mql, pipeline_generated, roas              |
| Content                   | ContentCalendar, ContentAsset                                       | views, leads_generated                     |
| Finance/RevOps            | RevenueOperations, FinancialSummary, BillingAndCollections          | dso, gross_margin, arr                     |
| Business Ops              | ProcessRegistry, OperationalMetric, VendorManagement                | cycle_time, automation_rate                |
| Ops                       | InternalOperations, SecurityPosture, ComplianceTracker              | uptime, compliance_status                  |
| Product Engineering       | ProductRoadmap, EngineeringMetrics, ReleaseTracker                  | deployment_frequency, change_failure_rate  |
| Service                   | ServiceProject, ServiceDelivery, ResourceUtilization                | utilization, margin                        |
| Support                   | SupportTicket, SupportMetrics, KnowledgeBase                        | sla_compliance, first_response_time        |
| Personal                  | PersonalTask, PersonalGoal, PersonalNote                            | —                                          |
| Human Resources           | EmployeeProfile, HiringPipeline, PerformanceReview                  | headcount, time_to_hire                    |
| Legal                     | ContractRegistry, ComplianceTracker, LegalMatter                    | contract_cycle_time                        |
| Founder Ops               | CompanyOKR, BoardGovernance, StrategicInitiative                    | okr_attainment                             |

---

## 12. Canonical Objects

### 32 objects registered in `canonical-object-inventory.ts`

Organization, Account, Person, Lead, Opportunity, Contact, Contract, Subscription, Product, Order, Invoice, Ticket, Interaction, Task, Work, Project, Campaign, Employee, Feature, EngineeringIssue, Release, KnowledgeRecord, KPI, Signal, Decision, Commitment, Team, Process, Objective, Outcome, Asset, Workspace

Each object has:

- Fields with types, required/optional, domain, field_group
- Lifecycle stages
- Related KPIs
- Related signal types
- Relationships to other objects
- Applicable field groups

---

## 13. SQL Migrations

### Key migrations

| #   | Migration                                  | What it does                                         |
| --- | ------------------------------------------ | ---------------------------------------------------- |
| 001 | supabase_schema                            | Initial Supabase schema                              |
| 002 | accounts_intelligence_os                   | Account intelligence tables                          |
| 003 | signal_model                               | Signal model                                         |
| 006 | connector_robustness                       | Connector hardening                                  |
| 007 | entity360                                  | Entity360 view                                       |
| 009 | spine_ssot                                 | Spine SSOT tables                                    |
| 018 | governance                                 | Governance tables                                    |
| 033 | spine_accounts_intelligence                | Account intelligence on Spine                        |
| 050 | adaptive_spine_12_domains                  | 12 department domains                                |
| 051 | tenant_spine_config                        | Tenant configuration                                 |
| 055 | adaptive_spine_12x11_full                  | Complete Neon schema: 12 departments × 11 industries |
| 080 | canonical_spine_entities                   | D1 entity store, relationships, timeline             |
| 081 | neon_workbench_spine_v1                    | Neon workbench views                                 |
| 084 | spine_memory_continuity_reconciliation     | Memory and continuity                                |
| 085 | spine_mapping_plane                        | Versioned field mapping                              |
| 086 | spine_operational_business_expected_fields | Expected fields per entity                           |
| 087 | neon_operational_business_views            | Neon operational views                               |

---

## 14. Current State

### What's working

- Spine entity CRUD on D1 (canonical-store.ts)
- Neon workbench discovery, activities, entities, knowledge, memories
- Normalizer validation, dedup, versioning
- Connector OAuth and sync routing
- Pipeline queue processing
- Timeline event recording
- Entity resolution (external ID mapping)
- Tenant config (domains, industry, connectors)
- Workbench discovery API

### What's defined but not wired

| Schema                          | Defined in                   | Not wired to                         |
| ------------------------------- | ---------------------------- | ------------------------------------ |
| `spine-database-schema.ts`      | 60+ interfaces               | Neon queries return untyped rows     |
| `account-anchor.ts`             | BridgeKeys, ActivityCounters | Nothing populates or queries them    |
| `domain-schemas/*.ts`           | 77 interfaces                | No service reads/writes through them |
| `canonical-object-inventory.ts` | 32 objects                   | Normalizer uses its own schemas      |
| `kpi-families.ts`               | 13 families                  | Signal engine doesn't reference them |
| `business-domain-coverage.ts`   | 13 domains                   | Projection engine doesn't use them   |
| `account-intelligence.ts`       | 14 tables                    | No service uses these types          |

### What's missing entirely

| Gap                           | Impact                                            |
| ----------------------------- | ------------------------------------------------- |
| Account activity event table  | No event counting at account level                |
| Connector duplicate-blocking  | Agents can reconnect already-connected connectors |
| Cross-domain trace building   | Can't follow events across departments            |
| Domain maturation calculation | Can't track data completeness                     |
| Rollup tables                 | No aggregated KPI snapshots                       |
| Type-safe Neon queries        | Runtime returns untyped data                      |

---

## 15. Agent Rules

1. **Account is the root anchor.** Every new table must carry `account_id`.
2. **Bridge keys connect everything.** New tables must link to other domains via foreign keys.
3. **Connectors connect once.** Check spine before connecting. Fetch from spine after connecting.
4. **No duplicate connections.** One active connection per account + connector.
5. **Progressive maturation.** Start with bridge keys + core metrics. Rich fields grow with adoption.
6. **Follow the existing patterns.** Look at `canonical-store.ts`, `neon-workbench.ts`, `normalize.ts`.
7. **Test everything.** Run `vitest` before committing.
8. **Don't break the spine.** The spine is the source of truth. Everything else is a projection.
9. **Read before you write.** The codebase is large. Understand what exists before adding.
10. **Traceability first, context second.** Bridge keys on Day 1. Rich fields grow with adoption.

---

## 16. Key Files to Read First

### Understanding the architecture

1. `AGENTS.md` — This file's companion, shorter version
2. `sql-migrations/055_adaptive_spine_12x11_full.sql` — The real database schema
3. `services/spine/src/neon-workbench.ts` — How the spine serves data
4. `services/pipeline/src/normalizer/normalize.ts` — How data enters the spine

### Understanding the schema

5. `packages/spine-schema/src/spine-database-schema.ts` — TypeScript types for the real DB
6. `packages/spine-schema/src/account-anchor.ts` — The connective tissue
7. `packages/spine-schema/src/kpi.ts` — The KPI catalog
8. `packages/spine-schema/src/business-context.ts` — Domain contexts

### Understanding the services

9. `services/spine/src/canonical-store.ts` — Entity CRUD pattern
10. `services/connector/src/index.ts` — Connector routing
11. `services/spine/src/schema.sql.ts` — D1 schema

### Understanding the canon

12. `docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md` — The full canon
13. `ROADMAP.md` — What's planned
14. `GOAL.md` — What we're building toward

---

## 17. Terminology

| Term           | Meaning                                       |
| -------------- | --------------------------------------------- |
| SpineWorkspace | The product — human+AI workspace              |
| SpineWorkspace  | The platform — infrastructure                 |
| Spine Fabric   | The data fabric — SSOT                        |
| Account        | Root business entity — the universal anchor   |
| Domain         | Business area (Sales, Support, Finance, etc.) |
| Connector      | Integration with an external system           |
| Connection     | Active link between account and connector     |
| Bridge Key     | Foreign key connecting tables across domains  |
| Entity         | Any canonical object in the Spine             |
| Relationship   | Typed directed edge between entities          |
| Timeline       | Append-only mutation history                  |
| Signal         | Derived delta with score                      |
| KPI            | Key Performance Indicator                     |
| Work           | Human-AI coordination unit                    |
| Twin           | User's AI work partner                        |
| Projection     | Role/domain/context-specific view             |
| Capability     | Declarable action on the fabric               |
| Governance     | Authority, risk, approval evaluation          |
| Hermes         | Execution runtime                             |
| Triage         | Cognitive intake and classification           |
| Memory         | Curated institutional knowledge               |
| Continuity     | Preserved operational story                   |

---

## 18. The Canonical Laws

1. SpineWorkspace is the company; SpineWorkspace is the product.
2. Business Context is the core product concern.
3. Spine Fabric is contextual business memory and operational continuity.
4. One canonical organizational reality; many governed projections.
5. AI never directly reads or writes canonical Spine.
6. AI operates in a bounded Operational Sandbox.
7. Work is the primary coordination unit.
8. Work Allocation determines who/what performs each part of Work.
9. Every user has one bounded Twin.
10. Coworker gathers active context and supports communication.
11. Triage never becomes a canonical writer.
12. Capability defines what; Execution Fabric defines how.
13. Governance controls consequential mutation.
14. ACP communicates work/context; it does not grant authority.
15. MCP is a tool/resource/capability interoperability mechanism.
16. Source execution must return through re-ingestion and reconciliation.
17. Memory informs organizational truth; it does not silently become organizational truth.
18. Organizational Memory is published only through governed promotion.
19. Personal/reversible adaptation may auto-tune; shared/consequential change requires governance.
20. SpineWorkspace Platform remains substrate, not a second Workbench.

---

## 19. The Final Doctrine

> Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result.

> Build the bridges first. Pave the roads later.

> Account is the center. Everything that happens is counted against an Account. Then classified by Domain. Then categorized by Connector Category. Connector state is owned once, centrally, by the spine. Once connected, no other host/agent may reconnect the same connector; it must read through the spine.
