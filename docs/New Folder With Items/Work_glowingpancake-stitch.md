# Work session — Glowing Pancake stitch (summaries and findings)

**Work ID:** `glowingpancake-stitch`  
**Topic:** Glowing Pancake repo check and in-repo integration (Dev/Ops Portal).  
**Last updated:** March 2026.

This file holds **summaries** of what was done and **findings** from the Glowing Pancake / dev-portal stitch work.

---

## Summaries

### 1. Request

- **User ask:** Check the repo at `/Users/nirmal/Github/glowing-pancake-main` and ensure it “comes inside” the integratewise-live codebase.
- **Scope:** Understand what glowing-pancake-main is, whether it was already integrated, and document/align it so the Dev Command Center lives and runs from integratewise-live only.

### 2. What was checked

- **External repo:** `glowing-pancake-main` — “Glowing Pancake — Dev Command Center”: internal dev portal for the AI-Powered Knowledge Workspace.
- **Stack:** Next.js 14, shadcn/ui, Tailwind CSS, Framer Motion, Cloudflare Pages.
- **Contents:** Overview, Architecture, Infrastructure, Gaps, Timeline, AI Context tabs; `src/lib/data.ts` for metrics/layers/gaps/timeline; `public/llm.txt`, `context.json`, `.well-known/ai-context.json` for AI grounding; MCP server stub, python-intelligence, signal-monitor.

### 3. What was found

- **integratewise-live already contained the same app** as **`apps/dev-portal`** (same structure, components, and data as glowing-pancake-main).
- Package name was still `glowing-pancake`; README and docs did not state that the portal is part of the monorepo or how to run it from root.
- Root `public/` already has the main product’s AI context (llm.txt, context.json, .well-known/ai-context.json); dev-portal has its own copy for the portal’s pages.

### 4. What was done

| Action                        | Location / detail                                                                                                                                                                                                                                                                      |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Doc added**                 | `docs/DEV_PORTAL_AND_GLOWING_PANCAKE.md` — states Dev Command Center lives in-repo as `apps/dev-portal`; how to run; optional sync from Glowing Pancake repo; relationship to IntegrateWise OS. (Later reframed as “Ops Portal” and marked optional; see current version of that doc.) |
| **CLAUDE.md**                 | Added `apps/dev-portal/` to codebase structure with one-line description and link to the doc.                                                                                                                                                                                          |
| **AGENTS.md**                 | Added **Dev Portal** to “Running services” table: `pnpm --filter @integratewise/dev-portal dev` (port 3000).                                                                                                                                                                           |
| **Package rename**            | `apps/dev-portal/package.json`: `name` set to `@integratewise/dev-portal` for monorepo consistency.                                                                                                                                                                                    |
| **apps/dev-portal/README.md** | Updated title to “IntegrateWise OS — Dev Command Center (Glowing Pancake)”; Quick Start updated to “from monorepo root” with `pnpm --filter @integratewise/dev-portal dev`.                                                                                                            |
| **docs/README.md**            | Added row for DEV_PORTAL_AND_GLOWING_PANCAKE.md in the doc index.                                                                                                                                                                                                                      |

---

## Findings

1. **Single codebase:** The Glowing Pancake Dev Command Center does not need to live in a separate repo. It is **already inside** integratewise-live as `apps/dev-portal`. No separate “stitch” deploy or copy is required for it to run; it is an app in the monorepo.

2. **Optional Ops Portal:** The same app is now described in docs as an **Ops Portal** (optional internal operations dashboard). The main product (apps/web, Gateway, Spine, pipeline, L2) does not depend on it. Deploy the portal only when you want an internal dashboard (architecture, gaps, timeline, MCP/Python wiring, n8n 10-agent control center, etc.).

3. **Two AI context locations:**
   - **Repo root `public/`** — main product’s No-Hallucination Library (canonical for integratewise.ai / app.integratewise.ai).
   - **`apps/dev-portal/public/`** — portal’s own llm.txt, context.json, ai-context.json for the portal UI.  
     Keep both if the portal serves its own context; point the portal at the root context URLs if you want a single source.

4. **Syncing from glowing-pancake-main (optional):** If the external Glowing Pancake repo is still updated, you can copy changes (e.g. `src/`, `public/`, `src/lib/data.ts`) into `apps/dev-portal/` and then align branding/links to IntegrateWise OS (Spine, DT360, app.integratewise.ai). The doc `DEV_PORTAL_AND_GLOWING_PANCAKE.md` describes this.

5. **Run command:** From monorepo root, run the portal with:  
   `pnpm --filter @integratewise/dev-portal dev`  
   then open http://localhost:3000.

---

## Reference

- **Doc:** [DEV_PORTAL_AND_GLOWING_PANCAKE.md](DEV_PORTAL_AND_GLOWING_PANCAKE.md) (current title: “Ops Portal (formerly Dev Portal) — Optional at This Stage”).
- **App:** `apps/dev-portal/`.
- **Source repo (optional sync):** Glowing Pancake / glowing-pancake-main.
