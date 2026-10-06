# Workbench topology

> One stable shell on every domain. **Work is adaptive.** A subdomain **requests** a projection; it never grants
> authority. One Access decides.

Companion to [Universal entry model](./universal-entry-model.md). Status: A (shell, #323), B (Work packages, #324) and C
(domain resolution) are implemented. Open items are listed in §5. The domain map (2026-10-06) is in §3.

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
  composed domain package (§2).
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

## 2. Work = projection packages (PR B)

Source: `packages/workbench-config/src/work-packages.ts` (`work-packages.v1`).

```
Work menu = Base Work
          + domain package           (getWorkPackage(domain); cs → account-success)
          ∩ role / department        (package item roles/departments)
          ∩ permitted projection views (resolver: manifest overlay + One Access entitlements)
          + connector availability   (items needing a connector category → needs_connector)
          + tenant config            (hidden / extra items; source not wired yet → null)
          + active Work              (Context Assembly anchors on work_id; unchanged)
```

`composeWorkMenu()` runs inside `ProjectionProfileResolver` and returns `profile.workMenu`
(`{version, domain, packages, items[{id,label,href,status,source,viewId}]}`). It **never widens**: a package item whose view
is not permitted is omitted. Status is `available`, `planned` (not built yet, rendered inactive), or `needs_connector`
(rendered inactive with a "Connect" badge). The web sidebar uses `workMenu` and falls back to composing locally against
older gateways. Package items this client can't render show as planned. Non-package views it can't render are dropped.

| Package | Items |
| --- | --- |
| `base` | All Work |
| `account-success` | Account 360, Account Health, Account Master, Account Team, At Risk, Business Context, CS Account Detail, CS Accounts, CS Contacts, CS Decision Log *(planned)*, CS Meetings, CS Today, CSM Accounts Hub, Engagement Log, Initiatives, Insights, Risk Register, Stakeholder Outcomes, Strategic Objectives, Success Plans, Value Streams, Company Growth *(owner/admin, Work/Founder)* |
| `sales` *(skeleton)* | Sales Today, Pipeline†, Accounts, Contacts, Opportunities†, Deals†, Forecast†, Meetings, Activities, Territory, Account Plans, Stakeholders, Risks, Business Context. Unbuilt items are planned. † needs a `crm` connector. |

Domains without a package (all others today) show their permitted projection views minus relocated items.

### Relocated items (`RELOCATED_WORK_ITEMS`)

| Item | New home | Old route behaviour |
| --- | --- | --- |
| Capabilities | Platform → Capability Manager | `/workspace/work/<d>/capabilities` → `/platform/capability-manager` |
| Platform Health | Platform → Observability | → `/platform/observability`; `/platform/platform-health` and `/platform/health` resolve to Observability |
| Task Manager | My Work → Tasks | → `/workspace/tasks` |
| Tasks Cards | a view of Tasks | → `/workspace/tasks?view=board` |
| People Team | Human Resources domain | → `/workspace/work/humanresources` |
| Product Client / Product Views | Product & Engineering domain | → `/workspace/work/productengineering` |
| API Portfolio | domain-dependent (technical-account-success Work) | → `/workspace/work/technical-account-success/api-portfolio` |
| Intelligence Center | AI/Insights projection | → `/workspace/work/account-success/insights` |

The home domain keeps its own view: for example `/workspace/work/technical-account-success/api-portfolio` does not redirect.

`strategic-account-success` (in `DOMAIN_VIEWS_SSOT["account-success"]`, not in the product list) is left out of the
package and still reachable by URL. To be decided.

## 3. Domain resolution = projection request (PR C)

### Canonical domain map (`DOMAIN_MAP` in `packages/workbench-config/src/domain-estate.ts`)

All hosts are `<host>.spineworkspace.com`. Typos in the brief are normalized: `suppport` → support, `Ops` → ops,
`blog..` → blog. `DOMAIN_CLASSES` in `domain-resolution.ts` is derived from this map.

| Class | Host → projection (department family) | Audience |
| --- | --- | --- |
| **work** (external + internal tenants) | account-success → account-success (cs) · technical-account-success → technical-account-success · businessops → **operations** (businessops/bizops/operations/ops) · finance · sales · marketing · content · service → **support** (service/support) · productengineering → productengineering (product-engineering/engineering/product) · personal · humanresources → humanresources (hr) · legal · support · founderops → founderops (dept family **founder**/founderops) · ops | customer: One Access decides |
| **common** | auth (One Access) · onboarding · activation (alias of onboarding) · connector · platform · mcp · marketplace | customer; requests no Work projection |
| **internal** | docs · brandstore (projection) · orgmemory (projection) · portfolio · changelog · blog · admin (internal-company surface on the common shell; the shell's Administration group stays for every tenant) | **internal-company only** |

Projection ids are unchanged; renaming them would be a big-bang change. The founder's short names are accepted as
**aliases** for requests and hosts: `hr` → humanresources, `bizops` → operations, `product-engineering` →
productengineering, plus the existing `cs` → account-success and `engineering` → productengineering. Infrastructure and
corporate labels (app, api, console, gateway, www, security, developers, status, staging, dev) are known but request no
domain.

### The One Access rule

> A subdomain **never grants authority**; it only **requests** a projection.
> Projection key = tenant × user × workspace × role × department × **domain** × industry × connections × policy × active Work.

- **Resolution.** `resolveRequestedDomain({param, header, host})` takes the first match in this order: `?projection=` or
  `?domain=`, then `x-spine-domain` (or the web proxy's `x-iw-projection-hint`), then the session audience host (projection
  routes) or the `Origin` host (entry). Common, infrastructure and non-spineworkspace hosts request no Work domain. An
  **unknown** `*.spineworkspace.com` host is a request for an unknown domain and is denied. The test lane
  (`<host>.test.spineworkspace.com`) and the tenant form (`acme--<host>`) resolve like the bare host.
- **Web proxy.** Every mapped host is annotated with `x-spine-domain` and `x-spine-domain-class`, and work hosts also get
  `x-iw-projection-hint`. Client-supplied copies are stripped. These are annotations, never authority.
- **Internal-company rule.** Internal domains (`internalOnly`) never resolve for customer tenants, whatever the grants
  say. Only tenants listed in the Gateway's `INTERNAL_COMPANY_TENANT_IDS` (unset on every lane today) can be served them,
  and One Access must still grant the domain.
- **Decision.** The requested domain goes into projection compilation only. Access is decided by One Access grants
  (`services/gateway/src/domain-grants.ts`, `membership-v1`: owner/admin get the listed departments; member gets
  account-success + personal) and is matched with `matchesTrustedDepartment` (alias-aware).
- **Denial.** Every `/api/v1/projections/*` path returns **`403 {"error":"DOMAIN_NOT_PERMITTED"}`** with `Cache-Control:
  no-store` and nothing else. There is no profile, dimensions, workbench state, next actions or echo of the domain, and the
  denial happens before any Spine read. An unknown explicit domain gets the same 403, so domain existence is not revealed.
  The web client raises `ProjectionDomainDeniedError` and the shell falls back to Base Work.
- **Entry.** `GET /api/v1/entry` adds `requested_domain`, `requested_domain_class`, `requested_domain_permitted` and
  `allowed_domains` (canonical and de-duplicated, never including internal-only domains for customer tenants). The entry
  still answers (onboard/resume) with the principal's own state, because it never contains another domain's context.

### The cross-domain Work rule

Work is **cross-domain**: one `work_id`, one evidence graph (`entity_spine` / Context Assembly) and one continuity lineage
(`active_work_context`). Domains only change the *view*. The same Work item opened from `sales.` or `account-success.`
resolves to the same id and evidence, shown through that domain's package, and only if One Access grants that domain.

## 4. Gap table (main `60caaca0f` → target)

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

## 5. Open items

- Dead parallel shells: `components/iw/config/nav.ts` and `lib/ia-navigation.ts`. `profile.navigation.common` is still
  generated from the spreadsheet (`generated/navigation.ts`). The sidebar no longer reads it.
- The grants are hard-coded (`domain-grants.ts`): owner/admin get *all listed* departments regardless of tenant config, and
  `technical-account-success` / `brandstore` are in no role's grant.
- `tenantConfig` in `composeWorkMenu` has no source yet (it is `null`).
- `strategic-account-success` is not placed in any package.
- `navigation.work` omits views whose context requirement is unmet, so those package items show as *Planned* until
  context exists.
- The Gateway CORS allow-list does not include `x-spine-domain`. The browser uses `?projection=`, and the header is for
  server and test callers.
