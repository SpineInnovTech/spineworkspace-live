# ADR-2026-11-26-02: Development, hosting and authority are separate; three planes; one Cloudflare runtime

**Status:** Accepted
**Date:** 2026-11-26
**Decider:** Founder (direction given 2026-11-26: "Spine owns the intelligence, context and governance. Applications can
live anywhere"; the three-plane application structure; the Lovable Platform console; Account Success as the first
proof)
**Amends:** [ADR-2026-11-25-01](ADR-2026-11-25-01-five-application-canonical-monorepo.md) (all five apps in this
repository; Lovable only an accelerator), [ADR-2026-11-26-01](ADR-2026-11-26-01-consolidation-and-final-state.md)
decisions 2 and 3, [ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md)
decision 5 (project bases)
**Keeps:** ADR-2026-11-16-01 decisions 1, 3, 7, 8 and 9; ADR-2026-11-26-01 decisions 1, 4, 5 and 6; ADR-2026-11-03-01
**Evidence:** [`2026-11-26 live frontend inventory`](../../evidence/2026-11-26/live-frontend-inventory.md); reuse map
`docs/operations/architecture-reuse-map.md`

## Context

On 26 November the founder separated where an application is built, where it runs and who holds authority, and asked
for one place to see what is deployed and whether the whole flow works. A read of production the same day found that
`platform.spineworkspace.com` is served by a Lovable app, not by `apps/platform`; that both deploy to the same Worker;
that no deploy names its commit; and that both Lovable apps keep their own Supabase records for organizations,
members, accounts, tasks and connections.

## Decision

1. **Three concerns, three owners.**

   | Concern | Owner | Rule |
   | --- | --- | --- |
   | Development | Any tool: Lovable, v0, Figma, UX Pilot, Claude Code, Codex, Cursor, Replit | Builds UI, routing and frontend state |
   | Hosting and deployment | Cloudflare (Workers Builds, Wrangler, deployment APIs) for every first-party app and service | Builder-native hosting only for previews; docs may publish through Mintlify |
   | Authority | Spine Intelligence Platform | Identity, tenants, roles and permissions, connector credentials, MCP Pool, business context, Twin runtime, approvals, governed execution, audit and continuity |

   A development tool never holds production Cloudflare credentials and never becomes an authority: no sign-in of its
   own, no business database, no approvals or execution of its own.

2. **Three planes, six applications.** The corporate site stays in `SpineInnovTech/spinemarketing`. Twin is a shared
   capability inside the applications, not an application.

   | Plane | Application | Host | Role |
   | --- | --- | --- | --- |
   | Experience | Workbench | `app.spineworkspace.com` | Universal Workbench, Canvas and Twin |
   | Experience | Marketing | `spineworkspace.com` | Product website |
   | Experience | Docs | `docs.spineworkspace.com` | Developer documentation and API reference (Mintlify) |
   | Control | Platform | `platform.spineworkspace.com` | Customer Intelligence Platform console |
   | Control | Admin | `admin.spineworkspace.com` | Internal administration and infrastructure stack management |
   | Observability | Monitor | `monitor.spineworkspace.com` | Live architecture, wiring, runtime flows and proof evidence |

   Admin manages and changes; Monitor only observes. A change started from Monitor goes through Admin's governed
   capabilities. Admin calls the Cloudflare, Neon, GitHub and other provider APIs through server-side capabilities and
   is not a second infrastructure engine. Monitor uses existing telemetry and OpenTelemetry-compatible instrumentation,
   not a new observability backend.

3. **An application lives where its development tool can edit it.** Applications built by coding agents or v0 live in
   `apps/` of this repository and use workspace packages. Applications built in Lovable live in their own GitHub
   repositories under `SpineInnovTech`, are recorded as external surfaces in
   `config/deployments/product-release-topology.json`, and consume the shared packages as versioned packages. Today
   that is the one-way `spine-sync` lock; next, a package registry. Shared code is imported, never copied.

4. **The Platform console is the live Lovable app** (`archive-to-app-bridge-85`, Lovable project `801cd4e6`). It
   replaces Lovable project `d407f1ea` named in ADR-2026-11-16-01, decision 5. `apps/platform` deploys to the same
   Worker, so it is frozen as a release target: the release plan refuses it and the deployment ownership registry
   marks it not releasable. Its tested logic is ported where it is better, and it is retired once the Lovable console
   matches it. The legacy Control Board routes inside it (fleet, tenants, registries, releases, incidents,
   reconciliation, access) and its architecture and estate pages are source material for Admin and Monitor.

5. **One universal Workbench runtime composes domains.** Each user's Workbench is composed from their authorized
   domains, role, organization type and context. The server resolves it; the browser cannot grant itself anything.
   Domains are packages of manifests, views and components, not applications. The domain definitions in
   `packages/workbench-config` and the domain-view registry in `apps/web` are the starting point.

6. **Two pipelines, one standard.**
   - Backend services build and deploy through Workers Builds.
   - Frontends build and deploy through Workers Builds connected to their repository: a root directory in this
     repository, or a Lovable repository.

   Every deploy carries two markers. The build marker (`BUILD_COMMIT`, `BUILD_BRANCH`, `BUILD_ID`, `BUILD_RUNNER`) is
   baked into the Worker and returned by `/health`. The deployment marker is the Cloudflare version: its tag is the
   12-character commit, and its message is `<commit> <runner>/<build id>`. The Worker is identified by the Cloudflare
   version itself. Standard: `docs/operations/deploy-markers.md`.
   Production promotion stays controlled, with rollback. GitHub is canonical; Bitbucket is a one-way mirror.

7. **Admin is held to a higher bar:**
   - multi-factor authentication, and step-up authentication for sensitive actions;
   - protected previews and restricted sessions;
   - audited releases;
   - server-side authorization on every privileged request;
   - no master credentials in the frontend or its development agent.

8. **Prove one application first.** Account Success (`cs.spineworkspace.com`, Lovable project `7961e42c`) runs the full
   path:
   1. Lovable;
   2. GitHub;
   3. Workers Builds preview, with markers;
   4. One Auth sign-in;
   5. live Gateway data, with its Supabase records replaced;
   6. a governed action;
   7. an audit record;
   8. production promotion.

   The same pattern then goes to the Platform console, Admin and the Workbench. A second domain (Sales) on the same
   components then proves the Workbench is domain-agnostic.

## Consequences

- Owner actions before the first Workers Builds deploy:
  - connect the Cloudflare Workers & Pages GitHub app, or issue a Cloudflare token with Workers Builds permission
    (this session's token is refused by the Builds API);
  - transfer the two Lovable repositories into `SpineInnovTech`;
  - set up the Bitbucket mirror.
- The Platform console's Supabase records (organizations, members, invitations, tenant configuration, workspaces,
  onboarding) and its Clerk sign-in move to the Gateway and One Auth. Account Success's Supabase records (accounts,
  tasks, connections, insights, calendar events) move to Gateway reads.
- `apps/monitor` and the Admin infrastructure stack are new work, built from the existing registries, the Gateway
  catalogue (`/api/v1/platform/*`, `/health/ready`, `/api/v1/control-registries`) and the Cloudflare and provider APIs.
- Wiring status in Monitor uses one scale, L0–L6: designed, implemented, contracted, wired, reachable, functional,
  proven. It maps the existing screen statuses (Descriptive, Placeholder, Wired, Working) and the connection lifecycle
  onto one ladder.

## Not decided here

- The package registry for versioned packages (GitHub Packages or npm).
- The tool and repository for Monitor and Admin: this repository with coding agents, or Lovable.
- Whether domain packages move to a top-level `domains/` folder. The manifest contract comes first; files move only
  when a second consumer needs them.
- The builder for the product website.
