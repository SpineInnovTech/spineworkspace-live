# UAT-0 re-proof — Gate 1 candidate matrix

**Date:** 2026-10-05 (~20:00 IST)  
**Rule:** Do not pin a SHA until test-lane release checks can pass for that exact build. Do not rewrite freeze YAML to match tip.

## Tip facts

| Ref | SHA |
| --- | --- |
| origin/main | `c9aba1c02e5baefd3e02fc0c316b852aac30cdda` |
| origin/dev | `829a68165b9cea3d880227af1a89f547fa67333f` |

## Candidate matrix

| SHA | Role | CI / deploy evidence | release:check test | Pin OK? |
| --- | --- | --- | --- | --- |
| `c9aba1c02…` | main tip (user-confirmed) | CircleCI mixed success/fail on tip; no green test-lane deploy ledger | **FAIL** (mcp prod name, intelligence shared govern/hermes, gateway shared context-fetch; CI also lacks `rg`) | **No** |
| `6db643b95…` | Oct 3 release-readiness audit | Historical audit only; ~241 commits behind tip | Not re-run; no UAT deploy of this SHA | **No** |
| `122bd8bdc…` | C01/C10/C14 trace release_sha | Traces only; not current tip | Inherited traces do not count for UAT re-proof | **No** |
| `39ee22b39…` | P0-6-PREFLIGHT-FREEZE release_sha | Freeze file only | Same — documentation pin ≠ UAT deploy | **No** |

## Local release:check failures at tip (2026-10-05)

```
mcp-connector isolation: expected prod spineworkspace-mcp-connector; found mcp-connector-prod
intelligence: test/prod share spineworkspace-govern, spineworkspace-hermes
gateway: test/prod share spineworkspace-context-fetch
```

context-fetch has **no** `[env.test]` worker today (`services/context-fetch/wrangler.toml`).

## Gate 1 decision

**BLOCKED_PENDING_FIX** — no UAT release candidate SHA pinned.

## Gate 2 prerequisite

Land fixes so `pnpm run release:check -- --environment test --service <svc>` is green for required UAT services (at least mcp-connector, intelligence, hermes, pipeline; gateway after context-fetch test isolation or explicit accepted shared binding with documented risk). Then re-evaluate tip (or the merge commit of that fix) as the pin candidate — still requiring Gate 2 deploy of **that** SHA to test before freeze.

## Boundary

This note is observational. It does **not** generate UAT-0 freeze and does **not** start golden journey.
