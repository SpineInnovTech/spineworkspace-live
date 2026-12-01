# Dual-Profile & Unified MCP Registry Readiness Report (2026-11-27)

**Scope:** Phase 3.1 (Profile 1: Dev Execution Requirements), Phase 3.2 (Profile 2: Runtime Marketplace, Connectors & Host Connectors), and Phase 3.3 (Unified MCP Registry & Capability Runtime Readiness) in `SpineInnovTech/spineworkspace-live`.

---

## 1. Architecture Summary: Unified MCP Registry + Adaptive Spine

- **Adaptive Spine** (`packages/spine-schema`, `services/schema-ai`) defines *what the organization knows* (identical Base Spine Schema v1 on initial creation, evolving dynamically via `propagateDataAndAdaptTenantSchema` as provider/domain data propagates).
- **Unified MCP Registry** (`packages/capability/src/unified-mcp-registry.ts`, `services/mcp-pool`) defines *what the organization can access and do* across 12 registry categories (`tool`, `resource`, `prompt`, `connector`, `host_connector`, `internal_service`, `skill`, `workflow`, `schema`, `projection`, `capability`, `policy`).
- **Shared Capability SDK (`@spineworkspace/sdk`)** exposes `spine.registry.discover()` and `spine.invoke(capabilityId, input)` so Platform UI and every Domain Human Workbench invoke capabilities by registered ID without hardcoding transport endpoints.

---

## 2. Phase 3.1 — Profile 1: Execution Requirements (Dev Profile)

### Current Verified State
- **`config/capabilities/mcp-global.json`**: 94 servers (65 `http`, 29 `stdio`; 11 `available`, 57 `configured`, 17 `disabled`, 7 `deprecated`, 1 `unreachable` [`mintlify-index`], 1 `registered` [`dev-mcp`]); 10 globally exposed (`iw-spine`, `github`, `devin`, `cloudflare-api`, `context7`, `deepwiki`, `filesystem`, `infisical`, `playwright`, `terraform`); `Perplexity` on-demand.
- **`config/providers/provider-registry.json` & `external-coverage.baseline.json`**: 64 providers registered; 5 hosts and 101 credentials remain grandfathered in `external-coverage.baseline.json`.
- **`infra/secrets/registry.yaml` & `.infisical.json`**: 23 entries in `registry.yaml` covering 5 of 106 server-side credentials scanned; `.infisical.json` defaults to `prod` with no branch-to-env mapping.
- **Validation Gates**: `validate-mcp-registry.mjs`, `validate-capability-registry.mjs` (185 semantic capabilities), `render-agent-configs.mjs --check`, `build-provisioned-catalog.mjs --check`, and `check-external-coverage.mjs --check` all pass.
- **Local Dev Mesh (`scripts/bootstrap/local-dev-mesh.sh`) & `services/mcp-pool`**: PR #889 switched dev/test bindings in `services/mcp-pool/wrangler.toml` to `-test` workers while keeping `DEPLOYMENT` and `DEV_MCP` operator-only.

### Remaining Profile 1 Gaps
1. `hermes`, `supermemory`, and `node_repl` in `mcp-global.json` declare `stdio` without `args`; `ZAI_API_KEY` vs `Z_AI_API_KEY` naming split.
2. `local-dev-mesh.sh` starts 12 workers and omits `mcp-pool`, `provider-management-mcp`, `integration-management-mcp`, `task-management`, `spine`, `marketplace-installation`, `deployment-mcp`, and `dev-mcp`.
3. `infra/secrets/registry.yaml` needs the 6 mesh secrets (`SERVICE_SECRET`, `APPROVAL_SIGNING_SECRET`, `GATEWAY_CONNECTOR_AUTH_SECRET`, `MCP_CONNECTOR_API_KEY`, `SCHEMA_AI_INTERNAL_TOKEN`, `OAUTH_HS256_SECRET`) and burn-down of the 101 baseline credentials.
4. `.agents/skills` holds 50 skills while `skills-lock.json` tracks 36 (14 internal skills untracked; `.claude/skills` and `.devin/skills` fragmented).

---

## 3. Phase 3.2 — Profile 2: Runtime Marketplace, Connectors & Host Connectors

### Applied Fixes (2026-11-27)
- **Fixed `services/mcp-pool/src/registrations.ts` & `manifests/provider-management.yaml`**: Renamed `provider.list` / `provider.health` → `providers.list` / `providers.health` to match `services/provider-management-mcp/src/index.ts`, synced `connections.invoke` / `connections.health` into YAML, and added `src/registrations.contract.test.ts`.
- **Aligned Public Marketplace Manifests**: Updated `approve_action` descriptions in `config/marketplace/{claude,chatgpt,perplexity}.json` to match `services/mcp-connector/tool-manifest.json` (Workbench human review required), and updated `services/mcp-connector/src/continuity-bridge.ts` docblock (`24` → `29` semantic tools).

### Current Verified State & Remaining Gaps
- **Connector Marketplace (`packages/connectors`)**: 191 curated apps (128 with route, 63 `not_available_yet`), 9 curated AI hosts (`CURATED_AI_HOSTS`), 15 third-party MCP servers (`to-review`, `not_registered`), 100 managed OAuth connectors.
- **MCP Pool (`services/mcp-pool`)**: `integration-management` (29/29), `task-management` (22/22), `deployment` (5/5), `dev-mcp` (15/15), and `provider-management` (15/15) align with handlers; `spine` (26 caps) and `continuity` (20 caps) remain registered without `/invoke` handlers on their target Workers. `MCP_POOL` and `MARKETPLACE_INSTALLATION` remain commented in `services/gateway/wrangler.toml [env.test]`.
- **Host Adapters (`config/hosts/host-adapters.json` vs `CURATED_AI_HOSTS`)**: `host-adapters.json` has 20 entries with duplicate `gemini`/`google-gemini`, missing `github-copilot` and `microsoft-365-copilot`, and legacy `DESCOPE_HOST_KEY_*` refs pending One Auth OAuth migration.
- **Organization vs Per-User Scope (`ADR-2026-11-26-03` §7)**: `services/gateway/src/connection-registry.ts` (`subject: "user"` on managed intents), `workspace-spine.ts` (`connectionScope: "personal"`), and `apps/platform/lib/catalog/catalog-items.ts` still need reconciliation to default `organization` activation.

---

## 4. Phase 3.3 — Unified MCP Registry & Capability Runtime Readiness

- **Implemented `UnifiedMcpRegistry` (`packages/capability/src/unified-mcp-registry.ts`)**:
  - Enforces strict separation between `profile: "dev"` (Profile 1) and `profile: "runtime"` (Profile 2).
  - Covers the 12 registry categories and filters discovered capabilities against the tenant's active **Adaptive Spine** entity types (`requiredEntityTypes`) and roles.
- **Implemented `spine.registry.discover()` & `spine.invoke(capabilityId, input)` (`packages/sdk`)**:
  - Platform UI and Human Workbenches invoke capabilities by registered capability ID (`account.context.get`, `integration.list`, `connector.catalog.list`, `mcp.pool.list`, `governance.approvals.list`, `twin.session.create`, `knowledge.search`, `continuity.context.get`, etc.) without hardcoding transport endpoints, while staying 100% compliant with `check-platform-contract.mjs`.
