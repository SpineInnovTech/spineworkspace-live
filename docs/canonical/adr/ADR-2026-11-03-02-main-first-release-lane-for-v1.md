# ADR-2026-11-03-02: `main`-first is the release lane for the V1 window

**Status:** Superseded for new work by the 2026-11-03 dev/main user direction; see `docs/operations/dev-main-branch-policy.md`.
**Date:** 2026-11-03
**Decider:** Founder (via YC-proof implementation plan, Track A)
**Closes:** G-26 (gap register)

## Context

`AGENTS.md` states three permanent lanes, `dev` → `staging` → `main`, with feature work
entering at `dev`. PRs #761–#775 followed that policy. PRs #777 and #778 (2026-11-02) and the
open #779 targeted `main` directly. By 2026-11-03, `main@696a650a` was 6 commits ahead of
`dev@994c073d` and 11 ahead of `staging@9517f76c`; both remained strict ancestors of `main` (the
divergence is PRs not yet replayed onto the lower lanes, not a merge conflict).

Two ways to resolve the drift: fast-forward `dev` and `staging` to `main` and enforce `--base dev`
again, or accept `main`-first as the standing practice for this window and say so in writing.

## Decision

`main`-first is intentional for the V1 window — the run-up to the first working end-to-end YC
demo (see `docs/evidence/2026-11-03/yc-minimal-proof.md`). PRs, including #779 and the chain that
produced this ADR (#780), may target `main` directly.

`dev` and `staging` are not deprecated. They remain strict ancestors of `main` and may be
fast-forwarded opportunistically — whenever it is convenient and zero-conflict — but that
fast-forward is hygiene, not a merge gate. No PR is blocked on it.

This is a window, not a permanent change. Revisit at V1 GA (the demo in the proof doc lands) or
the moment a second active integrator needs `dev` as a real staging area, whichever comes first.
At that point, either restore `--base dev` explicitly or author a successor ADR making
`main`-first permanent.

## Consequence

- `AGENTS.md`'s lane description now carries a dated correction pointing here, matching the
  style of its other founder-correction notes, so the next agent reads intent instead of
  "repairing" a drift that was never a mistake.
- The go-live checklist's release-identity gate can name `main` HEAD as the single candidate
  without first resolving a lane disagreement.
- `dev`/`staging` divergence from `main` is expected and not, by itself, evidence of a problem
  for the duration of this window.

## Not decided here

- Whether `dev`/`staging` should be fast-forwarded now, later, or left alone until GA — left to
  whoever is next touching those branches; zero-conflict either way per the 2026-11-03 check.
- Branch protection rule changes on GitHub, if any exist requiring `dev` as a base — not audited
  in this ADR; check before assuming PRs against `main` are unblocked at the platform level.
