# Combined host-entry and dependency candidate

Date: 2026-10-28. Status: **Proven locally; production release blocked.**

The candidate combines host-entry commit `a7cfc2bbd20899a78a56c75b450531a167ca5326` and dependency commit `d70e6c940dbacfcac65d35f58cfa2965c56091d3`, both based on dev `457aae9cb03bbcd37c98c4fd7e84987a8db948c5`. Their only merge conflicts were the changelog and traceability entries; both entries were retained. The final merge adds this evidence without another runtime change.

## Result and evidence scope

The combined source preserves canonical host metadata, environment-specific OAuth authority, legitimate application continuity and verified workspace routing while updating the affected compatible dependency families. See the [host-entry evidence](../2026-10-27/host-entry-and-test-access.md) and [dependency evidence](../2026-10-27/compatible-dependency-remediation.md) for the implementation, isolated earlier proofs and rollback boundaries. All 13 canonical domains and existing aliases remain in scope. No domain is selected as the mandatory proving ground.

Node 22.19.0 and repository-pinned pnpm 10.4.1 were used. Frozen offline installation and explicit native rebuilds passed. The following checks ran against the combined runtime source and lockfile:

| Check | Result | Artifact under `/workspace/artifacts/production-readiness/` |
| --- | --- | --- |
| Governed chain, forced execution | 1,058 passed; 139 existing skips; 15 successful tasks, no cached tasks | `combined-candidate-governed.log` |
| Full Gateway suite | 874 passed; 5 existing live tests skipped | `combined-candidate-gateway.log` |
| Web authority and full types | 390 passed across 27 suites; typecheck passed | `combined-candidate-web.log` |
| Runtime boundary gate | 181 passed; seven service typechecks passed | `combined-candidate-runtime.log` |
| Signals, preflight and gate propagation | 37 Signals, 12 preflight and 7 propagation tests passed; Signals strict types passed | `combined-candidate-static.log` |
| Architecture, deployment policy, binding and evidence checks | Passed; existing binding warnings remain visible | `combined-candidate-static.log` |
| Web browser, five nested suites | 90 passed, one worker, zero retries | `combined-candidate-browser.log`, `combined-candidate-browser-report/` |
| Gateway and MCP Connector production dry-run bundles | Passed with explicit configuration paths and `--env prod` | `combined-candidate-gateway-bundle.log`, `combined-candidate-mcp-connector-bundle.log` |
| Web production OpenNext build | Passed with Next 16.4.1 and explicit production entry origins | `combined-candidate-web-production-build.log` |

Browser execution imported the repository's nested Playwright configuration through an external local-Chromium wrapper, with the local governed Gateway enabled and fresh services. Database, Cloudflare, Govern, Pipeline, Infisical and Descope management credentials were explicitly emptied in the launch environment. After completion the remaining owned mock process was inspected: all eleven named variables were empty. Next and browser processes had already exited, so retrospective inspection of those processes is not claimed. The owned mock process was then stopped. Process evidence is in `combined-candidate-process-isolation.json`.

These browser results use authentication/provider/persistence fixtures. Development navigation emitted destination-stream-abort diagnostics without assertion failures; passing assertions do not establish clean production runtime logs. The generated Next AGENTS heading change was excluded. Marketing's earlier 404 unit tests and 40 browser cases, mobile accessibility captures and One Access build remain scoped to the dependency candidate; unchanged Marketing code was not redundantly retested here. Eight additional application builds remain unverified.

The completed Web build retains existing warnings about the removed Next `eslint` option, experimental OpenNext Node middleware and generated dependency comparisons with negative zero. It does not run Web types internally; the separate full Web typecheck above passed. None of these build outputs was published.

## PR 686 review: actual TEST session issuance

Review found that the new strict bridge expected TEST application claims, while the actual signup/login handlers still defaulted to production claims. TEST lacked explicit `AUTH_ISSUER` and `AUTH_AUDIENCE`. A shared application-auth configuration now drives minting, session classification and application verification; TEST declares its exact issuer/audience, and social callback defaults follow that same application origin. Production configuration is unchanged.

The related semantic-tools path also retained production MCP defaults and a permissive legacy verification fallback. Native semantic credentials now pass the existing strict signature/issuer/audience/expiry verifier against the resolved current app or MCP surface before classification. Unmatched native credentials cannot enter through the legacy fallback. Configured Descope verification and opaque access keys remain separate, and delegated scopes are preserved.

Eleven new tests use the actual Gateway signup/login handlers with real local SQLite, then pass their issued tokens through the continuity bridge and semantic tool entry. They cover explicit TEST configuration, OAuth-derived and environment-only defaults, unchanged production, opposite-deployment rejection, public MCP audience rejection, social callback/state consistency, same-key production MCP denial and configured opaque-key verification. Original issuance fails five of the first eight tests; the unsupplemented semantic path fails both new cross-environment negatives. Three older semantic fixtures were corrected to carry TEST claims when running in TEST.

The final Gateway patch passed 885 tests, with five existing live tests skipped, plus its full typecheck. Logs are `gateway-semantic-native-tests.log` and `gateway-app-auth-environment-validation.json` under the external evidence directory; the parent also ran the earlier issuance-only version with 882 passing tests and types. The actual-issuance suite is now part of the required runtime gate. This proof is local native-session behavior, not live Descope signup or host acceptance. Original candidate CI passed before this review fix; the new revision requires its own CI result.

## Release decision and ordered remaining gates

The compatible production audit reduced critical resolution findings from 15 to 0 and high findings from 49 to 33. Remaining dependency advisories and peer compatibility constraints require remediation or evidence-based disposition. This is not reconciliation of GitHub's default-branch alert count.

1. Reconcile and provision the exact TEST substrate and real service dependency cycle, preserving existing resources. The read-only plan identifies one Signals D1, dedicated Hermes and Knowledge KV namespaces and three queues; no resources were created by that plan. Remove obsolete Store and unused Workflow dependencies truthfully. Repair tenant scope and memory queue dispatch before activating affected consumers.
2. Finish verified model admission, registered host execution and independent provider readback. ChatGPT is selected; no authorized live workspace has been identified. OAuth connection metadata alone does not grant model or business-action authority.
3. Complete initial real context, structured proposals, durable pending-action resume, memory lifecycle and full-sync continuity. Storage upload success must correspond to actual persisted bytes and scoped readback.
4. Obtain fresh live signup, membership, approval, execution, canonical refresh and return/resume evidence, plus the required visual and accessibility acceptance. Protected production promotion remains blocked until these gates pass.

The earlier create-only vault repair produced one previously absent context assertion; it is documented in the host-entry evidence. This combined validation performed no deployment, live schema change or customer action. Retain the new unbound key and existing resources during source rollback. Use the existing protected release lane and immutable prior artifacts; do not restore permissive authority behavior or silently discard dependency findings.
