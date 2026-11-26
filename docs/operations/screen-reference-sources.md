# Screen reference sources

Index of the screen-level references for the five applications (ADR-2026-11-26-01). The sources are Figma Make
applications (Next.js and Payload). They are references for structure, content and flow; nothing is merged from
them wholesale. Inventoried 2026-11-26 from uploads `SpinePlatform-main`, `DesignSystem-main` and
`Platform-figma-main` by file hash.

## The three sources

| Source | Files | What it is | Use |
| --- | ---: | --- | --- |
| `NirmalPrinceJ/Spineworkspace-ui-wire` (Figma Make, `0ec7bc9f5`, 2026-11-26) | 91 | Six-surface Figma Make UI build (`apps/{web,workbench,platform,ai,admin,monitor}`) using `--iw-*` tokens and referencing S001–S400 (`src/registry.ts`) plus 139 Workbench views (`src/workbench/screen-registry.ts`); environment recorded in `contracts/frontend-pairing/environments/ui-wire.figma-make.json` | **Active UI build source (replaces UX Pilot)** |
| `SpinePlatform-main` (`SpineInnovTech/SpinePlatform`, last change 2026-11-22) | 765 | The superset: entry experience, Account Success (44 routes, with customer-portfolio views), nine domain workbenches (306 routes), the `App.tsx` Platform, Workbench, Twin and Console surfaces, Developer Studio, the workbench runtime and resolver, marketing pages, and its own source-verified `docs/platform-screen-inventory.md` | **Primary reference** |
| `DesignSystem-main` (last change 2026-11-15) | 159 | An earlier fork: Account Success and the domain workbenches, on "Design Language v2" | Secondary: nothing it holds is missing from `SpinePlatform-main` except the v2 library |
| `Platform-figma-main` (exported 2026-11-26; content older) | 143 | An earlier fork: Account Success without the portfolio views, on "Design Language v2" | Secondary: same as above |

**Visual language:** "Design Language v2" (IBM Plex Sans, primary `#0070f2`) in the two secondary sources is the
superseded v2 reference. Screens take their tokens, fonts and components from `packages/design-system`
(Atkinson Hyperlegible, Fraunces, IBM Plex Mono, primary `#0176D3`). `SpinePlatform-main` already carries a copy of
the canonical v1 package; the copy is not a second source.

## Where each screen family goes

| Screen family (in `SpinePlatform-main`) | Code | Target |
| --- | --- | --- |
| Entry experience: sign-in, sign-up, recovery, invitation, onboarding, profile, preferences, security, plan and usage | `src/workbench/auth-screen.tsx`, `App.tsx` `EntryExperience`, 17 fixed paths | `apps/web` (Platform-hosted pages and personal settings) |
| Account Success Workbench, 44 routes | `src/workbench/*` (`config.ts`, `views.tsx`, `tasks.tsx`, `documents.tsx`, `twin-home.tsx`, `portfolio/`) | `apps/web`, per `docs/operations/account-success-workbench-route-map.md` |
| Domain workbenches: Business Intelligence, Sales & Pipeline, Marketing & Campaigns, Content, Finance, Revenue Operations, Product Development, Customer Support, Business Operations (306 routes) | `src/domain-workbench/*`, `src/workbench-runtime/*`, `src/workbench-resolver/*` | `apps/web` domain views (13 canonical domains; four have no reference yet) |
| Twin Workbench (role-aware Twin home, proposals, context, goals, continuity) | `App.tsx` `RoleAwareTwinWorkbench`, `src/workbench/twin-home.tsx` | `apps/web` Your Twin hub |
| Platform surface: Home, Agentic Home, Agent Task Manager, Connector, MCP and Plugin Marketplaces, My Connections, Discover, Connected AI Hosts, Business Context, Knowledge & Memory, Settings, Organization administration | `App.tsx` | `apps/platform` |
| Workbench "Platform" group: Integrations Manager, Activation Hub, MCP Pool and Portal, Pipelines, Observability, Capability Manager | `App.tsx` | `apps/platform` |
| Console (disabled in the source): Configuration, Governance, Spine Fabric, Memory, Spine Network MCP, Secrets & API keys, Managed connectors, AI Studio, Continuity bridge, Blueprint, One Auth, Access console | `App.tsx` | `apps/platform` when tenant-scoped; `apps/admin` when operator-only |
| Developer Studio: developer, platform and advanced modes, properties panel, preview | `src/workbench-studio/*` | `apps/web` per domain; `apps/platform` platform-wide |
| Marketing: home, about, platform, pricing, legal, early-access form, workbench preview | `src/components/marketing/*`, `src/components/glass/*` | `apps/marketing` |

## What is not ported

- Payload storage, sign-in and the collections (`Users`, `IdentityAuthority`, `Marketplace`, `MarketplaceRuntime`,
  `Workbench`, `Studio`, `EarlyAccessRequests`). Their shapes inform contracts only (ADR-2026-11-25-01, decision 8).
- Fixture data. The source's own inventory marks the Human Workbench and the role-aware Twin as **Simulated**
  (`canonicalEnterpriseRecords`); a ported screen reads the Gateway or shows an empty or unavailable state.
- Its marketplace layouts, where they differ from ADR-2026-11-25-02.

## Also in `SpinePlatform-main`, not yet in this repository

`docs/canonical-updates/2026-11-15/`: proposed ADR-2026-11-15-04 (single Workbench runtime and domain modules),
-05 (role and super-role composition), -06 (domain-embedded Developer Studio), -07 (visual-first Developer Studio),
six Workbench specifications (domain workbench, projection configuration, platform agentic home, developer studio,
Human Workbench IA, governance studio) and two generated registries. ADR-2026-11-16-01 cites -06 and -07 as not yet
landed.

## Source inventory documents

`docs/platform-screen-inventory.md` (2026-11-15, each screen with status and owning contract, plus the six pattern
families and the priority journey), `docs/domain-completion-inventory.md`, `docs/w6-platform-completion-audit.md`,
`docs/design-system-live-integration-matrix.md` and `docs/workbench-runtime.md`.
