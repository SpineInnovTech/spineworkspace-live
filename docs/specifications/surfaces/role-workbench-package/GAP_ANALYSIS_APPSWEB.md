# SpineWorkspace Workbench Gap Analysis: Spec vs apps/web

**Date**: 2026-08-23
**Status**: Complete

---

## Executive Summary

The `spineworkspace-live/apps/web` implementation has **substantial architectural infrastructure** already in place, including a working Projection Engine, ProjectionRouteRuntime, OODA Actions, domain views, and a projection-driven sidebar. However, several of the 16 canonical workbench sections are either missing dedicated components, implemented as placeholders/stubs, or partially implemented.

**Score: 5 of 16 sections fully implemented, 10 partially implemented, 1 missing.**

---

## Spec Overview

### 192 Views (12 roles × 16 sections)

| Role                | Sections | Views |
| ------------------- | -------- | ----- |
| Founder             | 16       | 16    |
| Sales               | 16       | 16    |
| Marketing           | 16       | 16    |
| Customer Success    | 16       | 16    |
| Support             | 16       | 16    |
| Finance             | 16       | 16    |
| Human Resources     | 16       | 16    |
| Legal               | 16       | 16    |
| Business Operations | 16       | 16    |
| Technology          | 16       | 16    |
| Project Management  | 16       | 16    |
| Personal            | 16       | 16    |

### 22 Shared Anchors

`tenant`, `workspace`, `account`, `person`, `product_service`, `commercial`, `project`, `work_item`, `objective`, `document`, `conversation`, `decision`, `signal`, `risk`, `kpi`, `approval`, `event`, `user`

### 822 Cross-View Links

Each view links to other views via shared anchors (e.g., `sales_to_cs_account`, `cs_to_support_cases`)

### 16 Canonical Sections per Role

1. Home / Role Brief
2. My Work
3. Entity Database (role-specific portfolio)
4. Entity 360 (full detail page)
5. Pipeline / Queue (board view)
6. Timeline (chronological event stream)
7. Calendar
8. Communications (email, chat, meetings, calls)
9. Documents & Knowledge
10. Signals & Risks
11. Approvals
12. Planning Canvas (editable canvas)
13. Reports & Metrics
14. Automation & Playbooks
15. Recent Work
16. Twin Detail (click-triggered context panel)

---

## Implementation Status

### ✅ FULLY IMPLEMENTED (5/16)

#### 5. Pipeline / Queue (Board View)

- **Component**: `components/workbenches/queue-workbench.tsx`
- **Route**: `app/(workspace)/queue/page.tsx`
- **Surface**: `components/projections/projection-surfaces.tsx` `BoardSurface`
- **Pipeline View**: `components/views/pipeline-view.tsx`
- **Status**: Full implementation with priority, status, Twin reasoning, linked entities

#### 7. Calendar

- **Component**: `components/workbenches/calendar-workbench.tsx`
- **Route**: `app/(workspace)/communications/calendar/page.tsx`
- **Surface**: `components/projections/projection-surfaces.tsx` `CalendarSurface`
- **Status**: Full implementation with month grid, day list, event detail panel, Twin pre-meeting briefs, linked entities

#### 8. Communications

- **Email**: `components/workbenches/email-workbench.tsx` + route
- **Chat**: `components/workbenches/chat-workbench.tsx` + route
- **Meetings**: `components/workbenches/meetings-workbench.tsx` + route
- **Calls**: `components/workbenches/calls-workbench.tsx` + route
- **Activity Feed**: `app/(workspace)/communications/activity/page.tsx`
- **Documents**: `app/(workspace)/communications/documents/page.tsx`
- **Sidebar**: `COMMUNICATIONS_GROUP` in `lib/projections.ts` with 7 items
- **Status**: All 7 communication channels implemented

#### 11. Approvals

- **Component**: `components/workbenches/approvals-workbench.tsx`
- **Route**: `app/(workspace)/approvals/page.tsx`
- **Proposal Card**: `components/context-actions/proposal-approval-card.tsx`
- **Status**: Full implementation with 5 approval types, risk levels, evidence, Twin reasoning, approve/reject/delegate

#### 16. Twin Detail (Click-Triggered Context Panel)

- **EntityContextPanel**: `components/projections/entity-context-panel.tsx`
- **ProjectionTwinPane**: `components/projections/projection-twin-pane.tsx`
- **Twin Panel in DomainViewShell**: Opens on "Ask Twin" action, right-side panel
- **CanvasSurface TwinPanelBlock**: Shows Twin context in canvas view
- **FiveZoneShell Zone 5**: Twin Panel as 300px right rail with signals, proposals, prompt chips
- **Status**: Full implementation with provenance, uncertainty, evidence, capability routing

---

### 🔶 PARTIALLY IMPLEMENTED (10/16)

#### 1. Home / Role Brief

- **Route**: `app/(workspace)/home/page.tsx` ✅
- **Component**: `components/views/home-ia-view.tsx` ✅ (generic home dashboard)
- **MISSING**: Role-specific daily briefing component (daily briefing, role context, continuity score)
- **Gap**: No role-projection-specific brief. `home-ia-view.tsx` is generic, not tailored per role.

#### 2. My Work

- **Route**: `app/(workspace)/my-work/page.tsx` ✅
- **Sidebar**: `MY_WORK_GROUP` in `lib/projections.ts` with Inbox, Tasks, Queue, Approvals, Notifications ✅
- **MISSING**: Standalone `MyWorkView` component that composes Inbox + Tasks + Queue + Approvals into unified surface
- **Gap**: Individual items exist but no unified "My Work" aggregation view.

#### 3. Entity Database (Role-Specific Portfolio)

- **Surface**: `components/projections/projection-surfaces.tsx` `TableSurface` ✅
- **Route**: Catch-all `[...view]/page.tsx` resolves entity views ✅
- **MISSING**: Dedicated `EntityDatabase` component with filterable, sortable, cross-entity-type table view
- **Gap**: Table projections exist per-entity-type, but no unified cross-entity database view.

#### 4. Entity 360 (Full Detail Page)

- **Component**: `components/views/entity360-view.tsx` ✅
- **MISSING**: Dedicated full-page `/entity/[id]` route
- **Gap**: Entity detail is rendered inline in domain view shell, not as standalone full-detail page.

#### 6. Timeline (Chronological Event Stream)

- **Entity Timeline**: EntityDetail has Timeline tab (entity-scoped) ✅
- **Canvas Timeline**: CanvasSurface shows "Business Episode Timeline" ✅
- **Operational Timeline**: `components/operational-timeline.tsx` ✅
- **MISSING**: Standalone `TimelineView` component or `/timeline` route for cross-entity chronological stream
- **Gap**: Timeline data exists but no dedicated full-page timeline view.

#### 9. Documents & Knowledge

- **Knowledge Base**: `components/views/knowledge-view.tsx` + canvas projection ✅
- **Notes**: Route: `app/(workspace)/personal/notes/page.tsx` ✅
- **Brainstorming**: Route: `app/(workspace)/personal/brainstorming/page.tsx` ✅
- **Knowledge Hub**: `components/domain-views/shared-views/knowledge-hub.tsx` ✅
- **MISSING**: Standalone `DocumentsView` component with versioning, search, management
- **Gap**: Knowledge and Notes exist but no unified Documents & Knowledge section.

#### 10. Signals & Risks

- **TwinSignalFeed**: `components/workbench/twin-signal-feed.tsx` ✅
- **Risk Matrix**: `components/domain-views/account-success/risk-matrix-view.tsx` ✅
- **MISSING**: Standalone `SignalsView` component or `/signals` route
- **Gap**: Signal data flows through TwinSignalFeed and canvas surfaces but no dedicated section.

#### 12. Planning Canvas (Editable Canvas)

- **InteractiveCanvasSurface**: `components/canvas/interactive-canvas-surface.tsx` ✅
- **CanvasSurface (static)**: `components/projections/canvas-surface.tsx` ✅
- **FiveZoneShell canvas mode**: Canvas view mode in five-zone-shell ✅
- **MISSING**: Rich content editing blocks (text, images, tables, checklists)
- **Gap**: Node-graph canvas exists with OODA actions but no true "editable planning canvas" with rich content editing (Miro/Coda-style).

#### 13. Reports & Metrics

- **Metrics View**: `components/views/metrics-view.tsx` ✅
- **Analytics Dashboard**: `components/analytics-dashboard.tsx` ✅
- **Dashboard Surfaces**: `DashboardSurface` in `projection-surfaces.tsx` ✅
- **KPI Strips**: `KpiStrip` in `canvas-surface.tsx` ✅
- **MISSING**: Role-specific dashboards are stubs ("Dashboard content coming soon")
- **Gap**: No report builder, no scheduled reporting, dashboards are placeholders.

#### 15. Recent Work

- **Route**: `app/(workspace)/recent-work/page.tsx` ✅
- **Sidebar**: `RECENT_WORK_GROUP` in `lib/projections.ts` ✅
- **MISSING**: Dedicated `RecentWorkView` component
- **Gap**: Route exists but no dedicated view component.

---

### ❌ MISSING (1/16)

#### 14. Automation & Playbooks

- **Sidebar**: Platform group has "Automation" projection ✅
- **FiveZoneShell workflows**: Workflow view mode in `five-zone-shell.tsx` with workflow list, create workflow ✅
- **MISSING**: Dedicated `AutomationView` or `PlaybooksView` component
- **MISSING**: Playbook components or routes
- **Gap**: Automation is listed as a platform projection but has no dedicated implementation beyond a placeholder workflow list.

---

## Architectural Components Status

### ✅ IMPLEMENTED

| Component                 | File                                                                    | Status            |
| ------------------------- | ----------------------------------------------------------------------- | ----------------- |
| ProjectionRouteRuntime    | `components/projections/projection-route-runtime.tsx`                   | Full              |
| loadProjectionRoute       | `lib/projection-route-loader.ts`                                        | Full              |
| ActiveContextBundle       | Fetched via `/api/v1/context:fetch`                                     | Full              |
| Authority validation      | `authorityMatches()` in projection-route-loader                         | Full              |
| DomainViewShell           | `components/projections/domain-view-shell.tsx`                          | Full (1209 lines) |
| ContextActionSlot         | `components/context-actions/context-action-slot.tsx`                    | Full              |
| decideContextActions      | Full governance decision logic                                          | Full              |
| OODA Buttons              | `components/workbench/ooda-buttons.tsx`                                 | All 4             |
| Store in Spine            | `store-spine-modal.tsx`                                                 | Full              |
| Ask your Twin             | Canvas inline + domain-view-shell                                       | Full              |
| Assign your Twin          | Canvas inline + assignment panel                                        | Full              |
| Approve Twin's Action     | `proposal-approval-card.tsx`                                            | Full              |
| Projection-driven sidebar | `components/sidebar.tsx` with `visibleProjectionGroups(CURRENT_VIEWER)` | Full              |
| 12 departments            | `lib/platform/departments.ts` + `workbench-router.tsx`                  | Full              |
| 20 business domains       | `lib/projection-registry/work/` with 20+ files                          | Full              |
| Projection registry       | `lib/projection-registry/` with 30+ files                               | Full              |
| View bindings             | `view-bindings.ts` maps donor views to runtime adapters                 | Full              |
| Domain work registries    | 20+ files under `work/`                                                 | Full              |
| Complete manifest         | `complete-manifest.ts`                                                  | Full              |

### 🔶 PARTIAL

| Component               | File                 | Gap                                                                                                                       |
| ----------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Dynamic role resolution | `lib/projections.ts` | `CURRENT_VIEWER` hardcoded to `{ role: "founder", department: "operations" }` — not dynamically resolved per-user session |

---

## Critical Gaps

### 1. Dynamic Role Resolution

- **Current**: `CURRENT_VIEWER` in `lib/projections.ts` is hardcoded
- **Required**: Per-user session role resolution from Gateway
- **Impact**: Sidebar filters correctly but only for hardcoded viewer

### 2. 192 Views Registered

- **Current**: Projection registry in `lib/projection-registry/` has extensive domain work files
- **Required**: All 192 views wired to renderable components
- **Gap**: Actual count of registered views and whether all 192 are wired cannot be confirmed without full registry audit

### 3. 822 Link Rules

- **Current**: No evidence of a link rules engine in the frontend
- **Required**: Server-side (Gateway) concern
- **Gap**: Link resolution must be handled at the Gateway level

### 4. All Dashboards Are Stubs

- **Current**: 8 role-specific dashboards in `components/workbench/dashboards.tsx` all show "Dashboard content coming soon"
- **Required**: Role-specific dashboard implementations

### 5. L1/L2/L4/L7 in Code

- **Current**: `components/l1/` directory exists
- **Required**: Legacy layer references should be removed per AGENTS.md stale concepts section

---

## What Exceeds or Meets Spec

- **Projection Engine architecture**: Production-grade with Gateway integration, authority validation, and ActiveContextBundle
- **OODA Actions**: Fully implemented across multiple surfaces (workbench footer, canvas nodes, context action slots, domain view shell)
- **Twin Detail panel**: Provenance, uncertainty, evidence, and capability routing
- **Approvals Workbench**: Governance-aware approval cards (5 approval types, risk levels, evidence)
- **Calendar Workbench**: AI-generated pre-meeting briefs and linked entities
- **All 7 Communication channels**: Dedicated workbenches
- **Interactive Canvas**: SSE streaming, node types, zoom/pan, inline OODA buttons
- **ContextActionSlot governance**: Enforces ActiveContextBundle matching before allowing actions
- **Projection-driven sidebar**: Role-based filtering architecture

---

## Next Steps

1. **Resolve dynamic role resolution** — Wire `CURRENT_VIEWER` to Gateway auth/session
2. **Build missing components**:
   - `RoleBriefView` — role-specific daily briefing
   - `MyWorkView` — unified cross-cutting work surface
   - `EntityDatabaseView` — cross-entity-type filterable table
   - `Entity360Page` — dedicated full-page route
   - `TimelineView` — standalone cross-entity timeline
   - `DocumentsKnowledgeView` — unified doc management
   - `SignalsRisksView` — standalone signals section
   - `PlanningCanvasView` — rich content editing canvas
   - `ReportsMetricsView` — report builder + scheduled reporting
   - `AutomationPlaybooksView` — automation + playbook components
   - `RecentWorkView` — dedicated recent work view
3. **Complete dashboard implementations** — Replace stubs with role-specific dashboards
4. **Clean up L1/L2/L4/L7 references** — Remove legacy layer directory
5. **Full registry audit** — Verify all 192 views are wired to renderable components

---

## References

- **Master xlsx**: `SpineWorkspace_Definitive_Role_Workbench_Mapping_Master.xlsx`
- **v2.0 Schema**: `SpineWorkspace_Tenant_Linked_Views_v2.0/SpineWorkspace_Tenant_Linked_Views_Schema_v2.0.xlsx`
- **v1.0 Schema**: `SpineWorkspace_Tenant_Linked_Views_Schema_v1.0.xlsx`
- **apps/web**: `/Users/nirmal/Github/spineworkspace-live/apps/web/`
