# Independent application builds — six of six, 2026-12-04

**Baseline:** `e0f02aec7` (GitHub `main` = Bitbucket `main`). Preserve this SHA as the verified compilation baseline.

**Method:** one detached worktree per application at `origin/main`, so no build inherits artefacts from another. Per worktree:
`pnpm@10.4.1 install --frozen-lockfile`, then `turbo run build --filter=@spineworkspace/<app> --force`. `--force` disables cache
reads and writes for the run, so `Cached: 0` is the proof that nothing was reused.

| App | Install | Turbo | Cached | Compile | `.next` |
| --- | --- | --- | --- | --- | --- |
| marketing | rc=0 | 7/7 | 0 | 40.6 s | present |
| platform | rc=0 | 14/14 | 0 | 67.9 s | present |
| admin | rc=0 | 3/3 | 0 | 32 s | present |
| agentic-home | rc=0 | 3/3 | 0 | 19 s | present |
| spine-fabric | rc=0 | 3/3 | 0 | 19 s | present |
| docs | rc=0 | 7/7 | 0 | 18 s | present |

Total compile time 3 m 16.5 s, excluding dependency installation.

## What this establishes

A cold checkout installs deterministically on the declared package manager, and each of the six applications compiles with its own
dependency closure without building the backend. That is independent compilation — nothing more.

## What it does not establish

- **Type checking as its own gate.** `next build` type-checks, but no standalone `tsc --noEmit` was run per app. Marketing did fail its
  first baseline at type check (`TS2307: Cannot find module '@spineworkspace/contracts'`) before the dependency closure was built, so the
  check is live — it simply hasn't been run in isolation.
- **Application tests.** Not run.
- **Deployable artefact.** `.next` is not what Cloudflare serves; the OpenNext/Worker build (`build:cf:*`) has not been run.
- **Deployment, health or rollback.** Untouched.

## Two findings worth keeping

1. `pnpm --filter <app> build` fails for marketing and platform with `TS2307`/`Module not found: @spineworkspace/contracts`. That is not a
   repository defect: workspace packages expose built `dist` entry points, so an app built without its closure cannot resolve them. Turbo's
   `^build` is what supplies the closure.
2. Turbo reports **no output files** for `@spineworkspace/capability#build` and `@spineworkspace/types#build`, so their `outputs` key does not
   match what they emit. Harmless for correctness; it means those tasks are never cache hits.

## Reproduction

```bash
R=/workspace/hermes/cache/scratch; APP=marketing
git -C $R/live worktree add --detach $R/iso-$APP origin/main
cd $R/iso-$APP
npx -y pnpm@10.4.1 install --frozen-lockfile
npx -y pnpm@10.4.1 exec turbo run build --filter=@spineworkspace/$APP --force
ls -d apps/$APP/.next
```
