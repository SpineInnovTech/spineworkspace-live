# Deletion manifest summary — dead-code cleanup 2026-10-02

Total deleted files: **987**

## By category

| Category | Count | Description |
| --- | --- | --- |
| `apps-unused-files` | 719 | Files under `apps/*` with no importer, no route role, no script/config reference |
| `services-unused-modules` | 115 | Files under `services/*` with no importer, no entrypoint/worker role |
| `packages-unused-modules` | 105 | Files under `packages/*` with no importer, no package export, no cross-package consumer |
| `apps-web-shadow-src-tree` | 34 | `apps/web/src/app/**` — fully shadowed/dead under Next.js `app/` (root) vs. `src/app/` routing precedence; root `app/**` wins and was kept |
| `apps-legacy-subtrees` | 9 | Legacy/superseded app subtrees with no remaining references |
| `root-orphan-scripts` | 4 | Root-level one-off scripts (`role-defaults.ts`, `x.js`, `check_migrations.js`, `verify-pages.js`) with no package.json/CI/script reference |
| `tools-script-orphan` | 1 | `run-neon-queries.mjs` — no script/CI reference |

## Proof methodology

Every file in [`deletion-manifest.tsv`](./deletion-manifest.tsv) was proven
dead by this checklist before deletion (not from Knip's "Unused files" signal
alone):

- No static import (grep across the monorepo for relative and package-alias
  import paths)
- No dynamic `import()` / `require()` reference
- No Next.js route-discovery role (`page.*`, `route.*`, `layout.*`, or
  anything reachable through the active `app/` tree)
- No `package.json` `exports`/`main`/`bin`/script reference
- No `tsconfig.json` `paths`/`include` reference
- No Wrangler/Vercel/CI workflow entrypoint reference
- No generated-artifact source role
- No registry/config/MCP/plugin/skill registration lookup
- No test fixture or test-file reference
- No shell/CLI script invocation
- No migration-runner reference

`apps-web-shadow-src-tree` was additionally verified against documented
Next.js routing precedence (root `app/` directory takes priority over
`src/app/` when both exist in the same project) — see the no-regression
gate's route inventory in [`ab-validation-matrix.md`](./ab-validation-matrix.md)
for the before/after route list proving no routes were lost.

## Explicitly NOT deleted in this pass

Four Knip-flagged "unused files" were deliberately excluded from this
manifest pending individual investigation that does not assume Knip is
correct:

- `apps/web/lib/integratewise/client.ts`
- `apps/web/lib/integratewise/hooks.ts`
- `apps/web/lib/integratewise/types.ts`
- `apps/web/lib/platform/hooks/use-platform.ts`

Two package identities with deleted `src/` content but retained
`package.json`/build config were also left untouched pending orphan-package
classification:

- `packages/core/capability-registry/package.json`
- `services/knowledge/server/` (package shell: `package.json`, `Dockerfile`,
  `tsconfig.json`; `src/*` removed as dead, see manifest)
