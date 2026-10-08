# Canon link repair (rename-dangled references)

**Date:** 2026-10-03
**Status:** Proven locally (docs-only)
**Trace:** SPINE-DOC
**Branch:** `cursor/spine-context-query-6413`

## Finding

The `integratewise→spineworkspace` repo-wide rename rewrote the string
`SPINEWORKSPACE` inside *references* to the founder canon file, producing
`00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md` — a filename that never
existed in git history (verified via `git ls-tree` at three commits and
an empty `--diff-filter=D` query). The real file,
`docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`, was untouched
by the rename and is byte-stable across history. Every live
source-of-truth pointer therefore dangled. (A Sept 2–4 local `ls` quoted
in `## User.md` shows the doubled name on the founder's machine only —
uncommitted local state, not this repo.)

## Fix (17 pointers across 10 live files)

Repointed to the existing file with byte-exact programmatic replacement
(verified count before/after; 0 remaining in the live set):

- `AGENTS.md` (1) — source-of-truth order
- `docs/canon/README.md` (1) — authority line
- `docs/canonical/README.md` (4) — canon table + reading order
- `docs/agent-context/AGENT-OPERATING-CONTRACT.md` (2)
- `README.md` (2, text + URL), `ECOSYSTEM.md` (1)
- `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md` (2)
- `docs/canonical/09-CAPABILITY-FABRIC-AND-ADK.md` (2)
- `docs/canonical/FOUNDER-PLATFORM-WRITEUP-2026-09-16.md` (1)
- `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON-6.1.md` (1)

## Deliberately untouched

- ADRs (immutable decision records), the superseded architecture manual
  (lineage only per AGENTS.md), dated assessments/snapshots, weekly
  notes, memory baselines, `docs/evidence/*`, `## User.md`,
  `EXPORT-MANIFEST.md`, `content-lifecycle-bundle/` — historical
  records that must keep their original text.
- `node scripts/check-evidence.mjs` reports 2 pre-existing TRACEABILITY
  vocabulary hits (`PRODUCTION PROVEN` / `—` in release-control rows);
  that file was not modified here and its release-posture wording is an
  owner call.

## Proof

```text
grep -rn "00-SPINEWORKSPACE-SPINEWORKSPACE-CANON" <10 live files> → 0 matches
ls docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md → exists
```

## Boundary

Docs-only; no runtime behavior affected. G46 still needs its dedicated
reconciliation (discovery-registry contract, generator
reproducibility). C00–C14 are not PRODUCTION PROVEN.
