# Platform UI and identity journey readiness

This continues the [local workflow closure](../2026-11-10/platform-workflow-closure.md) on `codex/platform-workflow-closure`. The acceptance boundary is local fixtures. Production, hosted databases, provider accounts, credentials, billing and paid CI are untouched. No live OAuth or external-frontend acceptance is inferred from these checks.

## Changes under verification

- The Console navigation census derives its 59 destinations from the actual navigation catalog. It checks main-panel content, signed-out entry, selected-workspace consistency, operator separation and representative owner-denied/unavailable states. A rendered unavailable panel remains an unavailable capability.
- Connected-host inventory and individual connection details now use the canonical Board scope. Their former scope format caused valid owner reads to return a workspace-change error. Twin evidence links now point at the canonical Twin route, filtered capability searches show an accurate empty state, and outdated MCP inventory success is hidden after a failed read or changed revision.
- Invitation entry exists at the Web identity boundary. The invitation is carried in a URL fragment, scrubbed immediately and retained in a short-lived signed HttpOnly cookie. Verified issuer identity and verified email are required independently by Gateway and Tenants. Signing in for an invitation does not provision an unrelated organization.
- Invitation acceptance requires explicit review of the exact organization, email and role. The owner compares the review hash and fences the accepted record, writes a durable audit, and rechecks the committed membership. The Web entry independently resolves that invited membership before selecting it. Wrong-account recovery preserves the pending invitation; completed Platform handoff clears it.
- Generic consent links lead to recorded access review. They cannot grant scopes or register clients. Actual MCP OAuth consent remains with its existing registered-client, PKCE and authorization transaction owner.
- The account page reads organization-wide host continuity consent from Tenants. Review and cancel precede revocation; exact current-decision verification, transactional revocation/audit, and independent readback precede success. Lost replies remain unconfirmed and reuse the same idempotency key. Legacy grants/connections pages delegate to the configured Platform Console.
- Connecting a tool distinguishes opening the authorization window, waiting for the user and checking the owner. Closing or cancelling the window triggers a fresh check; callback events never grant authority. Duplicate and late callbacks cannot complete a different workspace or provider selection. Failed checks hide stale authorization.
- Provider-access removal requires confirmation and a fresh read of the same disabled connection at a newer revision. Personal HubSpot company grants have an exact owner status endpoint; absence from a list cannot prove revocation. Nango credentials and provider-side consent remain at their existing owner.

## Evidence boundaries

The browser runs actual application components and BFF routes against isolated synthetic transport. Owner tests separately exercise real local SQLite, issuer signature validation, current membership, atomic audit writes, stale review, replacement grants and interrupted acknowledgements. No application mock login or provider credential is introduced into deployed code.

The original UI/auth pass added six access, invitation and exact company-grant status operations without its own migration. The subsequent owner closure brings the registry to 132 operations and includes migrations 0021 and 0022 plus earlier prerequisites. See [the consolidated candidate](consolidated-candidate.md) for current source, dependency and release evidence.

## Remaining gates outside this fixture pass

- Hosted identity/provider consent and independent frontend handoff still require a separately authorized acceptance run. Cross-site `lovable.dev` renewal is not established by same-site fixture proof.
- The original census's unavailable API-key, domain-role and registry panels have subsequent owner-backed source cohorts; their deployment and live acceptance remain separate. [Durable keys](durable-api-keys.md) now have issue/read/revoke and bounded machine-read fixture proof. Consult the consolidated source/release evidence for current domain and registry status rather than interpreting this earlier census as final availability. Dynamic MCP execution remains separate from inventory activation.
- The dependency totals recorded by the original UI/auth pass are historical; subsequent dependency and release reviews own the current result. Existing Web lint warnings and the broader architecture crosswalk remain separately tracked.

## Local verification

| Check                                                            | Result                                                                                                                                 |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Navigation census                                                | 59/59 destinations; 59/59 signed-out boundaries; 14 recovery/access cases; zero browser errors or product mutations                    |
| Retained operational browser workflows                           | 22 replacement panels, 3 additional panels, 12 workflow groups; zero browser errors                                                    |
| Tool connection and access browser workflows                     | 12 scenario groups; zero browser errors or external requests; includes direct connection-detail navigation                             |
| Public entry, identity and Platform onboarding browser workflows | 10 scenario groups; zero browser errors; actual Marketing/Web/Platform and local profile/invitation/provisioning owners                |
| Public Marketing browser coverage                                | 44/48 initially; all four outdated assertions corrected, affected three files20/20; remaining28 already passed, no skipped/flaky tests |
| Whole-workspace type checks                                      | 116/116 tasks                                                                                                                          |
| Whole-workspace lint                                             | 19/19 tasks; existing 1,617 Web warnings remain                                                                                        |
| Platform                                                         | 654 tests plus 42 Node checks                                                                                                          |
| Web                                                              | 4,666 tests                                                                                                                            |
| Gateway                                                          | 1,516 tests; 5 skipped and 11 TODO remain excluded                                                                                     |
| Tenants                                                          | 279 tests                                                                                                                              |
| Gateway public registry                                          | 120 operations; route/contract checks pass                                                                                             |

The broader package counts above are the original UI/auth pass snapshot; the [consolidated verification receipt](consolidated-verification.json) records current counts; later consolidation validation owns their current totals. The [route-by-route census](platform-page-readiness.md) originally recorded 36 rendered pages, 20 with unavailable evidence in that fixture, and 3 explicitly unavailable capabilities. It does not label unavailable states as functioning owner workflows. Later owner cohorts supersede the three capability placeholders; separate operational and identity/connection browser proofs exercise happy paths and durable-owner tests cover persistence and authority.

Receipts: [navigation](platform-readiness-browser.json), [operational workflows](platform-workflow-panels-browser.json), [connection and revocation](platform-integration-readiness-browser.json), [latest public entry/identity/onboarding](marketing-auth-entry-browser.json), [public browser suites](marketing-browser.json), [original local suites](ui-auth-checks.json).

The latest identity proof starts with the actual Marketing CTA, preserves Account Success return intent, signs up and verifies synthetic email, creates the organization through its retained owner, and admits the allowed personal profile through the actual Gateway owner before rendering workspace setup. It then exercises the separate verified Console handoff into Integrations, invitation review/acceptance and the same Work return, current-scope renewal, account switching, stale-review refusal, interrupted readback recovery with one audit, expired invitations and expired-session recovery. Business profile, provider connection and first-data readiness remain unconfigured in this fixture. Platform entry itself still does not require a solution Workbench profile. See the [identity detail](auth-entry-readiness.md) and [public-entry acceptance](public-entry-browser-readiness.md).

A screenshot review also corrected the shared evidence label: a missing verification timestamp no longer prints the contradictory “verified unverified”; it explicitly reports that the verification time is unavailable. All four [frontend production builds](frontend-builds.json) passed: Platform, Web, Auth and the legacy Console. These were isolated local builds with external fetches blocked; no deployment was performed.
