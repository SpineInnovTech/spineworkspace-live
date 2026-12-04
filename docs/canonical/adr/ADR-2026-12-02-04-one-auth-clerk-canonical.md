# ADR-2026-12-02-04 — Clerk is the canonical One Auth authority; estate subdomains preserved

- **Status:** Accepted (founder ruling, 2026-12-02) — recorded during the final-delivery
  integration phase; execution follows reconciliation commit `8372e9f6c`
- **Date:** 2026-12-02
- **Supersedes:** `ADR-2026-11-03-01` decision 1 (customer-facing login authority only).
  That ADR's Descope host-credential scope and no-token-carried-tenancy rule remain in force.
  Also supersedes `ADR-2026-11-27-01` decision 1 and `ADR-2026-12-02-02` founder decision 1, which restated Neon
  Auth as canonical (cross-reference added 2026-12-04; both records now carry a banner pointing here).
- **Related:** `docs/architecture/product-surface-model.md`,
  `docs/plans/2026-12-02-final-delivery-reconciliation.md`, `ADR-2026-11-26-02` (frozen
  platform console), `ADR-2026-12-02-02` (Spine Fabric independent application)

## Context

The final-delivery master prompt proposed 13 domain Workbenches on their own subdomains.
Reconciliation against measured state (commit `8372e9f6c`) found two open conflicts: the
repository's identity authority (Neon Auth per `ADR-2026-11-03-01`, while the production
Gateway still ships both Clerk and Neon Auth variables) and a subdomain naming mismatch
(the estate uses `cs`, `businessops`, `humanresources`, `productengineering`, `ops`; six
proposed names have no DNS; `account-success.spineworkspace.com` serves the marketing
Worker while the real Account Success application lives on `cs`).

The founder ruled on 2026-12-02: the product is in the integration and delivery phase, not
the invention phase. This ADR records the ruling.

## Decision

1. **Clerk is the canonical customer-facing identity authority**, centralized through One
   Auth at `auth.spineworkspace.com`. This supersedes the Neon Auth product-login decision
   for customer-facing authentication.
2. **Neon Auth remains a transitional compatibility path.** Do not abruptly disable the
   existing Neon-issued credential path. Order: (a) establish Clerk end-to-end, (b) migrate
   existing consumers safely, (c) retire legacy compatibility through an approved migration.
   The Gateway verifies credentials and resolves the trusted actor during the transition.
3. **Authorization does not move.** The Gateway verifies credentials; One Access remains
   authoritative for tenant, workspace, role and capability authorization. Tenancy is never
   taken from the token (`ADR-2026-11-03-01` rule unchanged).
4. **`packages/session` is the shared application session implementation**; applications adopt
   it rather than implementing per-app session handling.
5. **Existing production subdomains are preserved.** No new hostnames merely to match the
   master prompt's illustrative naming: `cs` (Account Success acceptance target),
   `businessops`, `humanresources`, `productengineering`, `ops`, `platform` (Platform
   Console) are kept as-is. `account-success.spineworkspace.com` stays attached to the
   marketing Worker; marketing is not displaced during acceptance. `fabric.spineworkspace.com`
   is completed onto the Fabric application (`ADR-2026-12-02-02`). Missing destinations are
   established only where final delivery requires them.
6. **The 19 recovered Workbench implementations are reused, not rebuilt**
   (`packages/workbenches/src/`). The canonical 13-domain model stands; Spine Fabric remains
   an independent 28-module application; one shared Platform backend serves all domains.
   No new architectural components.

## Current state (measured 2026-12-02, read-only)

- The Gateway carries both identity code paths (`services/gateway/src/clerk-auth.ts` and
  Neon Auth principal handling) and ships both variable sets — the transition state this ADR
  legalizes until step (c).
- `auth.spineworkspace.com` currently redirects to `app.spineworkspace.com/login`; a
  standalone One Auth surface is not yet deployed (`apps/auth` is an empty shell and needs a
  state decision under the three-state rule).
- `packages/session` exists. `cs.spineworkspace.com` serves `spineworkspace-account-success`
  (version `bc57bc76…`, deployed 2026-11-24, HTTP 200, "Account Success by Spineworkspace").

## Consequences

- Conflicting records must be updated to point here: `ADR-2026-11-03-01` (banner), `ADR-2026-11-27-01` (banner),
  `ADR-2026-12-02-02` founder decision 1 (banner), `docs/plans/2026-12-02-pure-platform-completion.md` step 11,
  `docs/architecture/product-surface-model.md` (One Auth row), and any UX Pilot/design notes
  stating "Clerk superseded".
- The first measurable milestone is a genuine authenticated end-to-end Account Success
  acceptance run at `cs.spineworkspace.com` (sign-in → actor/tenant → canonical Account
  context → governed action → provider readback → reconciliation → continuity), after which
  the verified mechanism extends to the remaining domains.
- Production release controls (Bitbucket Pipelines canonical, separate schema/Worker
  approvals) are unchanged.
