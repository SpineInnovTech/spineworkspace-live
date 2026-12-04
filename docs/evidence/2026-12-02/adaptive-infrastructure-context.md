# Adaptive Spine for the deployed estate — propagation, ingestion boundary, infrastructure context

Date: 2026-12-02
Status: Proven locally (schema, ingestion boundary, infrastructure mapping, storage readback); Blocked (canonical Bitbucket landing, deployment, authenticated journey)
Trace: SPINE-SCHEMA → SPINE-OPS

## The problem this closes

The Adaptive Spine had three defects that only show up under continuous propagation, and the
deployed estate had no canonical representation at all:

1. `propagateDataAndAdaptTenantSchema()` started a new adaptation version on **every** call, so a
   retried or replayed delivery fabricated schema evolution. The provenance fields (`updatedAt`,
   `raw_payload_id`, `confidence_score`) were rewritten even when nothing structural changed.
2. `attributes` were **replaced** on each propagation, so a second connector observation of the same
   namespace silently erased facts the first one established.
3. Namespace ownership was not enforced after normalisation: `" Cloudflare "` and `cloudflare` were
   different keys at the guard, so a distinct connector could claim an existing namespace.
4. Nothing represented Workers, MCP servers, integrations, agents or their dependencies as context,
   and there was no ingestion boundary preventing a raw provider payload from reaching the schema
   journal.

## What changed

| Area                      | File                                                                                  | Behaviour now                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Adaptation semantics      | `packages/spine-schema/src/adaptive-schema-manager.ts`                                | A no-op returns the **same object** (same version, same provenance). `attributes` merge as a shallow patch; omitted keys and `undefined` are kept. Namespace ownership is checked on the normalised key.                                                                                                                                                                                                                                                                                                      |
| Canonical hashing         | `packages/spine-schema/src/fortress-hash.ts`                                          | `crypto.subtle` resolved from the global scope, so the hash works in Workers without a DOM lib.                                                                                                                                                                                                                                                                                                                                                                                                               |
| Version journal           | `services/schema-ai/src/schema-versions.ts`                                           | Versions are inserted with a guarded `INSERT … SELECT … WHERE max(version) = expected` — one statement, so a stale writer gets no row and recomputes. Adaptive metadata (`createdAt`, `extensions`, `industryVertical`) is stored inside `schema_json`; `toRecord()` still returns only the public contract. Adaptive hashes include the parent hash, so `A → B → A` is a new version rather than a replay of historical `A`. A legacy whole-schema apply can add but not silently remove adaptive structure. |
| Public ingestion boundary | `services/gateway/src/onboarding-schema.ts`                                           | `action: "propagate"` is sanitised: unknown keys (raw payloads, samples, record arrays) are dropped, attribute keys/values are bounded, and a secret-shaped string attribute is refused `400 propagation_invalid` instead of forwarded.                                                                                                                                                                                                                                                                       |
| Infrastructure context    | `services/pipeline/src/infrastructure/observation.ts`, `canonical/entity-type-map.ts` | A provider readback becomes Assets (`service`, `worker`, `mcp_server`, `integration`, `agent`) plus `depends_on` edges. Identity is deterministic, so replay is a replay. A deployment is an attribute of the Asset plus a timeline event — no per-provider root type was invented.                                                                                                                                                                                                                           |
| Edge idempotency          | `services/pipeline/src/canonical/canonical-writer.ts`                                 | New `upsertRelationship()` inserts only when no identical current edge exists; `createRelationship()` is unchanged for callers that need append semantics.                                                                                                                                                                                                                                                                                                                                                    |

`service`, `worker`, `mcp_server`, `integration` and `agent` map to the existing canonical `Asset`
root. All five are inside the `spine.entities` accepted set, so they travel the admitted intake path
(`spine.canonical_intake_events`), not the legacy `spine_entities`-only path.

## Measured results

| Check                      | Command                                                                                                                             | Result                                                                                                                                         |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Adaptive schema + hashing  | `pnpm --filter @spineworkspace/spine-schema test`                                                                                   | 222/222 tests, 20 files — includes 4 new propagation tests                                                                                     |
| Adaptive journal           | `pnpm --filter @spineworkspace/schema-ai test`                                                                                      | 15/15 tests, 2 files — includes 2 new persistence tests                                                                                        |
| Pipeline regression        | `pnpm --filter @spineworkspace/pipeline test`                                                                                       | 422 passed, 246 skipped (opt-in DB suites), 50 files passed, 0 failed                                                                          |
| Infrastructure translation | `vitest run src/infrastructure/observation.test.ts`                                                                                 | 8/8                                                                                                                                            |
| Infrastructure storage     | `vitest run src/infrastructure/observation.postgres.test.ts` against a disposable local PostgreSQL 17.12 on `infrastructure_review` | 4/4 — admits 3 Assets and 2 edges, replay adds nothing, a new deployment is version 2 with one current node, a foreign tenant's graph is empty |
| Gateway boundary           | `vitest run src/onboarding-schema.test.ts`                                                                                          | 13/13 — includes payload-drop and secret-refusal cases                                                                                         |
| Typechecks                 | `spine-schema`, `schema-ai`, `pipeline`                                                                                             | clean                                                                                                                                          |
| Gateway typecheck          | `tsc --noEmit`                                                                                                                      | the same 2 errors documented in `bitbucket-gates-build-order.md` (`AuthorityOk.workspaceId`, `context-bundle-route` `placement`); **0 new**    |

### Journal semantics, before → after

| Situation                          | Before                                            | After                                    |
| ---------------------------------- | ------------------------------------------------- | ---------------------------------------- |
| Same observation delivered twice   | version +1, provenance rewritten                  | same object returned, no row             |
| Second connector, same namespace   | attributes replaced                               | attributes merged, ownership enforced    |
| Two connectors racing              | `UNIQUE constraint failed` surfaced to the caller | both land, or one retries and recomputes |
| Deliberate `A → B → A`             | rejected as a duplicate hash                      | appended as a new version                |
| Raw provider body in `propagation` | forwarded to Schema AI                            | dropped at the Gateway                   |

## Authorized readback through the real path

Read with the approved `CLOUDFLARE_API_TOKEN` already held in Infisical `prod` (value never printed
or written to disk). Observed, then pushed through `persistInfrastructureObservation` into a
disposable local PostgreSQL instance and read back through `readContextGraph`:

```json
{
  "worker": "spineworkspace-hermes",
  "deploymentId": "3b26d866-5d8a-4c62-9471-ea356ae8d8fa",
  "deployedAt": "2026-12-02T11:06:08.284989Z",
  "versionId": "c5495e39-091d-4f75-8cc4-c498e9d12bf2",
  "percentage": 100,
  "bindingCount": 18,
  "secretBindingCount": 2,
  "serviceDependencies": [
    "spineworkspace-connector",
    "spineworkspace-continuity",
    "spineworkspace-govern",
    "spineworkspace-knowledge",
    "spineworkspace-mcp-pool",
    "spineworkspace-pipeline",
    "spineworkspace-spine",
    "spineworkspace-workflow"
  ]
}
```

| Measurement                 | Result                                                                |
| --------------------------- | --------------------------------------------------------------------- |
| First persist               | 9 entities at version 1, 8 `depends_on` edges inserted                |
| Replay of the same readback | 9 records `replayed`, **0** edges inserted, versions unchanged        |
| Stored rows                 | `spine_entities` 9 current, `spine_relationships` 8 current           |
| `readContextGraph`          | 9 nodes (all `Asset`), 8 edges (all `depends_on`), `truncated: false` |
| Tenant isolation            | the same query for another tenant returns 0 nodes and 0 edges         |

The graph is the platform's own read path (`readContextGraph` → `POST /api/v1/context-graph`), not a
test-only projection.

## Blocked: canonical landing

Bitbucket remains the canonical source and Pipelines the canonical CI/CD engine. This change **is
not** at `iworg/spineworkspace-live`; it is on the GitHub mirror branch only. Measured:

| Probe                                                                                                                                               | Result                             |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Infisical `dev`/`prod` for `BITBUCKET_ACCESS_TOKEN`, `BITBUCKET_API_TOKEN`, `BITBUCKET_USERNAME`, `BITBUCKET_EMAIL`, `BITBUCKET_OAUTH_ACCESS_TOKEN` | HTTP 404 — absent                  |
| `git ls-remote https://bitbucket.org/iworg/spineworkspace-live.git` with prompting disabled                                                         | `unable to get password from user` |
| `git ls-remote git@ssh.bitbucket.org:iworg/spineworkspace-live.git` with the published ED25519 host key pinned                                      | `Permission denied (publickey)`    |
| Anonymous API `GET /2.0/repositories/iworg/spineworkspace-live`                                                                                     | 404                                |

No credential was created, rotated or guessed; no App Password was requested. The canonical landing
needs an existing authorized Bitbucket OAuth consumer or scoped API token with
`repository:write` and `pipeline`/`pipeline:write`.

## What this does not prove

- Nothing was deployed. No Worker, migration or secret was changed in any Cloudflare environment.
- No governed execution, approval or authenticated three-profile journey was run.
- The infrastructure mapping has no scheduled producer yet: this is the translation and write
  contract, verified against a real readback, not a running collector.
- The Gateway boundary sanitises `propagation`; it does not authenticate the caller beyond the
  existing session requirement, and it does not decide whether a propagation is _approved_ — that
  remains `schema.adaptive.propagate` with its `requiresApproval: true` registry entry.
- `spine.entities` accepts `Asset`; a future `Release`/`Repository` projection needs a migration
  before those canonical types can travel the admitted intake path.

## Reproduce

```bash
pnpm --filter @spineworkspace/spine-schema test
pnpm --filter @spineworkspace/schema-ai test
pnpm --filter @spineworkspace/pipeline test
pnpm --filter @spineworkspace/gateway exec vitest run src/onboarding-schema.test.ts

# Storage suite (disposable loopback database, never DATABASE_URL):
SPINE_LOCAL_INFRA_TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:PORT/infrastructure_review \
SPINE_LOCAL_INFRA_TEST_OWNED=true SPINE_LOCAL_INFRA_TEST_REQUIRED=true \
pnpm --filter @spineworkspace/pipeline exec vitest run src/infrastructure/observation.postgres.test.ts
```
