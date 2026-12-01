# P0 — Canonical app inventory

**Recorded:** 2026-12-01  
**Git remote HEAD at inventory:** `5a4579625` (`main`) — **differs from brief pin `41ce4cf8`** (see conflicts below).  
**Platform contract on this SHA:** `spineworkspace-platform-contract.v2`, **137** operations (brief §14.3 table assumed pin at `41ce4cf8`; reconcile on each promotion).

## Six applications

| App | Path | Package | Prod host (wrangler) | Exists |
|---|---|---|---|---|
| Platform Console | `apps/platform` | `@spineworkspace/platform` | `platform.spineworkspace.com` | yes |
| Platform Administration | `apps/admin` | `@spineworkspace/admin` | operator host via README (O5) | yes |
| Agentic Home | `apps/agentic-home` | workspace package | `ai.spineworkspace.com` (ADR) | yes |
| Marketing | `apps/marketing` | `@spineworkspace/marketing` | `spineworkspace.com`, `www` | yes |
| Docs | `apps/docs` | docs app | `docs.spineworkspace.com` (O5) | yes |
| One Auth (Clerk) | `apps/one-auth` | — | `auth.spineworkspace.com` OAuth AS; Clerk at `clerk.spineworkspace.com` | **no** — still `apps/web` + `apps/platform/login` |

## Shared packages (LOCKED — use existing only)

| Package | Role |
|---|---|
| `@spineworkspace/contracts` | types, API key schemas, pipeline console vocabulary |
| `@spineworkspace/gateway-sdk` | transport |
| `@spineworkspace/sdk` | governed client |
| `@spineworkspace/operator-auth` | Admin operator authority |
| `@spineworkspace/design-system` | UI tokens / shell |
| `@spineworkspace/config` | runtime config |
| `@spineworkspace/auth-onboarding-mfe` | One Auth / onboarding UI reuse |

Do **not** add `spine-contracts`, `gateway-client`, `frontend-sdk`, package `one-auth`, or `mcp-client`.

## Platform Console route surface (canonical)

`apps/platform` defines a large `(shell)` tree (overview, integrate/*, govern/*, platform/*, capabilities/*, admin/* mirror routes, onboarding, billing, etc.). Operator-only **control_console_*** operations must live in `apps/admin` only (§6.5); grep shows **no** `control_console_*` strings under `apps/platform` on this SHA.

Platform **customer** operator confusion risk: board `policy.ts` maps membership `operator` (customer role from gateway) to console board permissions — distinct from `operator_*` in Admin (§6.4). Not defect D1 unless conflated with Spine operator grants.

## Identity today (conflicts with target §8.6)

| Surface | Behaviour |
|---|---|
| `auth.spineworkspace.com` | redirects to workbench login (per brief) |
| `apps/platform/app/login` | `ConsoleSignIn` — password + social (Neon Auth paths) |
| `apps/web` | session mint `iw_session`, onboarding gate |

Target: all human sign-in in `apps/one-auth` (Clerk-backed One Auth); Platform `/login` removed only after §8.6 acceptance gate.

## Reference material in repo (not production)

- `docs/reference/v0/platform-ui-designs/` — v0 platform UI snapshots
- `docs/evidence/2026-11-25/spineplatform-screen-reference.md` — screen mapping notes
- `SpinePlatform-Figma-Wire` cited in ops docs — lives outside this monorepo

## Reported conflicts (canonical vs brief)

1. **main SHA:** brief pins `41ce4cf8`; inventory SHA is `5a4579625` (Bitbucket-only remote record). Re-pin contract op count when branching for port work.
2. **`apps/one-auth`:** specified but absent; One Auth is Clerk — identity still split across `apps/web` and Platform login until P2 carve-out.
3. **D1 / D3 / D6 in Make:** defects named in §7 target Make / `Platform-ui-wireframe` sources (`one-access.ts`, password auth, mock `internal-operator`). **Not found** under those names in `spineworkspace-live` at P0 — verify during Make parity ingest.
4. **Contract operations vs §14.3:** table in `SCREEN-OPERATION-BINDINGS.md` uses pin-era ids; current contract on `main` has 137 operations (no `unified_registry_*` until headless PR merges).