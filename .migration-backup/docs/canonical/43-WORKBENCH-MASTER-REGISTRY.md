# 43 — Workbench Master Registry

**Class:** Downstream implementation specification (structure and rules) + generated alignment appendix
(rows and status). The appendix is stamped with the commit it describes and is void without it.
**Date:** 2026-11-15 · **Describes commit:** `106d59ad83ae0f0ab76067d39735e8ef80e134bd` (`dev`)
**Governing decisions:** ADR-2026-11-13-05, ADR-2026-11-13-01, ADR-2026-11-05-01, ADR-2026-11-15-02 (PROPOSED)
**Generated appendix:** [`registry/workbench-master-registry.generated.md`](registry/workbench-master-registry.generated.md)
and [`.json`](registry/workbench-master-registry.generated.json) — regenerate with
`pnpm exec tsx scripts/docs/generate-workbench-master-registry.ts`.

> Every documented Workbench area, domain, role, super-role, view, action and capability has a row here or
> in the appendix. A view that exists only in a specification is listed as **Missing**; it is never dropped.

---

## 1. Traceability chain

```text
Organization → Domain → Role → Super-role → Responsibility → View → Component → Projection
→ Data Contract → Action → Capability → Permission → Entitlement → Twin Context → Implementation Status
```

| Link                  | Authoritative source                                                                | Registry column                                    | Coverage today                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Organization          | Tenant / workspace (One Access); `OrganizationOperatingProfile` (ADR-2026-10-24-01) | implicit (tenant-scoped)                           | Not Assessed                                                                                                                            |
| Domain                | Business domain (`45-` §2) → shell id (`CANONICAL_DOMAIN_SHELL_IDS`)                | `businessDomain`, `shellId`                        | Verified (shells); taxonomy Proposed (D-01)                                                                                             |
| Role                  | `roles.ts`, `RoleProjectionContract`                                                | `roles`                                            | Partial (G-45, G-46)                                                                                                                    |
| Super-role            | `SuperRoleComposition` (`45-` §5)                                                   | —                                                  | Missing (G-52)                                                                                                                          |
| Responsibility        | Role contract `primaryDomains` + manifest `workTypes`                               | —                                                  | Missing beyond 3 fixtures (G-45)                                                                                                        |
| View                  | `DOMAIN_SHELL_WORK_MENUS`, `SHARED_SHELL_NAV`, Twin facets                          | `tier`, `viewId`, `label`, `route`                 | Verified (registration)                                                                                                                 |
| Component             | `runtimeDomainViewMap` (`apps/web/components/l1/domain-view-runtime-registry.tsx`)  | `component`                                        | Partial (203 of 416 views have a dedicated L1 component)                                                                                |
| Projection            | `PROJECTION_REGISTRY` `ViewManifest.kind`                                           | `projectionKind`                                   | Partial (192 of 416)                                                                                                                    |
| Data contract         | `ViewManifest.entity`, `fields`                                                     | `dataContract`                                     | Partial (192 of 416)                                                                                                                    |
| Action                | `ViewManifest.actions`                                                              | `actions`                                          | Partial — no view action declares `requiresApproval` (0 of all manifests); approval is enforced in Governance, not declared on the view |
| Capability            | Canvas `capabilityIds`, manifest `capabilityRefs`, role `mcpCapabilities`           | `capabilities`                                     | Partial                                                                                                                                 |
| Permission            | One Access authority boundary (`ProjectionCompositionAuthority`)                    | —                                                  | Not Assessed (runtime)                                                                                                                  |
| Entitlement           | `requiredEntitlements` on views/bindings (`projection-profile-resolver.ts`)         | —                                                  | Partial (`47-`)                                                                                                                         |
| Twin context          | Shell `twin.coordinator` + agents; manifest `agents`                                | `twinContext`                                      | Partial — coordinator names conflict with one-Twin rule (C-05, G-48)                                                                    |
| Implementation status | This document                                                                       | `iaRegistration`, `componentWiring`, `runtimeData` | —                                                                                                                                       |

## 2. Status vocabulary

| Status           | Meaning in this registry                                                                                                   | Evidence required            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| **Verified**     | The claim is proven by code plus a test, or by a route file, at the stamped commit                                         | File path (and test) cited   |
| **Partial**      | Some layers exist (manifest and/or dedicated component) but data binding or a required layer is unproven                   | Paths of the existing layers |
| **Disconnected** | Registered and routable but nothing behind it except the blank-first shell, or a key that does not resolve without aliases | Path of the registration     |
| **Missing**      | Required by an approved specification or founder instruction; no registration in code                                      | Source of the requirement    |
| **Deprecated**   | Retained for compatibility; not a target                                                                                   | Superseding decision         |
| **Not Assessed** | Not inspected in this pass (for example, any runtime data binding)                                                         | —                            |

These describe documentation claims. Release decisions still use `docs/TRACEABILITY.md` (Proven,
Integrated, Release-ready, …). Nothing here is "done" or "live".

## 3. Summary (generated at the stamped commit)

| Measure                                                 |                                   Count |
| ------------------------------------------------------- | --------------------------------------: |
| Domain shells                                           |                                      13 |
| Domain views (My Work + My Team + My Organization)      |                     416 (298 + 65 + 53) |
| Domain canvases                                         |                             65 (5 × 13) |
| Shared canvas blueprints                                |                                      12 |
| Workbench modes                                         |                                       8 |
| Shared Human Workbench shell items (`SHARED_SHELL_NAV`) | 68 (route file present for every group) |
| Twin facets                                             |                                      17 |
| Code roles                                              |                                      12 |
| Projection manifests                                    |                                      27 |
| Domain views — wiring Partial / Disconnected            |                               228 / 188 |
| Domain views — runtime data                             |                        416 Not Assessed |

### 3.1 Per domain shell

| Shell                       |   Views | Dedicated L1 | Manifest view | Partial | Disconnected |
| --------------------------- | ------: | -----------: | ------------: | ------: | -----------: |
| `account-success`           |      33 |           29 |            30 |      30 |            3 |
| `technical-account-success` |      32 |           21 |            21 |      21 |           11 |
| `sales`                     |      33 |           22 |            15 |      22 |           11 |
| `revops`                    |      31 |           12 |             8 |      12 |           19 |
| `marketing`                 |      32 |           15 |            22 |      22 |           10 |
| `content`                   |      31 |            5 |             9 |       9 |           22 |
| `service`                   |      31 |           15 |             8 |      15 |           16 |
| `support`                   |      31 |           16 |            17 |      17 |           14 |
| `productengineering`        |      34 |           26 |            13 |      26 |            8 |
| `finance`                   |      32 |           19 |            20 |      20 |           12 |
| `humanresources`            |      31 |            6 |             8 |      10 |           21 |
| `legal`                     |      31 |            6 |             6 |       7 |           24 |
| `founderops`                |      34 |           11 |            15 |      17 |           17 |
| **Total**                   | **416** |      **203** |       **192** | **228** |      **188** |

Account Success has the deepest wiring (30 of 33 Partial), consistent with its first-priority status.
Legal, Human Resources and Content are the thinnest.

## 4. Human Workbench registry

Shared areas. Domain views are in the appendix. Routes are relative to `apps/web/app`.

| Area                  | View                                                                                                      | Route / source                                                                | IA registration                            | Component / runtime    |
| --------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------ | ---------------------- |
| Orientation           | Home (Daily Brief)                                                                                        | `workspace/home`                                                              | Verified                                   | Partial / Not Assessed |
| Orientation           | Today                                                                                                     | (Home section)                                                                | Missing as a view (G-50)                   | —                      |
| Orientation           | My Work                                                                                                   | `workspace/my-work`                                                           | Verified                                   | Not Assessed           |
| Orientation           | Inbox, Tasks, My Queue, Approvals, Notifications, Recent Work, Favorites                                  | `workspace/{inbox,tasks,queue,approvals,notifications,recent-work,favorites}` | Verified (7 routes)                        | Not Assessed           |
| Communications        | Activity Feed, Email, Calendar, Meetings, Chat, Calls, Documents Shared                                   | `workspace/communications/*`                                                  | Verified (7 routes)                        | Not Assessed           |
| Personal              | Notes, Knowledge Base, Brainstorming, Activity                                                            | `workspace/personal/*`                                                        | Verified (4 routes)                        | Not Assessed           |
| Personal              | Saved Views                                                                                               | `workspace/personal/bookmarks`                                                | Partial                                    | Not Assessed           |
| Organizational Memory | Knowledge, Decisions, Policies, Processes, Meeting Memory, Documents, Work History, Continuity            | `orgmemory` manifest (20 views); internal host only                           | Missing in shell (G-50)                    | Disconnected           |
| Work state lens       | Active, Waiting, Needs Approval, Delegated, Blocked, Completed                                            | `WorkStatus`, `HandoffState`                                                  | Partial (no lens surface)                  | Not Assessed           |
| Work state lens       | Needs Decision, Escalated                                                                                 | —                                                                             | Missing (G-50)                             | —                      |
| Business Domains      | 13 shells, 416 views, 65 canvases                                                                         | `workspace/work/[...view]`                                                    | Verified                                   | Appendix               |
| Work Surfaces         | Application Mode (`workbench`), Table, Canvas, Documents, Graph, Analytics, Automations, Twin             | `WORKBENCH_MODES`                                                             | Verified                                   | Not Assessed           |
| Work Surfaces         | Boards, Timelines, Entity views, Workflow views, Document/Knowledge views                                 | `ViewKind` = table, board, calendar, dashboard, canvas, feed                  | Partial — no `timeline` or `workflow` kind | Not Assessed           |
| Canvas                | 12 shared blueprints                                                                                      | `SHARED_BLANK_CANVAS_BLUEPRINTS`                                              | Verified                                   | Not Assessed           |
| Platform              | Integrations Manager, Connector Marketplace, Activation Hub, Capability Manager, Pipelines, Observability | `workspace/platform` → `apps/platform`                                        | Verified                                   | Not Assessed           |
| Administration        | Organizations, Users, Roles, Permissions, Audit, Billing, Deployments, Security                           | `admin` (tenant admin)                                                        | Verified                                   | Not Assessed           |
| Profile / Settings    | 9 profile + 9 settings items                                                                              | `workspace/profile`, `workspace/settings`                                     | Verified                                   | Not Assessed           |

Archive role-workbook section grammar (16 sections per role: Home / Role Brief, My Work, Primary-Entity
Portfolio, Entity 360, Pipeline / Queue, Timeline, Calendar, Communications, Documents & Knowledge,
Signals & Risks, Approvals, Planning Canvas, Reports & Metrics, Automation & Playbooks, Recent Work, Twin
Detail) is covered by the shell plus each domain's views, except **Timeline** (no `timeline` view kind)
and **Twin Detail** as a click-triggered panel (Not Assessed).

## 5. AI Workbench / Twin registry

| Operating area          | Leaves                                                                                  | Code anchor                                                                                         | Status                            |
| ----------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------- |
| Twin Home               | Brief, delegation model, work link                                                      | `apps/platform/app/(shell)/intelligence/twin/page.tsx` (+ test)                                     | Partial                           |
| Current Work            | Active, Assigned, Waiting, Escalations                                                  | facet `workflows`                                                                                   | Partial; Escalations Missing      |
| Context and Continuity  | Active context, related entities, memory, communications, decisions, policies, evidence | facets `knowledge`, `memory`, `continuity`, `connected`                                             | Partial                           |
| Goals and Priorities    | Goals, KPIs                                                                             | `TwinGoal`                                                                                          | Partial                           |
| Reasoning / OODA        | Intent, orientation, plan, alternatives, recommendation                                 | facet `proposals`                                                                                   | Missing as surface (G-49)         |
| Work Allocation         | Human, Twin, coworker, domain/specialist agent, workflow, system                        | facet `handoff`, `HandoffState`                                                                     | Partial                           |
| Agent Work              | Delegated, in progress, blocked, completed, failed                                      | facet `agents`, `/intelligence/twin/agents`                                                         | Partial                           |
| Capability Execution    | Capability, tool binding, MCP, API, workflow, pipeline, ADK                             | facets `capability`, `mcp`, `workflows`, `automation`, `skills`, `plugins`, `api-keys`, `ai-models` | Partial                           |
| Communication           | User chat, Slack, email, approval request, agent communication                          | facet `handoff`; PR #810 (open)                                                                     | Partial                           |
| Evidence / Results      | Evidence, receipts, results, errors, reconciliation                                     | facet `executions`                                                                                  | Partial                           |
| Exceptions and Recovery | Missing context, ambiguous outcome, policy block, approval required, escalation         | facet `governance`                                                                                  | Missing as grouped surface (G-49) |

All 17 facets (`agents`, `ai-models`, `knowledge`, `connected`, `mcp`, `workflows`, `automation`,
`memory`, `continuity`, `capability`, `governance`, `api-keys`, `skills`, `plugins`, `proposals`,
`executions`, `handoff`) are registered (Verified) and each maps to at least one operating area above.
Legacy tabs (`openwebui-chat`, `sessions-projects`, `active-work`, `agent-fleet`, `plans-goals`,
`host-estate`, `artifacts-canvas`, `memory-continuity`, `capabilities-mcp`) are **Deprecated** aliases
mapped by `LEGACY_TAB_TO_CANONICAL_FACET`.

**Twin naming (C-05):** shell coordinators "Account Twin", "Technical Twin", … and manifest agent labels
"Sales Twin", "Finance Twin", … (20 distinct labels; every one of the 27 manifests carries one) are Spine Agent coordinators. Target
labels: "`<Domain>` Coordinator". Until renamed, they are recorded here as **Deprecated naming**, not as
additional Twins.

## 6. Developer Studio, Console and Adaptive registry

| Capability                           | Surface                                              | Status                                                | Owner doc         |
| ------------------------------------ | ---------------------------------------------------- | ----------------------------------------------------- | ----------------- |
| Agentic Home                         | `/intelligence/twin` (`apps/platform`)               | Partial                                               | `46-`             |
| Domain and role configuration        | `/roles`, `/configure/*`                             | Partial (routes exist; composition authoring Missing) | `46-`, `42-` §10  |
| View / component registry inspection | —                                                    | Missing                                               | `46-`             |
| Projection and action mapping        | `/configure/mappings`, `/configure/routes`           | Partial                                               | `46-`             |
| Integration and MCP testing          | `/developers/playground`, `/intelligence/playground` | Partial                                               | `46-`             |
| Preview and release preparation      | —                                                    | Missing                                               | `46-`             |
| Adaptation state                     | `/adaptation` (`BoardSurfaceView`)                   | Partial                                               | `35-` §9          |
| Auto-Tuning state machine and store  | —                                                    | Missing (G-54)                                        | `35-` §9          |
| Learning Fabric contracts            | `packages/types/src/learning-fabric.ts`              | Verified (contract)                                   | ADR-2026-11-13-02 |

## 7. Maintenance

1. Regenerate the appendix whenever `domain-shell-ia.ts`, `roles.ts`, the projection registry or the L1
   runtime registry changes; commit the regenerated files with the change.
2. A new view must land in `DOMAIN_SHELL_WORK_MENUS` (or `SHARED_SHELL_NAV`) first; the generator then
   lists it as Disconnected until a manifest or L1 component exists.
3. Promoting any row to Verified for runtime requires an evidence artifact under `docs/evidence/` and a
   manual note here; the generator never does it.
4. If PR #818 merges, re-run the generator and re-check G-47.
