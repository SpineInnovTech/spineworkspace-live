# Plan: organize the repository into its final layout

## Context

The founder asked to organize the repository as:

- `apps/web`
- `apps/ai-home`
- `apps/platform`
- `apps/admin`
- `apps/docs`
- `apps/marketing`
- services, infra and the rest.

Today `apps/` holds ten folders, five of them outside the plan, and the root holds about 40 folders, with overlaps.

Decisions given in planning (26 Nov):

- **AI Home is optional.** It is "the Twin home". AI features must be split out of `apps/platform`, which stays the
  customer Intelligence Platform console. `apps/web` stays the Workbench. Split them into `apps/ai-home` only if that
  is the better organization (decided below).
- **`apps/monitor` stays** (ADR-2026-11-26-03).
- **`apps/mcp-servers` moves to `services/`.** `vercel-connect`, `vercel-gateway`, `desktop` and `mobile` are archived:
  removed from the tree, with their last commit recorded.
- **Full root layout** in this pass.

Constraints carried from ADR-2026-11-26-03:

- one release authority per hostname;
- reconcile existing deployments before anything moves;
- `apps/platform` stays release-frozen until it matches the live Lovable console;
- reconcile, never clean up blindly.

## AI Home: decided by capability, not by today's screens

The UIs will be reworked, so code moves by responsibility. Nothing is ported for feature parity.

A capability gets its own app only if it has at least one of:

- a different user or job;
- its own release and hosting;
- its own security boundary;
- the ability to work without another app's context.

| AI Home capability (spec L2)          | Needs                                                             | Owner                               |
| ------------------------------------- | ----------------------------------------------------------------- | ----------------------------------- |
| Conversation, investigation           | The Workbench's identity, business context and domain projections | `apps/web`                          |
| Generated insights                    | Shown where the work happens                                      | `apps/web`                          |
| Twin activity and approvals           | Governed actions on Workbench records                             | `apps/web`; policy in Platform      |
| Memory inspection                     | Personal in the Workbench; organization policy in Platform        | `apps/web` and `apps/platform`      |
| Autonomy and notification settings    | Organization rules versus personal preferences                    | `apps/platform` and `apps/web`      |
| Models, routing, domain enablement    | Configuration of the Intelligence Platform                        | `apps/platform` (controls)          |
| Model playground, route testing       | An operator tool                                                  | `apps/admin`                        |

**Decision: no `apps/ai-home`.**

- No AI Home capability passes the test, so a separate app would duplicate the shell, sign-in and context assembly.
- It would also make AI a destination, against "work first, AI second".
- Customers who want chat-first already reach Spine through ChatGPT and Claude (Spine Network).
- This is consistent with ADR-2026-11-26-02: Twin is a shared capability, not an application.

What follows from it:

- `apps/platform` loses every AI experience and keeps the AI controls.
- The Twin home is the Workbench's AI layer.
- `packages/twin` is created when a second app needs Twin.
- **This flips if** an AI-first product for a different buyer is wanted. Then AI Home becomes its own app on top of
  `packages/twin`.

## What comes after: `NirmalPrinceJ/Spineworkspace-ui-wire` builds the screens (replaces UX Pilot)

The founder updated the sequence after reorganization: `NirmalPrinceJ/Spineworkspace-ui-wire` (Figma Make UI build,
registered in `contracts/frontend-pairing/environments/ui-wire.figma-make.json`) replaces the UX Pilot screen build:

1. `apps/platform` screens are ported and wired first using `NirmalPrinceJ/Spineworkspace-ui-wire`.
2. `apps/web` (the Workbench and its Twin home AI layer) is built last using `NirmalPrinceJ/Spineworkspace-ui-wire`
   (`apps/workbench` and `apps/ai` surfaces folded into `apps/web`, with `apps/web` Marketing mapped to
   `apps/marketing`, unless the `no apps/ai-home` decision is explicitly flipped).

The reorganization is shaped for that:

- **UI code is separated from wiring in each app.** Screens and components imported or regenerated from
  `NirmalPrinceJ/Spineworkspace-ui-wire` sit apart from code the UI repo must never touch: sign-in, Gateway and SDK
  calls, server routes, data and governance. A regenerated screen can then replace the old one without touching
  authority. This follows ADR-2026-11-26-02: a development tool or external UI build never becomes an authority.
- **One design system.** `packages/design-system` is the canonical design system (`Spineworkspace-ui-wire` carries a
  copied `libraries/design-system` on the `--iw-*` token namespace rather than a conflicting palette), so Platform and
  Workbench screens share tokens and components.
- **One screen map per app.** Each app records which screen/module from `NirmalPrinceJ/Spineworkspace-ui-wire`
  (`src/registry.ts`, `src/workbench/screen-registry.ts`) produces which route, so a screen can be traced from design
  to code to deployment.
- **No UI is ported or polished now.** UI screens come from `NirmalPrinceJ/Spineworkspace-ui-wire` after PR 1–3, so
  this pass moves code by responsibility only.

## Target layout

```
apps/        web · platform · admin · monitor · marketing · docs        (6 apps, no ai-home)
services/    every Worker, including mcp-gateway (was apps/mcp-servers)
packages/    shared libraries (unchanged in this pass)
infra/       aws/ (Terraform, DNS)  ·  docker/ (was deploy/)  ·  secrets/ + config/ (was infrastructure/)
config/      the one configuration root (configs/ merged in)
contracts/   cross-repository contracts (stays: other repositories sync from this path)
sql-migrations/  the migrations the release scripts apply (stays)
docs/        + marketing-kit/, + archive/ (history kept as documents)
scripts/ · tests/ · tools/ · patches/ · vitest-stubs/ · data/      (stay; each has live consumers)
tool folders at the root: .github .circleci .githooks .cursor .vscode .agents .devin .jules .kiro .chunk
```

### Application responsibilities

| App              | Owns                                                                                         | Built with                |
| ---------------- | -------------------------------------------------------------------------------------------- | ------------------------- |
| `apps/platform`  | Customer configuration and activation, connections, host connections, MCP Pool, AI controls | `NirmalPrinceJ/Spineworkspace-ui-wire` (first)          |
| `apps/web`       | Workbench, 13 domains, onboarding; the Twin home (the AI layer)                              | `NirmalPrinceJ/Spineworkspace-ui-wire` (after Platform) |
| `apps/admin`     | Infrastructure and operations, publication, model playground and route testing               | Session 2                 |
| `apps/monitor`   | Architecture, wiring, flows and runtime evidence (read-only)                                 | Session 2                 |
| `apps/marketing` | Product website                                                                              | Preserve                  |
| `apps/docs`      | Documentation (Mintlify)                                                                     | Preserve                  |

## Rules for every step

- **Move with `git mv`, so history follows.**
- **Archived = removed from the tree.** Each removed folder's last commit and the consumers checked go in
  `docs/operations/archived-folders.md`. Tags cannot be pushed from here, so the commit SHA is the restore point.
- **Before removing anything, look for consumers. Stop on any live one.**
- **Never re-resolve the lockfile.** In `pnpm-lock.yaml`, importer keys are renamed or deleted by text edit. Then
  `pnpm install --frozen-lockfile --offline` must pass. A plain resolve in this shell rewrote unrelated peers in #871.
- **The boundary ledger.** `config/governance/repository-boundary-ledger.txt` gains lines only for relocated coupling:
  same edge, new path, recorded as such in the commit. New coupling stays a decision.
- **No deploys, DNS or secret changes.** `apps/platform` stays release-frozen.

## Steps: three pull requests, each merged before the next

### PR 1: root layout (no app moves)

1. **`infra/`.**
   - `deploy/` moves to `infra/docker/`. Update `aws-ci.yml`, `aws-dev-deploy.yml` and
     `scripts/aws/deploy-affected.sh`.
   - `infrastructure/secrets/` moves to `infra/secrets/`, and `infrastructure/config/` to `infra/config/`. Update the
     about 12 readers:
     - `scripts/validate/check-external-coverage.mjs` and `scripts/secrets-manager.sh`;
     - `config/infrastructure-config-inventory.json` and `scripts/lib/infrastructure-config-inventory-lib.mjs`;
     - `scripts/lib/developer-entry-points-alignment-lib.mjs` (and its test),
       `scripts/lib/infrastructure-config-reference-graph-lib.mjs` and `scripts/lib/connector-seed-catalog.ts`.
   - `infra/aws/terraform` keeps its path (`aws-infra.yml`).
2. **`configs/` into `config/`.**
   - `configs/root/tsconfig.base.json` moves unchanged to `config/tsconfig/legacy-base.json`. Repoint the five
     tsconfigs that extend it, so compiler options stay identical: `packages/{accelerators,connectors,rbac,tenancy}`
     and `services/loader`.
   - `configs/templates/` moves to `config/templates/`. Update `deployment-ownership.json`'s unmanaged entry,
     `knip.json` and the `turbo.json` inputs.
   - Archive the stale `configs/root` copies (turbo, pnpm-workspace, firebase) and `configs/scripts/validate-configs.sh`
     once its callers are confirmed.
3. **Archive, after the consumer check.**
   - Unused: `migrations/`, `supabase/` (and `scripts/apply-spine-migrations.mjs`), `mcp-export/` (and its two export
     scripts), `docs-triage-agent/`, `public/`.
   - Empty or one-line rule folders: `.agent-lock`, `.augment`, `.clinerules`, `.roo`, `.windsurf`, `.idx`, `.zed`,
     `.descope`.
   - `mcp/`, after `packages/connectors/src/__tests__/mcp-pool.parity.test.ts` points at the live
     `services/mcp-connector/server.json`.
4. **Into `docs/`.**
   - `marketing-kit/` moves to `docs/marketing-kit/`.
   - `content-lifecycle-bundle/` (superseded), `Claude outputs/` and `SpineInnovLabs - Memory/` (220 handoff notes) move
     to `docs/archive/`, so the history is kept as documents.
   - `.kiro` specs and evidence move to `docs/`, and `.devin/memory` to `docs/archive/`. Each tool keeps its root config.
   - `marketplace/` (live in `release:check`) stays at the root for now.
5. Update `knip.json` and `turbo.json` inputs, the `component-value-inventory.json` and
   `config/infrastructure-config-inventory.json` paths, and the CHANGELOG.

### PR 2: apps and services

1. **`apps/platform-console` → `apps/admin`.**
   - Package becomes `@spineworkspace/admin`; `services/admin` is `spineworkspace-admin-service`, so no clash.
   - Update `runtime-ownership.json`, `packages/workbench-config/src/{hosts,types,domain-workbenches}.ts` and their
     pinned tests (`runtime-ownership.test.ts`, `projection-profile-resolver.test.ts`).
   - Update `config/product-surfaces.json` and `scripts/product-surfaces/ownership.mjs`, plus its test, which reads the
     console layout.
   - Update `scripts/design-system/entrypoints.test.mjs` (imports its `next.config.mjs`),
     `deployment-ownership.json` (`unmanaged.apps`), `product-release-topology.json`, `deployable-catalog.json`
     (classify `apps/admin`) and `repository-boundary.json` `productApps`.
   - Add a `typecheck` script (`scripts/typecheck-apps.mjs`).
   - `admin.spineworkspace.com` gets no deploy change. Its conflicting ownership records are listed for Session 2.
2. **`apps/mcp-servers` → `services/mcp-gateway`.** The Worker name stays `spineworkspace-mcp-gateway`.
   - Remove the special cases in `scripts/release/circleci-release-plan.mjs` (L81-82, L239). The generic
     `services/<target>` rule takes over, and its test fixtures are updated.
   - Update the config path in `scripts/release/circleci-production.sh`, `scripts/release/mcp-gateway-version.mjs`
     (and its test), `scripts/deploy-mcp-gateway.sh` and `scripts/generate-mcp-routes.mjs`.
   - Update `deployment-ownership.json` (unit path and config), `scripts/validate/check-worker-identity.mjs`, architecture rule
     R27, `knip.json`, the stale `deployable-catalog.json` entry `tooling-mcp-servers`, and `runtime-ownership.json`.
   - Update the relative imports in `services/signals/src/authority.integration.test.ts` and
     `tests/gateway-context-precedence.challenge.test.ts`.
3. **Archive `apps/vercel-connect`, `apps/vercel-gateway`, `apps/desktop` and `apps/mobile`.**
   - Vercel apps:
     - remove the two services and the `/_connect` rewrite from `vercel.json`;
     - update the `.circleci/config.yml` vercel-gateway filter, `scripts/validate/check-runtime-boundaries.sh` (and its pinned
       test), `scripts/vercel-ci/config.test.mjs` and `scripts/audit-component-value.test.mjs`;
     - move `services/gateway/src/organization-installations.e2e.test.ts`, which imports `vercel-connect`'s runner, or
       remove it with the runner, recorded.
   - Desktop and mobile:
     - update `scripts/verification/dependency-closure-compatibility.test.mjs` and `dependency-patches.test.mjs`;
     - remove the `metro` and `query-string` entries from `pnpm.patchedDependencies`, with their patch files, because
       only `apps/mobile` used them;
     - remove the unused `electron` override.
   - Remove the folders from `deployment-ownership.json`, `runtime-ownership.json`, `component-value-inventory.json`
     and `infra/aws/terraform/ecr/variables.tf` (#864 missed that last one).
4. **Lockfile.** Text-edit the importer keys and run the frozen offline install check.

### PR 3: capability allocation out of `apps/platform`, plus `apps/monitor` and the ADR

1. **AI experiences leave Platform.**
   - What leaves:
     - routes `/intelligence/twin`, `/intelligence/twin/agents`, `/twin`, `/intelligence/playground`;
     - APIs `app/api/v1/twin/*` and `app/api/v1/workspace-twin`;
     - `components/twin`;
     - `lib/twin*`, with `server/retired-twin.ts`.
   - What stays as Platform controls: `/intelligence/{models,routing,domains}`. `/memory` stays until the
     `Spineworkspace-ui-wire` Platform build classifies it as personal or organization policy.
   - Handling:
     - removed from Platform, not ported, because the Workbench's Twin home is rebuilt from
       `NirmalPrinceJ/Spineworkspace-ui-wire`;
     - the origin commit and file list are recorded as source material in the ADR;
     - navigation entries are removed from `apps/platform/lib/navigation-catalog.ts`, a synced path, so the
       spine-sync manifest is checked.
2. **Operator surfaces leave Platform.**
   - The Control Board (`app/(control)/*`, `components/control`, the `/command-center` redirect and their API routes)
     is removed and recorded as source material for Admin. `apps/admin` already has those surfaces.
   - Architecture and estate (`app/architecture`, `app/tailadmin-architecture`, `app/estate/*`, `components/estate`,
     `components/{MonorepoArchitecture,TailAdminArchitecture}.tsx`) move to a new `apps/monitor`. It is a Next app on
     the same pattern as `apps/admin`, with a `typecheck` script and catalog, ownership, surface and boundary entries.
   - If a moved file imports Platform code that something else also uses, stop and list it; never copy it.
3. **Before removing any route or API, search for consumers across apps, services and the Lovable references.** Stop on
   any live consumer.
4. **ADR-2026-11-26-04: repository layout, capability allocation and the `Spineworkspace-ui-wire` build path.**
   - It records the layout, the AI Home decision and the capability table above.
   - In each app, UI code is kept apart from wiring so regenerated screens from `NirmalPrinceJ/Spineworkspace-ui-wire`
     can drop in cleanly.
   - `packages/design-system` is the canonical design system (`Spineworkspace-ui-wire` uses its `--iw-*` token set), and
     each app gets one screen map (created when its first `Spineworkspace-ui-wire` screen lands).
   - Build order: Platform, then Workbench.
   - It amends ADR-2026-11-26-03 decision 1: no `apps/ai-home`, and AI experiences out of Platform.

## Recorded, not fixed in this pass

- `scripts/audit-component-value.mjs` already drifts on `main`: six retired apps, `services/dev-mcp`,
  `packages/mcp-bridge`. Fixed only where this pass touches it.
- `scripts/detect-deploy-targets.sh` `ALL_WORKERS` disagrees with `deployment-ownership.json` (five unmanaged Workers,
  and tenants).
- `admin.spineworkspace.com` has three conflicting owner records.
- The boundary ledger's `apps/web` → `context-contracts` coupling (24 Nov) still needs a decision.
- Workbench-like routes inside `apps/platform` (`my-work`, `workbench`, `customer-success`, `communications`) are for
  the `Spineworkspace-ui-wire` Platform build to classify.

## Verification (each PR)

- `pnpm install --frozen-lockfile --offline`: the lockfile is consistent.
- `pnpm validate:config`, `check-deployable-catalog`, `check:deployment-policy`, `check-deployment-ownership`,
  `check-worker-identity`, `check-architecture-boundaries` and `check-platform-contract`.
- `node --test` over `scripts/**/*.test.mjs`: no new failures against `main` (compare counts; restore the evidence JSON
  files the p0-6 tests rewrite).
- `scripts/typecheck-apps.mjs`, plus `next build` for `apps/admin` and `apps/monitor`.
- vitest for the suites touched: `apps/platform`, `apps/web` (no new failures), `services/gateway`, `services/signals`,
  `services/mcp-gateway`, `packages/workbench-config`, `packages/connectors`.
- After PR 2: `circleci-release-plan.mjs` still selects `mcp-gateway` from a `services/mcp-gateway/` change, and
  `wrangler deploy --dry-run -c services/mcp-gateway/wrangler.toml --env prod` builds.
- After PR 3: `apps/platform` builds, its tests pass, and no remaining file imports a removed module.
- The commit-proof check passes on every commit, and every PR adds a CHANGELOG entry.
