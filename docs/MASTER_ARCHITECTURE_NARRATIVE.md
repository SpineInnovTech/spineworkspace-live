# Master Architecture Narrative — Three-Way View

> **Architecture v3.7** — March 2026

**Canonical narrative order:** For the correct story sequence (personas → adaptive model → workspace → Spine → compounding → AI principle → all industries/departments), see [INTEGRATEWISE_RIGHT_STORY.md](INTEGRATEWISE_RIGHT_STORY.md).

Single canonical structure for explaining IntegrateWise in three ways: **User Facing**, **Product Architecture (Intelligence Loop)**, and **Backend Services**. The narrative starts from user personas and daily value; then the intelligence loop and Spine; then the daily services and sync that make the system work. Used for FigJam layout, SharePoint, product docs, and investor or customer explanations.

**Correct flow:** Explain from user personas first. IntegrateWise is not another SaaS app — it is the user’s **work layer** above tools. The Adaptive Spine understands **12 departments × 11 industries**. The only AI agent is the **Twin Agent**. The product becomes a **Knowledge Layer** through compounding (truth + context + signals + decisions + outcomes). **AI thinks in context and waits for approval.**

---

## 1. The Right Flow: Persona-First

Architecture is explained in this order:

1. **User personas** (12 departments × 11 industries)
2. **Workspace** (user work layer; not another SaaS app)
3. **Entity-360** (context of work; linked to Spine)
4. **Adaptive Spine** (truth + context graph; linked to goals and metrics)
5. **Knowledge Layer** (what compounds over time)
6. **Twin Agent** (single contextual AI; proposes; does not execute without approval)
7. **Governance** (human-in-the-loop approval)
8. **Execution** (approved actions only)
9. **Repeat loop** (Spine updated → next cycle)

---

## 2. Section One — User Facing Product Experience

**Frame title (FigJam):** IntegrateWise Workspace – User Experience Layer

Users see value before architecture. This section describes how the product solves daily problems.

### 2.1 Who Uses IntegrateWise (12 Departments)

Twelve business departments; each has a workspace view and Entity-360 context tied to the same Spine:

| #   | Department       |
| --- | ---------------- |
| 1   | Sales            |
| 2   | Customer Success |
| 3   | Marketing        |
| 4   | Product          |
| 5   | Engineering      |
| 6   | Operations       |
| 7   | Finance          |
| 8   | HR               |
| 9   | Support          |
| 10  | Legal            |
| 11  | RevOps           |
| 12  | Leadership       |

### 2.2 Works Across 11 Industries

Eleven industry domains. The Adaptive Spine understands each industry × department combination (132 operational contexts).

| #   | Industry          |
| --- | ----------------- |
| 1   | SaaS / Technology |
| 2   | Healthcare        |
| 3   | Manufacturing     |
| 4   | Finance           |
| 5   | Retail            |
| 6   | Education         |
| 7   | Logistics         |
| 8   | Telecom           |
| 9   | Media             |
| 10  | Energy            |
| 11  | Government        |

**12 Departments × 11 Industries** = 132 operational contexts. The Adaptive Spine is seeded and grows per industry and department so the product caters to all of them.

### 2.3 Workspace: The User Work Layer

IntegrateWise is **not** another SaaS application. It is the **work layer** above the user’s existing tools (CRM, Slack, email, docs, finance, product analytics, support). The workspace is preserved: context, state, approvals, and history stay attached to the user’s work. Tools feed the workspace; the workspace is where the user operates. No “switching into another app” — the workspace is the operational layer.

### 2.4 User View vs Business User View

Both views are linked to the **same Spine**; no duplication.

- **User view (individual workspace):** “What do I do now?” “What should I draft?” “Where am I blocked?” Everything tied to the Spine and its goals.
- **Business user view (leaders/managers):** “Are we delivering against goals?” KPI dashboards, approval backlog, feedback loops. Same Spine; same goals and metrics.

**Linking Spine to goals and metrics:** Each spine (tenant schema and entity graph) is explicitly connected to company goals, department goals, measurable metrics (KPIs/SLAs), and constraints. Metrics anchor improvements and validate Twin Agent proposals.

### 2.5 Entity-360 Context

Every workspace revolves around Entity-360 views. One entity (e.g. Customer) aggregates: CRM data, billing, product usage, support tickets, emails, documents, contracts — all connected through the Spine. Complete operational context for that entity.

### 2.6 How the Product Becomes a Knowledge Layer

Knowledge **compounds** over time. What compounds:

- **Truth** (Flow A): CRM, finance, product telemetry, support — stored in the Spine.
- **Context** (Flow B): Emails, docs, conversations — linked to entities.
- **Signals:** AI insights, pattern detection — attached to entities.
- **Decisions:** User approvals and rejections — recorded.
- **Outcomes:** Execution results — fed back into the Spine.

Together these form the **organizational knowledge graph**. The more the system is used, the richer and more useful it becomes (compounding intelligence).

### 2.7 Twin Agent — The Only Agent

The platform has **one** AI agent: **Twin Agent**. There are no other agents. Twin Agent reads Entity-360 (Spine + Knowledge + Signals), goals, and metrics. It produces insights, recommendations, and action proposals. It **cannot** execute actions automatically; it **waits for approval**.

### 2.8 AI Thinks in Context and Waits for Approval

Twin Agent is context-aware: it knows department and industry context, active goals and metrics, and what is allowed or requires approval. It proposes; it does not auto-commit. Proposals go through policy validation and human approval (HITL). Approvals are explicit, auditable states. Only after approval does execution occur.

### 2.9 Execution

After approval: Governance engine validates, then the execution engine runs the action (e.g. update CRM, send email, create task, trigger workflow). Outcomes are recorded and feed back into the Spine and the knowledge layer, driving the repeat loop.

---

## 3. Section Two — Product Architecture (Intelligence Loop)

**Frame title (FigJam):** IntegrateWise Intelligence Loop

This is the **UI + Loop**: SaaS workspace, integration layer, knowledge base, proactive intelligence, and Twin Agent, with HITL and workflows.

### 3.1 Engine Repeat Loop

The core cycle:

**LOAD** → **NORMALIZE** → **STORE** → **THINK** → **REVIEW & APPROVE** (GOVERN) → **ACT** → **REPEAT**

- **LOAD:** Data from external tools (connectors).
- **NORMALIZE:** 8-stage pipeline (Analyze, Classify, Filter, Refiner, Extractor, Validator, Sanity Scan, Sectorize).
- **STORE:** Adaptive Spine (SSOT + context graph).
- **THINK:** Twin Agent reasons on Entity-360; produces proposals.
- **REVIEW & APPROVE (GOVERN):** Policy checks and human approval (HITL).
- **ACT:** Approved actions executed; on denial, ADJUST records the decision.
- **REPEAT:** Spine updated; new signals; next THINK cycle.

### 3.2 Adaptive Spine (SSOT + Context Graph)

The Spine stores: entities, relationships, signals, metrics, goals, history. It is the single source of truth. All layers read from or write through the Spine. Integration (connectors, pipeline), knowledge base (Flow B + approved Flow C), proactive intelligence (signals, Twin), and workflows (BFF, HITL queue) are built on top of it.

### 3.3 HITL and Workflows

Human-in-the-loop is mandatory for critical actions. Proposals appear in the workspace; the user approves, edits, or rejects. Workflows (BFF, approval queues, audit) are part of the product architecture and tie back to the Spine and governance engine.

---

## 4. Section Three — Backend Services

**Frame title (FigJam):** Backend System Engine

Daily services and sync that make the system work.

| Service / Component   | Role                                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------- |
| **Connectors**        | CRM, Slack, email, docs, finance, product telemetry, support systems → Connector Service |
| **Loader**            | Initial sync (creamy/needed), delta sync, webhook updates                                |
| **Pipeline Engine**   | Analyze → Classify → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorize  |
| **Normalizer**        | Converts tool data into Spine schema (canonical mapping, sectorize)                      |
| **Spine**             | SSOT + context graph storage                                                             |
| **Signal Engine**     | Pattern detection (e.g. usage drop, revenue spike, support escalation)                   |
| **Twin AI Service**   | Reasoning on Entity-360, signals, goals, context; produces proposals                     |
| **Governance Engine** | Policies, approval workflow, audit logs                                                  |
| **Execution Engine**  | Runs approved actions (update CRM, send email, create task, etc.)                        |
| **Monitoring & Sync** | Data freshness, pipeline health, signal refresh, metric recalculation                    |

These services run continuously so the workspace stays current and the intelligence loop keeps turning.

---

## 5. FigJam Board Layout (Three Bands)

The master FigJam board is read **left → right** in three horizontal bands:

**Top band — USER EXPERIENCE**  
Personas (12 depts) → Industries (11) → Workspace (work layer) → Entity-360 → Goals & Metrics → Knowledge compounding → Twin Agent → HITL → Execution

**Middle band — PRODUCT INTELLIGENCE**  
LOAD → NORMALISE → STORE → THINK → GOVERN → ACT → REPEAT; Adaptive Spine; HITL and workflows

**Bottom band — BACKEND SERVICES**  
Connectors → Loader → Pipeline → Normalizer → Spine → Signal Engine → Twin AI Service → Governance → Execution → Monitoring & Sync

---

## 6. Summary Table

| Dimension        | Content                                                                                                                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **User facing**  | 12 departments × 11 industries; workspace as work layer; User view + Business user view; Entity-360; Spine ↔ goals/metrics; knowledge compounding; Twin Agent only; AI thinks in context and waits for approval |
| **Architecture** | LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE → ACT → REPEAT; Adaptive Spine; SaaS + Integration + Knowledge Base + Proactive + Twin Agent; HITL and workflows                                            |
| **Backend**      | Connectors, Loader, Pipeline (8 stages), Normalizer, Spine, Signal Engine, Twin AI Service, Governance Engine, Execution Engine, Monitoring & Sync                                                              |

Canonical technical detail for data flows, flows A/B/C, and validation: FULL_DATA_FLOW_SPEC.md. Terminology: GLOSSARY_INDEX.md.
