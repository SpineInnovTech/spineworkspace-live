# Canonical Docs — Extracted Useful Information (Non-Architecture)

**Source:** `/Users/nirmal/Desktop/Canonical Docs`  
**Rule:** Architecture in the **current repository** stays as-is. This report extracts only **non-architecture** content: principles, product concepts, practices, and reference material you can choose to add or reject.

---

## Inclusion principle (mandatory)

When adding **Must** or **Suggested** items to the repo:

1. **Tighten only** — Inclusion must **tighten** the architecture and code: add clarity, constraints, and rigor (e.g. principles in strategy docs, error-handling rules in UX/hard rules, validation checklists in governance). Do not loosen or relax existing guarantees.
2. **Nothing collapsed** — Do **not** collapse, remove, or merge away any existing structure. No reduction of layers, components, or scope. All current architecture and code stays intact; additions are **additive only**. If a doc or rule is updated, preserve every existing clause and add the new one; if a checklist is added, it supplements (does not replace) existing checklists unless explicitly intended.

**In short:** Add and tighten; never collapse or remove.

---

## Include or not — master table

**Legend:**

- **Must** — Add to the repo; essential for product, strategy, or UX.
- **Suggested** — Add if relevant (e.g. SKUs/pricing if current, user docs if you have them); or verify already present.
- **Not** — Do not add; reject or already covered.

| #   | Source                    | Item                                                                                                             | Suggestion | Notes                                       |
| --- | ------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------- |
| 1   | CONSTITUTION              | One-line definition ("L0 introduces reality… OS you work in")                                                    | Suggested  | Optional tagline; repo has similar          |
| 2   | CONSTITUTION              | Brand colors (Navy #2D4A7C, White #FFFFFF)                                                                       | Must       | Add to design system / portfolio if missing |
| 3   | CONSTITUTION              | Five Constitutional Clauses (Temporal Truth, Source Trust, Reversible Readiness, Decision Replay, Autonomy Kill) | Must       | Platform principles for strategy doc        |
| 4   | CONSTITUTION              | P0 Governance Plane (RBAC, approval, audit, evidence, kill hierarchy)                                            | Suggested  | Already in repo; optional naming            |
| 5   | CONSTITUTION              | L1 mission ("workplace that cannot be eliminated")                                                               | Must       | Reinforces Preserved Work Layer             |
| 6   | CONSTITUTION              | Constitutional Build Gate (PR must update constitution, migrations, audit path)                                  | Suggested  | Cursor rules / PR checklist                 |
| 7   | CONSTITUTION              | Amendment process (proposal → review → cooling → audit)                                                          | Suggested  | Optional governance doc                     |
| 8   | DUAL_CONTEXT              | Core principle (metric → product OR client company)                                                              | Suggested  | Verify already in master strategy           |
| 9   | DUAL_CONTEXT              | CSM dilemma narrative                                                                                            | Must       | Portfolio / strategy "why Dual-Context"     |
| 10  | DUAL_CONTEXT              | Validation checklist (product OR client OR both; if none → reject)                                               | Must       | Master strategy or hard rules               |
| 11  | DUAL_CONTEXT              | Mutual success bridge (client outcome → renewal → NRR)                                                           | Must       | Sales/CS narrative, portfolio               |
| 12  | DUAL_CONTEXT              | CSM quote ("justify to boss AND prove value to customer")                                                        | Must       | Pull quote in portfolio/strategy            |
| 13  | DUAL_CONTEXT              | Day-in-the-life CSM (narrative)                                                                                  | Suggested  | User-journey / case story                   |
| 14  | PRODUCT_SKUS              | Lead OS Starter (target, modules, limits, pilot price)                                                           | Suggested  | Only if SKUs current; verify schema         |
| 15  | PRODUCT_SKUS              | Revenue OS Starter (target, modules, limits, pilot price)                                                        | Suggested  | Same                                        |
| 16  | PRODUCT_SKUS              | Stripe / enabled_modules mapping                                                                                 | Suggested  | Verify against repo billing                 |
| 17  | USER_GUIDE                | Getting started (connect tools, Today, HITL)                                                                     | Suggested  | In-app help or user docs                    |
| 18  | USER_GUIDE                | Billing Oversight + Lead Response workflows                                                                      | Suggested  | Same                                        |
| 19  | USER_GUIDE                | FAQ (Situations, Autonomy Level)                                                                                 | Suggested  | FAQ page or help                            |
| 20  | ERROR_HANDLING            | Golden rule (never lose user input; failures recoverable)                                                        | Must       | Hard rules or UX doc                        |
| 21  | ERROR_HANDLING            | Auth/onboarding behavior table                                                                                   | Must       | ERROR_HANDLING or UX checklist              |
| 22  | ERROR_HANDLING            | Connector/ingest behavior table                                                                                  | Must       | Same                                        |
| 23  | ERROR_HANDLING            | Pipeline/Spine behavior table                                                                                    | Must       | Same                                        |
| 24  | ERROR_HANDLING            | L2/insights behavior table                                                                                       | Must       | Same                                        |
| 25  | ERROR_HANDLING            | Govern/Act behavior table                                                                                        | Must       | Same                                        |
| 26  | ERROR_HANDLING            | Knowledge/AI behavior table                                                                                      | Must       | Same                                        |
| 27  | ERROR_HANDLING            | Audit/evidence behavior table                                                                                    | Must       | Same                                        |
| 28  | ERROR_HANDLING            | Implementation checklist (by layer)                                                                              | Must       | Same                                        |
| 29  | MONITORING_ALERTING       | Alert policies (error rate, latency, CPU, cold start, down)                                                      | Suggested  | Cross-check with repo                       |
| 30  | MONITORING_ALERTING       | Health check contract (GET /health)                                                                              | Must       | Align Workers if missing                    |
| 31  | MONITORING_ALERTING       | Structured logging, correlation IDs                                                                              | Suggested  | Same                                        |
| 32  | BILLING_SYSTEM            | Dual-gateway (Stripe + Razorpay) concept                                                                         | Suggested  | If current; billing doc                     |
| 33  | BILLING_SYSTEM            | SKUs, transactions, webhooks concepts                                                                            | Suggested  | Verify vs repo                              |
| 34  | DEPLOYMENT_BEST_PRACTICES | Cloudflare ↔ GitHub deploy; env in Pages/Wrangler                                                                | Not        | Already in repo                             |
| 35  | COGNITIVE_BRAIN_SPEC      | L2 differentiator narrative (Decision Memory, Trust, Simulation, Drift, Signal Accuracy)                         | Suggested  | Portfolio / differentiators                 |
| 36  | HAPPY_PATH_CS             | Customer Success journey (signup → CS → insights → playbook → decisions)                                         | Suggested  | Docs/sales narrative; align API names       |
| 37  | CONTACT_FORM_GSHEETS      | Contact form → Gateway → Google Sheet flow + env                                                                 | Suggested  | If feature exists in repo                   |
| 38  | SURPRISE_REVEALED         | (Figma Make / timeline)                                                                                          | Not        | Historical only; reject for strategy        |

**How to use:** Add all **Must** items first, then **Suggested** where they apply; skip **Not**. When adding: **tighten** (add clarity/constraints/rigor) and keep **nothing collapsed** (additive only; existing architecture and code unchanged). See [Inclusion principle](#inclusion-principle-mandatory) above.

---

## 1. CONSTITUTION.md

**Architecture skipped:** L0/L3/L2/L1 layer model, runtime sequence, signal flow, layer boundaries, L3 tables, L2 subsystems — **do not use** (repo has its own architecture).

### Extracted — principles and branding

| Item                                                          | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Suggested use                                                                                                                                                                                   |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **One-line definition**                                       | "L0 introduces reality, L3 understands it, L2 reasons about it, and L1 is where everyone works. IntegrateWise is not an app — it's the OS you work in. Powered by Adaptive Spine."                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Optional: align wording with portfolio if you want this exact tagline (repo already has similar).                                                                                               |
| **Brand colors**                                              | Navy `#2D4A7C`, White `#FFFFFF`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Add to design system / portfolio if not already documented.                                                                                                                                     |
| **Five Constitutional Clauses** (product/platform principles) | 1. **Temporal Truth** — Truth is always time-indexed; every observation has a timestamp; historical truth preserved. 2. **Source Trust Physics** — Not all observations are equal; sources have reliability scores; conflicts detected and resolved. 3. **Reversible Readiness** — Readiness can regress (e.g. LIVE→SEEDED→ADDING→OFF); when it regresses, L1 modules lock and L2 autonomy revokes. 4. **Decision Replay Guarantee** — Every decision reproducible from evidence snapshot, signals, reasoning chain, policy state. 5. **Autonomy Kill Hierarchy** — Override at entity → domain → department → org → emergency; audit-logged. | **Review:** Consider adding as "Platform principles" or "Constitutional clauses" in INTEGRATION_OS_MASTER_STRATEGY or a strategy doc (principles only; no dependency on Canonical layer names). |
| **P0 Governance Plane**                                       | Cross-cutting: RBAC, approval gating, audit logging, evidence hashing, decision replay, autonomy kill hierarchy. "P0 exists everywhere and cannot be bypassed."                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | **Review:** Already reflected in repo (Govern, HITL, audit). Optional: name "P0" in narrative if useful.                                                                                        |
| **L1 mission statement**                                      | "Be THE workplace that cannot be eliminated." "Truth comes FROM other systems (via L3); Work happens HERE (L1); Intelligence supports (L2)."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | **Review:** Reinforces "Preserved Work Layer" / "enhance don't replace"; can be merged into product narrative.                                                                                  |
| **Constitutional Build Gate**                                 | Any PR that changes runtime behavior must: (1) update constitution if physics change, (2) include migrations/tests proving new physics, (3) include evidence/audit path for replay; otherwise REJECT.                                                                                                                                                                                                                                                                                                                                                                                                                                         | **Review:** Could inform Cursor rules or PR checklist (evidence/audit trail for behavior changes).                                                                                              |
| **Amendment process**                                         | Proposal → Review (unanimous) → Stress test → Approval → 7-day cooling → Audit. "No temporary exceptions."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | **Review:** Optional for strategy/governance doc.                                                                                                                                               |

---

## 2. DUAL_CONTEXT_GROWTH_ARCHITECTURE.md

**Architecture skipped:** Schema implementation details (TypeScript interfaces) that may not match current repo schema.

### Extracted — Dual-Context and CSM narrative

| Item                                | Content                                                                                                                                                                                                                                                                                  | Suggested use                                                                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Core principle**                  | "Every metric must serve either the product company OR the client company. If it serves neither, it's just a number."                                                                                                                                                                    | **Already in INTEGRATION_OS_MASTER_STRATEGY** (§1.1 Dual-Context). No change needed.                                 |
| **CSM dilemma**                     | Product company cares: ARR, NRR, retention, expansion. Client company cares: their goals, efficiency, ROI. Most tools track only vendor perspective; IntegrateWise tracks BOTH and shows the connection.                                                                                 | **Review:** Use in portfolio or strategy as narrative for "why Dual-Context" (already partially in master strategy). |
| **Validation checklist**            | For every entity: Does it help the PRODUCT COMPANY (ARR, NRR, retention, expansion)? OR the CLIENT COMPANY (their goals, metrics, ROI)? OR BOTH? If NONE → REJECT.                                                                                                                       | **Review:** Add to INTEGRATION_OS_MASTER_STRATEGY or hard rules as the "Dual-Context validation checklist."          |
| **Mutual success bridge**           | "Client used X feature → achieved Y outcome → renewed → we hit NRR." Example: "Acme used churn prediction → 15% retention improvement → they renew → we retain $150k ARR."                                                                                                               | **Review:** Good for sales/CS narrative and portfolio "value" section.                                               |
| **CSM quote**                       | "As a CSM, I need to justify this account to my boss (vendor context) AND prove value to the customer (client context). Every piece of data must serve at least one. If it serves neither, it's just noise."                                                                             | **Review:** Add as pull quote in portfolio or master strategy.                                                       |
| **Day-in-the-life CSM** (narrative) | 9am open dashboard → priority account (vendor risk + client insight + bridge) → call with client → show at-risk customers from connected tools → enable integration → follow-up to boss. "Without dual-context: generic check-in. With: show value, solve their problem, renewal saved." | **Review:** Use as user-journey or case-story snippet (no code).                                                     |

---

## 3. PRODUCT_SKUS.md

**Architecture skipped:** None (this is product/pricing).

### Extracted — SKU definitions

| Item                        | Content                                                                                                                                                                                                                                                                                                                                                                                                                                       | Suggested use                                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Lead OS Starter**         | Target: Marketing & Sales. Value: never let high-intent lead grow cold. Modules: Lead Velocity, Demo Occupancy, Intent Signal Tracking. Signals: `sales.lead_velocity`, `sales.demo_booked`, `sales.high_intent_page_view`. Situations: `sales.hot_lead`, `sales.demo_no_show`, `sales.intent_spike`. Required: Salesforce, HubSpot, Calendar. Limits: 100 leads/mo, 20 situations/mo, 50 AI sessions. Autonomy: Manual. Pilot: $499–$799/mo. | **Review:** Add to product/pricing docs if SKUs are current; align with `tenants.enabled_modules` and billing if used. |
| **Revenue OS Starter**      | Target: Finance & CS. Value: protect NRR; automated billing recovery. Modules: Billing Leniency, Churn Health, Expansion Detection. Signals/situations listed. Required: Stripe, Zendesk, App DB. Limits: 500 accounts, 5 recovery flows, 100 AI sessions. Autonomy: Semi-Auto. Pilot: $999–$1,499/mo.                                                                                                                                        | Same as above.                                                                                                         |
| **Stripe / system mapping** | Lead OS → `enabled_modules = ['lead-velocity', 'intent-engine']`; Revenue OS → `['billing-recovery', 'cs-health']`.                                                                                                                                                                                                                                                                                                                           | **Review:** Confirm against current repo billing/tenant schema.                                                        |

---

## 4. USER_GUIDE.md

**Architecture skipped:** None.

### Extracted — end-user content

| Item                          | Content                                                                                                                                                    | Suggested use                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **Welcome / getting started** | Connect tools (Settings > Integrations); monitor Today view; review & approve (HITL by default).                                                           | **Review:** Use for in-app help or docs.integratewise.ai if you have user-facing docs. |
| **Common workflows**          | (1) Billing Oversight — Billing Leniency module, 7-day grace on first failure. (2) Lead Response — Lead Velocity, Slack + CRM task within 60s of Hot Lead. | **Review:** Same as above; good for "How to" section.                                  |
| **FAQ**                       | Why am I seeing this Situation? (Evidence section + links.) Can I automate? (Yes; change Autonomy Level: manual → semi_auto / auto for trusted workflows.) | **Review:** Add to user docs or FAQ page.                                              |

---

## 5. ERROR_HANDLING_BY_LAYER.md

**Architecture skipped:** Layer names (L0/L1/L2/L3) — repo may use different names; **behavior** is what matters.

### Extracted — product behavior rules (layer-agnostic)

| Item                 | Content                                                                                                                                                                                                                          | Suggested use                                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Golden rule**      | "Never lose what the user typed or selected; failures are recoverable, not destructive."                                                                                                                                         | **Review:** Add to hard rules (UX) or product doc.                       |
| **Auth/onboarding**  | Auth error: calm inline message, no raw error dump. Expired invite: clear message + sign-in link. Onboarding save failure: keep form state, inline retry, don't kick to login.                                                   | **Review:** Ensure app matches; add to UX/error-handling doc if missing. |
| **Connector/ingest** | OAuth failure: stay in step, no mark done. Insufficient scopes: explain limits + "Fix permissions." Connector down: soft warning, annotate tool yellow; don't block workspace.                                                   | **Review:** Same.                                                        |
| **Pipeline/Spine**   | Partial data: banner "Some data might be missing"; view still loads. Metric unavailable: replace widget with inline message; no blank dashboard. Entity missing: one-card "We couldn't find this item" + "View underlying tool." | **Review:** Same.                                                        |
| **L2/insights**      | L2 down: hide L2 cards, fall back to baseline UI; never block main work. Write failure (dismiss/decision): optimistic UI + toast "We couldn't save this decision."                                                               | **Review:** Same.                                                        |
| **Govern/Act**       | Govern rejection: "This action doesn't meet your organization's safety rules." Act failure: "We couldn't complete this action in X. Nothing was changed." No raw traces to user.                                                 | **Review:** Same.                                                        |
| **Knowledge/AI**     | Search failure: "Try again or narrow search"; show cached. AI failure: "Your data is safe—try again." Never show stack traces.                                                                                                   | **Review:** Same.                                                        |
| **Checklist**        | Table: Auth, Connectors, Pipeline, L2, Govern/Act, Knowledge, Audit — with fallbacks per layer.                                                                                                                                  | **Review:** Add as ERROR_HANDLING or UX checklist in repo docs.          |

---

## 6. MONITORING_ALERTING.md

**Architecture skipped:** Service list may differ from current repo.

### Extracted — practices only

| Item                            | Content                                                                                                                         | Suggested use                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **Alert policies (conceptual)** | Error rate >5%, P95 >2s, CPU >80%, cold start spike, service down (no requests 10 min). Notifications: Email, Slack, PagerDuty. | **Review:** Cross-check with repo DEPLOYMENT_BEST_PRACTICES or observability doc; add any missing. |
| **Health check contract**       | `GET /health` → `{ status, timestamp, service, version }`.                                                                      | **Review:** Align Workers with this if not already.                                                |
| **App-level**                   | Structured logging with correlation IDs; monitor response times, CPU, external API calls.                                       | **Review:** Same.                                                                                  |

---

## 7. BILLING_SYSTEM.md

**Architecture skipped:** Component diagram and DB schema may differ (repo uses Supabase; doc mentions D1 for billing). Use only **concepts**.

### Extracted — concepts only

| Item             | Content                                                                 | Suggested use                                                           |
| ---------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Dual-gateway** | Stripe (international) + Razorpay (India INR).                          | **Review:** If current; add to billing doc.                             |
| **Concepts**     | SKUs, payment transactions, tenant subscriptions; webhooks for billing. | **Review:** Confirm repo billing aligns; no schema copy from Canonical. |

---

## 8. DEPLOYMENT_BEST_PRACTICES.md (Canonical)

**Architecture skipped:** Pipeline diagram (Cloudflare ↔ GitHub is same idea as repo).

### Extracted — practices

| Item               | Content                                                                                                                             | Suggested use                                                                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primary deploy** | Push to main → Cloudflare builds/deploys; no Doppler/GHA required for pipeline. Frontend env in Pages; Workers secrets in Wrangler. | **Already in repo** (CLAUDE.md, DEPLOYMENT_BEST_PRACTICES). **Action:** Optional cross-check for any missing check (e.g. deployment marker, health checks). |

---

## 9. COGNITIVE_BRAIN_SPEC.md

**Architecture skipped:** Full L0–L3 and L2 subsystem layout.

### Extracted — L2 differentiator bullets (narrative)

| Item                  | Content                                                                                                                                                                                                                                                                | Suggested use                                                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Beyond basic loop** | "Decision Memory (org learns how leadership thinks), Trust Scoring Engine (controls autonomy unlock), Simulation Engine (predict before acting), Reality Drift Detection (model ≠ reality), Signal Accuracy Loop (self-improving). Result: Not an assistant. A Brain." | **Review:** If you want this as product narrative for "why L2 is different," add to portfolio or differentiators. |

---

## 10. HAPPY_PATH_CUSTOMER_SUCCESS.md

**Architecture skipped:** API paths and hook names (e.g. `useL2Insights`, `GET /api/v1/l2/insights`) — repo routes may differ.

### Extracted — journey narrative

| Item     | Content                                                                                                                                                                                                                                                                       | Suggested use                                                                                                           |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Flow** | Signup → CS world → connect CRM + Support → CS Overview (Today, at-risk, renewals) → L2 insights (nudges, suggested actions) → Playbook approve/reject → decision log → renewals view. Takeaway: "IntegrateWise suggested X, manager approved, task appears in normal tools." | **Review:** Use as Customer Success happy-path narrative for docs or sales; align API names with repo when referencing. |

---

## 11. CONTACT_FORM_GSHEETS.md

**Architecture skipped:** None (feature wiring).

### Extracted — feature

| Item     | Content                                                                                                                                                                      | Suggested use                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Flow** | Landing contact form → Gateway `POST /api/v1/public/contact` → Google Apps Script → Google Sheet. Env: `CONTACT_FORM_SCRIPT_URL`, `ALLOWED_ORIGINS`, `VITE_CONTACT_API_URL`. | **Review:** If repo has contact form and Gateway, ensure this flow (or equivalent) is documented; if not, add as optional setup. |

---

## 12. SURPRISE_REVEALED.md (Figma Make)

**Extracted:** None for product principles. Content is historical (Figma Make frontend, timeline). **Action:** Reject for strategy; keep only if you want historical context in an archive.

---

## 13. CANONICAL_OS_LAYER_MODEL.md

Same as CONSTITUTION.md (layer model + clauses). **Use CONSTITUTION extractions only;** do not re-use layer architecture.

---

## Summary: Must, Suggested, Not

**Primary reference:** **[Include or not — master table](#include-or-not--master-table)** above.

| Category           | Must                                                                                   | Suggested                                                | Not                                     |
| ------------------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------- |
| **Constitution**   | Brand colors (2), Five clauses (3), L1 mission (5)                                     | One-liner (1), P0 (4), Build Gate (6), Amendment (7)     | —                                       |
| **Dual-Context**   | CSM dilemma (9), Validation checklist (10), Mutual success bridge (11), CSM quote (12) | Core principle verify (8), Day-in-the-life (13)          | —                                       |
| **Product SKUs**   | —                                                                                      | Lead/Revenue OS (14–16) if current                       | —                                       |
| **User guide**     | —                                                                                      | Getting started, workflows, FAQ (17–19)                  | —                                       |
| **Error handling** | Golden rule (20), all behavior tables + checklist (21–28)                              | —                                                        | —                                       |
| **Monitoring**     | Health check contract (30)                                                             | Alert policies, logging (29, 31)                         | —                                       |
| **Billing**        | —                                                                                      | Dual-gateway, concepts (32–33) if current                | —                                       |
| **Other**          | —                                                                                      | L2 narrative (35), Happy Path CS (36), Contact form (37) | Deployment (34), SURPRISE_REVEALED (38) |

---

_Generated from Canonical Docs. Architecture in the current repository is unchanged._
