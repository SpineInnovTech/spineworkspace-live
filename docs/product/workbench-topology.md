# Workbench topology

> One stable shell on every domain. **Work is adaptive.** A subdomain **requests** a projection; it never grants
> authority. One Access decides.

Companion to [Universal entry model](./universal-entry-model.md). Status: in progress. This file grows with each
topology PR: A covers the shell, B the Work packages, C domain resolution.

## 1. Stable shell (PR A)

Single source of truth: `packages/workbench-config/src/workbench-shell.ts` → `WORKBENCH_SHELL`
(`workbench-shell.v1`). Labels are pinned by `FIXED_SIDEBAR_GRAMMAR` and the `*_CHILDREN` lists in `domain-estate.ts`,
and the integrity check is `assertWorkbenchShellIntegrity()`.

| Group | Items | Adaptive |
| --- | --- | --- |
| Home | Home | no |
| My Work | Inbox, Tasks, My Queue, Approvals, Notifications, Recent Work, Favorites | no |
| Communications | Activity Feed, Email, Calendar, Meetings, Chat, Calls, Shared Documents | no |
| Personal | Notes, Knowledge Base, Brainstorming Sessions, Activity | no |
| **Work** | Base Work (`All Work` → `/workspace/my-work`) + domain package views | **yes** |
| Platform | Ecosystem: Integration Manager, Connector Marketplace, Activation Hub, Capability Manager, MCP Pool, AI Models · Spine: Knowledge, Memory & Continuity · Runtime: Automation, Pipelines, Governance, Observability | no |
| Administration | Organization: Organizations, Users, Roles, Permissions · Controls: Audit, Billing, Deployments, API Keys, Security, Admin, Paywall | no |

Consumers:

- **Web sidebar.** `apps/web/components/shell/ia-sidebar.tsx` renders `WORKBENCH_SHELL` directly. Work is Base Work plus the
  projection's registered views.
- **Gateway.** `services/gateway/src/universal-entry.ts` uses `workbenchShellManifest()` for the Base Workbench marker
  (`workspaces.settings.base_workbench`, `base-workbench.v2`) and for `GET /api/v1/entry` → `base_workbench.groups`. A
  flat `modules` list (`<group>.<item>`) is kept for older clients.

Item status: `available` means a routed surface that renders live data or a valid empty state. `planned` means not
built yet; it renders inactive and never links to an error.

Changes from the 2026-10-03 grammar (UI-DOCTRINE):

- My Work is now its own primary group (it was nested under Work).
- "Documents Shared" is now **Shared Documents**, and Personal "My Activity" is now **Activity**.
- Platform "Connected Ecosystem" is now **Connector Marketplace** (`/platform/connector-marketplace`). The
  `connected-ecosystem`, `ecosystem` and `marketplace` slugs still resolve. The Gateway's Connected Ecosystem
  *evidence* API (`/api/v1/workbench/connected-ecosystem`) is unchanged.
- "Plan & Usage" is dropped from the Administration nav. `/admin/plan-usage` and the `/admin/paywall` alias still resolve.

## 2. Gap table (main `60caaca0f` → target)

| Area | Current (main `60caaca0f`) | Target | PR |
| --- | --- | --- | --- |
| Shell definition | Labels in `domain-estate.ts` and `sidebar-nav.ts`. The structure was hand-written again in `ia-sidebar.tsx` (`commonGroups`). Unused parallel shells: `components/iw/config/nav.ts` (IW `WorkspaceShell`, not mounted) and `lib/ia-navigation.ts` (no importers). `profile.navigation.common` comes from the spreadsheet-generated `generated/navigation.ts`. | One typed `WORKBENCH_SHELL` consumed by the web sidebar and the Gateway | A |
| Primary groups | 6: Home, Work (My Work + Inbox… nested), Communications, Personal, Platform, Administration | 7: Home, My Work, Communications, Personal, Work, Platform, Administration | A |
| Labels | Documents Shared, My Activity, Connected Ecosystem, extra Plan & Usage | Shared Documents, Activity, Connector Marketplace, no Plan & Usage | A |
| Gateway Base Workbench (#322) | `base-workbench.v1`: 11 flat modules (home, my-work, tasks, approvals, notifications, recent-work, notes, knowledge, connections, twin, settings) | `base-workbench.v2`: grouped shell + Base Work; flat ids kept | A |
| Work list | `apps/web/lib/projection-registry/work/account-success.ts`: 38 flat manifest views (49 labels incl. skills/agents). Includes Platform/My Work items (Capabilities, Platform Health, Task Manager, Tasks, Documents), HR (People Team), and generic Intelligence Center. Sidebar = manifest views ∩ runtime registry. | Work = Base + domain package + role/department + connectors + tenant config + active Work | B |
| Packages | No package concept. 26 per-domain manifests. Sales lacks Sales Today, Meetings, Territory, Account Plans, Stakeholders, Risks, Business Context. | `base`, `account-success` (product list), `sales` skeleton (planned items inactive) | B |
| Moved items | Capabilities, Platform Health, Task Manager, Tasks Cards, People Team, Product Client/Views, API Portfolio, Intelligence Center live in domain Work menus | Platform → Capability Manager / Observability; My Work → Tasks (cards = view); HR / Product & Engineering domains; Intelligence → Insights projection | B |
| Domain resolution | Web `proxy.ts` sets `x-iw-projection-hint` from host. Gateway `/projections/profile?projection=<any>` is resolved without a domain gate: an unauthorized domain returns **200 `forbidden_view` with `dimensions` + `workbench_state`**. `/compose/<dept>` already returns 403 `DEPARTMENT_NOT_PERMITTED`. | Domain from host/subdomain (+ explicit header/param for tests) feeds projection compilation only. One Access membership/role decides. Unauthorized ⇒ 403, no context. Entry exposes `requested_domain`, `allowed_domains`. | C |
| Domain grants | Hard-coded in `services/gateway/src/index.ts` (`roleGrants`): owner/admin = 24 departments (excludes `technical-account-success`, `brandstore`), member = account-success + personal | Unchanged here; flagged (owner = "all domains" regardless of tenant config) | — |
| Cross-domain Work | One `work_id` in `entity_spine` / `active_work_context`; Context Assembly anchors on it from any view | Same; domain views only change the lens | doc |
