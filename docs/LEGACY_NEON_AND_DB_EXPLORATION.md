# Legacy Neon DB & Supabase — Exploration Guide

**Purpose:** Explore the **previous canonical DB (Neon)** for assets (schema, data, migrations) and clarify relationship with **Supabase** (current documented DB) or any **second Supabase account**.

**Status:** Neon is **connected** (connection string configured). Use Section 5 below to explore schema, compare with Supabase, and update the repo inventory as needed.

**Important:** Neon is **legacy/exploration only**. For daily work and source of truth, use **Supabase**. See **[INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md)** — one canonical stack (Supabase + Cloudflare) to avoid confusion.

**Migration to Supabase:** We are **migrating from Neon to Supabase**; Neon is the **source**, Supabase is the **destination**. For steps, order of operations, hardening from Neon, and checklist, see **[NEON_TO_SUPABASE_MIGRATION.md](NEON_TO_SUPABASE_MIGRATION.md)**.

---

## 1. Current state (from codebase)

| Layer                  | Documented / intended                                                                                            | In code                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primary DB**         | **Supabase** (auth, profiles, spine, cs.\*, audit) — see CLAUDE.md, packages/db                                  | `packages/db` uses Supabase only; `packages/lib/neon.ts` is **deprecated** (points to `@integratewise/db`).                                                     |
| **Workers / services** | Many still use **`@neondatabase/serverless`** and **`DATABASE_URL`** (or `NEON_CONNECTION_STRING` in webhooks).  | govern, knowledge, act, tenants, connector-utils, pipeline, spine-v2, gateway, think, loader, admin, billing, webhooks, MCP connector — all call `neon(dbUrl)`. |
| **Compatibility**      | Supabase Postgres is wire‑compatible; `DATABASE_URL` can be a **Supabase connection string** (pooler or direct). | So "Neon" in code often means "Postgres via Neon driver"; the actual backend can be Neon or Supabase.                                                           |

**Conclusion:** The **previous canonical DB** was Neon (Hub + SSOT/Spine). The repo has migrated intent to Supabase, but many services still use the Neon serverless driver with a single `DATABASE_URL` (which may point to Neon or Supabase). Exploring the **actual Neon project(s)** is useful for schema, migrations, and any data to bring over.

---

## 2. What the “previous canonical Neon” runbook describes

**Source:** `sql-migrations/phase-5-8-runbook.sql`.

- **Source DB:** “Hub production” on **Neon** (schema `public`), example host `ep-broad-waterfall-ahejsgy6-pooler.c-3.us-east-1.aws.neon.tech`, database `neondb`.
- **Destination DB:** “SSOT Data-Spine” on **Neon** (schema `hub`), example host `ep-plain-bird-abh7vpm0-pooler.eu-west-2.aws.neon.tech`, database `Spine`.
- **Tables migrated (29):**  
  `tenants`, `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `projects`, `apps`, `credentials`, `documents`, `files`, `file_versions`, `file_bindings`, `doc_links`, `navigation_items`, `notebooks`, `tasks`, `ui_modals`, `audit_logs`, `events`, `signals`, `situations`, `evidence_refs`, `ai_sessions`, `ai_session_memories`, `agent_decisions`, `action_proposals`, `file_embeddings`, `playing_with_neon`.

**Assets to look for on Neon:**

- Same 29 tables (or subset) in `public` or `hub` schema.
- Any extra tables/views not yet in `sql-migrations/` or Supabase.
- Seed/reference data (tenants, roles, permissions).
- pgvector usage (embeddings, context store) if present.

---

## 3. V11 canonical spec (excavated)

**Source:** `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md` → **V11_CANONICAL_SPEC.md** (from related repos).

- **Spine SSOT:** Neon Postgres.
- **10 canonical entities:**  
  `spine_accounts`, `spine_contacts`, `spine_deals`, `spine_tasks`, `spine_notes`, `spine_conversations`, `spine_events`, `spine_plans`, `spine_invoices`, `spine_documents`.
- **Flow:** LOAD → NORMALIZE → THINK → ACT → LEARN; “Normalize Once. Render Anywhere.”

**Explore for:** Tables or views matching these names; compare with current `sql-migrations/` and Supabase `hub`/`cs`/`spine` schemas to find gaps or migration paths.

---

## 4. Env / secrets that point at DBs

| Env / secret                                 | Used by                                                     | Likely points to                              |
| -------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------- |
| `DATABASE_URL`                               | Most Workers (govern, knowledge, act, tenants, admin, etc.) | Neon **or** Supabase Postgres (pooler/direct) |
| `NEON_CONNECTION_STRING`                     | `packages/webhooks`                                         | Legacy Neon (event persistence)               |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | BFF, spine-v2, app, packages/db                             | Current Supabase project                      |
| `NEON_DATABASE_URL`                          | apps/dev-portal/python-intelligence README                  | Optional; second/legacy Neon                  |

**For exploration:** If you have a **Neon** project (Hub and/or SSOT/Spine), use its connection string as `DATABASE_URL` or a dedicated `NEON_*` var. For a **second Supabase** account, use a second set of `SUPABASE_*` vars (e.g. `SUPABASE_LEGACY_URL` / `SUPABASE_LEGACY_SERVICE_ROLE_KEY`) so it’s explicit.

---

## 5. What to do when exploring

1. **Neon (previous canonical)**
   - Connect (e.g. `psql` or Neon SQL Editor) to the Hub and/or SSOT/Spine projects if you still have them.
   - List schemas and tables; compare with `sql-migrations/phase-5-8-runbook.sql` and current Supabase migrations.
   - Export any missing DDL or reference data (e.g. roles, permissions, tenant config).
   - Note pgvector usage (extensions, tables) for context store / embeddings.

2. **Second Supabase account**
   - If “other Supabase account” is a second project (e.g. legacy or staging), document: project ref, URL, which env vars point to it, and what it’s used for (auth, spine, analytics, etc.).
   - Compare schema with primary Supabase and with Neon runbook tables; list tables/views to migrate or retire.

3. **Repo updates**
   - Add any recovered schema to `sql-migrations/` (e.g. as reference or one-off migration).
   - Update this doc with: which DBs exist (Neon vs Supabase), which env points where, and a one-line “source of truth” per domain (auth, spine, audit, etc.).
   - Optionally add a small “DB inventory” table: DB name, provider, env var, schema(s), purpose.

---

## 6. References

| Ref                                          | Content                                                   |
| -------------------------------------------- | --------------------------------------------------------- |
| `sql-migrations/phase-5-8-runbook.sql`       | Hub → SSOT migration; 29 tables; Neon connection examples |
| `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md` | V11_CANONICAL_SPEC, 10 spine entities, Neon as Spine SSOT |
| `packages/db/src/supabase.ts`                | Supabase-only DB client; “Replaces Neon”                  |
| `packages/lib/src/neon.ts`                   | Deprecated; use `@integratewise/db`                       |
| `packages/webhooks/src/worker.ts`            | `NEON_CONNECTION_STRING` for event persistence            |
| CLAUDE.md                                    | Supabase as actual DB; Cloudflare for ops                 |

---

_Last updated: March 2026._
