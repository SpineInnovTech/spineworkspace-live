# Integration connection readiness

Status: **Proven locally**; fresh CI and protected publication are pending.

## Problem and evidence

The production Integration Manager showed an alphabetical catalog with setup-only entries ahead of configured tools. The reported Airtable page had a disabled Connect control. Claude and Cohere also appeared as business tools because the filter omitted the canonical `ai_model` category.

Read-only checks on 2026-11-10 confirmed that Nango Prod has a configured GitHub OAuth integration. The live Connector returned HTTP 200 with a GitHub configuration revision and no Airtable/Slack revision. Cloudflare telemetry also recorded HTTP 200 for the Gateway-to-Connector catalog request. Source inspection and the Board-to-Connect regression show that GitHub's readiness survives serialization. No evidence established a universal Connect failure or a credential mismatch. The user then reported that the direct GitHub page showed “Tool catalog unavailable.” A subsequent read-only telemetry check at 08:41:55 UTC found an actor-verification HTTP 503 followed by a catalog HTTP 401. The catalog request had **no Authorization header** (only header names were inspected). This establishes a concrete credential-forwarding failure in addition to the discovery defects.

Platform verified the cookie once to resolve the Board actor and independently verified it again before forwarding. React’s Server Component cache does not memoize route-handler calls; a failed second verification dropped the credential, and Board still sent an anonymous upstream request. The same forwarding pattern affected multiple Console panels and integration actions.

The Gateway also swallowed connection-owner errors into an empty readiness list. That made an outage indistinguishable from missing provider setup.

Safe aggregate telemetry also found three tenant-rate-limiter failure events at 08:41:55 UTC, coinciding with the actor 503. Actor traffic between 08:40 and 09:05 included 27 successes and one 503. Source writes the same tenant/user/minute KV key on every authenticated request. [Cloudflare limits same-key KV writes to one per second](https://developers.cloudflare.com/kv/platform/limits/); parallel panel reads can therefore cause this limiter to return 503. The underlying exception text was not available, so the precise KV failure is inferred from the source and timing, not asserted as directly observed.

A further browser regression reproduced the user's sidebar-only report: after a valid Context page, failed session verification during client navigation to Capabilities left the main panel with zero characters while the layout persisted. Thirty-two page guards returned `null` on a missing viewer. They now retain the same authorization check and return a shared session-recovery section with a normal full-page retry and the validated One Access sign-in destination. No template or layout remount behavior changed.

## Change

- Resolve the verified actor and exact credential together once per Request, using a private request-keyed Promise. Reuse that credential in Board, Console, integration, activation, workspace discovery and Twin-context forwarding. Never serialize it, reuse it across Requests, forward anonymously or substitute an unverified raw bearer. Gateway still verifies the actual operation independently.

- Present verified providers first under **Ready to connect**. Keep HubSpot's separate account review and company grants. Group catalog-only entries under an expandable setup section; searching opens matching setup entries.
- Exclude `ai_model` from business discovery and direct provider selection while preserving business API-key entries.
- Explain provider setup, unsupported personal methods and disabled states separately. Administrators get a fixed Nango dashboard link; credentials remain in Nango.
- Return HTTP 503 when marketplace readiness cannot be verified. The Console removes stale actions and offers refresh; the public catalog remains available independently.
- Preserve existing user/workspace permissions, provider readiness requirements and server authority. No global connection is attached to a user.
- Replace only the authenticated tenant counter with a native Workers rate-limit binding using a stable verified tenant/user tuple. Keep 100 requests per 60 seconds, denial on missing/error/malformed responses and 429 on exhaustion. Root/dev/test/prod use separate namespaces; all 55 active Worker settings had no native limiter bindings before this change. IP/AI controls are unchanged. [Native counters are local to each Cloudflare location and eventually consistent](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/), not a billing or exact global-quota authority. Production publication and independent metadata readback check the exact binding type, namespace and limits.

## Verification

- Existing baseline: Platform integration/Board tests **11 passed**; Gateway managed-provider tests **14 passed**.
- Updated Platform suite: **272 passed, 9 skipped**, plus **42 Node tests passed**. The skipped optional storage cases are not live acceptance.
- Updated Gateway managed-provider tests: **15 passed**, including malformed/outage responses, refresh recovery and public-catalog independence.
- After the tenant throttle repair, the full Gateway suite passed **1,271 tests** (5 skipped, 11 todo). Regressions exercise eight simultaneous actor reads and connector reads without tenant KV writes, 429 exhaustion, unavailable/invalid binding denial and unauthenticated denial. Gateway typecheck, isolated production Wrangler dry-run and **81 release contract checks** passed. The production build recognizes the native binding; no deployment was performed by that dry-run.
- Platform and Gateway typechecks passed; Platform `build:cf:prod` passed on Node 22.19.0.
- Identity regressions cover the observed actor-success/second-check-outage case, exact credential preservation, cookie precedence, legacy fallback, concurrent bearer resolution, request isolation and no upstream call without a verified credential. Approval-count tests retain denied/unavailable states instead of measured zeros.
- CI on `ee603843a` exposed an existing timing race in the unchanged Context assertion fixture: reordered claims independently sampled the clock and differed only in their issue/expiry timestamps by 4–5 milliseconds. The fixture now reuses the original claim timestamps; runtime signing and verification are unchanged. The existing 26 Web failure identities otherwise match the prior production candidate.
- Context-contracts tests passed **106/106** after the fixture repair. Its package typecheck still reports existing fixture/type mismatches in unchanged `active-context.test.ts`; root lint still stops at the unchanged Portfolio package.
- Local browser fixture: **9 scenario groups passed**, no page errors, zero live provider requests. Verified enabled Connect GitHub, exact selected-provider/scoped dispatch, missing-setup explanation, AI-model/category exclusion, direct-model-link rejection, scoped removal/readback, HubSpot fixture adoption, outage/refresh recovery and 390px layout. Desktop/mobile screenshots were visually inspected.
- Main-panel browser fixtures: **7 panel scenarios and 5 Configure scenarios passed** through actual BFF requests to an authentication-enforcing local Gateway. Context, capabilities/assets/network, MCP registration/readback, 32 schema definitions, 57 route contracts, mapping and policy content rendered. Wrong-workspace/cross-origin writes and member registration were denied; mobile layouts fit. These checks prove populated fixture panels, not production tenant data.
- Session-loss navigation regression passed: recovery content replaces the formerly empty main panel, the configured sign-in link is present, and Retry restores populated capabilities through a full document request while preserving query parameters. Together with the prior scenarios this is **22 browser scenario groups**. Platform tests/typechecks/production build were rerun successfully after the page-guard repair.
- `npm run lint` and `npm run typecheck` were attempted. Existing Portfolio/model-gateway lint findings and agent-registry's missing Node `process` typing remain outside the changed files. The separate Account Workbench visual gate still fails on existing Web tests, its ESM configuration and absent Workbench screenshot artifacts; it is not claimed as passed. This change does not publish Web or Marketing.

The local browser harness and screenshots are in the session workspace under `work/check-connect-readiness-browser.mjs` and `outputs/connect-readiness-*`. No credentials or personal production data are recorded in them.

## Publication and boundaries

The preceding Console release [42775674565](https://github.com/SpineInnovTech/spineworkspace-live/actions/runs/42775674565) succeeded at source `16f2b60937c2f88d375a48fc4198c520bb593c2f`. Independent readback at 08:40 UTC confirmed its six active versions and unchanged routes. This repair requires only **Gateway and Platform** publication through the protected workflow after exact-source CI.

Rollback predecessors: Gateway `4985c026-d455-4ac6-8515-0032ab707444`; Platform `bf20ebd6-b2d6-44dd-aeb0-96ec49dc0c07`. Capture fresh preflight state before activation and independently compare the receipt, active versions and domain ownership afterward.

This repair neither configures missing third-party OAuth apps nor proves user consent, business intake, governed execution or same-Work resumption. HubSpot remains fixture-tested. Nango configuration, provider credentials and business records are unchanged.
