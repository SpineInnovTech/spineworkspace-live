# ADR-2026-12-05-01: `apps/platform` is the canonical Platform Console and an independent release target

**Status:** Accepted (founder decision, 2026-12-05)
**Supersedes:** ADR-2026-11-26-02 §4 — the freeze on `apps/platform` as a deployment target.
**Related:** ADR-2026-12-02-06 (Platform is the product), ADR-2026-11-12-03 (One Auth criteria).

## Context

`platform.spineworkspace.com` has been served by a transitional Lovable implementation
(`NirmalPrinceJ/archive-to-app-bridge-85`) that shares the `spineworkspace-platform` Worker. ADR-2026-11-26-02 §4 froze
`apps/platform` as a release target on that basis: two implementations could not both own one hostname, so the in-repo
Console was barred from release.

That freeze has now outlived its reason. Frontend development consolidates into Figma with the canonical repository as the
source of truth, and maintaining two independently evolving Platform Consoles contradicts the single-Platform decision.
A freeze that prevents the canonical implementation from ever being deployed is not a safety mechanism; it is a permanent
blocker.

## Decision

1. **`apps/platform` is the canonical Platform Console.** `NirmalPrinceJ/archive-to-app-bridge-85` is transitional and is
   retired after its functionality is reconciled.
2. **`apps/platform` is an independent release target** (`releaseTarget: true` in `config/deployments/deployment-ownership.json`).
   It may be built, packaged and deployed to Test without touching production hostnames.
3. **Production ownership does not transfer with the release flag.** `platform.spineworkspace.com` continues to be served by
   the transitional deployment until every one of the following is verified:
   - functionality reconciliation (routes, screens, components, API wiring, journeys);
   - application acceptance gates (§ the harness in `docs/operations/app-acceptance-harness.md`);
   - Gateway authentication compatibility;
   - runtime binding validation;
   - functional smoke and browser E2E;
   - a recorded rollback target;
   - an explicit, separate production ownership transfer.
4. **The transitional deployment is not retired until its successor is verified** — the same rule ADR-2026-12-04-01 applies to
   `apps/web`.

## Consequences

- The release ledger and the frontend registry now agree that six applications are product targets; `platform` is no longer
  the exception.
- `scripts/release/validate-platform-deployment.sh --service platform` becomes a meaningful gate instead of a refusal.
- A Test deployment of `apps/platform` creates the first genuine comparison point between the two implementations, which is
  what reconciliation needs.
- Two Consoles still exist for a period. That is deliberate and bounded by the transfer conditions above, not an invitation to
  evolve both.

## Not decided here

Gateway-owned authentication (ADR-2026-12-02-04), the removal of `apps/web`, and host ownership for
`business-intelligence.spineworkspace.com`. Each keeps its own decision.
