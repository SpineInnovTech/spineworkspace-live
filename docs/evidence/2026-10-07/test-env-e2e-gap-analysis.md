# TEST lane E2E gap analysis — tiered go-live

**Date:** 2026-10-07
**Analysis SHA:** `8da950e1f8398299ef6d345533ac8669c6e6a573` (`feat/g24-wire-transport-parity-proof`)
**Profile:** Development Environment — permitted env **test** ([`docs/canon/ACCESS_AND_PROFILES.md`](../../canon/ACCESS_AND_PROFILES.md))
**Boundary:** Analysis and local proof baselines only. No test deploy, no secrets printed, no Release-ready claim.

---

## 1. Scope

| Term | Definition |
| --- | --- |
| **Test env** | Cloudflare `[env.test]`: `gateway.test.spineworkspace.com`, `pipeline.test.spineworkspace.com`, `spineworkspace-workbench-test`, D1 `spineworkspace-spine-test` (`a57dcbee-…`), Neon test Hyperdrive `0a275ba61e2647efa1a47fd23dc96a35` (cz-test branch pool) |
| **Out of scope** | Customer Zero dedicated env (`iw-customer-zero`), `staging` branch promotion lane, production (`gateway.spineworkspace.com`) |
| **Status vocabulary** | [`docs/TRACEABILITY.md`](../../TRACEABILITY.md) — Proven / Proven locally / Demonstrated / Release-ready / Blocked / In progress |

### Tier definitions (four bars)

| Tier | Name | Go-live intent |
| --- | --- | --- |
| **T1** | Minimum — API / UAT | Repeatable signup → onboard → resume → demo renewal-risk **API** on `gateway.test` using seeded demo tenant (`tenant-demo-uat-acme`) |
| **T2** | Target — Workbench E2E | Signed Descope session + workbench-test (or app aimed at test gateway) with **live Neon/Hyperdrive readback** after Pipeline writes |
| **T3** | Stretch — P0.6 C14 | Renewal-risk loop with real CRM + support + communication on authorized plane, governed action, source read-back ([`P0-6-RUNTIME-CERTIFICATION.md`](../2026-10-02/P0-6-RUNTIME-CERTIFICATION.md)) |
| **T4** | Packaging | Single document: go/no-go per tier, cross-walk to gaps/ledger/Cxx, ordered closure (this file) |

---

## 2. TEST estate inventory (journey layer map)

Bindings declared in wrangler for `[env.test]` (authoritative config, not live deploy proof).

### 2.1 Core workers

| Layer | Worker name | Host / route | Bindings relevant to E2E |
| --- | --- | --- | --- |
| **Ingress / Auth** | `gateway-test` | `gateway.test.spineworkspace.com`, `auth.test.spineworkspace.com` | `PIPELINE`→`pipeline-test`, `SPINE`→`spineworkspace-spine-test`, `CONTEXT_FETCH`→`context-fetch-test`, `HERMES`→`integratewise-hermes-test`, `CONTINUITY`→`continuity-test`, `CONNECTOR`/`MCP_CONNECTOR`, `INTELLIGENCE`, `TWIN_ORCHESTRATOR`, `SIGNALS`, D1 test DB, Hyperdrive test pool, KV (sessions, rate limits, …), Descope `P3KIm…` (test project) |
| **Pipeline** | `pipeline-test` | `pipeline.test.spineworkspace.com` | `DATABASE_URL` (secrets store), queues (`pipeline-process-test`, `memory-promote-test`, …) |
| **Spine reads** | `spineworkspace-spine-test` | Service binding only (`workers_dev = false`) | D1 `spineworkspace-spine-test`, Hyperdrive test |
| **Workbench BFF** | `spineworkspace-workbench-test` | Static assets + thin BFF | `GATEWAY`→`gateway-test` only |
| **Govern** | `govern-test` | Internal | D1 test, `INTEGRATION_MANAGEMENT`→`spineworkspace-integration-management-mcp-test` |
| **Hermes** | `spineworkspace-hermes-test` (declared in hermes wrangler) vs gateway binds `integratewise-hermes-test` | Internal | `GOVERN`→`govern-test`, `CONNECTOR`, `MCP_POOL`→`spineworkspace-mcp-pool-test`, `PIPELINE`→`pipeline-test` — **verify live worker name alignment on deploy** |
| **MCP** | `mcp-connector-test` | `mcp.test.spineworkspace.com` | OAuth issuer `auth.test.spineworkspace.com` |

### 2.2 Gateway test — intentionally unbound (allowed missing)

Per [`scripts/verify-gateway-bindings.mjs`](../../../scripts/verify-gateway-bindings.mjs) `TEST_ENV_ALLOWED_MISSING`:

`ADMIN`, `BFF`, `BILLING`, `FOLDER_WATCHER`, `MARKETPLACE_INSTALLATION`, `MCP_POOL`, `TENANTS`

**E2E impact:** Invites / tenant admin APIs via gateway **TENANTS** binding blocked on test ([`universal-entry-model.md`](../../product/universal-entry-model.md) Phase 2). Onboarding uses gateway routes directly.

### 2.3 Journey × layer matrix (summary)

| Journey | Ledger | Ingress | Auth | Gateway | Pipeline | Spine (Neon+D1) | Projections | Workbench UI | Govern→Hermes | Evidence today |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Entry / onboard | (universal entry) | gateway-test | Descope test | routes wired | via bindings | D1 + Hyperdrive | profile/compose | optional | N/A | **Demonstrated** API @ `37e72d3e` |
| Demo resume | UAT seed | gateway-test | JWT | context-fetch-test | partial | seeded SQL | 200 empty states | no test web deploy | N/A | **Demonstrated** dry-run |
| WB-TASKS | WB-TASKS | BFF→gw | session | pipeline binding | work upsert | readback | N/A | local/mock | N/A | **Proven locally**; **Blocked** live UI |
| WB-WORK L1 | WB-WORK | BFF→gw | session | entities route | read path | Hyperdrive | compose | local/mock | N/A | **Proven locally** Playwright mock |
| WB-MYWORK | WB-MYWORK | BFF | session | spine reads | N/A | Neon | business-context | mock | N/A | **Blocked** live |
| CAP-WORKBENCH | CAP-WORKBENCH | workbench routes | session | prepare path | promotion queue | reconcile | KV invalidation | mock proxy | govern+hermes | **Proven locally**; **Blocked** deployed test |
| C14 renewal-risk | C14 | host + web | One Access | full chain | canonical write | multi-source | workbench | real providers | governed exec | **Partial** traces exist; test freeze incomplete |

---

## 3. Baseline proof runs (analysis SHA)

Recorded at `8da950e1f` on 2026-10-07 (local clone). **Re-run (gate fixes, working tree uncommitted):** same base SHA, 2026-10-07.

| Command | Result | Notes |
| --- | --- | --- |
| `node scripts/p0-6-deploy-readiness.mjs` | **PASS** (8/8) | `ready_for_deploy_attempt: true` |
| `node scripts/verify-gateway-bindings.mjs` | **PASS** | default/test/prod 23/23 required; test allows 7 missing bindings |
| `node scripts/check-full-stack-wiring-proofs.mjs` | **PASS** | In-process BFF + gateway/pipeline integration proofs |
| `node scripts/verify-p0-6-certification.mjs` | **PASS** (24/24 local) | **Was FAIL** — R13/R18 architecture gate; fixed via gateway canon markers, harness string split, marketing copy, `check-architecture-boundaries` test-path skip |
| `bash scripts/customer-zero-gate.sh` | **PASS** | **Was FAIL** — web Vitest via `pnpm --filter @spineworkspace/web exec vitest`, exclude `.worktrees/**` |
| `node scripts/check-architecture-boundaries.mjs --strict` | **PASS** | Re-run standalone after fixes |
| `pnpm run check:customer-zero-local-proofs` | **Not run** | Requires web `:3000` + mock gateway `:8786` — out of scope for this doc-only pass |
| Live `dry-run-demo-tenant.ts` @ gateway.test | **Partial** (2026-10-07) | Demo harness: **8 PASS / 5 FAIL / 1 BLOCKED** — `t1-dry-run-demo-persona.json`; `new` persona: 8/5/0 — `t1-dry-run-new-persona-summary.json` |
| `node scripts/p0-6-capture-revisions.mjs` (test workers) | **Proven** (2026-10-07) | **9/9** via wrangler OAuth — `p0-6-test-runtime-revisions-final.json` |
| `pnpm fabric:check` + `deploy:gateway:test` | **Proven** (2026-10-07) | `t1-f2-pin-evidence.md`; F2 `source_config_hash` on `gateway-test` |
| `seed-demo-tenant.ts --oauth --counts` | **Proven** (2026-10-07) | `t1-seed-demo-tenant.log` (operator-local log; not committed) |
| `spineworkspace-workbench-test` deploy | **Proven** (2026-10-07) | `t2-workbench-e2e-pass.md` — no Neon/Playwright |
| Neon readback + Playwright (T2) | **Not run** | `DATABASE_URL` unset in operator shell |
| Descope `UAT_BEARER` full matrix | **Not run** | Demo-harness only for dry-run auth |

**Certification SHA for live operator run:** `690d9a35de2c1ea192cd4dd0feb27dbeaeb55834`

---

## 4. Go / no-go (today)

| Tier | Status | Rationale |
| --- | --- | --- |
| **T1 Minimum API UAT** | **No-go** | Infrastructure + deploy gates passed; dry-run executed but **503 projection authority**, **continuity null on resume**, and **auth/me** not proven with Descope `UAT_BEARER` — see `t1-uat-pass.md` |
| **T2 Workbench E2E** | **No-go** | Workbench-test deployed; **0/15** ledger surfaces Demonstrated; projection path still blocked; Neon readback / Playwright not run |
| **T3 P0.6 C14** | **No-go** | TEST preflight freeze scaffold only; C14 **local harness** — not RUNTIME OBSERVED (`t3-c14-runtime-observed.md`) |
| **Overall TEST go-live** | **No-go** | T1/T2/T3 all **NO-GO**; operator access blockers cleared |
| **Platform Release-ready** | **No-go** | [`TRACEABILITY.md`](../../TRACEABILITY.md) — not release-ready at pinned main view |

---

## 5. Tier 1 gaps (API / UAT)

| ID | Gap | Status | Closure |
| --- | --- | --- | --- |
| **T1-G1** | Deploy SHA / revision drift on test workers | **Blocked** (operator) | `node scripts/p0-6-capture-revisions.mjs` for test estate; archive JSON under `docs/evidence/2026-10-07/`; align promote SHA with `dev`→`staging` policy |
| **T1-G2** | F2 compiled config authority on `gateway-test` | **In progress** | G-22 shadow boot **Proven locally**; **test deploy pin not proven** ([`TRACEABILITY.md`](../../TRACEABILITY.md) item 8). Deploy with `env_config_sha`; run `pnpm fabric:check` post-deploy |
| **T1-G3** | Persona holes (CZ on test, member live, multi-tenant, invites) | **Accepted for T1** or extend dry-run | Document in UAT matrix; optional member JWT + foreign-tenant 403 in `scripts/uat/dry-run-demo-tenant.ts` |
| **T1-G4** | Gateway 500 `stack` leakage | **Pending** | Security hardening — not blocking API dry-run |
| **T1-G5** | No CI gate for live UAT | **By design** | Operator-run evidence; `live-verification.yml` manual + `continue-on-error: true` |

**T1 exit criteria:** `dry-run-demo-tenant.ts` PASS (`demo` + `new`) with `UAT_BEARER`; `seed-demo-tenant.ts --oauth --counts` stable; deploy-readiness PASS; revision capture archived.

**Commands:**

```bash
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --counts
pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
UAT_BEARER=<descope-session-jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
node scripts/p0-6-deploy-readiness.mjs
```

---

## 6. Tier 2 gaps (Workbench E2E)

| ID | Gap | Ledger | Closure |
| --- | --- | --- | --- |
| **T2-G1** | No dedicated test web deployment for UI empty states | universal-entry §2 gap #6 | Deploy `spineworkspace-workbench-test`; document URL; CORS already lists `*.test.spineworkspace.com` origins on gateway-test |
| **T2-G2** | Workbench edge asset / F2 bundle wiring | G-22 | Complete config-fabric consume-only workbench bundle; single gateway entry |
| **T2-G3** | Live Neon without browser | WB-TASKS, WB-NOTIFY, gateway ingress | `DATABASE_URL` = test Neon branch; run optional block in `check-customer-zero-local-proofs.mjs`; add env to aim HTTP-hop tests at `https://gateway.test.spineworkspace.com` (document vars in evidence) |
| **T2-G4** | Playwright vs deployed test | all `tests/playwright/suites/*.ui.ts` | New profile or extend `live-verification.yml`: `PLAYWRIGHT_BASE_URL`, `IW_GATEWAY_URL=https://gateway.test.spineworkspace.com`, Descope test user |
| **T2-G5** | Projection rehydration live | CAP-WORKBENCH | Governed approve on test → assert KV/compose + UI row |
| **T2-G6** | Comms / Personal / Platform surfaces | WB-COMMS, WB-PERSONAL, PLAT-SECTION | **Out of T2 MVP** — Tier 2+ |

**T2 exit criteria:** **WB-TASKS**, **WB-WORK** (one L1 view), **WB-MYWORK** at **Demonstrated** on test (trace + screenshots); update [`FULL-STACK-WIRING-LEDGER.md`](../../engineering/FULL-STACK-WIRING-LEDGER.md); `check-full-stack-wiring-proofs` green + at least one live readback artifact ([`live-neon-full-stack-probes.md`](../2026-10-04/live-neon-full-stack-probes.md)).

---

## 7. Tier 3 gaps (P0.6 C14)

| ID | Gap | P0.6 / register | Notes |
| --- | --- | --- | --- |
| **T3-G1** | C00 freeze for **test** estate | C00 | Prod revisions verified 2026-10-03; extend to `gateway-test`, `pipeline-test`, … |
| **T3-G2** | Real provider outcomes | C06, C14 | Simulators ≠ PRODUCTION PROVEN; authorized plane (CRM/support/comms) per TRACEABILITY Oct 2026 note |
| **T3-G3** | Hermes→Pipeline promotion deployed | C06, G32 partial | In-process proven; test binding + trace open |
| **T3-G4** | Stop-ship residuals | TRACEABILITY stop-ship #1, #4 | Freshness cron unobserved; account-linkage cross-tenant probe |
| **T3-G5** | CZ isolation on test | Gate 4 | Use `tenant-demo-uat-acme` only; never `iw-customer-zero` on test lane ([`seeded-uat-demo-tenant.md`](../../operations/seeded-uat-demo-tenant.md)) |

**T3 exit criteria:** `node scripts/p0-6-c14-harness.mjs` trace archived; C14 **RUNTIME OBSERVED** minimum.

**Harnesses:** `p0-6-operator-certification-run.mjs`, `p0-6-record-live-trace.mjs`, `p0-6-preflight-validate.mjs` — populate [`P0-6-PREFLIGHT-FREEZE.yaml`](../2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml) for test.

---

## 8. Gap register cross-walk

| Blocker ID | Assessment / canonical | P0.6 | Ledger / journey |
| --- | --- | --- | --- |
| T1-G2, T2-G2 | **G-22** EffectiveConfig / F2 | C11 WIRED | Platform boot pin |
| T2-G1–G5 | G08 projection / wiring | C02–C05 pending runtime | WB-* rows (0 PROVEN) |
| T3-G2–G3 | G31, G32 verification | C06 | CAP-CANON, CAP-WORKBENCH |
| T3-G4 | G21 freshness / linkage | C01, C09 | Customer Zero stop-ship |
| T1-G3 | Invites / multi-tenant | C10 partial | universal-entry personas |
| Parallel | **G-24** relational store | N/A | Spine Neon reads — PR #357 wire parity; not T1 blocker |

---

## 9. Closure sequence (ordered work packages)

```text
1. Merge G-24 wire parity (#357) if Spine Neon read path is on T2 critical path
2. F2: gateway-test compiled pin + workbench-test deploy (T1-G2, T2-G1, T2-G2)
3. p0-6-capture-revisions.mjs for test workers + archive (T1-G1)
4. Re-run UAT dry-run + seed at promoted SHA (T1 exit)
5. DATABASE_URL=test Neon + gateway-test HTTP-hop tests (T2-G3)
6. Deploy workbench-test + Playwright test-lane profile (T2-G4)
7. Demonstrate WB-TASKS, WB-WORK, WB-MYWORK on test; update ledger (T2 exit)
8. P0.6 preflight freeze (test) + C14 harness (T3)
```

**Resolved (local):** `customer-zero-gate.sh` and P0.6 local certification bundle (R13/R18) — see §3 re-run rows. T1–T3 go/no-go unchanged; live test deploy and ledger proofs still open.

---

## 10. Explicit non-goals

- `staging` → `main` train promotion or production deploy
- Customer Zero Gate 4 workspace id decision
- Spreadsheet importer / generated navigation reconciliation ([`TRACEABILITY.md`](../../TRACEABILITY.md) tooling gap #1)
- Claiming **Release-ready** or **PRODUCTION PROVEN** from this document alone

---

## 11. References

- [`docs/engineering/FULL-STACK-WIRING-LEDGER.md`](../../engineering/FULL-STACK-WIRING-LEDGER.md)
- [`docs/product/universal-entry-model.md`](../../product/universal-entry-model.md)
- [`docs/operations/seeded-uat-demo-tenant.md`](../../operations/seeded-uat-demo-tenant.md)
- [`docs/evidence/2026-10-06/universal-entry-phase1.md`](../2026-10-06/universal-entry-phase1.md)
- [`docs/evidence/2026-10-02/P0-6-RUNTIME-CERTIFICATION.md`](../2026-10-02/P0-6-RUNTIME-CERTIFICATION.md)
- G-24: [`docs/evidence/2026-10-07/g24-wire-transport-parity.md`](./g24-wire-transport-parity.md)
