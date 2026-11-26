# ADR-2026-11-12-03: This repository is the Spine Intelligence Platform; the SpineWorkspace product apps move out

**Status:** Accepted (direction). Boundary enforced in source; extraction in progress; nothing moved or published yet.
**Superseded in part (2026-11-25):** [ADR-2026-11-25-01](ADR-2026-11-25-01-five-application-canonical-monorepo.md) keeps `apps/web` and `apps/marketing` in this repository. The import boundary, R25 and the move of platform logic out of `apps/web` remain in force.
**Date:** 2026-11-12
**Decider:** Founder (2026-11-12): this repository becomes the platform, `apps/web` moves to another repository, shared platform logic is extracted first, and the working end-to-end flow is not broken to reorganize.
**Builds on:**
- [ADR-2026-10-03-01](ADR-2026-10-03-01-workbench-cloudflare-workers-edge-bff.md): the Workbench is a thin edge in front of Spine services, never a second backend.
- [ADR-2026-11-04-01](ADR-2026-11-04-01-two-tier-frontends-over-one-gateway.md): the gateway contract is the only coupling between a frontend and the platform. This ADR settles the question that ADR left open about `apps/web`.
- [ADR-2026-11-03-01](ADR-2026-11-03-01-neon-auth-is-product-login.md): one login authority.

## Context

Earlier decisions already say what a frontend may do: speak to the platform over the gateway contract, hold no
database access and run no second backend. They did not say where the first-party Workbench lives, and the code
drifted. Measured on 2026-11-12 (`dev` plus PR #802):

| Fact | Measure |
| --- | --- |
| Workspace packages `apps/web` declares | 14; only 3 are meant to be public |
| Files in `apps/web` importing packages outside the public surface | 170 (`workbench-config` 107, `context-contracts` 25, `types` 14, `capability` 12, `projection-engine` 7, `cloudflare-adapters` 3, `model-gateway` 1, `omni-router` 1) |
| Files in `apps/web` using the published SDK | 3 |
| `apps/web` tests importing service source by relative path | 16 |
| Platform-side imports of `apps/web` | 47, from 13 files (10 are verification scripts that no pipeline runs) |
| Public surface that cannot be installed outside this workspace | `contracts` depends on the private `context-contracts`; `design-system` is private and source-only |
| `apps/marketing` | 13 files import 2 internal packages; 1 relative escape |

Three findings go beyond imports:

1. **The platform cannot sign in or onboard a person without the product app.**
   - The Console's sign-in is `app.spineworkspace.com/login` (`ONE_ACCESS_LOGIN_URL`).
   - Spine Network MCP's authorization server renders its own consent, but sends people to the product app to
     sign up and to complete onboarding (`WEB_APP_URL`).
   - The sign-in, sign-up, invitation and session code lives in `apps/web`: 13 pages, 7 route handlers and
     36 files in `lib/auth`.
2. **The product app runs platform logic.** `apps/web` holds the capability prepare, approve, execute and
   receipt routes and an authority store (about 4,700 lines). When Govern's service secret is absent or Govern
   fails, the prepare route decides in process and writes the plan and decision to the Spine PostgreSQL
   database, through a connection string read from the frontend's environment. That contradicts both ADRs
   above. Production check on 2026-11-12 (binding names only): the live web Worker has neither that secret nor
   a database connection string, so the route answers 503 there. The path is inactive in production, but it is
   the code the product would run once configured.
3. **Release wiring assumes one repository.** Web and Marketing share one release lane and script, a hard gate
   runs inside `apps/web`, and about 150 non-documentation files name `apps/web` paths.

## Decision

1. **This repository is the Spine Intelligence Platform**: the services, the published packages, the Platform
   Console, the operator console, One Auth, Spine Network MCP and credential egress. Brand canon
   (ADR-2026-09-28-01) is unchanged, and code identifiers keep `@spineworkspace/*`.
2. **`apps/web` (the Workbench) and `apps/marketing` (the public site) are product apps.** They are customers of
   the platform and move to a product repository.
3. **One dependency rule, both directions.**
   - A product app reaches the platform only through the published package surface, HTTPS APIs and MCP.
   - Platform code never imports a product app.
4. **The published surface is `@spineworkspace/sdk`, `@spineworkspace/contracts` and
   `@spineworkspace/design-system`.** Each must be installable outside this workspace: public, versioned and
   depending only on other surface packages. A package joins the surface by decision, not by convenience.
5. **One Auth owns the interactive identity surfaces that platform flows depend on**: sign-in and sign-up for
   the Console and for MCP hosts, onboarding entry, and invitation acceptance. Product frontends authenticate
   against the same identity provider under the gateway contract.
6. **No platform logic or platform credential lives in a product app.** Governance decisions, authority
   records, connector credentials and canonical writes stay behind platform APIs. A product app's server routes
   are a thin, session-bound edge. When the platform is unreachable the product fails closed; it does not decide.
7. **Extract first, relocate last, keep URLs stable.** Code moves into platform-owned packages and apps while
   the product keeps serving the same routes. Hosts switch by configuration with a recorded rollback. The
   directory moves, with its history, only when the move criteria hold.

## Enforcement

The architecture hard gate has a new rule, **R25**. It scans imports in both directions and requires the result
to equal a ledger exactly.

- Manifest: `config/governance/repository-boundary.json` (product apps, published surface).
- Ledger: `config/governance/repository-boundary-ledger.txt`, one line per remaining exception.
- New coupling fails the gate. Removed coupling must be struck from the ledger in the same change, so the
  ledger only shrinks and is the extraction burn-down.
- Report: `pnpm run report:repository-boundary`. `--prune` deletes lines that no longer apply; nothing adds one.

Ledger on 2026-11-12: **262 entries**.

| Rule | Meaning | `apps/web` | `apps/marketing` | Platform |
| --- | --- | --- | --- | --- |
| `declares` | Declares a workspace package outside the surface | 11 | 2 | |
| `imports` | A file imports such a package | 170 | 13 | |
| `escapes` | A file leaves its app by relative path | 16 | 1 | |
| `inbound` | Platform-side code imports a product app | | | 47 |
| `surface` | A surface package is private or depends outside the surface | | | 2 |

First burn-down, the same day: three packages that `apps/web` declared but never imported (`context`,
`intelligence-contracts`, `workbenches`) were removed. **259 entries** remain; the report prints the live count.

The rule covers imports only. Runtime dependencies, platform logic inside product routes and release wiring are
move criteria below, checked by review and evidence.

## Move criteria

`apps/web` leaves this repository only when all of these hold:

| ID | Criterion |
| --- | --- |
| M1 | The ledger has no `apps/web` entry and no `surface` entry |
| M2 | Console sign-in, and MCP sign-up and onboarding, do not use a product host |
| M3 | No platform capability is implemented in an `apps/web` route handler |
| M4 | The surface packages are released as versions, and `apps/web` builds against them without source path aliases |
| M5 | `apps/web` has its own release pipeline, and no platform gate or release script names it |
| M6 | One live journey passes the same acceptance before and after the move, with rollback rehearsed |

## Sequence

1. **Enforce the boundary** (this change).
2. **One Auth interactive surfaces** move to a platform-owned app and host. This is the keystone: until it is
   done the platform depends on its customer to authenticate.
3. **Capability and authority store** move behind Govern and the Gateway. The local decision fallback is removed.
4. **Integration, onboarding and webhook handlers** move to the Gateway or the Console. Per-user Vercel Connect
   moves to `apps/vercel-connect`.
5. **Package the contracts.** Fix `contracts`, release `design-system`, and for each remaining shared package
   (`workbench-config`, `context-contracts`, `types`, `config`) either add it to the surface or remove its use.
6. **Move `apps/marketing`** as the low-risk rehearsal of the mechanics.
7. **Move `apps/web`** with its history.

## Consequences

- The platform becomes consumable by any authorized frontend under one contract, and the first-party Workbench
  proves that contract instead of bypassing it.
- Costs: a package release pipeline and version discipline, and contract tests across repositories in place of
  today's in-process tests (the 16 escaping tests and 10 scripts).
- Sign-in is on the live path. The risk is carried by step 2's URL-stable extraction and configuration-level
  switch, not by the repository move.

## Not decided here

- The product repository: its name, and whether Workbench and public site share it. It must exist before step 6.
- Whether `services/workbench` (the Workbench edge) moves with the product. Recommended: yes.
- The registry for surface packages.
- Renaming this repository or the root package. Not required by any step above.
- Whether product frontends embed sign-in or redirect to the platform-hosted one.
- Whether the 10 unwired verification scripts move with the product or become HTTP-level journeys.
- Whether "Spine Intelligence Platform" becomes a separately marketed name; that would amend ADR-2026-09-28-01.
