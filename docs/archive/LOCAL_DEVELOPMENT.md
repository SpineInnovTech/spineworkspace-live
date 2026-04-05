# Local development — environment variables

Single place for **wiring all env vars** so local dev works. Use root **.env** and Cursor/terminal as the source of truth; Workers also need **.dev.vars** per service.

---

## 1. One-time setup

1. **Copy the template**
   ```bash
   cp .env.example .env
   ```
2. **Edit `.env`** and set real values (Supabase from Dashboard → Project Settings → API; OpenRouter from openrouter.ai). Do not commit `.env`.

3. **Where to put the values**
   - **Option A (recommended):** Set each var in **Cursor Settings → Secrets** (or your OS environment). Then `.vscode/settings.json` passes them into the **integrated terminal** via `terminal.integrated.env.*`. Restart the terminal (or Cursor) after adding.
   - **Option B:** Keep values only in `.env`. Run `source .env` in the terminal before starting dev (or use `dotenv` in a wrapper script). Then either add the same keys to Cursor Secrets so the terminal has them, or rely on sourcing.

4. **Web app (Vite)**  
   Vite loads from **apps/web/.env.local**. Either:
   - Copy the `VITE_*` lines from `.env` to `apps/web/.env.local`, or
   - Run the sync script (below) so one `.env` feeds everything.

5. **Workers (wrangler dev)**  
   Wrangler loads **services/<name>/.dev.vars** per service. Either:
   - Manually copy the vars each service needs into `services/gateway/.dev.vars`, `services/think/.dev.vars`, `services/knowledge/.dev.vars`, etc., or
   - Run the sync script so root `.env` is synced to each service’s `.dev.vars`.

---

## 2. What each consumer needs

| Consumer                                                        | Required                                                              | Optional                                                                               |
| --------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **apps/web** (Vite)                                             | `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`    | `VITE_STREAM_URL`, `VITE_DEMO_AUTH`, `VITE_GOOGLE_ANALYTICS_ID`, `VITE_MIXPANEL_TOKEN` |
| **Gateway**                                                     | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`                           | `GITHUB_WEBHOOK_SECRET`                                                                |
| **Think**                                                       | `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `OPENROUTER_API_KEY`          | —                                                                                      |
| **Knowledge**                                                   | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`     | —                                                                                      |
| **Loader, Normalizer, Workflow, Billing, Store, MCP-connector** | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SERVICE_KEY` | `MCP_CONNECTOR_API_KEY`, `MCP_SERVER_URL`, `GITHUB_WEBHOOK_SECRET`                     |
| **Govern**                                                      | `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `DATABASE_URL`                | —                                                                                      |
| **Tenants, Admin, Knowledge**                                   | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Tenants), `DATABASE_URL` | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (Tenants)                                   |

---

## 3. Terminal env (Cursor)

**.vscode/settings.json** passes these into the **integrated terminal** (values come from Cursor Secrets or your environment):

- `OPENROUTER_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_SERVICE_KEY`
- `VITE_API_BASE_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

So when you run `pnpm --filter @integratewise/web dev` or `wrangler dev` from the terminal, these are available. **Never put real secrets in settings.json** — use `${env:VAR}` only.

---

## 4. Sync script (optional)

From repo root, run:

```bash
./scripts/sync-local-env.sh
```

This reads **.env** and:

- Writes **VITE\_\*** to **apps/web/.env.local**
- Writes the right vars to **services/gateway/.dev.vars**, **services/think/.dev.vars**, **services/knowledge/.dev.vars**

So you maintain one **.env** and sync to web + Workers. Requires a POSIX shell.

---

## 5. Verify local dev

1. **Web only (mock)**

   ```bash
   pnpm --filter @integratewise/web dev
   ```

   Open http://localhost:3000. For auth, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (in Cursor Secrets or apps/web/.env.local).

2. **Web + Gateway**  
   Start Gateway: `cd services/gateway && wrangler dev` (with .dev.vars or env set). Set `VITE_API_BASE_URL=http://localhost:8787` and run web dev. Frontend will call the local Gateway.

3. **Think / Knowledge**  
   From `services/think` or `services/knowledge`: `wrangler dev`. Ensure `OPENROUTER_API_KEY` and Supabase vars are in .dev.vars or in your env so the terminal passes them into the process.

---

## 6. References

- **Root template:** `.env.example`
- **Web template:** `apps/web/.env.example`
- **Cursor secrets checklist:** `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md` §8.1
- **Getting started:** `docs/GETTING_STARTED.md`
