# Platform Console frames — UX Pilot page `IIXHbMP5woZS4O0niwMh`

Fetched 2026-12-03. 24 design IDs returned, **all `completed`, none missing**. Ten are duplicate generations of the
same screen (identical HTML byte size), so the set is **14 unique designs**.

Canvas: 1920×1080 for console screens (application UI), 1440 for auth and onboarding. This is a _different_ canvas and
system from the marketing frames (`6xsuJ0X1vW5YNGzKwRk0`, 1440 desktop marketing pages at `#0b1437` + indigo). Do not
mix them.

## Dedupe map

| Screen                                    | ID (generation A)      | ID (generation B)      | HTML size      | Dimensions | Verdict                                 |
| ----------------------------------------- | ---------------------- | ---------------------- | -------------- | ---------- | --------------------------------------- |
| Platform Console — Control Plane Overview | `wTmAMWEJFknSaiyVqEca` | `thmaT3iGWolfyaaAfx2k` | 162,663 (both) | 1920×1769  | Keep A. Identical.                      |
| Integration Manager                       | `6PY3ProGbdAsgEVSHjkc` | `LekZMzXyjYY0roBBZF33` | 76,976 (both)  | 1920×1080  | Keep A, fix logos.                      |
| Integration Console                       | `M0meLUQYozOeYErhFNrR` | `bgDXAjQObCTECcOwcd1H` | 77,865 (both)  | 1920×1080  | Keep A.                                 |
| API Management                            | `jttcxPeOpWfp5VYFGaPv` | `tQ38aCRYBI2z8NqJPeu1` | 85,957 (both)  | 1920×1173  | Keep A.                                 |
| MCP Management                            | `xq4lecCO8Z94NVRSMtty` | `Hh0P2k9TwuuOdQqpLiaD` | 98,995 (both)  | 1920×1370  | Keep A.                                 |
| AI Platform                               | `KEQf7rrTTfVrxVVkzK8z` | `R7mmniUV2j3INCTOBcbq` | 90,792 (both)  | 1920×1289  | Keep A.                                 |
| Activation Management                     | `zicHULrBeIEcNgrtBp6Z` | `NNQ9xwTRnh6JATklCxUk` | 86,295 (both)  | 1920×1474  | Keep A.                                 |
| Governance                                | `bqkca2J6SJ3jlsuvZN6b` | `OAGUBMA1r1iB5MFDAMhN` | 83,960 (both)  | 1920×1431  | Keep A.                                 |
| Administration                            | `CeNXxKHD5FOznKQLnPTK` | `lKZH7GMebSPL645wvXJ9` | 88,773 (both)  | 1920×1529  | Keep A.                                 |
| **AI Workbench — Agentic Home (dark)**    | `ayPyrD2i1H2euGeafemx` | `G78xJqgPNaehAHrSqwdw` | 102,460 (both) | 1920×1973  | Dark theme of the same layout — intact. |

Two further Agentic Home generations are **not** duplicates and differ materially:

| Variant                        | ID                                              | HTML size | Dim.      | Verdict                                                                                                     |
| ------------------------------ | ----------------------------------------------- | --------- | --------- | ----------------------------------------------------------------------------------------------------------- |
| Agentic Home — **light** theme | `DgsU7EBHyCjELNmgQoEj`                          | 72,661    | 1920×1659 | Intact. Same layout as the dark variant.                                                                    |
| Agentic Home — **dark** theme  | `ayPyrD2i1H2euGeafemx` / `G78xJqgPNaehAHrSqwdw` | 102,460   | 1920×1973 | Intact. Higher-fidelity: loop chips carry per-stage counts, priorities carry assignee and provenance chips. |
| Agentic Home "Open WebUI Home" | `2QufyigVcKDqrvdCpvPt`                          | 81,134    | 1920×1998 | **Unusable — do not build from it.**                                                                        |

Auth screens:

| Screen               | ID                     | Dim.      | Verdict |
| -------------------- | ---------------------- | --------- | ------- |
| Sign In / Sign Up    | `u3bcoqsD2gcsKU2KjpYy` | 1440×1301 | Keep.   |
| Workspace Onboarding | `YJHBFmw59WYNbQm9pp6L` | 1440×1145 | Keep.   |

## What the console system actually is (read from the Control Plane Overview)

Light application UI, not the dark operator console. Fixed left rail (~190 px) + top bar + content + optional right rail.

- **Left rail:** product mark "Spine Intelligence Platform", then `ORGANIZATION` / `WORKSPACE` / `ENVIRONMENT` facts,
  then nav groups: **Overview · Integration Manager** (Connections, Connected Accounts, Auth Configurations, Data
  Sources, Sync Management, Webhooks) **· Integration Console · API Management · MCP Platform · AI Platform ·
  Activation Management · Governance · Administration**. Pinned at the bottom: the product principle — _"Context you
  own. AI you rent. Approval in between."_ — and the signed-in operator.
- **Top bar:** breadcrumb (`Northwind Holdings · Customer Operations · Overview`), environment tabs
  `Production / Staging / Sandbox`, global search, `Docs`, `Marketplace`, notifications.
- **Page header:** title, one-line scope statement, a live status pill (`Spine Network MCP: Connected`), time window
  (`Last 24 hours`).
- **KPI row:** six tiles, each with a big figure, a delta and a sparkline (connected accounts, integration flows, MCP
  tools authorised, API requests, AI tokens vs budget, pending approvals by risk).
- **Panels reuse the marketing `Panel` convention** — slate header bar with a `snake_case` machine key left and a
  "View all …" action right: `CONNECTIONS HEALTH / INTEGRATION MANAGER`, `PIPELINE RUNS / INTEGRATION CONSOLE`,
  `USAGE AND RATE LIMITS / API MANAGEMENT`. That convention carries across both products; keep it.

## Integration Manager — what the screen proves

Header tabs: `Connectors (active) · Connected accounts · Authentication · Data sources · Connection health ·
Synchronization`. Five KPI tiles (connectors available, connected accounts, data sources synced, connection health,
syncs in 24 h). Filter pills `All / Connected / Available / Per-user consent`. Connector grid with auth model per card
(`OAuth 2.0`, `API key`, `GitHub App`, `Per-user OAuth`) and a right-hand **Connection detail** panel: production
instance, authorised by (named person), consent model (organization-level vs per-user), objects synced, scopes
(`api.read.all`, `web.write.leads`) and per-team authorisation toggles. Footer stats: global latency, error rate.

That panel is the most important idea in the set: **a connector is not "connected" — it is connected for named people,
at a named scope, on a named consent model.** It matches the platform's real doctrine and should become the shape of
`/integrate/connections/[id]`.

## Agentic Home (DgsU) — the shell that was asked about

Three panes, and it answers the earlier question directly: this _is_ a workspace shell, not a dashboard.

- **Left rail (220 px):** `MODULES` — Twin Home (active), AI Conversations, Agents, Skills & Tools, Workflow Studio,
  AI Playground, Execution Center, AI Resources, AI Memory, Continuity.
- **Centre:** page header ("Agentic Home" + scope line), five KPI tiles (open priorities, pending approvals, capabilities
  available, tasks awaiting continuity, security score), then a **composer** — "What should Twin work on?" with
  `Attach`, `Model: Twin Core`, send — and three suggestion chips. Below: Twin Priorities (ranked, HIGH/MEDIUM, View /
  Review), Decisions & Execution Center (proposal → agent → status → receipt, with `AWAITING APPROVAL`, `EXECUTING`,
  `VERIFIED` and a downloadable trace), the eight-step **Operational Intelligence Loop** (Observe → Orient → Decide →
  Propose → Approve → Execute → Verify → Continue), Recommendations, Active Agents, AI Memory & Context with token
  budget.
- **Right rail:** Signals feed.

The execution-center table is the same idea as the marketing `Trace`, applied as a live queue. Status words here are
`AWAITING APPROVAL / EXECUTING / VERIFIED` — extend the marketing three-word vocabulary with these, don't invent a
fourth set.

## Defects to fix before implementation

| #   | Defect                                                                                                                                                                                                | Screen                                   | Severity                                                            |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| 1   | **Markup leaked into text** — every nav label reads `Font Awesome fontawesome.com" class="flex-col justify-start items-start inline-flex">`; AI Memory paragraph contains raw `class="w-[312.45px]…"` | Agentic Home "Open WebUI Home" (`2Quf…`) | Fatal — discard this variant                                        |
| 2   | **Connector logos render as empty boxes**; "Manage" labels collide with card text                                                                                                                     | Integration Manager (both IDs)           | High — the grid is the page's main artefact                         |
| 3   | **Right rail truncates** to "Tavily / 38,1…", "Post-inc", "Auto", "Integrat"                                                                                                                          | Control Plane Overview                   | High                                                                |
| 4   | **Column header typo** `AUTH CONNING` (should be Auth configuration)                                                                                                                                  | Control Plane Overview                   | Medium                                                              |
| 5   | **"Manage Connection" CTA is overlapped** by the member avatars in the detail panel                                                                                                                   | Integration Manager                      | Medium                                                              |
| 6   | **Two status vocabularies**: `Healthy / Degraded / Re-auth required / Error` here vs `Verified / In progress / Not claimed` in marketing                                                              | Console vs marketing                     | Medium — decide the mapping and document it                         |
| 7   | **Fabricated numbers** (42 accounts, 1,264 tools, 18.6 M tokens, 92/100 security score) with no `sample` label                                                                                        | All console screens                      | High — the marketing site labels every sample; the console must too |
| 8   | Footer strings look generated (`Version 0.25 · en-US - 4/20`)                                                                                                                                         | Agentic Home                             | Low                                                                 |

## Mapping to `apps/platform` (existing 154 routes)

| Frame                  | Existing routes to reconcile                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| Control Plane Overview | `/` (ConsoleHome) — the frame is a richer overview; decide whether it replaces or sits beside `/usage`          |
| Integration Manager    | `/integrate`, `/integrate/hosts`, `/connections`, `/connectors` — four routes currently overlap this one screen |
| Integration Console    | `/pipelines/*` (runs, loaders, normalizers, reconciliation)                                                     |
| API Management         | `/developers/*` and `/govern`, `/security` — no single API management surface exists yet                        |
| MCP Management         | `/capabilities/mcp-*` (pool, registry, marketplace, clients) — five routes                                      |
| AI Platform            | `/intelligence/*` (models, routing, fallback)                                                                   |
| Activation Management  | `/activation`, `/integrate/activate`                                                                            |
| Governance             | `/govern/*`, `/governance`, `/approvals`                                                                        |
| Administration         | `/admin/*` (14 routes)                                                                                          |
| Agentic Home           | `apps/agentic-home` — not deployed, no hostname                                                                 |
| Sign In / Sign Up      | `apps/one-auth`                                                                                                 |
| Workspace Onboarding   | `/onboarding`                                                                                                   |

## Recommendation

1. **Choose the theme, not the variant.** Light = `DgsU7EBHyCjELNmgQoEj`; dark = `ayPyrD2i1H2euGeafemx`. They are the
   same layout. The dark one is the more complete design (per-stage counts on the loop, assignees and provenance chips on
   priorities) but it clips its right rail and leaves the lower third of the canvas empty. Discard `2Quf…` entirely.
2. Build the console from the nine A-generation screens; ignore the nine B duplicates.
3. Fix defects 1–3 and 7 before any code — they are the difference between a design and a buildable spec.
4. Reconcile the four overlapping integration routes into the one Integration Manager screen before building it.
