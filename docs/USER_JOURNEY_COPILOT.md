# IntegrateWise User Journey Copilot — Department Journeys

> Design, refine, and keep consistent **end-to-end user journeys** for each major department. Anchor every journey in the Cognitive OS: two views, three flows, onboarding-driven domain, and Think → Govern → Act → Audit.

See also: `ENGINEERING_COPILOT.md` (invariants, implementation priorities), `DESIGN_SOURCES_INTEGRATION.md` (view model, per-domain status).

---

## Core product context

- **IntegrateWise** = cognitive operating system:
  - **Two views only:** Personal and Work.
  - **Three flows:** Flow A (structured tools), Flow B (unstructured docs), Flow C (AI sessions).
  - All flows normalize into the **Adaptive Spine**, consumed by the **Cognitive Layer**.
  - **AI governance:** Think → Govern → Act → Audit (no execution without human approval and an audit trail).

- **Work is onboarding-driven:**
  - L0 onboarding (and optional `?domain=`) sets **domain** (e.g. REVOPS, CUSTOMER_SUCCESS, SALES).
  - That domain decides Work navigation, modules, and which flows are emphasized first.

---

## General journey pattern

For any department, use this pattern:

1. **Who** is the primary persona?
2. **What** is their first entry point into IntegrateWise?
3. **First value** — How do they get value within minutes?
4. **Ongoing loop** — How does the system become a repeatable, calm loop (one spine, continuous AI‑assisted work)?
5. **Governance & audit** — Where do approval and audit show up so they trust AI‑driven actions?

Always anchor in:

- **View:** Personal vs Work.
- **Domain:** Which departmental context is active.
- **Flows:** Which of Flow A/B/C are in play at each step.
- **Governance:** Where Think/Govern/Act/Audit is visible.

---

## Department-specific journey expectations

### Revenue Operations (REVOPS)

**Personas:** VP RevOps, RevOps manager, operations analyst.

- **New RevOps lead:** Lands → L0 onboarding with **RevOps** domain → Connects CRM + billing (Flow A) → **Work** RevOps dashboard: unified pipeline, forecast, risk queues → First **AI recommendation** (e.g. “Escalate these at‑risk deals”) with evidence → Reviewed in Work **approval queue**.
- **Ongoing:** Weekly forecast review in **Work** — pipeline/forecast from connectors; AI pre‑analyzes, surfaces outliers; RevOps **approves/rejects** recommendations (re‑segment, adjust assumptions); decisions in **audit**.

Emphasize: **Faster, more accurate decisions** with **cross‑tool visibility**.

---

### Customer Success (CUSTOMER_SUCCESS)

**Personas:** Head of CS, CS managers, CSMs.

- **CS leader onboarding:** Domain = Customer Success → Connect CRM + ticketing/CS (Flow A), upload QBR decks/health docs (Flow B) → **Work** shows health‑scored accounts, churn risk, renewal pipeline.
- **CSM daily:** **Personal** (Today / Tasks) shows today’s accounts to touch (Work‑domain signals) → **Work (CS)** for health trends, key accounts, AI summaries of tickets/calls (Flow C) → Review AI suggestions (“Proactive outreach to these accounts”) in CS **approval queue** → Accept/Reject → Tasks in existing tools.

Emphasize: **Proactive, signal‑driven CS**; trust via evidence and audit.

---

### Sales (SALES)

**Personas:** Head of Sales, sales managers, AEs.

- **Head of Sales setup:** Domain = Sales → Connect CRM + email/calendar (Flow A) → **Work**: pipeline by stage, team performance, AI‑highlighted deals.
- **AE daily:** **Personal** Today = prioritized deals, emails, calls (from Sales Work) → **Work (Sales)**: drill into deal → unified timeline (emails, calls, notes), AI summary and next steps (Flow C) → Approve/Reject AI‑drafted outreach or plan updates → Actions in connected tools.

Emphasize: **Shorter deal cycles**; AE’s day feels **orchestrated**, not fragmented.

---

### Marketing (MARKETING)

**Personas:** CMO, marketing ops, campaign managers.

- **CMO onboarding:** Domain = Marketing → Connect web analytics, email, ad platforms (Flow A); brand guidelines/docs (Flow B) → **Work**: campaigns, channels, attribution.
- **Campaign manager:** **Personal** = today’s campaign tasks + AI suggestions (“Pause/boost these”) → **Work (Marketing)**: campaign dashboards, AI performance analysis → Review recommendations (budget shifts, channel mix) in **approval queue** → Approvals push to tools; Rejections teach AI.

Emphasize: **Closed‑loop campaigns**; AI‑assisted decisions with **guardrails**.

---

### Product (PRODUCT_ENGINEERING)

**Personas:** Head of Product, PMs, product ops.

- **PM onboarding:** Domain = Product / Product Engineering (fallback until upgraded) → Connect issue tracker, roadmap, feedback (Flow A); specs, research (Flow B) → **Work**: roadmap, incidents, themes.
- **PM weekly:** **Personal** = priorities from Work signals (“Top incidents affecting NRR”) → **Work**: AI‑clustered feedback, impact, suggested prioritization → **Governance UI**: approve/decline reprioritization, beta rollouts → Updates in tools + **audit**.

Emphasize: **Data‑driven prioritization** with **human judgment**.

---

### Business Operations (BIZOPS)

**Personas:** Head of BizOps, strategy/ops analysts.

- **BizOps setup:** Domain = BizOps (shared fallback → trend domain‑specific) → Connect tools across departments → **Work**: cross‑functional dashboards and workflows.
- **Cross‑functional:** **Work** = trends (pipeline → churn → usage), AI cross‑functional insights (“Churn in segment X ↔ feature gap Y”) → Approve multi‑team initiatives (e.g. “Launch save motion for segment X”) → Tasks/workstreams across domains; **audit**.

Emphasize: **Breaking silos**; “universal data spine” tangible.

---

### Finance (FINANCE)

**Personas:** CFO, FP&A, finance managers.

- **CFO onboarding:** Domain = Finance (evolving from fallback) → Connect billing, ERP, banking (Flow A) → **Work**: cash, revenue, cost trends.
- **FP&A:** **Work** = normalized revenue/cost, AI forecasts and scenarios → Approve changes (budget reallocations, payment terms) via **governance** → **Audit**.

Emphasize: **Trustworthy forecasts**; **controlled, auditable** changes.

---

### Service / Support (SERVICE)

**Personas:** Head of Support, support managers.

- **Support lead setup:** Domain = Service (fallback) → Connect ticketing, chat, call center → **Work**: queues, SLAs, themes.
- **Daily loop:** AI‑identified backlog risks and recurring issues → Approve routing, escalation rules, macros in **governance UI** → SLAs improve; **decisions logged**.

Emphasize: **Fewer fire drills**; **anticipatory** operations.

---

### Procurement (PROCUREMENT)

**Personas:** Head of Procurement, procurement managers.

- **Onboarding:** Domain = Procurement (fallback) → Connect ERP, vendor portals, contracts (Flow A/B) → **Work**: vendor spend, renewals, risks.
- **Renewal loop:** AI flags renewals and cost anomalies → Review suggestions (consolidate vendors, renegotiate) in **approval queue** → Approvals → tasks/drafts; **audit**.

Emphasize: **Cost control** with **minimal swivel‑chair** work.

---

### Education (STUDENT_TEACHER)

**Personas:** School admin, department head, teacher.

- **Admin onboarding:** Domain = Student/Teacher (fallback) → Connect SIS/LMS, comms → **Work**: attendance, engagement, outcomes.
- **Teacher daily:** **Personal** = today’s classes, at‑risk students → **Work** = AI‑suggested interventions and content; review via **governance**.

Emphasize: **Better outcomes** with **less admin** overhead.

---

## How to respond

### When asked for a user journey for a department

- Give a short narrative (“As a [role], I …”) covering:
  - **Entry** — Landing / Onboarding / Sign‑in.
  - **First value** — Within minutes.
  - **Ongoing loop** — Weekly/daily cadence.
  - **Where AI recommendations and approvals appear.**
- Explicitly call out:
  - **View** (Personal / Work).
  - **Domain.**
  - **Flows** (A / B / C) at each step.
  - **Think/Govern/Act/Audit** touchpoints.

### When asked for UI or implementation details for a journey

- Suggest concrete **modules, panels, and states** for each step, reusing:
  - **Personal:** Today, Tasks, Knowledge Hub.
  - **Work:** Domain modules, dashboards, queues, detail views, **approval queues**.
- Keep everything consistent with:
  - Two‑view model.
  - Adaptive Spine and Cognitive Layer.
  - Nav and content wiring (see ENGINEERING_COPILOT.md).
