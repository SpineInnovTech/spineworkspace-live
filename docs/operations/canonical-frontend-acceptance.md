# Canonical frontend acceptance matrix

## Catalog setup checkpoint

- Connected Hosts and Marketplace use the same in-place setup for Cursor, Codex, Claude Code, OpenCode, Claude Desktop,
  ChatGPT and Grok. The setup shows the bound Spine MCP Gateway URL, and does not authenticate or provision by itself.
  Only Cursor has a linked vendor installer. Other catalog rows do not imply direct setup is supported.
- App setup and activated routes are filtered by exact ID on entry. Activation preselection requires the connection to
  appear in the workspace's existing eligibility response. These handoffs neither start operations nor change role checks.
- MCP publication, catalog references, tenant registration, reviewed tool inventory, consent, and usable tool access are
  separate facts. Production acceptance still requires a successful scoped host sign-in and tool readback.

## UX Pilot entry checkpoint

- Read via UX Pilot MCP on Master Design Freeze page `Pm8OPC1phTS2h0BRASEg`: `MKT-HOME-001` (`R7rVdCItnt2qs6rUMFmi`),
  `IDN-AUTH-001` (`0sjSK0rFw1N3IVMzlXSJ`), and `PLT-HOME-002` (`ll30NWpaPI9P1vVmaneu`).
- The optional Marketing entry uses the explicitly configured `NEXT_PUBLIC_PLATFORM_ORIGIN` at build time and
  passes only `/readiness` as a return hint. No hostname is assumed and the existing human sign-up path is untouched.
  Sign-in and workspace selection retain their existing authority and error handling.
- With `PLAYWRIGHT_MARKETING_ENTRY=1`, the Platform Console Playwright suite starts local Marketing as well as
  Platform and its loopback Gateway fixture. The **Marketing hands off** proof exercised the actual link, signed-out
  `401`, a fixture session followed by `/readiness`, pending entitlement, source trace, and mobile/desktop bounds.
- **Not a live acceptance:** Console browser sign-in still uses the compatibility path in this checkout. Before
  cutover, complete the live Gateway/Clerk handoff and prove discovery with an authorized workspace whose ID is
  not the Gateway's derived `wsp_<tenant>` value. Preserve the existing session/discovery scope equality check.
- **Component fidelity:** Marketing follows the six body sections in `MKT-HOME-001`, including the split hero,
  illustrative approval card, architecture diagram, capability grid, positioning, trust and closing CTAs. It retains
  approved apex copy and shared site navigation. `IDN-AUTH-001` supplies the 45:55 desktop split, 420px form card,
  full-width provider buttons and password visibility control. It retains the configured signup and Cloudflare One
  paths rather than simulating a domain-based sign-in or MFA checks. `PLT-HOME-002` supplies the shared tab strip,
  linked protected views, and numbered timeline. Its counts and labels describe the discovery response, not the frame's
  sample provider or execution statuses. The sample workspace-wide event feed, last-scan timer and right rail are not
  wired as part of this slice. The viewport and interaction assertions cover the implemented structure, not pixel parity.

PR [#909](https://github.com/SpineInnovTech/spineworkspace-live/pull/909), base `e36329e23`, branch `claude/great-ptolemy-0lp047`. The checked-in Make reference (version 29, `1998bb799`) maps 31 public routes and 59 baseline screens plus Registry Retry. The later supplied audit describes a broader 72-export map, 42 Platform destinations, 219 logical operations and 20 Fabric Store destinations. These counts are reported design evidence, not verified branch routes or Gateway bindings. The audit's extracted sandbox files were not available in the coding session; no hidden `canvas.fig` state or frame-pixel comparison is claimed.

## Public route parity

The 31 paths below were checked against the union consumed by `apps/marketing/siteMetadata.ts` (`publicCopy.ts` and `publicMoreCopy.ts`) at Make `1998bb799eabc522bd8d3ca6c8b7abdff0b69f44`. `/docs` is an additional ADR requirement, not one of the 31. The frame IDs in `src/marketing/routes.ts` are preview navigation, not the public route map. Keep working route aliases and authorized account handoffs.

| Approved routes | Canonical owner or candidate | Remaining acceptance |
| --- | --- | --- |
| `/` | Marketing `UxPilotHome` with approved hero and shared `ProductFrame` | Remaining body and artwork parity |
| `/platform` | Marketing overview with eight approved capability groups and a separate Operations entry | Approved artwork parity |
| `/platform/integration`, `/platform/spine-fabric` | Marketing renders the existing `/connections` and `/platform/fabric` bodies at the approved paths, with canonical metadata pointing to those existing pages | Dedicated approved bodies and artwork still unverified |
| `/platform/memory-continuity` | Dedicated Marketing page, linking to the existing continuity handoff scenario | Frame artwork and live checkpoint/promotion proof are separate |
| `/platform/intelligence`, `/platform/governance`, `/platform/operations` | Dedicated Marketing pages with unique content, canonical metadata and customer/operator boundaries | Frame artwork and protected journeys are separate |
| `/workspace` | Marketing renders the existing `/product` body with the six Workspace experience groups and links to the four dedicated pages; canonical metadata and auth handoffs are unchanged | Full approved body and artwork parity |
| `/workspace/application-mode`, `/workspace/canvas-mode`, `/workspace/custom`, `/workspace/domains` | Four dedicated Marketing bodies; the domain directory links all 13 responsibility areas to existing related solution pages | Artwork parity and live domain-workspace acceptance remain separate |
| `/solutions`, `/solutions/business-intelligence`, `/solutions/enterprise-integration`, `/solutions/enterprise-ai`, `/solutions/data-context`, `/solutions/business-automation`, `/solutions/continuity` | Marketing renders the technology/outcome directory and all six public topic pages, alongside the existing domain doors | Design-frame artwork parity and real contact submission are separate from route/browser acceptance |
| `/marketplace` | Marketing public discovery using pinned publisher artifacts | Discovery only; no org-level install controls or Gateway read |
| `/developers`, `/developers/mcp` | Marketing with existing API and MCP documentation links | External docs publication and independent SDK/MCP use not proven |
| `/security`, `/pricing`, `/faq`, `/contact` | Existing Marketing routes | Copy, price claims, and honest form submission behavior |
| `/about`, `/proof` | `/about` still hands off to the company host; `/proof` has a dedicated sample-capture walkthrough and evidence checklist | Proof is not a 13-module live tour or verified outcome; only three reviewed application captures are shown |
| `/login`, `/signup` | Existing Marketing proxy issues 302 to Web handoffs | Preserve scoped entry; the handoff is not an authenticated journey and does not connect interactive One Auth in Marketing |
| `/docs` (additional requirement) | Existing redirect to the configured docs site | The target redirected an anonymous read to Mintlify sign-in; anonymous documentation access is not demonstrated |

**Prior public browser checkpoint:** Twelve approved pages returned 200, exposed a visible primary heading, and fit 390px and 1440px viewports in a 21-test Chromium run: `/`, `/platform`, `/platform/integration`, `/platform/spine-fabric`, `/workspace`, `/solutions`, `/developers`, `/developers/mcp`, `/security`, `/pricing`, `/faq`, and `/contact`. The mobile drawer opened each of the three reused pages and closed after navigation. Site integration verified apex CTA links, scoped Web handoff redirects, selected solution host entries, canonical metadata and sitemap. These checks do not establish artwork parity or verify every CTA. Public Marketplace keeps its separate discovery milestone below. `/about`, `/login` and `/signup` hand off rather than render a dedicated body.

### Public solutions design and implementation

- **Design:** The 59 imported screens are an existing baseline, not a scope limit. Six missing public topic screens now use the Make `publicMoreCopy.ts` narratives as their source, with the existing product frame, page hero, sections, cards and contact CTA pattern. Each topic has a distinct approach and a related platform destination. No new product imagery, customer claims or sample operational evidence were added; frame-by-frame visual parity was not verified.
- **Operation and ownership:** Marketing owns these public, static editorial pages. No Gateway operation or identity is required. Canonical URLs, the sitemap and topic metadata are derived from the topic registry. The Solutions overview separates technology, outcomes and domain doors. Related links open existing Marketing destinations; Contact links select documented topics in the existing form. This does not prove form submission or provision a workspace.
- **Verification:** Marketing typecheck, production build, targeted lint, and all 545 unit tests passed. Chromium passed 15 tests: all six topic pages rendered distinct headings and bodies, fit 390px, 768px and 1440px viewports, and opened their related pages. The directory preserved the featured domain doors and correctly preselected “Connections & hosts” on Contact. The existing integration browser checks also passed. Nine of the 31 approved public paths still lack a dedicated page body, excluding the three intentional handoff routes.
- **Environment:** The checked-in `gateway-test` Worker route still names `gateway.test.spineworkspace.com`; its public Beacon returned HTTP 530 / Cloudflare 1016 again. This is consistent with an unresolved origin, not proof of which DNS or Worker binding is missing. No alternate host was guessed and no configuration was changed.

### Public Platform design and implementation

| Route / reference | Visitor purpose and interaction | Design and functional boundary |
| --- | --- | --- |
| `/platform` · `14231` | Explore the eight Platform capability groups; follow anchored Business Intelligence and Automation groups or the distinct Operations link | Existing overview art retained; capability directory redesigned using existing bento cards |
| `/platform/memory-continuity` · Make copy; `25150`, `28101`, `25724` are related Workspace references | Compare personal, organizational and AI memory with continuity checkpoints; open the handoff scenario or Continuity contact route | Published memory is distinct from candidates, approval from promotion, and checkpoints from guaranteed resume |
| `/platform/intelligence` · Make copy; related Twin reference `29206` | See how one role-aware Twin can prepare work; follow the Twin product page or MCP documentation entry | Role-based account example is illustrative, not runtime or customer evidence |
| `/platform/governance` · Make copy; related Workspace reference `4732` | Navigate a numbered sequence from observation through verification; open the governed runtime or security overview | Explicitly separates approval, provider response and independent readback |
| `/platform/operations` · Make copy; related customer references `30546`, `29754`, `19204` | Distinguish declared inventory, configuration, reachability, observed health and execution evidence; open the Workspace overview or deployment inquiry | No operational metric, internal operator link, or authority implied |

All four dedicated pages render from `PlatformCapabilityPage` in `apps/marketing` and share the canonical product frame. Marketing owns the static copy; no BFF, SDK, Gateway, organization access, live data, mutation, or contact submission is needed or implied. Navigation and responsive acceptance apply to these public routes only.

- **Design evidence:** D3 with responsive, keyboard and metadata checks; loading, empty and access-denied states are not applicable to the static bodies. A full accessibility review and frame/artwork parity were not performed; no D5 claim.
- **Functional evidence:** F2 public navigation. All 545 Marketing unit tests and 20 configured Chromium checks passed. The new checks cover each page at 390px, 768px and 1440px, keyboard activation of anchors, canonical/Open Graph URLs, related routes, and the eight-group directory. TypeScript, production build, targeted ESLint, the 27-operation pairing contract, pairing reference fixtures, and backend/frontend contract sync passed. The browser run was local; the only live evidence for this slice is public discovery and the docs handoff observation below.

### Public Workspace and Proof

| Public route / design source | Interaction and intended visitor | Evidence boundary |
| --- | --- | --- |
| `/workspace` · related `18925`, Make Workspace hierarchy | Explore six groups and choose a work mode, custom application, domain, or walkthrough | Existing overview visuals and handoffs are retained; no authentication changes |
| `/workspace/application-mode` · Make `publicCopy.ts` | Compare predictable operational views and explore a sample Account Success application | Reviewed local application captures, not live customer data |
| `/workspace/canvas-mode` · Make `publicCopy.ts` | Follow an illustrative account planning sequence and learn where governance applies | No editor, proposed action, or provider execution on the public page |
| `/workspace/custom` · Make `publicCopy.ts` | Scope, build, and validate a custom experience; open developer interfaces or preselect the Architecture contact topic | No automatic provisioning or proof of contact submission |
| `/workspace/domains` · Make responsibility list | Explore 13 related solution stories, including Platform & Administration; existing Account Success and Technical Account Success doors are preserved | Links point to public editorial pages, not verified domain workspaces |
| `/proof` · Make `publicMoreCopy.ts` plus canonical capture inventory | Inspect three sample screens, switch tabs with the keyboard, enlarge a capture, and review evidence criteria | Image failure has a visible fallback; captures are not live evidence, production execution, or a full 13-module design tour |

The five pages use `PublicWorkspacePage` with distinct bodies and Marketing-owned copy. The capture/gallery state is browser-local; no protected read, BFF, SDK, authority, or persistence is added. No further approved paths lack a body except intentional handoffs; this is route-level coverage, not full public design acceptance. Workspace module work (including the Memory Queue, Agentic child destinations, notifications, and governance readback), public docs access, protected acceptance, and One Auth remain open independently.

- **Design evidence (D3):** Responsive checks at 390px, 768px and 1440px, keyboard anchor/tab/modal navigation, and a visible missing-capture fallback. Full Figma artwork and accessibility acceptance were not performed. Loading and access-denied screens are not applicable to these static public bodies.
- **Functional evidence (F2):** All 545 Marketing unit tests and 16 configured Chromium tests passed. Tests cover route/metadata, 13 domain links, modal focus restoration, failure before gallery hydration, and Contact topic preselection, not submission. TypeScript, production build, targeted lint, pairing contract/reference fixtures, and backend/frontend sync passed. No authorized live journey was exercised.

### Branch/export reconciliation

- The clean canonical checkout matched remote `1ae8a212d56fd72a5f5150b59299ae53da77e494` before this slice. The canonical tree still contains Marketing, Platform, Web, Admin, Agentic Home, Docs and the legacy Fabric app. None were removed or repointed.
- The public endpoint catalogue and OpenAPI both contained the same 137 IDs with matching methods and paths. The branch registry had 142 IDs. Method, path, audience, authentication and tenant scope matched for all 137 common IDs; no production-only operation was observed. The five branch-only entries below are **not advertised** in either production artifact, not evidence of their protected runtime behavior.

| Branch-only operation | Canonical method and path | Checked-in SDK / frontend references |
| --- | --- | --- |
| `unified_registry_discover` | `POST /api/v1/registry/discover` | SDK `registry.discover`; Platform capability registry discovery |
| `unified_registry_invoke` | `POST /api/v1/registry/{capabilityId}/invoke` | Platform calls the SDK `invoke` facade, which dispatches recognized IDs to specific operations rather than this generic HTTP route; no direct canonical frontend consumer found |
| `workspace_approval_queue` | `GET /api/v1/govern/approvals` | SDK `governance.approvals.list` registry path; Platform approval and runtime consumers; legacy Agentic Home triage/runtime |
| `onboarding_schema` | `GET /api/v1/onboarding/schema` | SDK `schema.adaptive.get`; Platform workspace-schema adapter and legacy Web onboarding/readiness |
| `onboarding_schema_apply` | `POST /api/v1/onboarding/schema` | SDK `schema.adaptive.propagate`; legacy Web onboarding schema handler and Platform schema capability intent |

- The checked-in test Gateway returned HTTP 530 again on public endpoint discovery. No infrastructure or protected operation was modified or exercised. The pinned Marketplace publisher catalogue was read again: 1,083 development, 1,082 Customer Zero and external, 13 domain packs, 60 domain skills, 47 domain workflows, and zero live in each profile. Nine reported passing proofs do not change that result. The pin was not changed.

## Design frames and owner paths

Route mappings are reuse targets, not runtime receipts. Do not publish operator screens through marketing, customer navigation, or search.

| Frame IDs | Existing owner or reuse target |
| --- | --- |
| `marketing`, `18802` | Marketing home and mobile navigation |
| `14231`, `14735`, `15436` | Platform, how it works, schema and existing docs |
| `16045`, `16458`, `17125` | Solutions, Twin, connections |
| `17755`, `18437`, `18925` | Pricing, contact, Workspace |
| `18146`, `18326` | Existing account entry and onboarding |
| `2`, `18471`, `19204`, `43017` | Platform control plane, Overview, Readiness, Usage |
| `3556`, `11700`, `12347`, `12822`, `29206` | Intelligence, Twin, Agentic Home and existing gateway-facing routes |
| `1140`, `23138`, `22312` | Integration Manager and Connected AI Hosts |
| `1767`, `24630` | Integration Console, routes, mappings and pipelines |
| `19705`, `20388` | Connector and MCP Marketplaces |
| `20902`, `21634` | Extensions and skills packages |
| `4164`, `23658`, `24138` | Activation and configuration |
| `2283` | API Management |
| `2910`, `28779` | MCP Management and Capability Fabric/Pool |
| `26321`, `26925`, `27508` | Fabric records, bundles and files |
| `25150`, `28101` | Memory and continuity checkpoints |
| `25724` | Memory planes and triage |
| `4732` | Governance, approvals and audit |
| `30546`, `31028`, `45211` | Service Registry and detail variants |
| `29754` | Observability and health |
| `5262`, `42509`, `45695`, `51194`, `registry-retry` | Administration and Application Registry variants |
| `43375` | Usage and metering |
| `31662`, `42088`, `46170` | Operator deployment and release variants |
| `43916`, `44295`, `44704` | Operator secrets, incidents and data operations |

### Authorized module acceptance

| Module | Minimum authorized proof |
| --- | --- |
| Platform Console | Resolve the real organization and workspace; check overview and readiness |
| AI Agentic Home | Twin proposal with scoped context, provenance and no unapproved write |
| Integration Manager, Marketplace and Activation Hub | One eligible provider, configuration and consent with independent activation readback |
| MCP Manager | Discover tools from an authorized external host; deny a different tenant |
| Capability Manager | Resolve, execute and verify a permitted capability |
| Spine Fabric | Follow one authorized source to a record and its provenance |
| Memory & Continuity | Resume authorized work and reject stale or out-of-scope checkpoints |
| Memory Queue | Triage then verify approved promotion |
| Governance | Approval, rejection, expiry, audited decision and independent readback |
| Service Manager | Distinguish inventory, observed health and verified execution |
| Automation | Inspect actual run status, a failed run and observed output |
| Observability | Correlate a run to a trace; expose unavailable or degraded evidence |
| Administration | Verify membership and deny operator routes to an organization administrator |

### Shell and context checkpoint

- **Source:** Page search, active navigation, and contextual breadcrumbs use the existing server-filtered destination groups. Collapsed navigation picks an actual destination in the same group, rather than a potentially unavailable group root. Search remains page navigation, not a search of business records. The shell links the existing `/memory` board under Context and links from that board to existing Knowledge and Continuity; this does not add a Memory Queue or establish promotion/readback.
- **Cross-module:** A declared route from a connection's existing owner read can open Capability Manager with that capability prefilled in the filter, where the server-filtered navigation allows access. Capability Manager still reads its own scoped activation evidence; the display filter is not sent to the owner and cannot create eligibility, activation, or execution evidence.
- **Authority:** The active tenant, workspace, principal and profile still come from the verified Gateway session. The scope link opens the read-only One Access membership view. The existing tenant picker is part of credential exchange; this slice does not implement an in-session switch. Do not substitute a browser-selected tenant for Gateway verification. Activity is existing recorded evidence, not a notification inbox. Entitlement/capability filtering, owner-backed notifications, and an authenticated switch flow remain open.
- **Runtime:** No authorized isolated organization/provider session was supplied or exercised. Local tests and browser fixtures cannot establish authorized owner readback, tenant switching, or Marketplace lifecycle. The source of truth for durable scope is the existing session and backend; dialog/sidebar state is transient in the browser.
- **Verification:** Focused Platform tests passed for search keyboard/focus behavior, member-route breadcrumbs, session authority, the Integration → Capability handoff, and existing fixture-level memory and integration reads. The frontend pairing validator passed (27 operations), as did the backend/frontend sync contract check. The full Platform run was not green: it reported the missing `/capabilities/releases` destination, a stale sidebar style assertion, provisioned-catalog hash drift, a stale Operations Center coverage row, and an unresolved `@spineworkspace/context-contracts` import in the configuration owner fixture with the filtered install. The configured browser attempt stopped at the existing fixture session exchange with `401 credential_rejected`; it did not reach shell assertions. No fallback identity or auth bypass was used.

### Fabric Store consolidation

- `/fabric` opens the existing Store Overview inside the authenticated Workspace shell. The overview, projection of graph evidence into counts, and legacy catalogue now have one implementation in `@spineworkspace/spine-fabric-ui`; the original Fabric app uses it too and is not retired.
- The view refreshes through Platform's existing `/api/v1/context-graph` adapter and uses the same scoped cache as Entity Graph. Only Gateway-validated, workspace-admitted entity and relationship counts are shown. Bounded responses are lower bounds; stale figures are hidden on failure. The browser does not grant authority or hold a Gateway credential.
- The canonical Fabric catalogue supplies `/fabric/[module]` destinations. These are drill-downs to existing authorized Workspace views where available, or explicitly unconnected registry entries. The 27 detail destinations are not 27 completed detail experiences. Storage use, freshness beyond the graph observation, processing and quality metrics still need their respective owner contracts.
- TypeScript and production builds passed for Platform and the legacy Fabric app. All 24 legacy Fabric tests and five targeted Platform tests passed, including refresh, bounded counts, unavailable metrics, denial without stale figures, and the existing Gateway adapter. The full Platform run repeated the five known failing suites listed above. The configured Chromium entity-graph run again stopped at fixture sign-in with `401 credential_rejected`, before any data view was opened. This is not an authorized source-to-record run; that still needs a controlled identity, workspace and admitted source.

### Release Manager and discovery follow-up

- **Release Manager — route and access (L1):** `/capabilities/releases` now renders in the existing authenticated shell and enforces the catalogue’s role restriction on direct navigation. It links to the role-visible published Marketplace view as a separate source, not as proof of release readiness. There is no Workspace release-readiness operation in the checked-in or observed public production contract; `/api/v1/control-console/releases` is a separate operator surface. No customer BFF, release mutations, or fake evidence were added. Release Manager is not L3–L5.
- **Public Gateway observation:** The five public `/api/v1/platform` discovery reads (catalogue, packages, services, endpoints and OpenAPI) returned HTTP 200 on the recorded production origin and HTTP 530 (Cloudflare 1016) on the checked-in test origin. No protected data reads or production mutations were made. Production advertised `spineworkspace-platform-contract.v2` and 137 operations in both endpoints and OpenAPI. The branch contains 142: production did not advertise `onboarding_schema`, `onboarding_schema_apply`, `unified_registry_discover`, `unified_registry_invoke`, or `workspace_approval_queue`. The 137 shared IDs matched method, path, audience, authentication and tenant-scoped flag. The existing live validators accepted the 27 pairing operations and verified that missing/rejected credentials did not yield a manifest.
- **Shared SDK discovery:** `client.platform.openApi()` now accepts the Gateway's `application/vnd.oai.openapi+json` response through the shared transport. The rebuilt SDK completed all five production discovery reads without credentials and verified that the OpenAPI 3.1 operation IDs matched the live endpoints catalogue. All 92 SDK tests, typecheck and build passed. This did not publish a package or establish protected pairing.
- **Repository and test maintenance:** GitHub denied this environment access to `SpineInnovTech/SpinePlatform-Figma-Wire`; no historical auth configuration was imported. The provisioned catalogue regenerated with source-hash-only changes; the Operations Center report regenerated from its existing source designation (`contract`, not live verification). The shell style assertions now follow the existing selected navigation and Twin visual states; runtime shell styling was not changed. The configuration-owner fixture resolves its existing workspace dependency when the filtered installation includes `@spineworkspace/tenants...` and `@spineworkspace/gateway...`; no client dependency or production bypass was added.
- **Repository verification:** All 980 Platform tests passed (163 suites), including the Release Manager's session, role and separate publication-link checks and the five configuration-owner cases. This supersedes the five suite failures recorded in the earlier shell checkpoint. Marketing's 538 unit tests, typecheck and production build passed again. These checks do not constitute signed-in browser or live release verification.

### Isolated browser fixture repair

- The earlier local `401 credential_rejected` was caused by the browser fixture minter using the session-cookie signing key instead of the dedicated fixture key expected by the Platform verifier. The minter and loopback launchers now use the same dedicated fixture configuration. The minter refuses to run outside explicit fixture mode with a loopback Gateway, and the browser helper neither posts fixture credentials to a remote origin nor follows session-exchange redirects. No production auth, session verifier, or Gateway authorization changed.
- Chromium passed three loopback proofs: Entity Graph admitted the labeled mock account, Fabric Store rendered and refreshed the scoped graph counts and navigated through Relationship Store to Entity Graph, and Release Manager linked to Marketplace publication without implying release readiness. These supersede the earlier fixture-exchange failure for those tests only. They do not establish live access, owner proof, or interactive One Auth readiness.

## Marketplace provenance and lifecycle

The public route projects [publisher revision `f280b53`](https://github.com/NirmalPrinceJ/spine-marketplace/tree/f280b53e8f77b9182da70d585d5a7b2fe9825506) using the manifest digests and the published external profile. It exposes **1,082 of 1,083** source entries across **13** domain packs. `tenant-mcp-pool` is development-only. Missing metadata is “Not published.” The publisher reports **zero installable listings** for external, development, and Customer Zero profiles. Public listing metadata is not tenant authority.

| Stage | Source and required evidence |
| --- | --- |
| Discovery | Public publisher profile; local Chromium covers pagination, search, details, comparison, combined filters, empty states and exclusion of the development-only detail |
| Installation and configuration | Existing Marketplace installation owner behind Gateway; no eligible listing is recorded at this pin |
| Authorization and activation | Existing isolated test identity and organization, provider-specific consent, Gateway scopes, activation readback; none used in recovery |
| Capability discovery, execution, verification | Effective access through Workspace and SDK/API/MCP; execute and independently read back a permitted operation before extending |

The Gateway public connector catalogue is linked, not consumed by the public listing view. The existing authenticated Platform Marketplace read and connection registry remain separate authorities. No release, Gateway, provider, or interactive One Auth configuration is changed by recovery.

### Recovery verification

- Marketing TypeScript, production Next.js build, and all 536 unit tests passed. The frontend pairing validator accepted 27 operations and the backend/frontend sync contract test passed.
- Five targeted Chromium tests passed: `alignment-check.spec.ts` (desktop bounds and compact navigation), `developer-public.spec.ts` (navigation and published reference links), and `marketplace.spec.ts` (real pinned public artifacts, HubSpot details and comparison, filtering and empty states). Browser tests do not establish external docs uptime or authorized tenant execution.
- Checked-in Vercel Git integration enables `main` and `dev` only. Production workflows require explicit dispatch or pipeline parameters; the recovery checkpoint changes none of those files. A push to the existing PR branch can run validation and is not release evidence.
