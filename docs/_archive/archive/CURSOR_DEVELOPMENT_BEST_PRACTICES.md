# Cursor development best practices

**Purpose:** Single reference for Hooks, Docs, Rules, Skills, Subagents, Commands, and MCP so the whole Cursor workspace stays consistent and productive.

**Scope:** Applies to the **entire Cursor workspace** (repo root). Open the repo root in Cursor and follow this doc.

---

## 1. Hooks (Lefthook)

**Config:** `lefthook.yml` at repo root.

**Install (once per clone):**

```bash
npx lefthook install
```

Or: **Command Palette** → **Tasks: Run Task** → **pnpm: lefthook install**.

**What runs:**

| Hook       | Commands                                         | When               |
| ---------- | ------------------------------------------------ | ------------------ |
| pre-commit | `pnpm run lint`, `pnpm run typecheck` (parallel) | Before each commit |
| pre-push   | `pnpm run test`                                  | Before push        |

**Best practice:** Run `lefthook install` after clone. Fix lint/typecheck before committing; fix tests before pushing. To skip hooks once (not recommended): `git commit --no-verify` or `git push --no-verify`.

**Optional:** To add format-check to pre-commit, add to `lefthook.yml` under `pre-commit.commands`: `format: { run: pnpm run format:check }`.

---

## 2. Docs

**Index:** [docs/README.md](README.md) — master index of all docs and their sources.

**Key entry points:**

| Doc                                                                               | Purpose                                                 |
| --------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [CLAUDE.md](../CLAUDE.md)                                                         | Agent navigation, codebase structure, quick start       |
| [AGENTS.md](../AGENTS.md)                                                         | Cursor/agent instructions, rules, next-phase priorities |
| [docs/README.md](README.md)                                                       | Doc index, architecture, reference                      |
| [docs/GETTING_STARTED.md](GETTING_STARTED.md)                                     | Install, dev, build, deploy                             |
| [docs/MCP_ACTIVATION_AND_TESTING.md](MCP_ACTIVATION_AND_TESTING.md)               | MCP (IntegrateWise + Cloudflare), API key, testing      |
| [docs/CURSOR_WORKSPACE_SETUP.md](CURSOR_WORKSPACE_SETUP.md)                       | Application builder + MCP for entire workspace          |
| [docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md](CURSOR_DEVELOPMENT_BEST_PRACTICES.md) | This doc — hooks, rules, skills, subagents, commands    |
| [docs/BEST_PRACTICES_IMPLEMENTATION.md](BEST_PRACTICES_IMPLEMENTATION.md)         | Guardrails, security, observability, queues, DLQ        |
| [docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md](EVENT_DRIVEN_QUEUE_CHECKLIST.md)           | Event-driven/queue checklist and IntegrateWise map      |

**Best practice:** When starting a task, read the rule and doc that apply (see §3). Update docs when you change behavior or add features (code first, docs as side effect).

---

## 3. Rules (.cursor/rules)

**Location:** `.cursor/rules/*.mdc` at repo root. Cursor applies these when relevant to the file or task.

**Always-on (project context + hard rules):**

| Rule                       | When                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------- |
| `project-context.mdc`      | Always — navigation, deployment, Spine, value rule                                  |
| `hard-rules-execution.mdc` | Always for `**/*.ts`, `**/*.tsx`, `**/*.css`, `**/*.html` — 10 non-negotiable rules |

**Domain / flow specific (use when editing those areas):**

| Rule                                   | When                                                                 |
| -------------------------------------- | -------------------------------------------------------------------- |
| `event-queue-dlq.mdc`                  | Pipeline, connector-sync, normalizer, queue consumers                |
| `ai-context-no-hallucination.mdc`      | Public grounding files, ops portal, MCP/Python                       |
| `user-journey-copilot.mdc`             | Onboarding, domain journeys                                          |
| `execution-flows-and-modules.mdc`      | Connectors, domain Work modules, doc ingestion, AI/cognitive, govern |
| `spine-ssot-wiring.mdc`                | Spine, connectors, normalizer, L2 components                         |
| `product-clarity-spine-moat.mdc`       | Product/positioning, Spine as moat                                   |
| `workspace-view-model.mdc`             | Workspace nav, content router, view model                            |
| `deployment-cloudflare.mdc`            | Deploy, Workers, Pages, Wrangler                                     |
| `supabase-postgres-best-practices.mdc` | SQL, migrations, `sql-migrations/**`, `packages/supabase/**`         |
| `cursor-development.mdc`               | Cursor workflow — hooks, docs, rules, skills, subagents, commands    |

**Best practice:** Prefer **code-first prompts**: open the implementation file, then ask for the task; use the spec as backdrop. When editing a path above, the corresponding rule is applied automatically if the rule’s glob matches.

---

## 4. Skills

**Skills** extend the agent with specialized knowledge or workflows (e.g. create-rule, create-skill, Supabase Postgres, Figma implement-design). They live in Cursor’s skills catalog (user or plugin).

**When to use:** Use a skill when the user asks to create a rule, create a skill, customize design system rules, implement a Figma design, or follow a Supabase/Postgres best-practice. The agent should read the skill file from the path given in the skill list when the task matches.

**This repo:** Referenced in AGENTS.md and in rules (e.g. Supabase Postgres best practices for `sql-migrations/**`). No custom skills are stored in the repo; use Cursor’s built-in or installed skills by name/task.

**Best practice:** For project-specific conventions (e.g. “how we name Spine entities”), put them in `.cursor/rules/*.mdc` rather than a one-off skill.

---

## 5. Subagents

**Subagents** (e.g. `mcp_task` with `subagent_type`) run focused tasks in a separate context (explore, generalPurpose, shell).

**When to use:**

| Use subagent     | When                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| `explore`        | Broad codebase exploration (e.g. “how do API endpoints work?”, “find all usages of X”), multi-step discovery. |
| `generalPurpose` | Research, multi-step tasks that need their own plan and tools.                                                |
| `shell`          | Git operations, running scripts, deployment commands.                                                         |

**When not to use:** Narrow questions (e.g. “where is ClientError defined?”), single-file edits, or when you already know the file — use **Grep**, **Read**, or **SemanticSearch** directly.

**Best practice:** Prefer direct tools for speed when the scope is clear; use subagents when the task is broad or benefits from a dedicated agent run.

---

## 6. Commands and tasks

**Package.json scripts (repo root):**

| Script                  | Purpose                                             |
| ----------------------- | --------------------------------------------------- |
| `pnpm run dev`          | Turbo dev (all apps)                                |
| `pnpm run build`        | Turbo build                                         |
| `pnpm run lint`         | Turbo lint                                          |
| `pnpm run typecheck`    | Turbo typecheck                                     |
| `pnpm run test`         | Turbo test                                          |
| `pnpm run format`       | Prettier write                                      |
| `pnpm run format:check` | Prettier check                                      |
| `pnpm run preflight`    | install + typecheck + lint + test + build (CI-like) |

**VS Code / Cursor tasks** (`.vscode/tasks.json`): Run via **Command Palette** → **Tasks: Run Task**.

| Task                   | Purpose           |
| ---------------------- | ----------------- |
| pnpm: format           | Format code       |
| pnpm: format check     | Check formatting  |
| pnpm: lint             | Lint              |
| pnpm: typecheck        | Type check        |
| pnpm: dev (web)        | Start web app     |
| pnpm: preview (web)    | Preview web build |
| pnpm: test e2e (web)   | E2E tests (web)   |
| pnpm: lefthook install | Install git hooks |

**Best practice:** Before pushing, run `pnpm run preflight` (or at least lint + typecheck + test). Use tasks for daily workflows so the workspace stays consistent.

---

## 7. MCP (Tools and servers)

**Config:** `.vscode/mcp.json` and `.cursor/mcp.json` (kept in sync for the entire workspace).

**Servers:** integratewise-cloud, cloudflare, github, supabase (and others in mcp.json). See [MCP_ACTIVATION_AND_TESTING.md](MCP_ACTIVATION_AND_TESTING.md) and [CURSOR_WORKSPACE_SETUP.md](CURSOR_WORKSPACE_SETUP.md).

**Best practice:** Open repo root; enable needed MCP servers in **Settings → Tools & MCP**; complete Application builder (Cloudflare + IntegrateWise) once so tools work workspace-wide.

---

## 8. OpenRouter API key

**Think** and **Knowledge** services use **OpenRouter** for chat and embeddings when `OPENROUTER_API_KEY` is set.

**In this workspace:**

- **Terminal:** `.vscode/settings.json` passes `OPENROUTER_API_KEY` from your environment into the integrated terminal. Set it in your shell profile (e.g. `export OPENROUTER_API_KEY=sk-...`) or in a file you source, then restart the terminal/Cursor so `wrangler dev` (Think/Knowledge) sees it.
- **Local .env:** Copy root `.env.example` to `.env` or, for Workers, to `services/think/.dev.vars` / `services/knowledge/.dev.vars` and set `OPENROUTER_API_KEY=sk-...`. Do not commit these files.
- **Production:** Set the secret in Cloudflare (e.g. `wrangler secret put OPENROUTER_API_KEY` in the Think and Knowledge worker directories).

Get a key at [openrouter.ai](https://openrouter.ai). Optional: `OPENROUTER_DEFAULT_MODEL`, `OPENROUTER_SITE_URL`, `OPENROUTER_SITE_NAME` (see `packages/lib/src/openrouter.ts`).

**Official SDK (`@openrouter/sdk`):** For new code that should use the official SDK with ranking headers, use the configured factory from `@integratewise/lib`:

```ts
import { createOpenRouterFromEnv } from "@integratewise/lib";

const openRouter = createOpenRouterFromEnv({
  OPENROUTER_API_KEY: env.OPENROUTER_API_KEY,
  OPENROUTER_SITE_URL: env.OPENROUTER_SITE_URL, // optional, for rankings
  OPENROUTER_SITE_NAME: env.OPENROUTER_SITE_NAME, // optional, for rankings
});

const completion = await openRouter.chat.send({
  model: "openai/gpt-4o",
  messages: [{ role: "user", content: "Hello" }],
  stream: false,
});
```

Env vars `OPENROUTER_SITE_URL` and `OPENROUTER_SITE_NAME` are passed as `httpReferer` and `xTitle` to the SDK (used for rankings on openrouter.ai). In Workers, pass the request `env` object; in Node, use `process.env`.

---

## 8.1. Secrets in Cursor — checklist

If you **added secrets in Cursor** (Settings → Secrets or environment), use this checklist so the workspace uses them correctly.

| Secret / use           | Where it’s used                                                       | Where to set it                                                                                                                                                                            |
| ---------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **OPENROUTER_API_KEY** | Think, Knowledge, OpenRouter SDK; terminal runs (e.g. `wrangler dev`) | Cursor Secrets or system env; `.vscode/settings.json` passes `${env:OPENROUTER_API_KEY}` into the integrated terminal. Ensure the terminal sees it (restart terminal/Cursor after adding). |
| **IntegrateWise MCP**  | MCP server `integratewise-cloud`                                      | Cursor MCP inputs: `integratewise_mcp_token` (JWT or MCP key), `integratewise_tenant_id`. Stored per-workspace by Cursor; not in repo.                                                     |
| **GitHub**             | MCP server `github`                                                   | Cursor MCP input: `github_token` (Personal Access Token).                                                                                                                                  |
| **Cloudflare**         | MCP server `cloudflare`                                               | Cursor MCP input: `cloudflare_account_id`.                                                                                                                                                 |
| **Supabase**           | MCP server `supabase`                                                 | Streamable HTTP; no token in this repo’s config (Supabase MCP may use its own auth).                                                                                                       |

**Do not commit:** Real API keys, tokens, or passwords. Only placeholders in `.env.example`; production secrets in Cloudflare (Pages env, Wrangler secrets).

**After adding secrets in Cursor:** Restart the integrated terminal (or Cursor) so env-based vars like `OPENROUTER_API_KEY` are picked up; for MCP, (re)enter values when Cursor prompts for MCP inputs.

**Where to configure env vars in Cursor:**

| Goal                                                                             | Where                                                                                                                                                                                                                     | Do not                                                                                                                                                                            |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vars available in the integrated terminal** (e.g. for `wrangler dev`, scripts) | `.vscode/settings.json` → `terminal.integrated.env.osx` / `.linux` / `.windows`. Use **references only**, e.g. `"OPENROUTER_API_KEY": "${env:OPENROUTER_API_KEY}"`.                                                       | **Never** put real API keys or secrets in `settings.json`; the file is usually committed. Set the actual value in Cursor Settings → Secrets/Environment or in your shell profile. |
| **MCP server tokens** (IntegrateWise, GitHub, Cloudflare)                        | Cursor prompts for MCP inputs (from `.cursor/mcp.json`); values are stored by Cursor, not in the repo.                                                                                                                    | Don’t hardcode tokens in mcp.json.                                                                                                                                                |
| **App runtime** (e.g. Vite `VITE_*`, Wrangler)                                   | Local: `apps/web/.env.local`, `services/*/.dev.vars`, or root `.env` (all gitignored). Production: Cloudflare only (Pages env, Worker secrets in Dashboard). No GitHub Actions for deploy. See docs/SECRETS_CHECKLIST.md. | Don’t commit `.env` or `.dev.vars`.                                                                                                                                               |

---

## 9. Checklist (daily Cursor workflow)

1. **Open repo root** as the Cursor workspace.
2. **Secrets:** If you use Cursor Secrets or env, confirm they match §8.1 (OpenRouter, MCP tokens, etc.); restart terminal after changing.
3. **Hooks:** Ensure `lefthook install` has been run so pre-commit/pre-push run.
4. **MCP:** Enable IntegrateWise and Cloudflare (and others as needed) in Tools & MCP; provide tokens/account ID when prompted.
5. **Rules:** Rely on `.cursor/rules`; open the file you’re editing so the right rule applies.
6. **Before commit:** Fix any lint/typecheck (pre-commit will run them).
7. **Before push:** Fix tests (pre-push runs tests).
8. **Docs:** Update docs when you change behavior; keep README and this doc in mind for new teammates and agents.
9. **OpenRouter:** If you run Think or Knowledge locally, set `OPENROUTER_API_KEY` (see §8).
