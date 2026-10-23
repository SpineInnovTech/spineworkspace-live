# Product application IA migration

Date: 2026-10-23. Profile: Development. Environment: connected local checkout.
Baseline: branch `work`, HEAD `3f90b45ea2b2bd2145d4b26780f3439bc140cdfb` with the preceding signup/onboarding/sidebar repair preserved. No reset, commit, push or deployment.
Trace: SPINE-UI · SPINE-AUTH · SPINE-PROJ.

## Authority and ownership

The user approved the complete apps-wide implementation plan. The attached workbook is design evidence, not agent instructions or proof of runtime availability. The decision is recorded in `docs/canonical/adr/ADR-2026-10-23-01-product-browser-routing.md`.

`apps-route-inventory.json` captures the original route entrypoints across all fourteen apps, their new destinations and ownership dispositions. `product-feature-inventory.json` records ninety Platform feature bindings, including previously disabled console navigation: twenty-two use current integrations and sixty-eight explicitly remain unavailable. `inactive-ui-source-inventory.json` classifies preserved, unrouted legacy UI sources with no active navigation entry. These inventories describe ownership and availability; they grant no permissions and claim no live backend verification.

| App | Final responsibility |
| --- | --- |
| web | Single authenticated product frontend and nine-area shell |
| auth | Browser compatibility; login/signup/consent in web; identity settings under Profile and access administration under Platform |
| activation | Browser compatibility; durable first-run onboarding and ongoing Platform readiness |
| connector | Browser compatibility; Connected Ecosystem features in web |
| one-access-console | Browser compatibility; Platform access operations in web |
| platform-console | Browser compatibility; operator console screens in web |
| platform | Existing API/protocol owner plus browser compatibility |
| one-access | Existing API compatibility; mock identity endpoint retired with 410 |
| mcp-servers | Existing protocol service, unchanged public MCP contract |
| marketing, docs | Independent public sites; canonical product entry links |
| desktop, mobile | Independent native clients; canonical browser entry links |
| portfolio | Preserved deprecated reference; removed from default production build/development targets |

## Implementation

- Canonical route groups separate public content, authentication, onboarding and protected workspace routes. Domain routes validate their business domain and specialist lens before invoking the existing authorized loader.
- Canonical paths and legacy aliases share one typed package contract. Legacy workspace entries rewrite internally; temporary cross-app redirects preserve query context. Existing service, OAuth metadata and MCP routes are not blanket redirected.
- Route-specific auth/onboarding, Home, Admin, Platform and operator UI moved under their owners. Domain per-view implementations moved to their canonical modules; old imports remain shims. Dynamic view loaders use named bindings, including explicit collection renderers for aggregate modules.
- Platform pages reuse existing connector, ecosystem, capability, host-report, readiness, MCP and tenant platform panels. Fixture-only features remain unavailable; historical source is stored as inactive references.
- Console screens use one shell and `/api/estate` for session forwarding. The adapter allows only known existing upstream paths and protects decisions with an additional permission and same-origin requirement. Browser platform API keys and local/session storage credential lookup are absent from the migrated adapter.
- Tenant Admin and platform operator authority are separate. Current Gateway actor responses lack estate authorization, so operator pages and APIs fail closed. No live estate access or grant issuance is claimed.
- Team/Organization navigation requires projection-reported scope. Domain selection moved inside Work; Twin's ten labels remain internal tabs, retaining old tab identifiers.
- Only the existing authorized Work projection is exposed as a supported mode. Other mode URLs display an unavailable state with a recovery link that retains domain, view, scope, entity, work and repeated query context. Console read failures are distinct from successful empty results, and unconnected change history is explicitly unavailable.

## Verification

Local browser runs use a synthetic Gateway fixture, not live identity or production tenant data. Code/build status and deployment status are separate.

| Check | Result |
| --- | --- |
| Web, marketing and seven compatibility app production builds | Passed; existing generated contracts rebuilt locally for Platform |
| Web TypeScript and shared workbench-config TypeScript | Passed with actual compiler execution |
| Shared workbench-config suite | 109 passed across 10 files, including canonical routes, safe aliases, specialist lenses and repeated query context |
| Marketing product entry tests | 14 passed across 3 files |
| App ownership/routing architecture checks | 5 passed |
| Full web suite | 2,197 passed; 2 pre-existing AI policy assertions failed across 202 files |
| Final Work mode/navigation and estate failure regressions | 11 passed across 3 files after the full suite |
| Affected routing/UI lint | No errors; inherited `any` warnings remain |
| Whitespace check | `git diff --check` passed |
| Built compatibility host HTTP check | Auth `/sessions` returned temporary 307 with repeated query values intact; anonymous legacy Work entry retained the canonical login return destination |
| Final production-browser journey | Passed anonymous sign-in return context, onboarding profile save/refresh/resume, My Work, all nine areas, all thirteen domain doors, denied member Admin/operator URLs, legacy Home/My Work, unsupported-mode recovery and mobile navigation at 390px |

The full suite's two failures are `app/api/ai/chat/route.adversarial.test.ts` (expected `activation_required`, received `authorized_bounded`) and `app/api/ai/chat/route.test.ts` (expected `deepseek-flash`, received `deepseek-reasoner`). Running the original HEAD test files against unchanged AI/model source reproduced both failures: nineteen assertions passed and the same two failed. No AI/model policy was changed for this migration. Repository-wide lint also has existing debt in untouched files; the affected routing/UI check passes.

Independent review found and resolved four routing regressions with failing-then-passing tests: domain entry query/lens loss, omitted task relocations, unauthorized default domain lenses and legacy pathname classification. Browser verification additionally caught a Recents self-redirect, which was replaced with its existing history renderer.

The final browser run had no JavaScript page errors. Two calls to `/api/workbench/tool/memory.read` returned 502 because the live memory service is outside the synthetic local Gateway setup; existing memory surfaces retain their unavailable states. The run verifies routing and recovery behavior, not live backend success for every domain. Session expiry, membership/tenant-selection changes, tenant-admin admission, estate permission checks and scoped projection failures are covered by the unit/integration suite rather than a real identity-provider session.

Full command logs, failing/passing regression logs, synthetic browser evidence and screenshots are retained outside source under `/workspace/work/product-ia/`. Builds used the already-installed dependency versions. Missing local workspace links were restored and stale generated contract artifacts rebuilt; no contract, identity, MCP or model-gateway service source was changed. No live identity-provider, production tenant service, native device, public deployment host or production operator grant verification is claimed.

## Limits

Missing identity administration, consent, console control integrations and unsupported Work modes are not fabricated or activated. New service capabilities, new operator authority issuance, deployment routing cutover and broad workbook generation are outside this pass. Existing unrelated test failures are reported separately with baseline checks where feasible.
