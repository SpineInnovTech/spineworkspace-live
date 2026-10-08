# UAT release closure — inspection snapshot (2026-10-06 IST)

**Inspector session:** Cursor agent takeover for TEST-lane / UAT-0 readiness.  
**Repo:** `SpineInnovLabs/spineworkspace-live`  
**Architecture:** locked per founder brief; no redesign performed in this session.

## Git / PR state

| Field | Value | Status |
| --- | --- | --- |
| `origin/main` SHA | `4b6bbc7885c3c8fb029758c6d1665ad6e47efbe9` | **VERIFIED** (`git fetch origin`) |
| Latest merge | PR #329 `feat/web-test-followups` | **VERIFIED** |
| Prior merges (same day) | #328 web-test-data-wiring, #327 web-cloudflare-test | **VERIFIED** (log) |
| Working tree | clean except untracked `Open-AutoGLM/`, `.chunk/validate-pool.json` | **VERIFIED** |
| Suggested closure branch | `remediation/uat-release-closure` | **NOT CREATED** (inspection-only this session) |

### Open PRs (UAT-0 gate evidence lanes)

| PR | Branch | Topic |
| --- | --- | --- |
| #312 | `evidence/uat0-gate2-worker-reclaim-provision` | Gate 2 worker reclaim |
| #313 | `evidence/uat0-gate3-runtime-ledger` | Gate 3 runtime revision ledger |
| #314 | `evidence/uat0-gate4-workspace-identity` | Gate 4 workspace identity — **BLOCKED** in title |
| #315 | `evidence/uat0-gate5-principals-access-path` | Gate 5 — **PARTIAL** |
| #317 | `evidence/uat0-host-discovery-access-path` | Host discovery — **MISSING** on test |
| #319 | `evidence/uat0-gate6-work-goal-spine` | Gate 6 Work/goal/KPI — **MISSING** |

## Exact build certification (A)

| Check | Result | Status |
| --- | --- | --- |
| Local `release_sha` scaffold | `4b6bbc7885c3c8fb029758c6d1665ad6e47efbe9` | **VERIFIED** (`p0-6-preflight-scaffold.mjs`) |
| `gateway-test` live version id | — | **BLOCKED** — Cloudflare API: "No access to the specified resource" (no authenticated deploy read in this session) |
| `spineworkspace-web-test` version | — | **NOT TESTED** (same API block) |
| `context-fetch-test` | Last walk evidence: `8b3cf339-c2ab-4176-90b1-0514d04a5d44` | **PARTIAL** — from `universal-entry-phase1.json`, not re-proven against `4b6bbc788` |
| `gateway-test` | Last walk evidence: `37e72d3e-2380-4279-b7e2-d98cf55e22ad` | **PARTIAL** — predates PR #329 merge; redeploy of exact main SHA **NOT VERIFIED** |
| `docs/operations/gateway-deployment-record.json` | All `sourceSha` / `artifactVersionId` null | **MISSING** — ledger not populated in repo |

**Conclusion:** Cannot certify "exact current main SHA is what is running on TEST" without Cloudflare deploy read + post-merge redeploy evidence.

## `release:check` (test lane)

| Service | Result |
| --- | --- |
| gateway | **VERIFIED** exit 0 |
| mcp-connector | **VERIFIED** exit 0 |
| intelligence | **VERIFIED** exit 0 |
| hermes | **VERIFIED** exit 0 |
| pipeline | **VERIFIED** exit 0 |

Manifest checks include: `gateway-test` naming, mcp-connector test/prod isolation, `context-fetch-test` ≠ prod context-fetch, gateway CONTEXT_FETCH binding isolation.

## Live browser authentication (B)

| Path | This session | Prior evidence |
| --- | --- | --- |
| Descope P3KIm test project | Config doc **VERIFIED** in repo (`docs/operations/descope-project-p3kim-setup.md`) | Bootstrap + Email OTP **VERIFIED** (2026-10-06 doc) |
| `DESCOPE_MANAGEMENT_KEY_TEST` in agent env | **unset** | — |
| Full browser signup/login walk on `4b6bbc788` | **NOT TESTED** | `docs/evidence/2026-10-06/universal-entry-phase1.md` — demo + fresh personas **PASS** on gateway `37e72d3e` |
| Google OAuth production credentials | **OPERATOR REQUIRED** (console) | Documented in Descope setup §4 |

## CORS / session security (C)

Probes against `https://gateway.test.spineworkspace.com/api/health`:

| Case | Method | `Access-Control-Allow-Origin` | `Access-Control-Allow-Credentials` | Status |
| --- | --- | --- | --- | --- |
| Allowed origin `https://account-success.test.spineworkspace.com` | OPTIONS | exact origin | `true` | **VERIFIED** |
| Foreign origin `https://evil.example` | OPTIONS | absent | absent | **VERIFIED** |

Authenticated GET/POST with session cookie **NOT TESTED** this session (no browser session minted).

Same-origin web → gateway session relay: **NOT TESTED** live; BFF pattern documented in `projection-profile-client.ts`.

## Public asset security (D)

| Check | Result | Status |
| --- | --- | --- |
| `apps/web/public-assets.guard.test.ts` | 3/3 pass | **VERIFIED** |
| LIVE `GET /docs`, `/docs/internal`, `/runbooks` on `account-success.test…` | HTTP 404 (Next app) | **VERIFIED** |
| LIVE `/operations` | 308 → `/workspace/work/operations/dashboard` (product route, not repo ops tree) | **VERIFIED** — not a static repo leak |

## Public 5xx error hygiene (E)

| Check | Result | Status |
| --- | --- | --- |
| `services/gateway/src/lib/safe-error.ts` + `internalErrorResponse` | Implemented | **VERIFIED** (code) |
| `services/gateway/src/safe-error.test.ts` | 3/3 pass | **VERIFIED** |
| LIVE induced 5xx body scan | **NOT TESTED** | — |

Expected envelope pattern exists in tests (no stack/file paths in JSON body).

## Domain-denial UX (F)

| Check | Result | Status |
| --- | --- | --- |
| Infinite "Resolving work views…" on 403 domain | Fixed for `profileState === "denied"` (PR #328 area) | **VERIFIED** (unit tests `ia-sidebar.test.tsx`) |
| Copy vs release spec ("You don't have access to this workspace domain" + domain/workspace/nav) | Current: "This domain isn't granted to your account…" | **PARTIAL** — no requested domain / workspace / Home link block in sidebar deny copy |

Gateway remains authoritative (`DOMAIN_NOT_PERMITTED` → 403).

## Degraded / empty Workbench states (G)

| Check | Result | Status |
| --- | --- | --- |
| Universal entry empty states (`new_workspace`, `unpopulated`, `next_actions`) | **VERIFIED** on prior live walk | **PARTIAL** for current main SHA |
| Ambiguous "Spine read unavailable" vs empty | **NOT RE-AUDITED** this session | — |

## Three personas (H)

Source: `docs/evidence/2026-10-06/universal-entry-phase1.json` (gateway `37e72d3e`, Descope P3KIm).

| Persona | Summary | Status (evidence age) |
| --- | --- | --- |
| **1 — Brand new user** | 13/13 PASS after gateway fix; onboard → `new_workspace` → Work create → context | **PARTIAL** — not re-run on `4b6bbc788` |
| **2 — Onboarded empty** | `newuser+…` 13/13 PASS, `unpopulated` | **PARTIAL** |
| **3 — Returning / demo owner** | `owner@demo-uat-acme.example` 11/11 PASS, resume, populated context | **PARTIAL** |

This session: **NOT TESTED** (no Descope test management key in agent environment).

## Multi-domain (I)

Prior walk included CZ/demo tenant 403 checks. Cross-domain host matrix (account-success vs technical-account-success vs sales/finance) on **current** SHA: **NOT TESTED** this session.

## Context fetch / C03 (J)

| Check | Result | Status |
| --- | --- | --- |
| Test assertion secret isolation | Documented `docs/evidence/2026-10-05/context-fetch-test-isolation.md` | **VERIFIED** (config intent) |
| Integration tests (sign/tamper/tenant) | `services/context-fetch/src/d1-context-fetch.integration.test.ts` | **VERIFIED** locally (not executed this session) |
| LIVE positive/negative C03 | **NOT TESTED** this session | — |

## Descope TEST convergence (K)

| Component | Config target (repo) | Live convergence |
| --- | --- | --- |
| gateway-test | `P3KImUawqbaEhUX8Ihoep2ojGTNt` | **PARTIAL** — wrangler + ops doc; not runtime-audited this session |
| mcp-connector-test | P3KIm in wrangler | **PARTIAL** |
| provider-management-mcp test | P3KIm in wrangler | **PARTIAL** (not deployed note in ops doc) |
| Web shell Descope project | Pages/build still prod-id path per ops doc | **PARTIAL** — test hosts may differ from CI web build |

Prod Descope: **not modified** (per scope).

## Host-first TEST (L)

Customer-Zero scoped host keys documented in `descope-project-p3kim-setup.md`. End-to-end host access-key → exchange → context: **NOT TESTED** this session.

## Work + context + control plane (M)

Golden loop (proposal → govern → Hermes → verify → reconcile): **PARTIAL** platform-wide; G32 Hermes→Pipeline promotion remains best-effort per founder brief — **not claimed closed**.

## P0.6 / UAT-0 freeze

| Gate | Status |
| --- | --- |
| Immutable UAT-0 freeze YAML | **NOT WRITTEN** (correct — prerequisites missing) |
| Runtime revision ledger complete | **BLOCKED** (API access + open Gate 3 PR) |
| All mandatory fields VERIFIED on one SHA | **NOT READY** |

## Remaining release blockers

1. **Deploy parity:** Prove TEST workers (especially `gateway-test`, `spineworkspace-web-test`) run artifacts built from `4b6bbc788`; redeploy if still on pre-#329 revisions.
2. **Cloudflare operator access:** Populate `gateway-deployment-record.json` / Gate 3 ledger via authenticated `wrangler versions list` or Versions API.
3. **Re-run three personas + multi-domain + C03 LIVE** on the certified SHA (Descope test OTP / seeded demo tenant script).
4. **Browser auth E2E** on TEST web shell with IronBee (signup/login → entry → Workbench).
5. **Open UAT gate PRs #312–#319** — merge or reconcile evidence; Gate 4 **BLOCKED**, Gate 6 **MISSING**.
6. **Domain-denial UX** — align copy/navigation with release spec (section F).
7. **Web Descope project alignment** for TEST hosts vs CI Pages build (ops doc §1).

## Production impact notes

- No production DNS, prod Descope, or prod Worker changes in this session.
- CORS live behavior observed on **test** gateway only.

## UAT-0 status

**NOT READY TO FREEZE**

## Exact next action

1. Operator: authenticate Cloudflare (`wrangler login` or `CLOUDFLARE_API_TOKEN` with Workers read/deploy), capture live version ids for `gateway-test`, `spineworkspace-web-test`, `context-fetch-test`, `integratewise-spine-test`, `pipeline-test`, `integratewise-hermes-test`; compare to CI/build from `4b6bbc788`; redeploy TEST web+gateway if mismatched.
2. Operator: export `DESCOPE_MANAGEMENT_KEY_TEST` into the walk environment (Infisical / `.envrc.local`), re-run `scripts/uat/dry-run-demo-tenant.ts` for `--persona demo` and `--persona new` against live gateway; append JSON to this evidence folder.
3. Engineering: use branch `remediation/uat-release-closure` for evidence + ledger updates only until operator proofs land — no feature work.

---

## Founder disposition (2026-10-06) — certification phase

The remaining work is **operator/runtime proof**, not core implementation.

| Area | Approx. completion (founder assessment) |
| --- | ---: |
| Architecture | 97–98% |
| Core codebase | 93–95% |
| Universal entry / Workbench | 92–94% |
| Test-lane wiring | 90–92% |
| Web/domain shell | 90% |
| Security code closure | 90–95% |
| Runtime/UAT proof | 75–80% |
| Production readiness | 80–82% |
| **Overall** | **~88–90%** |

Closure sequence (single SHA):

```text
prove one exact SHA
→ prove one exact deployed runtime
→ prove identity/browser sessions
→ prove C03
→ prove personas
→ prove runtime ledger
→ close UAT gates
→ freeze UAT-0
```

**Do not pin UAT-0 yet.**

### UAT gate control state (must stay honest)

| Gate | Status |
| --- | --- |
| Gate 1 | **UNPINNED** |
| Gate 2 | **PARTIAL** — runtime proof pending |
| Gate 3 | **PARTIAL** — runtime ledger incomplete |
| Gate 4 | **BLOCKED** |
| Gate 5 | **PARTIAL** |
| Gate 6 | **MISSING** |
| C03 | **NOT LIVE-PROVEN** on current SHA |

Open evidence PRs (do not merge to “greenwash”): **#312, #313, #314, #315, #317, #319**.

When all gates + C03 resolve on **one deployed SHA**: pin release SHA → immutable UAT-0 freeze → golden journey.

---

## Operator certification pass (next agent — no new features)

Priority order:

1. **Cloudflare** — `wrangler versions list` (or Versions API) for: `spineworkspace-web-test`, `gateway-test`, `context-fetch-test`, `spineworkspace-spine-test`, `pipeline-test`, `integratewise-hermes-test`. Redeploy TEST from `4b6bbc788` if any worker is not that build.
2. **Runtime ledger** — populate `docs/operations/gateway-deployment-record.json` with Worker version IDs + `sourceSha` (test env).
3. **Descope** — `DESCOPE_MANAGEMENT_KEY_TEST` + mint `UAT_BEARER` (test-user OTP via `scripts/descope/bootstrap-project.ts --verify` pattern); rerun personas: brand-new, onboarded empty, returning demo owner.
4. **Live C03** — positive signed context fetch; negative: tampered assertion, wrong principal, foreign tenant, foreign Work.
5. **Browser-native auth** — signup/login → entry → onboarding/resume → Workbench → Work create → Context Assembly (IronBee on TEST hosts).
6. **Commit durable evidence** on `remediation/uat-release-closure` (this file + run JSON artifacts).
7. **Reevaluate Gates 2–6** — merge evidence PRs only when status is accurate and disposition is clear.

### Operator blockers observed (follow-up session)

| Blocker | Detail |
| --- | --- |
| Cloudflare API token | `CLOUDFLARE_API_TOKEN` present; `wrangler whoami` OK; **Workers Scripts versions list** returns “No access to the specified resource” for all TEST workers (token lacks account/worker read scope or wrong account `a1bbbb12…`). |
| Descope | `.envrc.local` has management key material; **`DESCOPE_MANAGEMENT_KEY_TEST` not exported** in agent shell — persona dry-run needs `UAT_BEARER` (Descope test-user session). |
| Cloudflare MCP | Interactive auth unavailable in cloud agent; use desktop IDE or scoped API token. |

### Branch / durability

- Evidence branch: `remediation/uat-release-closure` (cut from synced `dev` after `main` @ `4b6bbc788`).
- Local commit: `d87bd10f1` — **not on GitHub yet** (push → PR to `dev` after operator proofs appended, or push early for doc durability only).
- Remote `main` verified: `4b6bbc7885c3c8fb029758c6d1665ad6e47efbe9` (PR #329 merged).

### Phase disposition (locked)

```text
Architecture work        CLOSED for this phase
Feature expansion        STOPPED
Certification closure    ACTIVE
UAT-0 freeze             NOT READY
Release SHA              UNPINNED
```

**Do not** merge gate PRs #312–#319 to “clean the queue” while they accurately record BLOCKED / PARTIAL / MISSING.

**Do not** pin `4b6bbc788` until TEST runtime is proven to be that build **and** persona + C03 + browser proofs rerun on it.

### Certification checkpoint (freeze gate)

> All TEST runtimes identified, same release SHA confirmed, persona walks rerun, C03 live-proven, runtime ledger complete.

### Operator attempt log (2026-10-06 follow-up)

| Step | Result |
| --- | --- |
| Cloudflare `wrangler versions list` (TEST workers) | **BLOCKED** — API token lacks Workers Scripts read on account `a1bbbb12…` |
| Descope `--verify` for P3KIm + `owner@demo-uat-acme.example` | **BLOCKED** — `.envrc.local` management key returns `401 E111004` for P3KIm; need **`DESCOPE_MANAGEMENT_KEY_TEST`** (Infisical / operator vault), not legacy P3HJ key |
| Persona / C03 / browser walks | **NOT RUN** — blocked on above |

### URL estate — marketing vs Workbench hostname collision (2026-10-06)

| Change | Status |
| --- | --- |
| Removed `sales.*` (and other work-domain) → `/solutions/*` rewrites from `apps/marketing/middleware.ts` | **VERIFIED** (code + `middleware.test.ts`) |
| Public solutions canonical at `spineworkspace.com/solutions/*` only | **VERIFIED** (existing routes; middleware no longer hijacks work hosts) |
| Apex `/login`, `/signup` → `302` to `auth.spineworkspace.com` | **VERIFIED** (`middleware.test.ts`) |
| Work projection labels on marketing worker → `404` (misroute guard) | **VERIFIED** |
| Deploy / DNS: work subdomains must target Workbench worker, not marketing | **NOT VERIFIED** (operator) |

### Main merge — closure + URL estate (2026-10-06)

| Field | Value | Status |
| --- | --- | --- |
| PR | #330 `remediation/uat-release-closure` → `main` | **MERGED** |
| `origin/main` merge SHA | `58e3cb394ffadf61edf019dc60e26367375fd5e2` | **VERIFIED** (post-merge `git pull --ff-only`) |
| Prior `main` | `4b6bbc7885c3c8fb029758c6d1665ad6e47efbe9` | superseded for certification ancestry |
| Certification branch | `remediation/uat-certification` (from merged `main`) | **ACTIVE** |
| UAT-0 pin | — | **UNPINNED** (unchanged) |
| Gate PRs #312–#319 disposition | — | **UNCHANGED** (no greenwash) |

**Certification candidate SHA:** `58e3cb394ffadf61edf019dc60e26367375fd5e2` — sole ancestry anchor for the next operator proof cycle (runtime ledger, Descope TEST, personas, C03, browser) before any UAT-0 freeze.

### Combined GitHub status disposition — `58e3cb394` (2026-10-06)

| Check class | Representative contexts | Disposition | Release relevance |
| --- | --- | --- | --- |
| Vercel (many) | `integratewise-live*`, `spineworkspace`, `marketing`, `web`, … | **LEGACY / NON-RELEASE** — Hobby/private-org deploy blocked, account blocked, or author lacks project access | Not the Cloudflare TEST certification path |
| Netlify (integratewise*, rococo-*) | Header/pages/redirect rules | **LEGACY / NON-RELEASE** — stale Netlify projects on private repo | Not the Cloudflare TEST certification path |
| GitBook | `spineworkspace.gitbook.io` | **SUCCESS** | Docs preview only |
| `ci/circleci: gate` | Workflow `8be8e799…`, job `bd1c11b3…` | **PRE-EXISTING CI DEBT** (see below) | Monorepo build gate; **not introduced by PR #330** |

**CircleCI `gate` failure (classified):**

- **Failed step:** `Build all except known-red (hard gate)` (step 109).
- **Root cause:** `@spineworkspace/capability` build — `src/catalog.ts(264,7): error TS2322: Type '"record"' is not assignable to type 'EffectOperation'`.
- **Repro on `58e3cb394` locally:** same failure (`pnpm exec turbo build` with gate filters).
- **PR #330 scope:** marketing middleware + evidence only; **`@spineworkspace/marketing` build passes** on this SHA (CircleCI reached marketing build step; failure was capability).
- **Verdict:** Red combined status on `main` is **real for CircleCI gate** but **orthogonal to UAT-0 Cloudflare runtime certification** until org policy equates “green main” with freeze. Track capability TS fix separately; do **not** treat Vercel red as release blockers.

**Certification posture (unchanged):**

```text
CODE BASELINE              58e3cb394 (merged)
URL ESTATE                 code-correct on main
CERT BRANCH                evidence-only delta over main
CIRCLECI GATE              pre-existing capability build (documented)
VERCEL/NETLIFY             legacy — non-release for CF UAT
CF WORKER VERSION READ     BLOCKED (Workers Scripts API — no access)
RUNTIME LEDGER             empty
UAT-0                      UNPINNED
Gates #312–#319            unchanged
```

### Operator attempt — Cloudflare versions (2026-10-06, certification branch)

| Worker | `wrangler versions list` | Status |
| --- | --- | --- |
| `gateway-test` | No access to the specified resource | **BLOCKED** |
| `spineworkspace-web-test` | same | **BLOCKED** |
| `context-fetch-test` | same | **BLOCKED** |
| `pipeline-test` | same | **BLOCKED** |
| `spineworkspace-hermes-test` | same | **BLOCKED** |

Account id in error: `a1bbbb12a32cdbb68dd170b09fe8b5f3`. Need token/credentials with **Workers Scripts Read** (and deploy for align-to-`58e3cb394`) before ledger population or SHA match proof.
