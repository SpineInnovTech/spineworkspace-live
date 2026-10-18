# 37 — Canonical Agentic Transformation & Multi-Domain Coordination Blueprint

**Declaration:** I have read the Spine InnovTech constitutional documents.  
**Hierarchy & Authority:** Parent = Spine InnovTech Private Limited. Product = SpineWorkspace (`spineworkspace.com`).  
**Purpose:** Canonical specification for transforming SpineWorkspace from a platform that *contains* AI agents and manual scripts into a platform that *operates through coordinated, governed AI agents*. This blueprint documents the end-to-end mapping across the 7 Core Agents, 11 Host Connected Environment Surfaces, 13 Business Domains, the Two Roles of Hermes, and the exact 4-step surgical implementation path.

---

## 1. Executive Summary & Foundational Tenet

### 1.1 The Operational Transition
SpineWorkspace is transitioning across an architectural boundary:
$$\text{Platform containing AI agents, scripts, and static tables} \longrightarrow \text{Platform operating through coordinated AI agents with governed human oversight}$$

Success is **not** measured by the number of standalone scripts converted to LLM prompts. Success is measured by how many complete, autonomous, governed business operations SpineWorkspace can perform end-to-end:
$$\text{Sign-in} \longrightarrow \text{Recognize authorized ecosystem} \longrightarrow \text{Assemble Business Context} \longrightarrow \text{Detect KPI Signals \& Risks} \longrightarrow \text{Domain Agents collaborate via Coworker} \longrightarrow \text{Twin recommends action (OODA)} \longrightarrow \text{Human approves} \longrightarrow \text{Hermes executes} \longrightarrow \text{Spine verifies \& updates Workbench}$$

### 1.2 The Two Roles of "Hermes" (Constitutional Invariant)
To eliminate architectural ambiguity in the codebase:
1. **Hermes Agent (Cognitive Twin Runtime — ADR-2026-09-19-01, `packages/skills/src/hermes-twin-runtime/SKILL.md`):**
   The conversational AI counterpart to the human. Domain agents (`Sales`, `CS`, `Finance`, `Support`, `Eng`, `Legal`, `Executive`, etc.) are **never** human-facing chatbots. They are silent specialist behavioral projections/sub-agents delegated to by the Twin via `agents.delegate` and coordinated across departments via **Coworker** (`CollaborationLogAgent`).
2. **Hermes Execution Plane (`services/hermes/`):**
   The governed execution worker (`POST /execute`, `HermesOrchestrator`, `ExecutionEngineDO`). It is the **sole runtime permitted to touch external providers/MCPs**. It rejects execution without a valid `work_id`, a `Govern` policy evaluation (`POST /v1/capability/prepare`), and a cryptographic human approval token for mutating capabilities.

---

## 2. Core Agentic Modernization: 7 Core Agents vs. Legacy Scripts

The repository contains scripts and manual tooling in `scripts/`, `tools/`, and `.github/workflows/` that must be automated via agentic workflows backed by `@spineworkspace/skills`:

| Core Agent | Active Code Location | Target Legacy Scripts / Tools | Target Agentic Workflow & Skill |
|---|---|---|---|
| **Triage Agent** | `services/iw-agent-runtime/src/agents/triage-agent.ts` | `scripts/process-triage-work.ts`, manual alert review | Automate inbound webhook/signal classification using `@spineworkspace/skills` (`triage` + `context-assembly`). Replace 3-word substring search (`urgent`, `failed`, `error`) with embedding + LLM intent classification that assigns severity, generates a durable `work_id`, and pre-fetches the `Account` ContextBundle. |
| **Discovery Agent** | `services/spine/src/routes/discovery.ts`, `services/connector/` | `scripts/discover-all-local.sh`, `scripts/deploy-discovery-cf.sh`, `tools/scripts/spreadsheet-importer/` | Automate host environment discovery (MCP tools, plugins, models, accounts) via `@spineworkspace/skills` (`discovery` + `mcp-registry-audit`). Replaces manual shell loops with scheduled runs that probe `platform.host_environment_inventory` and derive `spine.connection_binding`. |
| **Schema Agent** | `packages/spine-schema/`, `services/normalizer/` | `scripts/check-schema-drift.sh`, `scripts/validate-schemas.ts`, spreadsheet generation scripts | Convert static schema validation into an active agentic reconciliation workflow using `schema-mapping` skill. Compares inbound provider payloads against `packages/spine-schema/src/account-anchor.ts` and `universal-envelope.ts`, automatically proposing typed field mappings and bridge keys. |
| **Twin Agent** | `services/iw-agent-runtime/src/twin-agent.ts`, `services/twin-orchestrator/` | Manual action proposals, ad-hoc prompt testing in `services/intelligence/` | Drive user interaction through the canonical 4-button OODA loop (`approve_action`, `assign_twin`, `delegate_human`, `escalate`). Automatically synthesizes cross-domain inputs and routes proposals through `Govern` (`/v1/capability/prepare`). |
| **Coworker Agent** | `services/iw-agent-runtime/src/agents/collaboration-log-agent.ts` | Manual cross-checking between department logs | Replace the static message-count stub with multi-agent synthesis. Correlates concurrent domain sub-agent observations (e.g., Support P1 ticket vs. Finance dunning notice) into a unified cross-functional incident report. |
| **Auto-Tuner Agent** | `services/iw-agent-runtime/src/agents/adaptive-autotuner-agent.ts` | Manual parameter tuning, static threshold files | Monitor KPI variance, signal false-positive rates, and approval patterns. Dynamically adjust thresholds in `packages/spine-schema/src/kpi-families.ts` and update prompt exemplars in `org_memory`. |
| **Context Assembly Agent** | `services/context-fetch/`, `packages/context-contracts/` | `scripts/assemble-context.ts`, raw SQL query scripts | Automate 3-tier Context Assembly (L1 Structural Identity, L2 Graph Relationships & BridgeKeys, L3 Vector/Memory embeddings). Execute cache invalidation via `applyContextInvalidation()` upon `ActionReceipt` emission. |

---

## 3. Codebase Modernization: Legacy Patterns to AI-Native Generation

| Area | Current Legacy / Static Pattern | File References | Modern AI-Native Target Architecture |
|---|---|---|---|
| **Classifier & Routing** | Substring / Regex parsing (`urgent`, `failed`, `error`) | `services/iw-agent-runtime/src/agents/triage-agent.ts` (L185-193) | Vector embeddings + structured function calling via `@spineworkspace/skills` (`triage`). Categorizes by domain, object type, and impact. |
| **Agent Collaboration** | Message counting (`${messages.length} messages logged`) | `services/iw-agent-runtime/src/agents/collaboration-log-agent.ts` (L119-134) | Semantic synthesis engine that merges domain proposals, resolves cross-department conflicts, and produces structured OODA cards. |
| **Proposal Dispatch** | Writing to unmonitored `TenantBrainDO` stub | `services/iw-agent-runtime/src/twin-agent.ts` (`propose()`, L526-581) | Direct call to `services/intelligence/src/think/twin-governed-act.ts` -> `services/govern` (`/v1/capability/prepare`) -> human approval -> `services/hermes`. |
| **Task Scheduling** | Direct invocation of `mcp-pool/invoke` bypassing governance | `services/task-management/src/scheduler-do.ts` (L60-86, L201-249) | Route all alarms and cron triggers through `TriageAgent` -> `work_id` creation -> governed execution. |
| **MCP Tool State** | Ephemeral in-memory `Map` storage (lost on restart) | `services/integration-management-mcp/src/index.ts` (L35-38) | Persist state to edge D1 `connections`, `connectors`, `schemas` tables with KV caching. |
| **Provider Simulation** | Simulated string stub (`Simulated response for test provider`) | `services/ai-provider-mcp/src/index.ts` (L50-58) | Live OmniRoute / provider adapter calls backed by Infisical secret references. |
| **Workflow Engines** | 4 fragmented workflow engines | `services/workflow`, `services/hermes/orchestrator`, `services/twin-orchestrator`, `services/intelligence` | Consolidate onto `HermesOrchestrator` (`services/hermes/src/orchestrator.ts`) as the single governed execution runtime. |

---

## 4. Host Connected Environment: The 11 Capability & Execution Surfaces

The Host Connected Environment comprises 11 distinct surfaces governed under Spine:

```text
       Host Connected Environment (11 Surfaces)
 ┌─────────────────────────────────────────────────────────────┐
 │ 1. Providers  │ 2. Models     │ 3. Apps      │ 4. Tools     │
 │ 5. Plugins    │ 6. MCPs       │ 7. Schedules │ 8. Workflows │
 │ 9. Automations│ 10. Hooks     │ 11. Webhooks                │
 └─────────────────────────────────────────────────────────────┘
                               │
               Capability Fabric Resolution (R6)
 1. Host-Native -> 2. Canonical Spine -> 3. Managed MCP -> 4. Activation Required
                               │
               Govern Policy & Approval (R10)
                               │
               Hermes Execution Runtime (R9)
```

1. **Providers:** External SaaS platforms (Salesforce, Stripe, GitHub, Google Workspace, Zendesk). Authoritative for source records; Spine maintains connection state, token health, and capability bindings.
2. **Models:** LLMs and inference providers (Gemini, Claude, GPT-4, local Ollama). Routed via OmniRoute based on task cost, speed, context window, and profile constraints.
3. **Apps:** User-facing surfaces (`apps/web`, `apps/platform`, Slack apps, browser extensions). Projections of governed Spine context.
4. **Tools:** Atomic executable units exposed to agents (read, compute, draft). Executed inside agent runtimes.
5. **Plugins:** Namespaced bundles of tools, skills, and configurations installed into host environments.
6. **MCPs (Model Context Protocol):** Governed protocol bridges. Single external facade is `iw-spine-network` (29 tools). Internal MCPs route through MCP Pool without compulsory internal hops.
7. **Schedules:** Chronological triggers (crons, deadlines, reminder alarms) managed by `services/task-management` (`SchedulerDO`).
8. **Workflows:** Multi-step sagas coordinated across multiple tools/actors with rollback and checkpointing. Coordinated exclusively by `HermesOrchestrator`.
9. **Automations:** Event-driven causal loops (`KPI Signal Breach -> Triage -> Work -> OODA Proposal`).
10. **Hooks:** Lifecycle checkpoints before/after system events (pre-execution policy check, post-execution observation hook, git pre-commit hooks).
11. **Webhooks:** Inbound HTTP event delivery from providers (`services/connector/src/routes/webhooks.ts`) routed into `services/pipeline` normalizer.

---

## 5. Domain Agents Mapping: The 13 Business Domains

Every domain maps 1:1 to `packages/spine-schema/src/business-domain-coverage.ts`, `packages/spine-schema/src/kpi-families.ts`, and `packages/skills/src/agent-roles/SKILL.md`:

### 5.1 Founder / Executive Agent (`Executive` Domain)
- **Spine Tables:** `Organization`, `Objective`, `Outcome`
- **KPI Metrics:** `arr`, `mrr`, `nrr`, `grr`, `burn_rate`, `runway`, `ebitda_margin`, `magic_number`, `rule_of_40`
- **Signal Triggers:** `cash_runway_change` (`runway < 6 months`), `unusual_burn` (`burn_rate > 120% plan`)
- **Work Templates:** `financial_review`
- **Schedules & Automations:** Daily 07:30 Founder Briefing; Weekly Sunday 18:00 Board Deck rollup; instant runway breach alarm.
- **Multi-Step Workflows:** Cross-department pulse triage; capital reallocation; runway extension planning.
- **Skills:** `agent-roles` (Founder), `context-assembly`, `ooda`, `governed-execution`, `continuity`
- **Capabilities:** `exec_view_board_deck` (Read, auto), `exec_approve_budget` (Write, **requires approval**)

### 5.2 Customer Success Agent (`CustomerSuccess` Domain)
- **Spine Tables:** `spine.account`, `cs.account_health`, `cs.renewal`, `cs.outcome`, `cs.risk_register`, `Subscription`, `Interaction`
- **KPI Metrics:** `customer_health_score`, `renewal_rate`, `time_to_value`, `gross_churn_rate`, `net_churn_rate`, `logo_retention_rate`, `csat_score`
- **Signal Triggers:** `renewal_risk` (`renewal_date < 90d AND health_score < 60`), `customer_health_drop` (`>15 pts in 30d`), `usage_decline` (`>20% drop`), `champion_departure`
- **Work Templates:** `renewal_intervention`, `health_recovery`, `adoption_campaign`
- **Schedules & Automations:** Weekly 90/60/30-day renewal scanner; daily usage decline monitor.
- **Multi-Step Workflows:** 10-step Renewal Risk Intervention (CS + Support + Product + Finance); Closed-Won onboarding handoff.
- **Skills:** `agent-roles` (CS), `triage`, `context-assembly`, `ooda`, `governed-execution`
- **Capabilities:** `cs_update_health` (Internal, auto), `cs_create_success_plan` (Internal, auto), `cs_schedule_qbr` (External, **requires approval**)

### 5.3 Sales Agent (`Sales` Domain)
- **Spine Tables:** `sales.opportunity`, `sales.deal`, `Lead`, `Account`, `Contact`, `Interaction`
- **KPI Metrics:** `pipeline_value`, `win_rate`, `sales_cycle_days`, `quota_attainment`, `average_deal_size`, `deal_slippage_rate`, `pipeline_velocity`
- **Signal Triggers:** `deal_stalled` (`stage duration > 2x cycle`), `pipeline_drop` (`<80% target`), `quota_at_risk` (`<70% mid-quarter`)
- **Work Templates:** `deal_review`, `pipeline_remediation`
- **Schedules & Automations:** Inbound call transcription webhook; daily stalled deal sweep.
- **Multi-Step Workflows:** Post-call extraction -> MEDDIC update -> CRM stage push; Enterprise Deal Desk (Sales + Legal + Finance).
- **Skills:** `agent-roles` (Sales), `context-assembly`, `ooda`, `governed-execution`, `continuity`
- **Capabilities:** `sales_create_opportunity` (Auto), `sales_update_stage` (Auto), `sales_send_proposal` (External, **requires approval**)

### 5.4 RevOps Agent (`RevOps` Domain)
- **Spine Tables:** `revops.quota`, `revops.forecast`, `revops.kpi`
- **KPI Metrics:** `pipeline_coverage`, `cac`, `ltv_to_cac`, `forecast_accuracy`, `lead_to_opportunity_conversion_rate`, `sales_capacity_utilization`
- **Work Templates:** `forecast_review`
- **Schedules & Automations:** Weekly Monday 06:00 Pipeline Hygiene Audit; monthly quota capacity modeling.
- **Multi-Step Workflows:** Multi-touch attribution reconciliation; forecast override recommendation.
- **Skills:** `agent-roles` (RevOps), `context-assembly`, `schema-mapping`, `autotuner`, `ooda`
- **Capabilities:** `revops_adjust_forecast` (**requires approval**)

### 5.5 Support Agent (`Support` Domain)
- **Spine Tables:** `support.ticket`, `support.csat`
- **KPI Metrics:** `sla_compliance`, `first_response_time_mins`, `ticket_resolution_time_hrs`, `customer_effort_score`, `backlog_growth_rate`, `ticket_reopen_rate`
- **Signal Triggers:** `sla_breach`, `support_spike` (`ticket volume > 150% baseline`)
- **Work Templates:** `incident_remediation`
- **Schedules & Automations:** Inbound ticket webhook; 15-minute SLA breach countdown monitor.
- **Multi-Step Workflows:** Ticket triage -> Account Tier check -> KB response draft; Ticket-to-Bug escalation (links `linked_ticket_id` to Engineering issue).
- **Skills:** `agent-roles` (Support), `triage`, `context-assembly`, `ooda`, `governed-execution`
- **Capabilities:** `support_create_ticket` (Auto), `support_escalate` (Auto), customer reply / refund credit (**requires approval**)

### 5.6 Marketing Agent (`Marketing` Domain)
- **Spine Tables:** `marketing.campaign`, `marketing.interaction_event`, `Lead`
- **KPI Metrics:** `mql`, `pipeline_generated`, `roas`, `cac_payback_months`, `sql_to_opportunity_rate`, `cost_per_mql`
- **Signal Triggers:** `campaign_underperformance` (`ROI < 50% target`)
- **Work Templates:** `campaign_optimization`
- **Schedules & Automations:** Weekly campaign spend & ROAS audit; lead scoring event trigger.
- **Multi-Step Workflows:** Ad-spend reallocation; high-health customer case study candidate identification.
- **Skills:** `agent-roles` (Marketing), `context-assembly`, `ooda`, `governed-execution`
- **Capabilities:** `mkt_launch_campaign` (**requires approval**), `mkt_adjust_budget` (**requires approval**)

### 5.7 Finance Agent (`Finance` Domain)
- **Spine Tables:** `finance.invoice`, `finance.payment`, `finance.rev_rec_schedule`, `Subscription`, `Order`
- **KPI Metrics:** `dso`, `gross_margin`, `quick_ratio`, `deferred_revenue`, `bad_debt_expense_rate`
- **Work Templates:** `collections_follow_up`
- **Schedules & Automations:** Stripe payment webhook (`payment_failed`, `overdue`); daily 08:00 AR & cash reconciliation; monthly rev-rec close.
- **Multi-Step Workflows:** Context-aware dunning (checks Support outages & CS renewal negotiations before sending payment demands).
- **Skills:** `agent-roles` (Finance), `triage`, `context-assembly`, `ooda`, `governed-execution`
- **Capabilities:** `finance_send_invoice` (Auto), `finance_send_dunning` (Auto up to threshold; high-value/at-risk **requires approval**)

### 5.8 Product Agent (`Product` Domain)
- **Spine Tables:** `product.feature`, `product.usage_metric`, `Product`
- **KPI Metrics:** `feature_adoption`, `roadmap_attainment`, `dau_to_mau_stickiness`, `license_seat_utilization`, `time_to_adopt_new_feature_days`
- **Signal Triggers:** `usage_decline` (`stickiness drop > 15%`)
- **Schedules & Automations:** Weekly product analytics sync; feature adoption tracking.
- **Multi-Step Workflows:** ARR-weighted feature request aggregation across Sales and CS.
- **Skills:** `agent-roles` (Product), `context-assembly`, `ooda`, `governed-execution`
- **Capabilities:** `product_create_feature` (Auto), `product_update_roadmap` (**requires approval**)

### 5.9 Engineering Agent (`Engineering` Domain)
- **Spine Tables:** `eng.sprint`, `eng.incident`, `eng.deploy`, `EngineeringIssue`, `Release`
- **KPI Metrics:** `deployment_frequency`, `change_failure_rate`, `mttr_hours`, `cycle_time` (DORA)
- **Signal Triggers:** `deployment_regression` (`change_failure_rate > 15% OR MTTR > 4hrs`)
- **Work Templates:** `incident_response`
- **Schedules & Automations:** GitHub/CI/Sentry webhooks; daily stalled PR & CI gate monitor.
- **Multi-Step Workflows:** Customer-impact incident triage (maps crash trace to customer `account_id`s and affected ARR).
- **Skills:** `agent-roles` (Engineering), `triage`, `context-assembly`, `ooda`, `governed-execution`, `diagnosing-bugs`
- **Capabilities:** `eng_create_issue` (Auto), `eng_deploy_release` (**requires approval**)

### 5.10 HR / People Agent (`People` Domain)
- **Spine Tables:** `hr.employee`, `hr.comp_band`, `hr.engagement`, `hr.attrition_risk`, `Person`
- **KPI Metrics:** `headcount`, `time_to_hire_days`, `employee_turnover_rate`
- **Schedules & Automations:** Weekly hiring pipeline velocity check; new hire onboarding trigger.
- **Multi-Step Workflows:** Workload-capacity driven requisition proposals (correlates sales quota load or engineering backlogs).
- **Skills:** `agent-roles` (People), `context-assembly`, `ooda`, `governed-execution`
- **Capabilities:** `people_create_requisition` (**requires approval**)

### 5.11 Legal Agent (`Legal` Domain)
- **Spine Tables:** `legal.contract`, `legal.clause`, `legal.obligation`
- **KPI Metrics:** `contract_cycle_time_days`, `redline_turnaround_days`, `ai_proposal_acceptance_rate`
- **Signal Triggers:** `contract_renewal_due` (`<60 days`), `security_or_compliance_exception`
- **Work Templates:** `contract_review`
- **Schedules & Automations:** Daily obligation and notice-period deadline scanner.
- **Multi-Step Workflows:** Contract redline clause analysis against approved playbook; cross-checking liability caps with Finance.
- **Skills:** `agent-roles` (Legal), `context-assembly`, `ooda`, `governed-execution`
- **Capabilities:** `legal_flag_compliance` (Auto), `legal_approve_contract` (**requires approval**)

### 5.12 Operations & Platform Agent (`Operations` + `Platform` Domains)
- **Spine Tables:** `Process`, `Work`, `Task`, `Workspace`
- **KPI Metrics:** `cycle_time`, `automation_rate`, `reconciliation_match_rate`, `context_freshness_seconds`, `sync_success_rate`, `capability_availability`
- **Schedules & Automations:** Hourly ecosystem freshness & connector health audit; schema drift webhook.
- **Multi-Step Workflows:** Missing-context self-healing; automated connector reactivation proposals.
- **Skills:** `agent-roles` (Operations), `discovery`, `schema-mapping`, `autotuner`, `mcp-registry-audit`
- **Capabilities:** `ops_create_work` (Auto), `ops_assign_task` (Auto), `platform_view_health` (Auto), `platform_manage_connector` (**requires approval**)

### 5.13 Personal Agent (`Personal` Boundary)
- **Boundary Rule:** Operates strictly within user-private continuity; **never** silently promotes private notes/tasks to `spine.*` Business Context.
- **Workflows:** Morning focus planning, private reflection, drafting content before manual attachment to shared `Work`.
- **Skills:** `agent-roles` (Personal), `continuity`, `ooda`

---

## 6. End-to-End Multi-Agent Coordination Protocol

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. INBOUND TRIGGER                                                                     │
│    Stripe / GitHub / Zendesk Webhook OR Scheduled Cron OR KPI Threshold Breach         │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 2. TRIAGE & CONTEXT ASSEMBLY                                                           │
│    TriageAgent assigns severity -> creates work_id -> fetches L1/L2/L3 ContextBundle  │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 3. TWIN DELEGATION TO SPECIALIST DOMAIN AGENTS (One Human <-> One Twin)                │
│    Twin invokes Domain Agents via agents.delegate; opens Coworker collaboration log    │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 4. COWORKER MULTI-AGENT SYNTHESIS                                                      │
│    Domain sub-agents inspect read-only Spine tables; Coworker detects conflicts        │
│    (e.g., Hold dunning because Support has an active P1 ticket for this account)       │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 5. TWIN OODA PROPOSAL (Workbench UI)                                                   │
│    Twin presents structured 4-Button Card:                                            │
│    [approve_action] | [assign_twin] | [delegate_human] | [escalate]                    │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 6. GOVERN POLICY EVALUATION & APPROVAL MINTING                                         │
│    CapabilityFabric.resolve() -> services/govern (/v1/capability/prepare)              │
│    Human clicks [approve_action] -> Mints cryptographically signed approval token      │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 7. HERMES EXECUTION ENGINE (POST /execute)                                             │
│    Hermes validates work_id + token -> executes saga across providers/MCPs            │
│    Emits unforgeable ActionReceipt with provider write receipt                         │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 8. OBSERVATION, RECONCILIATION & CONTEXT INVALIDATION                                  │
│    Pipeline observes provider readback -> reconciles Spine -> applyContextInvalidation │
│    AdaptiveAutotunerAgent records success/failure and tunes future model confidence    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. The 4 Surgical Implementation Steps (Ready for Immediate Execution)

To activate this architecture without introducing parallel rewrites:

### Step 1: Parameterize Domain Sub-Agents in `services/iw-agent-runtime/`
- Instantiate a single `DomainSpecialistAgent` in `services/iw-agent-runtime/src/agents/domain-specialist-agent.ts`.
- It dynamically binds its system prompt, readable tables, and capabilities from `DOMAIN_COVERAGE_REGISTRY[domainKey]`, `KPI_FAMILY_REGISTRY[familyKey]`, and role profiles in `packages/skills/src/agent-roles/SKILL.md`.

### Step 2: Upgrade `CollaborationLogAgent.getSummary()`
- In `services/iw-agent-runtime/src/agents/collaboration-log-agent.ts`, replace the static line-count return (`${messages.length} messages logged`) with an LLM call that extracts findings, detects cross-domain conflicts (e.g., Finance dunning vs. Support outage), and formats a unified `CapabilityIntent[]` proposal package.

### Step 3: Wire `TwinAgent.propose()` to Govern & Hermes
- In `services/iw-agent-runtime/src/twin-agent.ts`, replace the stubbed post to `TenantBrainDO` with an invocation of `services/intelligence/src/think/twin-governed-act.ts`.
- Ensure all proposed actions resolve through `services/govern` (`/v1/capability/prepare`) and route to `services/hermes` (`POST /execute`).

### Step 4: Connect Schedulers & KPI Breaches to `TriageAgent`
- In `services/task-management/src/scheduler-do.ts`, route alarms and cron triggers through `TriageAgent` (`POST /triage`) to ensure every automated run creates a tracked `Work` record with a valid `work_id` before invoking capabilities.
