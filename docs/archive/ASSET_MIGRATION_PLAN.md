# Plan: Bringing Excavated Assets Into Live

**Date:** March 2026  
**Principle:** All assets are brought **into the existing live structure** — no separate app. Integrate into `apps/web`, `services/*`, and `packages/*`; adapt to live’s patterns, gateway, and types.

**References:** [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md) (policy), [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md) (what to port), [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md) (source detail). **Agent workflows:** [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md) (so none are missed when porting).

---

## 1. Frontend stack: Old = Next.js, Live = Vite + React

The old repos (ai-workspace-temp, brainstorming) used **Next.js** (App Router, `app/` routes, server components, API routes under `app/api/`).  
**Live uses Vite + React** for the main app (`apps/web`): SPA with client-side routing, no `app/` directory, no `getServerSideProps` or Next API routes.

| When porting UI from old repos                           | Do in live                                                                                                                                                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pages / screens**                                      | Implement as React components and routes in `apps/web` (Vite SPA). Use existing router (e.g. React Router) and layout (AppShell, ContentRouter).                                               |
| **Data fetching**                                        | Use `api-client.ts` (e.g. `connector.*`, `accelerator.*`, `knowledge.*`) and call the **Gateway**; no `getServerSideProps`. Backend lives in `services/*` (Workers), not in the frontend repo. |
| **API routes** (e.g. `app/api/brainstorm/analyze`)       | Do **not** add Next.js API routes. Implement or align the backend in the appropriate **Worker** (e.g. `services/cognitive-brain`); frontend calls via `api-client` → Gateway → Worker.         |
| **Config / static content** (e.g. `config/landing.json`) | Put in `apps/web/src/config/` or `public/` and import or fetch from React; no Next.js `public/` semantics beyond what Vite supports.                                                           |

**Rule:** Do not copy-paste Next.js code. **Reimplement** the behavior in Vite/React and wire to live’s api-client and gateway. See §5 checklist — for any UI asset, “implement in Vite/React (apps/web)”.

---

## 2. Strategy: Together, Not Separate

| Question                          | Answer                                                                                                                                                                                        |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Separate app or together?**     | **Together.** New behavior lives in the existing **apps/web** (main SPA), **services/** (Workers), and **packages/** (shared code).                                                           |
| **Why?**                          | Single product surface (app.integratewise.ai), one gateway, one auth, one Spine. Duplicate apps would split users and create two codebases to maintain.                                       |
| **What about dev-portal?**        | Stays as the **optional** ops/MCP/Python app. Product features (triage, brainstorm, landing copy, connector limits, etc.) go into **web** and shared **packages** / **services**.             |
| **What about marketing/landing?** | If landing lives in this repo, use **apps/web** (landing routes) or a dedicated **apps/landing** only if product and marketing are deliberately split; otherwise **web** holds landing + app. |

So: **one main app (web) + existing services + shared packages**. Everything we port lands in one of those.

---

## 3. Where Things Go (Destination Map)

| Destination         | What lives there                                                                                                                                                                                     | Examples of ported assets                                                                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **apps/web**        | All user-facing UI: workspace, Personal/Work, onboarding, Knowledge, IQ Hub, connectors, accelerators, **future:** triage UI, brainstorm UI, landing copy from JSON, CS (tam, risks, war-room).      | Triage UI, brainstorm session UI, `config/landing.json` → drive landing sections, CS views.                                                                                         |
| **services/**       | Backend by concern: gateway, connector (loader), pipeline, intelligence, knowledge, billing, admin, tenants, workflow (BFF). **New logic** goes into the **existing** service that owns that domain. | Triage → intelligence or new `services/triage` (or intelligence); brainstorm analyze → cognitive-brain; neutron → knowledge; cron patterns → existing cron/scheduler.               |
| **packages/**       | Shared TS: types, connector-utils, connector-contracts, lib (outbox, circuit-breaker), knowledge-bank-ui, accelerators, connectors (domain-master).                                                  | enforceTenantLimits, recordMetric, triggerSystemAlert, checkRateLimit → connector-utils; SyncResult, NormalizedConnectorEventSchema → connector-contracts; billing examples → docs. |
| **docs/**           | Specs and reference only (no runtime).                                                                                                                                                               | schema-discovery.md → ENTERPRISE_CONNECTOR_SPEC or new doc; lib/billing/examples.md → docs; BYOT/schema discovery.                                                                  |
| **sql-migrations/** | New tables/views only when needed.                                                                                                                                                                   | tenant_limits, tenant_usage_daily, system_alerts, connector_failures, triage_results, brainstorm_insights (if not already in live).                                                 |

**No new top-level app** for “ai-workspace” or “brainstorming” — their features are merged into **web** + **services** + **packages**.

---

## 4. Migration Order (Priority → Action)

Execute in this order so foundations are in place before feature work.

### Phase 0: P0 — Foundations (do first)

| #   | Asset                                                                  | Source            | Destination in live                               | Action                                                                                    |
| --- | ---------------------------------------------------------------------- | ----------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | Webhook verifier (timingSafeEqual + 5min replay) + billing idempotency | ai-workspace-temp | `services/gateway` (webhooks), `services/billing` | Verify live already has it; if gaps, add and document in BEST_PRACTICES_MASTER_CHECKLIST. |
| 2   | enforceTenantLimits, triggerSystemAlert, recordMetric, checkRateLimit  | brainstorming     | `packages/connector-utils` or `packages/lib`      | Add to live; used by connector/loader and intelligence.                                   |

### Phase 1: P1 — High-value product

| #   | Asset                                                                  | Source            | Destination in live                                                                                                                                                                                                                                                               | Action                                                                                        |
| --- | ---------------------------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 3   | Triage service (AI + rule-based → triage_results, auto-task)           | ai-workspace-temp | **Done.** `services/knowledge`: GET/POST `/v1/triage/*` (status, run, session, results); Cloudflare Workers AI for classification (replaces Slack bot). `apps/web`: `knowledge.triage` api-client, **TriageView** (Support + BizOps). See [TRIAGE_SERVICE.md](TRIAGE_SERVICE.md). | Implemented and wired.                                                                        |
| 4   | Brainstorm analyze (generateObject, action_types, brainstorm_insights) | ai-workspace-temp | `services/cognitive-brain` (existing brainstorm API).                                                                                                                                                                                                                             | Align request/response and schema with ai-workspace-temp; ensure brainstorm_insights storage. |
| 5   | config/landing.json (JSON-driven landing)                              | ai-workspace-temp | `apps/web`: static JSON in `public/` or `apps/web/src/config/`; landing components read it.                                                                                                                                                                                       | Single source for hero, problem, solution, CTAs.                                              |
| 6   | schema-discovery.md (BYOT, tool schema reading)                        | ai-workspace-temp | **Done.** `docs/architecture/SCHEMA_DISCOVERY.md` — tool/source schema discovery, 12×11 (Resource Types + Traits), canonical 12 depts × 11 industries; clarifies vs MuleSoft RAML.                                                                                                | Extracted; reference from connector/loader and ENTERPRISE_CONNECTOR_SPEC.                     |

### Phase 2: P2 — Align and harden

| #   | Asset                                                | Source            | Destination in live                                       | Action                                                                             |
| --- | ---------------------------------------------------- | ----------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 7   | Creamy preview + creamy_extracts, input_sources      | ai-workspace-temp | `services/loader` (or pipeline); DB in `sql-migrations/`. | Add tables if needed; add GET preview route; align with live pipeline stages.      |
| 8   | lib/billing/examples.md (entitlements, usage, React) | ai-workspace-temp | `docs/` (e.g. BILLING_ENTITLEMENT_EXAMPLES.md).           | Copy or adapt for live; reference from billing service and frontend.               |
| 9   | SyncResult, NormalizedConnectorEventSchema           | brainstorming     | `packages/connector-contracts` (or types).                | Add types/schemas if missing; use in connector/loader.                             |
| 10  | Outbox options and SQL                               | brainstorming     | `packages/lib` (outbox).                                  | Compare with live outbox; align options (maxAttempts, backoff, batchSize) and SQL. |

### Phase 3: P3 — Optional / later

| #   | Asset                                                           | Source            | Destination in live                                              | Action                                                                     |
| --- | --------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 11  | Cron routes (outbox, insights, sync-scheduler, integrity-check) | ai-workspace-temp | Existing cron/scheduler in live (e.g. connector cron, workflow). | Use as patterns; add jobs as needed.                                       |
| 12  | Neutron (promote, ingest, clear)                                | ai-workspace-temp | `services/knowledge` or content pipeline.                        | Map to live knowledge/content APIs; port or reimplement.                   |
| 13  | CS routes (tam, risks, war-room), security/compliance pages     | ai-workspace-temp | `apps/web` (Work modules for CS domain).                         | Use as reference for UI; implement in live’s ContentRouter/domain modules. |

---

## 5. What Stays Reference-Only (No Port)

- **Next.js app structure** — App Router, `app/` directory, `getServerSideProps`, Next.js API routes (`app/api/*`). Do not replicate; live is **Vite SPA** + Gateway + Workers. Port UI as React components and data via api-client.
- **Full app structure** of ai-workspace-temp (Next.js app router, nested clones) — do not replicate; we use **apps/web** (Vite).
- **Duplicate packages** that live already has: connector-utils (handleConnectorError, withRetry), lib (outbox, circuit-breaker), gateway webhook verification, accelerator API, domain-master connectors. See TREASURE_EXCAVATION_MICRO §4 “Already in Live.”
- **Specs as gospel** — use as reference; implement in live’s architecture (8-stage pipeline, Govern, Spine, L0–L2).

---

## 6. Checklist When Porting a Single Asset

1. **Read** the source in the other repo.
2. **Pick destination** from §3 (web, which service, which package).
3. **If it’s UI:** Implement in **Vite/React** in `apps/web` (no Next.js). Use api-client for data; no `app/api` or `getServerSideProps`.
4. **Implement or adapt** in live (types from `packages/types`, API from gateway + api-client, no copy-paste without adaptation).
5. **Add tests** where critical (e.g. webhook verification, triage, brainstorm).
6. **Document** in this doc (e.g. “P1 #3 Triage: ported to services/intelligence, UI in apps/web”) or in SINGLE_REPO_CONSOLIDATION §2.

---

## 7. Summary

| Decision                             | Plan                                                                                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Bring assets as separate app?**    | **No.** One app (**web**) + existing services + packages.                                                                                                                       |
| **Bring assets together into live?** | **Yes.** Each asset has a **destination** (app, service, or package) and a **phase** (P0→P1→P2→P3).                                                                             |
| **Order**                            | P0 foundations → P1 product (triage, brainstorm, landing, schema-discovery docs) → P2 align (creamy, billing examples, contracts, outbox) → P3 optional (cron, neutron, CS UI). |

This is the plan for bringing those assets over: **together**, into the existing repo structure, in priority order.
