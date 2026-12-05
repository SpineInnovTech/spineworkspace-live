# `ops-dlq`: one consumer, and neither side works yet

Measured 2026-12-04 against `main e0f02aec7` and the live Cloudflare queue configuration.

## The conflict

Cloudflare permits one consumer per queue. Two services declared `ops-dlq` / `ops-dlq-test`:

| Service | Declaration | State |
| --- | --- | --- |
| `services/intelligence` | `wrangler.toml` env.test + env.prod consumer blocks | **attached** |
| `services/pipeline` | `wrangler.toml` env.test + env.prod consumer blocks | not attached |

## Why the attached consumer cannot work

`services/intelligence/src/index.ts` handled the queue by POSTing each message to `http://internal/govern/dlq-review`. That route does
not exist: a repo-wide search finds the string once, as that outbound call. `services/intelligence/src/govern/index.ts` registers
`/health` and `/v1/*` and nothing else.

Live readback: `ops-dlq` has `consumers_total_count: 1` → `spineworkspace-intelligence`, `max_retries: 3`, and **no dead-letter queue
of its own**. Every message therefore 404s, retries three times, and is discarded.

## Why pipeline is the right owner

`services/pipeline/src/ops-dlq.ts` writes `ops_dead_letters` with `INSERT OR IGNORE` keyed by queue and message id, acking only after
the row exists and retrying when it cannot write. It is the only side with a sink that can succeed.

## Prerequisite the code change does not satisfy

`sql-migrations/284_ops_dead_letters.sql` exists in the tree, but the table is absent from both D1 `CACHE_DB` databases. Attaching
pipeline before the migration is applied converts a 404 retry loop into a "no such table" retry loop.

## Order

1. Land intelligence without the consumer (this change) — queue has zero consumers.
2. Confirm zero consumers by readback.
3. Apply `284` to test and prod D1 `CACHE_DB`.
4. Deploy pipeline with its consumer.
5. Read back exactly one consumer.

## Not established

No service exposes a review surface for dead letters, so "review" remains unimplemented even once intake works. This change does not
deploy anything and does not prove any queue has been processed.
