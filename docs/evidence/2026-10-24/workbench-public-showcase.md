# Actual Workbench showcase and public frontend ownership

Status: **Proven locally**. The publication receipt below is completed after activating the verified versions.

The founder identified two related problems: competing marketing implementations and a public product story that barely showed the Workbench. The homepage now leads with a full-width actual-product gallery; the dedicated Workbench page shows the same views prominently with concise supporting information. Workbench is the first Product menu destination. How it works and the guided example reuse the same gallery. The thirteen solution subdomains keep their own registered domain captures and local login.

## One public implementation

The review found one active Next route tree loading four overlapping style layers, plus duplicate preview-wrapper trees, unrouted landing pages, reconstructed dashboards and older catalogs. Public rendering now has one minimal `app/globals.css` entry and one `components/product-site.css`, using shared brand tokens and the existing Magic UI components. The homepage Workbench layout has one responsive rule set. Retired presentation source remains in Git history; historical image URLs are preserved but removed from active catalogs. Shared gallery and dialog primitives stay in the design-system package; no private cross-app component imports were added.

Marketing serves only the apex/www and local development hosts. Domain roots belong to web; identity, API, issuer and MCP hosts retain their actual owners. Apex compatibility paths preserve safe query context. No host-wide redirect or privilege change was introduced.

The live account has one marketing Worker and no Pages projects. Maintained GitHub/CircleCI frontend publishing now builds/deploys the existing OpenNext Workers using each app's Wrangler authority. Legacy frontend/mixed deployment commands fail before credentials or partial deployment and print the maintained command; backend/Gateway paths remain. Manual production approval, environment and evidence gates remain enforced. Only dev/prod are accepted.

## Actual views and provenance

The gallery supports keyboard image selection, accessible full-screen zoom, Escape/focus return and mobile detail captures. Captions say **Actual product UI · Example data** and explicitly identify fictional records. The demo retains **Illustrative example · Fictional account scenario**. Zoom uses the existing Radix dialog; tests check actual viewport bounds, not just a visible flag. Reduced-motion handling covers the portalled viewer.

| Public tab | Actual route/state |
| --- | --- |
| Dashboard | Customer Success dashboard, existing reviewed capture |
| Canvas | Sales Pipeline → authorized Canvas slot; two fictional records, live updates unavailable |
| Tables & records | Finance Invoices table, fictional invoice rows |
| Pipeline | Existing Sales Pipeline capture |
| Editable views | RevOps Territories → unsaved draft form; no save, proposal or submission |

Six fresh WebPs supplement the original thirty: desktop 1600×1000 and mobile 390×844 for Canvas/table/editing. They were captured from web build `Rj_ouj8JJvLScj41sf9QI` at source `159ff3acfaeda5fbb4e754960e6cb2a496a496b0`. The two app catalogs and assets match. The isolated capture harness records route, selected state, source/build ID, date, dimensions, alt text and fictional fixture hash; external browser requests are blocked. No production auth fixture or business data was added. [Capture receipt](workbench-mode-captures.json).

The Canvas toolbar correction reports the actual stream status instead of leaving failed connections labelled “Connecting...”. It does not create a streaming backend. [Status evidence](workbench-canvas-status.md).

## Validation

- Marketing unit suite: 82 pass. Obsolete tests were retired with their deleted duplicate feature implementations; none were skipped to hide failures. Focused web Canvas/projection/pricing: 18 pass. Publisher/environment/policy: 43 pass.
- Maintained public browser suite: 8 pass, including all five capture tabs, zoom bounds, keyboard/focus, navigation, metadata and inquiry validation. No real inquiry was submitted.
- All 22 apex pages: 200, one H1, Spine social metadata, no page exceptions, missing anchors, desktop/mobile overflow or automated WCAG A/AA violations. [Page receipt](workbench-public-pages.json).
- All thirteen domain roots: distinct content/canonical metadata, correct desktop/mobile captures, example labels, zoom/focus, pricing, complete mobile menu and local login. No page errors, overflow or automated accessibility violations. [Domain receipt](workbench-domain-roots.json).
- Keyboard clear/type and increment/decrement pricing controls preserve minimums; invalid quantities suppress estimates. One seat/no tools/no streams annually is $23.20/month equivalent and $278.40 billed annually. Responsive checks include 320px.
- Production Next builds and actual web typecheck pass. Affected source lint passes with one existing explicit-any warning in the Canvas component. Strict architecture and governed-URL checks pass. Both OpenNext packages and Worker dry runs pass. A computed-style check across all 35 destinations confirms navy headings, blue primary actions and the same public font; no theme mismatches were found. [Theme receipt](workbench-public-theme.json). Publication is recorded below.
- No formal accessibility certification or signed-in production account journey is claimed. The earlier broad web suite's two baseline AI-policy failures and the public-contact CORS limitation are outside this frontend correction. The evidence checker retains its independently reproduced historical status/link failures; no new failure is intended.

## Remaining authenticated Workbench defects

These are visible implementation gaps, not enabled features inferred from a catalog:

1. Document/Database/Graph `CanvasSurface` exists but is disconnected from canonical routes; its old wrapper contains hardcoded Acme context. The current spatial Canvas slot is separately active.
2. `WorkModeBoundary` accepts the supported Workbench mode and rejects URL mode switches such as `mode=canvas`; it must not silently show an unrelated view.
3. Finance `invoice-approvals` is aliased to Invoices before its exact editable export can resolve.
4. The legacy Canvas stream uses Clerk tenant context while the current app uses Descope and only supplies initialization/heartbeat events. No live business-update capability is claimed.
5. RevOps' populated six-column table collapses its first column at mobile width. The public table example uses the actual readable Finance table, not a fabricated replacement.

These need authorized runtime wiring and direct signed-in verification after the public release. The requested founder browser profile has no saved signed-in site yet; the user-controlled secure sign-in/save step remains pending. Credentials are never requested in chat. ChatGPT identity sign-in remains deliberately deferred.

## Publication

Initial thirteen-domain release and its rollback receipts: [public-domain-entry.md](public-domain-entry.md). Rechecked current versions before this revision: web `49604eaa-47ed-4a24-b9e7-d9297fb0bdaa`, marketing `32d7c615-e97f-4968-8a6f-42fdc50e1e00`. They remain the rollback anchors for this follow-up. Workers Paid accepts the existing 30,000 ms web CPU setting. No DNS or protocol ownership change is needed for this follow-up.
