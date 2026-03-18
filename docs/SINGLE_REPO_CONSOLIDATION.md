# Single Repo Consolidation — integratewise-live

**Date:** March 13, 2026  
**Status:** Live is the **single source of truth**. All development, wiring, and standards live here.

**Exploratory mode:** We are bringing the best of previous work (ai-workspace, brainstorming, Figma, Neon/Supabase/Vercel backend) into this repo so nothing is lost. **Current state and “what’s next”:** [EXPLORATION_AND_CONSOLIDATION_STATE.md](EXPLORATION_AND_CONSOLIDATION_STATE.md).

---

## 1. Policy

- **integratewise-live** is the only repo used for active development and production.
- **integratewise-ai-workspace-temp** and **integratewise-brainstroming** are **reference only**. Do not maintain parallel code there; instead cherry-pick or rewrite ideas into live and document here.
- Any "complete wire" (connectors, accelerators, domain connectors, knowledge-ui) is implemented and documented in this repo.

---

## 2. What Was Brought In (Cherry-Pick / Rewrite)

### 2.1 Code standards (from comparison)

| Item                 | Source                       | What was done in live                                                                                                                                                                                              |
| -------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Pre-commit hooks** | ai-workspace-temp (lefthook) | Added `lefthook.yml`: pre-commit runs `pnpm run lint` and `pnpm run typecheck`; pre-push runs `pnpm run test`. Added `lefthook` as devDependency. After clone/install, run `npx lefthook install` to enable hooks. |
| **Prettier**         | ai-workspace-temp            | Added `.prettierrc`, `.prettierignore`; root `package.json` scripts `format` and `format:check`; devDependency `prettier`.                                                                                         |
| **Preflight**        | ai-workspace-temp            | Added root script `preflight`: install (frozen) → typecheck → lint → test → build.                                                                                                                                 |
| **Error boundary**   | Hard rules (Rule 7)          | Added `apps/web/src/components/error-boundary.tsx`; wrapped `<App />` in `main.tsx` with `<ErrorBoundary>`.                                                                                                        |

### 2.2 Accelerator API (from brainstorming)

- **Gateway:** Live already routed `/api/v1/intelligence/accelerator/*` → INTELLIGENCE `/v1/accelerator/*`.
- **Client:** Added `accelerator` object in `apps/web/src/lib/api-client.ts`: `healthScore`, `churnPrediction`, `revenueForecast`, `pipelineVelocity`, `npsAnalysis`, `dataQuality` (each with optional query params). Frontend can now call these for domain dashboards and panels.

### 2.3 Connectors, domain connectors, knowledge-ui

- **Connectors:** Live already had gateway routes (`/api/v1/connector/*`, `/api/v1/connectors/:provider/*`), `connector` in api-client (list, catalog, authorize, disconnect, status, callback, triggerInitialSync), and `packages/connectors` with domain-master (ConnectorRegistry, DomainMasterConnector, domains: CRM, Communication, Support, Finance, Marketing, Analytics, Productivity, Engineering, Compliance, Commerce, AI). **No swap needed** — wiring is here.
- **Accelerators (package):** Live already had `packages/accelerators` (runner, registry, packs). Intelligence routes and client accelerator API above complete the wire.
- **Knowledge:** Live already had `knowledge` in api-client (search, documents, upload, sessions) and `packages/knowledge-bank-ui`. Use `knowledge.*` and Knowledge UI components for search, upload, and sessions.

### 2.4 Wired status (verification)

All cherry-picked items above are **in place and wired** as of this doc:

| Item                       | Wired in live | Location                                                                                                                                                                                                                |
| -------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lefthook**               | Yes           | `lefthook.yml` (pre-commit: lint + typecheck; pre-push: test); `package.json` devDependency `lefthook`. Run `npx lefthook install` after clone to enable.                                                               |
| **Prettier**               | Yes           | `.prettierrc`, `.prettierignore`; root scripts `format`, `format:check`; devDependency `prettier`.                                                                                                                      |
| **Preflight**              | Yes           | Root script `preflight` in `package.json`.                                                                                                                                                                              |
| **Error boundary**         | Yes           | `apps/web/src/components/error-boundary.tsx`; `<ErrorBoundary>` wraps `<App />` in `apps/web/src/main.tsx`.                                                                                                             |
| **Accelerator API**        | Yes           | Gateway routes `/api/v1/intelligence/accelerator/*` → INTELLIGENCE; `apps/web/src/lib/api-client.ts` exports `accelerator` (healthScore, churnPrediction, revenueForecast, pipelineVelocity, npsAnalysis, dataQuality). |
| **Webhook verification**   | Yes           | `services/gateway/src/index.ts`: `verifyWebhook()`, `timingSafeEqual()`, `hmacHex()`; per-provider (Stripe, HubSpot, Slack, Razorpay, etc.); connector webhooks routed after verification.                              |
| **Connectors / Knowledge** | Yes           | Gateway + api-client `connector.*`, `knowledge.*`; packages as in §3.                                                                                                                                                   |

**Frontend stack:** Old repos used **Next.js**; live uses **Vite + React** (`apps/web`). Any UI ported from the old repos must be **reimplemented** in Vite/React (no `app/` router, no `getServerSideProps`); see [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md) § “Frontend stack”.

---

## 3. Where Things Live (Single Repo)

| Concern                     | Location in live                                                                                                      |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Lint / typecheck / test** | Root: `pnpm run lint`, `pnpm run typecheck`, `pnpm run test`; Turbo runs per package. CI: `.github/workflows/ci.yml`. |
| **Format**                  | Root: `pnpm run format`, `pnpm run format:check`; Prettier config at root.                                            |
| **Pre-commit / pre-push**   | `lefthook.yml`; run `lefthook install` after clone (or via postinstall).                                              |
| **Connectors**              | `packages/connectors` (domain-master, providers); gateway and api-client above.                                       |
| **Accelerators**            | `packages/accelerators`; gateway path `/api/v1/intelligence/accelerator/*`; api-client `accelerator.*`.               |
| **Knowledge**               | api-client `knowledge.*`; `packages/knowledge-bank-ui`; backend `services/knowledge`.                                 |
| **Error boundary**          | `apps/web/src/components/error-boundary.tsx`; wraps app in `main.tsx`.                                                |
| **Hard rules / Cursor**     | `.cursor/rules/*`; `AGENTS.md`; `docs/BEST_PRACTICES_IMPLEMENTATION.md`.                                              |

---

## 4. Plan for Bringing Assets Over (Together, Not Separate)

**Strategy:** All excavated assets are brought **into the existing live structure** — no separate app. They go into **apps/web**, **services/** , and **packages/** in priority order (P0 → P1 → P2 → P3).

**Full plan (where each asset goes, migration order, checklist):**  
→ [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md)

Summary:

- **Together:** One main app (web) + existing services + shared packages.
- **Destinations:** UI → apps/web; backend logic → services/_; shared utilities/contracts → packages/_; docs/specs → docs/.
- **Order:** P0 (webhook + tenant limits/metrics) → P1 (triage, brainstorm, landing JSON, schema-discovery) → P2 (creamy, billing examples, contracts, outbox) → P3 (cron, neutron, CS UI).

---

## 5. If You Need Something From the Other Repos

1. **Read** the idea or code in integratewise-ai-workspace-temp or integratewise-brainstroming.
2. **Implement or adapt** in integratewise-live (rewrite to match live’s patterns, packages, and API).
3. **Document** the decision and any new files in this doc or in `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md`.
4. **Do not** copy-paste large blocks without adapting to live’s structure, types, and gateway.

---

## 6. Full Best Practices (Polling, Queues, Cache, DLQ, Observability, etc.)

All platform practices are in one place:

**`docs/BEST_PRACTICES_MASTER_CHECKLIST.md`**

It covers:

- **Queues** — PIPELINE_QUEUE, SYNC_QUEUE, SIGNAL_QUEUE; message envelope; idempotent consumers
- **DLQ** — Dead letter queue, retries, payload, terminal consumer, Supabase dead_letter_queue
- **Polling** — Connector cron, cursor/next_cursor sync, one job per tenant+provider
- **Cache control** — KV (rate limits, session, idempotency); TTL; read paths only
- **Object store** — R2 for blobs; metadata in Supabase
- **External data persistence** — Supabase SSOT; D1 edge cache; events_log; cursors
- **Logging** — Structured logs; correlation_id, tenant_id; no secrets/PII
- **Observability** — Correlation propagation; health; metrics; alerts; v_correlation_trace
- **Reprocessing** — Retry metadata; controlled replay from DLQ; idempotent handlers
- **Webhook security** — Gateway ingress; signature verification; constant-time compare; secrets in Cloudflare
- **Flow control** — Backpressure; rate limiting; circuit-breaker runbook
- **Billing** — Stripe/Razorpay; webhooks; Supabase subscription/usage tables
- **Auth** — Supabase (live); Clerk alignment if used elsewhere
- **Release control dashboard** — Schema (034); UI; other repos (035 + component)
- **Code quality** — Lefthook, Prettier, error boundary, CI, Cursor rules

Both **integratewise-brainstroming** and **integratewise-ai-workspace-temp** should implement or align with every section of the master checklist. Track local status in each repo’s `docs/BEST_PRACTICES_IMPLEMENTED.md` and link to the master checklist.

## 7. References

- **Master checklist (all practices):** `docs/BEST_PRACTICES_MASTER_CHECKLIST.md`
- **Guardrails and queues in detail:** `docs/BEST_PRACTICES_IMPLEMENTATION.md`, `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`
- **Audit and excavation:** `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md`
- **Code standards comparison:** `docs/CODE_STANDARDS_COMPARISON_REPOS.md`
- **Architecture and API:** `CLAUDE.md`, `docs/API_ROUTES.md`, `docs/REPO_STRUCTURE.md`
