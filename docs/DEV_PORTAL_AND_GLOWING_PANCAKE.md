# Dev Portal & Glowing Pancake — In-Repo Integration

## Summary

The **Glowing Pancake Dev Command Center** (internal development portal) lives **inside this codebase** as **`apps/dev-portal`**. It was sourced from the [Glowing Pancake](https://github.com/glowing-pancake) repo (e.g. `glowing-pancake-main`). No separate repo is required to run or deploy the portal; everything is in **integratewise-live**.

---

## What lives where

| Item | Location in integratewise-live |
|------|---------------------------------|
| **Dev Command Center UI** | `apps/dev-portal/` — Next.js 14, shadcn/ui, Tailwind, Framer Motion |
| **Portal data (metrics, layers, gaps, timeline)** | `apps/dev-portal/src/lib/data.ts` |
| **AI context (portal)** | `apps/dev-portal/public/llm.txt`, `context.json`, `.well-known/ai-context.json` |
| **AI context (main product)** | Root `public/llm.txt`, `context.json`, `.well-known/ai-context.json` — see `public/NO_HALLUCINATION_LIBRARY.md` |

The portal can be branded as **IntegrateWise OS — Dev Command Center**; content in `data.ts` and the AI context files can be aligned with Spine, DT360, and `app.integratewise.ai` when you want one narrative.

---

## Running the Dev Portal

From the **monorepo root**:

```bash
pnpm install
pnpm --filter @integratewise/dev-portal dev
```

Then open **http://localhost:3000** (or the port Next.js prints). From inside `apps/dev-portal` you can also run `pnpm dev` after `pnpm install` at root.

---

## Build & deploy

- **Build:** `pnpm --filter @integratewise/dev-portal build`
- **Deploy to Cloudflare Pages:** See `apps/dev-portal/DEPLOY.md`. Options: Git-connected Pages (recommended), or `npx wrangler pages deploy` with build output (e.g. `out` for static export or `.vercel/output/static` with `@cloudflare/next-on-pages`).

---

## Syncing from the Glowing Pancake repo (optional)

If you keep a separate **glowing-pancake** (or **glowing-pancake-main**) repo and want to pull in UI or content changes:

1. **Copy/sync** the files you care about (e.g. `src/`, `public/`, `src/lib/data.ts`) from that repo into `apps/dev-portal/`.
2. **Reconcile** with IntegrateWise OS: update branding, `llm.txt`/`context.json` to reference Spine, DT360, `app.integratewise.ai`, and the Cognitive Loop as needed.
3. **AI context:** The root `public/` in integratewise-live is the main product’s AI grounding. The dev-portal’s `public/` is for the portal’s own pages; keep both or point the portal at the root context URLs if you want a single source.

---

## Relationship to IntegrateWise OS

- **IntegrateWise OS** = Universal Cognitive Operating System (this monorepo: apps/web, services, Spine, DT360, Cognitive Loop). App: **https://app.integratewise.ai**.
- **Glowing Pancake** = Company/product brand; the **Dev Command Center** is the internal portal (architecture, metrics, gaps, timeline, AI context) and is **this app** in `apps/dev-portal`.

Everything is in one codebase; the dev portal does not anchor separately.
