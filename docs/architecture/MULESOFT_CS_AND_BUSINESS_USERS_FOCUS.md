# MuleSoft Customer Success & Business Users — Primary Focus

**Purpose:** Define IntegrateWise OS’s primary focus as **MuleSoft Customer Success** and **Business Users’ dashboards**, and the path to extend that excellence to the full CSM and TAM markets.

---

## 1. Primary focus

- **Primary:** **MuleSoft Customer Success** and **Business Users’ dashboards** are the main focus.
- **Audience:** Customer Success Managers (CSMs), Account Success, and business users who need account health, value streams, initiatives, risks, and AI-driven insights — especially in MuleSoft / integration-led engagements.
- **Outcome:** A flagship “MuleSoft Customer Success Excellence” experience: one full path from onboarding → workspace → Account Success shell (Executive, Core, Strategy, Capabilities, Operations, Risk & Insights) with real data, AI recommendations, and governance.

---

## 2. Why MuleSoft CS + Business Users first

- **Differentiation:** Deep integration + CS + business metrics (revenue, pipeline, health, value streams, API portfolio) in one place.
- **Schema and spine:** MuleSoft Account Success spine (`cs.*`, `DOMAIN_SPINE_CONFIG.CUSTOMER_SUCCESS`) and CSM table registry are already defined; the Account Success shell and 18 views are the target UX.
- **Product screenshots:** The current product (e.g. Strategic Hub, Metrics Dashboard, CRM, Marketing, Sales Hub, Clients, Tasks, Knowledge Hub) shows a strong business-user sidebar; aligning that with the **Account Success Deep Dive** (6 sections, 18 views) completes the CS/Business User story.
- **Concrete metrics:** Dashboards already reference “MuleSoft projects driving 60% of revenue,” HealthPlus-style opportunities, and AI Business Insights — directly supporting this focus.

---

## 3. Extending to full CSM and TAM markets

- **Same excellence model:** The same “MuleSoft Customer Success Excellence” experience (nav, schema, dashboards, AI insights, governance) is the **template** to extend to:
  - **Full CSM market:** Any customer-success-led engagement (not only MuleSoft); same Account Success shell, configurable by connector/vertical.
  - **TAM (Technical Account Management) market:** Same spine and shell, with emphasis on platform health, API portfolio, value streams, and technical risk — already covered by the current Capabilities/Operations/Risk sections.
- **Single source of truth:** Spine remains the single source of truth; all backend and L2 (Think, Govern, Act) operate on Spine-shaped data only. Entity 360, THINK, GOVERN, HITL, ACT add value when they act on Spine only.
- **Implementation order:** (1) Nail MuleSoft CS + Business Users’ dashboards and one end-to-end flow (recommendation → review → action → audit). (2) Generalize domain/connector configuration so the same shell and schema pattern serve other CSM/TAM segments without re-architecting.

---

## 4. References

| Reference                                                              | Content                                                                                                               |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [BUSINESS_USER_NAV_AND_SCHEMA.md](BUSINESS_USER_NAV_AND_SCHEMA.md)     | Business User nav (main app + Account Success Deep Dive), robust schema (CUSTOMER_SUCCESS, cs.\*, CSM_TABLE_REGISTRY) |
| [MULESOFT_ACCOUNT_SUCCESS_SPINE.md](MULESOFT_ACCOUNT_SUCCESS_SPINE.md) | MuleSoft Account Success spine (cs.\* tables, migrations)                                                             |
| `apps/web/.../account-success/shell.tsx`                               | Account Success shell: 6 sections, 18 views                                                                           |
| `services/workflow/src/index.ts`                                       | `DOMAIN_SPINE_CONFIG.CUSTOMER_SUCCESS` (18 entity types, priority_fields)                                             |
| [ENGINEERING_COPILOT.md](ENGINEERING_COPILOT.md)                       | Next-phase priorities: flagship Work experience, real flows, governance UI, onboarding → Work                         |
| [FIRST_HARDENING_SCOPE.md](FIRST_HARDENING_SCOPE.md)                   | First hardening order: MuleSoft Account Success → IntegrateWise Business Ops → Automotive → SGA Automobiles           |

---

## 5. First hardening order

First hardening is executed in this order:

1. **MuleSoft Account Success** (deepest first) — Account Success shell + MuleSoft spine + one end-to-end flow. Nail this before broadening.
2. **IntegrateWise Business Ops** — Run IntegrateWise's business completely on the platform (dogfooding; 12 departments, full spine).
3. **Automotive industry expansion** — Industry schema (Vehicle, VIN, warranty, parts), connectors, entity types; Spine/Depth Matrix for Automotive.
4. **SGA Automobiles, Coimbatore — Business Owners — Complete** — First external customer: SGA Automobiles, Coimbatore; Business Owners persona; complete experience (onboarding, workspace, Automotive + departments, governance, audit).

See [FIRST_HARDENING_SCOPE.md](FIRST_HARDENING_SCOPE.md) and [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) § First hardening.

---

_Last updated: March 2026._
