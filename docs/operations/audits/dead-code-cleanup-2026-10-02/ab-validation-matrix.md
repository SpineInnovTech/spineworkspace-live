# A/B no-regression validation matrix — dead-code cleanup 2026-10-02

Baseline = pristine `1dffcb78077d454964a2f45672f6536207c1fd98` checked out in
an isolated worktree with `pnpm install --frozen-lockfile`.
Cleaned = this worktree after the dead-code removal described in
[`deletion-manifest.tsv`](./deletion-manifest.tsv).

Every command below was run identically on both trees.

| Check | Baseline result | Cleaned result | Classification |
| --- | --- | --- | --- |
| `turbo run typecheck --continue` | 9 packages failing (incl. `@integratewise/service-projection`) | 8 packages failing | **RESOLVED** — `service-projection`'s only failure traced to a dead self-referencing file (`manifest-loader.ts`) removed in this cleanup; the other 8 failures are identical pre-existing errors, unrelated to the cleanup |
| Repo test suite (`turbo run test --continue`) | `@integratewise/descope-mcp` fails ("No test files found") | Same single failure, same package, same message | **SAME** |
| `apps/*` builds (every app with a build script) | 3 failing: `@integratewise/desktop`, `@integratewise/docs`, `@integratewise/one-access-auth` | Same 3 failing, same error signatures | **SAME** |
| Route/navigation-focused test suite | 1 failing test in `page.test.tsx` | Same 1 failing test, same assertion | **SAME** |
| `check:generated-spreadsheets` | Fails — missing `docs/specifications/surfaces/role-workbench-package/IntegrateWise_Definitive_Role_Workbench_Mapping_Master.xlsx` | Same failure, same missing file | **SAME** |
| Knip unused-files count | 1076 | 4 | Expected reduction from this cleanup — independently proven not to be a coverage/config artifact (pre/post `knip.json` empirically compared on files-analyzed and workspace count, not just findings) |
| Unresolved imports | 2 (`packages/ui/src/views/loader-view.tsx`: `@/components/loader/template-byot`, `@/components/loader/creamy-preview`) | Same 2, same file, same specifiers | **SAME** |

## Route inventory (Next.js apps: `page.*`, `route.*`, `layout.*`)

- `apps/web`: route set is identical between baseline and cleaned **except**
  the 34 files removed from the shadowed `src/app/**` tree, which were never
  reachable (Next.js root `app/**` takes routing precedence over `src/app/**`
  when both exist). Zero routes under the active `app/**` tree were removed.
- No other app in `apps/*` had route-affecting deletions.

## Entrypoint inventory

- `package.json` scripts/bin: 0 removed
- Wrangler `main` entries: 0 changed
- Vercel/build entrypoints: 0 changed
- CI workflow references: 0 changed
- MCP/plugin registrations: 0 changed
- Generated-source entrypoints: 0 changed

## Verdict

**SAFE_TO_COMMIT** — no new typecheck/test/build/route/entrypoint failures;
all pre-existing failures are identical on both trees (or, in one case,
legitimately resolved by removing provably dead code); Knip coverage verified
intact, not narrowed.
