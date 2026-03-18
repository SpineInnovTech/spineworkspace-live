# Neon → Supabase Migration

**Goal:** Migrate from Neon to Supabase and keep everything in Supabase. After completion, only Supabase holds app/spine data. This doc is the single place to execute and track the migration.

**References:** [LEGACY_NEON_AND_DB_EXPLORATION.md](LEGACY_NEON_AND_DB_EXPLORATION.md) | [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md) | [sql-migrations/phase-5-8-runbook.sql](../sql-migrations/phase-5-8-runbook.sql)

**Neon MCP:** Use the Neon Postgres MCP (plugin-neon-postgres-neon) to list projects, get tables, run pre-flight SQL, and describe schemas. See §6 for a snapshot taken via MCP.

---

## 1. Source and destination

|                 | Details                                                                                                                                                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Source**      | Neon (current connection). Reference the 29 tables and schemas from [phase-5-8-runbook.sql](../sql-migrations/phase-5-8-runbook.sql) and [LEGACY_NEON_AND_DB_EXPLORATION.md](LEGACY_NEON_AND_DB_EXPLORATION.md) (V11 entities, runbook tables). |
| **Destination** | Single Supabase project (auth, profiles, spine, audit, etc.). Schema applied via [sql-migrations/](../sql-migrations/) where not already present.                                                                                               |

---

## 2. Order of operations

Execute in this sequence:

1. **Export/capture schema and reference data from Neon** — Run `./scripts/export-neon-schema.sh` (set `NEON_DATABASE_URL` or `DATABASE_URL` to your Neon connection string); or run runbook pre-flight (row counts) and `pg_dump --schema-only` / Neon SQL Editor. Capture reference data (roles, permissions, tenant config) if needed. Output: `scripts/neon-schema-export.sql` (gitignored).
2. **Harden existing Supabase tables using Neon as reference** — Compare Neon DDL to current `sql-migrations/`. Add new migrations that bring over from Neon any missing columns, indexes, constraints, or tables so existing Supabase tables are at least as complete and robust as Neon. See §5 below.
3. **Ensure Supabase has equivalent schema** — Add any remaining missing tables/migrations in `sql-migrations/` and apply to Supabase. Reconcile runbook table names to live (e.g. audit_logs → audit_log, users → profiles); document table mapping.
4. **Migrate reference data** — Roles, permissions, tenant config, and optionally production data if needed.
5. **Cutover** — Set `DATABASE_URL` (all Workers) and `NEON_CONNECTION_STRING` (webhooks) to **Supabase** connection string. Verify Workers and webhooks use Supabase only.
6. **Decommission Neon** — No new writes; optional read-only for a short rollback window, then retire.

---

## 3. Checklist

- [x] Neon schema exported (DDL) and pre-flight row counts captured — via MCP run_sql (information_schema.columns); see [NEON_HUB_SCHEMA_REFERENCE.md](NEON_HUB_SCHEMA_REFERENCE.md).
- [x] Diff Neon vs sql-migrations done; hardening migrations added — [056_neon_hardening_actions_govern.sql](../sql-migrations/056_neon_hardening_actions_govern.sql) (actions table for govern); [057_neon_reference_data_seed.sql](../sql-migrations/057_neon_reference_data_seed.sql) (reference data). Apply to Supabase.
- [x] Table mapping (Neon table → Supabase table / migration file) documented — §4 Runbook vs live.
- [ ] All tables required by govern, knowledge, admin, tenants exist in Supabase (public schema) — verify after applying 056.
- [x] Reference data migrated (if any) — seed in 057 (tenants, roles, user_roles from Neon hub).
- [ ] `DATABASE_URL` and `NEON_CONNECTION_STRING` set to Supabase in Cloudflare (Wrangler secrets / env)
- [ ] Smoke tests: govern, knowledge, admin, tenants, webhooks hit Supabase only
- [ ] Neon deprecated for this product

---

## 4. Current codebase alignment

Migration scope must match what the repo actually uses.

### Services that use `DATABASE_URL` (raw Postgres)

These need a Postgres connection string; after cutover they all point to Supabase.

| Service       | Tables / APIs expected                                                                                                                                                                                                     |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **govern**    | `governance_policies`, `governance_audit_log`, `actions`                                                                                                                                                                   |
| **knowledge** | `document_chunks`, `chunk_embeddings`, `file_embeddings`, `files`, `file_versions`, `consolidated_memories`, `ai_sessions`, `triage_results`, `extraction_feedback`, `search_history`, `embeddings`, plus search functions |
| **admin**     | Many raw SQL endpoints (tenant, user, app, etc.)                                                                                                                                                                           |
| **tenants**   | Tenant/connector tables                                                                                                                                                                                                    |
| **webhooks**  | `NEON_CONNECTION_STRING` for event persistence → after cutover use Supabase connection string                                                                                                                              |

### Services that use only `SUPABASE_URL` (no change)

Gateway (auth), think, workflow, store, spine-v2, normalizer, loader, intelligence, act (actions via REST), agents, pipeline, mcp-connector. They already talk to Supabase; no Postgres URL change.

### Schema

- Existing migrations create tables in **public** (e.g. 001_supabase_schema.sql, 018_governance.sql, 010_knowledge_storage.sql, flow-a/041_create_think_engine.sql, restore_usage/051_triage_bot.sql).
- `packages/db` uses schema **hub**. Workers using `neon(DATABASE_URL)` assume default search_path (**public**).
- Before cutover: ensure every table that govern, knowledge, admin, and tenants query exists in Supabase in **public** (or document and set search_path if using hub).

### Runbook vs live — table mapping

The 29 runbook tables (phase-5-8-runbook.sql) map to live as below. Use this to reconcile and add any missing tables/columns via new sql-migrations.

| Neon (runbook)      | Supabase / migration | Notes                                                               |
| ------------------- | -------------------- | ------------------------------------------------------------------- |
| tenants             | tenants              | 001_supabase_schema.sql                                             |
| users               | profiles             | 001_supabase_schema.sql (auth-linked)                               |
| roles               | —                    | Add if needed (001 has user_role enum; RBAC in 031_rbac_system.sql) |
| permissions         | —                    | Add if needed; 031_rbac_system.sql                                  |
| role_permissions    | —                    | Add if needed                                                       |
| user_roles          | —                    | Add if needed                                                       |
| projects            | —                    | Add or map to base_buckets / workspace                              |
| apps                | —                    | Add if needed                                                       |
| credentials         | —                    | Add if needed (connector tokens)                                    |
| documents           | —                    | 001 has base_buckets; 010 has files                                 |
| files               | files                | 010_knowledge_storage.sql                                           |
| file_versions       | file_versions        | 010_knowledge_storage.sql                                           |
| file_bindings       | —                    | Add or fold into files metadata                                     |
| doc_links           | —                    | Add if needed                                                       |
| navigation_items    | —                    | Add if needed                                                       |
| notebooks           | —                    | Add if needed                                                       |
| tasks               | —                    | 001/flow-a; spine has tasks                                         |
| ui_modals           | —                    | Add if needed                                                       |
| audit_logs          | audit_log            | 001_supabase_schema.sql                                             |
| events              | events               | 009_spine_ssot, flow-a                                              |
| signals             | signals              | 003_signal_model.sql                                                |
| situations          | situations           | flow-a/041_create_think_engine.sql                                  |
| evidence_refs       | —                    | Add if needed; 003/evidence                                         |
| ai_sessions         | ai_sessions          | knowledge / triage                                                  |
| ai_session_memories | —                    | Add if needed                                                       |
| agent_decisions     | —                    | Add or map to decision_memory                                       |
| action_proposals    | actions              | flow-a/041_create_think_engine.sql (actions table)                  |
| file_embeddings     | file_embeddings      | 010_knowledge_storage.sql                                           |
| playing_with_neon   | —                    | Skip or drop (test table)                                           |

**Governance (codebase expects):** governance_policies, governance_audit_log → 018_governance.sql. **Knowledge:** document_chunks, chunk_embeddings, consolidated_memories, triage_results, extraction_feedback → 010, 022, restore_usage/051_triage_bot.sql, 042_extraction_feedback.sql. Add any missing table via new migration.

---

## 5. Harden existing tables from Neon

We **can** and **should** use Neon schema as the reference to harden existing Supabase tables.

1. **Export or inspect Neon DDL** — Run `./scripts/export-neon-schema.sh` (requires `NEON_DATABASE_URL` or `DATABASE_URL`); or `pg_dump --schema-only` against Neon, or use Neon SQL Editor to list tables, indexes, constraints. Output is written to `scripts/neon-schema-export.sql` for diffing.
2. **Diff against `sql-migrations/`** — Identify missing columns, indexes, constraints, FKs, or tables in Supabase compared to Neon.
3. **Add new migration files** in `sql-migrations/` that apply those changes to Supabase (e.g. `ALTER TABLE ... ADD COLUMN`, `CREATE INDEX`, `ADD CONSTRAINT`, `CREATE TABLE`). Added: **056_neon_hardening_actions_govern.sql**, **057_neon_reference_data_seed.sql**.
4. **Apply migrations** to Supabase in order.

Result: existing tables in Supabase are brought up to or beyond what Neon has, so we don’t lose robustness at cutover.

---

## 6. Neon MCP discovery snapshot

Taken via Neon Postgres MCP (`list_projects`, `get_database_tables`, `run_sql`). Use MCP to re-run pre-flight or list tables when needed.

**Projects (IntegrateWise org):** Hub = `long-silence-07057931` (neondb, public — runbook source). Data-Spine = `jolly-hall-21143893` (hub = 29 runbook tables; public = spine*\*, iw*\*, loader_runs, etc.). HubControl, WebHooks, Perp, portfolio also listed.

**Data-Spine hub pre-flight row counts:** tenants 1, users 2, roles 4, permissions 1, role_permissions 1, user_roles 1, credentials 1, navigation_items 1; all other 29 tables 0. Use Data-Spine as schema source for hardening; for full DDL use `./scripts/export-neon-schema.sh` with Data-Spine connection string and include **hub** schema.

---

_Last updated: March 2026. Migration from Neon only; final state = everything in Supabase._
