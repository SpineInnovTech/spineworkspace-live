# TEST Hyperdrive and resource reconciliation

Date: 2026-10-27. Continues access recovery commit `a35bde881`.
Trace: SPINE-AUTH → SPINE-OPS → SPINE-CTX.

## Resolved blockers

The Cloud Environment's updated `INFISICAL_API_TOEKN` authenticates successfully
through official Infisical MCP. The masked probe for `NEON_CZ_TEST_DATABASE_URL`
returns `vault_access_verified`. GitHub Actions secrets and the environment's
authentication binding are separate; the latter update cleared the expiry error.

Retrieved only the TEST connection string and the Cloudflare API credential from
`iw-providers` through MCP for provisioning. Values stayed in one process and MCP
pipes; they were not printed, persisted or placed in command arguments. Before
creation, the database URL was checked against the exact independently verified
TEST endpoint, PostgreSQL scheme, database, port and required TLS setting.

Created and independently read back:

- Hyperdrive: `spineworkspace-neon-test`, ID `833d7d40b45b4c529fd98e43cadbe4fa`.
- Cloudflare account: `3b815e3cd31a7ce892c2c65ea8873387`.
- Origin: `ep-floral-mode-awdkcrir.c-12.us-east-1.aws.neon.tech:5432/neondb`.
- Neon project: `long-lake-80169625`; branch: `br-dawn-dew-aww7uyc1` (`cz-test`).
- TLS: `require`; query caching: disabled, so immediate readback avoids stale cache.

The connection check brought the archived branch back to `ready` at
2026-10-27T11:08:25Z. A separate read-only Neon query returned `connection_ok=1`
and database `neondb`. This verifies direct database access, not a deployed Worker
query through Hyperdrive or a tenant-scoped business operation.

Gateway, Pipeline and Spine TEST bindings now use the new Hyperdrive ID. Their
production/default bindings retain `41b0649f6f274b589bccc9d2e6690637`.

## Earlier TEST resources reconciled in the same configuration change

The resources created before the vault pause were read back through Cloudflare.
Gateway/Pipeline/Hermes/Workflow/Agent Runtime now reference the existing TEST
resource IDs rather than missing historical IDs.

| Resource | ID |
| --- | --- |
| `spineworkspace-rate-limits-test` KV | `bf51e71dc0b845b9979fd66635a5ed0e` |
| `spineworkspace-sessions-test` KV | `e238944846654019a549a954cf736911` |
| `spineworkspace-signal-cache-test` KV | `df0dab8b742e43a4bc802cff97144ed8` |
| `spineworkspace-metrics-test` KV | `a7a042b7d5524b7594f0c27af51229a5` |
| `spineworkspace-oauth-state-test` KV | `b38db77644964ef185e445cf60a6fc26` |
| `spineworkspace-cache-test` KV | `cb64d32f4273443b8e12e42877f782e2` |
| `spineworkspace-canonical-spine-test` D1 | `de954165-974e-48cc-ab45-a1fcd3f2939b` |

Gateway's integration-management TEST target matches the existing named Worker;
its Hermes target now matches the intended TEST Worker name. A corrected name
alone does not prove that the target is deployed or fully bound.

## Validation and remaining work

- Six TEST Wrangler dry runs passed: Gateway, Pipeline, Spine, Hermes, Workflow
  and Agent Runtime. All three database consumers bundle with the new Hyperdrive.
- 12 existing deployment-policy and initial-data-binding checks passed. All 31
  architecture boundary checks passed. Diff whitespace check passed.
- Gateway still emits pre-existing warnings for omitted optional TEST service
  bindings and package export-condition ordering. Its dry run is successful.
- Schema AI's separate draft cannot dry-run: it has a pre-existing Vectorize
  `index_id` placeholder where `index_name` is required, an unprovisioned D1 and
  missing named-environment AI binding. Its draft KV edit is excluded from this
  commit; this service is not claimed ready.
- The new canonical TEST D1 still has zero application tables. Operational and
  canonical schema readiness, remaining service bindings, the frontend publisher,
  and the complete authenticated user journey remain outstanding.

No Worker publication, schema migration, provider action or end-to-end journey
success is claimed. Migration 107 remains unapplied live. Credentials were not
rotated by the agent. For rollback, withhold TEST publication while reconciling
bindings; do not restore missing IDs or delete resources that acquired consumers.
Production configuration and data were not changed by this provisioning step.
