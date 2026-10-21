# 38 — Host-Connected Workbench & Three-Plane Memory Architecture Canon

**Declaration:** I have read the Spine InnovTech constitutional documents.  
**Hierarchy & Authority:** Parent = Spine InnovTech Private Limited. Product = SpineWorkspace (`spineworkspace.com`).  
**Purpose:** Canonical architectural specification establishing the Human Workbench as the central operational home, external AI hosts (ChatGPT, Claude, Cursor, Devin) and existing SaaS connected via Spine Network MCP and Continuity Bridge, three-plane memory isolation (User vs. AI vs. Org), deterministic role-to-Twin capability pairing, Discovery and Triage agent lifecycles, and Hermes governed execution back to source tools.

---

## 1. Canonical Principles & Constitutional Hierarchy

### 1.1 Organizational Hierarchy & Brand Canon
Per ADR-2026-09-28-01 and ADR-2026-10-16-01:
- **Parent Company / Legal Entity:** Spine InnovTech Private Limited (display: **Spine InnovTech**).
- **Product / Platform / Brand:** **SpineWorkspace** (`spineworkspace.com`).
- **Human-Facing Designation:** "SpineWorkspace" (or "Spine Workspace" in informal prose).
- **Machine Namespace:** `spineworkspace` (npm scope: `@spineworkspace/*`, tenant slug: `spineworkspace`).
- **Retired Brand:** IntegrateWise is retired. Leftover `integratewise-*` Cloudflare IDs are inventory only; `integratewise.ai` is not a live host.

### 1.2 The Centrality of the Human Workbench
SpineWorkspace defines a clear topology for the modern enterprise:
$$\text{Human Workbench } (apps/web) = \text{The Central Operational Home}$$

The Human Workbench is the authoritative operational cockpit where human operators and their context-aware AI counterparts work from the identical, governed business context. External AI hosts (ChatGPT, Claude Desktop, Cursor, Devin) and external SaaS platforms (Salesforce, GitHub, Jira, Slack, Stripe, HubSpot) are **not** independent workspaces, competing platforms, or split brains. They are **host-connected environments** peripheral to the Spine Fabric, connected via the **Spine Network MCP** and the **Continuity Bridge**.

```
                   External AI Hosts & SaaS
     (ChatGPT, Claude, Cursor, Devin, GitHub, Salesforce, Slack)
                                │
                 ┌──────────────┴──────────────┐
                 ▼                             ▼
          Spine Network MCP             Continuity Bridge
        (29 Semantic Tools)       (work_id, trace, entity refs)
                 │                             │
                 └──────────────┬──────────────┘
                                ▼
                    Human Workbench (apps/web)
                  (Central Operational Cockpit)
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
  Personal Memory         AI Continuity            Org Memory
 (Private Custody)    (Reasoning Scratchpads)   (D1 Staging → Approved)
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                ▼
               Role × Domain Provisioning Matrix
                (Deterministic Role-to-Twin Triad)
                                │
                                ▼
                 Hermes Governed Execution Loop
     (Human Approval Token → Hermes → ActionReceipt → Verify)
```

### 1.3 Core Axioms
1. **Business Context is the Core Spine:** The authoritative model of what exists, what happened, and what matters. KPIs are first-class Business Context—the decision layer turning data into attention.
2. **Account is the Root Anchor:** Every operational event, contact, deal, ticket, metric, and memory candidate must resolve to an `account_id`.
3. **External Systems Remain Source Authority:** Salesforce, GitHub, Stripe, and Jira remain authoritative for the raw records they own (Rule 4). Spine owns governed operational business context and organizational memory.
4. **Discovery Is Not Eligibility:** Discovering an integration, MCP server, or tool in the host estate (`platform.host_environment_inventory`) does **not** grant execution eligibility (`spine.connection_binding`). Only authorized, healthy, and policy-governed capabilities are eligible for resolution (Rule 7).
5. **No Credential Traversal:** Credentials never cross host boundaries, enter client bundles, or persist in Spine context envelopes (Rule R10).

---

## 2. Three-Plane Physical vs. Five-Scope Logical Memory Architecture (R1)

The SpineWorkspace memory architecture enforces strict physical, logical, and lifecycle segregation across three physical storage planes and five canonical logical memory scopes:

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│              PHYSICAL STORAGE PLANES VS. FIVE LOGICAL MEMORY SCOPES               │
├─────────────────────────┬─────────────────────────┬───────────────────────────────┤
│     personal_memory     │      agent_memory       │          org_memory           │
│   (Physical D1 Store)   │   (Physical D1 Store)   │      (Physical D1 Store)      │
├─────────────────────────┼─────────────────────────┼───────────────────────────────┤
│ 1. `personal` Scope     │ 2. `conversational`     │ 4. `org_staging` Scope        │
│ • Owner: Human user     │ • Owner: Session/Thread │ • Owner: Quarantined Candidate│
│ • Private notes, layout,│ • Ephemeral turn-by-turn│ • Triage insights, candidate  │
│   coaching, reflections │   context, prompt cache │   facts awaiting review       │
│ • Zero exposure to team │                         ├───────────────────────────────┤
│   or org search         │ 3. `agent` Scope        │ 5. `org_published` Scope      │
│ • Custody: Strict user  │ • Owner: Twin / Agent   │ • Owner: Tenant / Organization│
│   boundary              │ • OODA scratchpads,     │ • Governed ground truth,      │
│                         │   hypotheses, traces    │   policies, verified playbooks│
│                         │ • Quarantined thoughts  │ • Indexed by Vectorize / CF AI│
└─────────────────────────┴─────────────────────────┴───────────────────────────────┘
```

### 2.1 Mapping: 3 Physical Tables $\longleftrightarrow$ 5 Logical Scopes

| Physical D1 Table | Logical Memory Scope | Ownership / Subject Boundary | Lifecycle & Access Rules |
|---|---|---|---|
| `personal_memory` | `personal` | Authenticated Human Operator (`user_id`) | Strictly private. `WHERE tenant_id = ? AND user_id = ?`. Never surfaced to colleagues or included in org semantic search. |
| `agent_memory` | `conversational` | Active Session / Conversation (`session_id`) | Ephemeral dialogue state, multi-turn exchanges, short-term conversational context. |
| `agent_memory` | `agent` | AI Twin / Autonomous Agent (`agent_id`, `work_id`) | OODA reasoning scratchpads, hypotheses, working reflections. Untrusted cognitive memory; never treated as ground truth. |
| `org_memory` | `org_staging` | Candidate Ingestion Queue (`tenant_id`, `requested_by`) | Quarantined candidate memory (`governance_state = 'staging'`). Sourced from Triage Bot, Twin, or user submissions. Awaiting review. |
| `org_memory` | `org_published` | Governed Enterprise Ground Truth (`tenant_id`) | Approved enterprise memory (`governance_state = 'approved'`). Indexed by Cloudflare AI Search / Vectorize. Governed truth across workspaces. |

### 2.2 Safety Invariant: Five-Scope Ladder & Zero Auto-Promote (Rule 23 & Flow C)
The logical memory ladder flows unidirectionally from private context to governed institutional truth:
$$\text{personal} \longrightarrow \text{conversational} \longrightarrow \text{agent} \longrightarrow \text{org\_staging} \longrightarrow \text{org\_published}$$

**The Zero Auto-Promote Invariant:**
AI-derived memory candidates (from twin, agent, chat, session, triage, mcp) unconditionally land in `org_staging`. High confidence, high heuristic scores, or high model capability **never** authorize auto-promotion into `org_published`.

$$\text{AI Reasoning / Twin / Triage Candidate} \xrightarrow{\quad\text{isAiOrigin(source)}\quad} \text{governance\_state = 'staging'} \xrightarrow[\text{Human Review}]{\quad\text{requested\_by} \neq \text{reviewer\_id}\quad} \text{governance\_state = 'approved'}$$

The Pipeline Memory Promoter (`services/pipeline/src/memory-promoter.ts`) and `@spineworkspace/types` (`isAutoPromoteAllowed`) enforce runtime quarantine:
- Inbound candidate sources prefixed with `ai`, `twin`, `agent`, `mcp`, `chat`, `session`, `triage`, or carrying entity types `ai_chat`, `ai_session`, `agent_output`, `twin_proposal`, `triage_candidate` are strictly classified as AI-origin.
- AI-origin items are **unconditionally quarantined** in `governance_state = 'staging'`. Auto-promotion flags are completely ignored for AI origins.
- Direct auto-promotion to `org_published` is permitted **only** for verified human operators explicitly submitting enterprise SOPs, and even then requires separation of duties.

### 2.3 The 7 Canonical Promotion Signals
Pure, deterministic criteria evaluate candidate entities for promotion into Organizational Memory:

| Signal | Definition | Weight | Rationale |
|---|---|---|---|
| `strategic` | Directly impacts company goals, OKRs, enterprise architecture, or legal/regulatory compliance | **2** | High-impact organizational anchor |
| `decision` | Formal business decision accompanied by evaluated options, rationale, and owner | **2** | Permanent institutional record |
| `exception` | Critical system failure, policy override, customer escalation, or security incident | **2** | Crucial operational learning |
| `important` | Explicit user emphasis, high operational priority, or executive flag | **1** | User-asserted salience |
| `repeated` | Pattern observed across 3+ independent sessions, webhooks, or customer accounts | **1** | Emerging institutional trend |
| `behavioral` | Enduring cross-functional workflow habit or customer engagement pattern | **1** | Workflow optimization asset |
| `preference` | Standardized operating procedure or team-wide tool convention | **1** | Operational standardization |

**Promotion Threshold:**
$$\text{Score} = \sum_{s \in \text{signals}} \text{WEIGHT}(s) \ge 2 \implies \text{Eligible for Promotion}$$
A candidate must achieve a score of $\ge 2$ (e.g., a single `strategic`, `decision`, or `exception` signal, or two distinct `1`-weight signals) to enter the promotion pipeline.

### 2.4 Separation of Duties Invariant
To prevent privilege escalation and self-promotion loops:
$$\text{requested\_by} \neq \text{reviewer\_id}$$
The actor who proposes a memory candidate (whether a human user or an AI agent) cannot approve that memory into `org_memory`. Approval requires an independent human operator with review entitlements for the target department or workspace.

---

## 3. End-to-End User Flow & Role-to-Twin Capability Pairing (R2)

### 3.1 Onboarding & Dynamic Work Projection
1. **One Access Authentication:** Principal authenticates via One Access (`apps/auth`). One Access resolves the principal profile (Owner, Dev, Customer Zero, External Customer), active tenant scope, and assigned entitlements.
2. **Department & Role Selection:** Onboarding binds the operator's principal identity to an operational Department (e.g. `Customer Success`, `Sales`, `Engineering`) and Canonical Role (e.g. `customer-success`, `sales`, `technology`).
3. **Fixed Sidebar Grammar (UI Doctrine):** The SpineWorkspace sidebar maintains an immutable structural grammar across all roles and departments:
   - `Home`: Personalized overview, system pulse, quick access.
   - `My Work`: The **sole dynamic primary area**, rendered via `apps/web/components/l1` as an authorized, Spine-derived domain projection resolved by `Role × Department × Industry × Workspace Policy`.
   - `Communications`: Cross-functional activity feeds, stakeholder updates.
   - `Personal`: Private notes, scratchpads, coaching, personal context (strictly segregated from business context).
   - `Platform` (Shared capability layer) & `Administration` (Permission-aware governance).

### 3.2 Deterministic Role-to-Twin Capability Triad
Every authenticated role is deterministically paired with its dedicated **Role-to-Twin Capability Triad**:
$$\text{RoleTriad} = \langle \text{Agents (Core 7 + Specialists)}, \text{Skills \& Tools}, \text{Workflow DAGs} \rangle$$

```
                         ROLE-TO-TWIN PAIRING ARCHITECTURE
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
  Core 7 System Agents          Dedicated Specialists           Workflow DAGs (40)
 • Triage Bot                  • CS: Renewal Forecaster        • CS: QBR Generation,
 • Spine Twin                  • Sales: Deal Sentinel            Red Account Recovery
 • Hermes Runtime              • Eng: Bug Triage               • Sales: ICP Scoring,
 • Governed Executor           • RevOps: BI Specialist           Enterprise Advancement
 • Discovery Agent             • Finance: AR Specialist        • Eng: PRD Synthesis,
 • Schema Synthesizer          • HR: Pulse Specialist            Deployment Verification
 • Adaptive Autotuner          (Zero Cross-Dept Leakage)       (Human Approval Gates)
```

#### 1. Core System Agents (Universal across all roles)
All roles are equipped with the 7 foundational platform agents:
1. `triage-bot`: Autonomous cognitive intake and signal triage.
2. `spine-twin`: Primary conversational counterpart and OODA orchestrator.
3. `hermes`: Governed execution runtime.
4. `governed-executor`: Policy preparation and permission validator.
5. `discovery-agent`: Host ecosystem inventory scanner.
6. `schema-agent`: Bridge key and entity relationship mapper.
7. `adaptive-autotuner`: Latency, policy, and prompt optimizer.

#### 2. Dedicated Domain Specialists
Specialists are restricted to authorized roles with **zero cross-department leakage**:
- **Founder / Executive (`founder`):** `founder-twin`, `business-intelligence-twin`.
- **Customer Success (`customer-success`):** `cs-twin`, `renewal-forecaster`, `account-success-twin`.
- **Sales (`sales`):** `sales-twin`, `deal-sentinel`.
- **RevOps (`revops`):** `revops-twin`, `business-intelligence-twin`.
- **Engineering & Product (`technology`):** `engineering-twin`, `product-twin`, `bug-triage`.
- **Customer Support (`support`):** `support-twin`.
- **Marketing (`marketing`):** `marketing-twin`, `content-twin`.
- **Finance (`finance`):** `finance-twin`.
- **Operations & BizOps (`business-operations`):** `operations-twin`.
- **Human Resources (`human-resources`):** `hr-twin`.
- **Legal (`legal`):** `legal-twin`.
- **Personal (`personal`):** `personal-twin`.
- **Project Management (`project-management`):** `operations-twin`, `engineering-twin`.

#### 3. Pre-Wired Business Workflow DAGs (40 Canonical DAGs)
Pre-wired multi-step execution graphs enforce domain best practices and human sign-off boundaries:
- **FounderOps (4 DAGs):** Strategic OKR Alignment, Investor Deck Assembly, Runway Burn Forecast, Cross-Department Health Audit.
- **Sales (4 DAGs):** Inbound ICP Qualification, Deal Stage Advancement, Pipeline Velocity Forecast, Win/Loss Battlecard Synthesis.
- **Customer Success (4 DAGs):** QBR Generation, Red Account Churn Recovery, Contract Renewal Intervention, Technical Architecture Review.
- **RevOps (3 DAGs):** Funnel Leakage Analysis, Quota Allocation Simulation, CRM Data Quality Audit.
- **Product & Eng (4 DAGs):** Signal-to-PRD Synthesis, Sprint Backlog Debt Triage, Incident RCA Postmortem, CI/CD Deployment Verification.
- **Support (3 DAGs):** Ticket Priority Escalation, CSAT Drift Detection, Knowledge Base Synthesis.
- **Marketing (3 DAGs):** Multi-Channel Attribution, Editorial Calendar SEO Planning, Lead Magnet Nurture.
- **Finance (3 DAGs):** Accounts Receivable Collections, ASC 606 Revenue Recognition, Invoice 3-Way Matching.
- **Operations (3 DAGs):** Vendor Spend Optimization, Data Pipeline Freshness Audit, SOC2 Compliance Drift Audit.
- **HR (3 DAGs):** Employee Onboarding, Performance Review Cycle, Attrition Risk Pulse.
- **Legal (3 DAGs):** Contract Clause Risk Redlining, NDA/MSA Compliance Review, Regulatory Obligation Tracking.
- **Personal (3 DAGs):** Morning Executive Briefing, Focus Buffer Optimization, Action Item Delegation.

---

## 4. Connective Tissue: Spine Network MCP & Continuity Bridge (R3)

External AI hosts (ChatGPT, Claude Desktop, Cursor, Devin) and external tools interface with SpineWorkspace via two strictly governed integration channels: the **Spine Network MCP** and the **Continuity Bridge**.

### 4.1 Spine Network MCP: The 29 Ratified Public Semantic Tools
The public surface of the Spine Network MCP (`services/mcp-connector/src/continuity-bridge.ts`, verified via `services/mcp-connector/server.json` and `src/server-json-parity.test.ts`) is locked to exactly **29 ratified public semantic tools** (ADR-2026-09-27-02) projecting the business graph across 6 dimensions:

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                      THE 29 RATIFIED SEMANTIC MCP TOOLS                           │
├───────────────┬───────────────────────────────────────────────────────────────────┤
│ Dimension     │ Public Semantic MCP Tools (server.json / continuity-bridge.ts)     │
├───────────────┼───────────────────────────────────────────────────────────────────┤
│ 1. WHO (3)    │ get_entity_detail, get_related, get_my_focus                       │
│ 2. WHAT (10)  │ get_business_context, get_goals, get_kpis, get_signals, get_work,  │
│               │ get_context, get_changes, get_commitments,                        │
│               │ get_relevant_knowledge, get_permitted_memory                     │
│ 3. WHERE (1)  │ get_history                                                       │
│ 4. WHY (4)    │ get_impact_summary, get_change_impact, get_decisions, get_evidence │
│ 5. HOW (8)    │ ask_twin, assign_twin, get_prepared_work, get_available_actions,   │
│               │ prepare_action, get_action_plan, approve_action, store_in_spine   │
│ 6. WHEN (3)   │ get_my_continuity, get_active_context, get_context_continuity     │
└───────────────┴───────────────────────────────────────────────────────────────────┘
```

| Dimension | Tool Name | Tool Purpose & Semantic Projection |
|---|---|---|
| **WHO** | `get_entity_detail` | Full attribute/property map for a canonical entity plus relationship edges and provenance. |
| **WHO** | `get_related` | Related entities, items, or context graph nodes for a given entity reference. |
| **WHO** | `get_my_focus` | Current work, entity, or view in focus for the authenticated actor. |
| **WHAT** | `get_business_context` | Full Business Context bundle (org, goals, KPIs, priorities, departments, work, signals). |
| **WHAT** | `get_goals` | Organization goals, objectives, and strategic priorities from Business Context Spine. |
| **WHAT** | `get_kpis` | Current KPIs, targets, and business impact metrics from Business Context Spine. |
| **WHAT** | `get_signals` | Active signals, risks, and deviations requiring operational attention. |
| **WHAT** | `get_work` | Work items — the primary durable coordination unit — from the Business Context Spine. |
| **WHAT** | `get_context` | Authorized canonical context by entity reference (`context_type`, `context_id`). |
| **WHAT** | `get_changes` | Recent changes, mutations, and updates across connected SaaS systems. |
| **WHAT** | `get_commitments` | Active contractual, SLA, and deliverable commitments across connected tools. |
| **WHAT** | `get_relevant_knowledge` | Knowledge base entries, verified playbooks, and architectural patterns. |
| **WHAT** | `get_permitted_memory` | Permitted memory and knowledge filtered strictly to the authenticated actor's scope. |
| **WHERE** | `get_history` | History, lifecycle progression, and audit timeline of an entity or work item. |
| **WHY** | `get_impact_summary` | Ranked impact analysis across the active window ordered by effect on goals & KPIs. |
| **WHY** | `get_change_impact` | Governed impact assessment for a change or entity (direction, magnitude, evidence). |
| **WHY** | `get_decisions` | Recent institutional decisions, rationale, and evaluated tradeoffs. |
| **WHY** | `get_evidence` | Verification records, test proofs, and audit evidence supporting business context. |
| **HOW** | `ask_twin` | Query the Twin to analyze, reason, or synthesize work from operational context. |
| **HOW** | `assign_twin` | Assign the Twin to draft a proposal, prepare an action, or analyze a situation. |
| **HOW** | `get_prepared_work` | Retrieve work and proposals prepared by the Twin for human review. |
| **HOW** | `get_available_actions` | Discover available governed capabilities that can be invoked on an entity/work item. |
| **HOW** | `prepare_action` | Prepare a governed action; validates policy without executing (read-only draft). |
| **HOW** | `get_action_plan` | Detailed step-by-step execution plan and rollback safeguards for a prepared action. |
| **HOW** | `approve_action` | **Human approval gate**: mints cryptographic single-use token authorizing Hermes execution. |
| **HOW** | `store_in_spine` | Store observations, candidate memories, or context updates into the canonical Spine. |
| **WHEN** | `get_my_continuity` | Governed continuity and permitted context relevant to the authenticated actor's work. |
| **WHEN** | `get_active_context` | Authenticated actor's latest active work context and session state. |
| **WHEN** | `get_context_continuity` | Context continuity across handoffs: baseline $\rightarrow$ delta $\rightarrow$ salience triad. |

**Access Control Rule R9 & R14:**
Internal infrastructure families (`agent.*`, `connector.*`, `kb.*`, `memory.*`) are restricted behind internal service bindings. The MCP Pool Worker contains **zero database or storage bindings** (`d1_databases`, `kv_namespaces`, `r2_buckets` strictly forbidden in `wrangler.toml`).

### 4.2 Continuity Bridge & Zero-Credential Relay
The Continuity Bridge (`services/mcp-connector/src/active-context.ts`) coordinates active task envelopes across session boundaries and external host handoffs without transferring credentials:
1. **Task Envelope Schema:**
   $$\text{TaskEnvelope} = \langle \text{work\_id}, \text{trace\_id}, \text{tenant\_id}, \text{account\_id}, \text{entity\_refs}, \text{route}, \text{ttl} \rangle$$
2. **Zero Credential Invariant (Rule R10):**
   No raw API keys, OAuth tokens, client secrets, or decryption keys ever enter the Continuity Bridge, client bundles, or prompt envelopes. External hosts receive only opaque reference identifiers (`entity_ref`, `work_id`). Mutating capabilities require explicit human authorization tokens.

---

## 5. Autonomous Agent Lifecycles: Discovery Agent & Triage Bot (R4)

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                           AUTONOMOUS AGENT LIFECYCLES                             │
├─────────────────────────────────────────┬─────────────────────────────────────────┤
│            DISCOVERY AGENT              │               TRIAGE BOT                │
├─────────────────────────────────────────┼─────────────────────────────────────────┤
│ • Scans 8 Host Surfaces                 │ • Intake Gatekeeper for raw webhooks/   │
│ • Discovers external tools & plugins    │   signals/events                        │
│ • Writes: platform.host_inventory       │ • Classifies entities & bridge keys     │
│ • Discovery != Eligibility              │ • Redacts credentials & PII             │
│ • Only policy-approved assets promote   │ • Scores against 7 Promotion Signals    │
│   to spine.connection_binding           │ • Enforces: Staging-only output         │
└─────────────────────────────────────────┴─────────────────────────────────────────┘
```

### 5.1 Discovery Agent: Host Ecosystem Observer
The Discovery Agent (`services/iw-agent-runtime/src/agents/discovery-agent.ts`) periodically inspects 8 host connected surfaces:
1. Connected MCP Servers
2. Installed Plugins
3. Registered AI Models
4. Connected Cloud SaaS Accounts
5. Sandboxes & Compute Runtimes
6. Webhook Ingress Channels
7. Custom Agent Skills
8. Native Host Tools

**The Constitutional Invariant: Discovery Is Not Eligibility (Rule 7)**
- **Discovered Estate:** Written to `platform.host_environment_inventory`. Holds all discovered items, including unverified, degraded, or unauthorized tools.
- **Authorized Capability Fabric:** Only capabilities that pass administrative entitlement, policy governance, and cryptographic health probes are promoted into `spine.connection_binding`. Unverified assets resolve as `activation_required` or `unavailable`.

### 5.2 Triage Bot: Cognitive Intake Gatekeeper
The Triage Bot (`services/iw-agent-runtime/src/agents/triage-agent.ts`) acts as the first cognitive firewall on unstructured incoming signals:
1. **Entity Classification:** Maps unstructured webhooks, tickets, and alerts to canonical Spine entities (Accounts, Deals, Tickets, Incidents) and resolves Bridge Keys (`account_id`, `linked_deal_id`, `linked_ticket_id`).
2. **Secret Redaction:** Runs `redactTriageText` to strip API keys, bearer tokens, passwords, and sensitive PII from incoming content before persistence.
3. **Candidate Memory Extraction:** Extracts candidate insights, facts, decisions, and action items.
4. **Candidate Staging:** Evaluates candidate items against the 7 Promotion Signals and writes to `staging` in D1 `org_memory`.
5. **Untrusted Boundary:** Triage Bot is **untrusted** to make operational changes or promote memories. Triage classifies; Governance decides; Pipeline promotes.

---

## 6. Twin OODA Synthesis & Four-Buttons Affordance (R5)

### 6.1 Observe-Orient-Decide-Act (OODA) Loop
The Spine Twin operates in a continuous, governed OODA loop:

```
             ┌───────────────────────────────────────────────────────┐
             │                   SPINE TWIN OODA LOOP                │
             └───────────────────────────┬───────────────────────────┘
                                         ▼
                                   [1. OBSERVE]
                      Synthesize Fortress Truth (Neon/D1),
                      Continuity Memory, & Active Context
                                         │
                                         ▼
                                    [2. ORIENT]
                      Evaluate KPI Movement, Detect Anomalies,
                       Correlate Cross-Department Signals
                                         │
                                         ▼
                                    [3. DECIDE]
                      Formulate Structured AgentProposal Card
                         (Zero Autonomous Consequential Writes)
                                         │
                                         ▼
                                     [4. ACT]
                      Await Human Sign-off → Mint JTI Token
                           → Hermes Governed Execution
```

1. **Observe:** Synthesizes triple context: Fortress Truth (Neon relational state and D1 operational state), Continuity Memory (personal preferences, AI scratchpads, approved org memory), and Active Context Bundles.
2. **Orient:** Detects KPI drift, signal threshold breaches, and cross-functional anomalies across linked accounts.
3. **Decide:** Prepares an `AgentProposal` defining target action, risk level, required approvals, and rollback procedures.
4. **Act:** Surfaces the proposal to the human operator on the Workbench. The Twin **never** executes consequential writes unilaterally.

### 6.2 The Four-Buttons Affordance on the Human Workbench
The Human Workbench exposes four primary contextual actions reflecting the OODA loop:

| Affordance Button | OODA Phase | Action & Architecture Route |
|---|---|---|
| **Store in Spine** | *Observe* | Captures a note, insight, or decision. Dispatches to Pipeline `POST /v1/memory/write` with `governance_state = 'staging'`. |
| **Ask your Twin** | *Orient* | Queries the active entity context, linked KPIs, and organizational knowledge without side effects. |
| **Assign your Twin** | *Decide* | Delegates an analytical task or workflow DAG step to the Twin counterpart, minting a durable `work_id`. |
| **Approve Twin's Action** | *Act* | Grants human sign-off on a pending `AgentProposal`, minting a single-use cryptographic token for Hermes execution. |

---

## 7. Governed Hermes Execution Loop & Reconciliation (R6)

All mutations to external SaaS tools follow the governed Hermes execution and verification loop:

```
 Human Workbench             Web BFF              Govern Service           Hermes Runtime             Target SaaS            Pipeline Service
(Human Operator)         (apps/web/api)         (services/govern)       (services/hermes)        (GitHub/Salesforce)       (services/pipeline)
       │                        │                       │                       │                         │                         │
       │── 1. Click Approve ───>│                       │                       │                         │                         │
       │                        │── 2. Mint JTI Token ──>│                       │                         │                         │
       │                        │   (bound to work_id)  │                       │                         │                         │
       │                        │                       │                       │                         │                         │
       │                        │── 3. POST /execute (with token) ─────────────>│                         │                         │
       │                        │                       │                       │── 4. Verify Policy ────>│                         │
       │                        │                       │                       │   (POST /v1/capability) │                         │
       │                        │                       │                       │                         │                         │
       │                        │                       │                       │── 5. Governed API Call ─>│                        │
       │                        │                       │                       │                         │                         │
       │                        │                       │                       │<─ 6. Raw Response ──────│                         │
       │                        │                       │                       │                         │                         │
       │                        │                       │                       │── 7. Sign ActionReceipt │                         │
       │                        │                       │                       │   (HMAC-SHA256)         │                         │
       │                        │<─ 8. Return ActionReceipt ────────────────────│                         │                         │
       │                        │                                                                         │                         │
       │                        │── 9. POST /v1/spine/work/verify (receipt + work_id) ──────────────────────────────────────────────>│
       │                        │                                                                                                   │── 10. Update chain_state
       │                        │                                                                                                   │   = 'verified'
       │                        │                                                                                                   │── 11. Emit to SIGNAL_QUEUE
       │                        │                                                                                                   │   reconciliation_completed
       │<─ 12. Workbench Update │<──────────────────────────────────────────────────────────────────────────────────────────────────│
       │   (Refreshed KPIs)     │
```

### 7.1 Detailed Step-by-Step Execution Sequence

1. **Human Sign-off:** The human operator reviews the `AgentProposal` card in the Workbench and clicks `Approve Twin's Action`.
2. **Approval Token Minting:** The Web BFF mints a single-use, cryptographically signed JWT/JTI token containing:
   $$\text{ApprovalToken} = \text{Sign}\Big(\langle \text{jti}, \text{work\_id}, \text{tenant\_id}, \text{principal\_id}, \text{capability\_hash}, \text{exp} \rangle\Big)$$
3. **Execution Dispatch:** The Web BFF dispatches `POST /execute` to the Hermes Execution Runtime (`services/hermes/`).
4. **Policy & Permission Check:** Hermes validates the token's JTI, checks expiration, and queries Govern (`services/govern`) via `POST /v1/capability/prepare` to verify that current tenant policies permit the execution.
5. **Governed Connector Call:** Hermes dispatches the authorized API mutation through the verified connector binding (`services/connector/`).
6. **External Execution:** The target SaaS provider (Salesforce, GitHub, Slack) executes the mutation and returns an execution acknowledgement.
7. **ActionReceipt Generation:** Hermes verifies the outcome and signs an immutable, HMAC-SHA256 `ActionReceipt` containing:
   - `receipt_id`: Unique receipt identifier.
   - `work_id`: Durable work anchor.
   - `capability_id`: Executed capability.
   - `outcome`: `"completed"` or `"failed"`.
   - `provider_ack`: Opaque payload hash.
   - `timestamp`: UTC ISO timestamp.
   - `signature`: Cryptographic HMAC-SHA256 signature.
8. **Receipt Return:** Hermes returns the signed `ActionReceipt` to the Web BFF.
9. **Reconciliation Request:** Web BFF dispatches `POST /v1/spine/work/verify` to the Pipeline service (`services/pipeline/src/index.ts:2815`).
10. **Chain State Advancement:** Pipeline verifies the receipt signature, links the outcome to the original signal, and advances `kpi_signal_links.chain_state` to `'verified'`.
11. **Event Emission & Cache Eviction:** Pipeline emits a `reconciliation_completed` message to `SIGNAL_QUEUE`. The Signals service re-evaluates the linked KPI, invalidates the Gateway projection cache, and pushes fresh metrics to the Human Workbench.
12. **Projection Refresh:** The Human Workbench renders the updated KPI status, closing the feedback loop with verified operational proof.

---

## 8. Summary of Binding Invariants

| ID | Architectural Invariant | Enforcement Mechanism |
|---|---|---|
| **INV-38-1** | Three-Plane Memory Segregation | Physical D1 table separation + Zod schema scope validation (`personal_memory`, `ai_continuity`, `org_memory`). |
| **INV-38-2** | AI-Origin Quarantine | `isAiOrigin(event)` forces `governance_state = 'staging'`. Auto-promotion is disabled for AI sources. |
| **INV-38-3** | Separation of Duties | `requested_by !== reviewer_id` enforced on memory promotion approval. |
| **INV-38-4** | Fixed Sidebar Grammar | Common navigation (Home, My Work, Communications, Personal) with dynamic Work in L1. |
| **INV-38-5** | Zero Cross-Dept Leakage | `isAuthorizedRoleSpecialist(role, twinId)` rejects cross-department specialist invocation. |
| **INV-38-6** | 29 Semantic MCP Tools | Public MCP facade locked; internal tooling restricted behind service bindings. |
| **INV-38-7** | Zero Credential Relay | Rule R10: connector secrets never traverse Continuity Bridge or client bundles. |
| **INV-38-8** | Discovery Is Not Eligibility | Discovered tools land in `platform.host_environment_inventory`; only governed tools reach `spine.connection_binding`. |
| **INV-38-9** | No Autonomous Writes | All mutating capabilities require human sign-off via minted JTI token. |
| **INV-38-10**| Closed Verification Loop | Hermes `ActionReceipt` + Pipeline `/v1/spine/work/verify` advances chain state to `'verified'`. |
