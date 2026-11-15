# SpineWorkspace Canonical Sidebar — Complete Structure

**Date:** 2026-09-24
**Status:** Frozen
**Authority:** Founder
**ADR:** ADR-2026-09-24-01 (Business Context center)

---

## Structure

The sidebar is fixed. Only Work adapts dynamically. All other sections are common.

### COMMON SIDEBAR (all users, all roles)

```text
HOME
  What Matters — Goals → KPIs → Priorities

MY WORK
  Active Work grouped by business importance

INBOX
  Messages and items requiring attention

TASKS
  Assigned tasks across all functions

MY QUEUE
  Queued items awaiting action

APPROVALS
  Consequential decisions requiring human authority

NOTIFICATIONS
  System and context notifications

RECENT WORK
  Recently accessed Work items

FAVORITES
  Bookmarked items
```

### COMMUNICATIONS (subsection of Common)

```text
COMMUNICATIONS
  ├── Activity Feed
  ├── Email
  ├── Calendar
  ├── Meetings
  ├── Chat
  ├── Calls
  └── Documents Shared
```

### PERSONAL (subsection of Common)

```text
PERSONAL
  ├── Notes
  ├── Knowledge Base
  ├── Brainstorming Sessions
  └── Activity
```

### WORK (dynamic — resolved by Role × Department × Industry)

```text
WORK
  Projection resolved from:
    Role × Department × Industry × Workspace Policy

  Each projection contains:
    ├── Views (list, table, kanban, timeline, detail)
    ├── Canvas (domain-specific visualization)
    ├── Tool Capability (governed actions)
    ├── Twin Executions (OODA invocations)
    ├── Pipelines (data flows)
    ├── Mappings (frontend ↔ backend ↔ Spine Fabric)
    ├── Sub-domain specifics
    ├── Skills
    ├── Agent workflows
    └── Context gathering

  Views must be sufficient for anyone working in the domain
  and designed for the agentic era.
```

### PLATFORM (provided by `apps/platform`)

```text
PLATFORM
  ├── Integration Manager
  ├── Connector Marketplace
  ├── Activation Hub
  ├── Capability Manager
  ├── MCP Pool
  ├── AI Models
  ├── Knowledge
  ├── Memory & Continuity
  ├── Automation
  ├── Pipelines
  ├── Governance
  └── Observability
```

### ADMINISTRATION

```text
ADMINISTRATION
  ├── Organizations
  ├── Users
  ├── Roles
  ├── Permissions
  ├── Audit
  ├── Billing
  ├── Deployments
  ├── API Keys
  ├── Security
  ├── Admin
  └── Paywall
```

---

## Rules

1. **Sidebar is fixed.** Navigation grammar does not change by domain.
2. **Only Work adapts.** Resolved through the authorized projection pipeline.
3. **`apps/web` = sole frontend.** `apps/platform` provides Platform capabilities.
4. **Visibility is permission- and entitlement-aware.** Fixed ≠ universal visibility.
5. **Twin is embedded in Work.** No separate Twin navigation area.
6. **Personal stays personal.** Never silently becomes Business Context.

---

## Route map

| Section | Route prefix | Source |
|---|---|---|
| Home | `/workspace/home` | `apps/web` |
| My Work | `/workspace/my-work` | `apps/web` |
| Inbox | `/workspace/inbox` | `apps/web` |
| Tasks | `/workspace/tasks` | `apps/web` |
| My Queue | `/workspace/queue` | `apps/web` |
| Approvals | `/workspace/approvals` | `apps/web` |
| Notifications | `/workspace/notifications` | `apps/web` |
| Recent Work | `/workspace/recent-work` | `apps/web` |
| Favorites | `/workspace/favorites` | `apps/web` |
| Communications | `/workspace/communications/*` | `apps/web` |
| Personal | `/workspace/personal/*` | `apps/web` |
| Work | `/workspace/work/*` | `apps/web` (dynamic) |
| Platform | `/platform/*` | `apps/platform` |
| Administration | `/admin/*` | `apps/web` / `apps/platform` |
