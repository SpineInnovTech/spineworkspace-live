# Root cause: live signals unavailable to the Spine Network MCP

Date: 2026-11-17
Trace: SPINE-SIG, SPINE-CTX, SPINE-OPS
Status: diagnosed, not repaired. Read-only investigation. No schema, migration,
binding or Worker was changed.

## Symptom

The MCP Connector's `signal.list` failed on every call. Before the hotfix
([mcp-connector-continuity-schema-hotfix.md](mcp-connector-continuity-schema-hotfix.md))
this made `get_business_context` fail. It now returns `live_signals: []`, so an
unavailable signal store looks the same as a tenant with no signals.

## Call path

```text
get_business_context / get_changes / signal.list
  -> mcp-connector signalList()        (handlers/spine-tools.ts)
     1. D1 env.DB  -> SELECT ... FROM signals              [spineworkspace-spine-cache]
     2. fallback   -> INTELLIGENCE GET /v1/signals
                      -> SELECT ... FROM cross_data         [spineworkspace-spine-cache]
```

## Evidence (production, 2026-11-17)

1. **MCP Connector logs** (Workers Observability, `spineworkspace-mcp-connector`,
   versions `3ed8e605`, `ebd97b6a`, `c257af7f` and `89465b19`): every call logs
   `signal.list D1 query failed, falling back to service`, with
   `D1_ERROR: no such table: signals: SQLITE_ERROR`.
2. **Intelligence logs** (`spineworkspace-intelligence`, version `7c14dce6`):
   each fallback `GET /v1/signals` returns `500`. The handler
   (`services/intelligence/src/think/index.ts`) catches the D1 error and answers
   `{"error":"Spine query failed"}` with status 500.
3. **Bindings**: Intelligence's production `D1` binding and the MCP Connector's
   `DB` binding both point at `spineworkspace-spine-cache`. The binding is
   present, so this is not a missing-binding fault.
4. **Schema** (read-only `sqlite_master` queries):

   | D1 database | Tables | `signals` | `cross_data` |
   |---|---|---|---|
   | `spineworkspace-spine-cache` | 37 | absent | absent |
   | `spineworkspace-signals` | 0 | absent | absent |
   | `spineworkspace-canonical-spine` | — | present, 0 rows, no `created_at` column | — |

## Root cause

**Every signal reader queries a table that does not exist in the store it reads.**

- The MCP Connector and Intelligence both read signal tables from
  `spineworkspace-spine-cache`. Neither `signals` nor `cross_data` was ever
  created there.
- The Signals service's own production database (`spineworkspace-signals`) has
  no tables. `services/signals/migrations/0001_init_signals.sql` has not been
  applied.
- The pipeline's signal writer (`services/pipeline/src/spine/index.ts`) also
  writes `signals` into `CACHE_DB` (`spineworkspace-spine-cache`). It would fail
  in production for the same reason.
- The only production table named `signals` (in `spineworkspace-canonical-spine`)
  has a different shape and no rows.

The Intelligence 500 is therefore a symptom. The defect is that no
production signal store exists and readers and writers disagree about its
placement.

## Additional finding, not repaired

`services/pipeline/src/spine/index.ts` inserts signals with the tenant literal
`'spineworkspace'` instead of the event's tenant. If the table existed, every
tenant's signals would be written to one tenant (R20 tenant scoping). This must
be fixed before any signal store is created.

## Recommended repair (separate approved change)

1. **Choose the authoritative signal store.** Record the decision in
   ADR-2026-09-15-01 (record-to-store map). Readers and writers must use one
   placement. Do not create `signals` or `cross_data` in the cache database
   just to silence errors.
2. **Fix the pipeline tenant literal (R20)** before any writes are enabled.
3. **Apply the chosen migration** with readback, as an L3 production schema
   change with a rollback note.
4. **Make degradation observable.** `get_business_context` returns `[]` for
   `live_signals` on failure. Add a source-status field (for example
   `sources: { live_signals: "ok" | "unavailable" }`) so callers can tell
   "unavailable" from "none". Every output schema uses
   `additionalProperties: false`, so this is a contract change. It must update
   `mcp/server.json` and pass the server-json and marketplace parity tests. The
   same applies to `get_changes`, which also calls `signalList`.
5. **Add an alert** on the `get_business_context live signals unavailable` warn
   log, so the condition is not silent between releases.

## Not proven

- No signal has been produced end to end in production. The first real proof is
  a connector record flowing through Loader, Normalizer and Spine Fabric, then
  raising a signal that appears in MCP, Twin and Workbench.
