# IntegrateWise Workspace System Inventory and Modernization Baseline

**Date:** 2026-08-21  
**Status:** Evidence-backed implementation inventory; not restored architecture authority and not deployment proof  
**Scope:** Repository roots, apps, services, packages, domain accelerators, domain connectors, MCP/distribution surfaces, data/schema assets, infrastructure, tests, and documentation

## 1. Executive conclusion

The repository is a mixed monorepo containing four materially different kinds of software:

1. browser and device applications;
2. deployable Cloudflare Workers and other runtime services;
3. reusable packages that own contracts or portable behavior;
4. source registries, migrations, documentation, distribution bundles, generated output, and historical artifacts.

Those kinds cannot be modernized with one mechanical rule. A package with no importer may be a valid public distribution, while a package containing a `wrangler.toml` is actually a deployable runtime in the wrong directory. A manifest or release archive may describe a product surface without proving it is deployed.

The immediate architectural finding is that the repository contains several parallel registries for connectors and accelerators. They overlap conceptually but do not share identifiers or a single authority chain. Domain accelerators and domain connectors should therefore remain the first implementation priority, but only after their contracts and ownership are consolidated.

The current source tree does **not** support a claim that every component is production-ready:

- the declared architecture source `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md` is absent;
- ADR 009 leaves canonical storage ownership unresolved;
- only eleven Workers are in the guarded core release profile;
- CI treats unit tests as non-blocking and typecheck/lint as signals in the current workflow;
- several components have no test suite, no static check, no component `tsconfig`, or a passing command that finds no tests;
- live provider auth, Cloudflare bindings, canonical writes, action receipts, and reconciliation were not exercised in this assessment.

## 2. Evidence and claim levels

| Level               | Meaning                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Verified source     | File, manifest, import, route, binding, or workflow exists in the current working tree.                                                    |
| Verified local      | A focused build, typecheck, or test command completed successfully in this assessment.                                                     |
| Declared runtime    | Wrangler, workflow, or release script declares a deployable surface. This is not evidence that the surface is live.                        |
| Drift / blocker     | Conflicting authorities, duplicate registries, missing tests, masked checks, orphan packages, or unresolved runtime ownership.             |
| Live proof required | Provider authentication, deployment state, external bindings, canonical writes, receipts, and reconciliation require environment evidence. |

## 3. Inventory snapshot

The container-aware workspace audit discovered 115 component candidates:

| Kind                                | Count |
| ----------------------------------- | ----: |
| Applications                        |    16 |
| Services                            |    40 |
| Packages, including nested packages |    58 |
| Tool workspaces                     |     1 |
| Total                               |   115 |

Raw standards findings were 55 errors and 81 warnings. The most common findings were 69 missing descriptions, 15 missing component `tsconfig` files, 15 masked/non-enforcing test commands, 14 missing static-check commands, 12 missing typecheck commands, 6 test files without a test script, 2 missing public/private decisions, and 2 orphan manifests. Valid Node `exports` wildcard patterns are resolved against matching source files, and pure container directories are excluded from component totals. The source-bearing `apps/mcp-servers` runtime remains a real missing-manifest finding.

## 4. Top-level repository roots

| Root                        | Disposition              | Role and evidence                                                                                     | Required action                                                                                                          |
| --------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `apps/`                     | KEEP / ADAPT             | Browser, desktop, and mobile experience surfaces.                                                     | Preserve one authoritative Workspace runtime; classify secondary shells and prototypes explicitly.                       |
| `services/`                 | KEEP / ADAPT             | Deployed runtime ownership. Forty service workspaces; eleven are in the guarded core release profile. | Separate core, supporting, experimental, and superseded services in a service registry.                                  |
| `packages/`                 | KEEP / ADAPT             | Reusable contracts and behavior, plus three misplaced Worker-shaped runtimes.                         | Enforce package standards and move deployed runtimes to `services/`.                                                     |
| `configs/`                  | ADAPT                    | Root and component templates plus a validation script.                                                | Make templates authoritative or generated from actual root config; prevent drift.                                        |
| `contracts/`                | KEEP / ADAPT             | Shared Workbench JSON schema, TypeScript contract, and changelog.                                     | Bind contract versioning to Projection Engine tests and generated artifacts.                                             |
| `infrastructure/`           | KEEP / ADAPT             | Connector, MCP, ADK, model, and Spine Network configuration.                                          | Generate or validate against code registries; never maintain an unverified parallel catalog.                             |
| `marketplace/`              | KEEP / ADAPT             | Marketplace index and IW Spine Network application declaration.                                       | Reconcile connector counts and version with source registry and release manifest.                                        |
| `mcp/`                      | KEEP / ADAPT             | Host-neutral Spine Network server declaration.                                                        | Generate/validate from the same 19-tool contract as runtime and plugins.                                                 |
| `plugins/`                  | KEEP / ADAPT             | OpenAI/Codex plugin surface for IW Spine Network.                                                     | Keep host adapter metadata separate from private implementation and validate all host variants.                          |
| `migrations/`               | MERGE                    | D1, Supabase-era, and newer operational migrations.                                                   | Register authority, order, target store, status, and supersession.                                                       |
| `sql-migrations/`           | MERGE                    | Large Postgres/Neon, D1, Flow A, domain, and historical migration families.                           | Merge into the same executable migration registry after ADR 009.                                                         |
| `supabase/`                 | ADAPT                    | Supabase configuration/migration material.                                                            | Mark active, compatibility-only, or superseded after storage authority is decided.                                       |
| `data/`                     | KEEP / ADAPT             | Two spreadsheet schema sources plus a version registry.                                               | Keep source provenance and generate deterministic outputs; remove indistinguishable duplicates.                          |
| `docs/`                     | ADAPT                    | 352 tracked documents plus generated/site copies.                                                     | Restore architecture authority, apply disposition register, and stop copied docs from masquerading as independent canon. |
| `public/`                   | ADAPT                    | Global public metadata, LLM context, brand assets, and static files.                                  | Establish owning app and generation rules.                                                                               |
| `scripts/`                  | KEEP / ADAPT             | Release, verification, migration, provisioning, seeding, and diagnostic automation.                   | Classify safe/read-only versus mutating scripts; add tests to policy-critical scripts.                                   |
| `tests/`                    | KEEP / ADAPT             | Cross-cutting functional, edge, integration, and thesis tests.                                        | Bind each test family to an explicit environment and CI gate.                                                            |
| `content-lifecycle-bundle/` | MOVE                     | Marketing content source bundle, not runtime.                                                         | Move under a content/marketing owner with publishing lifecycle metadata.                                                 |
| `hf-space-demo/`            | MOVE                     | Isolated demo surface.                                                                                | Move under examples/demos and keep outside production claims.                                                            |
| `releases/`                 | DELETE from source model | Ignored generated release archives, 44 MB locally.                                                    | Retain only in artifact storage; do not treat local archives as current release evidence.                                |
| `node_modules/`             | DELETE from source model | Ignored dependency installation, 0 tracked files.                                                     | Never inventory as product code or publish it.                                                                           |
| `playwright-report/`        | DELETE from source model | Ignored generated test report.                                                                        | Retain only as CI artifact when needed.                                                                                  |
| `test-results/`             | DELETE from source model | Ignored generated test output.                                                                        | Retain only as CI artifact when needed.                                                                                  |

## 5. Application ownership map

| Application               | Disposition     | Current role                                           | Evidence / concern                                                                                                           |
| ------------------------- | --------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`                | KEEP / ADAPT    | Authoritative Workspace web runtime and server routes. | Largest active app; locally imported by Spine service. Preserve as `app.spineworkspace.com`.                                 |
| `apps/marketing`          | KEEP / ADAPT    | Main marketing surface.                                | Has tests but no test script; broad frontend work must check this app with `apps/web`.                                       |
| `apps/marketing-sites`    | ADAPT           | Secondary site-creator/Vinext surface.                 | Needs explicit ownership relative to main marketing app.                                                                     |
| `apps/platform`           | KEEP / ADAPT    | Platform/control experience.                           | Imports config, connectors, OmniRoute, and projection contracts; must remain a control projection, not canonical data owner. |
| `apps/platform-console`   | MERGE candidate | Secondary platform console.                            | Small surface; reconcile with `apps/platform`.                                                                               |
| `apps/one-access`         | KEEP / ADAPT    | Consolidated One Access experience.                    | Imports protected Spine schema internally; no direct public schema publication implied.                                      |
| `apps/auth`               | KEEP / ADAPT    | One Access authentication entry.                       | Shared UI dependency; no tests.                                                                                              |
| `apps/activation`         | KEEP / ADAPT    | One Access activation entry.                           | Shared UI dependency; no tests.                                                                                              |
| `apps/connector`          | KEEP / ADAPT    | One Access connector entry.                            | Shared UI dependency; no tests.                                                                                              |
| `apps/one-access-console` | MERGE candidate | Secondary One Access console.                          | Reconcile with the consolidated One Access app.                                                                              |
| `apps/docs`               | KEEP / ADAPT    | Next.js documentation app.                             | Uses `type-check` instead of workspace `typecheck`; lint was being modernized concurrently.                                  |
| `apps/portfolio`          | ADAPT           | Large portfolio/reference app.                         | Fifty-two dependencies; ownership and production intent require explicit classification.                                     |
| `apps/workspace`          | MERGE / MOVE    | Three-file secondary Workspace shell.                  | Must not become a competing Workspace runtime.                                                                               |
| `apps/desktop`            | ADAPT           | Electron wrapper.                                      | Missing component `tsconfig` and typecheck.                                                                                  |
| `apps/mobile`             | ADAPT           | Expo/mobile surface.                                   | Missing component `tsconfig` and static check.                                                                               |
| `apps/mcp-servers`        | ADAPT           | Worker-shaped MCP host without a package manifest.     | Treat as a runtime container or move to `services/`; do not leave as an implicit workspace.                                  |

## 6. Service ownership map

### 6.1 Guarded core release profile

The release scripts declare this order and deploy Gateway last:

```text
pipeline → connector → mcp-connector → connector-sync → knowledge
→ continuity → intelligence → iw-agent-runtime → hermes → workflow → gateway
```

| Service            | Disposition  | Owner role                                                                         | Current quality evidence                                                              |
| ------------------ | ------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `pipeline`         | KEEP / ADAPT | Governed ingestion/promotion path and queue fan-out.                               | Source and tests exist; release-profile member.                                       |
| `connector`        | KEEP / ADAPT | Connector activation, entitlement, sync production, and managed connector runtime. | 17 focused tests passed locally.                                                      |
| `mcp-connector`    | KEEP / ADAPT | Bounded MCP execution/ingress bridge.                                              | Six test files; explicit test/prod isolation checks.                                  |
| `connector-sync`   | ADAPT        | Scheduled and queued connector synchronization.                                    | Typecheck configuration exists, but `test` currently passes with **no test files**.   |
| `knowledge`        | KEEP / ADAPT | Governed knowledge ingestion/retrieval.                                            | Test surface is much smaller than source surface; nested server manifest is orphaned. |
| `continuity`       | ADAPT        | Continuity state and context history.                                              | Test files exist but package has no test script.                                      |
| `intelligence`     | KEEP / ADAPT | Signals, intelligence, model routing, and enrichment.                              | Largest service after Gateway; focused tests exist.                                   |
| `iw-agent-runtime` | ADAPT        | Agent/Twin invocation and runtime facade.                                          | Test files exist but package has no test script.                                      |
| `hermes`           | KEEP / ADAPT | Governed execution coordination.                                                   | Local tests exist; receipt/reconciliation still needs live proof.                     |
| `workflow`         | ADAPT        | BFF/orchestration routes and service bindings.                                     | Tests exist but no static check command; holds a second domain relevance registry.    |
| `gateway`          | KEEP / ADAPT | Authenticated external/API boundary and Projection Engine adapter.                 | 17 test files; release-profile member and deployed last by policy.                    |

### 6.2 Supporting and out-of-core services

| Service                      | Disposition     | Current role / decision                                                                                          |
| ---------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------- |
| `admin`                      | KEEP / ADAPT    | Tenant/user/worker administration; validate high-risk deploy/rollback routes and authorization.                  |
| `agent-registry`             | KEEP / ADAPT    | Agent catalog and Pipeline-backed agent records; needs tests.                                                    |
| `ai-provider-mcp`            | KEEP / ADAPT    | AI-provider generation MCP surface; keep separate from connector provider catalog.                               |
| `billing`                    | KEEP / ADAPT    | Plans, subscriptions, and entitlements.                                                                          |
| `capability`                 | MERGE candidate | Thin Worker around the capability package; retain only if a real service boundary is required.                   |
| `context`                    | MERGE candidate | Thin Worker around the context package; retain only if separately deployable context ownership is required.      |
| `context-fetch`              | KEEP / ADAPT    | Bounded active-context retrieval surface.                                                                        |
| `core-engine`                | ADAPT           | Generic core runtime; reconcile overlap with Gateway, Pipeline, and agent runtime.                               |
| `folder-watcher`             | MOVE / ADAPT    | Operational ingestion utility; isolate from core production profile.                                             |
| `govern`                     | KEEP / ADAPT    | Policy and approval evaluation.                                                                                  |
| `huggingface-inference`      | KEEP / ADAPT    | Optional inference provider boundary.                                                                            |
| `integration-management-mcp` | KEEP / ADAPT    | Managed connector/integration control MCP.                                                                       |
| `marketplace-installation`   | KEEP / ADAPT    | Marketplace install state and lifecycle.                                                                         |
| `mcp-pool`                   | KEEP / ADAPT    | Internal MCP pool routing to provider, task, integration, continuity, and Spine services.                        |
| `normalizer`                 | KEEP / ADAPT    | Normalization service; package/service split must remain explicit.                                               |
| `projection`                 | MERGE candidate | Thin Worker around context/workbenches; Projection Engine remains sole composer.                                 |
| `provider-management-mcp`    | KEEP / ADAPT    | Provider management control surface.                                                                             |
| `schema-ai`                  | ADAPT           | Schema discovery/AI support; cannot mutate the protected Spine schema directly.                                  |
| `signals`                    | KEEP / ADAPT    | Replayable signal service; no committed tests currently found.                                                   |
| `spine`                      | KEEP / ADAPT    | Spine read/write runtime and Neon Workbench routes.                                                              |
| `store`                      | ADAPT           | Files/blob and database storage service; no static check command.                                                |
| `task-management`            | KEEP / ADAPT    | Task scheduling and MCP-pool dispatch.                                                                           |
| `telemetry`                  | ADAPT           | Runtime telemetry; missing typecheck.                                                                            |
| `tenants`                    | KEEP / ADAPT    | Tenant lifecycle, OAuth provider configuration, connector-sync binding.                                          |
| `twin-orchestrator`          | ADAPT           | Twin coordination facade; reconcile overlap with `iw-agent-runtime`.                                             |
| `vercel-mcp`                 | KEEP / ADAPT    | Vercel-specific MCP adapter.                                                                                     |
| `webhook-ingress`            | KEEP / ADAPT    | Webhook ingress to connector/BFF/pipeline.                                                                       |
| `loader`                     | ADAPT           | Structured/document ingestion entry; large surface without static check or tests.                                |
| `knowledge/server`           | MERGE           | Nested orphan Node server manifest. Merge into the Knowledge service or move to a separately declared workspace. |

Services outside the guarded core profile are **not** automatically deprecated. They are simply outside the current release script's environment-isolation and ordered-deployment guarantees.

## 7. Package family map

### 7.1 Domain accelerators and connectors — first implementation wave

| Package                        | Disposition        | Finding                                                                                                                                                                                        |
| ------------------------------ | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accelerators`                 | ADAPT — priority 1 | Builds locally, but has no tests. It exposes 24 registered manifests and 5 separate sync-scope IDs with no identifier overlap. The runner includes simulation/random output for unbound packs. |
| `connectors`                   | ADAPT — priority 1 | Typecheck and 33 tests pass. It contains 66 unique catalog entries, 11 domain-master classes, provider implementations, another 5-entry accelerator catalog, and resilience logic.             |
| `connector-contracts`          | KEEP / ADAPT       | High-use base contract imported throughout the repo. Add typecheck, description, schema/version validation, and secret-safe config contracts.                                                  |
| `connector-utils`              | KEEP / ADAPT       | Shared connector boundary utility. Add a static check and tests for normalization/auth helpers.                                                                                                |
| `adapters`                     | ADAPT              | No current importer; define whether these are provider adapters, handoff adapters, or deprecated compatibility code.                                                                           |
| `handoff-adapters`             | ADAPT              | No importer and no static check/tsconfig. Keep separate only for host handoff semantics.                                                                                                       |
| `host-platform-connector`      | ADAPT              | Standalone host connector with tests but no importer. Clarify distribution/runtime owner.                                                                                                      |
| `memory-repo` nested connector | MOVE / ADAPT       | Orphan-like nested package, no private decision/static check/tsconfig, and local-vault assumptions. Keep private and move behind managed connector/runtime policy.                             |

### 7.2 Core contracts and runtime libraries

| Package                | Disposition          | Finding                                                                                                                                                          |
| ---------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `types`                | KEEP / ADAPT         | Most widely consumed package; test files exist without a test script.                                                                                            |
| `contracts`            | KEEP / ADAPT         | Cross-surface contract package with tests and typecheck.                                                                                                         |
| `context-contracts`    | KEEP / ADAPT         | Bounded context contracts with tests.                                                                                                                            |
| `projection-contracts` | KEEP / ADAPT         | Projection transport contract; add tsconfig/static check.                                                                                                        |
| `workbench-config`     | KEEP / ADAPT         | Adaptive profile/config authority consumed widely; test file lacks test script.                                                                                  |
| `spine-entities`       | KEEP / ADAPT         | Canonical entity definitions.                                                                                                                                    |
| `spine-schema`         | KEEP PRIVATE / ADAPT | Protected internal schema. Already private and unlicensed; test file lacks test script. It must not become public merely because older docs call it publishable. |
| `tenancy`              | KEEP / ADAPT         | Tenant scoping and routing helpers; add static check.                                                                                                            |
| `rbac`                 | KEEP / ADAPT         | Authorization helpers; no active importer was detected, so ownership must be demonstrated.                                                                       |
| `capability`           | KEEP / ADAPT         | Heavily consumed capability contracts/logic with five test files.                                                                                                |
| `context`              | KEEP / ADAPT         | Context facade now imports the untracked adaptive-spine package; validate before accepting as canonical.                                                         |
| `loader`               | KEEP / ADAPT         | Reusable loader behavior; service owns deployment. Add component tsconfig.                                                                                       |
| `normalizer`           | KEEP / ADAPT         | Reusable normalization behavior; service owns deployment. Add component tsconfig.                                                                                |
| `orchestrator`         | KEEP / ADAPT         | Reusable orchestration behavior; add component tsconfig.                                                                                                         |
| `kernel`               | KEEP / ADAPT         | Internal composition root; add component tsconfig.                                                                                                               |
| `core`                 | ADAPT                | Generic core library with no declared dependents and no typecheck. Clarify boundary.                                                                             |
| `db`                   | ADAPT                | Small database helper with no importer; retain only with a named owner.                                                                                          |
| `lib`                  | KEEP / ADAPT         | Shared helpers with invalid export targets; remove backup duplicate after parity check.                                                                          |
| `config`               | KEEP / ADAPT         | Shared config with invalid export targets; remove backup duplicate after parity check.                                                                           |
| `bootstrap`            | KEEP / ADAPT         | Four code importers; add component tsconfig.                                                                                                                     |
| `gateway-sdk`          | KEEP PRIVATE / ADAPT | Internal Gateway contract with multiple importers. It is not in the public release script.                                                                       |
| `adk`                  | KEEP / ADAPT         | Internal agent development contracts used by Gateway/orchestrator.                                                                                               |
| `intelligence`         | KEEP / ADAPT         | Package name is `@integratewise/intelligence-contracts`; make directory and package naming consistent.                                                           |
| `model-gateway`        | KEEP / ADAPT         | Provider/model abstraction. Do not merge with OmniRoute connector/tool execution.                                                                                |
| `provider-base`        | KEEP / ADAPT         | Provider abstraction used by model gateway/schema generator.                                                                                                     |
| `omni-router`          | KEEP / ADAPT         | Connector tool routing/execution; separate responsibility from model gateway.                                                                                    |
| `adaptive-spine`       | ADAPT                | Newly added private package implementing a broad Stage 0–17 orchestration skeleton. No tests; not deployment proof. Avoid making it a second Projection Engine.  |

### 7.3 Experience and UI packages

| Package                                              | Disposition   | Finding                                                                                                                                      |
| ---------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `workbenches`                                        | KEEP / ADAPT  | Large reusable Workbench implementation. Preserve one operational layer.                                                                     |
| `domain-shells`                                      | MERGE / ADAPT | Newly manifested package with no tests/tsconfig/importer. Merge reusable domain definitions into Workbenches; do not create multiple shells. |
| `one-access-ui`                                      | KEEP / ADAPT  | Shared One Access UI with broad code usage.                                                                                                  |
| `ui`                                                 | KEEP / ADAPT  | Shared UI package with invalid export targets.                                                                                               |
| `design-system`                                      | KEEP / ADAPT  | Design package with six invalid export targets.                                                                                              |
| `platform-mfe`                                       | ADAPT         | Large micro-frontend package with no importer; decide whether it is a standalone host or legacy bundle.                                      |
| `auth`, `auth-connectors-mfe`, `auth-onboarding-mfe` | KEEP / ADAPT  | One Access/auth reusable surfaces; several require component build/test normalization.                                                       |
| `knowledge-bank-ui`                                  | ADAPT         | Standalone UI package without an importer; clarify Knowledge app ownership.                                                                  |

### 7.4 Distribution, SDK, tools, and misplaced runtimes

| Package                            | Disposition          | Finding                                                                                                                                                                                                                                                               |
| ---------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sdk`                              | KEEP PUBLIC / ADAPT  | Sole package in `publish-public-packages.sh`. Must explicitly declare publication intent and pass typecheck/test/pack checks.                                                                                                                                         |
| `spine-network`                    | SPLIT / DECIDE       | Host-neutral MCP distribution is packaged separately, but current concurrent changes rename it to scoped/private while its validator expects public unscoped `iw-spine-network`. Resolve private implementation versus public distribution as two explicit artifacts. |
| `spine-schema-generator`           | KEEP PRIVATE / ADAPT | Internal generator for protected schema/entity contracts.                                                                                                                                                                                                             |
| `skills`                           | KEEP PRIVATE / ADAPT | Skill catalog validation package; add a static check.                                                                                                                                                                                                                 |
| `coda-pack`                        | ADAPT                | Test command masks failure and component lacks tsconfig.                                                                                                                                                                                                              |
| `analytics`                        | ADAPT                | No current importer; define active product/runtime owner.                                                                                                                                                                                                             |
| `integration-tests`                | ADAPT                | `test` is non-enforcing; bind it to a real, explicitly environment-dependent command.                                                                                                                                                                                 |
| `integratewise-mcp-tool-connector` | MOVE                 | Has a `wrangler.toml`; this is a deployable Worker and belongs under `services/` if retained.                                                                                                                                                                         |
| `api`                              | MOVE                 | `hub-controller-api` Worker with D1, routes, and 7k+ LOC. Move to `services/`; do not classify as a reusable package.                                                                                                                                                 |
| `webhooks`                         | MOVE                 | Deployable Worker with `wrangler.toml`; move to `services/` or merge into webhook ingress.                                                                                                                                                                            |
| `hermes-spine-memory`              | ADAPT                | No importer; decide whether it is an execution-memory contract or superseded experiment.                                                                                                                                                                              |

### 7.5 Duplicate and orphan package material

| Path                                | Disposition | Reason                                                         |
| ----------------------------------- | ----------- | -------------------------------------------------------------- |
| `packages/config-backup-1782830543` | DELETE      | Ignored duplicate name; excluded from workspace.               |
| `packages/lib-backup-1782830543`    | DELETE      | Ignored duplicate name; excluded from workspace.               |
| `packages/core/capability-registry` | MERGE       | Nested orphan manifest overlaps the active capability package. |
| `services/knowledge/server`         | MERGE       | Nested orphan package not included by workspace globs.         |

Deletion should occur only after a tracked parity/lineage check because it is destructive.

## 8. Domain accelerator and connector evidence

### 8.1 Verified local results

| Check                                            | Result                                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `@integratewise/accelerators` typecheck/build    | Passed                                                                                                              |
| `@integratewise/accelerators` tests              | 4/4 passed across 1 file                                                                                            |
| `@integratewise/connectors` TypeScript check     | Passed                                                                                                              |
| `@integratewise/connectors` tests                | 34/34 passed across 5 files                                                                                         |
| `@integratewise/connector` service tests         | 17/17 passed across 2 files                                                                                         |
| `@integratewise/connector-sync` service tests    | 6/6 passed across 1 file                                                                                            |
| `@integratewise/connector-sync` TypeScript check | Blocked by its concurrent tsconfig: workspace source files fall outside `rootDir` and Worker globals are not loaded |

### 8.2 Registry relationships and initial Wave 1 correction

| Registry                      |                          Count | Identifier relationship                                                             |
| ----------------------------- | -----------------------------: | ----------------------------------------------------------------------------------- |
| Accelerator manifest registry |                             24 | No IDs overlap the sync-scope or connector accelerator registries.                  |
| Accelerator sync registry     |                              5 | This is the registry consumed by Connector entitlement and sync production.         |
| Connector accelerator catalog |                              5 | No IDs overlap either accelerator registry.                                         |
| Unified connector catalog     |           68 unique connectors | Domains include `cognition`, `compliance`, and `data`.                              |
| Domain-master registry        | 68 providers across 12 domains | Uses stable runtime ID `ai` with an explicit mapping to catalog domain `cognition`. |

The initial catalog/master mismatch is corrected locally: AI providers resolve through the explicit `ai` → `cognition` compatibility mapping, PostgreSQL is owned by a Data domain master, and IndiaFilings/GST Portal are canonical catalog entries consumed by the Compliance master. A coverage test now requires every catalog provider to have exactly one registered master and forbids master-only providers.

The runtime Connector service consumes `ACCELERATOR_SYNC_REGISTRY`, while the 24-manifest registry and its simulation-capable runner have no detected runtime consumer. Workflow separately maintains hard-coded domain-to-connector relevance scores. Infrastructure YAML and marketplace JSON add more parallel declarations.

Accelerator manifests now validate required identity fields, semantic versions, type-specific taxonomy, and duplicate IDs. Their tool dependencies are classified as canonical connectors, compatibility aliases, internal platform capabilities, wildcards, or explicit catalog gaps. The known catalog gaps remain `chorus`, `churnzero`, `clari`, `docusign`, `freshworks`, `gainsight`, `gong`, and `zapier`; they are not represented as installed or available connectors.

Connector Sync now has behavioral coverage for queue-message versioning, phase normalization, schema/capability intersection, safe configuration parsing, full-sync delay defaults, and checkpoint progress. The checkpoint updater was corrected to persist its declared `cursor_value` and `records_written` fields; its former allowlist silently excluded both. The concurrently introduced Connector Sync tsconfig remains unresolved and was not overwritten.

### 8.3 Required single authority chain

```text
Provider connector definition
  → connector category and domain classification
  → canonical mapping/extension bundle references
  → accelerator eligibility and dependency declaration
  → tenant entitlement and authority check
  → activation/binding record
  → sync scope and field policy
  → availability graph
  → Projection Engine input
```

The provider name owns credentials, API shape, and provenance. The governed connector category/domain owns canonical mapping families, supported signals, accelerator eligibility, and projection hints. Installing a connector must not mutate the protected physical Spine schema.

## 9. End-to-end implementation map

| Stage                         | Owning surfaces                                                                          | Current assessment                                                                                                           |
| ----------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Experience                    | `apps/web`, One Access apps, Platform                                                    | Browser renders projections and submits governed intents; it must not own canonical truth.                                   |
| Identity/tenant authority     | One Access, `services/tenants`, Gateway auth                                             | Multiple historical identity references remain; server-derived authority is required.                                        |
| Connector activation / Flow D | `services/connector`, `services/tenants`, integration-management MCP, connector packages | Priority consolidation area; catalogs and domains currently drift.                                                           |
| Structured/document ingress   | webhook ingress, connector, Loader, Normalizer                                           | Runtime exists, but Loader lacks tests/static check and binding proof is environment-dependent.                              |
| Canonical promotion           | Pipeline plus Spine/store boundaries                                                     | Sole-writer intent is documented; storage owner remains blocked by ADR 009.                                                  |
| Knowledge and memory          | Knowledge, Continuity, Intelligence                                                      | Derived state must preserve provenance/promotion rules and remain separate from canonical operational records.               |
| Projection                    | Gateway + `@integratewise/projection-engine` + Workbench config                          | Projection Engine remains sole composer. Gateway adapts authenticated context and source manifests.                          |
| Capabilities/governance       | Capability package/service, Govern, Hermes                                               | Source/test evidence exists; provider receipts and reconciliation require live proof.                                        |
| MCP                           | IW Spine Network distribution → MCP Pool / MCP Connector → management services           | Multiple manifests exist; generate them from one 19-tool contract and keep internal services off the public product catalog. |
| Observability                 | Telemetry plus service-specific metrics/logs                                             | No single service SLO/evidence registry currently governs the full fleet.                                                    |
| Release                       | Manual core Worker release, manual Pages release, package scripts                        | Only core Workers get ordered environment isolation. SDK is the only public package in the generic npm publication script.   |

## 10. Current standards baseline

Every active workspace component should meet the applicable standard below:

1. **Ownership:** named owner, component kind, runtime/public/private intent, and lifecycle state.
2. **Manifest:** stable name/version, explicit `private`, description, license, engine/package-manager policy, and workspace-protocol internal dependencies.
3. **Boundaries:** packages own contracts/reusable behavior; services own deployed runtimes; apps own presentation/server-for-frontend behavior.
4. **TypeScript:** component `tsconfig`, strict typecheck, environment-specific config where browser/Node/Worker environments differ.
5. **Build:** deterministic build output or an explicit declaration that the package is source-only.
6. **Tests:** real tests when a `test` command exists; no `|| true`, unconditional `exit 0`, or `--passWithNoTests` for required components.
7. **Exports:** explicit, existing public entry points and a bounded `files` list for public packages.
8. **Security:** no hard-coded credentials/personal paths, no public publishing by accident, fail-closed authority, and provenance-preserving connector behavior.
9. **Release:** clean worktree, immutable semver, test/build/pack checks, environment-isolated Worker names and resources, manual production approval, and post-release evidence.
10. **Documentation:** claims marked as source, local verification, declared runtime, or live proof; no manifest or mock may be cited as deployed success.

Dependency overrides are authoritative in `pnpm-workspace.yaml`; pnpm 10 ignores the older root `package.json#pnpm.overrides` location. The security pins remain present in the workspace file.

## 11. Modernization sequence

### Wave 0 — Authority and evidence controls

1. Preserve concurrent/user-owned changes and snapshot the final diff before edits.
2. Restore/reconcile architecture authority without silently choosing the ADR 009 storage decision.
3. Make the workspace audit container-aware and add an explicit ownership registry.
4. Turn CI quality signals into staged blocking gates after existing failures are baselined.

### Wave 1 — Domain connectors and accelerators

1. Define one canonical connector/domain/category contract.
2. Generate the catalog, domain-master registration, infrastructure YAML, marketplace metadata, and workflow relevance inputs from that contract.
3. Unify accelerator identities: manifest, sync scope, entitlement, dependency, execution binding, and projection hint.
4. Replace simulated/random production paths with explicit `unimplemented` or real deterministic bindings.
5. Add accelerator tests and real Connector Sync tests.
6. Verify domain/category coverage, required connector existence, provider health behavior, degradation, removal, and provenance retention.

### Wave 2 — Core contract and package quality

1. Fix test scripts for Types, Workbench Config, Spine Schema, Continuity, and Agent Runtime.
2. Add missing tsconfigs/static checks and repair invalid exports.
3. Move Worker-shaped packages to service ownership.
4. Merge orphan packages and remove ignored backups after parity checks.

### Wave 3 — Runtime ownership and full chain

1. Reconcile thin duplicate services with package owners.
2. Validate Flow D before A/B/C, then local deterministic ingest and projection paths.
3. Validate governed action proposal → approval → execution receipt → reconciliation.
4. Run non-publishing Wrangler dry-runs for the guarded core profile.

### Wave 4 — Distribution and publication

1. Keep Spine Schema private.
2. Keep SDK as the explicitly public generic npm package.
3. Split IW Spine Network private implementation from public host-neutral distribution metadata if npm publication remains desired.
4. Generate and validate OpenAI, Claude, generic MCP, VS Code, Cursor, Gemini, Windsurf, and marketplace adapters from one contract.
5. Publish only after clean-worktree, version, auth, pack, security, and live OAuth/governance gates pass.

## 12. Decisions that must not be made implicitly

1. Canonical storage authority by durable data class (ADR 009).
2. Identity authority and compatibility period.
3. Whether IW Spine Network is an npm package, a host/plugin distribution, or both as separate artifacts.
4. Which secondary apps are supported products versus migration/reference surfaces.
5. Which out-of-core Workers are supported deployments versus experiments.
6. Whether thin package-backed Workers need independent service boundaries.
7. Which connector/accelerator registry becomes authoritative and how compatibility aliases are versioned.

## 13. Preserved concurrent changes

This assessment was produced in a dirty shared worktree. Concurrent edits were observed across package manifests, several service manifests/tsconfigs, docs navigation, the lockfile, adaptive-spine sources, and the Spine Network package. Those changes were treated as user-owned and were not reset, stashed, overwritten, committed, published, or deployed by this assessment.

## 14. Definition of “understood” for the next phase

Implementation may begin when the following evidence is attached to each Wave 1 change:

- source owner and runtime owner;
- upstream and downstream dependency list;
- authoritative contract and compatibility aliases;
- local build/typecheck/test result;
- data, authority, governance, and degradation behavior;
- deployment and publication impact;
- explicit unresolved decisions.

That standard prevents a local green build from being mistaken for an end-to-end operational system.
