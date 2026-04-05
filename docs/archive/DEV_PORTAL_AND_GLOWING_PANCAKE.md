# Ops Portal (formerly Dev Portal) — Optional at This Stage

## Summary

The app in **`apps/dev-portal`** is positioned as an **Ops Portal** (internal operations dashboard), not a required part of the current delivery. It was sourced from the Glowing Pancake “Dev Command Center” and lives in **integratewise-live**. You do **not** need to deploy or run it for the main product (app.integratewise.ai, Spine, Gateway, pipeline) to be complete.

**Canonical owner:** `apps/dev-portal` is now the sole in-repo owner of the former `glowing-pancake-main` code. Retirement status is tracked in `docs/LEGACY_REPO_RETIREMENT.md`.

**At this stage:** Use the main app (apps/web), Gateway, Spine, and backend services. Deploy the Ops Portal only when you want an internal dashboard for architecture visibility, MCP/Python wiring status, approvals, or queue/DLQ monitoring.

---

## What the Ops Portal is (when you use it)

| Item                                  | Location                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ops Portal UI**                     | `apps/dev-portal/` — Next.js 14, shadcn/ui, Tailwind, Framer Motion. Tabs: Overview, Architecture, Infrastructure, Gaps, Timeline, AI Context.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Portal data**                       | `apps/dev-portal/src/lib/data.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **AI context (portal)**               | `apps/dev-portal/public/llm.txt`, `context.json`, `.well-known/ai-context.json`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **AI context (product SSOT)**         | Root `public/` — see `public/NO_HALLUCINATION_LIBRARY.md`. The **main** grounding for integratewise.ai is repo root `public/`, not the portal.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **MCP tool definitions**              | `apps/dev-portal/mcp-server/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Python Intelligence**               | `apps/dev-portal/python-intelligence/` — used by Normalizer when `PYTHON_INTELLIGENCE_URL` is set. Deploy separately (Fly.io/Vercel/etc.); the portal app itself is optional.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Agent Orchestrator Control Center** | `apps/dev-portal/public/agent-orchestrator-control-center.html` — static HTML UI for **10 domain agents** (Lead Qual, Support Triage, Email, Social, Content, Health, Competitive, Billing, Content Strategist, DevOps). Used with **GenSpark.ai** → generate n8n workflow JSON → import into **n8n.integratewise.online**. This is an **n8n-based** control center; the product’s runtime agents remain the single **Orchestrator** + colony (Research, Analyst, Writer, Planner, Executor). See [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md) (product agents vs n8n 10-agent control center). |

**Ops use cases:** Internal status, architecture/gaps/timeline views, MCP/Python wiring docs, future approval-queue or DLQ visibility, **10-agent n8n control center**. Not required for end-user flows.

---

## Running (optional)

From monorepo root:

```bash
pnpm --filter @integratewise/dev-portal dev
```

Build/deploy: see `apps/dev-portal/DEPLOY.md`. Deploy only if you want the ops dashboard live (e.g. at ops.integratewise.ai or a separate Pages project).

---

## Relationship to IntegrateWise OS

- **Main product:** apps/web (app.integratewise.ai), Gateway, Spine, pipeline, L2 — **this is what “complete” means** for the current phase.
- **Ops Portal:** apps/dev-portal — **optional** internal ops dashboard; MCP and Python Intelligence **code** live here, but the **No-Hallucination Library** and production AI grounding are repo root `public/`. Deploy the portal when you need an ops-facing UI.

Everything is in one codebase; the Ops Portal does not block shipping.
