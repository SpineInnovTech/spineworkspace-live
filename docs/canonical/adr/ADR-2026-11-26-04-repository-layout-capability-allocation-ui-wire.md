# ADR-2026-11-26-04: Repository layout, capability allocation and the Spineworkspace-ui-wire build path

**Status:** Accepted; decisions 2 and 5 amended by [ADR-2026-11-26-05](ADR-2026-11-26-05-six-applications-canonical-structure.md) (Agentic Home is an application; Monitor is a section of Admin)
**Date:** 2026-11-26
**Decider:** Founder. The founder approved the layout plan, `docs/plans/2026-11-26-repository-layout-and-capability-allocation.md`, and asked on the same day for the repository organization to be completed.

**Amends:** [ADR-2026-11-26-03](ADR-2026-11-26-03-six-applications-ecosystem-layer-tenant-connections.md) decision 1. There is no `apps/ai-home`, and AI experiences leave Platform.

**Keeps:** ADR-2026-11-26-03 decisions 2–10, and ADR-2026-11-26-02 (Twin is a shared capability, not an application; a development tool or external UI build never becomes an authority).

## Context

The plan reorganizes the repository in three pull requests:

- **PR 1** (#876): the root layout.
- **PR 2** (#877): apps and services.
- **PR 3** (this record): capability allocation out of `apps/platform`, a new `apps/monitor`, and this ADR.

UIs are being rebuilt from [`NirmalPrinceJ/Spineworkspace-ui-wire`](https://github.com/NirmalPrinceJ/Spineworkspace-ui-wire). So code moves by responsibility; nothing is ported for feature parity.

## Decisions

1. **The layout.**

   | Folder       | Holds                                                       |
   | ------------ | ----------------------------------------------------------- |
   | `apps/`      | `web`, `platform`, `admin`, `monitor`, `marketing`, `docs`  |
   | `services/`  | Every Worker                                                |
   | `packages/`  | Shared libraries                                            |
   | `infra/`     | Terraform, Docker, secrets and infrastructure configuration |
   | `config/`    | The one configuration root                                  |
   | `contracts/` | Cross-repository contracts                                  |

   `sql-migrations/`, `docs/`, `scripts/`, `tests/`, `tools/`, `patches/`, `vitest-stubs/` and `data/` stay where they are.

2. **No `apps/ai-home`.** No AI Home capability has a different user, its own release, its own security boundary, or works without the Workbench's context.

   | Capability                                                                      | Owner                                                          |
   | ------------------------------------------------------------------------------- | -------------------------------------------------------------- |
   | Conversation and investigation, generated insights, Twin activity and approvals | `apps/web` (the Workbench's Twin home)                         |
   | Memory inspection                                                               | Personal in `apps/web`; organization policy in `apps/platform` |
   | Autonomy and notification settings                                              | `apps/platform` (rules) and `apps/web` (preferences)           |
   | Models, routing, domain enablement                                              | `apps/platform` (controls)                                     |
   | Model playground, route testing                                                 | `apps/admin`                                                   |

   `packages/twin` is created when a second app needs Twin. **This flips if** an AI-first product for a different buyer is wanted; AI Home then becomes its own app on top of `packages/twin`.

3. **AI experiences leave Platform; the AI controls stay.**

   Removed, not ported:
   - `/intelligence/twin` and `/intelligence/twin/agents`;
   - `/twin` and `/intelligence/playground`;
   - `app/api/v1/twin/*` and `app/api/v1/workspace-twin`;
   - `components/twin` and `lib/twin*`;
   - the twin server modules only those used (`retired-twin`, `twin-context`, `twin-runtime`) and the twin verification scripts.

   Kept: `/intelligence/{models,routing,domains}` and `/memory`. `/intelligence` now opens Domain Intelligence. Every in-app link to Twin goes to the Workbench Twin home (`app.spineworkspace.com/workspace/twin`) through `twinHomeHref`. The Playground and Contributors modes of `IntelligenceConsole` went with their pages.

   The Control Board's sign-in landing went with it: a platform owner now lands on `/overview` like any other administrator, and no one is sent to `/control`.

4. **Operator surfaces leave Platform.** The Control Board is removed and kept as source material for Admin, which already has these surfaces:
   - pages: `app/(control)`, `/command-center`;
   - components: `components/control`;
   - APIs: `control-console`, `control-reconciliation`, `control-registries`.

   Because `CONTROL_NAV_GROUP` is gone, a platform owner now sees platform administration. The operator link-out to the external console (`operatorConsoleNavigation`) is unchanged.

5. **Architecture and estate move to `apps/monitor`, with one shared operator check.**
   - What moved: `app/architecture`, `app/tailadmin-architecture`, `app/estate/*`, `components/estate` and the two architecture components, with history (`git mv`). Nothing outside them imported them.
   - The move first stopped on the plan's no-copy rule. The screens used Platform's `requirePlatformOwner`, and a separate operator app needs an operator check like Admin's. The founder chose option (a) of the two offered: a shared package. The other option was a read-only section inside Admin.
   - `packages/operator-auth` (`@spineworkspace/operator-auth`, private) now holds Admin's operator check, moved with history:
     - credential verification, identity, roles and scopes;
     - support access and the server-session adapter;
     - the operator database pool.

     Admin and Monitor both import it; nothing is copied.

   - `apps/monitor` is a Next app on the Admin pattern. Every page sits behind `resolveOperatorForPage()` and is read-only.
   - The estate banner's link to the removed `/control` was dropped. The record-title style is a Monitor type-scale constant (`recordTitleClass`), not an import from Platform.
   - Monitor is registered as an operator surface in `config/product-surfaces.json` and the deployment registries. `monitor.spineworkspace.com` has no route yet.

6. **Spineworkspace-ui-wire is the UI build path.** Build order: Platform first, then the Workbench.
   - In each app, UI code is kept apart from wiring: sign-in, Gateway and SDK calls, server routes, data and governance. A regenerated screen can then replace an old one without touching authority.
   - `packages/design-system` is the canonical design system. Spineworkspace-ui-wire uses its `--iw-*` token set.
   - Each app gets one screen map, created when its first Spineworkspace-ui-wire screen lands. The design model's own map is `SCREEN-MAP.md` in that repository.

## Recorded, not changed here

- **Saved Work handoff.** Platform's Twin pages opened a saved Work item from `workId`, `planId`, `grantId` or `personalActivationId`. The Workbench Twin home reads only `tab` and `projection`, and no Workbench page passes a Work selection to the projection loader, although the loader can verify one (`withRequestedSelection`). The four links (approvals list, approval decision, personal activation, HubSpot company work) keep the identifiers on the URL but now say "Open Twin in the Workbench" rather than promising the saved Work. The receiver belongs to the Spineworkspace-ui-wire Workbench Twin build; it should verify the Work through that loader path, not a new endpoint.
- `components/shell/twin-rail.tsx` (the Twin side rail in Platform's shell) remains. It now links to the Workbench Twin home. Whether Platform keeps a rail at all is for the Spineworkspace-ui-wire Platform build to decide.
- The `"internal-control"` surface value remains in Platform's types, though nothing sets it now.
- Workbench-like routes inside `apps/platform` (`my-work`, `workbench`, `customer-success`, `communications`) are still for the Spineworkspace-ui-wire Platform build to classify.
- The drift items listed at the end of the plan are unchanged.

## Verification

- `tsc --noEmit` is clean for `apps/platform`, `apps/admin`, `apps/monitor` and `packages/operator-auth`.
- `vitest` passes:

  | Project                  | Tests                               |
  | ------------------------ | ----------------------------------- |
  | `apps/platform`          | 895, after 8 moved with the screens |
  | `apps/monitor`           | 8                                   |
  | `apps/admin`             | 73                                  |
  | `packages/operator-auth` | 16                                  |

- `next build` succeeds for Platform, Admin and Monitor.
- The lockfile gained only the two new importers and Admin's workspace link (71 lines, edited by hand), and `pnpm install --frozen-lockfile --offline` passes.
- No remaining file imports a removed module.
- The route manifest test confirms every redirect lands on a page that renders.
- The removals, with their restore commits, are in [`docs/operations/archived-folders.md`](../../operations/archived-folders.md).
