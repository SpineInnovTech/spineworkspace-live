# apps/marketing — Magic UI delivery plan

Status: implementation in progress. Publication authorized by the founder after
validation; existing drafts are not a completed or deployed release.

Standing scope correction (2026-10-27): develop the complete product across all 13
canonical domains and preserve all existing doors/aliases. No domain is fixed as
the proving ground; the founder can choose any of the 13 for E2E validation.
YC demonstrations can use Founder Ops, Sales Ops or any domain selected later.
Use standard SaaS presentation throughout; no example-workspace framing in the
customer journey. The [broader Cloudflare plan](2026-10-27-cloudflare-platform-integration-plan.md)
adds platform capabilities in phases without narrowing this scope.

## Outcome and founder requirements

Deliver a coherent, enterprise-quality product site that shows the actual Workbench,
uses Magic UI consistently, and moves visitors into ordinary SaaS signup/login with
the chosen domain preserved. The visitor should understand the product by looking at
it, without reading a wall of text.

The founder's latest instructions govern this plan:

- Plan the whole application before continuing page changes.
- Use the actual Workbench and its seeded demo workspace/captures. Do not recreate
  product screens with invented cards, skeleton charts or simulated marketing data.
- Use Magic UI layout, components and styling throughout the marketing application.
- Keep subdomain-based domain entry, seamless onboarding and host connection intact.
- Validate and capture desktop/mobile views, then publish the finished changes.

This plan supersedes older requirements for verbatim long marketing paragraphs or
abstract placeholder previews where they conflict with those instructions. Product
truth, tenant isolation, membership authority and accurate capture provenance still apply.

## 1. Shared design system

Use one Magic UI SaaS composition across the site, retaining the official Spine brand:
white and restrained pale-blue surfaces, Spine blue for primary actions, dark readable
headings, neutral secondary text and generous but purposeful spacing.

- **Header:** compact product navigation, grouped Platform/Product/Solutions menus,
  clear sign-in and start-workspace destinations; keyboard and mobile drawer support.
- **Hero:** short eyebrow, one headline, one supporting sentence, primary action and
  at most one secondary action. A large real product capture supplies the proof.
- **Product gallery:** authentic Workbench captures, named view tabs, responsive images,
  keyboard navigation and full-size enlargement. Use normal view titles and keep
  provenance in the capture manifest; never imply that sample metrics are live results.
  A screenshot is not presented as an interactive live application.
- **BentoGrid/BentoCard:** asymmetric feature layouts with actual product crops or small
  explanatory visuals. Each tile has a short title and one sentence, not paragraphs.
- **MagicCard:** restrained hover treatment for cards and domain selection.
- **AnimatedBeam:** explain the relationship between supported tools, Spine and the
  Workbench. Label this as an architecture diagram; it must not impersonate live state.
- **BorderBeam/BlurFade/AnimatedShinyText:** selective emphasis only; critical content
  remains visible without animation. Respect reduced-motion preferences.
- **Tabs/Accordion/details:** expose depth on demand for view galleries, FAQs and capacity
  estimates. Keep prices, billing terms and material plan limits visible.
- **Logos:** use the official product mark and existing verified app-logo assets where
  tools are named. No invented marks or implied customer/partner endorsements.
- **Footer:** consistent compact link groups; collapse groups on phones when useful.

Implementation lives in shared marketing components. Individual pages supply their
own content and genuine product views; they do not fork the shared design system.

### Copy and layout budgets

- Hero headline: preferably 6–12 words; supporting copy: one short sentence.
- Feature card: title plus one sentence, usually no more than 20 words.
- Short labels and concrete user outcomes instead of internal plane/route/schema IDs.
- Each main product page leads with a relevant product view, not another text diagram.
- Long technical explanations belong on detail pages or in disclosures.
- Demo image captions remain visible on mobile. Do not shrink a desktop screenshot
  until its contents are unreadable; use a genuine mobile capture or an explicit
  detail crop with access to the full original.

## 2. Actual Workbench media and demo data

### Source order

1. Existing, visually reviewed Workbench screenshots with recorded provenance.
2. Fresh captures of the current Workbench through the existing demo login, using
   seeded records and the normal Spine projection path.
3. If a required view has no usable capture, repair/capture that demo view before
   treating the page as release-ready. Do not substitute another department's view.

No new hand-authored marketing dashboard, fake KPI, provider status or synthetic
approval panel is permitted. Do not inject canned API responses to make new launch
captures look populated. Demo data belongs in the isolated demo tenant; the real
application must project it. Do not seed production/customer tenants.

### Media manifest

Record for each accepted image: domain, actual route, view title, source file, viewport,
image dimensions, capture date, application revision, demo-data provenance, caption,
mobile alternative and review status. Never include credentials or private customer
records. Verify every file exists, inspect the pixels, and reject loading/error states,
incorrect labels, broken metrics and mismatched domains.

The old screenshot catalog must be corrected: remove “Live Workbench Views” labels and
claims not visible in the screenshot; remove the Personal → FounderOps fallback. Existing
crop utilities assume 1600×1100 while several source files are 1440×900—use actual
metadata rather than stretching or cropping from the wrong dimensions.

### Initial capture audit — completed

| Surface | Existing source | Required work before launch |
| --- | --- | --- |
| Shared My Work | October 27 populated desktop/mobile captures in `/workspace/workbench-ux-evidence/` | Genuine app render with QA fixtures, Support shell; usable as a reviewed shared-view reference. Refresh through demo login for the final seeded-demo baseline. |
| Account Success | `account-success/account-health.webp` | Only account readiness/coverage is populated. Capture actual account portfolio, health/renewal context and a real Twin review state from the demo tenant. Empty dashboard and duplicate Twin capture are rejected. |
| Sales | `sales/pipeline.webp`, `sales/deals.webp` | Review visible fields and refresh if current UI differs; mobile exists. |
| Finance | `finance/invoices.webp`, `finance/dashboard.webp` | Use visible invoice/finance data; add a genuine mobile capture. |
| Founder Ops | `founderops/cockpit-20261014.webp` | Desktop/mobile exist; refresh against current shell. |
| RevOps | `revops/forecast.webp` | Use reviewed forecast capture; reject NaN pipeline capture. |
| Marketing | `marketing/dashboard.webp` | Campaign list/chart is populated; refresh incomplete panels. |
| Services | `service/dashboard.webp` | Generic fixture activity exists; capture a domain-specific delivery view. |
| Product Engineering | `product-engineering/roadmap.webp` | Use actual initiatives; do not claim missing phase/owner fields. |
| Business Operations | `bizops/workflows.webp` | Use only this domain's workflow view; displayed sample status is not proof of host execution. |
| Technical Account Success, Content, Support, HR, Legal | Primaries exist but are empty | Capture populated current demo projections. |
| Personal | No dedicated usable capture | Capture Personal; never reuse Founder Ops under this name. |
| Ops | No catalog entry | Capture incident/operations view and register it explicitly. |

Rejected reference images include the all-zero Account Success dashboard, old common
captures with gateway/auth errors, native shell with mismatched KPI fields, and an
onboarding capture displaying 8750% progress. Fix the underlying demo state when a
new capture depends on it; do not retouch screenshot values.

## 3. Page-by-page information architecture

| Pages | Composition | Product proof / primary action |
| --- | --- | --- |
| `/` | Concise hero → large Workbench gallery → visual benefit bento → domain entry → closing CTA | Actual shared My Work plus selected domain views. Start workspace, with domain selection only if unknown. |
| `/product` | Product hero → Workbench/Twin/context gallery → brief work loop → relevant solution links | Actual product surfaces; start workspace or see demo. |
| `/features` | Grouped visual bento: context, Workbench, Twin, review, execution, connections, continuity | Each feature links to its detail page and uses a relevant real capture where available. |
| `/platform` | Compact architecture overview → six linked capability tiles → access explanation | Architecture diagram is clearly explanatory; product captures demonstrate each layer. |
| `/platform/fabric` | Context graph capture → sources/relationships/evidence bento → deeper explanation | Actual Spine graph/context view. |
| `/platform/workbench` | Large gallery of My Work, tables, boards, Canvas and domain views | Actual captures, view tabs and enlargement. |
| `/platform/twin` | Twin workspace capture → prepare/review/continue workflow | Real demo proposal and its actual review state; no invented approval/execution. |
| `/platform/runtime` | Execution/review/readback visual sequence with actual supported states | Show what exists; label unavailable states honestly. |
| `/platform/spine-network` | Host-continuity diagram + real connection/continuity UI | Supported hosts/capabilities only; no claim that all private host connectors are exposed. |
| `/solutions` | Compact grouped domain selector, using MagicCard/Bento layouts | Preserve the registry's 13 canonical domains and additional existing doors/aliases; no silent pruning. |
| Every solution subdomain and `/solutions/*` entry | Domain benefit → matching real Workbench gallery → concise feature bento → visible plan summary → expandable estimator → CTA | Sign up/log in on the selected domain context; current redirects and aliases remain covered by tests. |
| `/how-it-works` | Short visual journey: sign in → use/connect host → prepare → review → verify/continue | Real application captures, no long numbered prose cards. |
| `/demo` | Product tour with real views across domains and ordinary signup entry | Preserve actual media provenance, auth and tenant boundaries; no fictional scenario. |
| `/connections` | Supported-app logos grouped by capability, actual Integration Manager/host view, compact requirements | Distinguish supported, available and connected; no fake connected badges. |
| `/pricing` and solution pricing | Comparable plans, visible billing/limits, optional capacity estimator and concise FAQ | Preserve price arithmetic, annual totals, scope and signup context. |
| `/compare`, `/why` | Compact comparison/outcome sections with concrete product proof | Evidence-based distinctions; no unsupported competitor claims. |
| `/security` | Scannable controls, data/authority diagram, expandable detail | Only established controls; no unsupported certification claims. |
| `/faq` | Grouped searchable or accordion questions, short answers | Direct links to product and support/contact actions. |
| `/insights` plus account-review, continuity-handoff, technical-escalation articles | Visual article index and shared readable article template | Real product examples; detailed prose stays on the article pages. |
| `/get-started` | Ordinary SaaS entry: resolve known domain or offer a concise domain choice | Do not make an evaluation questionnaire mandatory for signup. Preserve optional evaluation through Contact. |
| `/contact` | Short contact/evaluation form with optional context | Preserve submission, validation, error recovery and entered values. |
| `/thank-you` | Simple real submission confirmation and next action | Only show confirmed success, never infer a completed signup. |
| Removed routes / catch-all | Existing intentional 404 behavior | Do not recreate corporate-site pages in this product application. |

The homepage, Product, Platform, Features, Solutions and every domain door are the first
complete visual slice. Detail pages and all domain pages use the same
approved component contracts. Cross-department sharing remains a later product phase.

## 4. Signup, login and onboarding contract

- Apex visitors choose a domain only when no domain is already known.
- A solution subdomain already provides that context; its CTA goes directly to the
  normal login/signup flow, carrying `entry_domain` and the intended workspace route.
- Do not ask the user to select role/domain again during onboarding.
- Membership, tenant and privileges still come from verified One Access identity;
  a hostname is a projection hint, not permission to enter another tenant or role.
- Reuse an existing organization or create its setup through the existing governed
  backend flow. Marketing does not create databases or grant access itself.
- Reuse a supported connected host when available; otherwise offer the host connection
  step. Initial useful data opens the workspace while full sync continues with honest
  progress, retry and error states.
- Returning users reach their authorized workspace and retained context.
- Keep evaluation/contact secondary to the normal signup journey.

## 5. Delivery sequence and exit criteria

| Phase | Work | Exit evidence |
| --- | --- | --- |
| A — Inventory and source selection | Enumerate routes/components, audit captures, confirm demo login and projection provenance | Route map and media manifest; no mislabeled or fabricated product view. Initial audit above is complete; demo-source verification remains next. |
| B — Shared foundation | Finalize shell, type/spacing tokens, Magic UI primitives and real capture gallery | Desktop/mobile Home and all domain doors demonstrate the same system; actual app imagery where available, real view catalogs otherwise. |
| C — Primary pages | Complete Home, Product, Platform, Features, Solutions and all 13 canonical domain solutions | Page hierarchy, authentic screenshots, domain-preserving entry and mobile interaction verified across every existing door. |
| D — Full coverage | Apply templates to platform detail pages, every domain, pricing, trust, content and forms | Every route accounted for; domain isolation and actual image mappings verified. |
| E — Journey and quality | Verify CTA → login/signup → selected-domain continuity; accessibility, keyboard, mobile and performance | All affected tests pass, no horizontal overflow/broken images; screenshots at 390, 768 and 1440px; meaningful keyboard and reduced-motion checks. |
| F — Build and preview | Build from isolated pinned dependencies, OpenNext/Worker dry run, assemble reviewable preview | Verified artifact, source SHA, screenshots and explicit outstanding limitations. Publication is authorized once release validation passes; capture the finished preview as release evidence. |
| G — Release | Integrate through dev and existing release controls; prove TEST journey before production | Approved release evidence, rollback/first-deployment handling and authenticated journey proof. |

### Quality gates

- One H1, clear reading hierarchy, concise default state and no repeated hero-text artwork.
- Genuine screenshot sources and correct domain/viewport/caption; no stretched images.
- Responsive phone navigation, accessible tabs/disclosures/lightbox, visible focus,
  readable contrast, appropriate touch targets and reduced motion.
- No internal E01/S1-style mapping labels in visitor-facing copy.
- No fake customer metrics, fabricated activity or unearned connected/verified status.
- Existing auth, tenant boundaries, routing, plan arithmetic and form recovery remain tested.
- All supported pages render without missing assets, uncaught browser errors or overflow.
- Source/version evidence and rendered checks remain separate from deployment status.

## 6. Current implementation and release state

- Shared Magic UI layouts, real-capture gallery, domain view catalogs and standard
  SaaS signup/login entry now cover the 13 canonical domains and all three existing
  additional doors. No domain has a privileged testing or demonstration designation.
- Marketing unit checks pass 404 tests across 20 files. Web onboarding/entry checks
  pass 91 tests across five suites. Both applications pass TypeScript.
- All 47 browser cases pass across the complete run and the corrected navigation
  rerun. Checks include all domain entries, WCAG checks, responsive layouts, keyboard
  controls, actual images, metadata and submission recovery. Forty-five screenshots
  cover Home, Solutions and all 13 domains at three widths.
- The isolated pinned dependency store is repaired without manifest/lock changes.
  Marketing OpenNext TEST and production builds pass; the production Worker dry run
  passes. Final production publication must rebuild from the committed release source.
- Production planning now includes marketing; all-domain entry smoke, route ownership
  snapshots and automatic rollback restoration are implemented and locally tested.
- TEST web/marketing Workers do not yet exist. First publication still requires an
  explicit bootstrap; the publisher correctly rejects a nonexistent prior version.
- CI dispatch from this environment is blocked by its proxy before reaching CircleCI.
  The existing PR's CircleCI gate passes; Infisical contains the existing credential.
  This is not evidence of an expired credential or exhausted CircleCI capacity.
- Full authenticated host action/readback and returning-user proof remain pending.
  Migration107 remains unapplied. No frontend publication is claimed.

See [current implementation evidence](../evidence/2026-10-27/all-domain-marketing-and-release.md)
for the exact checks and outstanding release blockers.

## Phase A continuation — verified source blockers

The existing browser at localhost3420 uses the local screenshot fixture gateway, not
persisted demo projections. `/api/auth/demo-login` returns403 intentionally. Fresh
persisted-data captures must use normal Descope login and selected demo membership,
then the authorized Workbench route for the selected domain. No particular domain is required.
Do not enable a bypass or count the QA fixture server as that journey.

The demo seed helper still names the retired D1 target and its provisioning adapter
lacks `.all()`. Reconcile it with the current TEST bindings and normal onboarding before
any reseed; do not run it unchanged. Existing seed scripts also perform writes, so they
are not read-only capture helpers. No demo database mutation has been performed here.

The new `apps/marketing/lib/demo-capture-manifest.ts` records real existing captures,
actual dimensions, readiness and limitations with explicit missing-domain entries.
Gallery-ready here means the image can be presented honestly, not that it proves a live
integration or that the current demo environment is release-ready. Its tests check file
existence/dimensions, domain isolation and qualified presentation.
