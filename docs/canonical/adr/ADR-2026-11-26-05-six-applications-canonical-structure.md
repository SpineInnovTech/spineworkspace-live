# ADR-2026-11-26-05: Six applications and the canonical repository structure

> **Deployment supersession (2026-12-02):** Decision 1’s separate deploy rows for marketing, platform, agentic-home, and docs are superseded for **publish** by [ADR-2026-12-02-01](ADR-2026-12-02-01-estate-unified-frontend-deployable.md). Module names and hosts remain the routing contract; one Worker serves those four hostnames after merge.

**Status:** Accepted
**Date:** 2026-11-26
**Decider:** Founder. The founder set the six applications and the canonical repository structure on 2026-11-26, and
asked for the structure to be established before more feature, UI or deployment work.

**Amends:** [ADR-2026-11-26-04](ADR-2026-11-26-04-repository-layout-capability-allocation-ui-wire.md):

- Decision 2: there is now an Agentic Home application.
- Decision 5: Monitor is a section of Admin, not its own app.

**Keeps:**

- ADR-2026-11-26-04 decisions 1, 3, 4 and 6.
- ADR-2026-11-26-02: Twin is one shared capability, not a per-domain implementation.

## Decisions

1. **Six applications.** The application names are fixed. The hosts are the intended ones; none is changed by this record.

   | Application         | Responsibility                       | Intended host                 |
   | ------------------- | ------------------------------------ | ----------------------------- |
   | `apps/web`          | Human Workbench                      | `app.spineworkspace.com`      |
   | `apps/platform`     | Platform Console                     | `platform.spineworkspace.com` |
   | `apps/agentic-home` | Agentic AI Workspace                 | `ai.spineworkspace.com`       |
   | `apps/admin`        | Administration and control           | `admin.spineworkspace.com`    |
   | `apps/marketing`    | Product marketing and discovery      | `spineworkspace.com`          |
   | `apps/docs`         | Customer and developer documentation | `docs.spineworkspace.com`     |

2. **Agentic Home is an application.** It is the home for:
   - Twin conversations, agents and models;
   - plugins, tools, skills and workflows;
   - organization, personal and agentic memory;
   - plans, evidence, executions and traces.

   Twin stays one dynamically role-aware capability. The Human Workbench keeps contextual Twin interactions inside
   everyday work.

   `apps/agentic-home` is established first, before any surface moves into it. Until then:
   - its only page says that it is not open yet and links to the Workbench Twin home;
   - it shows no workspace data and claims no connection;
   - it has no One Auth session and no route.

   The Twin home moves from `apps/web` once Agentic Home has a One Auth session.

3. **Monitor is a section of Admin.** The Monitor screens moved from `apps/monitor` into Admin with their history
   (`git mv`), under `/monitor`:
   - the Estate Hub and its planning notes;
   - the architecture note.

   They sit inside Admin's operator-gated console layout, and Admin's navigation has a Monitor group. `apps/monitor` is
   removed. `packages/operator-auth` stays the operator check, now used by Admin alone.

4. **Experience layers only.** Applications hold no business logic, persistence or credentials of their own. The
   following belong in services:
   - orchestration and persistence;
   - governed execution;
   - identity.

   No application gets its own backend.

5. **Services are logical boundaries.** The service directories in the target structure are boundaries, not a list of
   Workers to create. The existing Workers are mapped onto those boundaries in the structure inventory. A Worker is
   renamed, merged or split only in its own reviewed change, never to make the folder list match.

6. **Dependency rules.**

   | Source            | May depend on                                          |
   | ----------------- | ------------------------------------------------------ |
   | Applications      | Shared packages and authorized service APIs            |
   | Services          | Shared packages and authorized infrastructure bindings |
   | Packages          | Other approved packages                                |
   | Infrastructure    | Deployment and resource definitions                    |
   | Domain packages   | Shared schemas, contracts, skills and capabilities     |
   | External AI hosts | Governed MCP and API interfaces                        |

   Further rules:
   - Applications never import other applications.
   - Domain packages never provision infrastructure.
   - Agents never bypass governed context and execution.
   - Connector deployments, activations and MCP Pools stay organization-scoped.

7. **Order of work.** Each step has its own pull requests and gates, in this order:
   1. Repository organization.
   2. Inventory.
   3. Code migration.
   4. Shared contracts.
   5. Infrastructure and CI/CD.
   6. Application availability.
   7. End-to-end platform proof.
   8. Domain expansion.

   This record covers steps 1 and 2.

## Recorded, not changed here

- **Hosts.** `admin.spineworkspace.com` is the intended host for `apps/admin`. Today:
  - the deployable catalog lists it under the Platform runtime;
  - the Admin Worker answers on `admin.<base>` and sends browsers to the Platform Console;
  - `apps/admin` is catalogued at `console.spineworkspace.com`, which has no DNS record.

  Host and DNS changes come with step 5.

- **The Twin handoff.** Saved Work handoffs (`workId`, `planId`) still have no receiver, as recorded in
  ADR-2026-11-26-04. The receiver now belongs to Agentic Home's Twin.
- **Internal app layout.** The target `src/` layout for each app is a migration step (step 3), app by app. For
  example, `apps/web/src/shell`, `apps/platform/src/connector-marketplace` and `apps/admin/src/monitor`. `apps/web` and
  `apps/platform` keep their current `app/` layout until then.

## Verification

- `apps/admin`:
  - `tsc` is clean;
  - vitest passes 82 tests, including the 8 Monitor tests that moved with the screens;
  - `next build` lists the nine `/monitor` routes.
- `apps/agentic-home`:
  - `tsc` is clean;
  - vitest passes 1 test: the page states that it is not open, links to the Workbench Twin home, and has no form;
  - `next build` passes.
- The lockfile change only re-keys the importers:
  - `apps/monitor` becomes `apps/agentic-home`, without `operator-auth`;
  - Admin gains its `@spineworkspace/config` link;
  - `pnpm install --frozen-lockfile --offline` passes.
- The component baseline, deployable catalog, deployment ownership, release topology, product surfaces and runtime
  ownership all name `apps/agentic-home` instead of `apps/monitor`, and their checks pass.
