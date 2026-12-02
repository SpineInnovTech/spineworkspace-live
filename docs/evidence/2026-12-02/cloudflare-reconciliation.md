# Cloudflare reconciliation — 2026-12-02

Readback of account `3b815e3cd31a7ce892c2c65ea8873387` through the connected Cloudflare API session.
Secret values were never read; only resource names and identifiers. **Nothing was created, changed or
deployed in this pass.**

## Present

| Resource | Count | Evidence |
| --- | --- | --- |
| Workers scripts | 57 | `GET /workers/scripts` |
| D1 databases | 10 | prod: `spineworkspace-spine-cache` `782ba037-7c68-4ac8-ad0a-9e7f2ceab63a`, `spineworkspace-canonical-spine` `49434cc3-9378-40e5-85ba-f5d6be5d9352`, `spineworkspace-schema-ai`, `-analytics`, `-tasks`, `-signals`; test: `spineworkspace-spine-test`, `-canonical-spine-test`, `-signals-test`, `-tasks-test` |
| KV namespaces | 19 | cache, sessions, oauth-state, metrics, rate-limits, signal-cache, knowledge-state, schema-cache, connector-status (+ `-test` twins) |
| Queues | 30 | 15 prod + 15 test; producers and consumers wired (e.g. `pipeline-process`: 9 producers, consumer `spineworkspace-pipeline`, DLQ `ops-dlq`) |
| Vectorize indexes | 2 | `spineworkspace-embeddings`, `spineworkspace-knowledge` (768 dims, cosine) |
| Hyperdrive configs | 2 | `spineworkspace-neon-hyperdrive` `41b0649f6f274b589bccc9d2e6690637` (prod), `spineworkspace-neon-test` `833d7d40b45b4c529fd98e43cadbe4fa` |
| AI Gateways | 3 | `spineworkspace-ai-gateway`, `default`, `spine` (retry ×3 exponential, $100/day spend limit) |

D1's `num_tables` field reads `0` for every database. That is the API's reported value, not a measured table
count; table existence was **not** verified in this pass.

## Blocked

| Resource | State | Detail |
| --- | --- | --- |
| R2 | **Not enabled** | `GET /r2/buckets` → HTTP 403, code `10042`, "Please enable R2 through the Cloudflare Dashboard". Observed twice on 2026-12-02. No bucket can be listed or created until the account owners enable R2 and complete billing. |

## Declared versus deployed

44 services declare a `wrangler.toml`; 57 scripts are deployed.

**Declared but no matching script name (3):**

| Service | Source | Release unit | Reading |
| --- | --- | --- | --- |
| `spine-mcp-gateway` | `services/mcp-gateway` | yes | **Resolved:** the file's top-level `name` is the legacy default; `[env.production]` deploys `spineworkspace-mcp-gateway`, which is what the account holds. The inventory now records per-environment names, so this was a reporting defect, not a deployment one |
| `spineworkspace-agent-registry` | `services/agent-registry` | yes | No script of that name is deployed; this is the Agent Manager's owner and is genuinely absent |
| `spineworkspace-context-worker` | `services/context` | no | Not a release target and not deployed; confirm whether it is meant to be independently deployed |

**Deployed but not declared under `services/` (16):** `spineworkspace-marketing`, `spineworkspace-platform`,
`spineworkspace-web`, `spineworkspace-account-success`, `spineworkspace-mcp-gateway`,
`spineworkspace-provider-management-mcp-prod`, `spineworkspace-integration-management-mcp-test`,
`spineinnovtech-marketing`, `spineinnovtech-marketing-dev`, `spineinnovtech-marketing-test`,
`spineinnovtech-corporate-site`, `spineinnovlabs-marketing`, `dns-dashboard`, `hub-controller-api`,
`spineinnovtech-ops-dashboard`, `folder-watcher-prod`. These are frontends and operational one-offs whose
definitions live outside `services/*`; each needs an owner before it is counted as part of the Platform.

## Not measured in this pass

Durable Objects and their migrations, Workflows, Cron triggers, Workers Static Assets, DNS records, custom
domains and TLS, Cloudflare Access applications, WAF and rate-limiting policies. Their absence from this
document is not evidence of absence in the account.

## Deployment sequence (from `config/deployments/deployment-ownership.json`)

34 units, 30 with `releaseTarget: true`. `scripts/release/validate-platform-deployment.sh --environment test
--service core` and `--environment prod` both report "Release surface validation passed" as of `37d5a645f`.

Order that respects the observed bindings: shared contracts and schema → D1 migrations (owner schema tools) →
Gateway → Pipeline/Connector/Loader → Knowledge/Continuity/Intelligence → Spine/Context → MCP Pool and
connectors → Agents (Registry, IW Agent Runtime) → Hermes/Govern → frontends. R2-dependent steps (evidence,
documents, artifacts) stay blocked until R2 is enabled.

## Next actions

1. Enable R2 on the account (human, dashboard + billing). Re-run `GET /r2/buckets`, then reconcile existing
   buckets before creating any.
2. Authorize Bitbucket: no Bitbucket or Atlassian credential exists in Infisical (`dev` 74 names, `prod` 135
   names), and the clone has no Bitbucket remote. Until it does, the canonical pipeline cannot be triggered
   from here.
3. Fix the `spine-mcp-gateway` name drift and decide `context`'s deployment shape.
4. Measure the resources listed under "not measured" and add them to this table.

Readback only — no deployment, no configuration change, no secret read.

## D1 schema verification (measured, supersedes the "not verified" note above)

Queried through the Cloudflare D1 API (`POST /accounts/{account}/d1/database/{id}/query`), read-only:

| Database | Tables | Sample row counts |
| --- | --- | --- |
| `spineworkspace-spine-cache` `782ba037…` | **97** | `connectors` 0 · `managed_connection_intents` 1 · `membership_audit` 2 · `mcp_invocation_audit` 0 |
| `spineworkspace-canonical-spine` `49434cc3…` | **88** | not sampled |

Two corrections to the earlier report:

1. `num_tables: 0` from the resource-list API is a **display artefact**, not reality. Both databases carry a
   full schema (97 and 88 tables), so any conclusion that they were empty was wrong.
2. There is **no migration ledger of any kind** in `spine-cache`. A targeted query for tables matching
   `%migration%`, `%schema%` or `%version%` returns exactly one table, `workspace_configuration_versions`;
   `d1_migrations`, `schema_migrations` and `_migrations` do not exist. The repo's own tooling references
   `d1_migrations` (`scripts/release/test-onboarding-schema.mjs`) and `schema_migrations`
   (`services/connector-sync/src/initial-data.integration.test.ts`), so the ledger those paths expect is not
   present here. Migration history is **unverified**, not "none applied" — the structures exist but their
   provenance is not recorded in this database.

What this does and does not prove: it proves the tables exist and that a handful are queryable with real (if
nearly empty) data. It does not prove that every migration in `sql-migrations/d1/` is applied, that indexes
match, or that any table's contents are correct.


## MCP Gateway naming — resolved

`services/mcp-gateway/wrangler.toml` carries a legacy top-level `name = "spine-mcp-gateway"` plus
`[env.production] name = "spineworkspace-mcp-gateway"`. The account holds `spineworkspace-mcp-gateway`, which is
the production identity; no duplicate Worker exists and none was created. The inventory generator now reads
`[env.*] name` values and prefers `production`/`prod`, so `mcp-gateway` reports its deployed name and records
`environmentNames` for the rest.
