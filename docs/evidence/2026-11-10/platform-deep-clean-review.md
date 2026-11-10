# Shared Platform review and local cleanup — 2026-11-10

> Historical baseline review. The subsequent [workflow closure candidate](platform-workflow-closure.md) supersedes the remaining-placeholder, read-only approval, auth compatibility and lint findings below. Those original findings are retained as the audit trail; they are not the current candidate status.

## Verdict and scope

The shared Platform is **partially implemented, not complete or ready for an
unrestricted frontend cutover**. Passing package tests did not establish that
each Console screen has a working owner, durable state, current authorization,
or a verified live journey. The user requested a full local review before
spending more on CircleCI or GitHub Actions. No remote CI, push, merge,
publication, provider mutation, credential change or billing change was made
for this cleanup.

Baseline: `0a862631ebaa38345980cefdc6f01a0ac0b2907a` on `dev`, PR #799, followed
by the uncommitted local repairs described below. PR #794's Platform assembly
is already part of the source history. The last observed production release
predates these repairs; local success is not evidence they are published.

The existing Lovable Workbench frontends remain consumers of the Platform.
This work does not recreate their Account Success or TAM screens. Provider
credentials remain in Nango. All provider business journeys in this review
use fixtures.

## Corrections to the pasted assessment

| Pasted claim or proposed step | Current evidence and correction |
| --- | --- |
| Configuration is built and verified end to end | The draft/validate/apply code exists, but hosted Board persistence is disabled and release guards reject frontend database credentials. Apply currently supports `workspace.name` only. Configuration is incomplete. |
| More than 1,270 Gateway tests prove a comprehensive platform | Those tests establish bounded handler behavior. Several tests previously asserted only that a mock service was called; the public Knowledge GET reached an owner that only accepts POST. Handler count is not product acceptance. |
| Catalogues prove ready integrations and platform data | Canonical definitions and API descriptions are useful metadata. They do not establish provider setup, user consent, sync, normalized data, activation, or verified execution. |
| Console Twin is simply a local `hitl:*` queue | The current canonical Console has shared Twin surface contracts and separate owner reads. Other app-local/legacy authority paths remain and must be assessed individually. The pasted claim does not describe all current Twin paths. |
| The Lovable projects are fully inspected and ready for SDK cutover | The supplied source archive was inspected previously; the current deployed projects were not reverified in this local pass. A project editor URL is not a deployed origin or authenticated integration proof. |
| Target domains still need to be created | Prior release evidence records a Platform deployment and common-domain routing. This review did not alter or reverify all live domains. Treat host ownership as release state to inspect, rather than recreate infrastructure from a stale plan. |
| Merge first, then cut over frontends and run live HubSpot | Complete the Platform's missing owner paths and local acceptance first. Merge/publication and a live provider journey are later gates. CORS admission alone does not establish a secure session handoff. |
| Expand HubSpot proof to companies, contacts and timeline events | The authorized provider scope for Spine in this chat remains company operations. Broader data categories are not included in this cleanup. |

## Repairs made locally

| Area | Change | Evidence and limit |
| --- | --- | --- |
| Onboarding | Removed fabricated tenant/database provisioning and the completion view that ignored failed requests. The route now uses the verified workspace and links to actual setup owners. | Failed-provisioning reproduction and role/session render tests. This is truthful setup guidance, not a completed provisioning engine. |
| API keys | Retired process-local key authentication and issuance; protected management routes fail closed. | Reproduced a read-only key minting broader access. Existing preview keys deliberately stop authenticating, including machine callers of the Console MCP-pool route. Durable key management remains absent. |
| HubSpot reconnect | Added the missing expired-consent action and a dedicated Nango reconnect session for exactly one owned provider/integration/intent-version match. | Callback alone cannot mark authorization confirmed. Ambiguous and failed lookups cannot mint replacements. Company-grant and same-Work fixtures remain passing. Concurrent first-time authorization is still open. |
| Activation | Recover exact unfinished claims after failed evidence/close writes for safely repeatable steps; never reopen a successfully committed outcome after a lost acknowledgement. | Six failure-close reproductions, concurrent starts and lost-ack tests. Process disappearance before recovery still requires owner reconciliation. |
| Board views | Partition caches by verified user/tenant/workspace; send and enforce expected scope; withhold cached rows after denial or unavailable evidence. | React/SWR regression tests and dispatcher scope tests. Does not create missing source contracts. |
| Developer reference | Use the existing validated Gateway catalogue, with SDK, authentication, permission and readback details. | Actual Console/BFF browser fixture with search and expanded route details. Published contract is not a live availability claim. |
| SDK | Send explicit cancellation confirmation and required pending-approval selectors; validate selectors before credential/network access. | Request-contract tests and package build. Does not cut over a Lovable deployment. |
| Knowledge | Adapt the published GET search to the owner's bounded POST, preserve current authority, reject changed expected workspace, and replace the placeholder with scoped search. | Real Knowledge-handler membership fixture, Gateway ingress tests, BFF validation and browser error/empty/mobile checks. Retrieval results do not become canonical records or approved memory. |
| Approval review | Expose a scoped, immutable-hash-checked saved-plan summary and link it from the workspace queue. | Read-only summary, not full action-input review, a recorded approval/rejection, dispatch or execution status. The legacy fake rejection now refuses explicitly. |
| Tenant access | Require current membership for tenant/workspace/onboarding/SSO/usage/context routes, administrative authority for shared changes, and request-bound assertions; exclude stored secrets from read models. Retire email-only legacy tenant creation. | SQLite authority, revocation, forgery, readback and response-projection fixtures. Legacy connector and other assertion-consuming families remain open. |
| Context budgeting | Bound the related records actually rendered from current redacted context and report their count; ignore stale or missing Entity 360 snapshots for this purpose. | Five failing regressions now pass, including zero/default budgets and unchanged inputs. Does not close the wider context-quality contract. |
| Local validation tooling | Correct incompatible matcher dependency overrides, outdated typed fixtures, invalid YAML scalars, model SDK casts and Worker environment access. | Preserve check rules and security floors; root lint now reaches the older Web app's existing findings. |
| Identity failures and legacy auth | Preserve denial, scope conflict, throttling and authority-outage statuses instead of calling every failure an expired credential. Retire mock One Access token issuance and replace its forms with a validated identity-owner handoff. | Credential-classifier and legacy-entry regressions fail closed, with no browser token storage. Session callers still map verification failures to no session; distinct UI error treatment remains open. Current Platform renewal and cross-origin session coordination remain open. |
| Sign-out feedback | Reuse the error-aware sign-out control in the header; a failed delete no longer silently redirects. | Browser failure/retry-state check. Cross-origin renewal/sign-out coordination remains unresolved. |

The superseded ownership document has also been rewritten around retained backend owners and independent Workbench consumers: [Platform ownership model](../../../apps/platform/docs/PLATFORM-OWNERSHIP-MODEL.md).

## Main-panel coverage

The [full destination inventory](platform-panel-inventory.md) covers all 59
navigation destinations. Twenty-three were placeholders at baseline; 22 remain
after the Knowledge implementation. Other destinations have a panel body, but
that does not mean their complete workflow is operational. Direct legacy URLs
and retained apps are also included in the requirements crosswalk.

## Blocking work that remains

1. **Configuration and audit ownership.** Move the versioned draft/validation/
   diff/approval/apply/readback lifecycle behind a retained backend owner. Add
   supported schema overlays, field mappings, semantic routing and policies.
   Keep current frontend database guards intact.
2. **Integration lifecycle and activation.** Add durable first-time Connect
   session idempotency, authorization disable/restore controls, personal/shared
   activation contracts, and explicit supported hydration adapters. Personal
   connection records cannot silently become workspace-shared authority.
3. **MCP lifecycle.** Registration and independent registry readback exist;
   discovery, grants, activation and runtime availability are not connected into
   one complete lifecycle.
4. **Governance and execution visibility.** Add durable exact-plan human
   decisions and atomic rejection/dispatch arbitration, independent decision
   readback, and authorized workspace execution/audit lists. Do not conflate
   the `xpl_*` Govern plan family with `wcp_*` Workbench proposals.
5. **Context, intelligence and continuity.** Replace remaining unavailable or
   direct-frontend DB projections, remove fixed evidence claims, wire usable
   model credentials through current authority, and verify event-driven
   invalidation and same-Work resumption.
6. **Identity and retained authority.** Finish Platform session renewal and
   coordinated sign-out, retire mock authentication from retained product code,
   move remaining backend dependencies out of `apps/web`, and verify external
   frontend session/origin handoff.
7. **Unfinished Console and operator surfaces.** Implement the outstanding
   modules in the destination inventory through real owners. A renamed empty
   panel or a hidden navigation item does not close a gap.
8. **Validation and release.** Resolve the existing Web lint findings and the Better Auth dependency compatibility issue (see [dependency readiness](dependency-readiness.md)), run complete fixture
   journeys and inspect the combined candidate. Only then decide on paid CI,
   exact-source publication and authenticated live acceptance.

## Final local verification

- Whole-workspace TypeScript: **116/116 tasks passed**.
- Gateway: **1,309 passed**, 5 skipped, 11 todo. Platform: **358 Vitest + 42 Node checks passed**, 9 skipped. Tenants: **201 passed**; Knowledge: **135 passed**.
- Platform and legacy One Access production builds passed. Strict architecture and the **58-operation** contract drift checks passed.
- The final browser rerun passed **9 scenario groups**, with no uncaught page errors: Developer catalogue/search/details; Knowledge scope, empty/error states and private-field filtering; failed sign-out feedback; onboarding; unavailable key management; scoped approval summaries; mobile layout.
- The changed-file secret scan reported four pre-existing test literals: synthetic redaction input, two public authentication project identifiers, and a test HMAC secret. Source review confirmed their uses; no exclusions were added and no live credential validity was tested.
- Whole-workspace lint remains **blocked**: 18/19 tasks pass; the unchanged Web app reports **216 errors and 1,618 warnings**. This is not an all-green repository.
- The dependency patch removes three DOMPurify advisories. The remaining audit reports **1 critical, 56 high, 120 moderate and 26 low** findings; applicability varies. The Better Auth candidate was not adopted because its upstream dependency constraints remain incompatible. See [the dependency evidence](dependency-readiness.md).

Browser fixtures use the actual Console and BFF with an authenticated loopback
Gateway fixture. Gateway/owner tests separately exercise real handler and SQLite
boundaries. Neither is a signed-in production proof. Hosted configuration DB
checks remain skipped, and the 22 placeholder destinations remain open.

## Evidence interpretation

Fixtures establish the behavior exercised, with no live business data or
provider writes. Browser evidence is under the local session's
`outputs/local-cleanup-browser-proof.json` and screenshots. Package and build
results are recorded separately in the local completion plan. The existing
live blank-panel repair remains unpublished until a later reviewed release.

No claim of perfection, full platform completion, full CI success, or live
end-to-end provider acceptance is made by this report.
