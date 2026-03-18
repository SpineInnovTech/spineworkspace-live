# IntegrateWise OS — Instruction manual

**Follow this document** for local development, env wiring, and daily workflow. It points to the right docs and scripts.

---

## Quick reference

| I want to…                                          | Do this                                                    |
| --------------------------------------------------- | ---------------------------------------------------------- |
| **Set up the repo from scratch**                    | §1 One-time setup                                          |
| **Wire env vars for local dev**                     | §2 Environment variables                                   |
| **Run the web app**                                 | §3 Run local dev                                           |
| **Deploy (production)**                             | §4 Deploy — Cloudflare only; see docs/SECRETS_CHECKLIST.md |
| **Secrets in one place (Workers + Pages)**          | §5.0 + **docs/SECRETS_STORE_SETUP.md**                     |
| **Cloudflare infra (Workers, Pages, bindings)**     | §5 Cloudflare infrastructure                               |
| **Supabase infra (env, DB, migrations)**            | §6 Supabase infrastructure                                 |
| **Commit / push**                                   | §7 Git and hooks                                           |
| **Use Cursor (rules, MCP, secrets)**                | §8 Cursor workspace                                        |
| **Cursor + connecting environments (full picture)** | **docs/CURSOR_AND_ENVIRONMENTS.md**                        |
| **See what’s done vs pending**                      | `docs/DONE_AND_PENDING_SUMMARY.md`                         |

---

## 1. One-time setup

1. **Clone and install**

   ```bash
   git clone <repo-url> && cd integratewise-live
   pnpm install
   ```

2. **Hooks (recommended)**  
   So lint/typecheck run before commit and tests before push:

   ```bash
   npx lefthook install
   ```

   Or: **Command Palette** → **Tasks: Run Task** → **pnpm: lefthook install**.

3. **Environment**  
   Follow **§2** to create `.env` and wire it for web + Workers.

4. **Docs**
   - **Architecture / navigation:** `CLAUDE.md`, `AGENTS.md`
   - **API routes:** `docs/API_ROUTES.md`
   - **Getting started:** `docs/GETTING_STARTED.md`

---

## 2. Environment variables (local dev)

**Single source of truth for local:** root **`.env`** (copy from `.env.example`). Never commit `.env`.

### Step 2.1 — Create `.env`

```bash
cp .env.example .env
```

Edit `.env` and set at least:

- **Supabase:** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SERVICE_KEY` (from Dashboard → Project Settings → API)
- **Web:** `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- **OpenRouter:** `OPENROUTER_API_KEY` (for Think / Knowledge)

Optional: `GITHUB_WEBHOOK_SECRET`, `MCP_*`, `GITHUB_CLIENT_*` — see `.env.example` comments.

### Step 2.2 — Where values are used

| Consumer                         | Where it reads from                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| **Integrated terminal** (Cursor) | Cursor Secrets or your OS env; `.vscode/settings.json` passes vars into the terminal |
| **Web app (Vite)**               | `apps/web/.env.local` (only `VITE_*` are loaded)                                     |
| **Workers (wrangler dev)**       | `services/<name>/.dev.vars` per service                                              |

### Step 2.3 — Cursor Secrets (recommended)

In **Cursor Settings → Secrets**, set the same keys you put in `.env` (e.g. `OPENROUTER_API_KEY`, `SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, …). Then the integrated terminal gets them via `.vscode/settings.json`. Restart the terminal (or Cursor) after adding.

**Never put real secrets in `.vscode/settings.json`** — only `${env:VAR}` references.

### Step 2.4 — Sync script (one `.env` → web + Workers)

From repo root:

```bash
./scripts/sync-local-env.sh
```

This reads `.env` and:

- Writes **VITE\_\*** → **apps/web/.env.local**
- Writes the right vars → **services/gateway/.dev.vars**, **services/think/.dev.vars**, **services/knowledge/.dev.vars**

Run after changing `.env`. Details: **docs/LOCAL_DEVELOPMENT.md**.

---

## 3. Run local dev

- **Web only (mock backend)**

  ```bash
  pnpm --filter @integratewise/web dev
  ```

  Open http://localhost:3000. Auth needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (in Cursor Secrets or `apps/web/.env.local`).

- **Web + Gateway**  
  Start Gateway: `cd services/gateway && wrangler dev`. Set `VITE_API_BASE_URL=http://localhost:8787` and run web dev above.

- **Think / Knowledge**  
  From `services/think` or `services/knowledge`: `wrangler dev`. Ensure `.dev.vars` has Supabase + `OPENROUTER_API_KEY` (or run the sync script).

---

## 4. Deploy (production)

**Cloudflare only.** The repo is connected to Cloudflare; push to `main` triggers **Cloudflare Pages** (frontend) and **Cloudflare Workers** (backend). No GitHub Actions. Set all secrets in **Cloudflare Dashboard** (Pages env vars, Worker secrets). See **docs/SECRETS_CHECKLIST.md**.

---

## 5. Cloudflare infrastructure

**Role:** Cloudflare runs the frontend (Pages) and all backend Workers; also Queues, D1, KV, R2. See **docs/INFRASTRUCTURE_MAP.md**.

### 5.0 Secrets Store (recommended for Workers)

Create **all** Worker secrets in **Cloudflare Secrets Store** once; Workers and Pages then take config from that single source. All Workers in this repo are wired to the store; **webhooks** (webhook-ingress and integratewise-webhooks) are excluded until more info — see **docs/SECRETS_STORE_SETUP.md** §3.1.

- **Workers:** Create a store, add secrets (e.g. `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`, `DATABASE_URL`), and add `[[secrets_store_secrets]]` bindings in each Worker’s **wrangler.toml**. No per-Worker secrets in the Dashboard. Full steps: **docs/SECRETS_STORE_SETUP.md**.
- **Pages:** Pages does not read from Secrets Store. Set the **same values** in **Pages → Settings → Environment variables** (only `VITE_*` and anon key). See **docs/SECRETS_CHECKLIST.md**.

### 5.1 One-time setup (Dashboard)

Before Workers and Pages can run in production:

1. **Pages**
   - Create (or use existing) **Pages** project(s): e.g. **integratewise** (app → app.integratewise.ai), **integratewise-landing** (marketing → integratewise.ai).
   - Connect the repo to each project; set **Environment variables** (Production): `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Never put a service key in Pages. See **docs/SECRETS_CHECKLIST.md**.

2. **Workers**
   - Deploy Workers from **services/** (each has a `wrangler.toml`). Either: connect repo via **Workers Builds** (per-Worker deploy command) or deploy manually with `./scripts/deploy-all-workers.sh production`.
   - Documented deploy commands (repo root): **docs/DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md** — gateway, bff (workflow), mcp-connector, connector, pipeline, intelligence, knowledge. Other Workers (loader, normalizer, spine-v2, store, connector-sync, govern, act, think, webhook-ingress, agents, l2, billing, tenants, admin) use `services/<name>/wrangler.toml`; deploy via script or Workers Builds if you add them.

3. **Bindings (create in Cloudflare Dashboard)**
   - **KV:** Create namespaces and bind as in each Worker’s `wrangler.toml` (e.g. RATE_LIMITS, SESSIONS, SIGNAL_CACHE, METRICS, MCP_IDEMPOTENCY, CACHE, STATE, CONNECTION_META, L2_INSIGHTS, WEBHOOK_REPLAY, OAUTH_STATE_KV, CONNECTOR_STATUS). **Note:** CACHE and CONNECTOR_STATUS are used by multiple Workers with different KV IDs in wrangler — align IDs if they must share the same namespace, or document that they are separate.
   - **D1:** Create databases **integratewise-spine-cache** and **integratewise-analytics**; bind as CACHE_DB / EDGE_DB and ANALYTICS_DB per Worker.
   - **R2:** Create buckets **integratewise-files-prod** (and **integratewise-files-staging** for staging); bind as FILES in connector, knowledge, store.
   - **Queues:** Create and bind: **pipeline-process**, **knowledge-ingest**, **accelerator-trigger**, **intelligence-events**, **intelligence-act**, **ops-dlq**, **signals**, **memory-consolidation-tasks**, **connector-sync** (producers/consumers per wrangler).
   - **Service bindings:** Gateway must have bindings to downstream Workers (CONNECTOR, PIPELINE, INTELLIGENCE, KNOWLEDGE, BFF, L2, WEBHOOK_INGRESS). Other Workers have their own service bindings as in wrangler.

4. **Worker secrets**  
   **Preferred:** Use **Cloudflare Secrets Store** (§5.0 and **docs/SECRETS_STORE_SETUP.md**): create secrets once, bind in each Worker’s wrangler.toml. **Alternative:** Set per Worker in Dashboard → Variables and Secrets: **SUPABASE_URL**, **SUPABASE_SERVICE_ROLE_KEY** and/or **SUPABASE_SERVICE_KEY**, **OPENROUTER_API_KEY**, **DATABASE_URL** (Govern, Tenants, Admin, Knowledge — see §6), optional **GITHUB_WEBHOOK_SECRET**.

### 5.2 Supabase + Cloudflare binding (single reference)

For a single map of **Supabase = primary DB** and **Cloudflare = ops** (queues, DLQ, reprocessing, file/docs, pgvector, AI sessions, long-running workflows, error tracking), and how bindings link the two, see **docs/SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md**.

### 5.3 Gaps / checklist

- **Deploy:** All 21 Workers are listed in **docs/DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md** and in **scripts/deploy-all-workers.sh**; run the script or connect each via Workers Builds.
- **KV CACHE / CONNECTOR_STATUS:** Pipeline and spine-v2 use different CACHE KV IDs; webhook-ingress and connector-sync use different CONNECTOR_STATUS IDs. Decide whether they should share one namespace and align IDs, or document as intentionally separate.
- **Pages project names:** Document in one place: integratewise (app), integratewise-landing (landing), and any other (e.g. dev-portal).

---

## 6. Supabase infrastructure

**Role:** Supabase is the single source of truth for app and spine data: auth, profiles, tenant config, spine schema/observations, actions, audit_log, decision_memory, connector tokens. See **docs/INFRASTRUCTURE_MAP.md**.

### 6.1 Env vars per consumer

| Consumer                                             | SUPABASE_URL | SERVICE_ROLE_KEY | SERVICE_KEY                    | DATABASE_URL |
| ---------------------------------------------------- | ------------ | ---------------- | ------------------------------ | ------------ |
| **Frontend (Pages / web)**                           | ✓ (VITE\_\*) | —                | —                              | —            |
| **Gateway**                                          | ✓            | ✓                | —                              | —            |
| **Pipeline, spine-v2, Loader, Normalizer, Workflow** | ✓            | ✓                | —                              | —            |
| **Think, cognitive-brain, Govern, Store**            | ✓            | —                | ✓ (same value as service role) | —            |
| **Govern** (also needs direct SQL)                   | ✓            | —                | ✓                              | ✓            |
| **Intelligence** (consolidated)                      | ✓            | ✓                | ✓                              | —            |
| **Tenants, Admin, Knowledge**                        | ✓            | Tenants: ✓       | —                              | ✓            |

**Frontend:** Use only **VITE_SUPABASE_URL** and **VITE_SUPABASE_ANON_KEY** in Pages build env; never a service key.

**DATABASE_URL** = Supabase Postgres connection string (e.g. pooler). Required for **Govern, Tenants, Admin, Knowledge** (direct SQL). Set in Cloudflare Worker secrets and in local `services/<name>/.dev.vars` for those Workers.

### 6.2 Key DB objects

- **Auth / core:** auth.users, profiles, tenants, audit_log (RLS).
- **Spine config:** tenant_spine_config (tenant_id, domains, industry, etc.).
- **Spine data:** spine.account, spine.contact, spine.goal, spine.metric, spine.signal, spine.action, spine.audit_log, and other spine.\* tables (tenant-scoped).
- **Governance:** actions, decision_memory; RLS on tenant-scoped tables.

### 6.3 Migrations

- **Canonical Supabase migrations:** **supabase/migrations/** (tenant_spine_config, adaptive_spine, cs schema, spine account master detail, seed). Apply via Supabase CLI or Dashboard.
- **sql-migrations/** contains a large set (001_supabase_schema, 051, 055, flow-a, d1, etc.); some target Neon or D1. Use a curated subset for Supabase or align with supabase/migrations; do not assume all of sql-migrations/ is applied to the live Supabase instance without confirming.

### 6.4 Gaps / checklist

- **SERVICE_KEY vs SERVICE_ROLE_KEY:** Same secret value; use the **name** each Worker expects (Think, Govern, Store, cognitive-brain use **SUPABASE_SERVICE_KEY**; others use **SUPABASE_SERVICE_ROLE_KEY**). Document in SECRETS_CHECKLIST.
- **DATABASE_URL:** Add to **docs/SECRETS_CHECKLIST.md** and **docs/LOCAL_DEVELOPMENT.md** for Govern, Tenants, Admin, Knowledge.
- **Billing:** services/billing uses a stub Supabase client locally; production may use Worker bindings — document when billing is wired.

---

## 7. Git and hooks

- **Pre-commit:** lint + typecheck (see `lefthook.yml`). Fix errors before committing.
- **Pre-push:** tests. Fix failures before pushing.
- **Skip once (not recommended):** `git commit --no-verify` / `git push --no-verify`.

Commit messages: clear and concise. Update docs when behavior or features change.

---

## 8. Cursor workspace

- **Rules:** `.cursor/rules/` — project context and hard rules are always on; domain rules apply when editing those areas. See **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md**.
- **MCP:** `.cursor/mcp.json` and **docs/MCP_ACTIVATION_AND_TESTING.md** for IntegrateWise + Cloudflare MCP.
- **Secrets checklist:** **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md** §8.1.
- **Workspace setup (Application builder + MCP):** **docs/CURSOR_WORKSPACE_SETUP.md**.
- **Cursor + connecting environments (single reference):** **docs/CURSOR_AND_ENVIRONMENTS.md** — prior Cursor work, local/staging/production wiring, and how Cursor connects to Cloudflare and Supabase.

---

## 9. References (by topic)

| Topic                                           | Doc                                       |
| ----------------------------------------------- | ----------------------------------------- |
| Cursor + connecting environments (full picture) | docs/CURSOR_AND_ENVIRONMENTS.md           |
| Local env wiring                                | docs/LOCAL_DEVELOPMENT.md                 |
| Cursor hooks, rules, secrets, MCP               | docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md |
| Install, build, deploy                          | docs/GETTING_STARTED.md                   |
| Done vs pending work                            | docs/DONE_AND_PENDING_SUMMARY.md          |
| Architecture, Spine, layers                     | docs/ARCHITECTURE.md, CLAUDE.md           |
| Event/queue/DLQ                                 | docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md      |
| Security, observability                         | docs/BEST_PRACTICES_IMPLEMENTATION.md     |
| **GitHub vs Cloudflare secrets**                | docs/SECRETS_CHECKLIST.md                 |
| **Cloudflare / Supabase infra**                 | docs/INFRASTRUCTURE_MAP.md                |

---

**Last updated:** March 2026
