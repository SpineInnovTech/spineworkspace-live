# Six-application structure: inventory and mapping

**Date:** 2026-11-26
**Decision:** [ADR-2026-11-26-05](../canonical/adr/ADR-2026-11-26-05-six-applications-canonical-structure.md)

**Status:**

- Step 1 (repository organization) is done for `apps/`.
- Step 2 (inventory) is this document.
- Steps 3–8 follow in their own pull requests.

This document maps what exists today onto the canonical structure. It moves nothing beyond what ADR-2026-11-26-05
records. Every later move uses `git mv`, checks for live consumers first, and stops when it would copy code or create
a second backend.

## 1. Top level

| Target        | Today                                                                       | State   |
| ------------- | --------------------------------------------------------------------------- | ------- |
| `apps/`       | The six applications (section 2)                                            | Matches |
| `services/`   | 46 directories, 44 with a Worker configuration (section 3)                  | Mapped  |
| `packages/`   | 62 directories (section 4)                                                  | Mapped  |
| `infra/`      | `aws/`, `config/`, `docker/`, `secrets/` (section 6)                        | Partial |
| `config/`     | One configuration root (section 7)                                          | Partial |
| `scripts/`    | About 300 files, mostly flat (section 7)                                    | Partial |
| `tests/`      | `architecture`, `e2e`, `edge`, `functional`, `integration`, `playwright`, … | Partial |
| `docs/`       | Engineering docs; ADRs in `docs/canonical/adr/` (section 7)                 | Partial |
| `.circleci/`  | `config.yml`, `deploy.yml`, `rollback.yml`, `info.yml`                      | Matches |
| `.github/`    | Templates and `CODEOWNERS`                                                  | Matches |
| `.changeset/` | Missing                                                                     | Gap     |

**Root files:**

- Present:
  - `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`;
  - `tsconfig.base.json`, `eslint.config.mjs`, `.prettierrc`;
  - `.env.example`, `.gitignore`;
  - `AGENTS.md`, `SECURITY.md`, `README.md`.
- `CODEOWNERS` is in `.github/`, which GitHub also reads.
- Missing: `CONTRIBUTING.md` and `.changeset/`.
- Root files outside the target, classified on 2026-11-26:
  - Removed, with no consumer:
    - `y`, a stray provider snippet;
    - the empty root `next.config.mjs`;
    - `wrangler.dev.toml`, `wrangler.customer-zero.toml` and `wrangler.external-users.toml`, whose entry `src/index.ts` does not exist and which name no Worker in the recorded inventory.
  - Kept, because each is read from the root:
    - `wrangler.toml` and `wrangler.jsonc`: Cloudflare Workers Builds and Wrangler resolve from the repository root;
    - `vercel.json`: the Vercel Git integration;
    - `Dockerfile`: the Cursor agent image;
    - `opencode.json`, `knip.json` and `lefthook.yml`: tool root configurations, which ADR-2026-11-26-01 keeps at the root.

## 2. Applications

| App                 | Today                                                                     | Internal layout vs target                                                                  |
| ------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `apps/web`          | Human Workbench, live on `app.spineworkspace.com` and the domain hosts    | `app/`, `components/`, `lib/` at the app root; no `src/`                                   |
| `apps/platform`     | Platform Console, release-frozen; the live site is the Lovable console    | `app/`, `components/`, `lib/` at the app root; no `src/`                                   |
| `apps/agentic-home` | New: a page saying it is not open yet, linking to the Workbench Twin home | `src/app` only; target folders are created when their code arrives                         |
| `apps/admin`        | Operator console; the Monitor section is under `/monitor`                 | `src/app`, `src/components`, `src/lib`; target sections are route groups under `(console)` |
| `apps/marketing`    | Product website, live on `spineworkspace.com`                             | `app/`, `components/`, `lib/` at the app root                                              |
| `apps/docs`         | Documentation, live on `docs.spineworkspace.com`                          | MDX content folders at the app root (`platform/`, `integrations/`, `agents/`, …)           |

**What moves into Agentic Home** (step 3). The move needs a One Auth session for `ai.spineworkspace.com` first:

- From `apps/web`:
  - `app/workspace/twin`;
  - `components/projections/twin-projection-surface.tsx`;
  - `components/workbench/twin/*`, about 15 files;
  - `lib/agents/*`, 10 files;
  - `lib/twin*`;
  - `components/cognitive-twin-chat.tsx`;
  - the Twin and agent API routes under `app/api`.
- `apps/web` keeps the contextual Twin rail and drawers that live inside everyday work.

**What becomes `src/` layouts** (step 3). This is planned app by app, never as one bulk move:

- `apps/web` and `apps/platform` each have hundreds of files. Their path aliases (`@/`), Next route trees and tests move
  together.
- Platform is release-frozen, so its move waits until the Spineworkspace-ui-wire Platform build replaces its screens.

## 3. Services: existing Workers mapped to logical boundaries

No Worker is renamed, merged or split by this mapping.

| Boundary                          | Existing directory (Worker)                                                                                                                                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| gateway                           | `gateway`; `workbench` (the Workbench edge BFF in front of `apps/web`)                                                                                                                         |
| identity, authorization           | `one-access` (trusted claims); `admin` (operator API behind `apps/admin`)                                                                                                                      |
| organization                      | `tenants`                                                                                                                                                                                      |
| spine-fabric                      | `spine` (Neon); `store` (D1 and R2)                                                                                                                                                            |
| context, projection               | `context`, `context-fetch`; `projection`                                                                                                                                                       |
| entity-resolution                 | `schema-ai`                                                                                                                                                                                    |
| knowledge, memory                 | `knowledge`; `continuity`                                                                                                                                                                      |
| connector and integration runtime | `connector`, `connector-sync`                                                                                                                                                                  |
| loader, normalizer                | `loader`, `normalizer`                                                                                                                                                                         |
| activation                        | `marketplace-installation`                                                                                                                                                                     |
| spine-network                     | `mcp-connector` (Spine Network MCP tool server)                                                                                                                                                |
| mcp-gateway, mcp-pool             | `mcp-gateway`; `mcp-pool`, plus the internal MCP Workers behind it: `integration-management-mcp`, `provider-management-mcp`, `deployment-mcp`, `ai-provider-mcp`, `dev-mcp`, `task-management` |
| capability-runtime                | `capability`                                                                                                                                                                                   |
| agent-runtime, twin               | `agent-registry`, `iw-agent-runtime`; `twin-orchestrator`, `twin-local` (local only)                                                                                                           |
| orchestration, model-gateway      | `intelligence`; `huggingface-inference`                                                                                                                                                        |
| workflow-runtime, automation      | `workflow`; `pipeline`                                                                                                                                                                         |
| governance, hermes                | `govern`, `conformance` (stop-ship assertions, no Worker); `hermes`                                                                                                                            |
| events                            | `signals`, `webhook-ingress`                                                                                                                                                                   |
| observability, audit              | `telemetry`; `session-logs`                                                                                                                                                                    |
| files                             | `folder-watcher`                                                                                                                                                                               |
| billing                           | `billing`                                                                                                                                                                                      |
| To confirm                        | `core-engine` (no stated responsibility in its entry file)                                                                                                                                     |

**Boundaries with no Worker today:**

- onboarding (in `apps/web` and the Gateway);
- configuration;
- mcp-registry (`config/marketplace`);
- skill-runtime;
- approvals, execution and reconciliation (inside `govern` and `hermes`);
- notifications;
- scheduler;
- media;
- search.

A Worker is created for one of these only when the capability cannot live in an existing one.

## 4. Packages mapped to the target groups

Public packages:

- `contracts`;
- `connector-contracts`;
- `projection-contracts`;
- `gateway-sdk`;
- `sdk`;
- `spine-network`.

Every other package is private.

| Target group                        | Existing packages                                                                                                                                      | Note for step 4                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| design-system, ui, app-shell, icons | `design-system` (canonical); `ui`, `knowledge-bank-ui`, `one-access-ui`, `platform-mfe`, `auth-connectors-mfe`, `auth-onboarding-mfe`, `domain-shells` | `domain-shells` has no `package.json`. The others are candidates to consolidate into `design-system` |
| auth, permissions                   | `auth`, `rbac`, `tenancy`, `operator-auth`, `descope-mcp`                                                                                              | `operator-auth` has one consumer (Admin)                                                             |
| contracts, schemas, types           | `contracts`, `context-contracts`, `projection-contracts`, `connector-contracts`, `spine-schema`, `spine-schema-generator`, `spine-entities`, `types`   | —                                                                                                    |
| sdk, api-client                     | `sdk`, `gateway-sdk`, `api`                                                                                                                            | —                                                                                                    |
| mcp-sdk, mcp                        | `spine-network`, `mcp-bridge`, `spineworkspace-mcp-tool-connector` (legacy prototype)                                                                  | The legacy prototype is a retirement candidate                                                       |
| connector-sdk, connectors           | `connectors`, `connector-utils`, `adapters`, `cloudflare-adapters`, `host-platform-connector`, `provider-base`, `handoff-adapters`, `coda-pack`        | —                                                                                                    |
| agent-sdk, agents                   | `adk`, `orchestrator`, `omni-router`, `model-gateway`, `intelligence`, `kernel`                                                                        | —                                                                                                    |
| projection, canvas, application     | `projection-engine`, `workbenches`, `workbench-config`                                                                                                 | —                                                                                                    |
| memory-contracts                    | `memory`, `hermes-spine-memory`, `context`                                                                                                             | —                                                                                                    |
| capabilities, skills                | `capability`, `core` (Capability Fabric runtime); `skills`                                                                                             | —                                                                                                    |
| observability, testing, utils       | `analytics`; `integration-tests`; `lib`, `bootstrap`, `config`, `config-fabric`, `discovery-fabric`, `accelerators`, `loader`, `normalizer`            | —                                                                                                    |
| Misplaced                           | `webhooks` is a Cloudflare Worker in `packages/`, next to `services/webhook-ingress`                                                                   | Reconcile before moving                                                                              |
| Probably stale                      | `db` ("Shared Supabase database connector")                                                                                                            | Check for consumers                                                                                  |
| Missing                             | `event-contracts`, `governance-policy`, `canvas-engine`, `application-engine`, `workflows`, `agents`, `domains`                                        | Created when their code moves, never empty                                                           |

**Domain packages.** The 13 domains are defined today in two packages:

- `packages/workbench-config`: `domain-catalog`, `domain-workbenches`, `domain-product-manifest` and `domain-access`;
- `packages/spine-schema`: `BUSINESS_DOMAINS`.

The deployable catalog already uses the target names, `domain-executive-strategy` … `domain-platform-administration`.
`packages/domains/<domain>/` is created one domain at a time in step 8, starting with `customer-success`, the one domain
with an active lifecycle.

## 5. Spine Fabric and memory

Spine Fabric is in services, not inside any application:

- `spine`: Neon;
- `store`: D1 and R2;
- `continuity` and `knowledge`;
- `hermes-spine-memory`: CouchDB.

No-destructive-overwrite memory, the Memory Triage Agent and the Book of Records Agent are capabilities to prove in
step 7. They are not folders to create now.

## 6. Infrastructure

| Target                           | Today                                                                                                                |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `infra/cloudflare/`              | Each service's `wrangler.toml`, `config/deployments/*`, and the five root wrangler files; no `infra/cloudflare/` yet |
| `infra/neon/`                    | `sql-migrations/` and `services/*/migrations`                                                                        |
| `infra/descope/`                 | None. One Auth is the identity authority, so Descope is a provider, not a folder of flows yet                        |
| `infra/environments/`            | `config/environments/{local,dev,test,uat,staging,prod}.yaml`                                                         |
| `infra/aws`, `docker`, `secrets` | Present. `secrets` holds references only                                                                             |

Moving Worker configuration out of the service folders changes every deploy pipeline, so it belongs to step 5.

## 7. Configuration, scripts, tests and docs

- `config/` already holds:
  - `auth`, `capabilities`, `connectors`, `deployments`, `environments`, `governance`, `hosts`, `marketplace`;
  - `model-routing.toml`, `product-surfaces.json`, `profiles`, `providers`, `services`, `runtime-ownership.json`.

  Target folders that don't exist yet are `applications/`, `domains/`, `roles/`, `mcp/`, `models/`, `agents/` and
  `feature-flags/`. They are created from these existing files, never as empty folders.

- `scripts/` is flat. Grouping it into `bootstrap/`, `build/`, `deploy/`, `migrate/`, `validate/`, `smoke/`,
  `reconcile/`, `inventory/` and `maintenance/` changes every `package.json` script and CircleCI step that names a
  path. It is a step 5 pull request of its own.
- `tests/` already has `architecture`, `integration`, `e2e`, `edge` and `functional`. The `contract`, `security`,
  `tenant-isolation`, `cross-host`, `performance` and `acceptance` suites are added with the tests that need them.
- `docs/` keeps ADRs in `docs/canonical/adr/`, and every ADR link points there. A move to `docs/adr/` is one
  link-rewriting pull request, not part of this one.

## 8. Next pull requests

1. **Agentic Home session.**
   - The One Auth session exchange for `ai.spineworkspace.com`, through the existing Gateway; no new authentication.
   - Then move the Twin home from `apps/web`.
2. **Admin sections.** Group Admin's console routes into the target sections. This is a route-group change only.
3. **Package consolidation.** UI packages into `design-system`, contracts, and the `webhooks` Worker.
4. **Infrastructure and CI.** `infra/cloudflare`, script grouping, and host corrections (`admin.spineworkspace.com`).
5. **Domain packages.** `packages/domains/customer-success` first.
