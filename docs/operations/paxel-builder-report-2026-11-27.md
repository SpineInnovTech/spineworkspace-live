# Paxel Builder Report — Full-Fleet AI Engineering Profile

> **Builder:** Nirmal Prince (`Spine InnovTech` / **SpineWorkspace**)
> **Report Date:** `2026-11-27` · **Timezone Baseline:** `IST (UTC+05:30)`
> **Methodology:** Y Combinator **Paxel** 5-Dimension Builder Profiling Framework (*Planning · Steering · Execution · Engineering · Product Instinct*), extended from Claude+Codex-only ingestion to the **Full 15-Agent Continuity Fleet** + **10-Repo Git Exhaust**.
> **Evidence Scope:** **511 harvested sessions** (`510` consolidated baseline + `1` live session in `session-harvest.json`), **108,996 messages**, **36,965 recorded tool calls**, and **5,864 Git commits** (`2025-11-27` → `2026-11-27`, `209` active days).
> **Privacy & Redaction:** Zero raw source bodies, zero `.env` values, zero credentials (`0` regex secret matches verified across all harvested session pages and summaries).

> [!IMPORTANT]
> **Official YC Paxel vs. Full-Fleet Report:** Running YC's official uploader (`paxel.ycombinator.com/upload.sh`) reads **Claude Code** + **Codex** (+ Cursor where supported) to mint a YC-signed Startup School / application token. On this machine, native Claude+Codex capture sees only **93 of 511 sessions (18.2%)** — or **132 sessions (25.8%)** with Cursor — leaving a **74.2%–81.8% blind spot** across Hermes, Antigravity, Kiro CLI/IDE, Grok, Lovable, v0, OpenCode, and Cloud PR agents. This report captures **100% of the fleet**, and Section 8 includes the exact steps to also mint an official YC Paxel token.

---

## 1. Executive Builder Card & Archetypes

| Profile Attribute | Classification & Ground-Truth Evidence |
| :--- | :--- |
| **Composite Paxel Index** | **88.4 / 100** *(Planning `91` · Engineering `90` · Execution `93` · Steering `87` · Product Instinct `81`)* |
| **Primary Archetype** | **The Fleet Architect** *(Systems Architect × Multi-Agent Orchestrator)* — Orchestrates **15 distinct agent surfaces** (9 local, 6 cloud), runs ≥2 agents on **56.2%** of active days (peak **6 agents/day** on `2026-11-26`), maintains **99 ADRs**, **46 Workers services**, **62 packages**, and built a custom cross-agent continuity harvester so agents never start cold. |
| **Secondary Archetype** | **The Quality Guardian** *(Fail-Closed Verifier)* — **44.0%** of sessions (`225/511`) target QA, audits, smoke gates, or verification; **39.7%** (`203/511`) target security, auth, tenancy, or governance; maintains **1,041 test files**, **52 validation gates**, **22 smoke scripts**, and explicit `L0–L6` readback rules. |
| **Tempo Signature** | **Bimodal Marathon Sprinter** — **59-day unbroken Git shipping streak** (`2026-09-09` → `2026-11-06`), **25.9%** weekend commit share (`1,518` Sat+Sun commits), peak session bursts at **13:00–16:00 IST** and **23:00 IST**, plus **23.4%** late-night commits (`22:00–04:59 IST`). |
| **Single Highest-Leverage Shift** | **Meta-Tooling → Customer Readback:** `64.4%` of sessions touch agent tooling/continuity/MCP/orchestration while `0` external CSM/TAM production runs are live yet. Freezing net-new agent infra for 14 days to close production host cutover + 3–5 live design-partner runs is the highest-ROI move. |

---

## 2. The Five Core Paxel Scoring Dimensions

```mermaid
xychart-beta
    title "Paxel 5-Dimension Builder Scores (0-100)"
    x-axis ["Planning", "Engineering", "Execution", "Steering", "Product Instinct"]
    y-axis "Score" 0 --> 100
    bar [91, 90, 93, 87, 81]
```

| Dimension | Score | Tier | Verified Quantitative Evidence | Honest Deduction / Growth Edge |
| :--- | :---: | :--- | :--- | :--- |
| **1. Planning** | **91** | Top Decile | **99 ADRs** in `docs/canonical/adr/`; **29** `.cursor/plans/*.plan.md` specs; **504** ADR/plan/spec/contract commits (`8.6%`); **973** docs commits (`16.6%`); **165** planning/architecture sessions (`32.3%`); median initial brief **63 words / 563 chars**; persistent cross-agent continuity ledger (`LATEST.md` / `STATUS.md`). | Parallel explorations across 10 repos (`spineplatform`, 6 retired legacy app folders, Descope → Clerk → Neon Auth transitions) periodically introduced architectural drift requiring consolidation sprints (`PR #864–#886`). |
| **2. Engineering** | **90** | Top Decile | **1,041** test files (`*.test.ts/tsx`, `*.spec.ts`) in `spineworkspace-live`; **52** validation gate scripts; **22** smoke scripts; **46** Cloudflare Workers services; **62** shared packages; **124** SQL migrations; **225** QA/audit sessions (`44.0%`); **203** security/auth/governance sessions (`39.7%`); **0** secret leaks across 511 sessions. | Open hardening backlog still awaiting closure: `SEC-01..SEC-05` MCP tenant-isolation fixes, non-owner Postgres `FORCE ROW LEVEL SECURITY` role on Neon, `production-owner-schema.mjs` entries for migrations `114`/`115`, and active uncommitted multi-file worktree state. |
| **3. Execution** | **93** | Outlier | **5,864 commits** across 10 repos over **209 active days**; **59-day unbroken streak** (`2026-09-09` → `2026-11-06`); **1,818 commits in Oct 2026** + **1,262 in Nov 2026**; **691** PR-linked commits & **950** merges; **36,965** recorded tool calls; **74.7% substantive completion rate** (`327 Done / 438 substantive`). | Build velocity outpaces production cutover: local/test harnesses certify strongly (`15/16` phases, `11/11` CircleCI gates, `137`-op contract), while live production hostnames and real-provider execution readbacks lag behind code volume. |
| **4. Steering** | **87** | Strong | **128** course-correction sessions (`25.0%`); **14** disciplined git reverts (`0.24%` churn, e.g. PR #649 rollback); bimodal prompting (**63-word** upfront architectural specs + **28.6%** ≤8-word tactical course corrections); cross-agent adversarial auditing (Claude/Codex/Antigravity auditing Lovable & Grok outputs); **10 Workbench Rules** enforced after `<70/100` UX audit. | **21 Blocked sessions** (`4.8%` of substantive) cluster around environment/token/harness friction (`5-hour limit`, Dropbox-symlinked `~/.hermes` xattr/socket errors, sandbox `403`, lockfile/symlink Vercel blocks). |
| **5. Product Instinct** | **81** | Strong *(Pre-Customer Gap)* | Sharp YC W27 wedge convergence (**Account Success + TAM lens** — 33 views, 36 bindings, *"pull requests for account work"*); **210** product/UX/GTM sessions (`41.1%`); strict corporate (`spinemarketing`) vs. product (`apps/marketing`) boundary; honest UI state banners (`not connected / unavailable / restricted / stale / missing`) & explicit North Star metrics per workbench. | **Meta-tooling gravity:** `64.4%` (`329/511`) of sessions touch agent tooling, continuity, MCP, or orchestration (`187` substantive sessions in Agent Tooling & Continuity epics), while demonstrated live customer outcomes (`3–5` CSM/TAM design partners running real account jobs) remain the #1 open gap. |

---

## 3. Agent Fleet Composition & Multi-Agent Concurrency

A defining Paxel signature in this dataset is **heterogeneous fleet orchestration** — matching specialized agents to distinct phases (architecture/deep review, rapid UI prototyping, cloud PR automation, deterministic verification) and unifying them through a single continuity layer (`dev-spine-vault/iw-spine-memory`).

### 3.1 Full 15-Surface Inventory (`511` Sessions · `108,996` Messages · `36,965` Tool Calls)

| Agent Surface | Mode | Sessions | Share | Messages | Tool Calls | Avg Msgs / Session | Avg Tool Calls / Session | Primary Role Observed |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| **kiro-cli** | Local | 85 | 16.6% | 6,430 | 5,716 | 75.6 | 67.2 | Vault continuity, docs/marketing cleanup, desk automation |
| **codex** *(local + `memories_v2`)* | Local | 82 | 16.0% | 9,171 | 15,485 | 111.8 | **188.8** | Heavy contract assembly, CI/CD migrations, gap audits (`PR #794`) |
| **hermes** *(`state.db` + `memories`)* | Local | 65 | 12.7% | 5,097 | 2,459 | 78.4 | 37.8 | Auth/token signing verification, Govern/MCP connector diagnostics |
| **antigravity** | Local | 58 | 11.4% | **85,139** | —* | **1,467.9** | —* | Deep multi-thousand-turn codebase excavation, security/prod triage |
| **cloud-claude** | Cloud PR | 42 | 8.2% | — | — | — | — | Canonical repo consolidation (`PR #864–#890`), Neon migrations, ADRs |
| **cursor** *(`store.db` + 29 plans)* | Local | 39 | 7.6% | 1,608 | 12,093 | 41.2 | **310.1** | Highest tool-call density; auth cutovers, Goals v2 plans, closers |
| **cloud-cursor** | Cloud PR | 36 | 7.0% | — | — | — | — | Parallel PR execution across `spineworkspace-live` & `spinemarketing` |
| **lovable** *(`.lovable/` + bot)* | Hybrid | 28 | 5.5% | 443 | — | 15.8 | — | Account Success & Workbench UI iteration, L0–L6 journey audits |
| **cloud-v0** | Cloud PR | 13 | 2.5% | — | — | — | — | UI component generation & marketing/platform visual prototypes |
| **grok** *(CLI + App-Builder)* | Local | 13 | 2.5% | 443 | 551 | 34.1 | 42.4 | 400-screen catalog (`spineplatform`), UI/UX skills, fabric specs |
| **kiro-ide** | Local | 13 | 2.5% | 525 | 467 | 40.4 | 35.9 | IDE-scoped edits across `spineworkspace-live` & `iw-mcppool` |
| **opencode** | Local | 13 | 2.5% | 59 | — | 4.5 | — | Lightweight CLI/OmniRoute integration checks |
| **cloud-codex** | Cloud PR | 12 | 2.3% | — | — | — | — | Marketing & marketplace PR reviews/implementations |
| **claude** *(local JSONL + jobs)* | Local | 11 | 2.2% | 81 | 194 | 7.4 | 17.6 | Dev-MCP orchestration design, multi-provider routing setup |
| **cloud-kiro** | Cloud PR | 1 | 0.2% | — | — | — | — | Marketing PR automation |
| **Total Fleet** | **388 Local / 123 Cloud** | **511** | **100%** | **108,996** | **36,965** | **213.3** | **72.3** | **Done: 327 · In progress: 90 · Blocked: 21 · Trivial: 73** |

*\*Note: Antigravity's local store aggregates conversation turn events (`85,139` messages) without exporting separate tool-call counters; Cloud PR surfaces (`123` sessions) record PR-level outcomes rather than turn counts.*

### 3.2 Concurrency & Delegation Telemetry

- **Local vs. Cloud Delegation Ratio:** **75.9% Local (`388`)** / **24.1% Cloud Autonomous PRs (`123`)**.
- **Multi-Agent Day Rate:** **56.2%** (`45` of `80` active session days operated **≥2 distinct agent surfaces**; `22` days operated **≥3 distinct agents**).
- **Peak Concurrency Day:** **`2026-11-26`** — **6 distinct agent surfaces** active in one day (`antigravity`, `claude`, `cloud-claude`, `cloud-codex`, `cloud-cursor`, `grok`).
- **Peak Single-Day Session Volume:** **`2026-10-22`** — **55 sessions** (driven by the YC W27 audit + marketing/continuity sprint).
- **Same-Hour Parallelism:** **40 distinct clock-hour buckets** had ≥2 different agent surfaces active simultaneously; **103 clock-hour buckets** had ≥2 concurrent sessions.
- **Marathon Deep-Dive Sessions (Top Tool-Call & Turn Density):**
  - `codex` (`2026-11-11`, `gh-pr-checkout-794`): **12,273 tool calls** / `1,319` messages — *Platform Console Continuation & Integration Handoff*
  - `cursor` (`2026-10-08`, `spineworkspace-live`): **8,887 tool calls** / `1,110` messages — *Spine Workspace Closer*
  - `cursor` (`2026-10-05`, `Github`): **2,663 tool calls** / `338` messages — *CI/CD Migration*
  - `antigravity` (`2026-10-20`, `spineworkspace-live`): **45,305 message events** — *Codebase Deep Excavation Review*
  - `antigravity` (`2026-10-28`, `spineworkspace-live`): **10,933 message events** — *Production Deployment Blockage Investigation (post-PR #700)*

---

## 4. Temporal Patterns & Circadian Rhythm (`IST / UTC+05:30`)

### 4.1 Monthly Shipping Acceleration (`5,864` Commits · `511` Sessions)

```mermaid
xychart-beta
    title "Monthly Commit Velocity Across All 10 Workspace Repos (Dec 2025 - Nov 2026)"
    x-axis ["25-12", "26-02", "26-03", "26-04", "26-05", "26-06", "26-07", "26-08", "26-09", "26-10", "26-11"]
    y-axis "Commits" 0 --> 2000
    bar [11, 41, 259, 238, 164, 460, 503, 396, 712, 1818, 1262]
```

- **Inflection Point:** Commit velocity jumped **2.55×** from September (`712`) to October (`1,818` — YC W27 sprint + multi-agent cloud PR ramp) and sustained **1,262 commits** in November (`437` of `511` harvested sessions = **85.5%** occurred in Oct–Nov 2026 as fleet-wide harvesting came online).
- **Longest Unbroken Streak:** **59 consecutive days** with Git commits (`2026-09-09` → `2026-11-06`).

### 4.2 24-Hour IST Circadian Profile (Commits by Hour)

```mermaid
xychart-beta
    title "Git Commits by Hour of Day (IST, UTC+05:30)"
    x-axis ["00","01","02","03","04","05","06","07","08","09","10","11","12","13","14","15","16","17","18","19","20","21","22","23"]
    y-axis "Commits" 0 --> 400
    bar [169,123,152,158,230,171,138,137,216,233,202,306,271,298,297,241,295,365,283,375,357,309,252,286]
```

| Circadian Band (IST) | Commits | Commit Share | Sessions | Session Share | Behavioral Pattern |
| :--- | ---: | ---: | ---: | ---: | :--- |
| **Morning Ramp (`08:00–11:59`)** | 957 | 16.3% | 85 | 16.6% | Repo checks, triage, morning PR reviews |
| **Midday Build (`12:00–16:59`)** | 1,402 | 23.9% | **178** | **34.8%** | Peak interactive session launches (`16:00` = 46, `15:00` = 41, `13:00` = 40) |
| **Evening Surge (`17:00–21:59`)** | **1,689** | **28.8%** | 125 | 24.5% | Peak code landing & PR merges (`19:00` = 375, `17:00` = 365, `20:00` = 357) |
| **Night Owl (`22:00–04:59`)** | **1,370** | **23.4%** | **100** | **19.6%** | `23:00 IST` is the #2 busiest session hour (`45` sessions); `04:00 IST` commit burst (`230` commits) |
| **Rest Trough (`05:00–07:59`)** | 446 | 7.6% | 23 | 4.5% | Lowest interactive activity (`07:00 IST` = 1 session); mostly cloud/scheduled PR merges |

- **Day-of-Week Distribution:** **Thursday** leads both commits (`980` / `16.7%`) and sessions (`130` / `25.4%`), followed by **Tuesday** (`933` commits / `81` sessions). **Weekends carry full shipping load:** Saturday (`772` commits, `56` sessions) + Sunday (`746` commits, `69` sessions) = **25.9%** of all commits (`1,518`).

---

## 5. Git & Commit Exhaust (`10` Repositories · `5,864` Commits)

### 5.1 Repository Breakdown (`2025-11-27` → `2026-11-27`)

| Repository | Commits | Active Days | Files Touched | Insertions (+) | Deletions (−) | Span | Role in Ecosystem |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- | :--- |
| `spineworkspace-live` | **4,815** | 199 | 140,338 | +12,937,483 | −9,549,309 | Feb 12 – Nov 27 | Canonical monorepo (6 apps, 46 Workers, 62 packages, 1,041 tests) |
| `spinemarketing` | **518** | 35 | 6,785 | +307,762 | −234,086 | Dec 20 – Nov 17 | Spine InnovTech corporate site (Next.js 16 → CF Static Assets) |
| `account-success` | **305** | 14 | 3,796 | +341,295 | −285,531 | May 27 – Nov 24 | Lovable Account Success Workbench (YC wedge UI) |
| `archive-to-app-bridge-85` | **182** | 7 | 1,275 | +102,659 | −8,292 | Nov 02 – Nov 24 | Lovable Platform Workbench & L0–L6 Twin verification |
| `Integratewise-docs-wiki` | **27** | 8 | 3,759 | +517,654 | −51,174 | Aug 23 – Oct 03 | Legacy wiki / knowledge corpus |
| `spineplatform` | **8** | 2 | 8,184 | +1,365,417 | −960 | Nov 25 – Nov 26 | Grok App-Builder 400-screen + `FabricObject` spec export |
| `Spineworkspace-ui-wire` | **3** | 1 | 95 | +6,199 | −2 | Nov 26 | UI wireframe replacement repo |
| `spine-dev-mcp` | **3** | 1 | 21 | +5,760 | −756 | Nov 17 | Standalone dev-MCP scaffold (later consolidated into `services/dev-mcp`) |
| `Platform-ui-wireframe` | **2** | 1 | 1,882 | +237,431 | −1 | Nov 27 | Platform UI wireframe snapshot |
| `spine-mcp-registry-migration` | **1** | 1 | 2 | +527 | 0 | Nov 17 | MCP registry migration helper |
| **Total (10 Repos)** | **5,864** | **209** | **166,137** | **+15,822,187** | **−10,130,111** | **Net: +5,692,076** | *(Gross LOC includes lockfiles, generated catalogs & vendor imports)* |

### 5.2 Commit Discipline & Human/Agent Co-Authorship

- **Conventional Commit Mix:** `feat` **1,539** (`26.2%`) · `fix` **882** (`15.0%`) · `docs` **806** (`13.7%`) · `merge` **737** (`12.6%`) · `chore` **327** (`5.6%`) · `test` **132** (`2.3%`) · `refactor` **75** (`1.3%`) · `ci` **46** · `seo` **41** · `consolidate` **24** · `security` **19** · `other` **1,066**.
- **Engineering Rigor Ratio:** **950 merge commits**, **691 PR-linked commits**, **565 test/validate/audit/gate commits** (`9.6%`), **504 ADR/plan/spec/contract commits** (`8.6%`), and only **14 reverts** (`0.24%`).
- **Human vs. Agent Authorship Split:**
  - **Founder Direct Commits:** **3,721 commits (`63.5%`)**
  - **Autonomous Agent / Bot-Authored Commits:** **2,143 commits (`36.5%`)** — led by `v0 / v0agent` (`653`), `Cursor Agent` (`574`), `Lovable / gpt-engineer-app[bot]` (`434`), `Claude` (`222`), `Devin AI` (`101`), `Kiro Agent` (`76`), `vercel[bot]` (`46`), and `copilot-swe-agent[bot]` (`29`).
  - **Recorded AI `Co-authored-by` Trailers:** `Devin` (`313`), `Claude Opus/Fable` (`231`), `v0 / v0agent` (`189`), `Cursor` (`164`), `Mistral Vibe` (`38`).

---

## 6. Prompting, Steering & Decision Pattern Analysis

### 6.1 Prompt Granularity & Behavioral Signals (`472` sessions with recorded goals)

- **Bimodal Prompt Style:** Median initial goal is **63 words / 563 characters** (mean `49.3` words / `354.3` chars), while **28.6%** of sessions open with terse **≤8-word tactical prompts** (e.g., `"understand the current state"`, `"explore"`, `"add agy models to hermes"`, `"fixing config file error"`). You write dense constitutional briefs for greenfield/architectural work and razor-short directives for mid-flight steering.
- **Zero Fluff / Direct Imperative Tone:** Only `3` of `472` recorded goals (`0.6%`) contain filler politeness phrases — prompts are almost purely technical imperatives, file pointers, or continuation handoffs (`claude --teleport`, `codex://threads/...`).
- **Behavioral Signal Coverage Across All `511` Sessions:**
  - **Meta-Agent Tooling / MCP / Orchestration:** `329` sessions (**64.4%**)
  - **QA / Audit / Verification / Gates:** `225` sessions (**44.0%**)
  - **Product / UX / Workbench / GTM:** `210` sessions (**41.1%**)
  - **Security / Auth / Tenant Isolation / Governance:** `203` sessions (**39.7%**)
  - **Planning / Architecture / ADRs / Migrations:** `165` sessions (**32.3%**)
  - **Active Steering / Fixes / Rollbacks / Cutovers:** `128` sessions (**25.0%**)
  - **Failure / Blocker Triage (`401/403/502/P0/drift`):** `118` sessions (**23.1%**)

### 6.2 Epic Allocation Across Substantive Sessions (`438` substantive / `73` trivial)

| Epic Cluster | Substantive Sessions | Share of Substantive | Key Themes |
| :--- | ---: | ---: | :--- |
| **Agent Tooling, Continuity & Memory** | **189** | **43.2%** | `session-harvest.py`, `dev-mcp`, `iw-mcp`, OmniRoute, Hermes, multi-provider routing, 36+472 skills |
| **Platform Infra, Security & Auth** | **69** | **15.8%** | 6-app consolidation, Neon migrations `114`/`115`, RLS, Clerk/Descope/One Auth, `SEC-01..SEC-05`, external host gates |
| **Marketing Sites & Docs** | **81** | **18.5%** | `spinemarketing` vs `apps/marketing` separation, Mintlify docs, InnovLabs → Spine InnovTech rebrand |
| **Codebase Review & QA** | **49** | **11.2%** | Deep codebase excavation, contract parity (`137` ops), L0–L6 journey audits, marketplace PR reviews |
| **Platform, Workbench UI & Account Success** | **48** | **11.0%** | 10 Workbench Rules, Account Success wedge (`33` views), S026 Platform Home, External User Journey |
| **YC W27 Application** | **2** *(9 epic touches)* | **0.5%** | Fundamental audit, wedge lock, technical summary & draft application |

### 6.3 Signature Decision Patterns (Extracted from Cross-Agent Canon)

1. **Extend Before Forking:** Rejected parallel MCP server sprawl — consolidated 17 dev tools in `services/dev-mcp` + 5 planned lifecycle tools, keeping customer-runtime `services/hermes` strictly isolated.
2. **Separation of Planes (Locked Doctrine):** Kept OmniRoute strictly as a generic AI interaction fabric and Spine (`iw-mcp`) strictly as the governed business-context fabric (`Entity360`, `Work`, `Memory`, `Continuity`, `Govern`).
3. **Fail-Closed Evidence & Honest States:** Enforced the **10 Workbench Rules** (never collapse `Proposed → Approved → Handed over → In progress → Done → Verified`; ban synthetic placeholders; require `L5/L6` authenticated provider readback before claiming completion).
4. **Trust-Boundary Hygiene:** Kept `mcp.neon.tech` and `auth.spineworkspace.com` as separate trust authorities, required Spine-owned audit receipts beyond Composio logs, and strictly isolated `-test` and `-prod` Cloudflare D1/KV/R2 bindings.
5. **Deterministic Resilience:** When Cloudflare Workers AI hit its daily neuron cap (`3,030 / 3,000`), immediately built a deterministic local-extract fallback (`rule_summarize()`) so continuity harvesting never degrades silently (`251` Workers AI summaries + `260` deterministic local/rule summaries = `511/511` covered).

---

## 7. Diagnosed Bottlenecks & Highest-ROI Builder Shifts

> [!WARNING]
> **The #1 Pattern a YC Partner (or Paxel Reviewer) Will Flag Immediately:**
> Your engineering throughput (`5,864` commits, `1,041` test files, `99` ADRs, `15`-agent fleet) is top-1% solo-founder output — **but `43.2%` of your substantive sessions went into agent meta-tooling & continuity**, while live production endpoints, real-provider execution, and external CSM/TAM user runs remain open.

| Priority | Bottleneck Surfaced by Telemetry | Concrete Closure Action |
| :---: | :--- | :--- |
| **P0** | **Production Cutover & Live Customer Readback** (`docs/yc-w27/06` + `05` gap) | Close production host DNS/routing, wire Integration Management execution behind Govern (`SEC-01..SEC-05`), and run **1 real CSM/TAM account job end-to-end** with authenticated readback (`L5/L6`). |
| **P0** | **Neon Base Schema v1 Production Activation** (`PR #888` handoff) | Register `114_spine_field_definitions_legacy_081.sql` and `115_spine_tenant_context.sql` in `scripts/release/production-owner-schema.mjs` and create the non-owner Postgres role for `FORCE ROW LEVEL SECURITY`. |
| **P1** | **Unblock Open PRs & Clean Multi-File Worktree** (`#890`, `#887`, `spine-marketplace#2`) | Review/merge the 3 open PRs and commit/discard the current dirty files in `spineworkspace-live` so `main` stays the single source of truth. |
| **P1** | **14-Day Meta-Tooling Freeze** | Pause new agent plugins, skill sweeps, and harvester enhancements until `3–5` design partners are running weekly Account Success workflows; keep only the existing `session-harvest.py` cron + `dev-mcp` 5 lifecycle tools if needed for shipping. |
| **P2** | **Resolve Recurring Harness Friction (`21` Blocked Sessions)** | Keep `~/.hermes` caches/sockets outside Dropbox sync, standardize Infisical token refresh for Cloudflare AI Gateway (`AI Gateway Run`), and document exact local repo paths for version diffs. |

---

## 8. Running Official YC Paxel Alongside This Report

Because YC Startup School / YC Applications verify an official **Paxel token** minted by `paxel.ycombinator.com`, here is the exact split:

| Capability | Official YC Paxel Uploader | This Full-Fleet Paxel Report |
| :--- | :--- | :--- |
| **Signed YC Application Token** | Yes (minted on `paxel.ycombinator.com`) | No (local analytical artifact) |
| **Claude Code + Codex Sessions** | Yes (`93` local sessions = **18.2%** of fleet) | Yes (100% included) |
| **Hermes, Antigravity, Kiro, Grok, Lovable, v0, Cloud PRs** | Not ingested (**74.2%–81.8% blind spot**) | **Yes — all 15 surfaces (`511` sessions)** |
| **Git Commit Exhaust Across Repos** | Yes (local git metadata & `numstat`) | **Yes — all 10 repos (`5,864` commits)** |
| **Data Leaves Machine?** | Scrubbed summaries/metadata uploaded to YC | **0 bytes uploaded** (100% local, `0` secrets) |

### To Also Mint an Official YC Paxel Token (Optional, Run on Main Mac)

1. Check regional availability first (returns `204` if available, `451` if geo-blocked):
   ```sh
   curl -sS -o /dev/null -w '%{http_code}\n' https://paxel.ycombinator.com/geo_availability
   ```
2. Run the official uploader across all local repos (captures local Claude Code + Codex sessions + Git commit exhaust across your workspace):
   ```sh
   curl -fsSL https://paxel.ycombinator.com/upload.sh | bash -s -- --all
   ```
3. *(Optional, for remote dev boxes only — never run `setup` on your main Mac)*: Follow your installed `paxel-remote-setup` skill (`~/.agents/skills/paxel-remote-setup/SKILL.md`) to capture remote box Claude/Codex turns into a private `<login>/paxel-transcripts` repo.

---

*Generated locally on `2026-11-27` from `~/dev-spine-vault/iw-spine-memory/state/session-harvest.json` (`511` sessions), `state/summaries/*.json` (`511` summaries), `artifacts/consolidated-agent-learnings-2026-11-27.md`, and live Git `numstat` exhaust across all 10 repositories in `~/Github`. Zero raw source code or credentials included.*
