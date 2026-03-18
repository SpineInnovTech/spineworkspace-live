# Cursor and connecting environments

**Single reference** for prior work on the Cursor workspace and how **environments** (local, staging, production) are connected. Use this when onboarding or when you need to see the full picture: Cursor ↔ local ↔ Cloudflare ↔ Supabase.

---

## 1. Cursor workspace (prior work)

The repo is set up so that **opening the repo root in Cursor** gives you:

| Piece                    | Where configured                                                          | Doc                                                                                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rules**                | `.cursor/rules/*.mdc`                                                     | Project context + hard rules always on; domain rules (Spine, queues, deploy, etc.) apply when editing those paths. **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md** §3. |
| **MCP**                  | `.vscode/mcp.json`, `.cursor/mcp.json`                                    | IntegrateWise, Cloudflare, GitHub, Supabase. **docs/CURSOR_WORKSPACE_SETUP.md**; **docs/MCP_ACTIVATION_AND_TESTING.md**.                                             |
| **Secrets for terminal** | Cursor Settings → Secrets; `.vscode/settings.json` uses `${env:VAR}` only | Terminal gets OPENROUTER*API_KEY, SUPABASE*\_, VITE\_\_ for `wrangler dev` and `pnpm dev`. **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md** §8.                         |
| **Hooks**                | `lefthook.yml`                                                            | pre-commit: lint + typecheck; pre-push: test. **docs/INSTRUCTION_MANUAL.md** §7; CURSOR_DEVELOPMENT_BEST_PRACTICES §1.                                               |

**Application builder (prerequisites):** Before MCP works fully: Cloudflare (`wrangler login`, optional MCP init); IntegrateWise (MCP API key or JWT + tenant ID). **docs/CURSOR_WORKSPACE_SETUP.md** §1.

---

## 2. Environments and how they connect

| Environment    | Where it runs                                     | Where secrets/config live                                                                                                                                                              | How Cursor connects                                                                                                                                              |
| -------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Local**      | Your machine (Vite, wrangler dev)                 | Root `.env` (gitignored); Cursor Secrets; `apps/web/.env.local`; `services/<name>/.dev.vars`                                                                                           | Terminal reads from Cursor Secrets / env; sync script copies `.env` → web + Workers. **docs/LOCAL_DEVELOPMENT.md**; **docs/INSTRUCTION_MANUAL.md** §2.           |
| **Staging**    | Cloudflare Workers + Pages (e.g. `--env=staging`) | Cloudflare: Worker secrets/vars per Worker or Secrets Store; Pages env for staging.                                                                                                    | No direct Cursor link; deploy with `./scripts/deploy-all-workers.sh staging`. Same logical vars as production (different values if needed).                      |
| **Production** | Cloudflare Workers + Pages                        | **Secrets Store** (single source for Workers); **Pages** env for frontend (`VITE_*`, anon key). **docs/SECRETS_STORE_SETUP.md**; **docs/SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md**. | Cursor: set `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` in env (or `.env`) for `wrangler deploy` and Secrets Store CLI. **docs/SECRETS_STORE_SETUP.md** §0. |

**Linking rule:** Same **names** (e.g. `SUPABASE_URL`, `OPENROUTER_API_KEY`) across environments; **values** differ per environment. Local = your `.env`; production = Cloudflare Secrets Store + Pages env. Supabase is the **primary DB** in all environments; Cloudflare is **ops** (Workers, Queues, KV, R2). See **docs/SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md**.

---

## 3. One-time wiring checklist (Cursor + environments)

- [ ] **Clone, install, hooks:** `pnpm install`, `npx lefthook install`. **INSTRUCTION_MANUAL** §1.
- [ ] **Local env:** Copy `.env.example` → `.env`; set Supabase, VITE\_\*, OPENROUTER_API_KEY. **INSTRUCTION_MANUAL** §2.
- [ ] **Cursor Secrets:** Add the same vars to Cursor Settings → Secrets so the integrated terminal has them (no real values in `.vscode/settings.json`). Restart terminal after adding.
- [ ] **Sync local:** Run `./scripts/sync-local-env.sh` so `.env` → `apps/web/.env.local` and `services/*/.dev.vars`. **LOCAL_DEVELOPMENT.md**.
- [ ] **MCP (optional):** Enable IntegrateWise + Cloudflare (and others) in Cursor Tools & MCP; enter tokens/account ID when prompted. **CURSOR_WORKSPACE_SETUP.md**; **MCP_ACTIVATION_AND_TESTING.md**.
- [ ] **Production (when deploying):** Create Cloudflare Secrets Store; add secrets; set store ID in `services/*/wrangler.toml` (or run `./scripts/set-secrets-store-id.sh <ID>`); set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` for deploy. **SECRETS_STORE_SETUP.md**; **DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md**.

---

## 4. References (by role)

| Need                                  | Doc                                                            |
| ------------------------------------- | -------------------------------------------------------------- |
| **Daily workflow, env, deploy**       | **docs/INSTRUCTION_MANUAL.md**                                 |
| **Cursor rules, hooks, MCP, secrets** | **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md**                  |
| **Cursor workspace + MCP setup**      | **docs/CURSOR_WORKSPACE_SETUP.md**                             |
| **Local env wiring (web + Workers)**  | **docs/LOCAL_DEVELOPMENT.md**                                  |
| **Production secrets (Cloudflare)**   | **docs/SECRETS_STORE_SETUP.md**, **docs/SECRETS_CHECKLIST.md** |
| **Supabase vs Cloudflare binding**    | **docs/SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md**           |
| **MCP activation and testing**        | **docs/MCP_ACTIVATION_AND_TESTING.md**                         |
