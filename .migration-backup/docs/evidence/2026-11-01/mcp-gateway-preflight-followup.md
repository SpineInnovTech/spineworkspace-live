# MCP gateway preflight follow-up — 2026-11-01

Status: Proven locally and with read-only resource checks. Final CircleCI gate and production publication pending.

## Source and scope

All previously open PRs were merged into dev first: PR 730 at e5be50f506158be26733d513041106600b81418a, followed by reconciled PR 705 at 3b7fbc3c6c3d79f3c617aea631d31afe8ac3d984. GitHub's open-PR endpoint returned an empty list.

Chunk's PR 730 fixed the three stale production references that blocked pipeline 363 / publish-production 379 (Cloudflare error 10041). Review found that the new preflight accepted null KV/Vectorize results and looked for AI Search names although the API returns an id.

## Change

- Require each KV namespace result to identify the configured namespace.
- Require each Vectorize result to identify the configured index.
- Use the exact AI Search instance GET and match its id; avoid incomplete list pagination.
- Reject malformed Worker inventory instead of accepting an unusable response.
- Load Wrangler in the command entry point so pure preflight checks can run independently. Production config parsing still uses Wrangler.
- Add resource identity, malformed-response, API-error and exact-instance-path regression tests.

No auth, tenant, secret, Worker, domain or deployment-marker configuration changed in this follow-up. Existing production approval, rollback, success-tag and failure-marker handling is retained.

## Validation actually run

- Node 24 syntax check of scripts/release/mcp-gateway-version.mjs: passed.
- node --test --test-name-pattern='^assertMcp' scripts/release/mcp-gateway-version.test.mjs: 56/56 passed.
- Python tomllib parsed the actual production Wrangler source and checked the corrected KV ID, SPINE service, and absent optional AI Search binding: 3/3 passed.
- Executed the corrected resource-check function through the Cloudflare connector using read-only GET calls: passed for the configured KV namespace, all nine service bindings and Vectorize index.
- Confirmed the Cloudflare API schema uses KV id, Vectorize name and AI Search id.

The three Wrangler-dependent config tests were not run locally; Wrangler and a full checkout are unavailable here. The Python config checks are separate proof, not a claim those Node tests ran. Full gate, typechecks, Wrangler dry-run and authenticated production journey remain pending in CI/release.

## Rollout and rollback

Follow the existing dev → staging → main PR sequence after the exact candidate's CircleCI gate passes. The source fix alone does not publish anything.
Use the protected on-demand-production workflow for mcp-connector,mcp-gateway,gateway,web,marketing, with evidence pointing at the reviewed candidate.
Capture the existing versions and route owners, retain production markers, and let the workflow emit a spine-release-* tag only after success.
If publication fails, keep its FAILED marker and verify the workflow restores the prior versions and routes. Source rollback is a revert of this follow-up; no resources were created.

## Handoff

CircleCI browser access continues to time out and no Chunk CLI authentication is configured in this environment. The existing Chunk repair was reviewed and merged; this follow-up closes its reproducible review gaps. Do not launch another duplicate Chunk task without checking the existing task status.
Main still identifies the prior reviewed candidate; Marketing production remains the October 25 version until a successful protected release is verified.

Trace: SPINE-VERIFY → SPINE-OPS
