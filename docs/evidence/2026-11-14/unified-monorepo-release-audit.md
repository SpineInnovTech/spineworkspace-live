# Unified monorepo and coordinated release audit

Date: 2026-11-14  
Repository: `SpineInnovTech/spineworkspace-live`  
Branch: `design/sapphire-chestnut-pilot`  
Status: local architecture and contract implementation; no deployment or production mutation

## Decision

`spineworkspace-live` is the authoritative product monorepo. The release unit is one governed
product release composed from immutable, independently deployable artifacts. It is not one
Next.js application and it is not one Worker.

- GitHub remains source authority.
- CircleCI remains build, validation, approval, promotion, evidence, and rollback authority.
- Cloudflare and the existing hosting boundaries remain runtime authorities.
- Figma and Lovable may contribute design and source changes but are not production deployment
  authorities.
- Mixed versions during rollout are expected. Compatibility, health checks, evidence, and
  per-target rollback are required; multi-service atomicity is not claimed.

## Existing repository

The requested top-level monorepo already exists:

- 15 applications under `apps/`;
- 46 service directories under `services/`;
- shared packages under `packages/`;
- a pnpm workspace and Turborepo dependency graph;
- Cloudflare Worker/OpenNext manifests owned by each deployable target;
- CircleCI configuration, environment policy, release planning, protected production promotion,
  version readback, route snapshots, automatic rollback, and release receipts.

Creating new `apps/marketing`, `apps/corporate`, `services/gateway`, or release-system directories
would duplicate existing ownership.

## Actual application ownership

| Logical surface                     | Existing source owner                 | Release artifacts                             | Current entrypoint evidence                                                                       |
| ----------------------------------- | ------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| SpineWorkspace product marketing    | `apps/marketing`                      | `marketing`                                   | `spineworkspace.com`, `www.spineworkspace.com` declared in production Wrangler config             |
| Spine InnovTech corporate marketing | `apps/marketing` host-aware runtime   | `marketing`                                   | behavior and canonical URLs are tested; production Worker route is not declared                   |
| Platform Console / Board            | `apps/platform`                       | `platform`, `gateway`                         | `platform.spineworkspace.com` declared and release guarded                                        |
| Separate Control Board candidate    | `apps/platform-console`               | none                                          | no registered production target or verified hostname                                              |
| Human Workbench                     | `apps/web`                            | `web`, `gateway`                              | `app.spineworkspace.com` in auth and release contracts                                            |
| Twin Workbench                      | `apps/web`                            | `web`, `gateway`, `iw-agent-runtime`          | `/twin` is a Workbench experience, not a separate deployment                                      |
| Domain Workbenches                  | `apps/web` projection runtime         | `web`, `gateway`                              | one runtime composes domain views from hostname and authority                                     |
| Shared authentication               | Gateway plus Web session path         | `gateway`, `web`                              | `auth.spineworkspace.com`; `apps/auth` README says it is not the current production session owner |
| Connector provisioning              | Gateway and existing connector owners | `platform`, `gateway`, `connector`, `tenants` | Gateway catalog and activation APIs                                                               |
| Public Spine Network MCP            | `apps/mcp-servers`                    | `mcp-gateway`, `gateway`                      | public MCP runtime remains separate from internal MCP Pool                                        |

`apps/portfolio` is not adopted as corporate marketing. Existing architecture evidence classifies
it as a merge-or-archive candidate, and adopting it would create a second marketing truth source.

## Existing release system

The canonical production path is `.circleci/config.yml` plus
`scripts/release/circleci-production.sh`.

It already provides:

- frozen dependency installation;
- hard deployment-policy, architecture, configuration, and governed-chain gates;
- explicit production target selection;
- immutable full source SHA;
- dependency ordering;
- OpenNext and Worker version upload/readback;
- environment-specific binding validation;
- human approval before production publication;
- serialized production publication;
- exact prior-version capture;
- frontend route snapshot and restoration;
- reverse-order automatic rollback;
- immutable release tag;
- machine-readable production release receipt.

The release planner currently registers 22 deployable targets:

- 19 backend targets;
- `web`;
- `marketing`;
- `platform`.

Changes to unregistered service directories fail closed rather than silently disappearing.

## Inconsistencies and gaps

1. The existing release plan names selected targets, but the receipt does not preserve a complete
   product baseline containing unchanged artifacts.
2. Logical product surfaces are not represented in the release artifact. One marketing artifact
   serving two brands, and one Web artifact serving Human/Twin/domain Workbenches, are implicit.
3. `apps/platform-console` has no production target or hostname. It must not be silently treated as
   deployed through `apps/platform`.
4. Corporate marketing is implemented in `apps/marketing`, but neither
   `spineinnovtech.spineworkspace.com` nor `spineinnovtech.com` appears in the production Wrangler
   routes. DNS and Worker ownership require explicit review.
5. `.circleci/deploy.yml`, `.circleci/rollback.yml`, and
   `.circleci/deploy-environments.json` describe older test/dev Smart Deployment paths. The
   canonical `.circleci/config.yml` says the remote TEST fleet is retired and protected production
   uses `circleci-production.sh`. The legacy rollback jobs intentionally fail and must not be
   presented as the canonical rollback path.
6. The CI hard gate builds all packages, while the production planner selectively publishes
   targets. Fine-grained dependency-aware build reduction remains incomplete.
7. Typecheck, lint, and broad unit tests are currently non-blocking signals in CircleCI because of
   tracked debt. They do not satisfy the requested all-hard-gates release posture.
8. The production receipt records selected deployed versions and rollback references, but there is
   no retained previous full product manifest to compose a partial release against.
9. No staging release proving product marketing, Platform, Human/Twin Workbench, user and
   organization connector bindings, MCP invocation, and governed evidence was executed in this
   pilot.

## Implemented release-manifest contract

`config/deployments/product-release-topology.json` now maps logical product surfaces to existing
artifact targets without creating applications or services.

`scripts/release/product-release-manifest.mjs` composes
`spineworkspace/product-release-manifest/v1`:

- one release ID and source commit;
- environment and topology digest;
- every registered release artifact;
- `deployed` versus `reused` disposition;
- exact immutable artifact version and source commit;
- rollback version reference;
- logical surfaces and their resolved artifacts;
- entrypoints and route-evidence status;
- known topology gaps.

A partial release fails closed if a non-selected target has no prior immutable artifact. This is
the required behavior for a complete product baseline: unchanged components are reused explicitly,
not omitted.

The new contract test is included in the existing CircleCI hard release-planning gate. It is not
yet called by the production publisher because a trusted retained previous-manifest source must be
defined first. Wiring it without that baseline would create false release evidence.

## Next controlled implementation

1. Choose and verify the retained manifest store and immutable lookup key.
2. Import the last successful full product manifest before release planning.
3. Compose the candidate manifest after artifact upload and before route activation.
4. Verify every logical surface against the candidate versions.
5. Persist the manifest beside the existing production receipt and immutable release tag.
6. Make rollback consume one manifest's per-target versions and route snapshot.
7. Decide whether `apps/platform-console` is merged into `apps/platform`, independently deployed,
   or retired.
8. Explicitly approve and verify corporate DNS/Worker route ownership before declaring
   `spineinnovtech.com` deployed.
9. Reconcile or retire the legacy CircleCI deploy/rollback files so operators see one canonical
   path.
10. Run a staging release and retain route, health, authorization, connector, MCP, governance, and
    rollback evidence before requesting production promotion.
