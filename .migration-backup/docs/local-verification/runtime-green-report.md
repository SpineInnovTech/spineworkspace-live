# Runtime Green Report — local dev mesh

Source branch: `v0/local-green` (from `main` `696a650a`)
Date: 2026-11-02
Command set: `scripts/local-dev-mesh.sh {migrate|up|status}`

## Services (11 up, shared D1 state at /tmp/iw-local-state)

| Service | Port | Health |
| --- | --- | --- |
| gateway | 8786 | ok |
| govern | 8801 | healthy (capability-fabric/1) |
| hermes | 8802 | healthy (after restart picked up .dev.vars) |
| mcp-connector | 8792 | ok (iw-spine-network 1.0.0) |
| pipeline | 8794 | ok (normalizer + spine-v2) |
| normalizer | 8793 | healthy |
| continuity | 8806 | ok (cloudflare-d1) |
| twin-orchestrator | 8810 | ok (2.0-complete) |
| loader | 8791 | up; no /health route by design (job service) |
| tenants | 8811 | ok (storage: d1) |
| schema-ai | 8812 | ok (2.0.0) |

## Migrations (24 applied, exit 0)

Gateway set (0001, 016, 080+fixed, 013, 017, 022), pipeline (0003, 0013, 0014),
mcp-connector (0008), intelligence d1_memory, and the full tenants chain
0001–0012 including **0012_workspace_activations**. Customer Zero tenant +
test user seeded.

Readback: `workspace_activations` table present, `tenant-iw-customer-zero`
present, `test+c0@spineworkspace.com` present.

## Connectivity proofs

- `GET gateway:8786/api/v1/auth/me` without token → 401 `Missing or invalid Authorization header` (auth enforced).
- `GET tenants:8811/health` → 200.
- All services share one `--persist-to` D1 state (F-V04 repair preserved).

## Fixes applied this phase

- `services/gateway/wrangler.toml`: removed `enable_ctx_exports` compat flag (default since 2025-11-17; specifying it is now a hard error).
- `scripts/local-dev-mesh.sh`: added `tenants` (8811) and `schema-ai` (8812); added tenants migration chain 0001–0012 to `migrate`; exported `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` placeholder so gateway/pipeline boot.
- Created per-service `.dev.vars` (gitignored) with local-only secrets: SERVICE_SECRET, APPROVAL_SIGNING_SECRET, GATEWAY_CONNECTOR_AUTH_SECRET, MCP_CONNECTOR_API_KEY.

## Unresolved blockers / known limits

1. **Hyperdrive not exercisable locally** — no Postgres in this sandbox; the connection string is a boot placeholder. D1 is the local system of record. Hyperdrive-backed queries must be verified in a dev environment with real Postgres.
2. **govern reports `environment: "production"`** from its `[vars]` — cosmetic locally, but should be parameterized before any deploy.
3. **loader has no `/health` route** — job-oriented service; health is per-job. Consider adding a liveness route.
4. Gateway binds 18 services; 7 are not in the mesh (intelligence, connector, connector-sync, knowledge, spine, workflow, webhook-ingress, mcp-pool, marketplace-installation, hub-controller, admin, billing, folder-watcher, agent-runtime). Calls to unmeshed bindings fail until they are added or stubbed at the binding level.
