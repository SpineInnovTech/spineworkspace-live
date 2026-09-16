# Rollback Plan — 097 Minimal Account-Loop Migration

**Date:** 2026-09-15
**Migration:** `sql-migrations/097_customer_zero_account_loop_minimal.sql`

## What the migration changes

Purely additive on the `Spine` database (`production` branch,
`jolly-hall-21143893`):

- Creates 3 enum types (`status_enum`, `severity_enum`, `channel_enum`)
- Creates 1 public table (`tenant_spine_config`) + 2 indexes
- Creates 8 `spine.*` tables (`account`, `kpi_records`, `signal_records`,
  `kpi_signal_links`, `work_records`, `decision_records`,
  `commitment_records`, `continuity_runs`) + indexes
- Inserts 1 `platform.schema_migrations` ledger row
- **Alters zero existing tables; drops nothing; touches zero existing rows.**

## Rollback procedure

If the applied schema must be reverted:

```sql
DROP TABLE IF EXISTS spine.continuity_runs;
DROP TABLE IF EXISTS spine.commitment_records;
DROP TABLE IF EXISTS spine.decision_records;
DROP TABLE IF EXISTS spine.work_records;
DROP TABLE IF EXISTS spine.kpi_signal_links;
DROP TABLE IF EXISTS spine.signal_records;
DROP TABLE IF EXISTS spine.kpi_records;
DROP TABLE IF EXISTS spine.account;
DROP TABLE IF EXISTS tenant_spine_config;
DROP TYPE IF EXISTS channel_enum;
DROP TYPE IF EXISTS severity_enum;
DROP TYPE IF EXISTS status_enum;
DELETE FROM platform.schema_migrations WHERE id = '097_customer_zero_account_loop_minimal';
```

Order note: `continuity_runs` first (FK → work_records); `account` before
`status_enum`/`tenant_spine_config` (FK + column-type deps).

## Verification branch

`br-sweet-breeze-abqpsykt` (`cz-account-loop-migration-verify`) is deleted
after apply/discard decision — it holds only the sanitized Acme Demo fixture
and no production data of consequence.

## Blast radius if left applied but unused

Zero runtime effect until a caller writes the new tables — the deployed
services only touch them via `/v1/spine/{kpi,signal/*,work,work/verify}`,
which previously 500'd on missing relations. Applying the schema converts a
hard failure into a working path; it cannot degrade existing behavior.
