# Secrets checklist — Cloudflare only (no GitHub Actions)

**Deployment:** Cloudflare **directly** connected to GitHub. Push to `main` triggers **Cloudflare Pages** (frontend) and **Cloudflare Workers** (backend). No GitHub Actions or repo secrets used for deploy.

---

## Recommended: Cloudflare Secrets Store for Workers

**Use Cloudflare Secrets Store** as the single place to create and update secrets. All Workers bind to the same store; you no longer set secrets per Worker in the Dashboard.

- **Workers:** Create secrets once in Secrets Store → add `[[secrets_store_secrets]]` in each Worker’s `wrangler.toml` (see **docs/SECRETS_STORE_SETUP.md**).
- **Pages:** Pages does not read from Secrets Store. Set the **same values** in **Pages → Settings → Environment variables** (only `VITE_*` and anon key; never service key).

Full steps: **docs/SECRETS_STORE_SETUP.md**.

---

## 1. Cloudflare Pages (web app)

**Where:** Cloudflare Dashboard → **Pages** → your project → **Settings** → **Environment variables**.

Used at **build time** so `VITE_*` are baked into the frontend bundle.

### Required

| Variable                   | Value example                        |
| -------------------------- | ------------------------------------ |
| **VITE_API_BASE_URL**      | `https://gateway.integratewise.ai`   |
| **VITE_SUPABASE_URL**      | `https://<your-project>.supabase.co` |
| **VITE_SUPABASE_ANON_KEY** | Supabase anon (public) key           |

### Do not set in Pages

- **VITE_SUPABASE_SERVICE_KEY** or any service-role key — never expose to the client. Use only in Workers.

### Optional

| Variable         | Use                                 |
| ---------------- | ----------------------------------- |
| VITE_STREAM_URL  | BFF/stream URL (or same as gateway) |
| VITE_POSTHOG_KEY | PostHog analytics                   |
| VITE_SENTRY_DSN  | Sentry errors                       |
| VITE_LANDING_URL | e.g. `https://integratewise.ai`     |

---

## 2. Cloudflare Workers (Gateway, Think, Knowledge, Connector, etc.)

**Preferred:** Create all secrets in **Cloudflare Secrets Store** and bind them in each Worker’s `wrangler.toml`. See **docs/SECRETS_STORE_SETUP.md**.

**Alternative:** Cloudflare Dashboard → **Workers & Pages** → select Worker → **Settings** → **Variables and Secrets** (per-Worker). Prefer Secrets Store to avoid duplication.

### Secret names (Store or per-Worker)

| Variable                      | Who needs it                                                          | Notes                                                                                           |
| ----------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **SUPABASE_URL**              | Gateway, Think, Knowledge, Connector, Pipeline, Workflow, Loader, …   | All that call Supabase                                                                          |
| **SUPABASE_SERVICE_ROLE_KEY** | Gateway, Connector, Pipeline, Knowledge (iq-hub), Loader, Workflow, … | Server-side only                                                                                |
| **SUPABASE_SERVICE_KEY**      | Think, cognitive-brain, Govern, Store, Knowledge (memory)             | Same value as service role key; use the **name** the Worker expects (see INSTRUCTION_MANUAL §6) |
| **DATABASE_URL**              | Govern, Tenants, Admin, Knowledge                                     | Supabase Postgres connection string (e.g. pooler) for direct SQL                                |
| **OPENROUTER_API_KEY**        | Think, Knowledge                                                      | **Exact name** (no underscore)                                                                  |
| **GITHUB_WEBHOOK_SECRET**     | Connector / webhook ingress                                           | Only if you verify GitHub webhooks                                                              |

---

## 3. Summary

| Where                                       | What to set                                                                                                                                                                                                           |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Secrets Store** (recommended for Workers) | Create once: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SERVICE_KEY`, `DATABASE_URL`, `OPENROUTER_API_KEY`, `GITHUB_WEBHOOK_SECRET`. Bind in each Worker’s wrangler. See **docs/SECRETS_STORE_SETUP.md**. |
| **Cloudflare Pages** (env vars)             | `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Same values as you use elsewhere; never service key.                                                                                              |
| **Cloudflare Workers** (if not using Store) | Per-Worker in Dashboard: same names as above. Prefer Secrets Store. See **docs/INSTRUCTION_MANUAL.md** §5–§6.                                                                                                         |

**GitHub repo secrets:** Not used for your deploy. You can remove or ignore them for this repo; all deploy config lives in Cloudflare.

---

**References:** **docs/SECRETS_STORE_SETUP.md**, `.env.example`, `docs/LOCAL_DEVELOPMENT.md`, `docs/INSTRUCTION_MANUAL.md`.
