# ADR-2026-12-06-01: Two frontend applications — Marketing and Platform

**Status:** Accepted — founder direction, 2026-12-06. The conditions in the "Conditions" section and the choice in
the "Open choice" section are recommendations awaiting founder confirmation.

**Supersedes:**
- [ADR-2026-12-04-01](ADR-2026-12-04-01-one-auth-is-a-gateway-capability.md) decision 5 (six applications). Its
  decisions 1–4 stand: One Auth is in the Gateway, `apps/one-auth` and `apps/workbench` are retired, and `apps/web`
  exits in phases.
- [ADR-2026-12-02-02](ADR-2026-12-02-02-spine-fabric-application-and-domain-packages.md), as far as Spine Fabric
  being an independent application. It becomes a module of `apps/platform`.
- [ADR-2026-11-26-05](ADR-2026-11-26-05-six-applications-canonical-structure.md) and
  [ADR-2026-11-25-01](ADR-2026-11-25-01-five-application-canonical-monorepo.md) decision 2, for their application sets
  and deployables.

**Revives:** [ADR-2026-11-04-02](ADR-2026-11-04-02-separate-hosts-for-platform-control-surfaces.md). It placed the
operator Control Board inside `apps/platform`; it was split out into `apps/admin` later.

**Unchanged:**
- [ADR-2026-12-02-04](ADR-2026-12-02-04-one-auth-clerk-canonical.md): Clerk is the identity provider.
- [ADR-2026-12-02-07](ADR-2026-12-02-07-workbench-repositories.md): Workbenches live in their own repositories and
  consume the Platform by contract.
- [ADR-2026-12-03-01](ADR-2026-12-03-01-platform-console-canonical-reconciliation.md): Bitbucket is the release
  authority.

---

## Decision (founder)

1. **There are exactly two frontend applications.**
   - **`apps/marketing`** is the public entry point. It holds the homepage, the product and platform overview,
     solutions and use cases, the connector ecosystem, pricing, documentation, login and signup.
   - Login and signup talk directly to One Auth in the Gateway.
2. **`apps/platform` is one authenticated application with one shell.** It holds thirteen modules:
   - Platform Console;
   - AI Agentic Home;
   - Integration Manager;
   - MCP Manager;
   - Capability Manager;
   - Spine Fabric;
   - Memory & Continuity;
   - Memory Queue;
   - Governance;
   - Service Manager;
   - Automation;
   - Observability;
   - Administration.

   They share one navigation system, one identity and organisation context, one authorisation model and one platform
   SDK.
3. **Consolidate, don't rebuild.** The existing Platform, Admin, Agentic Home, Governance, Memory Queue, Service
   Manager and Spine Fabric frontends move into `apps/platform`. They keep their screens, functionality, API bindings
   and service contracts.
4. **Operator and customer administration share the application but not the permission boundary.**
5. **The Platform stays headless.** Every capability remains consumable through APIs, SDKs and MCP, and Human
   Workbenches stay optional.

## State on 2026-12-06 (`main` e0f02aec7 and Cloudflare, read only)

| Source | Size | Live | Note |
| --- | --- | --- | --- |
| `apps/platform` | 156 pages, 74 route handlers | **No.** `platform.spineworkspace.com` serves `spineworkspace-platform`, built from the external Lovable app | Most of the thirteen modules already exist here as Console sections. |
| `apps/marketing` | 34 pages | Yes. `spineworkspace.com` and `www` serve `spineworkspace-marketing` | |
| `apps/spine-fabric` | 2 routes, 28 registry modules | **Yes.** `fabric.spineworkspace.com` serves `spineworkspace-fabric`, an OpenNext build from 2026-12-03 | Live host, so it needs a redirect. |
| `apps/agentic-home` | 1 page, 5 BFF routes | No Worker | |
| `apps/admin` | 39 pages, 1 route | **Never deployed.** Its production name `spineworkspace-admin` collides with `services/admin` | `admin.spineworkspace.com` serves the `services/admin` JSON API, which holds `DATABASE_URL`. Deploying `apps/admin` would overwrite that API. |
| `apps/docs` | 11 pages, Mintlify `docs.json` | No `docs.*` Worker | |
| `packages/*-ui` | `platform-ui`, `spine-fabric-ui`, `agentic-home-ui`, `marketplace-ui` and `workbench-ui` are one-file stubs; `governance-ui` is used by `apps/platform` | No | `packages/app-shell` is used by `agentic-home` and `spine-fabric`, not by `apps/platform`. |

## Conditions (recommended; they make decision 4 safe)

1. **The platform Worker holds no privileged credential.** The Administration module reaches estate data only through
   `services/admin` (the admin API) and the Gateway, using an operator credential. `apps/admin`'s `ADMIN_API_KEY` and
   its direct service and database URLs (`lib/estate/*`) do not move into `apps/platform`. Co-locating them with the
   customer application would let one SSR defect expose operator infrastructure to tenant traffic. That was the reason
   for splitting out `apps/admin`.
2. **The operator boundary is enforced on the server, not by hiding navigation.**
   - `@spineworkspace/operator-auth` resolves operator identity.
   - Customer organisation administrators never resolve to operator roles.
   - Operator routes return 403, not an empty page, to anyone without an operator identity.
3. **There is one shell.** `apps/platform`'s shell is the base. `packages/app-shell` is either adopted as that shell or
   retired; there are not two.
4. **One primary host, `platform.spineworkspace.com`.** `fabric.spineworkspace.com` keeps serving until `apps/platform`
   serves `/fabric`, then redirects there. `admin.spineworkspace.com` stays the admin API's host; the operator
   interface lives at a `platform` path. Hosts that were never live (`ai.*`, `docs.*`) are not created.
5. **The production cutover goes through the release authority.** `apps/platform` replaces the Lovable build on
   `platform.*` only through the guarded Bitbucket release, after authenticated acceptance:
   1. Gateway sign-in;
   2. organisation resolution;
   3. one read per module;
   4. one governed proposal, approval, execution and readback.

   The rollback version is recorded.

## Open choice (founder): where module code lives

- **A, recommended.** Modules live inside `apps/platform`, matching the directory tree in the founder's direction.
  - The five unused experience packages are retired.
  - Workbenches link to Platform modules through the handoff instead of embedding them.
  - A module becomes a package only when a second, real consumer exists.
  - This amends ADR-2026-12-02-03, as far as experience packages are concerned.
- **B.** Modules live in `packages/*-ui`, and `apps/platform` composes them.
  - Workbench repositories can embed them.
  - Cost: thirteen published, versioned UI packages that external builds depend on.

## Phases

| Phase | Work | Exit |
| --- | --- | --- |
| C0 | Record this decision. Fix the `spineworkspace-admin` name collision, so that `apps/admin` is not a release target and can never overwrite the admin API. | ADR merged; deployment-ownership passes |
| C1 | Spine Fabric and Agentic Home become `apps/platform` modules: screens, 5 BFF routes and the Fabric registry. | Required gates green; `/fabric` and `/agentic` served by `apps/platform` locally |
| C2 | Documentation moves under `apps/marketing` (`/docs`), or stays published by Mintlify and is linked from Marketing (to decide). | Docs reachable from Marketing |
| C3 | Administration becomes an `apps/platform` module under conditions 1 and 2. | Operator routes refuse a customer administrator; no privileged secret in the platform Worker |
| C4 | `apps/platform` replaces the Lovable build on `platform.spineworkspace.com` (condition 5); `fabric.*` redirects. | Acceptance evidence and rollback version recorded |
| C5 | Retire `apps/admin`, `apps/agentic-home`, `apps/spine-fabric` and `apps/docs`, their Workers Builds bindings and release targets, and (with A) the unused experience packages. | Six application directories reduced to two, plus `apps/web` until its own exit |

`apps/web`'s exit (W1–W4, ADR-2026-12-04-01) continues in parallel. When both finish, `apps/` holds `marketing` and
`platform`.

## Consequences

- One frontend release unit for everything that requires sign-in, with one blast radius. Conditions 1 and 2 are what
  keep that blast radius from including operator infrastructure.
- Cloudflare Workers to retire after C5: `spineworkspace-fabric`. A `spineworkspace-agentic-home` or
  `spineworkspace-docs` Worker never existed. `spineworkspace-admin` stays as the admin API.
- Figma Make or Lovable imports from this repository: two, Marketing and Platform.
- #894, the frontend estate PR, proposed an "estate unified" deployable on 2026-12-02. This decision supersedes it,
  with one difference: Marketing stays separate.
