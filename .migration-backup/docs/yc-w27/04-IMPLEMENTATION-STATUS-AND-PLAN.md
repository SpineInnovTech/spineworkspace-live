# 04 — Implementation Status & Plan

**Baseline:** `dev` @ `b92b27b26`, 2026-10-21.

**Evidence levels:**
1. Code present
2. Static (tests or harness)
3. Runtime-verified (in a named environment)
4. Production

Rows marked *per &lt;document&gt;* repeat an earlier evidence document. I did not re-run them.

## 1. What a user can do today

| # | Capability | Level | Environment | Evidence | Gap |
|---|---|---|---|---|---|
| 1 | Sign in via One Access (Descope), onboard, land in My Work by role | 3 | local / dev | Certification phases B and I; EUJ-01..04 *per the 18 Oct report* | Production host does not resolve (FI-01) |
| 2 | Tenant isolation | 3 | local mesh, 2026-09-14 | Phases B, I and M passed; F-V16 closed | Re-run on test |
| 3 | Connect ChatGPT/Claude over MCP (OAuth with dynamic client registration; 29 tools) | 3 | dev / test (both answer 401 to unauthenticated calls, 2026-10-21) | S7 *per the 18 Oct report*; my DNS/HTTP probe | Production DNS (FI-01); `approve_action` (FI-03) |
| 4 | Ingest account data. Webhooks: GitHub, HubSpot, Salesforce, Slack, Stripe. Connector code: Salesforce, HubSpot, Zendesk, Intercom, Jira, GitHub, Slack, Stripe, Linear, Freshdesk | 1–3 | local | Phases D and L passed | No real tenant data evidenced |
| 5 | KPI → renewal-risk signal → Work item in My Work | 2 | test harness | `docs/evidence/2026-10-21/first-successful-run/` | Live run |
| 6 | Twin proposal (`github.issue.create@1`) | 2 | test harness | same | Only one capability proven |
| 7 | Human approval with a single-use HMAC token and replay cache | 3 | local | Phase K; S10 *per the 18 Oct report* | Approval channel (FI-03) |
| 8 | Governed execution through Hermes | **partial** | — | Phase H ("submitted, not completed") passed. Phase N ("real provider execution") **BLOCKED**. The 21 Oct journey ran through the web-app fallback | FI-02 |
| 9 | Verification → KPI re-evaluation → projection refresh | 2 | harness | 21 Oct evidence (blocker F2 resolved) | Runs from `apps/web` (FI-02) |
| 10 | Store in Spine → staging → approval → org memory | 1 | — | `memory-promoter.ts` | FI-04, FI-05 |
| 11 | Discovery of host capabilities | 1 | — | `discovery-agent.ts`, which fails closed | FI-07 |
| 12 | Account workbench UI for CSM and TAM | 1 | — | §2 below | Three UIs (FI-13) |

## 2. Product estate: where the workbench already exists

**Scope of the survey (2026-10-21):**
- 127 GitHub repositories: `NirmalPrinceJ` 67, `SpineInnovTech` 60.
- Builder per repository, judged from authors of the last 100 commits: 9 Lovable, 24 v0.
- Local archives in `~/IW/Downloads`.
- The *Accounts Intelligence* document.

| Implementation | Built with | Size / history | What it implements | Data path | Verdict |
|---|---|---|---|---|---|
| `NirmalPrinceJ/Business_Intelligence` (private). `account-success-main.zip` has the same route set | Lovable: 222+ commits, all by `gpt-engineer-app[bot]`, 28 May–29 Jun 2026. TanStack Start + React Query | ~20.9k lines of TS, ~30 authenticated routes | A complete workbench shell: department pages with **twin, gate (approval) and execute** views; account detail (1,400 lines); triage; decide; desk; inbox; tasks; personal/team memory; connectors; onboarding; admin | Mock data by default (`USE_MOCK_PROJECTIONS` stays true "until the real Projection Facade ships"). With mock off it calls the gateway: `/projections/:name`, `/cognitive/twin/propose`, `/cognitive/govern/approvals/:id/decision`, `/cognitive/memory/:id` | **The most complete workbench UX.** It is already a pure projection client, which is the shape the canon wants for the Workbench |
| `technical-accountsuccess-main.zip` (GitHub remote not among the 127 repos) | Lovable template (TanStack Start) + Supabase | 134 files, 4 migrations, no mock files | TAM workbench: account list and detail, dashboard, tasks, twin, memory, inbox, connectors, onboarding, admin | **Wired to its own Supabase**: `accounts`, `success_plans`, `strategic_objectives`, `stakeholder_outcomes`, `risks`, `platform_health_metrics`, `value_streams`, `generated_insights`, `tasks`, `profiles` | The most real CS/TAM data path, but on a separate database, not on the Spine |
| `apps/web` in this repo | Next.js 16 | — | Workspace accounts, the Four Buttons, My Work, approvals | Spine through the gateway, plus direct writes | The only governed path that runs end to end. Also carries backend work (FI-02) |
| `SpineInnovTech/customer-zero` | v0 + Claude; Next.js + Supabase | 1,338 files, 58 pages, 151 SQL files (including `accounts_intelligence` and `tam`) | Earlier full application, including customer success | Supabase | Superseded. Deployment returns HTTP 402 (disabled) |
| `SpineInnovTech/integratewise-march` | v0 + Claude | 4,142 files, 180 pages, 246 SQL files | Consolidation snapshot; TAM demo seed with `tam_accounts`, `tam_environments`, `tam_escalations`, `tam_activities`, `tam_athr_reviews`, `tam_daily_metrics`, `tam_account_goals` | Seed data | Reference for the TAM data model |
| `SpineInnovTech/iw-spine-network-mcp` | v0, Next.js | 501 files, 11 pages | Workspace / canvas / views / actions UI | — | Live at `work-bench-six.vercel.app` (200) |
| Early customer-success apps, Oct–Dec 2025: `account-success-hq`, `csm-dashboard-frontend`, `csm-cockpit`, `strategic-account-success-os` | Vite + React | 1–15 commits each | CSM dashboards | Static | Shows 12 months on the problem |
| *Accounts Intelligence* (PDF, 83 pages, 31 Jul 2026; also exported to markdown) | Document | 14 tables, 233 fields | The CS/TAM operating model: account master, stakeholders, business context, objectives, capabilities, value streams, API portfolio, platform-health metrics, initiatives, technical debt, risks, stakeholder outcomes, engagement log, success plans, tasks. Health and renewal rules | — | **The domain specification for the wedge** |

**Already carried into this monorepo** (SQL files / TS files):

| Table family | SQL files | TS files |
|---|---|---|
| `success_plan` | 15 | 25 |
| `platform_health` | 10 | 21 |
| `api_portfolio` | 11 | 14 |
| `technical_debt` | 5 | 6 |
| `accounts_intelligence` | 1 | 4 |
| `tam_*` | 1 | 0 (unused) |

**FI-13 (new): three workbench UIs with three data paths.** The UIs are `apps/web`, the Lovable Business_Intelligence app and the Lovable TAM app. Their data comes from the Spine gateway, from mock data and from a separate Supabase respectively. Two options:

- **Recommended for the YC demo:** keep `apps/web` as the host, because it is the only UI wired to the Spine end to end. Port the TAM account views and the Accounts Intelligence rules into its account page. After submission, slim `apps/web` toward Business_Intelligence's projection-client architecture.
- **Alternative:** point Business_Intelligence at the gateway (`VITE_USE_MOCK_PROJECTIONS=false`, `VITE_IW_API_BASE_URL`). This needs a generic `/projections/:name` facade:
  - The gateway has no such route today; it serves only `/api/v1/cognitive/*`.
  - `apps/web` has only `/api/v1/projections/profile`.

**Role gap:** "technical account manager" is not a canonical role. The canonical roles are founder, customer-success, sales, support, project-management, marketing, business-operations, technology, human-resources, finance, legal, personal and revops. Decide by ADR between:
- TAM = `customer-success` plus technical capabilities (the `engineering-twin` and `bug-triage` specialists); or
- a new `technical-account-success` role and twin.

### In-repo UI estate (`apps/*`, `apps/web`)

**Apps:**

| App | Framework | Source lines | Pages | Role |
|---|---|---|---|---|
| `web` | Next.js | ~272k | 59 pages, 92 API routes | **The product (Workbench)** |
| `platform` | Next.js | ~20.7k | 24 | Platform control: admin, agents, governance, marketplace, network. Overlaps My Work, Approvals and Workbench (FI-13); host not in DNS |
| `marketing` | Next.js | ~10.0k | 33 | Public site (live) |
| `mcp-servers` | Worker | ~5.0k | — | Second MCP gateway, 59 tools (FI-14) |
| `platform-console` | Next.js | ~3.2k | 8 | Console |
| `connector`, `one-access-console` | Next.js | ~2.1k each | 10 each | Diverged copies |
| `auth`, `one-access`, `activation` | Next.js | ~1.0k / 0.7k / 0.8k | 10 / 3 / 3 | One Access surfaces |
| `docs` | Next.js | ~1.4k (+ content) | 10 | Documentation |
| `mobile`, `portfolio`, `desktop` | Expo / Next.js / Electron | ~1.9k / 1.9k / 0.1k | — | Early or stub |

**L1 domains** (`apps/web/components/l1`, lines / views):

| Domain | Lines | Views |
|---|---|---|
| **account-success** | **15.8k** | **33** |
| bizops | 15.0k | 21 |
| product-engineering | 4.0k | 18 |
| personal | 3.8k | 7 |
| service | 3.4k | 11 |
| salesops | 2.9k | 14 |
| marketing | 2.8k | 13 |
| it-admin | 1.8k | 17 |
| revops | 1.7k | 11 |
| founderops | 1.7k | — |
| procurement | 1.7k | 12 |
| finance | 1.4k | 14 |
| technical-account-success | 0.6k | 1 |

**Account Success bindings.** 29 of its 38 `*-view` files are bound in `view-bindings.ts`. The unbound ones include the technical views `api-portfolio`, `platform-health` and `capabilities`, plus `account-360`.

**Workspace routes:** `accounts/[accountId]`, `my-work`, `approvals`, `twin`, `queue`, `inbox`, `tasks`, `communications/*`, `personal/*`, `spine-network`, `host-environments`, `work/[...view]`.

## 3. Plan to submission: 22 Oct → 31 Oct (buffer to 2 Nov)

The rule, from the E2E-first doctrine: one real CSM/TAM journey, on a host that resolves, run by a real person.

| Dates | Work | Done when |
|---|---|---|
| 22–23 Oct | FI-03: approval only in the Workbench; MCP returns a request plus a link; proposer ≠ approver. FI-02 minimum: no `HERMES_URL` default, fail closed, Hermes signs receipts | Negative test passes; the journey runs through Hermes |
| 22–24 Oct (mornings, in parallel) | Ten conversations with CS/TAM leaders; recruit two or three design partners | Quotes and names for 05 |
| 24–26 Oct | FI-01: deploy production mcp-connector and the workbench host, or standardize the demo on test. Account page: bind the unbound technical views (`api-portfolio`, `platform-health`, `capabilities`, `account-360`) and add the technical lens from existing service and engineering views (escalations, tickets, SLA, incident queue, bugs, deployments), filtered to the account. Demo tenant shows the Account Success department only | Hosts resolve; one account page shows both the CSM and TAM state |
| 27–28 Oct | Design partner #1 runs one of their own account jobs end to end on one real account (their choice: QBR prep, escalation follow-up, onboarding plan or renewal prep), on their data or a sandbox they own | One real outcome to cite |
| 29 Oct | Record the demo video and the founder video | Under 3 minutes and under 60 seconds |
| 30 Oct | Finalize 05; two cold readers | Both can say in one sentence what it does |
| 31 Oct | Submit | Confirmation received |
| 1–2 Nov | Buffer | — |

**Not before submission:** FI-04, FI-05, FI-06 and FI-07 refactors, new connectors, new departments.

## 4. After submission

| Horizon | Goals |
|---|---|
| 30 days | Production-certify the CSM/TAM journey (unblock phase N with a real connector). One memory lifecycle enum and a single writer (FI-04). One triage (FI-05). Eligibility from `connection_binding` (FI-07). Regenerate doc 38 (FI-06). Extend GATE-01 to `apps/**` |
| 60 days | Three to five design partners active weekly. QBR-generation and red-account-recovery DAGs live. First paid pilot |
| 90 days | Consolidate the UIs: `apps/web` as a projection client, following the Business_Intelligence architecture |

## 5. Risks

| Risk | Mitigation |
|---|---|
| No external user evidence by 31 Oct | Conversations on days 1–3; one real outcome is worth more than any feature |
| Solo founder with 44 services | Focus on the one journey; freeze other departments; consider YC Co-Founder Matching |
| A technical partner finds the AI self-approval issue (FI-03) | Fix it before submitting, then present it as an insight |
| The demo does not use the canonical execution path (FI-02) | Apply the minimum fix before recording |
| Inflated claims (FI-08) | Make claims only from §1 |
| Indian legal entity | Get advice on a flip now; it is not needed until acceptance |
| Leftover brand names confuse readers | Use "SpineWorkspace" throughout the application; never "IntegrateWise" |
