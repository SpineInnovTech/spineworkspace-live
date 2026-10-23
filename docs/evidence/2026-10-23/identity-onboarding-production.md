# Sign-in recovery and onboarding presentation

The user reported "Sign-in was interrupted. Please try again" and asked to remove tenant IDs and MCP URLs from onboarding, then explicitly directed testing in production rather than test hosts.

## Implementation and proof

- Descope embedded flows receive an explicit current-origin login/signup return URL. Only a canonical internal destination is retained; provider codes/state and external next URLs are excluded from a new return URL.
- Provider failure exposes a manual restart that remounts the flow without retrying the Gateway exchange or disclosing provider payloads. Existing verified-session exchange and fail-closed membership remain authoritative.
- Role onboarding no longer displays or prefills the membership's technical name, and replaces MCP setup instructions with an optional canonical Connect tools link. Organization and confirmation steps display a user-facing label separately from the existing membership ID. Existing membership is passed explicitly so this route cannot mistakenly create another organization.
- RED: two auth regressions and two onboarding regressions failed on the preceding implementation. GREEN: 87/87 tests across 17 files, including provider retry, same-origin login/signup returns, rejected external destination, repeated query context, hidden membership IDs, and existing membership propagation. Affected lint has no errors. Web typecheck and production Next/OpenNext builds pass; production Wrangler dry runs pass. Marketing's full suite remains 106/106.

## Live failure diagnosis

The Google-button browser probe reached Cloudflare Error 1102 on the test host, without reaching Google's account page. The exact ray a4f14c395aeccd6e, 2026-10-23 14:05:38 UTC, correlates with Worker telemetry: spineworkspace-web-test, outcome exceededCpu, 10 ms CPU, 13 ms wall time. A 30-second frontend CPU budget is configured for the new version, subject to Cloudflare accepting the existing account entitlement. No account plan or subscription change is included.

The user approved selecting Descope project P3KImUawqbaEhUX8Ihoep2ojGTNt, but the connector returned access denied. The currently connected account cannot audit this project's flow. No provider settings, identities, or credentials were changed, and no successful authenticated journey is claimed.

## Rollout and rollback

Rebuild both browser apps against production public URLs, stage exact frontend versions with existing bindings and secret preservation, then activate their pinned versions through the existing Cloudflare connection. This follows the user's explicit production testing instruction; formal Account Workbench visual certification remains incomplete, as recorded in product-ia-release.md. Identity/Gateway/MCP protocol ownership, storage, and data are unchanged.

Prior production web version: 75e182e2-39a5-4cd9-8daa-8ec2e384de2f.
Prior production marketing version: d0189d95-b158-4fc5-b337-246341263167.
Rollback means activating the recorded prior version on that same Worker. Actual version/deployment receipts and browser results follow after publication.
