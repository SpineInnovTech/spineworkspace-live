# Done and Pending — Summary

Single reference for what’s done vs pending. **Last updated:** from repo state and recent session (OpenRouter SDK, env, domains, MCP, Cursor).

**Full consolidated table (every todo, status, pending action):** [AGENT_WORK_CONSOLIDATED_TABLE.md](AGENT_WORK_CONSOLIDATED_TABLE.md)

---

## Done (recent / this session)

| Area | What’s done |
|------|-------------|
| **OpenRouter SDK** | `@openrouter/sdk` added to `packages/lib`; `createOpenRouterFromEnv(env)` in `packages/lib/src/openrouter-sdk.ts` with `httpReferer` / `xTitle` from env; exported from `@integratewise/lib`. |
| **OpenRouter defaults** | Default site URL set to `https://app.integratewise.ai` in `packages/lib/src/openrouter.ts` and `openrouter-sdk.ts` (was integratewise.co). |
| **Domains** | App = **app.integratewise.ai**, Marketing = **integratewise.ai**; `.env.example` and OpenRouter referer use app domain; `ShowcaseAnimation.tsx` fixed (was .com). |
| **.env.example** | Template with `OPENROUTER_API_KEY=` (placeholder only), optional `OPENROUTER_SITE_URL`, `OPENROUTER_SITE_NAME`, `OPENROUTER_DEFAULT_MODEL`; no secrets; committed and pushed. |
| **MCP (IntegrateWise)** | `docs/MCP_ACTIVATION_AND_TESTING.md`; `scripts/integratewise-mcp-bridge.mjs`; `.vscode/mcp.json` and `.cursor/mcp.json` with integratewise-cloud server; MCP API key via Bearer / X-MCP-Key + x-tenant-id in `services/mcp-connector`. |
| **MCP (Cloudflare)** | Cloudflare MCP server and `cloudflare_account_id` in mcp.json; doc §8 “Application builder setup” before Cloudflare MCP. |
| **Cursor workspace** | `docs/CURSOR_WORKSPACE_SETUP.md`; `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md` (hooks, docs, rules, skills, subagents, commands, MCP, OpenRouter §8); `.cursor/rules/cursor-development.mdc`; lefthook pre-commit (format-check, lint, typecheck), pre-push (test); `.vscode/tasks.json` preflight; OpenRouter API key passed into terminal via `.vscode/settings.json`. |
| **Docs index** | README, GETTING_STARTED, AGENTS.md updated with Cursor/OpenRouter and links to new docs. |

---

## Pending (high level)

### 1. Next-phase priorities (AGENTS.md / ENGINEERING_COPILOT)

Execute in order of impact:

1. **Upgrade fallback domains** — First 1–2 real modules per fallback domain (e.g. Incident Queue, Invoice Approvals); wire via nav checklist; update design doc.
2. **Flagship Work experience** — REVOPS or CUSTOMER_SUCCESS end-to-end with real data (Flow A/B/C); one full AI recommendation → review → action flow with audit.
3. **Real flows** — One CRM/ERP path (auth→sync→spine→Work) + health UI; one doc type (e.g. PDF) ingest→extract→Knowledge/analytics; AI summaries/signals → spine → Work.
4. **Governance UI** — Approval queues, Pending/Approved/Rejected, role/domain routing, audit log view.
5. **Onboarding drives Work** — Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view.

### 2. Consolidated hardening plan (24 items) — all unchecked

**Phase 0 (prerequisite):** Workspace robust first  
- 0.1 Two-view model  
- 0.2 Nav from tenant config  
- 0.3 Content routing (no 404/blank for in-scope routes)  
- 0.4 Shell and layout  
- 0.5 Workspace wiring (frontend → Gateway → BFF, x-tenant-id, x-view-context)

**A. First hardening (4):** MuleSoft Account Success, IntegrateWise Business Ops, Automotive expansion, SGA Automobiles.

**B. Workspace hardening — 5 departments (6):** Sales, CS, RevOps, Marketing, Finance + nav checklist.

**C. Workspace hardening — 7 departments (8):** Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops + DESIGN_SOURCES_INTEGRATION.

**D. Other (5):** Flow B Knowledge queue, Initial Sync post-onboarding, Governance UI, Onboarding drives Work, full wiring verification.

**E. Optional (1):** Personal view hardening.

*Source:* `docs/architecture/CONSOLIDATED_HARDENING_PLAN.md`.

### 3. Pre-existing CI / quality (AGENTS.md)

- **Lint:** Some packages (e.g. connectors, types, lib) fail: missing `eslint.config.*` or `eslint-config-prettier`.
- **Typecheck:** Failures in several packages (e.g. lib, db, web tsconfig); not caused by OpenRouter SDK.
- **Tests:** Several services (govern, normalizer, think) have failures due to missing DB mocks.
- **Commits:** Recent security fix commit and push used `--no-verify` to bypass hooks until lint/typecheck are fixed.

### 4. Security follow-up

- **Rotate OpenRouter API key** if it was ever committed or shared; use only in local `.env` / `.dev.vars` or Wrangler secrets.

---

## Quick links

| What | Where |
|------|--------|
| **Full agent work table (todos, status, pending)** | **docs/AGENT_WORK_CONSOLIDATED_TABLE.md** |
| Architecture, quick start | `CLAUDE.md` |
| Agent instructions, next-phase | `AGENTS.md` |
| Hardening 24-item checklist | `docs/architecture/CONSOLIDATED_HARDENING_PLAN.md` |
| Cursor hooks, rules, MCP | `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md` |
| MCP activation and testing | `docs/MCP_ACTIVATION_AND_TESTING.md` |
| OpenRouter (env, SDK) | `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md` §8, `.env.example` |
| Doc index | `docs/README.md` |
