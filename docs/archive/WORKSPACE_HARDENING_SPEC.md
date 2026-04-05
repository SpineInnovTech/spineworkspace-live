# Workspace Hardening Specification

> Architecture v3.7 — March 16, 2026

This spec defines what "hardened" means for every IntegrateWise workspace module, the phased execution plan for achieving it, and the verification criteria that determine when a module is production-ready.

**Cursor rule:** `.cursor/rules/workspace-hardening.mdc` — applied when editing workspace components, gateway, or BFF code.

**Existing architecture docs:**

- [FULL_DATA_FLOW_SPEC.md](FULL_DATA_FLOW_SPEC.md) — Flows A/B/C, Entity 360, execution loop
- [AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md](AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md) — Think → Govern → HITL → Act → Adjust
- [FLOW_B_UNSTRUCTURED_CONTEXT_INTEGRATION.md](FLOW_B_UNSTRUCTURED_CONTEXT_INTEGRATION.md) — Flow B dual write
- [FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md](FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md) — Flow C triage + compounding

---

## 1. Definition: What "Hardened" Means

A workspace module is hardened when it satisfies eight criteria simultaneously. Missing any one means the module is not production-ready.

| #   | Criterion           | Description                                                                                                                                                                                             | Verification                                                                                          |
| --- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | **Spine-backed**    | Reads real data from the Spine via BFF projection or direct Spine API. Data arrives through Flow A/B connectors and the 8-stage pipeline. No hardcoded JSON or static mocks in production.              | Module renders real tenant data after a connector sync completes.                                     |
| 2   | **Nav-wired**       | Passes the nav checklist: (1) `workspace-config.ts` entry, (2) role-domain `modules.ts` loader, (3) `DOMAIN_CONTENT_MAP` entry. Module is routable at `/work/{moduleId}` or `/personal/{moduleId}`.     | Navigate to the route; module renders without 404 or blank screen.                                    |
| 3   | **State-complete**  | Has explicit loading, error, empty, and populated states. Error states include actionable recovery (retry button, support link). Empty states explain what to do ("Connect your CRM to see data here"). | Test each state: slow network (loading), API failure (error), no data (empty), with data (populated). |
| 4   | **Mobile-first**    | Designed for 375px → 768px → 1024px+. Touch targets 44x44px minimum. No horizontal scroll on any breakpoint.                                                                                            | Resize browser to 375px width; verify layout, touch targets, no overflow.                             |
| 5   | **Accessible**      | WCAG 2.1 AA: 4.5:1 color contrast, full keyboard navigation, aria-labels on interactive elements, focus trapping in modals, alt text on images, skip links.                                             | Run axe or Lighthouse accessibility audit; score >= 90.                                               |
| 6   | **Governed**        | Write actions (create, update, delete, trigger) flow through Think → Govern → HITL → Act. Read-only views respect RBAC (role-based access from `x-user-roles`).                                         | Perform a write action; verify it appears in HITL queue before execution.                             |
| 7   | **Tenant-scoped**   | All data queries include `tenant_id` (from `x-tenant-id` header). BFF projection uses `tenant_spine_config` to filter entity types. No cross-tenant data leakage.                                       | Log in as different tenants; verify each sees only their data.                                        |
| 8   | **Evidence-linked** | AI-generated recommendations and signals display `evidence_refs` in the Evidence Drawer. Each citation links to a Spine signal, Flow B document, or Knowledge chunk.                                    | Click an AI recommendation; verify Evidence Drawer shows source citations.                            |

---

## 2. Hardening Phases

### Phase 0: Foundation (prerequisite)

Phase 0 establishes the workspace shell and routing infrastructure. No domain module can be hardened until Phase 0 is complete.

| Item                           | Deliverable                                                                                                                                                          | Code Paths                                                             | Done When                                                                                                                           |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **0.1 Two-view model**         | Personal view (`contentDomain = "PERSONAL"`) and Work view (`domain` from onboarding + `?domain=` URL param). No third view.                                         | `AppShell.tsx`, `workspace-config.ts`, `WorkspaceShell`                | `getPersonalNavigation()` and `getWorkNavigation(domain)` both produce valid nav; `ContentRouter` renders correct content for each. |
| **0.2 Nav from tenant config** | Frontend reads `tenant_spine_config` (via BFF `getTenantConfig`) and renders nav only for allowed domains. Domains not in the config are hidden.                     | `api-client.ts` → Gateway → `services/workflow/`                       | Nav items change when tenant config changes (different domains enabled/disabled).                                                   |
| **0.3 Content routing**        | Every nav item resolves to a lazy-loaded component via `DOMAIN_CONTENT_MAP[domain][moduleId]`. No nav item leads to a blank screen.                                  | `content-router.tsx`, role-domain `modules.ts`                         | Click every nav item in every enabled domain; all render a component (even if it's a "coming soon" placeholder during hardening).   |
| **0.4 Shell and layout**       | `WorkspaceShell` renders sidebar, topbar, breadcrumbs appropriate to Personal vs Work. Loading spinner during initial data fetch. Error boundary wraps content area. | `WorkspaceShell`, `AppShell.tsx`                                       | Switch views; both render cleanly. Force an error; error boundary catches and shows recovery UI.                                    |
| **0.5 Workspace wiring**       | API client routes correctly to Gateway → BFF for: `tenant-config`, `dashboard`, `readiness`, `projection/{dept}`, `hitl/queue`.                                      | `api-client.ts`, `services/gateway/src/index.ts`, `services/workflow/` | All workspace API calls return data or graceful 204/empty responses. No 500s, no CORS errors.                                       |

### Phase A: Flagship Domain Hardening

Pick **one** domain as the flagship (REVOPS or CUSTOMER_SUCCESS). This domain is the proof that the full stack works end-to-end.

| Step                              | Deliverable                                                                                                                                                                                                   | Depends On                                                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **A.1 Connector**                 | At least one CRM connector (HubSpot or Salesforce) fully wired: OAuth auth → sync (creamy/needed/delta) → 8-stage pipeline → Spine → BFF projection for the domain.                                           | Phase 0 complete; connector code in `packages/connectors/`, `services/connector/`, `services/normalizer/`, `services/spine-v2/` |
| **A.2 Domain dashboard**          | Dashboard view reading from BFF `projection/{dept}`. Shows: key metrics (deal count, pipeline value, health score), entity list (accounts or deals), drill-down detail view per entity. All data from Spine.  | A.1 (data in Spine)                                                                                                             |
| **A.3 AI recommendation surface** | Think produces `action_proposals` for this domain's entities. HITL queue displays proposals with evidence. User can Approve/Reject. Evidence Drawer shows source citations (Spine signals, Flow B documents). | A.2 (visible entities); `services/think/`, `services/govern/`                                                                   |
| **A.4 Audit log**                 | Audit view showing: who approved/rejected what, when, with correlation_id and evidence link. Reads from Govern audit API.                                                                                     | A.3 (decisions to audit); `services/govern/` audit routes                                                                       |

**Exit criteria for Phase A:** One user can connect a CRM, see their data in the workspace, receive an AI recommendation, approve it, and see the audit trail.

### Phase B: Five Department Expansion

For each of SALES, MARKETING, FINANCE, SUPPORT, PRODUCT_ENGINEERING:

| Step    | Deliverable                                                                                                                                                                  |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B.1** | Nav checklist complete: `workspace-config.ts` + `modules.ts` + `DOMAIN_CONTENT_MAP`.                                                                                         |
| **B.2** | 1–2 real modules (not stubs): e.g., Pipeline for Sales, Campaign Overview for Marketing, Invoice Queue for Finance, Ticket Queue for Support, Release Dashboard for Product. |
| **B.3** | BFF projection for the domain returns relevant entity types from `tenant_spine_config`.                                                                                      |
| **B.4** | All four states (loading, error, empty, populated) implemented on every module.                                                                                              |

### Phase C: Seven Department Expansion

BIZOPS, SERVICE, PROCUREMENT, IT_ADMIN, LEGAL, HR, SUPPLY_CHAIN — same B.1–B.4 pattern. These are lower priority and may start with fewer modules per domain.

### Phase D: Cross-Cutting Hardening

| Item                      | Deliverable                                                                                                                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **D.1 Personal view**     | Personal modules (notes, calendar, tasks, knowledge space) backed by per-user Spine data. Not domain-scoped — user-scoped via `user_id`.                                                                              |
| **D.2 Onboarding → Work** | Onboarding output (industry + department from Schema Picker) drives: initial domain selection, recommended connectors for that domain, first Work modules to show. Getting Started wizard → first hydrated Work view. |
| **D.3 Real-time**         | WebSocket/SSE (via `stream-gateway`) for: connector sync progress indicators, HITL notification badges, signal alerts in the workspace.                                                                               |
| **D.4 Performance**       | Page load <2s on 3G; LCP <2.5s; FID <100ms; CLS <0.1. Route-level code splitting for all domain modules. Lazy-loaded images.                                                                                          |
| **D.5 Security**          | JWT validation on all Gateway routes; RBAC enforcement in BFF; RLS on Supabase tables; no secrets in frontend code; CSP headers.                                                                                      |

---

## 3. Nav Checklist (Detailed)

This checklist must be completed for every module in every domain. It is the mechanical process that ensures a module is reachable and renders correctly.

### Step 1: `workspace-config.ts`

Add the nav item to the domain's navigation function:

```typescript
{ id: 'pipeline', label: 'Pipeline', icon: TrendingUp, path: '/work/pipeline' }
```

The `id` must match the `moduleId` used in routing. The `path` must follow the pattern `/work/{id}` (Work) or `/personal/{id}` (Personal).

### Step 2: Role-domain `modules.ts`

Add a lazy loader for the module component:

```typescript
export const modules = {
  pipeline: () => import("./views/pipeline-dashboard"),
  // ...other modules
};
```

The key must match the `id` from Step 1. The import path points to the actual React component.

### Step 3: `content-router.tsx` `DOMAIN_CONTENT_MAP`

Register the module in the content map:

```typescript
DOMAIN_CONTENT_MAP["SALES"] = {
  pipeline: modules.pipeline,
  // ...other Sales modules
};
```

The domain key must match the `Domain` type from `workspace-config.ts`. The module key must match the `id` from Step 1.

### Step 4: Documentation update

If the domain's hardening status changes (e.g., from "fallback" to "partial" to "hardened"), update `docs/architecture/DESIGN_SOURCES_INTEGRATION.md` §3 to reflect the new status. This step is only triggered by status changes, not by every module addition.

---

## 4. Data Flow per Hardened Module

Every hardened module follows this data flow:

```
[Ingestion]
  Connector sync → Loader → 8-stage Pipeline → Normalizer → Spine
    (Flow A: structured records to domain tables)
    (Flow B: context_extractions + files to Spine; chunks to Knowledge)

[Read path]
  Frontend module → api-client → Gateway → BFF projection/{dept}
    → BFF reads Spine (tenant_id, entity_type filter from tenant_spine_config)
    → Returns domain-shaped projection (entities, metrics, signals)
  Frontend renders: loading → populated (or empty if no data)

[AI path]
  Think reads Entity 360 (Spine + Knowledge + Signals)
    → Produces action_proposals → persisted to actions table (pending_approval)
  Frontend HITL queue → shows proposals with evidence
  User Approve → Act executes → Spine updated → module refreshes
  User Deny → Adjust records decision_memory → Think learns

[Evidence path]
  Evidence Drawer fetches evidence_refs by action_id
    → Displays: Spine signals, Flow B document citations, Knowledge chunks
    → User can drill into source material
```

---

## 5. Module State Requirements

Every module must handle these four states:

| State         | When                                                         | What to show                                                                                                           | User action           |
| ------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | --------------------- |
| **Loading**   | Data is being fetched                                        | Skeleton or spinner; no blank screen                                                                                   | Wait (auto-resolves)  |
| **Error**     | API call failed                                              | Error message + retry button + support link                                                                            | Retry or report issue |
| **Empty**     | API returned successfully but no data for this tenant/domain | Explanatory message ("No deals yet. Connect your CRM to see pipeline data.") + CTA (connect a connector, or view docs) | Follow CTA            |
| **Populated** | Data present                                                 | Full module render with data                                                                                           | Interact with data    |

### State implementation pattern

```typescript
function ModuleView() {
  const { data, isLoading, error, refetch } = useSpineProjection(domain, entityType);

  if (isLoading) return <ModuleSkeleton />;
  if (error) return <ModuleError error={error} onRetry={refetch} />;
  if (!data?.length) return <ModuleEmpty domain={domain} entityType={entityType} />;

  return <ModuleContent data={data} />;
}
```

---

## 6. Domain Hardening Status

| Domain              | Phase | Status             | Modules                                      |
| ------------------- | ----- | ------------------ | -------------------------------------------- |
| CUSTOMER_SUCCESS    | A     | Flagship candidate | AccountHealth, RiskQueue, Renewals, Contacts |
| REVOPS              | A     | Flagship candidate | Pipeline, Forecast, Deals, Analytics         |
| SALES               | B     | Pending            | Pipeline, Deals, Activities, Quotes          |
| MARKETING           | B     | Pending            | Campaigns, Analytics, Leads                  |
| FINANCE             | B     | Pending            | InvoiceQueue, Revenue, Billing               |
| SUPPORT             | B     | Pending            | TicketQueue, Escalations, CSAT               |
| PRODUCT_ENGINEERING | B     | Pending            | ReleaseDashboard, Roadmap, Feedback          |
| BIZOPS              | C     | Pending            | OpsCommandCenter, KPIs, Workflows            |
| SERVICE             | C     | Pending            | ServiceQueue, SLA, Resources                 |
| PROCUREMENT         | C     | Pending            | PurchaseOrders, Vendors, Contracts           |
| IT_ADMIN            | C     | Pending            | SystemHealth, UserManagement, Integrations   |
| LEGAL               | C     | Pending            | ContractReview, Compliance                   |
| HR                  | C     | Pending            | Onboarding, TeamOverview                     |
| SUPPLY_CHAIN        | C     | Pending            | InventoryTracker, Shipments                  |
| PERSONAL            | D     | Pending            | Notes, Calendar, Tasks, KnowledgeSpace       |

---

## 7. BFF Projection Contract

Every hardened domain module reads data through the BFF projection endpoint. The contract:

**Request:**

```
GET /api/v1/workspace/projection/{dept}
Headers: Authorization (Bearer JWT), x-tenant-id, x-view-context (CTX_{DEPT})
```

**Response:**

```json
{
  "domain": "REVOPS",
  "entities": [
    {
      "entity_type": "opportunity",
      "entity_id": "opp-123",
      "data": { "name": "Acme Deal", "stage": "negotiation", "amount": 50000 },
      "signals": [{ "signal_key": "churn.risk", "value": 0.3 }],
      "context_count": { "emails": 5, "documents": 2 }
    }
  ],
  "metrics": {
    "total_pipeline": 250000,
    "weighted_forecast": 180000,
    "deal_count": 12
  },
  "readiness": {
    "connectors_active": 2,
    "entities_synced": 145,
    "last_sync": "2026-03-16T10:30:00Z"
  }
}
```

**BFF code:** `services/workflow/` — `DOMAIN_SPINE_CONFIG[dept]` defines `entity_types` and `priority_fields` per domain. The projection query filters Spine data by these constraints plus `tenant_id`.

---

## 8. Governance Integration

Every write action in a hardened module follows this sequence:

| Step | Component         | What Happens                                                                                                                     |
| ---- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Frontend**      | User initiates action (or views AI recommendation). Frontend calls `hitlAction` or cognitive API.                                |
| 2    | **Think**         | (For AI-initiated) Produces `action_proposal` with `evidence_refs`. Persists to `actions` table with `status: pending_approval`. |
| 3    | **Govern**        | Policy check: `POST /v1/check` with action type, user roles, priority. Returns allow/block.                                      |
| 4    | **HITL queue**    | Frontend shows pending actions via `GET /api/v1/cognitive/hitl/queue`. User sees proposal, evidence, policy state.               |
| 5    | **User decision** | Approve → system issues `x-approval-token`; Deny → records reason.                                                               |
| 6    | **Act**           | On approve: `POST /execute` with `action_id` + `approval_token`. Executes connector write-back or Spine update.                  |
| 7    | **Audit**         | Decision logged with `correlation_id`, `tenant_id`, `user_id`, `action_id`. Queryable via audit API.                             |

---

## 9. Performance Budget

| Metric                        | Target         | How to measure                  |
| ----------------------------- | -------------- | ------------------------------- |
| Page load (3G)                | <2s            | Lighthouse on throttled network |
| LCP                           | <2.5s          | Lighthouse or Web Vitals        |
| FID                           | <100ms         | Web Vitals                      |
| CLS                           | <0.1           | Lighthouse                      |
| API response (BFF projection) | <200ms p95     | Server-side timing              |
| Spine query                   | <100ms p99     | Supabase query logging          |
| Bundle size per route         | <100KB gzipped | Build analysis                  |

**Code splitting:** Every domain module is lazy-loaded via `React.lazy` or dynamic `import()`. The main bundle includes only the shell, auth, and routing logic.

---

## 10. Security Requirements

| Requirement      | Implementation                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| JWT validation   | Gateway validates `Authorization: Bearer` on every `/api/*` route                               |
| RBAC             | BFF checks `x-user-roles` header; modules render based on role permissions                      |
| Tenant isolation | Every query includes `tenant_id`; Supabase RLS enforces row-level security                      |
| Approval tokens  | `x-approval-token` required for all Act executions; tokens are single-use, time-limited         |
| CSP headers      | Gateway sets `Content-Security-Policy`; no inline scripts in production                         |
| Secrets          | No API keys or secrets in frontend code; all secrets in Cloudflare Worker environment variables |
| Audit trail      | All governance decisions logged with `correlation_id` for compliance                            |

---

## 11. Hardening Verification Checklist

Before marking a module as "hardened," verify every item:

- [ ] Module renders at its route without blank screen or 404
- [ ] Data comes from Spine via BFF projection (not static/mock)
- [ ] `tenant_id` is in every API call
- [ ] Loading skeleton shown during data fetch
- [ ] Error state with retry button shown on API failure
- [ ] Empty state with CTA shown when no data exists
- [ ] Mobile layout verified at 375px — no horizontal scroll
- [ ] Touch targets are 44x44px minimum
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] aria-labels present on interactive elements
- [ ] Color contrast meets 4.5:1 ratio
- [ ] Write actions flow through HITL queue
- [ ] Evidence citations visible for AI recommendations
- [ ] Nav checklist complete (workspace-config, modules.ts, DOMAIN_CONTENT_MAP)
- [ ] Performance: LCP <2.5s, no layout shifts
- [ ] No console errors in production mode
