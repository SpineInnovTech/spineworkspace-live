# What We May Have Missed — Exploration, Excavation & Audit

> Archive note: this document tracks possible gaps in historical repo excavation. It is useful for follow-up research, not for current runtime decisions.

**Date:** March 2026  
**Purpose:** After the exploration, excavation, and audit of related repos, this doc captures **gaps** — repos not deeply audited, areas under-sampled, verification not done, and follow-ups that could uncover more value.

**References:** [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md), [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md), [COMMIT_SCAN_RELATED_REPOS.md](COMMIT_SCAN_RELATED_REPOS.md), [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md), [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md).

---

## 1. Repos Never Deeply Audited (Commit Scan Only)

The **deep audit + treasure excavation** covered only **integratewise-ai-workspace-temp** and **integratewise-brainstroming**. These four were only **commit-scanned**; no file-level excavation or port assessment.

| Repo                                                  | What we did                                                   | What we may have missed                                                                                                                                                                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **NirmalPrinceJ/integratewise-os**                    | Commit scan (5 commits, 4 Hats, RBAC, v0).                    | **4 Hats UI/RBAC patterns** — components, nav, metric cards; **v0 design sync**; whether 4 Hats is meant to merge into live or stay separate. No doc/code pull.                                                                                  |
| **integratewise/integratewise-ai-workspace-monorepo** | Commit scan (5 commits, CS landing, AI capture, multi-model). | **JSON-driven CS landing** (may overlap or differ from `config/landing.json` in ai-workspace-temp); **AI conversation capture pipeline** (does live have equivalent?); **multi-model orchestration**; apps/packages layout. No file-level audit. |
| **integratewise/agents-starter-archive**              | Commit scan (4 commits, advisory landing, Cloudflare agents). | **Tools and scheduling patterns** (HITL, cron, one-time/delayed); **advisory-services-landing** content; reuse for dev-portal or product agents. No port decision.                                                                               |
| **integratewise/hub-controller**                      | Commit scan (15 commits, NextAuth, Spine API doc).            | **Spine API contract documentation** (added in repo) — is it canonical? Should live host or reference it? **Operational bridge plan** (Hub infrastructure); **Hub CRUD/API** patterns for live hub/iq-hub. No doc pull.                          |

**Recommendation:** If any of these repos are still active or strategically relevant, do a **targeted excavation** (e.g. hub-controller Spine API doc → copy into `docs/` or `docs/reference/`; integratewise-os 4 Hats → decide merge vs reference).

---

## 2. Within the Two Audited Repos — Possible Gaps

### 2.1 integratewise-ai-workspace-temp

| Gap                   | Detail                                                                                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nested clones**     | Root has `integrationwise-os/`, `integrate-wise-operating-syst-2/`, `integratewise-ai-workspace/` subdirs. Audit treated root + apps; **nested copies were not fully scanned** for unique files or newer versions.  |
| **180+ MD files**     | High-value specs were excavated (V11, Brainstorming, Atlas, integration_hardening); **remaining MDs** (e.g. other `*_COMPLETE.md`, `*_ARCHITECTURE.md`, Notion-updater docs) may contain product or schema details. |
| **Scripts**           | `ai-loader-*.js`, `read-notion-structure.js`, `update-notion-page*.js`, `tools/vault_sync.ts` — marked optional or "read if needed"; **Notion/Airtable/Sheets sync** and **vault sync** were not fully assessed.    |
| **security-check.ts** | Listed as "audit; port any missing checks" — **not verified** whether live has equivalent security checks.                                                                                                          |
| **Merge conflicts**   | Root `package.json` has unresolved conflicts; **dependency truth** (which deps are intended) may be unclear.                                                                                                        |

### 2.2 integratewise-brainstroming

| Gap             | Detail                                                                                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scale**       | ~19.7k TS/TSX files; **treasure map is a sampling** (connector-utils, connector-contracts, outbox, analytics, tenancy, SQL). Other packages or apps may have unreviewed patterns.                                   |
| **22 services** | Alignment with live was high-level (gateway, spine-v2, knowledge, etc.). **Service-by-service diff** (routes, env, bindings) was not done; some Workers may have routes or logic not yet in live.                   |
| **packages/**   | analytics, tenancy, and other shared packages were briefly listed; **enforceTenantLimits/recordMetric/triggerSystemAlert** are P0 port — **verification that live now has them** (or ticket to add) may be pending. |
| **SQL**         | 27 migrations referenced; **live supabase/migrations and sql-migrations** were not diff’d table-by-table (e.g. tenant_limits, tenant_usage_daily, system_alerts, connector_failures).                               |

---

## 3. Types of Assets We May Have Missed

| Category                 | What might be missing                                                                                                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Env & secrets**        | Doppler / `.env` patterns, secret naming, and rotation approach in old repos **not compared** with live (Cloudflare Pages env, Wrangler secrets).                                                                       |
| **CI/CD**                | Code standards compared lint/typecheck/test; **full CI** (build, deploy, branch strategy) and **Vercel/Cloudflare** config across repos not fully compared.                                                             |
| **Tests**                | E2E, integration tests, **test fixtures and seed data** in old repos — not excavated. Live test gaps exist (e.g. AGENTS.md); no systematic "test patterns to port".                                                     |
| **Design & UI**          | **Design tokens**, Figma links, component libraries (Radix, etc.) in ai-workspace-temp — not mapped to live’s design system or tokens.                                                                                  |
| **External docs**        | Specs or runbooks in **Confluence, Notion, or other wikis** (outside GitHub) — not in scope; product decisions may live only there.                                                                                     |
| **Private repos**        | Any **invite-only or private** org repos that mirror or extend these — not visible in public audit.                                                                                                                     |
| **Implementation depth** | Many items marked "align" or "port" (e.g. brainstorm schema, triage) — **no line-by-line verification** that live’s current code matches the intended behavior; "execute via HITL" was asserted but not traced in code. |

---

## 4. Verification & Follow-Through Gaps

| Item                                  | Status                                                                                                                                                                                                                                                                                                      | Gap |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| **Verification in old repos**         | [VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md](VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md) includes a **checklist for ai-workspace-temp and brainstorming** (entitlement, admin routes, tenant context, invite flow). **Not confirmed** that someone ran those checks in the old repos.                         |
| **P0–P3 migration**                   | [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md) defines P0→P1→P2→P3. **Which items are done vs pending** is not tracked in one place (e.g. P0 #1 webhook verifier — "verify live already has it"; P0 #2 enforceTenantLimits — "add to live"). A **migration checklist with done/todo** would close this. |
| **Live standards**                    | [CODE_STANDARDS_COMPARISON_REPOS.md](CODE_STANDARDS_COMPARISON_REPOS.md) lists gaps (e.g. live typecheck error, lint in landing). **Fixing those gaps** was not part of the excavation; they remain as technical debt.                                                                                      |
| **Product decision: 4 Hats vs L0–L3** | integratewise-os (4 Hats) vs live (L0–L3, workspace) — **no explicit doc** that 4 Hats is reference-only, or will be merged, or is a separate product track.                                                                                                                                                |

---

## 5. Suggested Next Steps (If Revisiting)

1. **Hub-controller:** Pull **Spine API contract** and **operational bridge plan** into `docs/` or `docs/reference/` and reference from API_ROUTES / ARCHITECTURE.
2. **integratewise-os:** One-time pass: list 4 Hats screens and RBAC model; **decide** "reference for UI ideas" vs "merge into live" vs "archive"; document in SINGLE_REPO_CONSOLIDATION or EXPLORATION_EXCAVATION_AUDIT_GAPS.
3. **integratewise-ai-workspace-monorepo:** If still in use, **targeted pull**: JSON-driven CS landing and AI conversation capture — compare with live and either port or document as alternative.
4. **P0–P3:** Add a **Done / Todo** column (or a short "Migration status" section) to ASSET_MIGRATION_PLAN and keep it updated as P0–P2 items are completed.
5. **Verification in old repos:** Run the VERIFICATION_PAYWALL_ADMIN_TENANT_USER checklist **inside** ai-workspace-temp and brainstorming (or document "not run; repos read-only") so the checklist is either satisfied or explicitly deferred.
6. **Brainstorm / Triage:** Trace live code paths for **brainstorm execute** (HITL → ACT) and **triage** (if any); confirm they match the intended design or document the delta.

---

## 6. Summary Table

| Gap type                           | Examples                                                                                                                                             |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Repos only commit-scanned**      | integratewise-os, integratewise-ai-workspace-monorepo, agents-starter-archive, hub-controller — no file-level excavation.                            |
| **Under-sampled in audited repos** | Nested clones in ai-workspace-temp; remaining MDs; 19.7k files in brainstorming (sampling); 22 services not diff’d.                                  |
| **Asset types not excavated**      | Env/secrets, full CI/CD, tests/fixtures, design tokens, external wikis, private repos.                                                               |
| **Verification not done**          | Paywall/admin/tenant/user in old repos; P0–P3 done/todo; live typecheck/lint fixes; 4 Hats vs L0–L3 product decision.                                |
| **Useful follow-ups**              | Pull hub-controller Spine API doc; decide 4 Hats fate; track P0–P3 status; run verification checklist in old repos; trace brainstorm/triage in live. |

---

_This doc should be updated when gaps are closed (e.g. hub-controller doc pulled, 4 Hats decided, P0–P3 status tracked) or when new repos are audited._
