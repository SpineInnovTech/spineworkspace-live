# IntegrateWise OS — Documentation

Documentation is **derived from the codebase**. When in doubt, treat these as the source of truth:

- **Structure & architecture:** `CLAUDE.md` (repo root) + this folder
- **API routes:** `docs/API_ROUTES.md` ← generated from `services/gateway/src/index.ts`
- **Getting started:** `docs/GETTING_STARTED.md` ← from `package.json` and repo scripts
- **Architecture one-pager:** `docs/ARCHITECTURE.md` ← from CLAUDE.md and code layout

## What’s in this folder

| Doc | Source (code) | Purpose |
|-----|----------------|---------|
| [REPO_STRUCTURE.md](REPO_STRUCTURE.md) | Repo layout | **Single source of truth for repo organization** — apps, services, packages, where to put new code, what to avoid |
| [API_ROUTES.md](API_ROUTES.md) | `services/gateway/src/index.ts` `ROUTES` | Route prefix → Worker binding |
| [GETTING_STARTED.md](GETTING_STARTED.md) | `package.json`, `pnpm-workspace.yaml`, CLAUDE.md | Install, dev, build, deploy |
| [ARCHITECTURE.md](ARCHITECTURE.md) | CLAUDE.md, `apps/`, `services/`, `packages/` | Layers, engine loop, key paths |
| [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md) | Connector plan, Spine mapping | Enterprise connectors by dept/industry, profiles, top-30 MVP, onboarding, pipeline order, architecture corrections |
| [DEV_PORTAL_AND_GLOWING_PANCAKE.md](DEV_PORTAL_AND_GLOWING_PANCAKE.md) | `apps/dev-portal/` | Ops Portal (optional) — internal ops dashboard; MCP/Python code; not required for current phase |
| [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md) | `apps/web/.../onboarding-flow.tsx`, BFF `initializeWorkspace` | L0 Onboarding: 7 steps → API → tenant_spine_config → Workspace (first domain, nav) |
| [ONBOARDING_QUESTIONS_CHECK.md](ONBOARDING_QUESTIONS_CHECK.md) | Onboarding UI + BFF | Onboarding questions, payload, and backend usage |

## Repo root references

- **CLAUDE.md** — Agent navigation, codebase structure, quick start, auth headers
- **AGENTS.md** — Cursor/agent instructions, monorepo and run commands
- **docs/REPO_STRUCTURE.md** — Where things live and where to put new code (keep repo organized)

---

*Keep docs in sync with code. Prefer updating code and CLAUDE.md; regenerate or edit these docs when routes or structure change. For **where to put new code** and **repo layout**, use `docs/REPO_STRUCTURE.md`.*
