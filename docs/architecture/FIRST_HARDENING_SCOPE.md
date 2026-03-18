# First hardening — precise scope and sequence

Single reference for the **exact** order of first hardening. **Prerequisite: the Workspace (L1) must be robust first** — two-view model, nav from tenant config, content routing, shell, wiring. Only then does domain hardening (5 deps → 12) and the business sequence below run. Workspace hardening expands **from 5 departments (Partial) to 12** after the workspace layer is solid.

**See also:** [CONSOLIDATED_HARDENING_PLAN.md](CONSOLIDATED_HARDENING_PLAN.md) (Phase 0 first) | [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) § First hardening | [MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md](MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md) §5 | [WIRING_ROADMAP.md](WIRING_ROADMAP.md) | [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md).

---

## Sequence (four milestones — after workspace is robust)

| Order | Milestone                                                    | Scope                                                                                                                                                                                                                      | Outcome                                                  |
| ----- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **1** | **MuleSoft Account Success**                                 | Deepest first. CS domain (CUSTOMER_SUCCESS), Account Success shell (6 sections, 18 views), MuleSoft spine (`cs.*`). One full flow: onboarding → workspace → Account Success → AI recommendation → review → action → audit. | Flagship "MuleSoft Account Success Excellence" complete. |
| **2** | **IntegrateWise Business Ops**                               | Run IntegrateWise's own business **completely** on the IntegrateWise platform. Dogfooding tenants (`integratewise-business`, integratewise-ai-workspace-temp); 12 departments × spine; all ops on-platform.                | Platform proven by own operations.                       |
| **3** | **Automotive industry expansion**                            | Add Automotive vertical: industry schema (Vehicle, VIN, warranty, parts), canonical fields, connectors; Loader/Normalizer entity types; Spine and Depth Matrix extended for Automotive.                                    | Automotive-ready for next customer.                      |
| **4** | **SGA Automobiles, Coimbatore — Business Owners — Complete** | First named customer: **SGA Automobiles, Coimbatore**. Persona: **Business Owners**. Complete experience: onboarding, workspace, Automotive + relevant departments, governance, audit.                                     | First external Automotive customer live.                 |

---

## Workspace: robust first, then from 5 departments to 12

- **First:** Make the **Workspace (L1) robust** — two-view model (Personal + Work), nav from tenant config, content routing for all in-scope routes, shell/layout stable, BFF/tenant-config wiring. See [CONSOLIDATED_HARDENING_PLAN.md](CONSOLIDATED_HARDENING_PLAN.md) Phase 0.
- **Then (5 with Partial status):** Sales, Marketing, RevOps, Customer Success, Finance. Each needs completion to "real data end-to-end" per nav checklist.
- **Remaining (7 Stub):** Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops. Harden with same checklist: nav, role-domain modules, content router, connectors/pipeline, governance UI.
- **Nav checklist per department:** (1) workspace-config / nav, (2) role-domain modules.ts (or equivalent), (3) Content router / L1ModuleContent, (4) Connectors + pipeline entity types, (5) THINK → GOVERN → HITL → ACT + audit.

Status per department: [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) §1.
