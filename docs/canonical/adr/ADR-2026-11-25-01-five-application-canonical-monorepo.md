# ADR-2026-11-25-01: One canonical monorepo with five frontend applications

> **Deployment supersession (2026-12-02):** Decision 2’s “each independently deployable” rule for marketing, platform, agentic-home, and docs is superseded for **publish** by [ADR-2026-12-02-01](ADR-2026-12-02-01-estate-unified-frontend-deployable.md) (one estate Worker). Monorepo folders and admin / web / One Auth boundaries here remain authoritative unless a later ADR says otherwise.

**Status:** Accepted (direction). Supersedes the repository allocation only. Nothing moved, renamed or deployed by this ADR.
**Date:** 2026-11-25
**Amended:** 2026-11-26 by [ADR-2026-11-26-01](ADR-2026-11-26-01-consolidation-and-final-state.md): decision 7 (onboarding is a Platform capability; `apps/web` holds its default screens) and the final disposition of the other folders in `apps/`.
**Decider:** Founder (2026-11-25): the 25 November five-application architecture supersedes the conflicting repository allocation in the 5 November build prompts and in ADR-2026-11-12-03.
**Supersedes in part:**
- [ADR-2026-11-12-03](ADR-2026-11-12-03-platform-repository-and-product-separation.md): only the decision that `apps/web` and `apps/marketing` move to another repository.
- The 5 November build prompts (Platform Board, Platform Console, One Auth, One Access, One Access Console, Twin Workbench, MCP Marketplace, Connector Marketplace, Managed Connectors, Activation Hub, Integration Manager, Spine Tools MCP, Continuity Bridge): only their "Repository boundary" and "Final stack allocation" sections, where they place the Workbench, Platform, supporting apps and services in separate repositories.

**Keeps:** every functional requirement, security boundary and authority boundary in those documents.

## Context

Three repository decisions disagreed on 25 November 2026:

| Source | Repository allocation |
| --- | --- |
| Build prompts, 5 Nov | Workbench on Lovable, Platform and support apps on Vercel, services on Cloudflare, each in its own repository |
| ADR-2026-11-12-03, 12 Nov | This repository is the platform; `apps/web` and `apps/marketing` move out |
| Founder architecture, 25 Nov | One canonical monorepo with five independently deployable frontend applications |

The disagreement left every migration step ambiguous: a route could not be moved without first deciding which
repository it belonged to.

## Decision

1. `SpineInnovTech/spineworkspace-live` is the canonical repository.
2. It holds exactly five frontend applications, each independently deployable:

   | Application | Responsibility | Access |
   | --- | --- | --- |
   | `apps/platform` | Configure and manage the intelligence platform. Opens without onboarding | Organization founders (owners) and admins only |
   | `apps/web` | Human Workbench, 13 domains; also sign-in, sign-up and onboarding for every customer. The only app that starts with onboarding | Authenticated business users |
   | `apps/admin` | Internal control plane | Spine InnovTech operators only |
   | `apps/marketing` | Public site | Public |
   | `apps/docs` | Documentation, API and MCP references | Public |

3. Backend services keep their existing Cloudflare service boundaries in `services/`.
4. Authentication stays on the existing Neon Auth integration (ADR-2026-11-03-01).
5. Lovable is a design and implementation accelerator, not a separate canonical application. Previous
   repositories and the Lovable platform frontend are migration sources until functional parity is verified.
6. Deployment is through Lovable or direct deployment (the apps' existing Cloudflare Worker configurations).
   Vercel is not a deployment target (founder decision, 2026-11-25). Vercel status checks on pull requests are
   not release evidence. Components that depend on Vercel at runtime, such as `apps/vercel-connect` for
   organization installations and `apps/vercel-gateway`, need an owner decision before any of them is retired.
7. Onboarding is a Platform capability, served by Gateway operations; `apps/web` holds its default screens and is
   the only first-party app that starts with onboarding (founder decision, 2026-11-25; amended 2026-11-26 by
   ADR-2026-11-26-01). A customer who works only in an AI host or a frontend of their own signs up, signs in and
   onboards through the Platform-hosted pages. The Platform console does not start with onboarding and is open only to an
   organization's founder (owner) or admin: a browser session exists only for a verified owner or admin
   (ADR-2026-11-20-01), and its former `/onboarding` URL redirects to the console home.
8. The Workbench lives in `apps/web`; everything else lives in `apps/platform` (founder decision, 2026-11-25).
   The Workbench is the common hubs (Workspace, Communications, Personal, Your Twin), the domain views, and
   sign-in, sign-up, onboarding and recovery. Platform overview, host connections, integrations and marketplaces,
   capabilities and administration move from `apps/web` to `apps/platform`; the Workbench keeps one Platform link
   for founders and admins. Personal profile and preferences stay in `apps/web`, because members cannot open the
   Platform console. The Account Success Workbench of the Figma Make application (45 routes under
   `/account-success`) is the Workbench screen reference, not a runtime: its screens carry over, its Payload-based
   sign-in and storage do not. Route map: `docs/operations/account-success-workbench-route-map.md`.

## What stays in force from ADR-2026-11-12-03

Living in one repository does not relax the boundary between the product apps and the platform:

- A product app reaches the platform only through the published surface (`@spineworkspace/sdk`,
  `@spineworkspace/contracts`, `@spineworkspace/design-system`), HTTPS APIs and MCP.
- Platform code never imports a product app. Rule R25 and
  `config/governance/repository-boundary-ledger.txt` still apply: new coupling fails the gate.
- Platform logic and platform credentials do not go into a product app. The capability prepare, approve,
  execute and receipt routes in `apps/web` (finding 2 of ADR-2026-11-12-03) still move behind platform APIs.

## Consequences

- Migration moves routes between the five apps inside this repository. No route moves to another repository.
- `apps/platform-console` becomes the base of `apps/admin`. The other legacy frontends in `apps/` are mapped
  to the five apps before they are retired.
- Product-specific packages extracted from `apps/web` stay in `packages/`, behind the same import boundary.
- The extraction steps in ADR-2026-11-12-03's "Move criteria" and "Sequence" no longer apply to repository
  placement. Their boundary-cleanup steps still apply.

## Not decided here

- The order in which legacy frontends merge into the five apps.
- DNS and host changes. ADR-2026-11-12-04 still requires each host to be verified before any change.
- The retirement date of the Lovable platform frontend.
