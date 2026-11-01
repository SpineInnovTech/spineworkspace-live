# PR 705 reconciliation — 2026-11-01

Status: Integrated-source preparation; production acceptance remains pending.

## Decision

The founder requested that all open PRs be merged before continuing the release repair.
PR 705 (`fix/replace-descope-auth`, original head `47a5c8fd1745165317ff82ef325d40327e2ba7d2`) diverged by 90 commits from main `cf259d50ee9595063720f99c3f74407e233d26f3`.
Its product-auth objective was subsequently implemented by PRs 715, 716, 721, 723, 724 and 728.
Resolve the old branch against dev `e5be50f506158be26733d513041106600b81418a`, preserving those newer implementations and PR 730.
This merge records the original history; it does not reinstall the older password forms or claim that every original hunk was accepted.

## Reconciliation

- 18 of the 58 changed files are already byte-identical to the PR head, including the vendored Neon skills, skill lock, and platform sign-out helper.
- Both removed Descope flow files are already absent.
- Preserve current Web Neon SDK signup, OTP, password recovery, session exchange, organization selection, logout, proxy and their tests. The old additional password API/UI/helpers are superseded; they assume an earlier shared request helper and omit the current selection/verification flow.
- Preserve current shared Neon JWT verifier and exports, Gateway principal/JWT resolution, environment bindings, and tests. These carry signed membership hints and require current authority resolution.
- Preserve current MCP browser consent, durable membership checks, resource grants, environment aliases and tests. Commit `325a91fe46129660491aa0df3561ac2cf401938c` explicitly removed the direct Neon bearer fallback: identity alone must not authorize tools.
- Do not reactivate the legacy `apps/auth` product-password handoff. Current product sign-in is Web's Neon SDK UI; MCP auth-host sign-in is implemented in the Connector. The old additions would create another password surface and depend on superseded shared helpers.
- Do not add the original Store direct-Neon bearer branch. That original change accepts a signed identity and then selects authority from token claims, without the current durable membership/grant boundary. Keep the current service assertion path; a Store authorization redesign is outside this release reconciliation.
- Keep current environment examples and release configuration. Carry the original Web session documentation correction: `iw_session` contains the Neon JWT; legacy cookie readers are compatibility only.
- Preserve the current changelog and evidence. The older PR's historical test counts are not represented as fresh validation.

## Proof

Read all 58 affected paths at the exact main SHA and compared their blob IDs with the PR diff.
Performed a three-way file comparison against merge base `95922fac01dbd29865735e98dc92528f40f51eb9`.
The resolution is based on the exact dev tree. Executable content is unchanged; the only source-file edit is the session module's leading documentation comment (verified by stripping block comments and comparing).
PR 730's CircleCI gate passed at `16e981f01d88f107c17c54c913c946a7069392fd`:
https://app.circleci.com/workflow/c1838327-d784-4ed7-8713-56e17dc1bea6/job/cd80054b-d09f-4e0f-9797-3cad600640d8

No full local monorepo test run was performed in this reconciliation environment. The final source candidate's CircleCI gate is still required before promotion.

## Release boundary and handoff

Production has not changed. Complete the PR 730 preflight follow-up (AI Search ID handling and missing/mismatched resource responses), then validate the combined candidate.
Promote dev to staging to main through PRs. Publish only through the protected CircleCI on-demand workflow with reviewed evidence, rollback snapshots, deployment markers, and a success-only `spine-release-*` tag.
The CircleCI browser connection is currently timing out; do not treat that as a successful Chunk task or deployment.
Rollback of this reconciliation is a source revert; no runtime resource was mutated.

Trace: SPINE-AUTH → SPINE-CAP → SPINE-VERIFY → SPINE-OPS
