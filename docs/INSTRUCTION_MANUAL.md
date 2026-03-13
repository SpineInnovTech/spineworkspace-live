# IntegrateWise OS — Instruction manual

**Follow this document** for local development, env wiring, and daily workflow. It points to the right docs and scripts.

---

## Quick reference

| I want to… | Do this |
|------------|--------|
| **Set up the repo from scratch** | §1 One-time setup |
| **Wire env vars for local dev** | §2 Environment variables |
| **Run the web app** | §3 Run local dev |
| **Commit / push** | §4 Git and hooks |
| **Use Cursor (rules, MCP, secrets)** | §5 Cursor workspace |
| **See what’s done vs pending** | `docs/DONE_AND_PENDING_SUMMARY.md` |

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

| Consumer | Where it reads from |
|----------|----------------------|
| **Integrated terminal** (Cursor) | Cursor Secrets or your OS env; `.vscode/settings.json` passes vars into the terminal |
| **Web app (Vite)** | `apps/web/.env.local` (only `VITE_*` are loaded) |
| **Workers (wrangler dev)** | `services/<name>/.dev.vars` per service |

### Step 2.3 — Cursor Secrets (recommended)

In **Cursor Settings → Secrets**, set the same keys you put in `.env` (e.g. `OPENROUTER_API_KEY`, `SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, …). Then the integrated terminal gets them via `.vscode/settings.json`. Restart the terminal (or Cursor) after adding.

**Never put real secrets in `.vscode/settings.json`** — only `${env:VAR}` references.

### Step 2.4 — Sync script (one `.env` → web + Workers)

From repo root:

```bash
./scripts/sync-local-env.sh
```

This reads `.env` and:

- Writes **VITE_*** → **apps/web/.env.local**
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

## 4. Git and hooks

- **Pre-commit:** lint + typecheck (see `lefthook.yml`). Fix errors before committing.
- **Pre-push:** tests. Fix failures before pushing.
- **Skip once (not recommended):** `git commit --no-verify` / `git push --no-verify`.

Commit messages: clear and concise. Update docs when behavior or features change.

---

## 5. Cursor workspace

- **Rules:** `.cursor/rules/` — project context and hard rules are always on; domain rules apply when editing those areas. See **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md**.
- **MCP:** `.cursor/mcp.json` and **docs/MCP_ACTIVATION_AND_TESTING.md** for IntegrateWise + Cloudflare MCP.
- **Secrets checklist:** **docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md** §8.1.
- **Workspace setup (Application builder + MCP):** **docs/CURSOR_WORKSPACE_SETUP.md**.

---

## 6. References (by topic)

| Topic | Doc |
|-------|-----|
| Local env wiring | docs/LOCAL_DEVELOPMENT.md |
| Cursor hooks, rules, secrets, MCP | docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md |
| Install, build, deploy | docs/GETTING_STARTED.md |
| Done vs pending work | docs/DONE_AND_PENDING_SUMMARY.md |
| Architecture, Spine, layers | docs/ARCHITECTURE.md, CLAUDE.md |
| Event/queue/DLQ | docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md |
| Security, observability | docs/BEST_PRACTICES_IMPLEMENTATION.md |

---

**Last updated:** March 2026
