# Commit Scan — Related IntegrateWise Repos

**Date:** March 2026  
**Purpose:** One-time scan of commit history across related GitHub repos (integratewise-os, integratewise-ai-workspace-monorepo, agents-starter-archive, hub-controller) for reference and alignment with **integratewise-live**.

**Note:** “integratewise-ai-workspace” in earlier audit docs often refers to **integratewise-ai-workspace-temp** (different repo). The monorepo below is [integratewise/integratewise-ai-workspace-monorepo](https://github.com/integratewise/integratewise-ai-workspace-monorepo).

---

## 1. NirmalPrinceJ/integratewise-os

**Repo:** [https://github.com/NirmalPrinceJ/integratewise-os](https://github.com/NirmalPrinceJ/integratewise-os)  
**Branch scanned:** `feature/4-hats-architecture-implementation`  
**Description:** IntegrateWise OS — AI-powered operating system for modern businesses with 4 Hats Architecture. V0-app synced, Next.js, Vercel.

| Date         | Commit  | Author(s)                  | Message                                                                   |
| ------------ | ------- | -------------------------- | ------------------------------------------------------------------------- |
| Jan 25, 2026 | cb90bd7 | NirmalPrinceJ              | Merge PR #1 cursor/initial-pages-and-access-23be                          |
| Jan 25, 2026 | 8571764 | cursoragent, NirmalPrinceJ | fix: Resolve build errors, metric card props, and duplicate pages         |
| Jan 25, 2026 | c0e8ed0 | cursoragent, NirmalPrinceJ | feat: Implement 4 Hats Architecture Home Page, Navigation, and Basic RBAC |
| Jan 25, 2026 | 0ecc470 | NirmalPrinceJ, claude      | feat: Implement 4 Hats Architecture with Top Navigation                   |
| Jan 24, 2026 | c612dd3 | NirmalPrinceJ              | Initial commit from Create Next App                                       |

**Summary:** 5 commits; 4 Hats Architecture UI + RBAC + navigation; v0 sync. Most recent activity Jan 2026.

---

## 2. integratewise/integratewise-ai-workspace-monorepo

**Repo:** [https://github.com/integratewise/integratewise-ai-workspace-monorepo](https://github.com/integratewise/integratewise-ai-workspace-monorepo)  
**Branch:** `main`  
**Description:** IntegrateWise Platform Monorepo — OS, Marketing, API. pnpm, apps/, packages/, config.

| Date         | Commit  | Author(s)             | Message                                                           |
| ------------ | ------- | --------------------- | ----------------------------------------------------------------- |
| Dec 30, 2025 | e9ccc9e | NirmalPrinceJ         | Merge PR #1 claude/multi-model-orchestration-2H0qG                |
| Dec 30, 2025 | 605b36a | Claude                | feat: add JSON-driven CS landing page with Vercel monorepo config |
| Dec 30, 2025 | f911e38 | NirmalPrinceJ, Claude | feat: disable demo login + cozy blue minimalistic theme           |
| Dec 30, 2025 | d7172a6 | NirmalPrinceJ, Claude | feat: add AI conversation capture pipeline                        |
| Dec 24, 2025 | bdb7055 | NirmalPrinceJ         | Initial integratewise-platform monorepo setup                     |

**Summary:** 5 commits; monorepo setup, CS landing (JSON-driven), theme, AI conversation capture, multi-model orchestration merge. Dec 2025.

---

## 3. integratewise/agents-starter-archive

**Repo:** [https://github.com/integratewise/agents-starter-archive](https://github.com/integratewise/agents-starter-archive)  
**Branch:** `main`  
**Description:** Archived — Anthropic/Cloudflare Agent SDK starter. Chat agent, tools, scheduling, Vite + Workers.

| Date         | Commit  | Author(s)                  | Message                                                |
| ------------ | ------- | -------------------------- | ------------------------------------------------------ |
| Dec 22, 2025 | cd3ea57 | NirmalPrinceJ              | Merge PR #2 cursor/advisory-services-landing-page-c83b |
| Dec 20, 2025 | 9f29062 | cursoragent, NirmalPrinceJ | Refactor: Update project title and description         |
| Dec 10, 2025 | bb0839b | NirmalPrinceJ              | Remove workflows for push                              |
| Dec 5, 2025  | 3490790 | NirmalPrinceJ              | Initial commit (by create-cloudflare CLI)              |

**Summary:** 4 commits; Cloudflare agents starter, advisory landing page PR, title/description refactor. Archived.

---

## 4. integratewise/hub-controller

**Repo:** [https://github.com/integratewise/hub-controller](https://github.com/integratewise/hub-controller)  
**Branch:** `main`  
**Description:** hub-controller.vercel.app — Next.js, API, auth (NextAuth), Spine API contract docs.

| Date         | Commit  | Author(s)             | Message                                                      |
| ------------ | ------- | --------------------- | ------------------------------------------------------------ |
| Dec 20, 2025 | 4c06db3 | NirmalPrinceJ         | Update layout with AuthProvider                              |
| Dec 20, 2025 | cf0545d | NirmalPrinceJ         | Add next-auth dependency                                     |
| Dec 20, 2025 | da61dcc | NirmalPrinceJ         | Add AuthProvider component                                   |
| Dec 20, 2025 | f1ff2b5 | NirmalPrinceJ         | Add auth middleware                                          |
| Dec 20, 2025 | 6ec6725 | NirmalPrinceJ         | Add login page                                               |
| Dec 20, 2025 | 4426255 | NirmalPrinceJ         | Add NextAuth API route                                       |
| Dec 20, 2025 | 7b0331c | NirmalPrinceJ         | Add NextAuth configuration                                   |
| Dec 12, 2025 | a6d398b | NirmalPrinceJ         | Add operational bridge plan for Hub infrastructure hardening |
| Dec 12, 2025 | 3eb8efd | NirmalPrinceJ         | Add comprehensive Spine API contract documentation           |
| Dec 10, 2025 | 8463302 | NirmalPrinceJ, Claude | Add auth, tasks, and enhanced routes                         |
| Dec 10, 2025 | df45a96 | NirmalPrinceJ         | Fix: exclude api from frontend build                         |
| Dec 6, 2025  | 7a4e226 | NirmalPrinceJ, Claude | Enable static export for Cloudflare Pages deployment         |
| Dec 6, 2025  | 03b21a6 | NirmalPrinceJ, Claude | Add full CRUD operations for all hub pages                   |
| Dec 6, 2025  | 4974f96 | NirmalPrinceJ, Claude | Add backend API and connect frontend                         |
| Dec 6, 2025  | 095c003 | NirmalPrinceJ, Claude | Initial hub-controller project setup                         |

**Summary:** 15 commits; hub CRUD, API, NextAuth (login, middleware, provider), Spine API contract doc, operational bridge plan, Cloudflare static export. Dec 2025.

---

## 5. Cross-repo summary

| Repo                                    | Commits (visible) | Last activity | Relevance to live                                                                                                            |
| --------------------------------------- | ----------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **NirmalPrinceJ/integratewise-os**      | 5                 | Jan 25, 2026  | 4 Hats UI/v0; separate from live’s apps/web (Vite). Reference for 4 Hats / RBAC UI ideas.                                    |
| **integratewise-ai-workspace-monorepo** | 5                 | Dec 30, 2025  | Platform monorepo (OS, Marketing, API); CS landing, AI capture. Different from **integratewise-ai-workspace-temp** in audit. |
| **agents-starter-archive**              | 4                 | Dec 22, 2025  | Archived Cloudflare agents starter. Patterns/tools may inform live agents.                                                   |
| **hub-controller**                      | 15                | Dec 20, 2025  | Hub UI + API + NextAuth; Spine API contract doc. Reference for Hub/Spine contract and auth patterns.                         |

**Canonical production repo:** **integratewise-live** (this repo). Others are reference, archive, or parallel tracks; see [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md) and [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md).

---

## 6. References

- [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md) — Deep audit (ai-workspace-temp, brainstorming)
- [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md) — Live = single repo; others reference only
- [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md) — Full implementation index

_Scan performed via GitHub commits pages (main/feature branches). For full history, use GitHub API or `git log` in each repo._
