# Dead-code cleanup audit — 2026-10-02

Status: **SAFE_TO_COMMIT** (forensic no-regression gate passed; see `ab-validation-matrix.md`)

## Baseline

- Base commit (pristine, unmodified by this cleanup): `1dffcb78077d454964a2f45672f6536207c1fd98`
- Cleanup performed directly in-place on this worktree against that base commit (no rebase/merge).

## Final diff statistics (cleaned worktree vs. base commit)

```
1123 files changed, 3172 insertions(+), 205752 deletions(-)
  987 deleted files
  136 modified files
    0 untracked/new files
```

The 987 deleted files are fully enumerated with category/reason/proof-reference
in [`deletion-manifest.tsv`](./deletion-manifest.tsv), summarized in
[`deletion-manifest-summary.md`](./deletion-manifest-summary.md).

## What this cleanup did

Removed dead code across `apps/*`, `packages/*`, `services/*`, `tools/*` that
was proven — not merely flagged by Knip — to have no static importer, no
dynamic importer, no Next.js route-discovery role, no package export, no
script/bin reference, no tsconfig reference, no Wrangler/Vercel/CI entry, no
generated-code source role, no registry/MCP/plugin registration, and no
test-fixture reference. Full proof methodology is in
[`deletion-manifest-summary.md`](./deletion-manifest-summary.md) and the
per-file manifest.

One important structural finding: `apps/web/app/**` (root) shadows
`apps/web/src/app/**` under Next.js file-based routing precedence — the
`src/app/**` tree was fully dead and its removal (34 files, category
`apps-web-shadow-src-tree`) is load-bearing for the final route-count parity
below.

## Knip coverage before/after

- Knip-reported "Unused files" went from **1076 → 4** over the course of the
  cleanup (not from a config change narrowing analysis scope — this was
  independently verified by running both the pre-change and post-change
  `knip.json` against the same source tree and comparing files-analyzed /
  workspace counts, not just finding counts).
- The remaining 4 files were deliberately **not** deleted in this pass pending
  individual, non-Knip-trusting investigation (tracked separately; see the
  cleanup session's Phase 1 report).
- `knip.json` carries one purely-additive change from this session: a root
  `.` workspace entry. This was proven to increase (not reduce) analysis
  coverage via an empirical before/after files-analyzed comparison.

## No-regression gate (A/B against pristine HEAD)

A full forensic gate was run comparing the pristine base commit
(`1dffcb78077d454964a2f45672f6536207c1fd98`, checked out in a clean,
`pnpm install --frozen-lockfile`-provisioned worktree) against this cleaned
worktree, command-for-command. Full result matrix:
[`ab-validation-matrix.md`](./ab-validation-matrix.md).

Summary: **no new typecheck, test, build, route, entrypoint, or
generated-artifact failures were introduced.** One pre-existing typecheck
failure (`@integratewise/service-projection`) was *resolved* as a legitimate
side effect (the file causing it, `manifest-loader.ts`, was itself dead and
only "imported" by itself).

## Evidence retained here

| File | Contents |
| --- | --- |
| [`deletion-manifest.tsv`](./deletion-manifest.tsv) | All 987 deleted files: path, category, reason, proof-reference batch |
| [`deletion-manifest-summary.md`](./deletion-manifest-summary.md) | Deletion counts by category/top-level path, proof methodology |
| [`ab-validation-matrix.md`](./ab-validation-matrix.md) | Baseline vs. cleaned result matrix for every validation command, SAME/NEW/RESOLVED classification |

Raw command logs (full build/test/knip/typecheck output) were intentionally
**not** committed here — they are bulky, environment-specific, and
non-authoritative; the matrix above records the classified outcome of each,
which is what matters for the commit decision.
