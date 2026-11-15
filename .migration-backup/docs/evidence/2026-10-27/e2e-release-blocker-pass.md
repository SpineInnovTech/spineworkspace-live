# Dev integration and first end-to-end release blocker pass

2026-10-27. User instruction: commit completed work into dev, then begin the end-to-end blocker and go-live flow.

## Integrated completed work

PR #668 (https://github.com/SpineInnovTech/spineworkspace-live/pull/668) merged all eight completed commits through `7e2700aa4c983be47052e71ac88c559ad396450a` into `dev` as `86e9b0b7d3c99971afc8ae766d0056388a75fe6a`. Their full history and per-commit evidence are preserved. No unrelated open PR was merged, closed or overwritten. The source tree was clean before this continuation.

The pre-branch guard reported one existing dev promotion commit. The explicit user sequence authorizes finishing this integration before the release work; the feature-to-dev lane check passed. The standard GitHub merge API accepted the merge without a protection override. CircleCI was pending at that point. Neither staging nor main was promoted.

## Fixed blockers

1. Successful MCP OAuth exchanges wrote `connected_via: "oauth_exchange"` into the host report's numeric summary. The strict Workbench discovery contract then rejected the response. New receipts keep connection metadata in evidence and actual counts in summary; empty scopes no longer invent four capabilities. Gateway readback removes only that exact known field from older OAuth summaries, preserves attestation and stored evidence, and leaves malformed counts detectable. The connection-status reader recognizes canonical `openai-chatgpt` and legacy `chatgpt` while keeping report receipt separate from projected data readiness.
2. Test Workbench server bindings pointed at production Gateway. Both `GATEWAY` and `PROJECTION_CANVAS` now target `gateway-test`, and `app.test.spineworkspace.com` is explicitly routed to the test app.
3. Marketing test builds fell back to production signup and solution destinations. Build-time and Worker-runtime URLs are now explicit per environment. Test/preview solution links use the already-supported preview pages on that marketing origin; production keeps the requested solution subdomains. All shared navigation/card/insight/redirect consumers use the environment-aware entry helper.
4. Gateway test CORS admits the test app for credentialed requests. The test marketing site is allowed only through credential-less public form routes, preserving the existing boundary.

The OAuth host-first provisioning test fixture was updated to use the already-integrated atomic provisioning contract and verify the hashed tenant/primary workspace IDs. This is a test fixture correction; no new provisioning implementation or live identity claim is introduced.

## Verification

- 78 backend checks: OAuth consent/code/token/replay, current and legacy host receipts, tenant-scoped estate readback, actual SQLite workspace provisioning and public-form CORS.
- 20 web checks: host discovery, connection status and mounted host-estate panel behavior.
- 398 marketing checks, including environment URL/build parity and existing navigation, domain, pricing and middleware regressions.
- Two local Playwright journeys at 1440px and 390px: Solutions → Account Success door → test signup, checking all 32 rendered solution links remain on the test marketing site and the signup return retains the Account Success projection. No page errors. Test host requests were routed to the local build; signup navigation was intercepted at the auth boundary. These are navigation checks, not successful real authentication.
- Web and marketing TypeScript and affected frontend ESLint pass; backend scoped lint has no increase against its existing baseline.
- All 31 architecture boundaries, deployment-policy check, eight-worker build-manifest check and whitespace checks pass. Documentation checks retain the exact same 20 baseline violations.
- Gateway and Connector Sync named TEST release validation passes. Loader is rejected as an unsupported named release target.
- Direct Wrangler dry-runs build Gateway TEST, Connector Sync TEST and Loader staging; each still reports configuration warnings. A compiled bundle is not permission to ignore those warnings or proof that referenced live resources exist.

Local logs, navigation script/results and audit notes are retained in `/workspace/e2e-release-evidence`. No live deployment, secret change, database migration, account signup or external host action occurred in this pass.

## Read-only live findings and next release work

Cloudflare account `3b815e3cd31a7ce892c2c65ea8873387` was inspected through the connected Cloudflare API, returning names/types/IDs rather than secret values or customer records.

1. **Test environment is incomplete.** The Worker inventory returned only `spineinnovtech-marketing-test` and `spineworkspace-integration-management-mcp-test` as test/staging Workers. The expected Gateway, Workbench, product marketing, Connector, Loader and Connector Sync test Workers were absent. Querying configured test D1 `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` returned HTTP 404 / 7404. Reconcile/provision the actual isolated test resource inventory and checked references before deployment; never point the test journey at production to hide these gaps.
2. **Initial-load and sync deployment bindings are missing.** Live production Loader settings lack `CONNECTOR_STATUS`; its source was fixed in the previous commit, but that version is not deployed. Live production Connector Sync lacks `SYNC_QUEUE`; its named production config also lacks the producer. TEST Connector Sync lacks queue and scheduler declarations. Loader's named environments omit queue/database/service bindings and use staging/production names outside the canonical test/prod release allowlist. The current release planner incorrectly maps Loader changes to another service. Fix the named release target and complete required environment bindings, then dry-run again before publishing.
3. **Readiness is not established by the schema inspection.** Production D1 contains `tenant_users.principal_id`, tenant Spine configuration columns and the primary workspaces table. Only table metadata was read; this does not certify all constraints/migrations, migration 107, schema ownership or the separate unavailable onboarding/backend patches.
4. **Host completion remains unproven.** Dynamic OAuth client IDs are opaque; the existing producer still lacks trusted client-to-host association. A tenant inventory receipt is not a principal-correlated installation/revocation receipt. The real host app install/return entry point remains unavailable in the checked descriptors. Do not infer ChatGPT connection from arbitrary IDs or existing business rows.
5. **Continue the same journey.** After the isolated test environment and trusted host association are available, wire first-data initiation from the current entry path, verify useful authorized projections, run the bounded action and independent readback, then prove logout/login continuity. Preserve the normal SaaS UX and background full-sync separation. Activation/integration/graph/logo work remains sequenced after this foundation.

Other previously recorded execution/model authority, replication, scheduled execution/memory lifecycle and release-evidence gates remain open. The separate Workbench recovery PR #665 remains outside this integration and needs reconciliation before it is incorporated into a release.

Rollback: revert this continuation to restore the previous receipt reader and environment URLs; it contains no database migration. The completed-work integration in #668 remains separately reviewable. No production activation is claimed.
