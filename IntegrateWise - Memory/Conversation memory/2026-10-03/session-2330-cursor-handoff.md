# Handoff — 2026-10-03 (Support ticket entity denial parity)

**Branch:** `cursor/workbench-route-parity-a59a`

## Changes

- `/api/spine/entities` GET: session Bearer → gateway `pipeline/entities`; 401/403 → `projection_not_authorized`.
- Mock gateway: `denied-token` on `pipeline/entities`.
- `use-spine-entities`: `spineEntitiesFetcher`, `loadStatus`, denied vs unavailable.
- Support Workbench: denied copy for ticket queue.
- Playwright suite 10: denied-token test (4/4 total).

## Proof

- vitest entities integration + use-spine-entities — 5/5
- Playwright `10-work-l1-hydrate.ui.ts` — 4/4

## Verdict

FULL-STACK WIRING NOT YET PROVEN.

## Next

- Live signed session + Hyperdrive for pipeline entity reads.
- Govern → Hermes → reconcile → browser rehydration on deployed stack.
- Expand governed dispatch beyond Salesforce-only.
