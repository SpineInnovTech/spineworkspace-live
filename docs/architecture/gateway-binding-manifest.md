# Gateway Binding Manifest — per-env service-binding coverage (cycle 3, G3)

> **Status:** Aligned-evidence artifact (2026-08-25). Measurement gate, not a config change.
> **Head:** main `e8457fdff` + cycle-3 `verify:gateway-bindings` (local). Evidence: `scripts/smoke/verify-gateway-bindings.mjs` (mainline-ran, EXIT=1) + live probes (below) + Cloudflare worker list (107, read-only).

## 1. What the gateway routes

`services/gateway/src/index.ts`: **57 ROUTES prefixes → 19 distinct targets** (L203-265) + ~25 special-cased handlers. ~15 surfaces are pre-auth (health, `/health/ready`, platform discovery, connectors catalog D1-direct, Nango/webhook sig-verified callbacks, OAuth metadata/JWKS, MCP gate, public auth); everything else sits behind a 4-way auth gate (CF-Access / Clerk / Descope / legacy JWT) that itself needs `CLERK_SECRET_KEY`, `DESCOPE_*`, `CF_ACCESS_TEAM_DOMAIN`, `DB`, `RATE_LIMITS`.

## 2. Binding inventory (46 env.\* names referenced in code)

| Class                            | Names                                                                                                                                                                                                                                                                                    | Count |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| D1                               | `DB` (93 uses)                                                                                                                                                                                                                                                                           | 1     |
| KV                               | `RATE_LIMITS`, `SESSIONS`, `CONNECTOR_STATUS`, `SIGNAL_CACHE`, `METRICS`, `OAUTH_STATE_KV`                                                                                                                                                                                               | 6     |
| **Services (code-required, 21)** | `CONNECTOR, MCP_CONNECTOR, CONNECTOR_SYNC, PIPELINE, INTELLIGENCE, KNOWLEDGE, BFF, SPINE, AGENT_RUNTIME, HUB_CONTROLLER, WEBHOOK_INGRESS, FOLDER_WATCHER, ADMIN, BILLING, TENANTS, MCP_POOL, HERMES, MARKETPLACE_INSTALLATION, CONTEXT_FETCH, PROJECTION_AUTHORITY, PROJECTION_AUDIENCE` | 21    |
| Secrets/vars                     | `CLERK_SECRET_KEY`, `DESCOPE_*`, `NANGO_SECRET_KEY`, `OAUTH_PRIVATE_KEY`, `ALLOWED_ORIGINS`, `CANONICAL_SPINE_DB`, `OAUTH_STATE_KV`-adjacent etc.                                                                                                                                        | 16    |

12 bindings **declared in wrangler but never dispatched** (11 TARGET_TO_SERVICE-only + `AGENT_REGISTRY` type-declared-only): `AGENT_REGISTRY, CONTINUITY, INTEGRATION_MANAGEMENT_MCP, LOADER, PROVIDER_MANAGEMENT_MCP, SCHEMA_AI, SIGNALS, STORE, TASK_MANAGEMENT, TELEMETRY, TWIN_ORCHESTRATOR, VERCEL_MCP` — hygiene debt, no runtime effect. Two additional production refs (`APP_URL`, `ADK_CACHE`) are undeclared vars (review F2). Unmounted modules (ai-plugin-marketplace, onboarding, governance, continuity…) are dead in the gateway runtime.

## 3. Per-env coverage (verify:gateway-bindings, EXIT=1)

| Env                                        | services declared                            | required covered (of 21) | Missing                                                                                      | Verdict                                                              |
| ------------------------------------------ | -------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| default (top-level, no `[env.dev]` exists) | **0** (all `[[services]]` commented L89-212) | **0/21**                 | all 21                                                                                       | **BROKEN-as-deployed — dev surface runs with zero service bindings** |
| test                                       | 29                                           | 17/21                    | `CONTEXT_FETCH`, `FOLDER_WATCHER` (commented), `PROJECTION_AUDIENCE`, `PROJECTION_AUTHORITY` | PARTIAL — 4 routes always 503                                        |
| prod                                       | 30                                           | 18/21                    | `CONTEXT_FETCH`, `PROJECTION_AUDIENCE`, `PROJECTION_AUTHORITY`                               | PARTIAL — 3 routes always 503                                        |

`CONTEXT_FETCH`, `PROJECTION_AUTHORITY`, `PROJECTION_AUDIENCE` are **declared in NO env** — their routes fail in every deployed env.

## 4. Runtime evidence (live dev gateway, read-only GETs, 2026-08-25)

| Probe                            | Result                                                                                                                                              | Meaning                                                                                                                                    |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /health/ready`              | **503 degraded**, `binding_not_configured` ×8 (connector, pipeline, intelligence, knowledge, bff, webhook-ingress, folder-watcher, hub-controller…) | Zero-bindings hypothesis **confirmed at runtime** — the dev deploy runs the top-level (default) config with all service bindings commented |
| `GET /api/v1/platform/services`  | 200 (static catalog)                                                                                                                                | Control: gateway itself serves                                                                                                             |
| `GET /api/v1/connectors/catalog` | 200, `catalogSize: 66`                                                                                                                              | D1 binding is live; only _service_ bindings are missing                                                                                    |

## 5. Cloudflare deployed cross-ref (107 workers, read-only)

- **test env (29 binding targets): 29/29 present** as workers (`-test` suffixed names verified). Config-to-deployment is coherent for test.
- **prod env (30 binding targets): 16 targets have NO matching worker** — `connector-sync-prod`, `iw-agent-runtime-prod`, `hub-controller-api-prod`, `spineworkspace-hermes-prod`, `spineworkspace-agent-registry-prod`, `continuity-prod`, `spineworkspace-loader-prod`, `spineworkspace-store-prod`, `spineworkspace-signals-prod`, `spineworkspace-telemetry-prod`, `twin-orchestrator-prod`, `spineworkspace-provider-management-mcp-prod`, `spineworkspace-schema-ai-prod`, `spineworkspace-task-management-prod`, `spineworkspace-vercel-mcp-prod`, `folder-watcher-prod`. Close-name workers exist for several (hermes→`spineworkspace-hermes`, continuity→`spineworkspace-continuity`, …) — **naming drift or not-yet-deployed; UNKNOWN which** (needs deploy history/owner).

## 6. G3 ledger entry

- **G3 → closed-as-measured** (was: "gateway default-env bindings all commented out"): now precisely quantified — default env 0/21, 3 bindings declared in no env, 12 dead declarations, 16 prod targets absent at Cloudflare, and the live dev gateway **proven 503-degraded at runtime**. Gate `verify:gateway-bindings` is committed and RED-with-diagnostics (same honest-gate pattern as G4).
- **Remaining (capability work, owner decisions):** (a) un-comment default-env `[[services]]` or introduce a proper `[env.dev]` (local dev can then proxy); (b) add `CONTEXT_FETCH`/`PROJECTION_AUTHORITY`/`PROJECTION_AUDIENCE` bindings or delete those routes; (c) prune the 12 never-dispatched declarations; (d) reconcile prod binding names with actually-deployed workers; (e) re-verify at runtime after any change.
- **Next-cycle order unchanged:** G5 (intelligence→govern unbound) → G9 (spine trusts `x-tenant-id`) → G6 (wire OODA buttons) → G15 → G8/G12.

## Test-lane (`[env.test]`) live omissions (2026-10-05)

`release:check` / `deploy:gateway:test` require every **active** `[[env.test.services]]` target to exist live.
As of 2026-10-05 the following code-required bindings are **commented** in `services/gateway/wrangler.toml` `[env.test]` because the workers are not provisioned (do **not** retarget to prod twins):

- `BFF` → `workflow-test`
- `ADMIN` → `spineworkspace-admin-staging`
- `BILLING` → `spineworkspace-billing-staging`
- `TENANTS` → `spineworkspace-tenants-staging`
- `FOLDER_WATCHER` → `folder-watcher-test`
- `MCP_POOL` → `spineworkspace-mcp-pool-test`
- `MARKETPLACE_INSTALLATION` → `spineworkspace-marketplace-installation-test`

Kept / retargeted to live inventory:

- `CONNECTOR_SYNC` → `connector-sync-test` (provisioned 2026-10-05)
- `INTEGRATION_MANAGEMENT_MCP` → `integratewise-integration-management-mcp-test`

See `docs/evidence/2026-10-05/uat0-gateway-test-bindings-trim.md`.
