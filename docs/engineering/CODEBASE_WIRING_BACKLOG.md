# Codebase vs infra wiring backlog

**Trace:** SPINE-OPS  

**Preserve-first rule (2026-10-11):** Do not equate missing imports with disposable code. Keep every existing app/service/package until its canonical purpose, caller, tenant/host authority, runtime proof and verified outcome have been mapped. Unwired components become explicit integration work, not bulk-deletion candidates. See [Code Value and Wiring Doctrine](../canon/CODE_VALUE_AND_WIRING_DOCTRINE.md) and `config/governance/component-value-inventory.json` (13 apps, 44 services, 59 packages after the 2026-11-13 surfaces move, including the deferred private `apps/vercel-gateway`). Run `pnpm run audit:component-value` for the read-only connection evidence and ownership-review candidates; it does not certify runtime liveness or change deployment ownership.
**Purpose:** Separate what the **monorepo code** must express from what **infra, agents, and final wiring** prove in live environments.

## Domain Work + Twin loops (target spec)

Canon: `docs/engineering/SpineWorkspace-Domain-Work-and-Twin-Loops.md` — shared IW sidebar, per-domain Work inventory, in-view Twin/governance contract, two loops (execution + learning). Code: `iw/contracts/work-view-contract.ts`, `FOUNDER_SSOT_ONLY_WORK_DOMAINS`, `domain-view-spine-bridge.ts`.

## Agent ingestion + Work assignment (completion track)

Canon: `docs/engineering/AGENT_WIRING_COMPLETION.md` — three paths (context ingestion, assignment, result ingestion). Code: `iw/contracts/agent-work-contract.ts`, `lib/agents/agent-runtime-inventory.ts`, `domain-work-agent-binding.ts`, `POST /api/agents/execute`, `AgentActivationDrawer` on `DomainWorkSidebarView`.

## Spine compounding (truth → propose → HITL → reconcile)

Canon: `docs/canon/SPINE_COMPOUNDING_ASSET.md` (OODA + truth→memory→truth). Acceptance: `docs/engineering/SPINE_ACCEPTANCE_LOOP.md`. Contracts: `@spineworkspace/contracts` `spine/compounding-loop.ts` (`OodaPhase`, `TruthRecordLifecycleState`, …).

- Twin BFF (`/api/twin`) requires a **Spine anchor** for ask/assign (work, entity, account, signal, or objective).
- Approve remains Govern → Hermes only; execute action stays fail-closed.
- Still to wire in live env: reconciliation visibility in UI, workflow steps emitting `SpineReconciliationOutcome`, closing Intelligence direct-MCP bypass (gap register).

## Closed in code (2026-10-04)

- **Orient memory wiring:** Pipeline `GET /v1/memory/promotion/approved`; context-fetch loads approved `org_memory` via `PIPELINE` binding + tags D1 `memory_entries` with `approval_id` as `approved_memory`; Twin ask/assign prefetch `context:fetch` memory scope (`/api/twin`, `lib/ai-bounded-context.ts`).
- **Domain views SSOT:** `apps/web/components/domain-views/<domain>/views/*.tsx` → `domain-views-ssot.ts`; full package tree → `domain-views-catalog.ts` (adapters + shims); sync via `scripts/sync-domain-views-ssot.mjs`; L1 `domain-view-*-registry` dynamic-imports view modules through `@/components/domain-views/.../views/...`; projection/adapters via `domain-view-adapter.tsx` + `registry.ts`.
- **IW shell layers:** common sidebar in `components/iw/config/nav.ts`; **Work** = one nav row per `domain-views/<domain>/views/*` module (`buildWorkSidebarNavItems`, `DomainWorkSidebarView`: View=truth, Canvas=context); lean roles (marketing/finance/support) aligned to Spine manifests + `lean-domain-work-coverage.test.ts`; SSOT↔Spine id bridge `domain-view-spine-bridge.ts`; L1 layout in `components/l1/README.md`; projection donor paths → `components/domain-views/*` (`domain-view-donor-paths.ts`).
- **Work runtime closure (complete in repo):** every `domainRouteManifest` + `DOMAIN_VIEWS_SSOT` view resolves via `domain-view-runtime-registry.tsx` (`domain-route-manifest-runtime.test.ts`); all 12 departments’ Work sidebar rows runtime-bound; explicit unavailable panels via `work-row-runtime-dispositions.ts`; HR/Legal bridges `humanresources`/`legal` first; Twin proof `runObservedWorkTwinProof` (propose + handoff prepare + reference loop) on CS Today.
- **Truth shape + MCP affinity:** Contracts `truth-shape.ts` + `mcp-continuity-affinity.ts`; normalizer `_truth_shape`; continuity bridge records MCP use in KV without binding TTL (`mcp-affinity-store.ts`). Canon in `SPINE_COMPOUNDING_ASSET.md`.
- **Connector ecosystem reuse (no re-connect):** Gateway `findReusableConnectorEcosystem` blocks duplicate OAuth (`integrations/:provider/authorize`), MCP re-register returns `reuse`, connector fabric rejects duplicate healthy rows, marketplace `activateConnector` short-circuits when integration already connected (`connector-ecosystem-reuse.ts`).
- Marketplace BFF uses session-scoped tenant (`apps/web/lib/marketplace/gateway-bff.ts`).
- Plugin install enters `MarketplaceInstallation` state machine (`POST /api/marketplace/installations`, `activate` with `channel`).
- Host channels extended: `claude`, `perplexity`, `cloud` (contracts + `services/marketplace-installation`).
- Start installation returns `installationId` (required for status polling).
- `provision-tenant` delegates to Gateway workspace provision (no client `tenantId`, no dead `/tenants/provision` URL).
- Post-auth routing: workspace when tenant exists, else onboarding (`lib/auth/post-auth-destination.ts`).
- `spineStore.activateApp` no longer POSTs invalid payloads to the installation state machine.

## P0 — two-host Spine Network context and delegated capability closure (2026-10-11)

See [Issue #440](https://github.com/SpineInnovLabs/spineworkspace-live/issues/440). The founder's Grok session reportedly accessed Gmail, Calendar, Drive and other host-owned apps, but the context was not confirmed promoted into the Workbench and Spine Network was not connected in the ChatGPT environment. This is a live acceptance gap, not removable "unused" code.

**Wiring path:** Grok authorized source/handoff → host-push Loader → canonical Neon/D1 → Workbench projection → OneAuth-bound Spine Network context read in ChatGPT → optional explicitly delegated host capability → govern/observe/reconcile. The absence of a ChatGPT Spine Network installation is distinct from canonical ingestion and distinct again from access to ChatGPT-private connected tools. Preserve the existing host adapters, connector manifests, continuity tools and governance code; build missing connections rather than replacing them.

**Blocking proof:** fresh original-host Gmail and Calendar replay/Neon-D1/Workbench readback, verified ChatGPT custom connector installation and OAuth tools/list, Grok-origin authorized participation, bidirectional context/Work continuity, host scopes/revocation/second-tenant denial, and an explicitly delegated tool proof only where supported.

## Priority — runtime proof (Definition of Done)

See `docs/engineering/SPINE_ACCEPTANCE_LOOP.md`. In order:

1. One real-tenant **11-step acceptance cycle** (single Work item, full correlation trace).
2. **`memory_candidates` / 084** promotion queue — **agent execute + Work drawer stage BFF wired in repo** (`agent-memory-candidate-stage.ts`, `POST /api/memory-promotion/stage`); live Neon 084 + full path proof still env-dependent.
3. Remove Intelligence **direct-MCP bypass** (gap register `17-`).
4. UI: **proposal → HITL → outcome → next truth** on Work/entity surfaces — **Work projection Skills slot closed in code** (`governed-capability-flow.ts`, `work-region-slots.tsx`: invoke/approve, verified reconciliation only, projection refresh). **Partial:** same loop on all Work/entity surfaces (Twin panels, entity 360, non-Skills bindings).
5. Context compiler: **`approved_memory`** in every Twin/workflow Orient bundle — **code path wired**; live proof still requires deploy + 11-step trace.

## Still wiring / infra (not code-only)

| Item | Owner |
| ---- | ----- |
| Cloudflare substrate × Spine runtime (canon) | `docs/canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md` |
| CircleCI project env vars (Cloudflare, Pages build) | Infisical → CircleCI |
| Datadog validation webhook (`spineworkspace-deploy`) — **ingest live**; monitors + deploy-window E2E | Datadog monitors + live `dry_run=false` release (`docs/evidence/2026-10-05/circleci-datadog-validation-live.md`) |
| Deploy components `gateway`, `pages`; remove `<nil>` rows | CircleCI Deploys UI |
| `MARKETPLACE_INSTALLATION` service binding on Gateway in each profile | Wrangler / release deploy |
| Warm tenant pool for plugin click → instant workspace | Platform ops + gateway |
| Chunk sidecar snapshot + Smarter Testing | Agent/dev tooling |
| End-to-end proof: plugin install → active → workspace on host | `docs/evidence/` |

## Platform repo sync (operational → canonical)

When operational memory promotes to canonical Spine, version pins and promotion contracts must align between this monorepo and the platform repository — see `docs/canon/HOST_DISTRIBUTION_MODEL.md` ownership split and `01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md` (L5–L8 writers).
