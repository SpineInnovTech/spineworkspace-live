# Implementation Roadmap — Docs to Code

> Maps ENGINEERING_COPILOT, USER_JOURNEY_COPILOT, and DESIGN_SOURCES_INTEGRATION to concrete implementation tasks and file paths. Use this to trace "docs → implementation."

## Source docs

| Doc | Purpose |
|-----|--------|
| `ENGINEERING_COPILOT.md` | Invariants, next-phase priorities (fallback domains, flagship Work, real flows, governance UI, onboarding). |
| `USER_JOURNEY_COPILOT.md` | Department journeys: entry → first value → loop → governance; view/domain/flows. |
| `DESIGN_SOURCES_INTEGRATION.md` | View model §1–4, per-domain status (domain-specific vs fallback), design sources, L1 map. |

---

## 1. Upgrade fallback domains (ENGINEERING_COPILOT §1)

**Doc:** First 1–2 real modules per fallback domain; wire via nav checklist; update DESIGN_SOURCES when status changes.

| Domain | Task | Files |
|--------|------|--------|
| FINANCE | Invoice Approvals | ✅ `domains/finance/invoice-approvals-view.tsx`, `role-domain/finance/modules.ts`, content-router FINANCE, workspace-config, MODULE_PATH_MAP |
| PRODUCT_ENGINEERING | Incident Queue | ✅ `domains/product-engineering/incident-queue-view.tsx`, `role-domain/product-engineering/modules.ts`, content-router, workspace-config |
| BIZOPS | Ops Command Center | ✅ `domains/bizops/ops-command-center-view.tsx`, `role-domain/bizops/modules.ts`, content-router BIZOPS, workspace-config, MODULE_PATH_MAP |
| SERVICE | SLA Dashboard | ✅ `domains/service/sla-dashboard-view.tsx`, `role-domain/service/modules.ts`, content-router SERVICE, workspace-config, MODULE_PATH_MAP |
| PROCUREMENT | Renewals | ✅ `domains/procurement/renewals-view.tsx`, `role-domain/procurement/modules.ts`, content-router PROCUREMENT, workspace-config, MODULE_PATH_MAP |
| STUDENT_TEACHER | At-risk students | ✅ `domains/student-teacher/at-risk-view.tsx`, `role-domain/student-teacher/modules.ts`, content-router STUDENT_TEACHER, workspace-config, MODULE_PATH_MAP |

**Checklist per module:** `workspace-config.ts` nav → `role-domain/<domain>/modules.ts` loader → `content-router.tsx` DOMAIN_CONTENT_MAP → optional MODULE_PATH_MAP / ICON_MAP.

---

## 2. Flagship Work + approval flow (ENGINEERING_COPILOT §2, USER_JOURNEY)

**Doc:** REVOPS/CUSTOMER_SUCCESS end-to-end; AI recommendation → review surface → Approve/Reject with audit.

| Task | Files |
|------|--------|
| REVOPS Pending review (approval queue) | ✅ `domains/revops/pending-review-view.tsx` (wraps PendingApprovalsCard + ApprovalModal), `role-domain/revops/modules.ts`, content-router REVOPS, workspace-config REVOPS nav |
| Audit log view (who, what, when, evidence) | `views/AuditLogsView.tsx` or `admin/pages/audit-page.tsx` — wire into Work for at least one domain or shared "Audit" nav |
| Govern service → persist decisions | `services/govern/` — ensure audit entries queryable by frontend |

---

## 3. Real flows (ENGINEERING_COPILOT §3)

**Doc:** One CRM path (auth→sync→spine→Work) + health UI; one doc type (PDF) ingest→Knowledge; AI summaries→spine→Work.

| Flow | Task | Files |
|------|------|--------|
| Flow A (connectors) | HubSpot/Salesforce full sync → spine entities | `packages/connectors/src/crm/hubspot.ts`, `services/connector/`, normalizer, spine-v2 |
| Flow A | Connector health UI (last sync, errors, reauth) | `apps/web/src/components/connectors/` or integrations hub |
| Flow B | PDF upload → extract → normalize → Knowledge | `services/loader/`, normalizer, pipeline; Personal Knowledge Hub or Work analytics |
| Flow C | AI summaries/signals → spine → Work | `services/knowledge/`, `services/think/`; Work "AI Insights" panel or in-line |

---

## 4. Governance UI (ENGINEERING_COPILOT §4, USER_JOURNEY)

**Doc:** Approval queues in Work; Pending/Approved/Rejected; role/domain routing; audit log view.

| Task | Files |
|------|--------|
| Approval queue in Work (REVOPS, then others) | ✅ REVOPS pending-review-view (see §2) |
| Audit log view | Wire `AuditLogsView` or audit-page into Work nav for REVOPS/FINANCE or shared |
| Role/domain routing for recommendations | Backend: `services/govern/`; frontend: filter by domain in approval views |

---

## 5. Onboarding drives Work (ENGINEERING_COPILOT §5, USER_JOURNEY)

**Doc:** Domain → recommended connectors; initial Work modules; Getting Started → hydrated Work view.

| Task | Files |
|------|--------|
| Recommended connectors by domain | ✅ `onboarding-flow-new.tsx` connect step: use `getDomainConfig(selectedDomain).connectors` to show "Recommended for [domain]" and "Recommended" badge on matching options |
| First Work modules per domain | Already defined in workspace-config workNavigation; ensure post-onboarding lands on domain default path (e.g. /work/dashboard or /work/revenue) |
| Getting Started checklist → hydrated view | Loader phase / hydration: ensure first load fetches domain-relevant data and shows non-empty dashboard |

---

## 6. User journey alignment (USER_JOURNEY_COPILOT)

**Doc:** Each department journey specifies entry, first value, loop, governance. Implementation = modules that exist for each step.

| Department | Key implementation pieces |
|------------|---------------------------|
| REVOPS | Dashboard (✅), Pipeline/Forecast views (✅), Pending review (✅ when added), audit (link from Work) |
| CUSTOMER_SUCCESS | Health, accounts, tasks (✅), CS approval queue (reuse approval view for CS domain) |
| SALES | Pipeline, deals (✅), deal drill-down with AI next steps, approval for outreach |
| MARKETING | Campaigns, attribution (✅), approval queue for budget/channel |
| PRODUCT_ENGINEERING | Roadmap, bugs, sprints (✅), Incident Queue (✅ when added), governance for reprioritization |
| FINANCE | Dashboard, Invoice Approvals (✅), approval for budget/terms, audit |
| Others | Fallback modules + first real module per roadmap §1 |

---

## 7. L2 Cognitive Layer (read/write over spine)

**Contract:** One interface for all views — Read: “Given user + domain + view, what to show?” Write: “Given event or decision, update context, insights, audit.”

| Item | Status | Location |
|------|--------|----------|
| L2 client API | ✅ | `apps/web/src/lib/l2-client.ts` — getInsights, getRecommendations, listDecisions, decideOnRecommendation, getEntities, getContextFor, recordEvent |
| L2 stub backend | ✅ | `services/l2/src/index.ts` — GET /api/v1/l2/insights, /recommendations, POST .../decision, /events; gateway route /api/v1/l2 → L2 |
| useL2 hooks | ✅ | `apps/web/src/hooks/use-l2.ts` — useL2Insights, useL2Recommendations, useL2Decisions, useL2Decide |
| REVOPS Pending review | ✅ | Uses L2 recommendations + decideOnRecommendation; fallback to mock when empty |
| REVOPS Decision log | ✅ | New module `decision-log-view.tsx`, nav “Decision log”, listDecisions(REVOPS, "decision-log") |
| PRODUCT_ENGINEERING Incident Queue | ✅ | useL2Insights; “AI Insights” sidebar when insights.length > 0 |
| Other primary Work views | ✅ | BIZOPS ops-command-center, SERVICE sla-dashboard, PROCUREMENT renewals, STUDENT_TEACHER at-risk, FINANCE invoice-approvals — minimal useL2Insights + useL2Recommendations (wired, render when backend returns data) |

**Next (backend):** Materialize insights for one more domain (e.g. SERVICE SLA risks). Flow A/B/C → recordEvent → L2.

---

## Status summary

- **Done:** Finance Invoice Approvals; REVOPS dashboard + revops-views; fallback domain wiring; 12 domain first modules wired.
- **Done this pass:** L2 client + stub Worker + gateway route; useL2 hooks; pending-review + decision-log + incident-queue L2-wired; all primary Work views thin L2 adapter.
- **Done (quick wins):** QueryClientProvider in AppShell; L2 in deploy-workers.yml; IT_ADMIN audit-logs → ITAuditLogsView; Personal Today useL2Insights.
- **Done (reach pass):** Gateway deploy unblocked; L2 demo flow; "Suggested by IntegrateWise" card; useL2DismissInsight hook.
- **Done (backend strengthen):** L2 recommendations with 2 demo recs; POST decision persists (KV or in-memory); decision log shows approved/rejected; accelerator routes (health-score, churn-prediction) in think; gateway rewrite for /intelligence/accelerator/*.
- **Next:** L2 KV persistence (optional); audit log in Work (REVOPS/FINANCE); Flow A/B/C → L2 events.
- **Backlog:** Full Flow A/B/C; connector health UI.
