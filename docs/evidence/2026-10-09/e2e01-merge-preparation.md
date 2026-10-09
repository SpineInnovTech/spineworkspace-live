# E2E-01 merge preparation

User authorized committing all session work and merging to dev/main on 2026-10-09.
Promotion follows feature → dev → staging → main; this is source integration,
not live runtime certification or a deployment instruction.

Feature integration includes the existing new-tenant request-scoped database fix,
TEST governance binding and accepted-warning decision, plus E2E trust-header,
registration, proposal, trace, continuity, workspace-scope, native-build,
access-diagnostic and TEST web identity changes. The work is on one integration
branch and includes the source of open PR #401.

Fresh merge-preparation checks: 14 web identity/routing/onboarding tests passed;
4 native build-helper tests passed; TEST identity parity and feature whitespace
checks passed. Existing recorded native service test/dry-run evidence remains
in the adjacent E2E-01 artifacts. Gateway typecheck still has 34 baseline errors.

Correction to sync commit `392cdada2`: its commit message incorrectly labels
`git diff --cached --check` as passed. The actual output reported two existing
Markdown trailing-space hard breaks inherited from main's doctrine. The merge
was conflict-free and documentation-only. This correction preserves the actual
check result without rewriting published history.

Before promotion, inspect current PR checks and use normal GitHub merge controls.
Record actual merge results separately; this document is not a claim that all
lanes merged or that live verification passed. No administrator bypass or forced
history rewrite is authorized by this evidence record.

## Integration results

PR #403 merged the feature work into dev at `496d924fe`; PR #401 was also
recognized as merged because its commits were included. PR #400 was retargeted
to the canonical dev-to-staging lane and merged at `f9bbf795b`.
Ancestry checks confirmed every session commit is preserved on both lanes.

The `merge(...)` subjects chosen for those two merge commits do not match the
repository proof checker's allowed conventional prefixes, despite their proof
footers. Historical records remain unchanged; follow-up merges use `chore(...)`
and retain the evidence footer. This metadata correction does not alter runtime
behavior or relax the checker.

Main promotion PR #404 is prepared. Live Verification run 37904740325 on the
staging revision ended in `startup_failure` with zero jobs and no logs. This is
not passing verification. The green main-promotion gate needs a successful run
or an explicit user waiver; provider/runtime certification remains separate.
