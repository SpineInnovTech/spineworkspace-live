# Application acceptance harness — canonical procedure

One application, one clean worktree, gates in this order. Every gate has produced a false failure at least once when run in
the wrong order; the order is the procedure.

**Baseline accepted:** `e0b9f2d47` — Marketing and Platform packaged (`.open-next/worker.js`) from cold checkouts.
**Compilation baseline:** `e0f02aec7` — six of six applications compile independently.

## The sequence

```bash
R=/workspace/hermes/cache/scratch; APP=marketing RC=e0b9f2d47
git -C $R/live worktree add --detach $R/gate-$APP $RC
cd $R/gate-$APP

# 1. Frozen install on the declared package manager. pnpm 10.4.1, never the ambient one.
npx -y pnpm@10.4.1 install --frozen-lockfile

# 2. Dependency closure. MUST precede every standalone check below.
npx -y pnpm@10.4.1 exec turbo run build --filter=@spineworkspace/$APP --force

# 3. Type check as its own gate
npx -y pnpm@10.4.1 --filter @spineworkspace/$APP typecheck

# 4. Unit tests (Vitest only — Playwright is a separate gate)
npx -y pnpm@10.4.1 --filter @spineworkspace/$APP test

# 5. Worker artefact
npx -y pnpm@10.4.1 --filter @spineworkspace/$APP build:cf:test
ls -d apps/$APP/.open-next/worker.js
```

`--force` on step 2 is deliberate: a cached task is not a compile. Check `Cached: 0 cached, N cached` in Turbo's summary.

## Traps that have already produced false red

| Trap | Symptom | Rule |
| --- | --- | --- |
| Ambient pnpm | `ERR_PNPM_LOCKFILE_CONFIG_MISMATCH` on a lockfile written by 10.4.1 | Pin the version explicitly; `corepack prepare` can fail silently |
| No closure | `TS2307: Cannot find module '@spineworkspace/contracts'` / `Module not found` | Workspace packages expose built `dist`. Run step 2 before steps 3–5 |
| Vitest collects Playwright | Six files fail with `Playwright Test did not expect test() to be called here` while every unit test passes | `tests/**` belongs to Playwright; exclude it in `vitest.config.mts` |
| Warm worktree | A gate passes that fails cold | One worktree per acceptance run, never reuse `iso-*` from an earlier commit |

## What each gate proves

| Gate | Proves | Does not prove |
| --- | --- | --- |
| Frozen install | reproducibility on the declared toolchain | that the lockfile matches `package.json` intent |
| Closure build | the app compiles with its dependency graph | that every app compiles (that is the six-app baseline) |
| Typecheck | types hold as a standalone check | runtime behaviour |
| Unit tests | the asserted behaviours hold | that browser journeys work |
| `.open-next/worker.js` | **packaging** succeeds | deployment, bindings, routing, health, rollback |

Packaging is not deployment. Nothing in this harness contacts Cloudflare.

## Per-app state after this harness

| App | Install | Compile | Types | Tests | Worker |
| --- | --- | --- | --- | --- | --- |
| marketing | ✓ | ✓ | ✓ | 531/531 | ✓ |
| platform | ✓ | ✓ | ✓ | 972/972 | ✓ |
| admin | ✓ | ✓ | ✓ | 95/95 | — |
| agentic-home | ✓ | ✓ | ✓ | 5/5 | — |
| spine-fabric | ✓ | ✓ | ✓ | 24/24 | — |
| docs | ✓ | ✓ | ✓ | **missing test script** | — |

Docs has no `test` script; that is a missing gate, not a passing one.

## Still outside this harness

Binding validation against the Worker configs, test deployment, functional smoke, browser E2E, rollback recording. Those need
`CLOUDFLARE_API_TOKEN` with Workers Scripts:Edit and are a separate, approval-gated procedure.
