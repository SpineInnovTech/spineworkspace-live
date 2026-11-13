# 40 — SpineWorkspace V1: Three Core Experiences

**Class:** CANONICAL PRODUCT STRUCTURE. Subordinate to `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`.
**Status:** Accepted canon for V1, 2026-11-13
**Adopted by:** [ADR-2026-11-13-01](adr/ADR-2026-11-13-01-three-core-experiences.md)
**Source:** Founder direction, 2026-11-13

---

## The canonical rule

> **SpineWorkspace V1 has three connected experiences on one Spine Intelligence
> Platform: the Human Workbench (where people work), the Twin Workbench (where
> AI works) and the Platform Console (where the system is managed). They are
> three experiences, not three separate platforms.**

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                       Spine Intelligence Platform                        │
│ Shared identity · Business context · Configuration · Capabilities ·      │
│ Governance · Execution                                                   │
├────────────────────────┬────────────────────────┬────────────────────────┤
│ Human Workbench        │ Twin Workbench         │ Platform Console       │
│ Where people work      │ Where AI works         │ Where the system is    │
│                        │                        │ managed                │
├────────────────────────┴────────────────────────┴────────────────────────┤
│             One shared governed runtime · One Spine Fabric               │
└──────────────────────────────────────────────────────────────────────────┘
```

**Product loop:** a human works → the Twin assists and runs governed work → the
Platform controls it → Spine keeps context and continuity → both workbenches
update.

## 1. Human Workbench: human execution

This is the workspace for employees, managers, founders and teams.

**Primary components:** Home, My Work, Tasks, Inbox, Communications, Personal,
Application Mode, Canvas Mode, Goals, Business Context, Approvals, Activity.

Humans create and manage Work, collaborate, ask the Twin for help, assign tasks
and approve consequential actions.

## 2. Twin Workbench: AI execution

This is a first-class workspace for the **single role-aware Twin**. It is not
just a chat window or a right-hand panel.

**Primary components:** Twin Home, Assigned Work, Run Queue, Context, Plans,
Proposals, Agent Contributions, Capability Selection, Execution Status,
Continuity, Memory Candidates, Run History.

The Twin works on the same governed Work items as humans. Its reasoning and
execution lifecycle is tracked as a `ContinuityRun`, which has these stages in
`packages/spine-schema/src/work.ts`: intent → context_assembly →
capability_selection → governance → execution → outcome → verification →
reconciliation → canonical_refresh. Specialist agents work under scoped
authority that is granted to them, never inherited wholesale.

## 3. Platform Console: control and administration

This is the shared control plane for both workbenches and for external
applications.

**Primary components:** Home, Integrate, Configure, Intelligence, Capabilities,
Context, Pipelines, Govern, Developers, Admin, Control Board.

It manages integrations, the Configuration Fabric, MCP, models, policies,
execution permissions, tenant administration and platform operations.

## 4. Shared architecture rules

| Dimension      | Human Workbench               | Twin Workbench                                  | Platform Console                     |
| -------------- | ----------------------------- | ----------------------------------------------- | ------------------------------------ |
| Primary actor  | Human                         | Twin / authorized agents                        | Operator / admin                     |
| Primary object | Work                          | Work + ContinuityRun                            | Configuration + runtime resources    |
| Context        | Authorized business context   | Policy-scoped assembled context                 | Governed context management          |
| Actions        | Create, edit, assign, approve | Observe, plan, propose, execute when authorized | Configure, activate, govern, inspect |
| Memory         | Human continuity              | Twin and agent continuity                       | Memory policy and infrastructure     |
| Access         | Role and tenant               | Role, tenant, agent grants                      | Administrative permissions           |
| Backend        | Shared Spine APIs             | Shared Spine APIs + agent runtime               | Platform services                    |

## 5. Invariants

1. **One platform.** All three experiences call the same Spine APIs behind the
   Gateway (`/api/v1/*`, `@spineworkspace/sdk`). None of them is a second
   backend, a second identity system or a second store.
2. **One Work identity.** A Work item is the same object in both workbenches.
   The Twin never gets a copy.
3. **Separate working continuity.** Human continuity and Twin/agent continuity
   are kept apart, even though they share Work identity, business context and
   governance.
4. **One Twin.** There is one role-aware Twin per actor scope. Twin Home can also
   appear inside the Platform Console's **Intelligence** area. That is a view of
   the same Twin, not a second Twin instance.
5. **Governed execution.** The Twin can observe, plan and propose freely. It
   runs consequential actions only when it is authorized, through the human
   approval gate (`prepare_action` → `approve_action`).
6. **The Console governs and does not do the work.** The Platform Console
   configures, activates, governs and inspects. Business Work happens in the
   workbenches.

## 6. Where each experience lives today

This is a starting map, not a completion claim. Verify routes and hosts before
you build.

| Experience | Current code | Notes |
|---|---|---|
| Human Workbench | Lovable commercial workbenches (Tier 1a, ADR-2026-11-04-01). `apps/platform` also has `(shell)/my-work`, `(shell)/workbench` and `(shell)/approvals`. | `apps/web` is being dismantled (see the 2026-11-04 decision). Do not add new Human Workbench screens there. |
| Twin Workbench | `apps/platform/app/(shell)/twin` (a single page today). The `ContinuityRun` types are in `packages/spine-schema`. | The full component set in §2 is target state. Build it as a workspace, not a side panel. |
| Platform Console | `apps/platform` (production runtime `spineworkspace-platform`), with `(shell)/integrate`, `configure`, `intelligence`, `capabilities`, `context`, `pipelines`, `govern`, `developers`, `admin` and `(control)/control` (Control Board). | Customer administration stays separate from operator Control (ADR-2026-11-04-02, consolidation note). |

## 7. Host estate (founder list, 2026-11-13)

A hostname may request a projection. It never grants authority (routing law in
`packages/workbench-config/src/domain-estate.ts`).

**Domain workbenches (external and internal).** These are Human Workbench
projections on the common shell, and the Twin Workbench applies within the
same domain:

`account-success` · `technical-account-success` · `businessops` · `finance` ·
`sales` · `marketing` · `content` · `service` · `productengineering` ·
`personal` · `humanresources` · `legal` · `support` (legacy misspelling
`suppport` is an alias) · `founderops` · `ops`

**Common domains.** These are shared entry points and the control plane:

| Host | Role | Experience |
|---|---|---|
| `auth` | One Access sign-in | Shared |
| `onboarding` / `activation` | Onboarding and activation (`activation` is an alias) | Shared |
| `connector` | Connector entry | Platform Console (Integrate) |
| `platform` | Platform Console | Platform Console |
| `mcp` | Spine Network MCP (`services/mcp-connector`) | Shared runtime |
| `marketplace` | Capability and connector marketplace | Platform Console (Capabilities) |
| `admin` | Administration and Control Board | Platform Console |

**Internal (IW company).** `docs` · `brandstore` · `orgmemory` · `portfolio` ·
`changelog` · `blog` · `admin`

All hosts are under `spineworkspace.com`.

### Differences from the code estate (open)

| Item | Founder list | Code today |
|---|---|---|
| `businessops` | Domain workbench | Alias of `operations` (`WORK_ALIASES`) |
| `ops`, `personal` | Domain workbenches | Work projections, but not in the 13 `CANONICAL_DOMAIN_SHELL_IDS` |
| `revops` | Not listed | One of the 13 `CANONICAL_DOMAIN_SHELL_IDS` |
| `brandstore` | Internal | `work-projection` with an "IW-internal" note |
| `admin` | Common and internal | `internal` only |

## 8. Relationship to earlier canon

- This doc adds the Twin Workbench to `UI-UX-REFERENCE-GUIDE.md` §6 rule 1
  ("One Workbench, not many apps"). The Twin Workbench is a first-class
  experience of its own and is no longer only a mode inside the Human Workbench.
  "Not many apps" still holds: there are three experiences on one platform, not
  three platforms.
- Placement of Tier 1a and 1b frontends still follows ADR-2026-11-04-01 and
  ADR-2026-11-04-02.
