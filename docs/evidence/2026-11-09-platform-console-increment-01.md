# Platform Console increment 01 — Twin Home and navigation

Status: review increment, not production-ready or a complete Platform implementation.
PR #794 subsequently reconciles this increment with scoped history and business
context selection; see [merge verification](2026-11-09/twin-home-merge.md).
Base: `b3872bfe46c55f714adf2b62e26bac4054ce3085`.
Target: existing PR #792, `v0/dev-merge-pass-20261105` -> `dev`.
No main/dev promotion, deployment, database migration, DNS change, credential change or external account connection is authorized by this increment.

## Implemented

- Objective-led Twin Home at the existing `/intelligence/twin` route.
- Supporting context is explicit user-supplied text; no claim of automatic business-context assembly.
- Existing `GET/POST /api/v1/twin` adapter, with same-origin credentials and no browser caching.
- Recent run filters, answer/evidence inspection, truthful unavailable/empty/session/unknown/ephemeral states.
- Explicit distinction between a model answer, a suggested action, an approved plan and a verified external result.
- Prominent Twin Home navigation over the already server-filtered destination set; no second Twin route/store/role model.
- Navy token-based sidebar, responsive navigation, contextual entry to the same Home and skip-to-content.
- Personal run reads require matching tenant and principal in the server runtime. Tenant admin is not an implicit sharing grant.

## Service-to-UI ledger

| Surface | Existing entry | Owner / boundary | Return evidence |
|---|---|---|---|
| Page / scope | `getViewer()` | Existing verified One Access session | Serializable current actor facts; no local role edit |
| Navigation | `visibleGroupsForRole()` then `withTwinHomeShortcut()` | Existing server-filtered navigation; projection only | No new destination introduced for a denied viewer |
| Objective | `POST /api/v1/twin` | `resolveActor` -> existing `executeTwinIntent` / model runtime | Scoped run record, answer or explicit blocked outcome |
| History | `GET /api/v1/twin` | Existing ledger + principal/tenant filter | Recent bounded window + durability; not complete Work history |
| Run detail API | Existing `getTwinRun()` consumer | Same principal/tenant predicate | Own record or null; no administrator bypass |
| Domain matrix | Existing design-system RoleMatrix | Required One Access per-domain contract is not bound here | Not configured; no invented grants |
| External effects | Not performed by this Home | Existing Govern/Hermes contracts remain owners | No execution/approval success asserted |

## Tests executed in the isolated source overlay

The working environment could read GitHub through its connector but could not clone or install dependencies via local DNS. This was an overlay, not a full monorepo checkout.

1. Node 22.16.0 model/transport/navigation/source-wiring suite: **28 passed, 0 failed, 0 skipped**.
2. Actual `twin-runtime.ts` executed in an isolated VM with a fake ledger: **5 passed**. Covers current-principal and tenant boundaries, admin non-bypass, absent records and explicit ephemeral state.
3. TypeScript 5.8.3 syntax transpilation: **10 changed TS/TSX files, 0 syntax diagnostics**. This is not a semantic/full application typecheck.
4. Browser harness: **21 checks passed** at 1440, 1024, 768 and 390px. Actual stateless Twin presenter and CSS, with stand-in design-system primitives, adapted shell and isolated fixtures. No browser exceptions or horizontal page overflow. This does not test Next.js server rendering, production React, real authentication or live APIs.

Reproduction from a complete repository checkout, using Node 22.16+ and the repository's existing dependencies:

```sh
node --experimental-strip-types --loader ./apps/platform/scripts/twin-home-loader.mjs --test apps/platform/scripts/verify-twin-home.mjs
node --test apps/platform/scripts/verify-twin-runtime.cjs
pnpm --filter @spineworkspace/platform typecheck
pnpm --filter @spineworkspace/platform build
```

Run the existing Platform test suite with the repository's configured test runner as well; its baseline result must not be reused as proof for this change.

## Required before merge/release

- Full monorepo dependency resolution, Platform typecheck and production build.
- Existing Platform tests against this revision.
- Signed-in browser checks with the actual design-system components and supported React/Next versions, including mobile navigation and keyboard/focus behavior.
- Real provider response, provider-unavailable and expired-session flows under an authorized test tenant.
- Two users in one tenant and a second tenant: GET history and direct run detail must not disclose foreign records.
- Existing One Access, operator-route and API-key tests remain authoritative; no claim of complete security certification is made here.

## Known boundaries and follow-on work

The existing ledger lists a bounded tenant window before principal filtering. This is secure but incomplete: older records for a user may not appear. A principal-filtered paginated storage query is the appropriate next contract, not a fabricated zero/all-history count.

The existing fallback creates an ephemeral ledger. This increment reports that limitation; it does not implement durable storage or cross-session Work resumption.

Model route selection, provider connection authority, server persistence and inference hosting are existing implementations, not newly certified by this UI. The browser never receives provider credentials or chooses a privileged route.

Domain-role binding, automatic permitted business-context assembly, approval continuation, verified external execution, real Work resumption, selected-page attachment and the remaining master-plan modules are not completed by this increment.

Rollback: revert this single increment on the review branch. No schema migration or release side effect is introduced.
