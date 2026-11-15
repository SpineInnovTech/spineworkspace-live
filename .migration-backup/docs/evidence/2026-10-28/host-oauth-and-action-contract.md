# Host OAuth and action contract repair

Date: 2026-10-28. Base: `3d99237c63b24b44ec679d0ee67699e0355d5314`. Status: **Proven locally** for these repairs; **Blocked** for production release. ChatGPT is the selected host. The common contracts serve all 13 canonical domains; no domain is fixed as the acceptance case.

## Customer impact and changes

Public MCP clients now use S256 PKCE without an issued client secret. Authorization codes bind the exact client, registered redirect, issuer, resource, consenting subject, tenant, permissions and expiry. Confidential clients authenticate on both code exchange and refresh. Failed client authentication cannot consume a legitimate refresh token.

Code redemption uses an atomic insert into the existing D1 revocation ledger before issuing tokens. Two requests can read the same stale KV code, but only one can consume it. Missing storage, failed or ambiguous persistence, replay, mismatched bindings and expired codes fail closed. A signing or refresh-persistence failure after consumption requires authorization to restart.

Requested and consented permissions are intersected with the current client allowlist throughout authorization, confirmation and redemption. Empty or disjoint sets are denied. Changing the registry after the consent screen cannot substitute a newly granted write permission. Existing refresh membership, tenant, rotation and scope-intersection checks remain enforced.

The canonical and packaged `prepare_action` schemas now advertise the structured input already accepted by the handler. The canonical output schema includes the plan/decision references, reasons and provenance the handler actually returns, so a validating MCP client can consume it. Both catalogs retain 29 tools. Preparation still routes through Govern and does not execute or approve an action. Dynamically registered clients retain their existing read-only grant.

Changed runtime boundaries: `services/mcp-connector/src/lib/oauth-auth-server.ts`, `services/mcp-connector/src/index.ts`, `services/mcp-connector/src/continuity-bridge.ts`, and `packages/spine-network/src/index.ts`. No model, provider credential, host executor authority or domain selection is inferred from OAuth.

## Verification

Pinned Node 22.19.0 and pnpm 10.4.1; no dependency or lockfile changes. Eleven database, Cloudflare, service, vault and Descope authority environment variables were removed for root validation. The full MCP suite used a throwing external-fetch guard; individual tests explicitly supply local fixtures. Actual HTTP handlers, the committed OAuth SQLite schema, SDK clients/transports and JSON Schema validation are exercised. Descope, Govern and provider responses remain fixtures.

| Integrated check | Result | Local artifact under `/workspace/artifacts/production-readiness/` |
| --- | --- | --- |
| Full MCP Connector suite, including all three repairs | 319 passed, 23 files, zero skips | `host-contract-integrated-mcp.log` |
| Packaged MCP client suite | 22 passed, 2 files | `host-contract-package-tests.log` |
| MCP Connector and packaged client typechecks | Passed | `host-contract-types.log` |
| Public MCP package build and declarations | Passed | `host-contract-package-build.log` |
| Explicit MCP Connector TEST and production dry-runs | Passed; no deployment | `host-contract-bundles.log` |
| Architecture, deployment policy and governed bindings | Passed | `host-contract-boundaries.log` |

The 39 new code-binding/scope/failure tests reproduce 37 failures against their unchanged baseline; the other two cases already passed. The 15 refresh tests reproduce four baseline failures. The 23 action-contract tests reproduce twelve baseline failures. Candidate counts are combined above, not added again. A separate reviewer reproduced consent drift and missing refresh authentication before the corresponding fixes were integrated. Fourteen evidence and required-gate failure-propagation tests also pass.

Concurrency proof holds a code visible in KV for every request and uses SQLite's actual primary key: one success, one rejection, one code record and one refresh token. Later replay remains rejected. Failure injection also covers an insert that commits but whose response fails, unsuccessful D1 metadata, signing failure and refresh insertion failure. No returned token or fabricated success is accepted for those failures.

The affected suites already participate in the required governed-chain CI gate. Backend-only changes did not rerun earlier browser acceptance. Static checks still report existing configuration warnings in other services; they are not evidence of a deployed or isolated TEST fleet.

## Compatibility and retained limitations

- Existing codes without the new binding fields and public authorization transactions without S256 must restart. Earlier dynamic registrations advertised `none` while storing a generated secret; those records remain confidential until the client authenticates or re-registers. No registry rows were guessed or rewritten.
- Confidential clients retain Basic or posted-secret compatibility. The old registry does not persist the exact advertised authentication method, so method pinning is not claimed. A public refresh requires its bound client ID and no secret.
- Authorization-code grants now treat an empty allowlist as no grant. The legacy machine-grant scope helper is outside this patch. Refresh retains its existing intersection behavior, including an empty, non-authorizing scope when all permissions are removed.
- Code-consumption records use purpose-separated, issuer-bound hashes in the existing ledger. There is no migration or new expiry column. Codes retain their explicit ten-minute expiry and KV TTL; hashed audit records currently remain indefinitely. Retention needs a reviewed cleanup policy that cannot reopen replay.
- Browser consent transactions still use KV get/delete; concurrent confirmation is not made transactional by this repair. Current membership is rechecked at existing consent/refresh/resource boundaries; this is not a claim that every revocation race or host authority boundary is finished.

## Remaining release gates

1. Reconcile the complete TEST dependency graph, deployment authorization and isolated data bindings before real Worker activation. Hub's TEST lane and schema, shared Vectorize references, paired assertions and complete release mapping remain open.
2. Admit requested semantic write/think scopes through explicit policy-backed user consent. Default read-only ChatGPT registration does not become a write grant through this repair.
3. Bind a registered host consumer to the immutable Govern plan, current membership/delegation and approved target/field assertions. Complete asynchronous execution and independent provider readback; a host success report alone is insufficient.
4. Confirm canonical persistence, refreshed projections, durable return/resume, storage and memory continuity. ChatGPT OAuth does not supply a backend model credential; retain the models.dev → admitted host/platform route → AI SDK path.
5. Run fresh live signup/login and returning-user acceptance in the user's identified workspace, plus the required UI/accessibility checks. That workspace is still unspecified. Local fixtures and green CI cannot establish production readiness.

## Rollback and deployment status

No Worker, route, queue, schedule, schema, credential or customer action changed in this step. Source/package build success is not publication. Use a forward-compatible fix if a deployed client cannot reconnect; reverting to unbound codes or unauthenticated refresh would reopen the defects. Preserve consumed-code ledger records and existing refresh revocations.
