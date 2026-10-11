# Existing host-push consumer failure: outbox schema repair

Cloudflare read-only inspection on 2026-10-11 verified `pipeline-process` consumes through `spineworkspace-pipeline`, active version `5b1927f9-fa93-43df-afc4-5cb1e83e8b41`. The deployed bundle includes `persistHostPush`, but lacks the `worker_logs` error capture in current main.

Retained Cloudflare queue telemetry records repeated `Pipeline analyze failed: D1_ERROR: no such table: pipeline_outbox_events: SQLITE_ERROR` for batches of two, followed by non-fatal pipeline-log insertion errors. The canonical writer records its promotion intent in `CANONICAL_SPINE_DB` before its Neon commit. That binding (`1dfe12bc-27be-4c5c-976e-8da691f5dde4`) lacked the outbox table. `CACHE_DB` already had it.

Applied only the existing CREATE TABLE/INDEX section of `sql-migrations/100_pipeline_outbox_and_tenant_promotion_policy.sql` to both bindings. Checked columns and replayed the idempotent schema successfully. No ALTER columns, tenant bindings, entity inserts, queue configuration changes, new proof messages, direct canonical writes, or worker deployment.

Before repair, source IDs `1a1296adbf253ae0` and `us41t28tnjnes1v5hseqvqmg7o` were absent from operational D1. The schema repair clears the observed failure; it does not establish persistence or identify these envelopes individually from batch-level logs. Recover the original envelopes through the authorized host ingestion path, then verify canonical/operational rows, write-level replay, tenant isolation and workbench projection. Do not bypass the HTTP replay guard or fabricate source data. No Neon credential from pasted conversation was reused.

## Recovery prerequisite supplied by the owner

The owner reports that the only remaining originals are in the Grok host session: Gmail message `1a1296adbf253ae0` and Google Calendar event `us41t28tnjnes1v5hseqvqmg7o`. Spine retained only trace-id pointers under `MCP_IDEMPOTENCY` keys `host-push:43afe84d-f7c0-4aa6-bb21-83d3a801a70d:{provider}:{source_id}`, not the envelopes; the queue copy is no longer available. These recovery facts were supplied by the owner, not independently inspected in the host.

This session has no Grok, Gmail or Calendar host connector. Original-envelope recovery is therefore blocked on that host session. Keep replay pointers intact until an original is recovered and a controlled same-source replay is ready; do not fabricate replacement content or silently discard deduplication. No fixed tenant is introduced into application configuration. The schema repair alone proves neither successful persistence nor write-level idempotency.
