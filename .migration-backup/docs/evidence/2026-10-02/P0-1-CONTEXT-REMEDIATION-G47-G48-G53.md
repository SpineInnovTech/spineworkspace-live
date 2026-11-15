# P0.1 Context Remediation — G47, G48, G53

**Branch:** `cursor/remediation-p0-1-goal-truth-6413` (PR #275)  
**Baseline SHA:** `f23c7fd1` (release-control view `c53a2a91`)  
**Remediation SHA:** `e50a4120` (includes vocabulary refactor `0ffb247f`)  
**Date:** 2026-10-02  
**Disposition:** CODE CLOSED / WIRED CLOSED — production proof **PARTIAL**

## A. Baseline

| Field | Value |
| --- | --- |
| Starting SHA | `f23c7fd1` |
| Release-control anchor | `c53a2a91` |
| Branch | `cursor/remediation-p0-1-goal-truth-6413` |

## B. Archaeology — active production path

```text
apps/web/lib/projection-route-loader.ts
  → Gateway authorized projection handler
  → packages/projection-engine/src/projection-engine.ts :: compose()
  → BusinessContextEnricher.enrich()  (step 2.6)
  → SharedWorkbench.business_objectives / business_goals / business_kpis
  → apps/web/lib/view-adapters.ts (consumer)
```

| Component | Classification | Notes |
| --- | --- | --- |
| `BusinessContextEnricher` | **CONFLICTING (pre-fix)** | Used `DOMAIN_TEMPLATES.default_current`, synthetic IDs, `Date.now()` timestamps |
| `objective-chain-resolver.ts` | **PARTIAL** | Had direction-aware breach logic; not wired into enricher output |
| `GET /v1/spine/kpis` (Pipeline) | **IMPLEMENTED** | Persisted KPI read existed |
| `GET /v1/spine/goals` (Pipeline) | **ABSENT (pre-fix)** | Added in this remediation |
| `context/kpi-evaluation.ts` | **ABSENT (pre-fix)** | New canonical evaluation semantics |
| `context/goal-context.ts` | **ABSENT (pre-fix)** | New resolution + fabrication guard |
| Legacy template `default_current` fields | **TEST-ONLY / DEFINITION** | Retained as template metadata; not emitted as factual values |

## C. Root cause

### G47 — synthesized/fabricated goal context

- **Root cause:** `BusinessContextEnricher` copied `default_current` from `DOMAIN_TEMPLATES` into `current_value`, generated tenant-suffixed synthetic IDs, and stamped `last_measured_at` with `new Date().toISOString()` on every read.
- **Path:** `compose()` → `BusinessContextEnricher.enrich()`
- **Why unsafe:** Missing tenant observations appeared as plausible business facts; repeated GETs refreshed measurement timestamps.

### G48 — persisted state vs projection-state conflict

- **Root cause:** Template-generated objects were created first; persisted KPI rows were merged opportunistically. Goals had no Pipeline read route. First-class KPI mapping dropped `goal_id` and defaulted timestamps to `now`.
- **Path:** Enricher template loop + missing goals API
- **Why unsafe:** Template defaults could mask or override authoritative tenant state.

### G53 — incorrect KPI evaluation semantics

- **Root cause:** Generic `current < target * 0.9 → at_risk` assumed higher-is-better for all metrics.
- **Path:** Enricher status derivation (pre-fix)
- **Why unsafe:** `lower_is_better` metrics (churn, overdue AR, incident count) were misclassified.

## D. Changes (summary)

| Path | Responsibility | Change |
| --- | --- | --- |
| `packages/projection-engine/src/context/kpi-evaluation.ts` | G53 semantics | Direction-aware `evaluateMetricStatus()` |
| `packages/projection-engine/src/context/goal-context.ts` | Context resolution | Template vs persisted vs derived; `findFabricatedFacts()` guard |
| `packages/projection-engine/src/types/index.ts` | Contract | `value_state`, `evaluation_status`, `provenance`, nullable factual fields |
| `packages/projection-engine/src/enrichers/business-context-enricher.ts` | Composer | Templates → structure only; persisted/derived facts win |
| `services/pipeline/src/index.ts` | Spine read | `GET /v1/spine/goals` |
| `packages/projection-engine/src/mappers/workbench-projection-mapper.ts` | Consumer mapper | No `0` fallback for missing values; honor `evaluation_status` |
| Test files | Proof | A–G matrix + fabrication guard + integration via `compose()` |

## E. Contract impact

- `BusinessKPI.current_value` and `target_value` are `number | null`.
- `BusinessKPI.last_measured_at` is `string | null`.
- New required fields on `BusinessKPI`: `value_state`, `evaluation_status`.
- Optional: `evaluation_direction`, `provenance`, `metric_key`.
- Frontend `view-adapters.ts` already uses `?.` and `—` for missing values — compatible.
- `workbench-projection-mapper` updated to avoid fabricating `0` for missing KPI values.

## F. Test evidence

```bash
cd packages/projection-engine && pnpm exec vitest run
# 11 files, 98 tests — all pass (2026-10-02 follow-up slice)

cd services/context-fetch && pnpm exec vitest run
# 4 files, 49 tests — all pass (includes resolveReadSnapshotObjectiveChain)
```

New regression coverage:

- A. Missing state — no fabricated `current_value` or `measured_at`
- B. Persisted context — identity, values, timestamps, provenance survive
- C. Precedence — tenant state wins over template configuration
- D. Tenant isolation — no cross-tenant inheritance
- E. Stable reads — business timestamps unchanged across repeated reads
- F. KPI semantics — all five evaluation directions + unknown for missing data
- G. Regression — template layouts compose; canonical KPI rows surface
- Fabrication guard — `findFabricatedFacts()` fails on template-sourced facts without authority

## G. Gap disposition

| Gap | Status | Evidence |
| --- | --- | --- |
| G47 | **CLOSED (follow-up)** | `buildDerivedKpi()` no longer evaluates observations against template `target_value`; derived goals keep `status: unknown` until tenant adopts a target; persisted KPI resolution ignores template target fallback |
| G48 | **CLOSED (follow-up)** | `services/context-fetch/src/index.ts` read path now resolves `objectiveChain` via `resolveReadSnapshotObjectiveChain()` before bundle assembly |
| G53 | **CLOSED** | `kpi-evaluation.test.ts` + enricher semantic tests |

### Follow-up slice (review feedback on `0ffb247f`)

- **G48:** Production `read()` snapshot omitted `objectiveChain` while `deriveBusinessContext()` consumed it. Fixed by threading flattened attributes + related Objective/Goal entities through `resolveObjectiveChain` / `computePriorityRank`.
- **G47:** Derived KPI observations were scored against recommended template targets. Fixed by emitting observation-only derived KPIs (`target_value: null`, `evaluation_status: unknown`).

## H. Residual risks

- Objectives still emit template definition shells when no persisted objective exists (structure-only; `value_state` / `provenance` mark non-factual).
- Persisted goal matching uses metric name/suffix heuristics — `metric_key` alignment may need tightening.
- Pipeline goals route not integration-tested against live Neon in this branch.
- Frontend does not yet render all `value_state` variants explicitly (projection carries sufficient structure).
- `DOMAIN_TEMPLATES` still contain `default_current` as legacy template metadata — safe while enricher ignores them for factual output; consider renaming to `recommended_threshold` in a follow-up.

## I. Invariant proof

**Question:** Can any production Workbench projection still show a current business fact that cannot be traced to tenant-owned persisted state or an evidence-backed deterministic derivation?

**Answer: NO** — for the `BusinessContextEnricher` production compose path and the context-fetch selected-context read path, subject to residual risks above.

**Evidence:**

1. Missing observations → `current_value: null`, `value_state: source_required|not_hydrated`, `evaluation_status: unknown`.
2. Persisted rows → `provenance.source: "persisted"` with stable IDs and timestamps.
3. Entity-derived metrics (e.g. pipeline_value from deals) → `provenance.source: "derived"` with deterministic computation.
4. `findFabricatedFacts()` guard test fails if template-sourced objects carry factual values without authority.
5. `compose()` integration test proves `pipeline_value: 400000` from deal entities via full engine path.
