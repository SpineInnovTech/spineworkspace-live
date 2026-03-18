# Exploration & Consolidation State — Single Connected Workspace

**Principle:** We are in **exploratory mode**, bringing the **best of previous work** (which was not bound together and was easy to lose) into **this workspace**. Here, **everything is connected**. This doc is the single place to see what’s been explored and what’s next.

---

## 1. Why this doc exists

- **Previous work** lived in multiple repos and infra (Neon, Supabase, other accounts, Vercel, Next.js, etc.) and wasn’t tied together — that’s where things got lost.
- **This repo (integratewise-live)** is the **single connected place**. All exploration feeds here: code, patterns, and decisions land in one structure (apps/web, services/_, packages/_, docs).
- **Exploratory mode** = we actively pull the best from those previous works and consolidate, without recreating multiple stacks or losing track again.

---

## 2. Already explored (done)

| Source                                             | What was done                                                                                                                                                        | Where it’s documented                                                                                                                        |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **integratewise-ai-workspace** (ai-workspace-temp) | Deep audit; specs and patterns excavated (Brainstorming Layer, V11 canonical, multi-department, Atlas Spine, triage, creamy, webhooks, billing).                     | [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md), [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md) |
| **integratewise-brainstorming**                    | Deep audit; v3.6 alignment, D1→Supabase migration patterns, Accounts Intelligence schema, connectors, accelerators, domain connectors, Knowledge-UI, SQL migrations. | Same; [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md), [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md)                       |

**Consolidation policy:** Live is the only active repo. Those repos are **reference only**. We cherry-pick or reimplement into live and document in ASSET_MIGRATION_PLAN and SINGLE_REPO_CONSOLIDATION.

---

## 3. Next: what to bring in

### 3.1 Frontend — harden UI directly (Spine-based); do not collapse wiring

**Risk:** A "UI migration" (porting Figma or legacy screens wholesale) could **collapse the wiring** already in place (AppShell, ContentRouter, loaders, api-client, domain modules). We avoid that.

**Approach:** **Harden the UI directly** on top of what is already wired. The **Spine is already the base**; we have nav, routes, and data flow. So:

| Priority                     | Action                                                                                                                                                                                                                                            | Why                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| **Harden in place**          | Refine and extend the **existing** UI in **apps/web** so it stays aligned with Spine, AppShell, ContentRouter, and current loaders. Add or adjust components and views that consume **Spine-shaped data only** (basic-to-needed; per hard rules). | Preserves wiring; no big-bang migration.     |
| **Spine as source of truth** | All new or changed screens use the same api-client, same routes, same domain/module map. No parallel nav or duplicate data paths.                                                                                                                 | Single source of truth; wiring stays intact. |
| **Figma as reference only**  | Use Figma for visual/layout ideas if needed, but **implement** inside the existing structure (existing routes, ContentRouter, DOMAIN_CONTENT_MAP). Do not replace wired paths with net-new "migrated" UI that bypasses current wiring.            | Prevents wiring collapse.                    |

**Rule:** New UI work = **harden directly** against the Spine and existing wiring. No UI migration that replaces or duplicates AppShell, ContentRouter, or loaders. See [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md) when adding any new screen (same stack: Vite + React, api-client → Gateway).

---

### 3.2 Backend — Neon, Supabase, other account, Vercel

Previous work used:

- **Neon** (Postgres)
- **Supabase** (auth + Postgres)
- **Other Supabase account** (e.g. second project)
- **Vercel** (hosting / serverless)

**Consolidation rule (no confusion):**

| Previous                   | In this workspace                                                                                                                                                                                                                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Neon**                   | We are **migrating from Neon to Supabase** (migration from Neon only). Neon is the source to migrate from; final state = **everything in Supabase**. Harden existing tables from Neon, then cutover. See [NEON_TO_SUPABASE_MIGRATION.md](NEON_TO_SUPABASE_MIGRATION.md) and [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md). |
| **Supabase**               | **Canonical.** One primary Supabase project (auth, profiles, spine, audit, etc.). All app data here.                                                                                                                                                                                                                        |
| **Other Supabase account** | Treat as **legacy/second**. Document what it held; migrate or retire. Do not run two “primary” Supabase projects for the same product.                                                                                                                                                                                      |
| **Vercel**                 | Old repos used Vercel (Next.js). Live uses **Cloudflare** (Pages + Workers). Do not add Vercel as a second runtime. Pull **logic and patterns** from Vercel-hosted code into **services/** (Workers) and document here.                                                                                                     |

**Action:** When bringing “best of” from Neon/Supabase-other/Vercel backend:

1. **Schema / migrations** → Bring into **sql-migrations/** and apply to **canonical Supabase** (or document as reference in docs).
2. **API logic** → Reimplement or adapt in the right **Worker** (e.g. cognitive-brain, knowledge, govern) and call via Gateway.
3. **Secrets / env** → One place: **Cloudflare** (Wrangler, Pages). See [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md).

Do **not** recreate multiple DBs or runtimes. One stack: **Supabase (data) + Cloudflare (run + ops)**.

---

## 4. How everything stays connected

| Concern                 | Where it lives                                                                                                                                                                                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Single repo**         | integratewise-live only. No parallel “product” repo.                                                                                                                                                                                                                                                                |
| **Single infra**        | Supabase + Cloudflare. See [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md).                                                                                                                                                                                                                                          |
| **Exploration sources** | ai-workspace, brainstorming = reference; Figma = reference only (harden UI in place; no wiring collapse); Neon/other Supabase/Vercel = patterns and data to pull into live, not to replicate.                                                                                                                       |
| **What we’re bringing** | Frontend: **harden UI directly** (Spine-based; no wiring collapse). Backend: migration from Neon to Supabase only; after completion, single DB = Supabase. Best of other Supabase/Vercel → logic in services/\*, schema in sql-migrations/.                                                                         |
| **Docs**                | This doc = exploration state. [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md) = what to port and where. [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md) = policy and what’s already wired. [SOLO_FOUNDER_BEST_PRACTICES.md](SOLO_FOUNDER_BEST_PRACTICES.md) = one stack, one journey, no confusion. |

---

## 5. Quick reference

| Question                         | Answer                                                                                                                                                                                                                           |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where is “everything” now?       | **This workspace (integratewise-live).** Single connected place.                                                                                                                                                                 |
| Already explored?                | **integratewise-ai-workspace**, **integratewise-brainstorming** — audited and documented; assets ported per ASSET_MIGRATION_PLAN.                                                                                                |
| Next frontend?                   | **Harden UI directly** on existing Spine/wiring (AppShell, ContentRouter, loaders). No Figma/legacy UI migration that could collapse wiring. Figma = reference only; implement inside current structure.                         |
| Next backend?                    | **Migrate from Neon to Supabase** (see [NEON_TO_SUPABASE_MIGRATION.md](NEON_TO_SUPABASE_MIGRATION.md)); harden existing tables from Neon, then cutover. After completion, single DB = Supabase. No second primary DB or runtime. |
| How to avoid losing track again? | One repo, one infra map, one migration plan, and this exploration state doc. Update this doc when you add a new “source” or “next” item.                                                                                         |

---

_Last updated: March 2026. Exploratory mode: bring the best here; keep everything connected._
