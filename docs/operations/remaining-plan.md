# Remaining plan — from local verification to production go-live

Baseline: `72da38d3f` on `fix/app-acceptance-gates`. Six apps packaged, 1,651 application tests, docs gate required in CI, deploy pipelines on the
release branch. Zero deployments: the Infisical machine-identity grant is the single hard blocker.

## P0 — Gateway HTTP dispatch (in progress, no credential needed)

The probe proved `services/gateway/src/index.ts` imports under Node and exposes a callable `fetch`, so Layers 1–3 are reachable locally.

| Step | Output | Acceptance |
| --- | --- | --- |
| P0.1 | Route-security matrix generated from the route registry | every route classified: public / authenticated / tenant-scoped / operator-only / governed |
| P0.2 | Parameterised invariant tests driven through the real handler | no token → 401; forged tenant → 403; foreign resource → 403 |
| P0.3 | Dedicated tests for sensitive operations only | governed execution rejects cross-tenant before any provider call |
| P0.4 | Binding-gap report | routes the local stub cannot satisfy, listed as unproven |

Where the stub hits a binding it cannot simulate, that route is recorded unproven — never stubbed into a green tick.

## P1 — Session lifecycle as one journey

authenticate → resolve org → establish session → authorised access → refresh → permission change → revoke/expire → reauthenticate.
Stale membership, replay, tenant switch and role escalation each get a negative case with its positive control.

## P2 — Canonical CI on the accumulated branch

Nine commits are local-verified only. Run the pipeline, fix what it finds, and treat its result — not my local runs — as acceptance.

## P3 — SDK distribution (blocked on decisions)

Local conditions fixed for all five public packages; all five 404 on the registry. Needs: npm credential, `@spineworkspace` scope ownership,
and a distribution choice for `session`, `workbench-config`, `workbench-platform-adapter`. Then prove consumption from a clean external repo.

## P4 — Platform services verification

Verify each capability chain end to end: source → ingest → normalise → context → intelligence → projection → governed action → readback.
`ops-dlq` remains outstanding: deploy intelligence without the consumer, apply migration 284 to both D1 `CACHE_DB`, then pipeline as sole consumer.

## P5 — Lovable Console reconciliation

`apps/platform` is unfrozen and packaged. Reconcile the transitional console's screens and API wiring into it using existing Figma designs;
production hostname transfer stays gated on verified parity.

## P6 — Deployment (blocked on the grant)

Marketing first, then Platform to an isolated Test target. Record rollback targets (already captured for three Workers), smoke test,
browser E2E, then the guarded production release.

## P7 — External Workbenches and Figma

Depends on P3. Restore Human Workbench against published packages; no platform packages vendored into the Workbench.

## Standing rules

Distinguish implementation defect / evidence gap / integration gap / deployment blocker in the tracker. No frontend expansion. No new
auth applications. Never weaken a gate to make it green.
