# Architecture reuse map (2026-11-26)

The founder's target structure (ADR-2026-11-26-02) mapped against what exists. **Reuse** means it exists and is used.
**Extract** means it exists inside one app and must move into a shared package before a second consumer can use it.
**Build** means nothing usable exists. Counts are from this repository's `main` and the two Lovable repositories on
2026-11-26. "Importers" counts files outside the package that import it.

## Applications

| Target | Exists today | Verdict |
| --- | --- | --- |
| Workbench (`app.`) | `apps/web`, live (Next.js); domain views in `apps/web/components/l1/<domain>` with a domain-view registry and runtime resolver; Canvas in `components/canvas`; Twin in `components/iw/twin`, `components/workbench/twin`, `app/workspace/twin` | Reuse |
| Platform (`platform.`) | Lovable `archive-to-app-bridge-85`, live. `apps/platform` (586 files, 990 tests) is frozen | Reuse the Lovable app; port from `apps/platform` |
| Admin (`admin.`) | `services/admin` API only. Operator screens exist as the legacy Control Board in `apps/platform/app/(control)/control/*`: fleet, tenants, registries, releases, incidents, reconciliation, access. `apps/platform-console` is the named base (ADR-2026-11-25-01) | Extract the Control Board; build the infrastructure stack |
| Monitor (`monitor.`) | Nothing deployed. Material: `apps/platform` `/architecture`, `/estate/*`, `/tailadmin-architecture`; Gateway `/health/ready`, `/api/v1/platform/{services,endpoints,openapi.json}` (137 operations), `/api/v1/control-registries`; `services/telemetry`; `services/conformance` (authority, boundaries, execution-chain and ownership suites) | Build, from these sources |
| Marketing (`spineworkspace.com`) | `apps/marketing`, live (Next.js) | Reuse |
| Docs (`docs.`) | `apps/docs` (Next.js); Mintlify runs on pull requests | Reuse Mintlify; decide whether `apps/docs` stays |
| Account Success (`cs.`) | Lovable `account-success`, live; the first proof | Reuse |

## Shared packages

| Target package | Exists today | Verdict |
| --- | --- | --- |
| design-system | `packages/design-system` (canonical tokens and primitives) | Reuse |
| ui | `packages/ui` (68 files, 8 importers), overlapping the design-system primitives | Merge into design-system |
| app-shell | Shells in `apps/web` (`ia-app-shell`); the design system's shells are deprecated under `/legacy` | Extract |
| sdk | `packages/sdk` (41 files, 6 importers) and `packages/gateway-sdk` (3 importers): two Gateway clients | Reuse `sdk`; fold `gateway-sdk` into it |
| contracts | `packages/contracts`, plus `connector-contracts`, `context-contracts`, `projection-contracts` | Reuse |
| auth | One Auth client in the apps; `packages/auth` has 1 file and no importers | Extract the One Auth client; retire the stub |
| authorization | `packages/rbac` (5 files, no importers); permission resolution in the Gateway and `packages/capability` (79 files, 92 importers) | Reuse `capability`; retire `rbac` |
| workbench | `packages/workbench-config` (85 files, 156 importers); `packages/workbenches` (146 files, 1 importer); the runtime in `apps/web` | Extract the runtime from `apps/web` |
| canvas | `apps/web/components/canvas` | Extract when a second app needs it |
| twin | `apps/web` Twin components; `twin-interfaces` in the `spine-sync` manifest | Extract |
| capabilities | `packages/capability` | Reuse |
| business-context | `packages/context` (99 importers), `packages/spine-entities`; Entity360 schemas in `apps/web/components/iw/config` | Reuse; extract Entity360 views |
| domain-registry | `packages/workbench-config/src/domain-workbenches.ts`; `apps/web` `l1-domain-views-ssot.ts`, `domain-route-manifest.ts` | Reuse; add the manifest contract |
| domain-components | Per-domain views in `apps/web/components/l1/*` and `packages/workbenches/src/*` | Extract shared business components (Account360, Timeline, Risk register) |
| infrastructure | `packages/cloudflare-adapters` (11 files, 25 importers) | Reuse for Cloudflare; build for Neon, GitHub and Bitbucket |
| observability, topology, telemetry | `services/telemetry`; `packages/analytics` (no importers) | Build, on existing telemetry |
| deployment, release | `scripts/release/*` (379 tests), `config/deployments/*` | Reuse as tooling, not a package |
| evidence | `docs/evidence/*`, the verify scripts in `scripts/` | Reuse |
| testing | `services/conformance`; `packages/integration-tests` (no importers) | Reuse `conformance`; retire the stub |

No importers, candidates to retire: `rbac`, `auth`, `analytics`, `integration-tests`, `platform-mfe`, `one-access-ui`.

## Domains

The canonical domains are defined in `packages/workbench-config`. Views exist in `apps/web/components/l1` for account
success, technical account success, sales, salesops, revops, marketing, content, finance, legal, human resources,
product engineering, service, support, ops, bizops, founderops and personal. Several are outside the 13 (student-teacher,
procurement, it-admin, book-of-records) and need a keep-or-retire decision. A top-level `domains/` folder is a later
move. First, define the manifest contract (views, roles, entities, capabilities, projections, modes, context scope)
over what `workbench-config` already declares.

## Registries: one source for Admin and Monitor

Five overlapping registries describe applications and services today:

- `config/runtime-ownership.json`
- `config/deployments/deployable-catalog.json` (77 entries)
- `config/deployments/deployment-ownership.json` (27 units)
- `config/deployments/product-release-topology.json`
- `config/product-surfaces.json`

They are kept consistent by separate checks. The Application and Service Registries in Admin, and Monitor's topology,
read these files plus the Gateway catalogue. They are not a sixth registry. Merging the five is a separate decision.

## Wiring ladder (Monitor)

| Level | Meaning | Existing signal |
| --- | --- | --- |
| L0 Designed | Intended dependency defined | Screen inventory, route maps |
| L1 Implemented | Code exists | Repository |
| L2 Contracted | Operation and schema published | Gateway `/api/v1/platform/endpoints` (`handlerVerified`) |
| L3 Wired | Consumer calls the operation | Contract lock (`spine-sync`), SDK usage |
| L4 Reachable | Deployed endpoint answers | `/health`, `/health/ready` |
| L5 Functional | Real signed-in operation succeeds | Connection-state resolver readiness, proof scripts |
| L6 Proven | Readback, audit and continuity verified | `docs/evidence/*`, conformance suites |

## Markers and pipelines

Workers Builds supplies `WORKERS_CI_COMMIT_SHA`, `WORKERS_CI_BRANCH` and `WORKERS_CI_BUILD_UUID`. The Gateway, Tenants
and frontend releases already tag versions with `production-candidate-<sha>`. The other Workers carry no marker: their
deployments show only "Automatic deployment on upload". The standard in ADR-2026-11-26-02, decision 6, extends one
marker to every Worker in both pipelines.
