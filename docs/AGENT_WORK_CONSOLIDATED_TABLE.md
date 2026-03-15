# Agent Work — Consolidated Final Table

Single reference for **all agent-suggested work**: each todo, its **present status**, and **pending action**. Sourced from AGENTS.md, DONE_AND_PENDING_SUMMARY.md, CONSOLIDATED_WORK_REVIEW.md, CONSOLIDATED_HARDENING_PLAN.md, AGENT_WORKFLOWS_INDEX.md, INTEGRATEWISE_PORTFOLIO.md, SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md, and DESIGN_SOURCES_INTEGRATION.md.

**Last updated:** March 15, 2026. **§17 Flow C:** See [REPLAN_TODO.md](REPLAN_TODO.md) for §17.1–17.6 done; §17.7–17.8 pending.

**Final table location:** [Final consolidated table](#final-consolidated-table) (items 1–50) and [Session work: Spine → UIL + Legend](#session-work-spine--uil--legend-march-2026) (S1–S8). Status legend: Wired | Partial | Stub | Pending | Not started | Optional | Done | Action if exposed.

---

## Final consolidated table

| # | Suggested todo | Present status | Pending action |
|---|----------------|----------------|----------------|
| **Next-phase priorities (AGENTS.md — execute in order)** |
| 1 | **Upgrade fallback domains** — First 1–2 real modules per fallback domain (e.g. Incident Queue, Invoice Approvals); wire via nav checklist; update design doc. | Pending | Add 1–2 real modules per fallback domain; run nav checklist (workspace-config, role-domain modules, ContentRouter DOMAIN_CONTENT_MAP); update DESIGN_SOURCES_INTEGRATION.md. |
| 2 | **Flagship Work experience** — REVOPS or CUSTOMER_SUCCESS end-to-end with real data (Flow A/B/C); one full AI recommendation → review → action flow with audit. | Pending | Pick one department; wire real connector → sync → Spine → Work; implement one full THINK → GOVERN → HITL → ACT → audit path with real data. |
| 3 | **Real flows** — One CRM/ERP path (auth→sync→spine→Work) + health UI; one doc type (e.g. PDF) ingest→extract→Knowledge/analytics; AI summaries/signals → spine → Work. | Pending | Implement one Flow A path (connector auth → sync → pipeline → Spine → Work + health UI); one Flow B path (PDF ingest → extract → Knowledge); wire AI signals into Work. |
| 4 | **Governance UI** — Approval queues (Pending/Approved/Rejected), role/domain routing, audit log view. | Pending | Build/finish approval queue UI (Pending/Approved/Rejected); role- and domain-scoped routing; audit log view; wire BFF hitl/evidence/audit and api-client hitlQueue, hitlAction, evidence. |
| 5 | **Onboarding drives Work** — Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view. | Pending | Wire L0 Who/Why + domain to initial domain and recommended connectors; land user in first Work modules; Getting Started → hydrated Work view. |
| **Phase 0: Workspace robust (prerequisite)** |
| 6 | **0.1 Two-view model** — Personal and Work only; nav and content router respect both. | Wired | Verify in production; no hardcoded third view. |
| 7 | **0.2 Nav from tenant config** — Workspace nav driven by tenant_spine_config; BFF getTenantConfig/readiness; no hardcoded nav. | Wired | Verify tenant-driven nav in production; mark done in CONSOLIDATED_HARDENING_PLAN. |
| 8 | **0.3 Content routing** — Every nav item resolves to a real view; no 404/blank for in-scope routes. | Partial | Audit in-scope routes; fix any 404/blank; ensure DOMAIN_CONTENT_MAP and role-domain modules cover all nav items. |
| 9 | **0.4 Shell and layout** — Workspace shell stable; layout, sidebar, loading/error states. | Wired | — |
| 10 | **0.5 Workspace wiring** — Frontend → Gateway → BFF; x-tenant-id, x-view-context propagated; L1 reads only from Spine/tenant config. | Wired | — |
| **A. First hardening (4)** |
| 11 | **MuleSoft Account Success** — CS domain, Account Success shell (6 sections, 18 views), MuleSoft spine; one full flow: onboarding → workspace → Account Success → AI recommendation → review → action → audit. | Partial | Complete end-to-end flow with real data; verify all 18 views and spine cs.*; mark done in hardening plan. |
| 12 | **IntegrateWise Business Ops** — Dogfooding tenants; 12 departments × spine; all ops on-platform. | Pending | After 5 deps complete (B), run IntegrateWise on-platform; verify 12 deps and spine. |
| 13 | **Automotive industry expansion** — Industry schema (Vehicle, VIN, warranty, parts); connectors; Loader/Normalizer entity types; Spine and Depth Matrix. | Stub | Add industry schema, canonical fields, connectors; extend Spine and Depth Matrix for Automotive. |
| 14 | **SGA Automobiles, Coimbatore** — First external customer; Business Owners; full experience (onboarding, workspace, Automotive + departments, governance, audit). | Not started | After Automotive expansion; onboard SGA; full experience end-to-end. |
| **B. Workspace hardening — 5 departments (6)** |
| 15 | **Sales (CTX_SALES)** — Nav checklist; real data end-to-end; at least one CRM connector sync → pipeline → Spine → dashboard. | Partial | Complete nav checklist; verify one CRM path end-to-end; update DESIGN_SOURCES_INTEGRATION. |
| 16 | **Customer Success (CTX_CS)** — Account Success shell, dashboard/readiness from Spine; one connector path. | Partial | Same as MuleSoft; one connector path verified. |
| 17 | **RevOps (CTX_REVOPS)** — Pipeline/deals/accounts from Spine; one connector path. | Partial | Nav checklist; one connector path verified. |
| 18 | **Marketing (CTX_MARKETING)** — Campaigns/attribution from Spine; one connector path. | Partial | Nav checklist; one connector path verified. |
| 19 | **Finance (CTX_FINANCE)** — Approvals/invoices from Spine; one connector path. | Partial | Invoice Approvals view added; verify one connector path; nav checklist. |
| 20 | **Nav checklist for all 5** — workspace-config, role-domain modules, ContentRouter/DOMAIN_CONTENT_MAP; update DESIGN_SOURCES_INTEGRATION. | Partial | Run checklist for each of 5 deps; update DESIGN_SOURCES_INTEGRATION status. |
| **C. Workspace hardening — 7 departments (8)** |
| 21 | **Support (CTX_SUPPORT)** — Nav, modules (Home, Accounts, Contacts, Tasks, Calendar, Knowledge, Analytics), content routing, connectors (e.g. Zendesk), Approvals. | Stub | Add nav, modules, ContentRouter entry, connector + entity types; update DESIGN_SOURCES_INTEGRATION. |
| 22 | **Engineering (CTX_TECH)** — Projects, Tasks, Docs, Knowledge, Analytics, Workflows; connectors (e.g. GitHub, Jira, Linear); entity types (sprint, deployment, incident). | Stub | Same checklist as Support. |
| 23 | **Product (CTX_PRODUCT)** — Projects, Tasks, Docs, Analytics, Knowledge; entity types and connectors. | Stub | Same checklist. |
| 24 | **Legal (CTX_LEGAL)** — Home, Docs, Tasks, Analytics, Approvals; entity types and connectors. | Stub | Same checklist. |
| 25 | **HR (CTX_HR)** — Home, Team, Tasks, Docs, Meetings, Analytics; entity types and connectors. | Stub | Same checklist. |
| 26 | **Supply Chain (CTX_SUPPLY_CHAIN)** — Home, Accounts, Tasks, Analytics; entity types and connectors. | Stub | Same checklist. |
| 27 | **Service Ops (CTX_SERVICE_OPS)** — Home, Analytics; entity types and connectors. | Stub | Same checklist. |
| 28 | **DESIGN_SOURCES_INTEGRATION** — Update status for each department as it moves from Stub → Partial/Wired. | Partial | Update doc as each of 7 deps is completed. |
| **D. Other roadmap / wiring (5)** |
| 29 | **Flow B — Knowledge queue** — Context ingestion to Knowledge queue; queue binding and consumer tenant-scoped; all Flow B entry points enqueue. | Pending | Wire ingestion to Knowledge queue; tenant-scoped consumer; document entry points. |
| 30 | **Initial Sync post-onboarding** — After workspace.initialize(connectedApps), trigger initial sync for each connected tool. | Pending | After initialize, trigger initial (creamy) sync per connected app. |
| 31 | **Governance UI** — Approval queues (Pending/Approved/Rejected), role/domain routing, audit log view. | Pending | Same as next-phase #4; implement UI + BFF + api-client. |
| 32 | **Onboarding drives Work** — Who/Why + domain → initial domain, connectors, first Work modules; Getting Started → hydrated Work. | Pending | Same as next-phase #5. |
| 33 | **Full wiring verification** — Run HARDENING_AND_WIRING checklist; all steps WIRED/Hardened. | Pending | Execute full checklist; mark all steps. |
| **E. Optional (1)** |
| 34 | **Personal view hardening** — Personal nav, modules (today, tasks, calendar, notes, goals, knowledge, focus, bookmarks), content routing, real or mock data. | Stub | When capacity allows; add modules and routing so Personal is not stub. |
| **CI / quality (pre-existing)** |
| 35 | **Lint** — Some packages fail: missing eslint.config.* or eslint-config-prettier. | Pending | Add eslint config to failing packages (e.g. connectors, types, lib); fix lint errors. |
| 36 | **Typecheck** — Failures in several packages (lib, db, web tsconfig). | Pending | Fix tsconfig/type errors in lib, db, web; avoid --no-verify for normal commits. |
| 37 | **Tests** — govern, normalizer, think have failures due to missing DB mocks. | Pending | Add DB mocks or test fixtures for govern, normalizer, think; get tests passing. |
| **Security** |
| 38 | **Rotate OpenRouter API key** — If ever committed or shared; use only in local .env / .dev.vars or Wrangler secrets. | Action if exposed | Rotate key if exposed; document secret handling. |
| **Agent workflows (from old repos / audit)** |
| 39 | **Brain Agent schema alignment** — Align action_types and brainstorm_insights with live POST /brainstorm. | Pending | Align schema between ai-workspace-temp and live (action_types, brainstorm_insights). |
| 40 | **brainstorm/daily-insights** — Optional; live has insights/daily, insights/workflow-ideas. | Optional | Align if product needs daily-insights. |
| 41 | **Telegram bot/webhook** — Schema and docs only; no handler. | Not implemented | Add Gateway allowlist `telegram`; Loader handlers/telegram.ts (Bot API); tool-registry; optional packages/api route when needed. |
| **Slack (workflow & connectivity)** |
| 42 | **Tenant ↔ Slack workspace mapping** — Document where to store slack_workspace_id (and optional slack_channel_id) per tenant. | Pending | Document in tenant_spine_config or new table; no code required for Phase 1. |
| 43 | **Slack Workflow Builder endpoints** — POST /webhooks/slack-workflow or /api/v1/slack/action; verify request; resolve tenant; create task/approval/sync. | Pending | Implement endpoints; document public URLs and payload shapes for Workflow Builder. |
| 44 | **Slack interactivity** — Optional: button clicks, shortcut submissions → existing APIs (e.g. HITL approve/deny) with tenant and user. | Pending | Optional Phase 2; handle interactivity payloads. |
| 45 | **Slack outbound** — Store Slack bot token per tenant; Govern post to Slack with Approve/Reject; handle interaction → Govern + ACT. | Pending | Phase 3; optional post for triage/digest and alerts. |
| 46 | **Slack connector-reduction matrix** — Per department: Slack-first vs direct connector; onboarding “Connect Slack”; analytics for Slack-sourced events. | Pending | Phase 4; document matrix; add onboarding question; track usage. |
| **Wiring roadmap (Portfolio)** |
| 47 | **Workspace robust** — L1: two-view, nav from tenant config, content routing, shell, BFF/tenant-config. No domain hardening until done. | Wired (Phase 0) | Verify and mark 0.1–0.5 done in hardening plan. |
| 48 | **Phase 1 — Harden 5 departments** — Sales, CS, RevOps, Marketing, Finance end-to-end; nav checklist; one Flow A path per department. | Partial | Complete items 15–20; then expand to 7 more. |
| 49 | **Expand to 12 departments** — Same rigour for remaining 7 (Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops). | Pending | After 5 deps; items 21–28. |
| 50 | **Full wiring verification** — All paths: onboarding → tenant config → connector → pipeline → Spine; Flow B → Knowledge; Flow C → Knowledge UI; Entity 360 → THINK → GOVERN → HITL → ACT; audit and evidence. | Pending | Same as item 33; run full HARDENING_AND_WIRING checklist. |

---

## Session work: Spine → UIL + Legend (March 2026)

Agent work from the Spine → Unified Intelligence Layer rename and Legend page session. User-facing copy and docs updated; code symbols (e.g. `useSpine`, `spine-client`, API paths) left as-is.

| # | Suggested todo | Present status | Pending action |
|---|----------------|----------------|----------------|
| S1 | **Rename Spine → Unified Intelligence Layer** — Landing (UnifiedLandingPage, DifferentiatorsDetail, page-content, product-catalog, TechnicalPage, ShowcaseAnimation) and app UI (intelligence-drawer, business-ops, DashboardShell, architecture-visualization, workspace-shell, signup, LayerAudit, csm-intelligence-data, DynamicWorkView, personal-views, domains/dynamic, design components). | Done | Optional: verify in production; extend to any remaining user-facing strings. |
| S2 | **Add Legend page** — Glossary/key terms page: ALL_PAGES + HASH_TO_PAGE in App.tsx; PAGE_CONTENT.legend with hero + 12 terms (UIL, Think Engine, Governance Gate, Connector, Entity 360, Evidence Drawer, Dual-Context Scoring, Context Mode, Workspace Plane, Schema Health, Think→Govern→Act→Audit, Entity Resolution); Navbar and Footer link `#legend`; GenericPage renders legend. | Done | Optional: add more terms from GLOSSARY_INDEX or INTEGRATEWISE_PORTFOLIO. |
| S3 | **Keep code completely in sync** — Consistent naming and wiring (user-facing “Unified Intelligence Layer”; code identifiers unchanged). | Done | — |
| S4 | **Keep everything intact** — Verify legend routing and PAGE_CONTENT.legend; no duplicate/orphan copy. | Done | — |
| S5 | **Sync architecture doc** — PRODUCT_ARCHITECTURE_FROM_CODE.md: product name = Unified Intelligence Layer / UIL in narrative and tables; file paths and code identifiers unchanged; note at top re code vs product naming. | Done | — |
| S6 | **Check unstaged changes and commit** — Unstaged changes (e.g. architecture doc) committed. | Done | — |
| S7 | **Push to remote** — Push to main; Cloudflare deploy via GitHub. | Done | — |
| S8 | **Consolidate full agent work into final table** — Single table: each todo, present status, pending action. | Done | This section; update when future session work is completed. |

---

## Status legend

| Status | Meaning |
|--------|--------|
| **Wired** | Implemented and connected in code; verified in flow. |
| **Partial** | Some pieces done; nav or one path or UI present but not full end-to-end. |
| **Stub** | Placeholder or schema only; no full implementation. |
| **Pending** | Agreed work; not started or not yet verified. |
| **Not started** | Explicitly not started (e.g. SGA after Automotive). |
| **Optional** | In plan but not required for current phase. |
| **Action if exposed** | Do only if condition (e.g. key exposure) applies. |

---

## Execution order (recommended)

1. **Phase 0 (6–10)** — Already wired; verify 0.3 content routing and mark Phase 0 done.
2. **Next-phase 1–5** — Execute in order: fallback domains → Flagship Work → Real flows → Governance UI → Onboarding drives Work.
3. **Hardening A.1 (11)** — MuleSoft Account Success to completion.
4. **Hardening B (15–20)** — Complete 5 departments + nav checklist.
5. **Hardening A.2 (12)** — IntegrateWise Business Ops.
6. **Hardening C (21–28)** — 7 departments + DESIGN_SOURCES_INTEGRATION updates.
7. **D (29–33)** — Flow B queue, Initial Sync, Governance UI, Onboarding → Work, full verification.
8. **A.3–A.4 (13–14)** — Automotive expansion, then SGA when in scope.
9. **CI/quality (35–37)** — Lint, typecheck, tests so commits don’t need --no-verify.
10. **Slack (42–46)** — Per phase when product prioritizes Slack hub.
11. **E (34)** — Personal view when capacity allows.

---

## Source docs

| Doc | Content |
|-----|--------|
| `AGENTS.md` | Next-phase priorities, invariants, Cursor instructions. |
| `docs/DONE_AND_PENDING_SUMMARY.md` | Done vs pending summary; quick links. |
| `docs/CONSOLIDATED_WORK_REVIEW.md` | Code changes by theme; summary table; next-phase. |
| `docs/architecture/CONSOLIDATED_HARDENING_PLAN.md` | 24-item hardening checklist (Phase 0, A–E). |
| `docs/AGENT_WORKFLOWS_INDEX.md` | Product agent workflows; from-old-repos action items; Telegram/Slack. |
| `docs/INTEGRATEWISE_PORTFOLIO.md` | Milestones, phases, wiring roadmap. |
| `docs/SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md` | Slack phases 1–4; checkboxes. |
| `docs/architecture/DESIGN_SOURCES_INTEGRATION.md` | 12×11 department/industry status; nav checklist. |

---

*Update this table when completing items or changing status in the source docs.*
