# Canonical Operational View widening — 2026-09-16

**Scope:** `apps/web` generic projection renderer — every authorized Work view
without a reviewed donor adapter renders through `CanonicalOperationalView`
(~242 of 244 inventoried donor views; only `sales.pipeline` +
`support.tickets` are bound).

## What changed

`DomainViewShell` now passes `readiness`, `provenance` (payload metadata),
and `now` into the canonical renderer — all already inside the authorized
payload; no contract change to `ResolvedWorkView` or the gateway compose path.

`canonical-operational-view.tsx`:

- **Readiness is real.** The dashboard "Readiness Index" was hardcoded
  `100%`; it now renders `workbench.readiness.overall_score` +
  `overall_state`, and `—` / "Not reported" when the payload omits readiness.
- **Signals on every kind.** Signals are indexed by `entity_id` once and
  surfaced as severity-ranked count badges on table rows, board cards, feed
  entries, and calendar cards — previously only `dashboard` showed signals,
  and only critical/high as a top strip.
- **Freshness strip on every kind.** Source freshness
  (`spine_read_at`/`knowledge_read_at`/`signals_read_at`/`composed_at`)
  renders as a status bar; reads older than 60 min (the shell's existing
  staleness rule) are flagged `stale` — evidence/freshness is now visible on
  unbound views, not just donor-bound ones.
- **Provenance column.** Table source cell shows
  `provenance.source_tool_name` + confidence % when present; feed entries
  show `via <tool> · <conf>%`.
- **Metadata-derived table columns.** Up to 3 extra columns are derived
  from the most common primitive `metadata` keys across the result set
  (deterministic: frequency desc, key asc), so domain fields surface without
  per-view adapters.
- **Board columns derive from data.** Stages group by normalized
  `metadata.stage`/`status` values actually present (canonical stage order
  first, then alpha; >6 stages collapse into `Other`) instead of a fixed
  4-bucket layout.

## Validation

- `canonical-operational-view.test.tsx` (new): 8/8 — real readiness vs
  fabricated 100%, not-reported fallback, stale-source flagging, signal
  badges in table + feed, provenance/confidence, derived columns,
  data-derived board stages.
- `domain-view-shell.test.tsx`: 16/16 unchanged.
- Full web suite: 241/241. Typecheck: only pre-existing
  `@spineworkspace/contracts` unbuilt-workspace errors (reproduced on clean
  tree).

## Residuals / notes

- Per-view `fields`/`metrics`/`signals` definitions exist on
  `ViewManifest` but never reach `ResolvedWorkView` — carrying them would
  widen columns/KPIs per view but requires a workbench-config + gateway
  contract change. Deliberately out of scope here.
- Visual-suite/browser proof of the widened renderer is pending the next
  live pass (needs dev server + gateway profile).
