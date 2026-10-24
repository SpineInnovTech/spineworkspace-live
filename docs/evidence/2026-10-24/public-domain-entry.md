# Public website and thirteen domain entry points

Status: **Published** for source `5f249f588`; the subsequent Workbench-first consolidation is tracked in [workbench-public-showcase.md](workbench-public-showcase.md).

The founder's latest decision replaces the earlier five Solutions pages with thirteen IA-based subdomain roots. Earlier marketing revisions remain in Git history; no reset or competing domain landing implementation is introduced. The apex keeps 22 rendered pages. Its six former Solutions pages are temporary compatibility entries; `/solutions` returns to the homepage selector. The menu and footer link directly to domain roots.

## Ownership and presentation

`apps/marketing` owns apex product information and inquiry forms. `apps/web` owns the thirteen public domain roots, domain login and the authenticated application. All thirteen use the existing web Worker, not thirteen new Workers. Existing identity, Gateway, API, issuer/discovery and MCP owners are unchanged. Workbench configuration derives the list from `BUSINESS_DOMAINS` and annotated entries in the existing host catalog; public copy has no separate URL registry.

Product, Solutions and Pricing sit beside Get started on the right, with the logo left. Public styles opt into shared navy, blue, ice and white brand tokens. Magic UI cards are retained; Plus Jakarta Sans is scoped to public presentation. Authenticated and login styling is preserved.

Domain login carries entry context and a validated product return path. It does not grant a role, skill, tenant, operator status or scope. Gateway-verified membership remains authoritative. Platform entry goes to `/platform`; estate controls retain their separate operator checks. Known entry routes avoid repeated domain selection; legacy specialist returns retain their lens.

## Actual frontend captures

Thirty WebP assets (15 views, desktop 1600×1000 and mobile 390×844) were captured from the actual authorized frontend runtime at source `19c458e8925a5a9faa5e05678f77bf41bbb837e6`. The authenticated components used by that build are unchanged by this public presentation work. Every active gallery uses the current capture catalog, never historical fallback images. Source commit, route, date, dimensions, alternative text and fictional fixture hash are recorded beside the assets.

Reproduction: build `apps/web`, then run `node scripts/capture-public-workbench.mjs`. The harness imports fixtures only from `tests/visual/fixtures/public-workbench.mjs`, starts loopback-only read models, blocks external browser requests and captures real registered routes. Fictional identity and records never enter application authentication, production adapters or live business data. All images use the same Northstar Example Co. scenario. Proposed actions remain pending review; captured values are not customer results.

The image controls switch captures and enlarge the actual screenshot. They do not simulate product execution. Captions say **Actual product UI · Example data**; the guided workflow also says **Illustrative example · Fictional account scenario**. Mobile gets a separate actual narrow-viewport capture and access to the full desktop view. The registered Customer Success dashboard is used instead of its cramped Accounts Hub. The Platform image is its actual capability directory, including honestly unavailable entries.

| IA area | Public root | Actual registered capture route |
| --- | --- | --- |
| FounderOps | `founderops.spineworkspace.com` | `/work/domains/executive/strategic-hub?projection=founder` |
| Sales | `sales.spineworkspace.com` | `/work/domains/sales/pipeline` |
| Revenue Operations | `revops.spineworkspace.com` | `/work/domains/revops/pipeline` |
| Customer Success | `cs.spineworkspace.com` | `/work/domains/customer-success/dashboard` |
| Support | `support.spineworkspace.com` | `/work/domains/support/tickets` |
| Marketing | `marketing.spineworkspace.com` | `/work/domains/marketing/campaigns` |
| Finance | `finance.spineworkspace.com` | `/work/domains/finance/invoices` |
| Operations | `operations.spineworkspace.com` | `/work/domains/operations/operations-center` |
| Product | `product.spineworkspace.com` | `/work/domains/product/roadmap` |
| Engineering | `engineering.spineworkspace.com` | `/work/domains/engineering/sprints` |
| People | `humanresources.spineworkspace.com` | `/work/domains/people/employees` |
| Legal | `legal.spineworkspace.com` | `/work/domains/legal/contracts` |
| Platform | `platform.spineworkspace.com` | `/platform` |

## Pricing provenance

The user asked to recover the prior calculation. Founder commit `3972d527324d24179ae23d2fdd8daa4f7dc3a8d4` (19 October) contains the latest located calculator: USD $29/seat/month, $15/connected tool/month, $10/high-frequency sync stream/month, optional $49 additional capacity/month and a 20% annual discount. This supersedes older archived July tier calculations for this presentation; no new prices or provider entitlements are invented. The same workspace calculation appears across the thirteen areas rather than charging separately for each domain. Annual prices preserve cents and display the full annual charge. Commercial scope and supported capacity are confirmed with the team; there is no checkout or invented free plan. Pricing inquiries preserve an editable domain message.

## Validation

- Marketing unit suite: 110 pass. Shared domain/pricing tests: 7 pass. Focused web entry/context/projection tests: 31 pass.
- All 22 apex pages: HTTP 200, one H1, Spine social metadata, no browser exceptions, overflow, missing anchors or automated WCAG A/AA violations at desktop/mobile widths. Longest visible paragraph: 18 words.
- All 13 domain roots: distinct canonical metadata/content, correct 1600×1000 and 390×844 images, four features, no external browser requests or automated accessibility violations, no overflow. Pricing, zoom/Escape/focus return, mobile menu bounds and recognized-domain login checks pass.
- Both Next production builds, actual typechecks, affected lint, all strict architecture boundaries, OpenNext packaging and Worker dry runs pass. The maintained public-site Playwright suite passes 8/8; additional navigation/form checks pass. Browser results are retained separately.
- The repository-wide evidence checker retains the exact pre-existing status-table and missing historical-link failures, reproduced using HEAD changelog/traceability. No new forbidden patterns or evidence-check failures were introduced.
- Direct signed-in membership/operator journeys and formal accessibility certification are not claimed. The prior broad web suite has two independently reproduced baseline AI-policy failures; no backend or policy implementation changed here.

## Publication and follow-up

Source `5f249f588645378a14669f2379c9355e2c551f6f` was published on 24 October: web version `49604eaa-47ed-4a24-b9e7-d9297fb0bdaa`, deployment `8d1bca7f-c194-43c0-a577-7b5a2b2fd1de`; marketing version `32d7c615-e97f-4968-8a6f-42fdc50e1e00`, deployment `fec32ba7-a836-46fc-9248-747f6d4f65e5`. Rollback versions remain web `8396410e-c5bf-45a4-a884-b7e7202af92a` and marketing `dcacb156-4b7b-4be0-a0b2-c4b18fe8636e`. Workers Paid now accepts the existing 30,000 ms web CPU setting; the earlier entitlement blocker is resolved.

Fresh ownership inspection found five canonical roots with placeholder proxied AAAA records and no Worker owner. After backing up and verifying those exact placeholders, `cs`, `revops`, `operations`, `product` and `engineering` were attached to the existing web Worker. All thirteen now have that owner. No new Worker, API/OAuth/MCP owner or blanket host redirect was introduced. The account has no Pages projects and no remaining test-domain attachments.

Live reads verified all 22 apex pages and 13 domain roots, Spine social metadata and the six legacy Solutions aliases. Browser interaction review passed navigation/domain content/login-link checks but exposed unreliable native screenshot zoom and number-field editing. Those findings, their concrete follow-up and the next publication receipt belong to the Workbench showcase evidence. No live signed-in journey is inferred from public checks.

Public-site review precedes a secure signed-in founder review. Current actual captures also expose follow-up product presentation work: the dense work-domain strip, narrow specialist layouts and unavailable Platform capabilities. These are not silently replaced with reconstructed dashboards. ChatGPT identity sign-in remains explicitly deferred.
