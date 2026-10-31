# Protected CircleCI auth release — source evidence

Date: 2026-10-31. Candidate: PR #727. Trace: SPINE-AUTH → SPINE-CAP → SPINE-OPS.

## Source and read-only checks completed

- The full `scripts/release/circleci-release-plan.test.mjs` suite passed 71/71 locally using Wrangler 4.76.0 and the 20 release target configuration files from the candidate. The initial CircleCI failure was reproduced as an obsolete test assertion about the marker branch shape; the corrected full suite passed. The new CircleCI gate is pending and must pass separately.
- `node --check` for the release planner, test, and both MCP version checks, plus `bash -n scripts/release/circleci-production.sh`, passed. Focused command-recording tests exercised source binding preflight before dry run, the protected marker lifecycle, exact production-lane rollback, and normal versus incomplete rollback marker flags.
- Pure source tests compare production Neon Auth issuer URLs and D1 membership IDs for the MCP connector and public MCP gateway with the Gateway configuration. Mock active-version tests require the deployed bindings to match. The public MCP gateway domain test rejects an absent, conflicting, or incorrectly flagged custom-domain owner.
- A separate read-only connected Cloudflare inspection on 2026-10-31 found that the public MCP gateway custom domain belongs to the expected production Worker with `enabled=true` and `previews_enabled=false`. Web and Marketing active domain owners were enumerated; the revops DNS record was absent. The then-active Gateway, MCP connector, public MCP gateway, and Web Worker versions lacked `NEON_AUTH_URL`, although the candidate source config includes it. This is an observed pre-release baseline, not a successful candidate binding or post-deployment check. No live configuration was changed.

## Controlled rollout

The on-demand CircleCI candidate must be run from protected `main` with `release_mode=release`, reviewed `release_candidate_evidence`, and explicit `release_services`. For the combined auth/registry/workbench candidate, review the exact target list `mcp-connector,mcp-gateway,gateway,web,marketing`; the planner orders dependencies before gateway and keeps Web/Marketing paired. `dry_run=true` runs `validate-production` without publication or a success marker. The manual `approve-production` hold precedes `publish-production`, which uses the restricted production context and serial group. This document is not approval to start that pipeline.

The publisher checks source and active versions before mutation, then plans one CircleCI `production-batch` marker at the immutable source SHA, sets RUNNING before the first Worker upload, verifies active bindings and health after deployment, writes `release-receipt.json`, persists the `spine-release-YYYYMMDDTHHMMSSZ-<SHA12>` tag, and only then sets marker SUCCESS. The receipt enumerates exact targets and their previous/deployed Worker version IDs; connector binding verification is recorded separately from an HTTP health smoke.

## Rollback and unresolved gates

On failure before tag persistence, the orchestrator restores recorded Worker version IDs in reverse order and restores the recorded Web/Marketing domain snapshot. The CircleCI marker becomes FAILED; if any Worker rollback or domain restoration fails, `--keep-target-version-live` prevents a false claim that the previous batch is serving. A marker transport failure after tag persistence produces an explicit reconciliation incident message and does not roll back a verified tagged release behind its success tag. An operator can use the receipt's exact version IDs and frontend route artifact for reviewed rollback.

The normal path requires a single 100%-active public MCP gateway Worker and existing ownership of its custom domain. Its owner was observed in the read-only baseline above, but CircleCI must recheck that ownership, active-version percentages, source bindings and affected frontend routes at deployment time. The active candidate's Neon and D1 bindings, post-deployment health and route ownership, authorized host connection reuse, end-to-end signup/workbench/execution, CircleCI publication and rollback remain unverified. An absent Worker or ownership change blocks validation; first publication in that case needs a separate reviewed bootstrap plan. No production mutation or secret change occurred in this PR.
