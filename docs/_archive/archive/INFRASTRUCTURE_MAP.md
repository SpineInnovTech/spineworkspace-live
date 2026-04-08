# Infrastructure Map — Single Source of Truth (No Confusion)

**Rule:** Use **one canonical stack** for building and running IntegrateWise. Multiple providers (Neon, Supabase, Cloudflare) exist in the repo for historical reasons; **do not let them confuse which infra to use**.

---

## 1. Canonical stack (use this)

| Provider       | Role                            | What it holds                                                                                                                                    | Env / secrets                                                                                                                                                           |
| -------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Supabase**   | **Actual DB** (source of truth) | Auth, profiles, spine schema/observations, actions, audit_log, decision_memory, extraction_feedback, connector tokens                            | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`; for Workers Postgres: **use Supabase connection string as `DATABASE_URL`**                                                 |
| **Cloudflare** | **Runtime + ops**               | Workers (gateway, pipeline, knowledge, govern, act, think, …), Pages (web app), Queues, D1 (analytics), KV (rate limits/session), R2 (raw files) | Pages env vars, Worker secrets (Dashboard). Deploy: repo connected to Cloudflare; push to main triggers build/deploy. No GitHub Actions. See docs/SECRETS_CHECKLIST.md. |

**For new work:**

- **Database** → Supabase (Postgres). All spine, auth, and app data live here.
- **Compute / edge / storage** → Cloudflare (Workers, Pages, Queues, D1, KV, R2).
- **Secrets** → Cloudflare (Pages env, Wrangler secrets). Optional: Doppler for local dev only.

**Single mental model:**  
**Supabase = data.** **Cloudflare = run + ops.** Nothing else is required for the product to work.

---

## 2. Neon (legacy / exploration only — do not rely on for daily work)

| What                   | Status                                                                                                                                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Neon as a provider** | **Legacy.** The repo previously used Neon as the canonical DB; that role is now **Supabase**.                                                                                                                               |
| **Code**               | Many Workers still use `@neondatabase/serverless` and **`DATABASE_URL`**. That driver works with **any** Postgres (Neon or Supabase). **Point `DATABASE_URL` at Supabase** so there is only one “real” DB and no confusion. |
| **When Neon is used**  | Only for **exploration**: recovering schema/data from old Neon projects, comparing with Supabase, or one-off migrations. See [LEGACY_NEON_AND_DB_EXPLORATION.md](LEGACY_NEON_AND_DB_EXPLORATION.md).                        |
| **Webhooks**           | `NEON_CONNECTION_STRING` is optional (event persistence). If you want one DB only, persist webhook events in **Supabase** and leave Neon out.                                                                               |

**Do not:**

- Use Neon as the primary DB for new features.
- Set both Neon and Supabase as “source of truth” for the same data.
- Add new env vars or code paths that depend on Neon unless it’s explicitly for legacy exploration.

**Migration:** We are **doing migration from Neon to Supabase**. Neon is the source; after migration, **only Supabase** is used for app/spine data. See [NEON_TO_SUPABASE_MIGRATION.md](NEON_TO_SUPABASE_MIGRATION.md).

---

## 3. One-table summary (avoid confusion)

| Question                                      | Answer                                                                      |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| Where is the **app + spine data**?            | **Supabase** (Postgres).                                                    |
| Where do **Workers** get Postgres?            | **`DATABASE_URL`** → use **Supabase** connection string (pooler or direct). |
| Where does the **frontend** run?              | **Cloudflare Pages** (from GitHub).                                         |
| Where do **APIs / pipeline / cognitive** run? | **Cloudflare Workers**.                                                     |
| Is **Neon** required?                         | **No.** Legacy/exploration only. Prefer Supabase for all DB.                |
| Where are **secrets**?                        | **Cloudflare** (Pages env, Wrangler). Optional: Doppler locally.            |

---

## 4. Env vars (canonical)

| Env var                     | Purpose                                               | Set where                                               |
| --------------------------- | ----------------------------------------------------- | ------------------------------------------------------- |
| `SUPABASE_URL`              | Supabase project URL                                  | Cloudflare Pages (frontend), env for backend            |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase access                           | Wrangler / backend env (never in frontend)              |
| `DATABASE_URL`              | Postgres for Workers (spine, govern, knowledge, etc.) | **Supabase** connection string (Wrangler secret or env) |
| `VITE_*`                    | Frontend build-time (e.g. API base URL)               | Cloudflare Pages env                                    |

Use **one** Postgres: Supabase. Then `DATABASE_URL` = Supabase. No second “primary” DB.

---

## 5. References

| Doc                                                                    | Content                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------ |
| [CLAUDE.md](../CLAUDE.md)                                              | Repo overview; infra = Supabase + Cloudflare           |
| [LEGACY_NEON_AND_DB_EXPLORATION.md](LEGACY_NEON_AND_DB_EXPLORATION.md) | When/how to use Neon only for exploration or migration |
| [docs/README.md](README.md)                                            | Doc index                                              |

---

_Last updated: March 2026. Principle: **Multiple infrastructure must not cause confusion.** One canonical stack (Supabase + Cloudflare); Neon = legacy/exploration only._
