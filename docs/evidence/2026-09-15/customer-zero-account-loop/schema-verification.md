# Schema Verification — Temp Branch `br-sweet-breeze-abqpsykt`

**Date:** 2026-09-15
**Migration:** `sql-migrations/097_customer_zero_account_loop_minimal.sql`
**Branch:** `cz-account-loop-migration-verify` (parent: `production` @ LSN `0/37742138`)
**Database:** `Spine` — Neon project `jolly-hall-21143893` (Data-Spine, aws-eu-west-2)
**Method:** 56 statements via `run_sql_transaction` (statement array; the
`prepare_database_migration` splitter cannot parse dollar-quoted or long
quoted strings — bypassed deliberately, branch discarded after verification).

## Result: all 56 statements succeeded

### Tables created (all `IF NOT EXISTS`, additive only)

| Table                        | Schema source | Key constraints                                                                                                         |
| ---------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `public.tenant_spine_config` | 051 verbatim  | PK `tenant_id`; GIN on domains                                                                                          |
| `spine.account`              | 055 verbatim  | PK `account_id`; FK `tenant_id → tenant_spine_config`; `status_enum`                                                    |
| `spine.kpi_records`          | 090 verbatim  | PK `id`; FK `tenant_id → platform.tenants`; 5 tenant-first indexes                                                      |
| `spine.signal_records`       | 090 verbatim  | PK `id`; FK `tenant_id → platform.tenants`; 7 indexes incl. `source_kpi_id`                                             |
| `spine.kpi_signal_links`     | 090 verbatim  | PK `id`; FK `tenant_id → platform.tenants`; **`uq_kpi_signal_links_tenant_signal` UNIQUE (tenant_id, signal_id) — 096** |
| `spine.work_records`         | 091 verbatim  | PK `id`; UNIQUE `work_id`; FK `tenant_id → platform.tenants`; 5 tenant-first indexes                                    |
| `spine.decision_records`     | 091 verbatim  | PK `id`; UNIQUE `decision_id`; FK `tenant_id`                                                                           |
| `spine.commitment_records`   | 091 verbatim  | PK `id`; UNIQUE `commitment_id`; FK `tenant_id`                                                                         |
| `spine.continuity_runs`      | 091 verbatim  | PK `id`; UNIQUE `run_id`; FK `tenant_id`; **FK `work_id → spine.work_records`**                                         |

### Types created (unconditional — target had none; see file §0 note)

`status_enum`, `severity_enum`, `channel_enum` (values verbatim from 055 §0;
`DO`-block guards removed because the migration runner cannot parse
dollar-quoted bodies — documented deviation).

### Ledger

`platform.schema_migrations` ← `097_customer_zero_account_loop_minimal`.

### Verified invariants

- **Tenant scoping:** every new canonical record table carries `tenant_id`
  with FK → `platform.tenants(id)` (account → `tenant_spine_config`).
- **Deterministic signal identity:** `uq_kpi_signal_links_tenant_signal`
  enforces one active chain link per (tenant, signal) at the persistence layer.
- **Chain integrity:** `continuity_runs.work_id` FK → `spine.work_records`.
- **Pre-existing tables untouched:** `spine.entities`, `spine.relationships`,
  `spine.activities`, `spine.events`, `spine.evidence`, `spine.field_definitions`,
  `spine.current_*` all intact (verified by table listing + constraint diff).
- **`spine.relationships`** already satisfies verified-relationship needs:
  tenant FK, canonical-id link pairs, temporal validity, confidence CHECK —
  no new relationship table required.
