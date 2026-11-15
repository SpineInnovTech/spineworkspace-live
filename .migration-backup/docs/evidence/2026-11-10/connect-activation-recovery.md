# Connect issuance and interrupted activation recovery

Local source and fixture evidence only. No migration, connection, or Worker was provisioned.

## Connection authorization

Migration `sql-migrations/d1/038_managed_connection_authorizations.sql` adds a durable issuance lease per exact intent/version/tenant/workspace/actor. Concurrent first Connect clicks cannot issue two tokens. Unknown broker outcomes remain fenced for 35 minutes (Nango documents a 30-minute Connect token lifetime); a confirmed token keeps its actual expiration plus one minute. No Connect tokens are retained in D1. The Console explains an existing authorization window and the earliest safe retry time.

Repeated generic-provider authorization preserves the current intent version. An exact existing Nango record uses reconnect; multiple, foreign, or mismatched records refuse issuance. Disable/configuration changes still invalidate the version. Provider credentials remain in Nango.

Protocol references: [Nango create session](https://nango.dev/docs/reference/backend/http-api/connect/sessions/create), [Nango reconnect](https://nango.dev/docs/reference/backend/http-api/connect/sessions/reconnect). A lost popup cannot be recovered from a stored token; its issuance window must expire before another token is issued.

## Activation recovery

Migration `services/tenants/migrations/0016_activation_step_fences.sql` adds exact run/step/attempt commit proofs. Current connection steps are explicitly classified as repeatable scoped reads, idempotent local writes, or cache invalidation. A five-minute interrupted claim can be marked failed and retried in the same run. A live claim cannot be replaced. Future steps with unknown external effects require reconciliation and must not inherit this classification.

The final D1 batch begins with a database CHECK-backed claim proof. Hydration coverage, evidence, configuration and step transition commit together. A worker returning after expiry/retry fails this proof and cannot overwrite the newer attempt's coverage or evidence. Recovery is a guarded mutation; GET remains read-only. The Console exposes “Check interrupted step” to administrators and requires a subsequent explicit step retry.

Personal connections remain personal. Workspace activation still requires the existing tenant-owned connection contract; this change does not promote a private grant into shared authority.

## Local evidence

- Gateway owner cohort: 135 passed, including concurrent Connect, unknown broker outcome, stale hydration worker, current membership/workspace and exact-attempt checks.
- Connector broker cohort: 33 passed, including exact reconnect and mismatched record refusal.
- Platform authorization/recovery cohort: 26 passed, including recovery control, live claim denial and read-only viewer.
- The Pipeline-backed D1 hydration fixture explicitly supplies a canonical admission receipt. It proves authenticated scoped hydration readback, not PostgreSQL transaction execution; the separate Pipeline PostgreSQL fixture owns that proof.
- New migration availability remains a release prerequisite. Missing stores fail closed.
