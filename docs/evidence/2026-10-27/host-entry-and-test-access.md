# Host entry, workspace routing and TEST access

Date: 2026-10-27. Baseline: PR #685, merged into dev as `457aae9cb03bbcd37c98c4fd7e84987a8db948c5` after CircleCI passed on `c1477257ad1cd17458c43f8497c5404c73720459`. Production remains blocked. All 13 canonical domains remain in scope; ChatGPT is the selected host, but an authorized live workspace is not yet identified.

## Customer-path changes

| Path | Change | Proof boundary |
| --- | --- | --- |
| Host discovery | Gateway and MCP Connector descriptors advertise the canonical MCP resource in both custom and marketplace modes. ChatGPT, Claude and Perplexity manifests discover OAuth at the auth origin. TEST metadata uses TEST origins; missing or contradictory configuration stays unavailable. | Actual routed metadata tests; no marketplace publication or live OAuth login. |
| MCP authorization | Native tokens require the exact configured issuer/resource and a finite, unexpired expiry. Production native tokens cannot enter TEST by sharing a signing key. Configured-project Descope RS256 verification remains separate; native HMAC tokens cannot impersonate it. | Real signatures and JWKS fixtures; public MCP transports reject application audiences. |
| Application continuity | `/api/v1/spine-network/*` preserves its exact configured application issuer/audience in addition to MCP credentials. This additional audience is unavailable on public MCP transports. Forwarded tenant/user headers come from verified claims. | Full Gateway tests retain the existing application-session entry and cover TEST/prod separation. |
| Private OAuth forwarding | Caller-controlled forwarding labels no longer expose authorization endpoints on the public MCP host. A private Gateway assertion or the exact configured authorization origin is required. | Actual Gateway-to-Connector route tests, including spoofed labels and failed assertions. |
| Model workspace | The verified bounded principal's workspace reaches both model discovery and routing authority. Request-body workspace overrides remain forbidden and another workspace's route remains unavailable. | 28 local route/discovery tests. Existing activation-required and host-handoff responses remain; no model admission, credential resolution or AI SDK execution is invented. |
| Onboarding fixture | The old test D1 shim lacked the provisioner's required transactional batch and expected obsolete readable tenant IDs. It now uses real SQLite transactions and the fixed hash of the fixture principal. | Reproduced before the host change; creation 201, reuse 200 and isolation 403 assertions are preserved. No product guard or schema changed. |
| TEST diagnostics | A GET-only preflight resolves the existing TEST configuration, checks exact account/resource metadata and masked vault-key presence, and fails on missing credentials/resources or non-TEST service references. The existing Secrets Vault workflow gets a trusted-ref operation; local managed credential aliases remain supported. | 12 stub tests and a live read-only run. This does not prove schema, write permissions, matching deployed assertions or customer acceptance. |

The model suites are now required by the Web authority gate. The routed MCP suite and full MCP Connector typecheck join the runtime gate; failure-propagation tests verify that type failures stop it.

## Validation

Full Gateway suite: **874 passed, 5 existing live tests skipped**. MCP Connector: **242 passed and full types**. Web authority: **390 passed across 27 suites and full types**. The runtime gate passed **181 tests and seven service typechecks** covering private identity, continuity and host routes. Seven gate failure-propagation checks and twelve preflight tests pass. Production Gateway/MCP Connector dry-run bundles passed against explicit `env.prod` configurations, and the Web production OpenNext build passed (`host-entry-web-production-build.log`). These are local fixtures, types and bundles, not live business outcomes.

Logs are retained under `/workspace/artifacts/production-readiness/`, including `host-entry-gateway-all-tests-final.log`, `host-entry-mcp-all-tests.log`, `host-entry-web-gate.log`, `host-entry-runtime-final.log`, `host-entry-gateway-bundle-final.log`, and `host-entry-mcp-connector-bundle-final.log`. The first full Gateway run exposed the legitimate application-token regression and stale onboarding fixture; the repaired full run passes. Earlier external-overlay webhook import failures were environment limitations, not weakened assertions.

Read-only Cloudflare Access inventory returned complete empty application lists at both account and `spineworkspace.com` zone scope. The old source claim that Access currently blocks the MCP host was unsupported and is removed. No Access policy was changed; metadata inventory alone is not live endpoint acceptance.

## Recovered deployment access and one missing assertion

The managed environment's existing Infisical bootstrap credential now authenticates through the pinned official MCP. It is supplied by the environment, never fetched from inside the vault. TEST's existing YAML explicitly selects `iw-providers`, vault environment `prod`, path `/`. This is existing configuration, not a newly inferred environment mapping.

The shell-injected Cloudflare token remains rejected. The canonical vault `CLOUDFLARE_API_TOKEN`, resolved entirely in process memory, validates as an active account token and can read metadata for exact account `3b815e3cd31a7ce892c2c65ea8873387`. Values were not printed, saved, placed in command arguments or copied into GitHub/CircleCI.

Masked vault reads and exact active Worker binding/secret-name metadata confirmed that `CONTEXT_FETCH_ASSERTION_SECRET` was absent from both the vault and production Context Fetch, Gateway and MCP Pool. Under the user's blocker-removal authorization, a create-only Infisical MCP operation generated 32 cryptographically random bytes in memory, rechecked a concrete 404 and created that one missing key. Masked readback verified version 1, ID `0f924a84-9d1b-4d16-9f4b-b9b392704155`, created `2026-10-27T18:37:45.858Z`. Nine helper safety tests covered existing-key no-op, denied/unknown absence, duplicate creation and uncertain outcomes. The first helper invocation made no mutation and was corrected to handle the MCP's thrown 404 before the successful attempt.

The helper exposes only get/create and never enables update/delete. The MCP create API has no comment field; the TEST paired-context purpose is in the sanitized audit `context-assertion-creation-audit-final.json`. This was a new key, not an existing-key rotation. No Worker secret upload, deployment, migration, resource creation or production traffic change accompanied it. All five named assertion keys are now present; matching TEST caller/receiver runtime bindings remain to be provisioned together. Preserve the new unbound key during unrelated source rollback.

## Remaining TEST and release gates

The fresh read-only preflight covers 19 release targets plus named dependencies. Of 26 referenced Workers, 25 are absent. One of three D1 IDs, two of ten KV IDs and three of twelve queue names are absent. Connector's Store binding points to obsolete `integratewise-store-staging`; reconcile the source lane instead of creating that obsolete target. Existing TEST Hyperdrive/R2 resources must be reused; Vectorize isolation and exact schemas remain separate checks.

GitHub repository secrets do not automatically reach CircleCI. The new workflow is structurally dispatchable on trusted branches, but current Actions billing/permissions are unverified; historical documentation reports exhausted minutes. The connected GitHub tools expose no new-dispatch operation. The local vault-backed path now works, so diagnostics do not depend on that workflow. The CircleCI bootstrap parameter only creates release-plan markers; it does not provision the TEST fleet.

Next, reconcile the named TEST dependencies and owned bootstrap cycle, provision reviewed missing resources and paired assertions, deploy real immutable artifacts, and prove fresh signup → authorized workspace → useful context → governed proposal/approval → ChatGPT execution → independent readback → canonical refresh → return/resume. The current code still lacks complete model admission, a registered host consumer/readback path, durable pending-action resume and full memory/sync continuity. Remaining dependency advisories and the formal live/visual acceptance gates must also close before protected promotion.

## Rollback

Revert descriptor and transport changes together only to a reviewed compatible version; do not reinstate broad issuer matching or spoofable forwarding to restore a test. Native sessions may require reauthentication against their correct environment. This patch changes no database schema. Preserve exact prior Worker versions and the new unbound vault key; production promotion remains in the existing protected release lane.
