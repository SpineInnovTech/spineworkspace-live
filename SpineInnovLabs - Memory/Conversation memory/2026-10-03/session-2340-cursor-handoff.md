# Handoff — 2026-10-03 (Leads pipeline entity read)

**Branch:** `cursor/workbench-route-parity-a59a`

## Changes

- Mock gateway lead entities (`type=lead`).
- Leads Workbench denial/unavailable parity via `loadStatus`.
- `mapSpineEntityRow` maps envelope `name` for Lead records.
- Playwright suite 10: leads authorize + denied (6/6 total).

## Proof

- vitest use-spine-entities — 3/3
- Playwright 10-work-l1-hydrate — 6/6

## Verdict

FULL-STACK WIRING NOT YET PROVEN.

## Next

- Governed approve → browser rehydration proof.
- Live Hyperdrive reads for work surfaces.
- Extend governed capability dispatch beyond Salesforce-only.
