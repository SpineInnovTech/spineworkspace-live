# IntegrateWise OS — Agent Instructions

See `CLAUDE.md` for architecture overview, codebase structure, and quick start commands.

## Product clarity (Spine as core moat)

**Read `.cursor/rules/product-clarity-spine-moat.mdc`** — Spine is the **core moat**; IntegrateWise is **the intelligence layer across SaaS tools**, not another SaaS tool. **Truth + Context + Intelligence**; Spine must be system of context, power the intelligence layer, improve over time. Avoid: Spine as just a database; ingest-everything without structure. Full narrative: `docs/INTEGRATEWISE_PORTFOLIO.md` §6. This clarity keeps the product finishable.

## Execution hard rules (non-negotiable)

**Read and follow `.cursor/rules/hard-rules-execution.mdc`** — 10 rules governing every action: Marketing Sophistication, Mobile-First, Conversion, Performance, Accessibility (WCAG 2.1 AA), Security, Code Quality, UX, Analytics, Communication. Violation = stop, fix, then proceed. These rules are `alwaysApply: true` for `**/*.ts`, `**/*.tsx`, `**/*.css`, `**/*.html`.

**Best practices:** `docs/DEPLOYMENT_BEST_PRACTICES.md` for deployment; `docs/BEST_PRACTICES_IMPLEMENTATION.md` for guardrails, integration, security, observability, queues, DLQ, logging; `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` for the full event-driven/queue checklist and IntegrateWise implementation map. Supabase Postgres best practices (Cursor skill) for SQL/migrations in `sql-migrations/**` and `packages/supabase/**`.

**Cursor rules (when relevant):** `.cursor/rules/event-queue-dlq.mdc` when editing pipeline, connector-sync, normalizer, or queue consumers; `.cursor/rules/ai-context-no-hallucination.mdc` when editing public grounding files (llm.txt, context.json, .well-known), ops portal (apps/dev-portal) AI context, or MCP/Python integration. **No-Hallucination Library:** `public/NO_HALLUCINATION_LIBRARY.md`; **AI context + MCP + Python with Spine:** `docs/INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md`. **Brand:** Use only the Product Brand Color Guide and official logos — `docs/PRODUCT_BRAND_COLOR_GUIDE.md`; no other colors or logo marks.

## Engineering copilot (view model & next phase)

**Read and follow `docs/ENGINEERING_COPILOT.md`** — single source of truth for invariants, **next-phase priorities**, and how to respond.

**Current phase:** Turning the cognitive OS into **working, data-backed Work experiences**. All invariants below remain.

**Two rule layers:** (1) View model & wiring (workspace, onboarding, AppShell) — invariants and nav checklist; **code first, docs as side effect**. (2) **Execution** (`.cursor/rules/execution-flows-and-modules.mdc`) — connectors, domain Work modules, doc ingestion, AI/cognitive, govern; imperative, code-focused guidance when editing those paths. Prefer **code-first prompts**: open the implementation file (e.g. connector, domain view), then ask for the task; use the spec as backdrop, not the main target.

**User journey copilot:** For **department journeys** (onboarding → first value → ongoing loop → governance), follow `docs/USER_JOURNEY_COPILOT.md`. Rule: `.cursor/rules/user-journey-copilot.mdc` (onboarding, domains). Anchor every journey in: View (Personal/Work), Domain, Flows (A/B/C), and Think/Govern/Act/Audit.

**Invariants (must remain):**
- **Two views only:** Personal (`getPersonalNavigation()`, `contentDomain = "PERSONAL"`) and Work (domain from L0 + `?domain=`; `getWorkNavigation(domain)`; `ContentRouter(domain, moduleId)`; `moduleId` = last path segment).
- **Nav → content:** Every nav item: `id`, path `/personal/{id}` or `/work/{id}`. `DOMAIN_CONTENT_MAP[domain][moduleId]` must exist (loader from role-domain `modules.ts`).
- **Per-domain rule:** Work modules = domain-specific or explicit fallback; status in `docs/architecture/DESIGN_SOURCES_INTEGRATION.md` §3.
- **Nav checklist (Work):** (1) `workspace-config.ts`, (2) role-domain `modules.ts`, (3) `content-router.tsx` DOMAIN_CONTENT_MAP, (4) update docs/architecture/DESIGN_SOURCES_INTEGRATION.md if status changes.

**Next-phase priorities (execute in order of impact):**
1. **Upgrade fallback domains** — First 1–2 real modules per fallback domain (e.g., Incident Queue, Invoice Approvals); wire via checklist; update design doc.
2. **Flagship Work experience** — REVOPS or CUSTOMER_SUCCESS end-to-end with real data (Flow A/B/C); one full AI recommendation → review → action flow with audit.
3. **Real flows** — One CRM/ERP path (auth→sync→spine→Work) + health UI; one doc type (e.g., PDF) ingest→extract→Knowledge/analytics; AI summaries/signals → spine → Work.
4. **Governance UI** — Approval queues, Pending/Approved/Rejected, role/domain routing, audit log view.
5. **Onboarding drives Work** — Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view.

## Cursor Cloud specific instructions

### Monorepo overview

- **pnpm v9.0.0** monorepo with **Turborepo**. All workspace commands run from `/workspace`.
- Primary apps: `apps/web` (main SPA, Vite 6 + React 18), `apps/landing` (marketing page, Vite 7 + React 19 + GSAP).
- Backend services: Cloudflare Workers in `services/` (Hono framework). Deploy = Cloudflare only (repo connected to GitHub; no GitHub Actions). Production secrets in Cloudflare Dashboard (Pages env, Worker secrets). See `docs/SECRETS_CHECKLIST.md`. Not needed for frontend-only dev.
- Shared packages: `packages/types`, `packages/config`, `packages/supabase`, `packages/rbac` are required dependencies of `apps/web`.

### esbuild binary workaround

`apps/landing` uses Vite 7 which requires esbuild 0.27.x. Due to pnpm's strict hoisting, esbuild@0.27.2 resolves the wrong platform binary. To run or build `apps/landing`, set:

```bash
export ESBUILD_BINARY_PATH=/workspace/node_modules/.pnpm/@esbuild+linux-x64@0.27.2/node_modules/@esbuild/linux-x64/bin/esbuild
```

Then use `pnpm --filter my-app dev` (port 5173) or `pnpm --filter my-app build`.

This is not needed for `apps/web` (uses esbuild 0.21.x via Vite 6 — works without workaround).

### Running services

| App | Command | Port | Notes |
|-----|---------|------|-------|
| Web SPA | `pnpm --filter @integratewise/web dev` | 3000 | Works without backend (mock mode) |
| Ops Portal (optional) | `pnpm --filter @integratewise/dev-portal dev` | 3000 | Internal ops dashboard; MCP/Python code; not required for current phase — see docs/DEV_PORTAL_AND_GLOWING_PANCAKE.md |
| Landing page | `ESBUILD_BINARY_PATH=... pnpm --filter my-app dev` | 5173 | See esbuild workaround above |
| Marketing | `pnpm --filter @integratewise/marketing dev` | 3000 | Optional |

### Build

- `pnpm --filter @integratewise/web build` — builds the web SPA to `apps/web/dist/`.
- `ESBUILD_BINARY_PATH=... pnpm --filter my-app build` — builds landing page (runs `tsc -b` then `vite build`).

### Tests

- Tests use **Vitest**. Run `pnpm --filter <package> test`.
- `@integratewise/mcp-connector` has 5 passing unit tests.
- Several service tests (`govern`, `normalizer`, `think`) have pre-existing failures due to missing DB mocks.

### Lint / Typecheck

- `apps/web` has a `typecheck` script (`tsc -b --noEmit`) — has a pre-existing tsconfig error.
- `apps/landing` has ESLint — `pnpm --filter my-app lint` (has pre-existing lint errors: unused vars, impure function call).
- Some packages (`types`, `config`, `lib`) have lint scripts but are missing `eslint-config-prettier` dependency.

### Auth / Secrets

The web app's authenticated routes (`/app`) require `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables. Without them, the marketing pages still work but login/signup will error. In production these are set in Cloudflare Pages (Dashboard → project → Environment variables).

To configure locally, create `apps/web/.env.local` (gitignored):
```
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```
Then restart the dev server. Note: Vite reads these at startup, not hot-reloaded — you must restart after changing `.env.local`.

## Cursor development (hooks, rules, skills, subagents, commands)

**Single reference:** `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md` — Hooks (lefthook), Docs index, Rules (`.cursor/rules`), Skills, Subagents, Commands/tasks, MCP.

- **Hooks:** After clone run `npx lefthook install`. Pre-commit: format-check, lint, typecheck; pre-push: test.
- **Rules:** `.cursor/rules/cursor-development.mdc` points to the best-practices doc. Use domain rules (event-queue-dlq, ai-context-no-hallucination, etc.) when editing those paths.
- **Skills:** Use Cursor skills when the task matches (e.g. create-rule, Supabase Postgres for SQL/migrations). Project conventions go in `.cursor/rules`.
- **Subagents:** Use `mcp_task` with `explore` for broad codebase exploration, `generalPurpose` for multi-step research, `shell` for git/scripts. Use direct tools (Grep, Read, SemanticSearch) for narrow questions.
- **Commands:** `pnpm run preflight` before push; use `.vscode/tasks.json` (Tasks: Run Task) for format, lint, typecheck, dev, lefthook install.
- **MCP / workspace:** `docs/CURSOR_WORKSPACE_SETUP.md` and `docs/MCP_ACTIVATION_AND_TESTING.md`; open repo root and enable MCP servers in Tools & MCP.
