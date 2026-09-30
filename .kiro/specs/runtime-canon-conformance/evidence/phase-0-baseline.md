# Phase 0 Baseline — Static Conformance Evidence

**Requirements:** RCC-BASE-01, RCC-GATE-01, RCC-REPO-01
**Tasks:** 1.2, 1.3, 1.4, 1.5, 1.6
**Audited SHA:** `afd76e63b2e1bd91316a890e3b7243fe184659c4` · source-tree `b3067ad02a224c62d5bed67eb8d889e3eb35aba0`
**Environment:** none (static only — `CONFORMANCE_LIVE` unset, so no runtime evidence exists at this SHA)

---

## 1. Commands run

```bash
pnpm --filter @spineworkspace/conformance test        # static + authority + gates + ownership + canon scans
pnpm --filter @spineworkspace/conformance typecheck   # tsc --noEmit
```

## 2. Aggregate result

| | Count |
|---|---:|
| Passed | 40 |
| **Failed** | **14** |
| Skipped | 6 |
| Total | 60 |
| Test files | 3 failed · 2 passed · 1 skipped |

**14 failures are the Phase 0 baseline, not a broken build.** A conformance suite that passes before any boundary has been inspected would be measuring nothing. Each failure below is classified; four are new findings this phase produced.

## 3. Skipped checks — classified (RCC-BASE-01 AC4)

All 6 skips are `live.test.ts`, gated on `CONFORMANCE_LIVE=1`.

| Check | Classification | Why |
|---|---|---|
| INV-01 · family-named route contains only that family | **disabled** | Live probe; requires a reachable named environment. |
| INV-01 · no route resolves through a provider with no active connection | **disabled** | ” |
| INV-01 · no strict route carries a free-tier tail | **disabled** | ” |
| INV-04 · observed traffic shows no silent substitution | **disabled** | ” |
| INV-05 · no request exceeds the tool-surface byte budget | **disabled** | ” |
| INV-07 · credential redaction is enabled | **disabled** | ” |

**Skipped is not passed.** Every requirement whose verification method is `runtime-live probe` stays `UNVERIFIED`, consistent with the `BLOCKED` baseline in `release-evidence-manifest.md` §3.

## 4. Failures — classified

### 4a. Pre-existing, out of repair scope (10)

`static.test.ts` and the INV-* half of `authority.test.ts` scan **sibling repositories** via `src/lib/sources.ts` (`~/Github/spineworkspace-agent-platform`, `~/Github/spineworkspace-model-fabric`). Those repositories are present on this machine, so the checks executed and genuinely failed — but the offending source is **not in `spineworkspace-live`** and cannot be repaired at this SHA.

| Check | Owning repo |
|---|---|
| `authority` · no stop-ship invariant rests on an unverified citation | this repo — INV-01/02/03/06/07 cite `docs/canonical/ — controlling document not yet confirmed` |
| INV-02 · does not substitute an `auto/*` combo when the floor is unmet | agent-platform · `twin-local/src/router.ts` |
| INV-02 · reports whether the floor was satisfied | agent-platform · `router.ts` |
| INV-03 · does not admit models with empty capability metadata | agent-platform · `router.ts` |
| INV-08 · emits a route profile rather than a concrete model | agent-platform · `router.ts` |
| INV-06 · `router.ts` has no empty catch block | agent-platform · `router.ts` |
| INV-06 · `catalog.ts` has no empty catch block | agent-platform · `catalog.ts` |
| INV-06 · does not iterate the models.dev payload as an array | agent-platform · `catalog.ts` |
| INV-06 · uses declared capability fields | agent-platform · `catalog.ts` |
| INV-06 · uses the declared context limit | agent-platform · `catalog.ts` |

The `authority` failure is in-repo but is a **citation-provenance** gap on the pre-existing INV-01…08, not a behavioural one: five stop-ship invariants cite `"docs/canonical/ — controlling document not yet confirmed"`. Under the register's own rule this is blocking and must be resolved by locating each clause. **It is not resolved by this phase**, and is recorded as finding `F-000`. The twelve new gates do **not** inherit it — `gates.test.ts` proves each GATE quote is verbatim-present in its cited document (§5).

### 4b. New findings produced by this phase (4)

These are what the twelve canon scans were built to surface. Each is a conformance finding under the Repair Discipline, carried into the phase that owns the boundary. **The canon is not edited to accommodate any of them.**

| ID | Gate | Finding | Evidence | Owning phase |
|---|---|---|---|---|
| **F-001** | GATE-01 (stop-ship) | 4 SQL mutations of `canonical_*` tables outside `services/spine` | `services/pipeline/src/normalizer/identity-mapper.ts:293` (`INSERT INTO canonical_entities`), `services/pipeline/src/normalizer/normalize.ts:359,367` (`UPDATE/INSERT canonical_versions`), `services/pipeline/src/spine/index.ts:1609` (`INSERT INTO canonical_docs`) | Phase 3 (task 5.1) |
| **F-002** | GATE-08 (stop-ship) | 7 provider-prefixed fields in canonical schema contracts — the provider schema is shaping the canonical business model | `packages/spine-schema/src/account-base-schema.ts:17-19` (`salesforce_id`, `hubspot_id`, `zendesk_id`); `packages/spine-schema/src/operational-business-schema.ts:247,283,325,596` (`hubspot_id`, `hubspot_deal_id`, `hubspot_campaign_id`, `hubspot_contact_id`) | Phase 2 (task 4.2, RCC-NORM-01 AC3) |
| **F-003** | GATE-04 (stop-ship) | 39 literal model ids selected outside OmniRoute — a second routing surface | concentrated in `apps/web/lib/agents/agent-registry.ts` (`gemini-1.5-flash`, `claude-3-5-sonnet`, …) | Phase 5 (task 8.2/8.3) |
| **F-004** | GATE-11 (stop-ship) | `status: "completed"` set inside the Hermes orchestrator | `services/hermes/src/orchestrator.ts:88,140` | Phase 6 (task 9.5/9.6) |

### 4c. Scan-scope corrections made this phase

Three initial scans over-matched. Each was narrowed with the reason recorded in the test, not muted:

| Scan | Over-match | Correction |
|---|---|---|
| GATE-06 storage-shaped tool names | matched `services/conformance/src/invariants.ts` — the suite naming what it forbids | `services/conformance/` is now always excluded from repo scans (`lib/repo.ts`, `ALWAYS_EXCLUDED`) |
| GATE-09 UI→provider | matched `apps/web/app/api/connectors/[provider]/callback/route.ts:147`, a **server route** fetching provider userinfo during `CONSENT → BIND` | `apps/*/app/api/` excluded — a route handler is not the Workbench, and the discovery doctrine authorizes userinfo at bind time. *Whether that handler belongs in `apps/web` rather than `services/gateway` is carried to Phase 1 as a RCC-BIND-01 question (**F-005**, open).* |
| GATE-06 raw SQL from AI runtime | matched `services/mcp-connector` reads of its own `oauth_clients` / `oauth_refresh_tokens` / `agent_registry` | pattern narrowed to canonical/business tables. Auth plumbing is not business truth, and there is no Spine Tool for "is this refresh token revoked" |

## 5. What the gate framework itself now proves

`gates.test.ts` (15 assertions, all passing) and `ownership.test.ts` (7 assertions, all passing):

- `GATE-01…GATE-12` exist in canon order; `INV-01…INV-08` are all retained.
- **Every gate's canon quote is verbatim-present in its cited controlling document.** This is why the gates carry `authority: "verified"` while five INV-* do not: each quote was located in `.kiro/steering/spineworkspace-locked-canon.md` § *Running-code conformance gates*, not recalled.
- No gate cites an archived document; every cited document exists at this SHA.
- No stop-ship gate rests on an unverified citation.
- The three designed reuses are wired and not duplicated: **GATE-04→INV-08**, **GATE-07→INV-07**, **GATE-09→INV-02/INV-03** — asserted from both directions (`reuses` on the gate and the `GATE_REUSE` table) so the two cannot drift.
- Every ownership-matrix path exists at this SHA; every classified entry records why.
- Each canon scan's boundary root exists — a scan whose tree moved would return zero hits and read exactly like a pass, so that failure mode is asserted against directly.

## 6. Ownership matrix — the four `UNVERIFIED` rows resolved (task 1.2)

| Row | Was | Now | Resolution |
|---|---|---|---|
| Entity Resolution / Mapping Plane | `Code present: UNVERIFIED` | **PARTIAL** | Boundary confirmed: `services/pipeline/src/normalizer/identity-mapper.ts` (`generateSignature`, `calculateMatchConfidence`, `mergeEntities`) + `canonical/mapping-resolver.ts` (`MappingResolver`). PARTIAL: determinism not yet runtime-verified. |
| Spine Tools | `Code present: UNVERIFIED` | **PARTIAL** | **Not confirmed.** `services/context/src/index.ts` is 21 lines exposing one `resolveContextFrame()`; none of the canon's named business-semantic operations (`get_account_context`, `get_work_context`, `get_commitments`, …) are present there. The addressable tool surface must be located before RCC-TOOLS-01 can rise above `UNVERIFIED`. |
| Continuity Bridge vs. durable writer | `Code present: UNVERIFIED` | **PARTIAL** | Split confirmed: `services/continuity/src/continuity-assembler.ts` (`assembleContinuity`) federates; `packages/hermes-spine-memory/src/client.ts` (`CouchDbClient`) is the durable writer. Two open findings — see F-006, F-007. |
| IQ Hub assembly | `Code present: UNVERIFIED` | **DUPLICATE** | Located, but **split across two implementations**: `packages/context-contracts/src/entity360-formation.ts:132` (pure) and `services/pipeline/src/spine/entity360-assembler.ts:76` (async, storage-bound). One canonical responsibility, two owners → `DUPLICATE` finding **F-008** (RCC-REPO-01 AC3). The boundary is repaired to a single owner; it is not reassigned to match the code. |

Additional findings recorded from this inspection:

| ID | Finding | Evidence |
|---|---|---|
| **F-005** | Provider OAuth token exchange + userinfo lives in the Next.js app rather than the Gateway trust boundary | `apps/web/app/api/connectors/[provider]/callback/route.ts` |
| **F-006** | The durable continuity writer targets CouchDB; it must be shown to be a governed Spine region and not an independent authority (GATE-03) | `packages/hermes-spine-memory/src/client.ts` (`CouchDbClient`) |
| **F-007** | `services/continuity/src/continuity-assembler.ts:35` declares its own `ContinuityBundle` interface rather than the frozen `@spineworkspace/context-contracts` contract — context proliferation (RCC-CTX-01 AC3) | `services/continuity/src/continuity-assembler.ts` |
| **F-008** | `assembleEntity360` defined twice (see above) | `packages/context-contracts/src/entity360-formation.ts:132`, `services/pipeline/src/spine/entity360-assembler.ts:76` |

## 7. Typecheck

`pnpm --filter @spineworkspace/conformance typecheck` — **1 pre-existing error**, unrelated to this phase:

```text
src/live.test.ts(122,43): error TS2339: Property 'requestBody' does not exist on type '{}'.
```

Recorded as **F-009**. All files added this phase (`invariants.ts` extension, `ownership.ts`, `lib/repo.ts`, `static-canon.test.ts`, `gates.test.ts`, `ownership.test.ts`) typecheck clean.

## 8. Per-phase output template — Phase 0

```text
GATE / BOUNDARY: Phase 0 — conformance framework (GATE-01…12 + 12 static canon scans)
CANON LAW:       "Before calling the implementation finally locked or canon-compliant, validation
                  evidence must show that the running code enforces every gate below."
                  — .kiro/steering/spineworkspace-locked-canon.md § Running-code conformance gates
AUDITED SHA:     afd76e63b2e1bd91316a890e3b7243fe184659c4
                 source-tree: b3067ad02a224c62d5bed67eb8d889e3eb35aba0 | env: none (static only)
CODE EVIDENCE:   services/conformance/src/{invariants.ts,ownership.ts,lib/repo.ts,
                 static-canon.test.ts,gates.test.ts,ownership.test.ts}
STATIC:          12 canon scans implemented → 8 PASS, 4 FAIL (F-001…F-004, all real)
TEST:            pnpm --filter @spineworkspace/conformance test
                 → 40 passed, 14 failed, 6 skipped (60)
                 skips: 6 × live probe, CONFORMANCE_LIVE unset — classified `disabled`, not passed
RUNTIME PROOF:   NONE — deployment SHA unmappable (release-evidence-manifest.md §3)
NEGATIVE PROOF:  4 gates failed against real source, naming exact path:line — the scans demonstrably
                 detect violations rather than returning empty
EVIDENCE STATUS: Statically verified (rung 3 of 5) for the framework itself;
                 Code present (rung 2) for every boundary it scans
VERIFICATION:    PARTIAL — framework complete; boundary runtime evidence BLOCKED
FINDINGS:        F-000 (INV citation provenance), F-001…F-004 (gate violations),
                 F-005…F-008 (ownership), F-009 (typecheck). All open, none repaired in Phase 0.
OWNER / RISK:    Conformance program. Risk: posture cannot advance past
                 Customer Zero / Controlled Beta while the Git→runtime mapping is BLOCKED.
```
