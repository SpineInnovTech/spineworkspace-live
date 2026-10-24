# Domain entry, connection onboarding, contextual Twin and Spine branding

Status: **Proven locally**, with production publication and signed-in account review recorded separately below. ChatGPT sign-in was deferred by the founder; ChatGPT host authorization remains a separate supported connection flow.

The founder requested domain selection before generic sign-in, connection-only onboarding without a role form, contextual CSM/Sales Twins, Magic UI presentation on the public product site, and replacement of v0 social/icon branding. The authenticated app's existing sign-in appearance is retained.

## Behavior and authority

- A recognized public work hostname supplies the entry context. Generic login/signup asks for the work domain first; existing OAuth callbacks resume on the same origin. Canonical safe return paths and repeated query context survive sign-in, onboarding, refresh and reauthentication. Platform's catalog-only business view stays unavailable.
- First-run onboarding offers connections and optional workspace entry. Its presentation default is selected server-side only from Gateway-permitted work roles and verified durable membership. There is no role, industry or organization form, tenant ID, MCP URL or endpoint-copy step. Existing profiles are read back rather than overwritten.
- Browser testing found that the connector BFF still required a legacy wizard cookie. Both catalog reads and connection-session creation now use the verified session and Gateway transport. The Gateway resolves tenant authority; browser tenant headers and wizard cookies supply no authority. Expired/denied memberships fail closed, missing membership requires resolution, service errors are unavailable, and responses are not cached.
- Onboarding prioritizes the AI host after verified sign-in; a recognized work host already supplies its domain. Optional tool setup is folded away. Host connection options open the canonical Hosts page, whose guided setup reads the existing Gateway ChatGPT descriptor. Manual protocol details stay behind an advanced disclosure outside onboarding. Opening a host or copying configuration never marks it connected; only received verified reports are displayed, with refresh for the returning user.
- Unsupported non-OAuth setup is marked "Set up later" rather than claiming a queued install. Existing Nango connection sessions and protocol ownership are preserved.
- Twin's role and domain come from the authorized projection, including on domain switching. A stale client Sales context cannot override an authorized CSM projection. The CSM context is labeled CSM Twin; Sales uses Sales Twin. The chat receives this same role/domain context. No active goal is invented when the projection has none. Personas do not grant tools, data access or execution rights.

## Product presentation and assets

- ProductFrame applies a scoped blue/white presentation with a deterministic dot pattern, asymmetric benefit cards, restrained spotlight surfaces and a keyboard-accessible product walkthrough. Mobile navigation, responsive layout and reduced motion were reviewed locally. Existing locked marketing positioning and evaluation CTAs remain.
- Magic UI's public MIT components were adapted into the supported shared design system, with license/source attribution. No paid template is copied. The marketing wrapper reuses that one implementation.
- The official Spine SVG generates OG/Twitter previews for web, marketing, docs and the preserved portfolio reference, plus replacements for template icons/apple icons/placeholders. Next's file metadata provides inherited image routes, including nested pages. The asset script is reproducible and no external template image URL is needed.

## Verification

- Domain/auth/onboarding focused suite: 101/101 across 20 files, followed by 28/28 across five files for the final connector-session and connection-only changes.
- Connector authorization regression: old implementation failed 10 of 11 new assertions; corrected implementation passes 11/11, including verified identity integration without a wizard cookie.
- Twin regression: both new cases failed before the fix; final surface suite passes 9/9. The final host setup/Twin/onboarding/connection subset passes 35/35 across six files, including unavailable/denied descriptors and rejecting invalid server URLs.
- Shared Workbench configuration: 112/112. Routing/environment policy subset: 11/11. Marketing: 106/106 across 12 files.
- Broad web run: 2,216 assertions passed and the same two independently verified baseline AI-policy assertions failed across 206 files. The final connector and Twin edits are covered by the targeted suites above. The baseline failures concern activation_required/authorized_bounded and DeepSeek model selection; no change to those policies is included.
- Local marketing browser: 1440px desktop and 390px mobile, one h1, no horizontal overflow, keyboard walkthrough tabs, mobile menu/Escape, evaluation CTA response, reduced-motion layout, OG/Twitter metadata and PNG responses; no browser exceptions.
- Final web and marketing production Next builds, OpenNext packages, and actual typechecks pass. Affected lint passes. Marketing Wrangler dry run passes; the final web dry run is recorded before staging. The local production-build browser journey passes generic entry → authorized onboarding → refresh → My Work → guided host setup, plus the product-site checks, with zero browser exceptions. [Structured local receipt](browser-local-journey.json). Publication and connected-user browser results follow as separate receipts. Interrupted execution-environment processes are not counted as passing builds.

## ChatGPT entry and host boundary

The latest founder request includes Continue with ChatGPT, ChatGPT as the first host, and reuse of its models and connected tools. Current official OpenAI documentation was read on 24 October 2026:

- [Website sign-in](https://developers.openai.com/siwc/website): limited commercial-partner trial; requires an approved OAuth client, exact registered callback, PKCE, nonce/state, verified issuer/audience/signature, and explicit account linking. Identity sign-in does not itself provide Responses API or other app access.
- [Quickstart](https://developers.openai.com/siwc/quickstart): eligible plan usage requires separately authorized Responses API scopes. Connector credentials and permissions remain separate from sign-in.
- [MCP authentication](https://developers.openai.com/apps-sdk/build/auth): a ChatGPT app links to the application's OAuth-protected MCP tools; the server verifies the credential and granted scopes.

No approved OpenAI sign-in client or registered callback is present in this repository. The connected Descope account still targets a different project; the earlier explicit project-switch attempt was denied. The founder confirmed there is no approved client and explicitly deferred ChatGPT sign-in; this is no longer a blocker for the remaining scope. No fake enabled login button, mock authentication path, claimed ChatGPT estate import or subscription-model entitlement has been introduced.

Existing `services/mcp-connector/src/chatgpt-connector.ts` is the supported host descriptor; verified host reports remain the source for estate availability. The old `packages/host-platform-connector` ChatGPT adapter references undocumented/private APIs, has no active app/service imports, and is not activated for this flow. Host-orchestrated authorized results can enter the existing Loader/Normalizer/reconciliation path; unrelated connections and private credentials are not inferred.

## Production boundary

The user explicitly authorized production testing and is handling the Workers Paid upgrade. The prior verified hosting failure was the Free-plan 10 ms CPU budget; a staged frontend requiring 30,000 ms was rejected with Cloudflare 100328. No billing change is performed by this work. The existing production web version remains the rollback anchor until a valid final artifact is accepted and published.
