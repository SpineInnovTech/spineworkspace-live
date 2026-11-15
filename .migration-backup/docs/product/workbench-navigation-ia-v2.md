# Spine Workspace Sidebar IA v2 — Founder Decision (2026-10-15)

Status: **Approved visual direction; implementation and runtime certification pending.**

## Purpose and precedence

This founder-directed navigation replaces the older seven-group sidebar presentation while preserving the existing Spine Workspace authorization and projection contracts. The visual reference is the founder-provided 2026-10-15 navy sidebar screenshot. The product's name is **Spine Workspace** in user-facing prose and **SpineWorkspace** in code and identifiers.

The sidebar is a stable navigation frame. Business domain views remain adaptive, authorized content within the Workbench, resolved from `apps/web/components/l1/**` and the existing work-package/view registries. They must not become an expanding list of top-level navigation entries.

## Fixed primary structure and route contract

| Order | Label | Destination / behavior | Authority and notes |
| --- | --- | --- | --- |
| 1 | Home | `/workspace/home` | Authenticated workspace landing |
| 2 | Recents | `/workspace/recent-work` | Actor-scoped recent work; this is not a second domain navigation |
| 3 | Personal | `/workspace/personal` | Existing root redirects to notes; personal subviews stay inside this section |
| 4 | Communications | `/workspace/communications/activity` | Entry to the existing communications routes, including email/calendar/chat/documents |
| 5 | My Work | `/workspace/my-work` | Actor-scoped Workbench, default `scope=personal`; a clickable parent and expandable group |
| 5a | My Team | `/workspace/my-work?scope=team&team={authorizedTeamId}` | Render a destination only for team IDs granted by the authorized `scopeAvailable.teamIds` response; do not invent a team ID or infer access from a visual role |
| 5b | Organization | `/workspace/my-work?scope=organization` | Show as navigable only when the authorized scope response permits organization; server enforcement remains mandatory |
| 6 | My Twin | `/workspace/workbench?surface=twin` (existing surface candidate) | A unified Workbench route already recognizes `surface=twin`, but its client-side context resolver and Twin default data need authority/fixture audit before this can be certified as a live Twin destination. A dedicated `/workspace/my-twin` route does not currently exist; no dead link or fabricated execution results may ship |
| 7 | Platform | `/platform` | Existing app/web platform surface resolver, capability/connection-specific entitlement applies |
| 8 | Admin | `/admin` | Owner/admin organization authority; server must deny unauthorized access |
| Footer | Profile | Existing authenticated `AccountMenu`; settings `/workspace/settings` | Persistently bottom-anchored, separate from the scrolling primary menu |

`My Work` is the clickable personal scope. `My Team` and `Organization` are subordinate scopes and **not** unconditional authorization grants. Unknown/unavailable scope data means no enabled privileged shortcut; the underlying Workbench remains usable for the personal scope.

The sidebar primary labels must appear exactly as above. Workbench headings, utility menus, context actions, and in-content subnavigation may still surface Inbox, Tasks, Queue, Approvals, Notifications, Favorites, domain views, and Workbench modes. Those destinations must remain reachable after old sidebar groups are collapsed; no functionality is deleted merely because its primary nav entry moved.

## Runtime ownership — no numbered MFE assumption

Current repo inspection on `dev` establishes separate Next.js applications (`apps/web`, `apps/platform`, `apps/one-access`, `apps/activation`) and legacy shared packages named `*-mfe`. The inspected Next.js configs contain no active Module Federation/remote-entry mechanism. Therefore the attached older “MFE 1/2/3” mapping is **historical**, not the runtime navigation authority. Use actual app routes, surface bindings, and authorization contracts; do not add federation infrastructure as part of this sidebar change.

The canonical public Workbench routes are `/workspace/*`. Existing `/work/*`, `/personal/*`, `/communications/*`, and other legacy redirects in `apps/web/next.config.mjs` must remain compatible until their call sites are migrated.

## Composition and blueprint integration

- `packages/workbench-config` owns the stable IA/manifest; `apps/web/components/shell/ia-sidebar.tsx` renders it.
- `ProjectionRouteRuntime` and `WorkRegionSlots` remain the authorized route/content composition path.
- The user's active domain views come from the existing L1 view registry and permitted work package, rendered inside My Work/My Team/Organization scope; view changes must not bypass One Access.
- The blueprint Workbench, Table, Canvas, Document, Graph, Analytics, Automations, and Twin modes are synchronized presentations of the same authorized context, not independent source-of-truth silos.
- Preserve the Ice Blue/Blue/White design system, navy rail, accessible icons, visible selected state, mobile collapse, contextual Twin rail, and zero duplicated dashboards.
- Preserve honest loading, unavailable, stale, disconnected, forbidden, and empty states; never fabricate counts, host connection health, entity relationships, or execution receipts.

## Implementation and certification boundary

This document formalizes the intended architecture; **it is not evidence that the new sidebar has shipped**. The delivery must update the shared IA contract, consumers, route destinations, relocated utility navigation, Twin entry, scope-dependent links, and tests in one coherent change.

Acceptance requires: exact desktop/mobile nav order and Profile footer; all existing core destinations still reachable; canonical redirects preserved; actor/team/org switching with server denial for an unauthorized team/organization; Admin restrictions; no broken Twin/Platform links; authorized L1 view selection; screenshot comparison with the supplied reference; and relevant package/web tests plus TEST-lane UAT evidence. No secret rotation or API-key cleanup is included.
