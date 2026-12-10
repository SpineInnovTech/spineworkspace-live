# `ops-dlq` cutover runbook

Executable the moment schema and Worker approvals land. Order is not negotiable: the whole point is to avoid both a 404 retry loop and a
"no such table" retry loop, and either one silently destroys dead letters.

**Current state, measured:** `ops-dlq` has one consumer (`spineworkspace-intelligence`), `max_retries: 3`, no DLQ of its own. It POSTs to
`/govern/dlq-review`, a route no service serves — so today every dead letter 404s, retries three times, and is discarded. `services/pipeline`
holds the only working sink and is not attached. The D1 table now exists as a migration (`services/pipeline/migrations/0020`) and has never
been applied.

## Preflight — read only, no changes

```bash
# 1. Queue facts. Expect: intelligence attached, no DLQ on that consumer.
#    Cloudflare readback via the console or MCP; record the exact consumers_total_count.
# 2. Migration presence. Expect 0020 listed and NOT yet applied.
cd services/pipeline && npx wrangler d1 migrations list spineworkspace-spine-cache --env prod
# 3. Retention. Confirm the queue's message retention so the zero-consumer window is bounded by fact, not by hope.
```

Record the retention figure. If it is 24h, the window below is comfortable; if it is minutes, the order tightens to a single deploy.

## Cutover — Test lane first, always

```bash
# STEP 1 — detach the wrong consumer. Deploy intelligence WITHOUT its ops-dlq consumer.
cd services/intelligence && npx wrangler deploy --env test
# VERIFY: consumers_total_count == 0 for ops-dlq-test. Do not proceed on a guess.
```

```bash
# STEP 2 — create the table BEFORE anything consumes.
cd services/pipeline && npx wrangler d1 migrations apply spineworkspace-spine-test --env test --remote
# VERIFY: SELECT name FROM sqlite_master WHERE name='ops_dead_letters' returns one row.
```

```bash
# STEP 3 — attach the right consumer.
cd services/pipeline && npx wrangler deploy --env test
# VERIFY: consumers_total_count == 1 AND the consumer is spineworkspace-pipeline.
```

## Acceptance — a dead letter must land, not just be accepted

A green deploy proves nothing about persistence. Send one known-bad message and follow it:

```bash
# 1. Produce a message that the consumer will reject, or use an existing quarantine path.
# 2. Verify the row exists and that only a digest was stored:
#    SELECT queue, message_id, attempts, length(payload_sha256), error, received_at FROM ops_dead_letters ORDER BY received_at DESC LIMIT 5;
#    Expect: payload_sha256 length 64, no payload column exists.
# 3. Redeliver the same message and confirm the row count does not grow (idempotency on (queue, message_id)).
# 4. Confirm the consumer acked only after the insert — a row exists AND the message is gone from the queue.
```

If step 4 shows a row but the message still queued, the consumer is retrying after a successful write; if it shows neither, the write failed
and retries are exhausting.

## Production — separate authorisation

Repeat steps 1–3 against `--env prod` with `spineworkspace-spine-cache`, under its own schema approval and its own Worker release approval.
`deploy-platform.sh` refuses production without `CONFIRM_PRODUCTION`, which belongs in the production environment's variables, never in the
repository.

## Rollback

| Failure | Action |
| --- | --- |
| Table apply fails | Stop. Do not deploy pipeline's consumer — the previous state (intelligence attached, discarding) is no worse than a consumer that cannot write. |
| Pipeline attached but inserts fail | Detach by redeploying pipeline without the consumer, then re-attach intelligence if dead letters must at least be retried. |
| Zero-consumer window exceeds retention | Re-attach intelligence immediately; it discards, but retention is already lost. |

The table is additive and `IF NOT EXISTS`; leaving it in place after a rollback is harmless.

## What this cannot establish

The review surface. No service serves `/govern/dlq-review`, so even after a correct cutover dead letters are **persisted and never reviewed** —
they accumulate in a table with no UI. Intake without review is a smaller failure than discarding, not a fix. That remains open.
