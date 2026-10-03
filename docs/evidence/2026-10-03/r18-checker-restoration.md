# R18 checker restoration (rename self-sabotage)

**Date:** 2026-10-03
**Status:** Proven locally
**Trace:** SPINE-SEC · SPINE-DOC
**Branch:** `cursor/spine-context-query-6413`

## Finding

Rule R18 ("no retired canon terminology") was flagging 186 violations, all
false positives. Root cause: the `integratewise→spineworkspace` repo-wide
rename rewrote the retired-brand literal inside the checker itself, so the
rule matched the canonical name (`SpineWorkspace platform`) instead of the
retired one (`IntegrateWise platform`). Verified byte-identical retired ==
canon == pattern literal before the fix, and confirmed via
`git show 88bd8fcc~1` that the pre-rename rule matched `IntegrateWise`.

This is the same rename-collapse class as the hosts dual-domain bug
(fixed separately): mechanical replacement destroyed a distinction the
code depended on.

## Fix (checker only — zero product files touched)

`scripts/check-architecture-boundaries.mjs`: restored the retired literal
to `IntegrateWise` in the comment, the four brand patterns, the baseline
comment, and the violation message (byte-verified after edit). Kept
`@spineworkspace/*` in the code-identifier exception (current form).
The spaced-form (`Spine Workspace`) and `Coworker` sub-checks were
already intact and are unchanged.

The 9 remaining `IntegrateWise` occurrences in scanned dirs are legal
footer/entity contexts (`IntegrateWise Inc.`, `IntegrateWise LLP`) that
match no brand pattern or fall under the LLP exception — correctly
unflagged. (Whether footers should read Inc. or LLP is a legal nit, left
alone.)

## Proof

```text
node scripts/check-architecture-boundaries.mjs
All architecture boundaries pass (R1–R22 incl. R18; was 186 R18 hits)

node scripts/verify-p0-6-certification.mjs
C12-architecture-boundaries: PASS (was KNOWN_FAIL)
LOCAL SUMMARY: 21 pass, 2 known-fail, 0 fail (was 20/3/0)
```

## Boundary

Local gate proof only. G46 still needs its dedicated reconciliation
(discovery-registry contract, generator reproducibility, canon link
repair). C00–C14 are not PRODUCTION PROVEN.
