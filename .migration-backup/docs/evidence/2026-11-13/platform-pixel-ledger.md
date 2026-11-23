# Platform pixel pass — route ledger

Recorded 2026-11-13 before and during the first shell and connection-facts pass.
This is an inventory, not a completion claim.

## What the console actually is

- Primary app: `apps/platform`, dev port 3002, host `platform.spineworkspace.com`.
- Authenticated shell: `ConsoleShell` in `(shell)` and `(control)` layouts. Viewer comes from a Gateway-verified session. There is no local QA bypass.
- Navigation source: `apps/platform/lib/navigation-catalog.ts` (ten customer groups plus Control Board).
- Shared page chrome for catalog modules: `ConsolePage` (`PageHeader`, breadcrumb, binding badge).
- Parallel surface: `BoardSurfaceView` still reads older contracts for `/knowledge`, `/audit`, `/billing`, `/security`, `/usage`, `/organization`, `/workspaces`, and `/automations`. Those pages now use the console page frame, so the heading and breadcrumb match the catalog. `/connections`, `/hosts`, `/members`, `/runs`, `/extensions`, `/context/mappings`, and `/context/sources` redirect to the catalog owner. Retired `/platform/*` urls, including MCP Pool, open the catalog screen for that capability.
- Unused second shell: `AppShell` / `AuthorizedSidebar` have no route importer.
- Design system: `@spineworkspace/design-system` (`PageHeader`, `Panel`, `Button`, `StatusPill`, `Banner`, `CoreTable`, `CommandBar`). The sidebar uses a local CSS module on top of that system.
- Sign-in gate wordmark is SpineWorkspace / Platform. The sidebar wordmark matches. There is no local sign-in form.

## This pass

| Route | Change | Rendered in browser |
| --- | --- | --- |
| Shell sidebar | Wordmark is SpineWorkspace / Platform. Title size fits the 240px rail. | Component test only. Authenticated shell was not opened. |
| `/integrate` | Selected provider shows connection source, credential owner, status, and workspace scope from the catalog row. Hosts and MCP Pool are separate links. | Not rendered. Unit tests cover the fact values. |
| `/capabilities/mcp-pool` | Each registered server lists runtime, endpoint, connection source, binding, and credentials. Provider connect stays on Integration Manager. Binding id is shown only as "Not recorded on this runtime". | Not rendered. |

## Route inventory

Every `page.tsx` under `apps/platform/app` is listed. Status `not-rendered` means this pass did not open it in a browser. Catalog routes that use `ConsolePage` are the current console. Board and estate routes are a second visual family.

Status for all of the following is `partial` until each route is opened, its actions classified, and its responsive layout checked:

`/`, `/account`, `/activation`, `/activity`, `/adaptation`, `/admin`, `/admin/access`, `/admin/agents`, `/admin/billing`, `/admin/brain`, `/admin/capabilities`, `/admin/members`, `/admin/organizations`, `/admin/security`, `/admin/tenants`, `/agents`, `/approvals`, `/architecture`, `/audit`, `/automations`, `/billing`, `/capabilities`, `/capabilities/assets`, `/capabilities/mcp-marketplace`, `/capabilities/mcp-pool`, `/capabilities/network`, `/command-center`, `/communications`, `/configuration`, `/configuration/versions/[id]`, `/configure`, `/configure/discovery`, `/configure/mappings`, `/configure/policies`, `/configure/routes`, `/configure/schemas`, `/configure/versions`, `/connections`, `/connections/[id]`, `/connectors`, `/context`, `/context/continuity`, `/context/graph`, `/context/knowledge`, `/context/mappings`, `/context/memory-providers`, `/context/quality`, `/context/sources`, `/control`, `/control/access`, `/control/fleet`, `/control/incidents`, `/control/reconciliation`, `/control/registries`, `/control/releases`, `/control/tenants`, `/developer`, `/developers`, `/developers/keys`, `/developers/logs`, `/developers/playground`, `/developers/usage`, `/developers/webhooks`, `/environment`, `/estate`, `/estate/capabilities`, `/estate/commercial`, `/estate/cumulative-plan`, `/estate/intelligence`, `/estate/pricing`, `/extensions`, `/govern`, `/govern/approvals`, `/govern/approvals/[planId]`, `/govern/audit`, `/govern/executions`, `/govern/observability`, `/govern/policies`, `/govern/traces`, `/governance`, `/health`, `/hosts`, `/integrate`, `/integrate/activate`, `/integrate/connections/[id]`, `/integrate/hosts`, `/integrate/marketplace`, `/intelligence`, `/intelligence/domains`, `/intelligence/models`, `/intelligence/playground`, `/intelligence/routing`, `/intelligence/twin`, `/intelligence/twin/agents`, `/knowledge`, `/marketplace`, `/members`, `/memory`, `/my-work`, `/network`, `/network/mcp`, `/onboarding`, `/organization`, `/overview`, `/pipelines`, `/pipelines/reconciliation`, `/pipelines/runs`, `/pipelines/workflows`, `/platform`, `/platform/api-keys`, `/platform/configuration-fabric`, `/platform/configuration-fabric/checks`, `/platform/configuration-fabric/layers`, `/platform/configuration-fabric/lenses`, `/platform/configuration-fabric/manifests`, `/platform/configuration-fabric/provenance`, `/platform/configuration-fabric/variables`, `/platform/integration-manager`, `/platform/[section]`, `/readiness`, `/roles`, `/runs`, `/security`, `/settings`, `/tailadmin-architecture`, `/tenants`, `/twin`, `/usage`, `/workbench`, `/workspace`, `/workspaces`.

## Web platform section, QA cookie, 2026-11-13

Opened in Chrome at `http://127.0.0.1:3000` with the workbench QA cookie. This is `apps/web`, not the `apps/platform` console on port 3002.

| Route | What was on screen | What was not |
| --- | --- | --- |
| `/platform/integration-manager` | Cards for Host Connections, Direct Connections, ConnectionBindings, and Workspace Connections. Direct Connections says SpineWorkspace OAuth is used only when no host connection exists. | The connection list stayed on "Loading connections...". No provider row, health, or revocation was visible. |
| `/platform/mcp-pool` | The page says it covers MCP servers, tools, capability mappings, runtime health, and binding eligibility, and that it does not connect providers. No "Connect GitHub" and no "Connect AI Host". | The body stayed on "Loading MCP pool evidence...". No server row or binding id was visible. |

Screenshots: `integrations-connection-fabric.png`, `mcp-pool-runtime.png`.

## Home center, 2026-11-13

`/` and `/overview` share one center: workspace summary cards, the Gateway readiness list, and continuity counts. The previous "Connect your tools" panel is an Integrations action on the page header. Component tests cover the center without a session. The authenticated page was not opened.

## Scope shell, 2026-11-13

Vercel is recorded as the Platform Console quality bar in ADR-2026-11-13-04. The header scope control renders `tenant / workspace` plus the environment and links to `/account`. Component test only. The authenticated shell was not opened, so the control was not seen in the browser.

Sign-in gate at 1440px (`platform-sign-in-1440.png`) and 768px on `/integrate` (`platform-sign-in-768.png`) shows SpineWorkspace Platform, "Sign in required", and the unset `ONE_ACCESS_LOGIN_URL` message. `/capabilities/mcp-pool` on port 3002 returns that same gate without a Gateway session. Chrome was stopped after each screenshot because the debugging port kept the process open.

## Connection ownership, 2026-11-13

The overview Connections card and the old `/connections` board page both read the marketplace connection contract. Integration Manager already renders that same contract under My connections, and each row opens `/integrate/connections/:id`. `/connections` now redirects to `/integrate?view=connections`. MCP Pool stays a separate link on that page. The authenticated console was not opened for this change.

## Catalog ownership for legacy board urls, 2026-11-13

`/hosts` redirects to `/integrate/hosts`, which already reads the host inventory contract and lists declared hosts. `/members` redirects to `/admin/members`. The old members board reports that no membership directory contract is bound and does not invent a list. `/runs` redirects to `/pipelines/runs`, which lists recorded pipeline runs. Related drilldowns on the remaining board pages use those catalog urls. Knowledge, audit, billing, and security stay on their board pages because those screens read a different contract than the catalog page with the same name. The authenticated console was not opened.

## Catalog ownership for unbound board urls and retired platform urls, 2026-11-13

`/context/mappings` and `/context/sources` always reported that no context-service read contract is bound. `/context/mappings` now opens Configure mappings, which reads registered provider classifications. `/context/sources` opens Context, which reports domain coverage, freshness, and when a source last reported. `/extensions` opened a second connector catalog; it now opens `/integrate/marketplace`. `/marketplace` and `/governance` already redirected in their page files and are recorded as redirects to `/integrate/marketplace` and `/govern/approvals`.

`/platform/mcp-pool` had been sent to `/extensions`, which is the connector catalog. It now opens `/capabilities/mcp-pool`. `/platform/ai-models` opens `/intelligence/models` rather than Capability Manager. The other retired `/platform/<section>` urls use the same destination table as the section page. Configuration Fabric stays on its own pages. The authenticated console was not opened.

## Twin history table, 2026-11-13

The recent-runs list on Twin Home uses the shared table. Objective, State, and Created stay the columns. The selected run keeps its highlight, and the row button still opens that run. The component test covers one loaded run. The authenticated Twin Home was not opened.

## Page jump focus and plan review, 2026-11-13

Opening the page list focuses the field. Arrow Down moves the highlight, and Enter opens that page. The header test covers focus, Arrow Down, and Enter. A plan review heading stays "Review and decide", and Approvals in the breadcrumb links to the queue. The authenticated console was not opened.

## Page jump, 2026-11-13

The console header control reads "Go to a page". It lists the destinations already in the signed-in navigation, grouped by the same names as the sidebar. Typing filters the list. Enter opens the highlighted page. A query with no match says "No matching page." The header test covers the filter and the open. The authenticated console was not opened in a browser.

## Record headings, 2026-11-13

`/configuration` uses the console heading Workspace Drafts. A connection detail keeps the connection name as its only heading, with the breadcrumb Console › Integrate. A configuration version keeps the version as its only heading, and Workspace Drafts in the breadcrumb links back. `/platform/api-keys` redirects to `/developers/keys`. Component tests cover the headings. The authenticated pages were not opened.

## Configuration Fabric heading, 2026-11-13

`/platform/configuration-fabric` and its screens used a separate page heading whose breadcrumb said "Platform". They now use `ConsolePage`, so the heading is Configuration Fabric, the breadcrumb is Console › Configure › Configuration Fabric, and the screen switcher stays in the page body. The Configure group includes this route. A component test renders one `h1`. The authenticated page was not opened. The screens still read the compiled artifact and do not edit it.

## Shared console tables, continued

The control tenant and release lists, registry records, saved API checks, domain roles, schema fields, connector classifications, fabric lenses, and environment bindings use `CoreTable`. Twin objective history also uses `CoreTable`; see the section below. `components/ui/table.tsx` remains the local primitive used by `EntityTable`. That component is not imported by a route.

These changes were proven by component tests and `tsc`. The authenticated pages were not opened.

## Console center tables, 2026-11-13

Twin Home uses `ConsolePage`, so the page has one heading and the Intelligence breadcrumb. The model-route, continuity, operator-reconciliation, and pipeline-run tables use `CoreTable`. A component test renders Twin Home with one `h1`. The authenticated page was not opened.

The commercial checklist no longer shows auth, Stripe, or tenant setup as complete. The cumulative plan counts are labeled recorded notes.

## Estate planning notes, 2026-11-13

`/estate` is a platform-owner planning catalog. It listed 30 recorded addresses and also showed a pulsing “Live snapshot”, visitor and request totals, health dots, and a footer that named the Vercel API, the Cloudflare API, and live HTTPS checks. Those measurements are not bound to the page. The hub now says the analytics and incident tiles are not read, and the commercial playbook and cumulative plan use the same rule for traffic and inventory counts. The authenticated owner page was not opened. A component test renders the hub.

## Planning notes, 2026-11-13

The commercial playbook no longer shows a green badge of unread uniques and requests as live. Recorded readiness scores are labeled as recorded scores. The pricing note and the capability-tier note no longer use checkout buttons. Each recorded price links to `/billing`, and the pricing calculator is labeled illustrative arithmetic. Component tests cover the commercial badge, the pricing links, and the capability tiers. These pages stay behind the platform-owner gate and were not opened in a browser.

## Architecture diagram, 2026-11-13

`/architecture` no longer renders the unsigned service grid or its CDN logos. The page says the old illustration is not the current platform map and links to the console. `/tailadmin-architecture` redirects to `/architecture`, so that address no longer uses the TailAdmin title. The diagram component file remains in the repo and is not imported by a route. A component test checks the heading and that the page does not contain the old claim. An unauthenticated browser open of `/architecture` showed that heading, the "Not a live inventory" notice, and the console link. No service grid was on the page.

## Console fields, 2026-11-13

Continuity, reconciliation, the entity graph, intelligence settings and preflight, pipeline stage filters, the control console, developer checks and receivers, API key issue, domain access, Twin business context, HubSpot company grants, personal and runtime activation, and approval notes were using bare inputs and selects. Those fields now use the design-system input and textarea. Choice lists use a native select with the same border, height, and focus ring, so existing option values stay intact. Governance refresh and policy save, developer actions, and approval decisions use the shared button. Icon search bars that already sit in a bordered field, and the block editor’s transparent writing fields, stay as they are. Component tests cover the shared slots and the centers that already had tests. The authenticated pages were not opened.

## Recorded planning status, 2026-11-13

The Estate Hub now uses the console page heading, so the page has one title and the old mark in the corner is gone. Catalog notes that previously ended in "Ready", and the colored marks on the 2026-11-03 incident notes, now read as recorded notes. The cumulative plan no longer paints those Vercel projects with a green "LIVE" badge. Their label is "RECORDED", and the hub step no longer says the catalog measures health or visitors. Component tests cover the single heading, the recorded deploy note, and the absence of a "LIVE" badge. Unauthenticated `GET /estate` is still 404. The owner page was not opened.

## Planning-note headings, 2026-11-13

Commercial, pricing, capability, intelligence, and cumulative-plan pages were using a separate sticky bar and a second title. Each page now uses the console page heading, so there is one `h1`. The marketing line remains in the body. The commercial and pricing bodies still use the dark planning layout. The capability, intelligence, and cumulative-plan bodies still use the cream card layout. Component tests check the single heading, the recorded-score label, the billing links, and the absence of a checkout button. These pages stay behind the platform-owner gate and were not opened in a browser.

## Planning-note surfaces, 2026-11-13

The commercial playbook and pricing strategy no longer use the dark canvas. Their bodies use the console background, card, border, and text tokens, with the same page heading as the rest of the console. Selected portfolio groups and the popular price tier keep a visible border. Saturated status marks stay white on emerald, red, or violet. Recorded scores stay labeled as recorded. Pricing still has no checkout button and links to billing. Component tests check the light surface class and the existing truthfulness copy. A local render of those two components, styled with the platform stylesheet, showed the light page, one title, and the billing links. That render is not an authenticated open of `/estate/commercial` or `/estate/pricing`. Unauthenticated `GET /estate` remains 404. The capability, intelligence, and cumulative-plan bodies still use the cream card layout.

## Planning-note surfaces, continued, 2026-11-13

Capability architecture, intelligence and memory, the cumulative plan, and the Estate Hub cards now use the same console background, card, border, and text tokens. Inverse marks, such as the selected role, the main-repo count, and the Estate Hub production note, use the console foreground with light text. Saturated status marks stay on emerald, violet, amber, and sky. The cumulative plan still says the counts are not a live inventory, and the Vercel projects stay labeled recorded. The Estate Hub stats stay "Not read". Component tests check the console background and the absence of the cream and zinc-900 classes. A local render of the four components, styled with the platform stylesheet, showed the light page and one readable title. That render is not an authenticated open of `/estate`. Unauthenticated `GET /estate` remains 404.

## Registry review fields, 2026-11-13

The control registry inspection review was a plain bordered select and textarea. It now uses the shared console select and textarea. Confirming the review still posts the same inspection record and does not activate execution. Webhook receivers, decision history, and personal-intake rows use the console card and border. Component tests cover the registry review, developer console, personal activation, and approval decision. The authenticated routes were not opened.

## Dark-mode pastel text, 2026-11-13

The memory comparison column used `text-foreground` on `bg-violet-50`. Violet-50 stays light, and the foreground token becomes near-white in dark mode, so the five owned values were unreadable. Those values, and the other copy that sits directly on that light violet fill, now use violet-950 or violet-800. The Estate Hub harvest note uses amber-950 on its light amber fill. The popular capability tier and the cumulative-plan gap rows do the same for their fixed light fills. Text on cards that follow the theme still uses the foreground token. A local dark render of the comparison table, styled with the platform stylesheet, showed dark text on the light violet column. That render is not an authenticated open of `/estate/intelligence`.

## Console card borders, 2026-11-13

Pipeline stage choices, entity graph rows, continuity stage history, contributor and preflight cards, consent records, operator incidents, and the key-revocation review used a bare border. They now use the console card and border. A selected pipeline stage and a selected entity use the console foreground so the choice is visible, with the secondary line kept light. Component tests for those consoles passed. The signed-in routes were not opened.

## Inverse card text, 2026-11-13

A selected role workbench, its feature chips, the primary recorded project name, and a selected Estate Hub count used white text on `bg-foreground`. That fill stays light in dark mode, so the white copy disappeared. Those lines now use the background token, which stays dark on the light fill. The selected AI count uses a dark violet in dark mode. Estate Hub filter controls use the console border. Planning-note and Estate Hub tests cover the class choice. A local dark render of the same token pairing showed dark text on the light cards. That render is not an authenticated open of `/estate`.

## Shared filter fields, 2026-11-13

The schema, route, and mapping filters, the workspace version comparison and draft source, the Twin context picker, and the provider category filter now use `ConsoleSelect`. Provider search and the manifest search use `ConsoleInput`. The Estate Hub host filter stays a catalog pill. Integration Manager tests passed after the design-system input mock was added. Platform typecheck passed. These screens were not opened in a signed-in browser.

## Console list surfaces, 2026-11-13

Integrations no longer repeats a second page title under the console heading. The connect steps stay. Capability cards, schema and route details, policy definitions, knowledge results, context domains, MCP server rows, the tool inventory, governance plan details, and the evidence loading line now use a muted inset on the console border. Schema, route, policy, capability, and knowledge search, plus the MCP server name and endpoint, use `ConsoleInput`. The connected-tools note uses the console card. Capability and Integration Manager tests passed, and platform typecheck passed. These screens were not opened in a signed-in browser.

## Empty table sentences, 2026-11-14

The shared console table printed “No rows.” and “No rows match the filter.” at 12px. Discovery findings use the same cell for “The Gateway published no findings for this workspace.” Published contract routes use it for “No routes.” Those sentences now use the 14px console body with a 24px line height. Row cells stay at 12px. A local stylesheet is in `console-empty-table-1440.png`. That render is not an authenticated open of `/configure/discovery` or `/intelligence/models`. Verdict remains PARTIALLY COMPLETE.

## Planning-note marks, 2026-11-14

Open gaps on the cumulative plan used a warning-orange dot. On the warning fill that is 2.52:1. On the canvas it is 2.58:1. The dot now uses the warning badge text: 6.37:1 on the fill and 6.54:1 on the canvas. Closed, verified, and live marks use the success badge text. The pricing eyebrow and the commercial recommendation use that same success text. The inverse “Unlimited connectors” chip is navy in light and near-white in dark, so the solid success accent falls to 1.52:1 in dark mode. That dot uses the success fill: 12.04:1 on navy and 10.50:1 on the light foreground. A local stylesheet is in `console-plan-marks-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Status dots, 2026-11-14

Status pills and the overview marks draw a solid status dot. Warning orange `#F97316` on the badge fill `#FEF3C7` is 2.52:1. The same orange on a white card is 2.80:1. Both are under the 3:1 bar for a status graphic. The dot now uses the badge text: `#92400E` on the warning fill is 6.37:1, and on white is 7.31:1. Success, danger, and info dots use their badge text as well. In dark mode the badge text on the tinted card is 7.39:1 to 8.71:1. Neutral dots stay muted. A local stylesheet of the light and dark pills is in `console-status-dots-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Sort marks, 2026-11-14

The shared console table paints the unsorted-column mark with muted text at 60% opacity. On a white card that composite is about `#98A3B0`, 2.57:1, under the 3:1 bar for a control graphic. On the dark card the same opacity is 3.30:1. The mark now uses the full muted color: `#53657C` on white is 5.97:1, and `#9AA3B2` on `#161A22` is 6.85:1. The active sort mark stays `text-foreground`. Published contract routes (`/intelligence/models` and the developer contract) and discovery findings (`/configure/discovery`) use this table. A local stylesheet of the light and dark marks is in `console-sort-marks-1440.png`. That render is not an authenticated open of those routes. `pnpm exec vitest run` in `apps/platform` — 121 files, 808/808. `pnpm exec tsc --noEmit` in `apps/platform` was clean. Verdict remains PARTIALLY COMPLETE.

## Success marks, 2026-11-14

White on the solid success fill `#0D9488` is 3.74:1. Navy on that fill is 3.62:1. The pricing page used that white for the check, the flow mark, FREE, METERED, and the sentence “Connectors: unlimited, free”. Those marks now use the success badge pair: `#115E59` on `#CCFBF1` in light (6.73:1) and `#5EEAD4` on the 15% success tint in dark (8.71:1 on the card). The red comparison mark stays on the danger fill. White on danger is 4.83:1 in light and the dark ink on danger is 6.83:1. A local stylesheet of the light and dark marks is in `console-success-marks-1440.png`. That render is not an authenticated open of `/estate/pricing`. `pnpm exec vitest run` in `apps/platform` — 120 files, 807/807. `pnpm exec tsc --noEmit` in `apps/platform` was clean. Verdict remains PARTIALLY COMPLETE.

## Link text, 2026-11-14

Brand blue `#0176D3` as text is 4.27:1 on the canvas and 4.05:1 on a 10% primary wash over a white card. At 90% opacity, the opacity used by banner children, it fails on every status wash. The theme now defines `--iw-link`: `#0B5CAB` in light and `#93C5FD` in dark. `--accent-foreground` follows that color, so text on the accent wash passes. The shared link button, the page breadcrumb, the integration step numeral, the provider initials, and the open Twin label use `text-link`. Light contrast: canvas 6.18:1, page 6.14:1, step wash 5.85:1, Twin chip 5.42:1, accent 6.03:1. A link at 90% opacity is 4.98:1 on warning, 4.56:1 on info, 4.85:1 on success, and 4.61:1 on danger. Dark contrast: canvas 10.48:1, page 10.41:1, step wash 8.62:1, Twin chip 9.47:1, accent 8.41:1. The tightest dark banner pair is 6.13:1 on success. Brand blue on a white card remains 4.63:1 in light and stays on the hero line, the export line, the payment line, route methods, and disclosure summaries. The primary fill is unchanged. A local stylesheet of the light and dark pairs is in `console-link-text-1440.png`. That render is not an authenticated open. `pnpm exec vitest run` in `apps/platform` — 120 files, 807/807. `pnpm exec tsc --noEmit` in `apps/platform` was clean. Verdict remains PARTIALLY COMPLETE.

## Primary wash text, 2026-11-14

Brand blue `#0176D3` on a 10% primary wash is 4.05:1. The intelligence note used that pair for the owned column, the memory card, the orchestration card, the trust card, the commercial card, and the closing quote. Those sentences now use the foreground. Navy on the wash is 11.85:1 in light. Light text on the dark wash is 13.92:1. The planning-note test now requires `text-foreground` on the five owned cells and rejects `text-primary` there. The memory-layer descriptions and the enterprise sentence used `text-primary-foreground/80` on a solid primary fill: 3.53:1 in light and 4.02:1 in dark. They now use the full primary foreground, which is 4.63:1 in light and 5.14:1 in dark. Brand blue on a white card remains 4.63:1 and stays on the hero line, the export line, and the payment line. A local stylesheet of the light and dark wash and solid fill is in `console-primary-wash-1440.png`. That render is not an authenticated open. `pnpm exec vitest run` in `apps/platform` — 120 files, 806/806. `pnpm exec tsc --noEmit` in `apps/platform` was clean. Verdict remains PARTIALLY COMPLETE.

## Status text, 2026-11-14

Banner, status pill, and platform badge text used the strong accents on a 10% wash. Light contrast: warning 2.53:1, success 3.32:1, danger 4.13:1, info 4.49:1, primary 4.05:1. The badge text pairs are 6.37–7.15 in light and 7.39–8.71 in dark. The theme now exposes those pairs as `warning-muted`, `success-muted`, `danger-muted`, and `info-muted`, with matching foreground colors. Banners, pills, badges, the stale source stamp, proposal diff values, Estate Hub harvest notes, commercial and cumulative-plan chips, the fabric check sentence, and the capability sentences on a primary wash use them. A policy sentence uses the foreground on the primary wash. Navy on that wash is 11.85:1. Dark mode follows when `dark` is on the document root, because the aliases and the dark accents are computed on the same element. A local stylesheet of the light and dark sentences is in `console-status-text-1440.png`. That render is not an authenticated open. At this point the intelligence note still painted five owned comparison cells in brand blue on a primary wash, because the planning-note test required that class. The primary-wash section above moves those cells to the foreground. Verdict remains PARTIALLY COMPLETE.

## Danger ring, 2026-11-14

The cumulative-plan CRITICAL chip uses `ring-danger/40` beside HIGH, which uses `ring-warning/40`. The platform theme registered success, warning, and info, and did not register danger, so the critical ring did not resolve. `--danger` now follows `--iw-danger`, and the theme color is `--color-danger`. Dark mode already redefines `--iw-danger`. A Tailwind compile of `cumulative-plan.tsx` emitted `.ring-danger\/40` as `color-mix(in oklab, var(--danger) 40%, transparent)`. A local stylesheet of the light and dark critical and high chips is in `console-danger-ring-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Status fills, 2026-11-14

The platform stylesheet is `packages/design-system/src/foundation/tokens.css`. Estate notes and the release-review sentence use `--warning-muted`, `--success-muted`, `--danger-muted`, `--info-muted`, and the matching foreground names. Those names were not defined, so the fills and the status text did not resolve. They now alias the existing badge pairs (`--iw-warning-fill` / `--iw-warning-text` and the success, danger, and info pairs). Dark mode redefines those pairs, so the aliases follow. Light contrast is 6.37–7.15. Dark text on the tinted card is 7.39–8.71. A local stylesheet of the light and dark pairs is in `console-status-muted-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Estate sentence wells, 2026-11-14

Catalog callouts on Estate Hub, the commercial price and buyer wells, the cumulative-plan lane title, the “Done when” note, and the capability packaging rows use the 16px console inset. The two founder sentences keep a single 24px line height. Metric count tiles, caption tiles, comparison cells, chips, JSON, and the shared button stay dense. `pnpm exec vitest run` in `apps/platform` — 119 files, 803/803. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those wells is in `console-sentence-inset-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Example wells, 2026-11-14

Provider rows, orchestration steps, memory layers, and the two commercial arithmetic wells on Intelligence and Memory use the 16px console inset. The pricing billing arithmetic uses that inset. The success pill mark uses the foreground token. Design-system caption tiles stay at 11px. `pnpm exec vitest run` in `apps/platform` — 119 files, 803/803. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of a provider row, the billing arithmetic, and the success mark is in `console-example-inset-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Estate record inset, 2026-11-14

Nested estate records now use the 16px console inset. That covers pricing arithmetic, tier fit, and the connector insight; capability shell groups, deploy, gate, charge, and the free, pro, and enterprise cards; the selected-provider note, the pricing and trust cards, and the rented-intelligence quote; cumulative-plan project rows, package notes, the inverse Twin grammar, gap rows, and phase cards; and Estate Hub production, dev, and harvest tiers plus the static-list note. The rented-versus-owned comparison cells stay on the 12px table inset. Host chips stay at 11px. `pnpm exec vitest run` in `apps/platform` — 119 files, 803/803. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of the record inset beside the comparison cell is in `console-estate-inset-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Empty fabric lanes and key records, 2026-11-14

Empty Configuration Fabric results for layers, sections, variables, lenses, equivalence, capability parity, and manifests use the dashed console card: 8px radius, card surface, and a 16px inset. A recorded layer name uses that same radius. The one-time API key and the issued-key list use the console card. The new key keeps a primary border. A published route's documented response sits on the muted inset. The entity relationship diagram uses the console radius. Chips, JSON documents, and the shared button stay on the dense radius. `pnpm exec vitest run` in `apps/platform` — 119 files, 803/803. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those surfaces is in `console-empty-radius-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Governed update surfaces, 2026-11-14

The HubSpot company-description disclosure uses the console card. The proposed description, the text being approved, sits on a muted inset. The governance save and refresh result uses the same console card as the pipeline and control status results. `pnpm exec vitest run` in `apps/platform` — 119 files, 802/802. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those two surfaces is in `console-live-cards-1440.png`. That render is not an authenticated open. `PlanReview` and `TwinWorkbench` have no route importer, so their 12px copy stays off the live console. Verdict remains PARTIALLY COMPLETE.

## Estate comparison cells, 2026-11-14

The comparison headings for flow, trust, deploy, gate, charge, and the free, pro, and enterprise cards use the console title. The sentences under those cards use the 14px console line. The comparison table header stays the 11px eyebrow. Metric captions, chips, step marks, chart ticks, slider scales, and the flow rate table stay dense. `pnpm exec vitest run` in `apps/platform` — 118 files, 801/801. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those cells is in `console-estate-comparison-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Estate section titles, 2026-11-13

Planning-note region titles that were 11px uppercase now use the console title: 14px, semibold, 24px line height. Neutral titles use the foreground color. Danger, success, primary, and warning titles keep that color at the title size. Inverse titles on the dark notes use full-contrast background text. Metric captions, chips, step marks, comparison-grid cells, chart ticks, slider scales, and the flow rate table stay dense. `pnpm exec vitest run` in `apps/platform` — 118 files, 801/801. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those titles is in `console-estate-titles-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Estate planning sentences, 2026-11-13

Estate Hub code paths, source and note rows, recorded-address notices, and the planning footer use the 14px console line. Capability counts, commercial effort lines and recorded addresses, the cumulative-plan peak sentence, month summary, project addresses, package and register lines, and the invariant use that same line. Intelligence bills, model lines, step descriptions, and memory descriptions use it. Pricing conclusions, pipeline examples, billing arithmetic, tier fit, and the pay-for-flow line use it. Eyebrows, chips, step marks, metric captions, chart ticks, comparison grids, slider scales, and the flow rate table stay dense. `pnpm exec vitest run` in `apps/platform` — 118 files, 801/801. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those sentences is in `console-estate-sentences-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Fabric identifiers and catalog facts, 2026-11-13

Compiled section names and deployment variable names use the 14px mono line. MCP Marketplace tool, resource, and auth facts use the 14px console line. The compiled-lane status is a sentence at that size. Layer step marks, short result badges, JSON documents, schema value chips, and the draft editor stay dense. `pnpm exec vitest run` in `apps/platform` — 118 files, 801/801. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those lines is in `console-fabric-identifiers-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Live directory rows, 2026-11-13

Tenant names, release services, and declared-host names use the panel title. Board identifiers and timestamps, pipeline traces, reconciliation ids, API-check ids, continuity run ids, model-route admissions, schema field and object names, version actors and times, environment lanes, configuration stamps, and host endpoints use the 14px console line. Identifiers use the mono face. Shared table headers stay 12px. JSON documents, schema value chips, step marks, and the draft editor stay dense. `pnpm exec vitest run` in `apps/platform` — 116 files, 798/798. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those rows is in `console-directory-rows-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Remaining live record names, 2026-11-13

Incident titles, recorded operator actions, workspace entity names, webhook receivers, acknowledged deliveries, activation steps, and HubSpot company grants use the panel title. Directory rows and table cells stay as they were. `pnpm exec vitest run` in `apps/platform` — 116 files, 796/796. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of those names is in `console-live-names-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Live record titles and alerts, 2026-11-13

Pipeline stage names, Intelligence contributor and memory titles, preflight results, and discovered MCP tool names use the panel title. The unavailable model catalog and an unreadable pipeline run use the 14px console body. Table cells and unused overview panels stay as they were. `pnpm exec vitest run` in `apps/platform` — 116 files, 795/795. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of the titles and alerts is in `console-record-titles-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Live console status lines, 2026-11-13

Loading and status sentences on Integrations, Pipeline, Intelligence, Control, reconciliation, registries, MCP inventory, Activation, Approvals, Access, domain roles, and Developer activity use the 14px console body. Table cells and unused overview panels stay as they were. `pnpm exec vitest run` in `apps/platform` — 116 files, 792/792. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet of the sentence size is in `console-status-body-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Provider setup and related connections, 2026-11-13

The provider setup steps and the related-connection links on Integrations use the console card. Confirmation dialogs and the nested HubSpot grant well stay on the muted inset. `pnpm exec vitest run` in `apps/platform` — 116 files, 789/789. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-setup-card-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Schema relationships, API routes, connections, and context, 2026-11-13

Schema relationship disclosures, published API route records, an existing HubSpot connection row, the Twin context picker, and the saved Work verification note use the console card. A foreign key uses the 14px mono line. An HTTP method uses the 14px primary line. Domain-access confirmation, provider removal, and the nested HubSpot grant well stay on the muted inset. `pnpm exec vitest run` in `apps/platform` — 116 files, 788/788. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-disclosures-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Evidence, deployment URLs, and validation issues, 2026-11-13

The evidence loading note, resolved deployment URL tiles, validation issues, the API key form, and the empty MCP registry use the console card. A validation path uses the 14px mono line. Domain-access confirmation, schema disclosures, and other confirmation wells stay on the muted inset. `pnpm exec vitest run` in `apps/platform` — 114 files, 785/785. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-record-wells-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Schema catalogue and Fabric lists, 2026-11-13

The canonical object list and its field table use the console card: 8px radius and the card surface. The selected object title uses the panel title. Fabric equivalence rows, capability parity rows, and manifest rows use that same card. Nested confirmation wells, comparison tiles, and table cell type stay as they were. `pnpm exec vitest run` in `apps/platform` — 110 files, 781/781. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-schema-card-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Shared entry buttons, 2026-11-13

The sign-in continuation, the session recovery retry and sign-in actions, the Twin rail entry, and the Integrations return control use the shared console button. The sign-in gate was opened locally without a session, in light and with the dark class applied. The button label is Continue with One Access, and its address is the One Access login URL. Session recovery and the Twin rail were not opened in the browser. A signed-in console was not opened.

## Directory tables and expanded plans, 2026-11-13

Membership, approval, administration, fleet, and governance directories use the console card: 8px radius and the card surface. An expanded governance plan uses that same card. The policy decision is a sentence. The decision record, plan, correlation, policy version, work item, and execution identifiers use the 14px mono line. Nested confirmation wells, comparison tiles, and table cell type stay as they were. `pnpm exec vitest run` in `apps/platform` — 109 files, 779/779. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-directory-card-1440.png`. That render is not an authenticated open. The CircleCI gate on `6d70fc4b3` later reported `error` with no description. The job log is not available in this environment. Verdict remains PARTIALLY COMPLETE.

## Panel copy and identity facts, 2026-11-13

Panel descriptions and the full-size unbound, empty, denied, and error messages use the 14px console body. Identity facts on Personal Access, organization, and security stack the console eyebrow over a 14px value. Principal, organization, workspace, and policy identifiers use the mono line. Roles and unreported values stay sentences. Compact states inside tables, source stamps, badges, and table cells stay dense. `pnpm exec vitest run` in `apps/platform` — 108 files, 777/777. `pnpm exec tsc --noEmit` in `apps/platform` and in `packages/design-system` was clean. A local stylesheet render is in `console-panel-copy-1440.png`. That render is not an authenticated open. The CircleCI gate on `27b490517` failed after about ten minutes. The job log is not available in this environment. The early deployment, hosting, URL, fabric, and component-value checks passed locally. Verdict remains PARTIALLY COMPLETE.

## Console fact stack, 2026-11-13

Selected continuity runs, governance plan and policy facts, operator authority, schema and route facts, policy version and owner, configuration hashes, MCP registration times, context domain and snapshot facts, entity identity and source lines, and approval review facts stack the console eyebrow over a 14px value. Work, run, execution, receipt, plan, principal, tenant, workspace, hash, and server identifiers use the mono line. Times, roles, thresholds, and empty fallbacks ("Not recorded", "No dispatch recorded", "None") stay in the body face. Stage history on a selected continuity run uses the 16px console card. Fabric provenance and check rows stay horizontal. Context coverage stays a single row. Nested confirmation wells, comparison tiles, and table cells stay as they were. `pnpm exec vitest run` in `apps/platform` — 108 files, 776/776. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-fact-stack-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Console card inset on scope and provenance, 2026-11-13

The workspace scope strip on the console home and the projection provenance block on board surfaces use the console card: 8px radius, card surface, 16px inset, and the console shadow. Provenance fact values stack under the eyebrow with the same gap as the hash rows. Estate Hub recorded-count cards use that same 16px inset. The recorded numbers stay 18px mono, and "Not read" stays a sentence. Nested confirmation wells, comparison tiles, and table cells stay as they were. `pnpm exec vitest run` in `apps/platform` — 108 files, 774/774. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-card-inset-rest-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Console source identifiers, 2026-11-13

As-of stamps, board and overview trace lines, connection evidence sources, marketplace identities, readiness details, unbound contract names, and the published-route environment name use the 14px mono line. Fabric comparison keys and values, manifest ids and versions, provenance hashes, hints, and the source-definition line, layer names, and lens keys use that same line. Badges, eyebrows, chips, step marks, header environment and command marks, and table cells stay at the dense size. Host inventory endpoint, API version, and discovery cells use the 12px table size already used by the host name. `pnpm exec vitest run` in `apps/platform` — the first full run failed one Twin Home assertion after a 10ms wait (`workspace-twin-home.test.tsx`, that file was not changed); the immediate full rerun was 108 files, 772/772. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-source-ids-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Console line height on the remaining body, 2026-11-13

Live center copy that was `text-sm` without a line height now uses `text-sm leading-6`. That covers billing, administration destinations, approval review, access grants, sign-out errors, activation, approval decisions, board facts, connection detail, overview, version detail, capability, configure, context, MCP inventory, evidence, runtime facts, the entity graph, continuity, control, reconciliation, registry, developers, estate record titles, Fabric, governance, Integration Manager, intelligence, pipelines, the environment picker, API keys, session renewal, the sign-in gate, and Twin readback. Saved Work titles and the Fabric empty and destination titles use the panel title. HubSpot fact values use the 14px mono line. Estate record titles use the same tight tracking as the panel title. Fixed-height controls, header chrome, the selected schema object title, comparison tiles, and unused panels stay as they were. `pnpm exec vitest run` in `apps/platform` — 108 files, 772/772. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-line-rest-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Console body line height, 2026-11-13

Live center sentences in configuration, versions, governance, activation, API keys, approvals, developers, Integration Manager, intelligence, pipeline, Fabric inventory, evidence, MCP, capabilities, domain roles, drafts, HubSpot readback, continuity, the entity graph, control, connection detail, access, context, knowledge, the operator notice, session recovery, the approval queue, billing, and provider accounts use `text-sm leading-6`. Entity choices and relationship records use the 16px console card. Estate Hub recorded notes and Intelligence memory records use that inset. Header controls, table cells, comparison tiles, and unused panels stay as they were. Entity graph, Estate Hub, planning-note, Integration Manager, intelligence, pipeline, approval, API key, developer, activation, Fabric, connection, capability, control, continuity, access, MCP inventory, and configure-evidence tests — 21 files, 182/182. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-body-line-1440.png`. That render is not an authenticated open of `/context/graph`. Verdict remains PARTIALLY COMPLETE.

## Console record titles and insets, 2026-11-13

Deployment binding sentences use the console body, and the resolved URL facts stack the console eyebrow over a 14px mono value on a muted inset. Schema section titles, object names, disclosure titles, the API-key permission legend, the one-time key heading, owner-confirmed scopes, marketplace names, Twin disclosures, the governed HubSpot update, governance plan summaries, the saved-document disclosure, and declared hosts use the panel title. Marketplace cards, contributor choices, preflight results, company grants, activation receipts, approval history, developer records, the commercial and cumulative-plan records that were still on a 12px inset, and pipeline stage choices use the 16px console card. Table cells stay dense. Estate, Twin, Integration Manager, activation, pipeline, intelligence, approval, API key, developer, and configure-evidence tests — 13 files, 111/111. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-titles-1440.png`. That render is not an authenticated open of `/configure` or `/capabilities/mcp-marketplace`. Verdict remains PARTIALLY COMPLETE.

## Console card inset, 2026-11-13

Fabric equivalence, capability parity, provenance, and the manifest inventory use the console card at `p-4`, the same inset as `Panel` and `consoleRecordClass`. Their section titles use the panel title line height. Integration Manager provider cards and the setup-required disclosure use that same inset. Estate planning-note cards, including inverse and muted notes, use it too. The evidence loading line and the empty MCP-server note use the same 16px inset on the muted well. The sign-in page keeps its page gutter. Fabric, Integration Manager, estate planning-note, and Estate Hub tests — 5 files, 27/27. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-card-inset-1440.png`. That render is not an authenticated open of `/platform/configuration-fabric` or `/integrate`. Verdict remains PARTIALLY COMPLETE.

## Estate planning notes, 2026-11-13

Reading sentences on the Cumulative Plan, Pricing Strategy, Intelligence and Memory, Estate Hub, Capability Architecture, and Commercial Playbook use the 14px body. Section labels use the 11px eyebrow. Record titles use the 14px semibold title. Estate Hub hosting and search use the console control height, radius, and 14px text. Category chips, comparison grids, icon marks, display headlines, and the recorded 18px counts stay as they were. Estate planning-note and Estate Hub tests — 2 files, 6/6. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `estate-sentences-1440.png`. That render is not an authenticated open of `/estate`. Verdict remains PARTIALLY COMPLETE.

## Remaining console sentences, 2026-11-13

HubSpot work facts, activation help and evidence, registry counts and hashes, the reconciliation source line, draft help, readiness rows, Fabric lane labels and the compile command, domain-role notes, personal intake and activation receipts, Twin context status, proposal metadata, the Twin rail notes, the approval receipt, the administration destination line, and the one-time key value use the 14px body. Identifiers under those eyebrows use the 14px mono value. Table cells, JSON documents, header controls, schema field lists, and planning-note posters stay dense. Activation, registry, reconciliation, readiness consumers, Fabric controls, domain roles, Twin home, intake, approvals, capability routes, API keys, board surface, sign-in, Intelligence Twin, and developer page tests — 15 files, 102/102. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-sentences-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Source lines and detail facts, 2026-11-13

Entity graph, Governance, Continuity, Pipeline, and Control source lines use the 14px body. Entity identity and evidence, continuity work and run, governance policy fingerprint, version preview capabilities and connections, and context freshness values use the 14px mono fact. Incident metadata, the incident note, the change-history actor line, the developer receiver note, delivery identifiers, the marketplace description, and the pipeline stage caption use the body. Table cells, JSON documents, and request-log identifiers stay dense. Entity graph, Pipeline, Control, Continuity, Governance, developer, board detail, board surface, and configuration tests — 9 files, 87/87. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-source-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Console body sentences, 2026-11-13

Twin Home sentences, notices, history source lines, result metadata, evidence, proposals, readiness, and platform links were 12px. They now use the 14px console body. Acting-context facts stack the console eyebrow over a 14px value. The optional-context label uses that eyebrow. Metric captions, the character counter, and table headers, codes, and times stay 12px. Connection fact reasons, grant dates, consumer dates, and the capability-version line use the 14px body. Grant identifiers use the 14px mono value. Overview scope identifiers and summary details use that body. Fabric overview, checks, provenance, empty states, and manifest descriptions use it too. Intelligence route, preflight, and history sentences use it. List keys, chips, and table cells stay dense. Twin Home, connection detail, Fabric overview, Fabric controls, and Intelligence tests — 5 files, 21/21. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-body-1440.png`. That render is not an authenticated open of `/intelligence/twin`. Verdict remains PARTIALLY COMPLETE.

## Catalog sections and status cards, 2026-11-13

Integration Manager section headings ("Ready to connect", "Review account access", "Connected accounts and tools", and the setup-required summary) used a 20px display face under the page title. They now use `consoleRecordTitleClass`. Search and category labels use the console eyebrow. Those fields drop the 40px, 8px-radius override and use the shared control. Pipeline, Control, and Intelligence confirmation messages use `consoleRecordClass`. The source line under each of those consoles uses the 14px body. Table cells stay dense. Commercial path titles stay on the display face because they are poster lines. Integration Manager, Pipeline, Control, and Intelligence tests — 4 files, 55/55. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-catalog-1440.png`. That render is not an authenticated open of `/integrate`. Verdict remains PARTIALLY COMPLETE.

## Console record titles, 2026-11-13

Live record titles on capability assets and routes, MCP inventory and servers, knowledge results, context domains, compiled policies, the current schema version, access grants, API keys, connection catalog cards, and projection provenance used a lighter heading than the panel title. They now use `consoleRecordTitleClass`: 14px, semibold, 24px line height. Metric notes and the sentences under those records use the 14px body. Identifier hashes next to console eyebrows use the 14px mono value. Table cells and the schema object list stay dense. Capability, MCP inventory, access grants, API keys, Integration Manager, board surface, and connection-detail tests — 7 files, 81/81. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-record-titles-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Stacked connection and version facts, 2026-11-13

Connection detail, version detail, the configuration board, and compiled versions placed reference facts in the horizontal design-system field. Those facts now stack the 11px console eyebrow over a 14px value, with mono values on identifiers and hashes. Connection detail and version detail used a 24px vertical inset at the large breakpoint. They now use the console body inset, `px-4 py-4 lg:px-6`. The unframed board, overview, and operator notice use that inset too. The design-system field stays unchanged for the workbench. Connection detail, breadcrumb, board surface, configuration page, Integration Manager, approval, onboarding, and developer tests — 10 files, 67/67. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `console-facts-1440.png`. That render is not an authenticated open of `/integrate/connections`. Verdict remains PARTIALLY COMPLETE.

## Recorded counts and caption floor, 2026-11-13

The cumulative plan recorded 59 GitHub repos, 71 Vercel projects, 5,390 main-repo commits, 680 merged pull requests, 229 active days, and the October peak at mixed 20px and 14px sizes. Those figures now use the mono 18px number. The inverse main-repo figure keeps the light inherited text. Routed chips, badges, month labels, the marketplace caption, and the console header environment and command marks that were 10px now use the 11px floor. The selected schema name uses a 16px section title. Unused twin, network, overview, and governance panels were left alone. Planning-note, Estate Hub, Fabric control, and console header tests — 4 files, 12/12. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render is in `recorded-counts-1440.png`. That render is not an authenticated open of `/estate`. Verdict remains PARTIALLY COMPLETE.

## Twin Home counts, 2026-11-13

Twin Home run counts were 24px. They now use the mono 18px number used by the other console metrics. The composer, count strip, and result use the console card shadow. Twin Home view tests — 1 file, 2/2. A local stylesheet render of the count strip is in `twin-metrics-1440.png`. That render is not an authenticated open of `/intelligence/twin`. Verdict remains PARTIALLY COMPLETE.

## Connection and activation records, 2026-11-13

Connection facts, grants, consumers, and capability routes use the console card. Activation steps use the same card. Entity choices use the card, and the selected entity stays on the inverse fill. Estate Hub recorded counts and the commercial illustrative target use the mono 18px number. Entity graph, Estate Hub, planning-note, activation, connection-detail, and breadcrumb tests — 6 files, 21/21. `pnpm exec tsc --noEmit` in `apps/platform` was clean. A local stylesheet render of those cards is in `console-records-1440.png`. That render is not an authenticated open. Verdict remains PARTIALLY COMPLETE.

## Fabric controls, 2026-11-13

Manifest kind filters and compiled lane switches use the shared button. The selected kind and the current lane use the filled control. The unavailable-lane choice uses the outline control. Fabric control and overview tests — 2 files, 3/3. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Center records, 2026-11-13

Capability assets and routes, context domains, registered MCP servers, knowledge results, compiled policies, and MCP inventory rows use `consoleRecordClass`: 8px radius, card surface, and the card shadow. A capability provider name uses the console eyebrow. Overview summary numbers use the mono 18px count. Capability, MCP inventory, console fields, overview, and board-surface tests — 5 files, 34/34. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Capability metrics and pipeline stages, 2026-11-13

The shared metric on Capability, Context, and Configure uses the console eyebrow and a mono 18px number. Pipeline stage choices use the console card radius and shadow, and the stage number uses that eyebrow. Capability, Pipeline, MCP inventory, and overview tests — 4 files, 29/29. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Shared field label, 2026-11-13

`consoleFieldLabelClass` in the design system is the console field label. Overview, Fabric, version detail, surface facts, runtime facts, inspector sections, Control access, Integrations, the entity graph, HubSpot readback, Governance, Continuity, developer usage, configure panels, context, MCP Pool, approval review, and Fabric provenance and checks use it. Continuity, Governance, and developer counts place that label above a mono 18px number. Fabric, board, version detail, Control, Integrations, Continuity, Governance, developer, graph, overview, and approval-review tests — 11 files, 101/101. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Routed field labels, 2026-11-13

Overview summaries, Fabric stats and manifest groups, configuration-version facts, board surface facts, Integration Manager runtime facts, and inspector section titles use the console eyebrow (`text-[11px] font-semibold uppercase tracking-[0.16em]`). The Fabric overview test checks the Lane label. Fabric, board surface, and version-detail tests — 3 files, 18/18. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Inverse footer link, 2026-11-13

The Estate Hub action on the capability note is an outline button inside an inverse footer. The footer sets light text, and the button paints the console background without its own ink, so the label disappeared in light mode until hover. The button now sets the theme foreground on that background in both themes. The planning-note test checks the Estate Hub link classes. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in page was not opened. Verdict remains PARTIALLY COMPLETE.

## Planning-note body inset, 2026-11-13

Estate Hub and the five planning notes opened their bodies with 24px to 40px of padding under a heading that already uses the console header inset. Those sections now use the console body inset, `py-4` with `px-4 lg:px-6`. The second headline on each note uses the console title sizes, 24px and 30px. Price figures inside cards stay at their recorded size. Planning-note and Estate Hub tests passed: 2 files, 6/6. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in estate pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Planning-note actions, 2026-11-13

Pricing, capabilities, the commercial playbook, the cumulative plan, the intelligence note, and Estate Hub used custom pill links for navigation. Those actions now use the shared button. A filled button is the primary action, and the companion actions use the outline or ghost button. The workbench and tier switch, the commercial path switch, and the memory-layer toggle use the same control. Pricing still renders those actions as links, so the page has no checkout button. Catalog filter chips, provider chips, and the role cards stay as recorded selection marks. Planning-note and Estate Hub tests passed: 2 files, 6/6. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in estate pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Public frame type, 2026-11-13

Planning-note section labels now use the 11px console eyebrow. The public architecture page body uses the console `py-4` inset. The sign-in wordmark uses the same 11px tracked eyebrow. Session recovery uses the console display title and the console body inset. Sign-in, planning-note, architecture, onboarding, and connection-scope tests passed: 5 files, 18/18. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The served architecture page and the sign-in gate were opened at 1440 and 390. Estate planning notes stay behind the platform-owner gate, so those section labels were not opened in the browser. Verdict remains PARTIALLY COMPLETE.

## Console view switchers, 2026-11-13

Intelligence, Pipeline, and Control used plain text links for their views, with no current-page mark. Each switcher now uses the shared button. The open view is the filled button, and the other views stay on the same control. Intelligence, Pipeline, Control, and Fabric layout tests passed: 4 files, 38/38. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Twin captions and Fabric controls, 2026-11-13

Twin Home still used 10px, 11px, 12px, and 16px text beside the console scale, and its history filters were underline tabs. Captions now use the console label size, the result title uses the panel title size, and the count numbers use the console stat size. The eyebrow stays at the console eyebrow size. History filters and Fabric screens use the shared button. Connected hosts, MCP Pool, and Activation use the shared link button. Twin, workspace Twin, Fabric, and Integration Manager tests passed: 4 files, 28/28. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Twin Home type, 2026-11-13

Twin Home set its own title with a size that grew to 32px, and it used 9px and 13px text beside the console scale. The objective now uses the console title sizes, 24px and 30px. The lead, answer, and recent-run table use the console body and label sizes. Twin Home tests passed: 1 file, 2/2. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in Twin Home was not opened. Verdict remains PARTIALLY COMPLETE.

## Planning note type, 2026-11-13

Section labels on the estate planning notes and Estate Hub used a wider poster track. They now use the console eyebrow track. Poster lines use the display face at the console title sizes. Surface cards use the console border and shadow. Planning-note and Estate Hub tests passed: 2 files, 6/6. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in pages were not opened. Verdict remains PARTIALLY COMPLETE.

## Planning note colors, 2026-11-13

The planning notes rendered a rainbow of violet, emerald, amber, sky, and red marks, with white text that does not follow the dark theme. Rendered marks now use primary, success, warning, and danger. Labels on those fills use the theme foreground. Role workbenches share one primary mark, and the unused per-role color fields are gone. The large second headline uses the display face at the console title size. Planning-note and Estate Hub tests passed: 2 files, 6/6. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in planning notes were not opened. Verdict remains PARTIALLY COMPLETE.

## Planning frames and remaining link actions, 2026-11-13

The five estate planning notes used 1280px or 1440px columns inside a full-width heading. Those columns are gone, and the section inset matches the heading. Header actions use the shared outline button. The cumulative-plan sentence link uses the shared link button. Control reconciliation, registry source links, Twin intake, and the draft reload use the shared link button. Twin pagination keeps the primary color and drops the hover underline. Unbound module copy fills the console body. Planning-note, Estate Hub, Twin, intake, control, and registry tests passed: 6 files, 35/35. `pnpm exec tsc --noEmit` in `apps/platform` was clean. These signed-in pages were not opened. The planning notes still use their recorded violet, amber, and emerald marks. Verdict remains PARTIALLY COMPLETE.

## Estate Hub cards, 2026-11-13

Estate Hub used a 1440px column and fixed orange, red, and amber hosting marks. The column is gone. Summary, filter, catalog, and playbook cards use the console border and shadow. Hosting marks use primary, foreground, destructive, warning, and muted. The playbook and console actions use the shared outline button. Estate Hub and planning-note tests passed: 2 files, 6/6. `pnpm exec tsc --noEmit` in `apps/platform` was clean. The signed-in Estate Hub was not opened. Planning-note color marks were still the recorded palette at this point. Verdict remains PARTIALLY COMPLETE.

## Twin frame, 2026-11-13

Twin Home used a 1480px centered column and a 12px composer inside the console page. The column is gone, and the composer, counts, result, notices, and authority panel use the 8px console radius. Provider marks use that radius. An activation run row highlights with the muted surface instead of an underline. Twin, workspace Twin, activation, and Integration Manager tests passed: 4 files, 29/29. `pnpm exec tsc --noEmit` in `apps/platform` was clean. Twin Home and Activation were not opened in a signed-in browser. Verdict remains PARTIALLY COMPLETE.

## Queue and continuity actions, 2026-11-13

Approval review, the account return, continuity run selection, governed plan links, workspace draft actions, readiness actions, published contract routes, board row links, company Work, the entity graph, and the estate planning notice use the shared link button. Continuity stage history and graph relationships use the console card. Approval, continuity, governance, entity graph, overview, and board-surface tests passed: 6 files, 55/55. `pnpm exec tsc --noEmit` in `apps/platform` was clean. These screens were not opened in a signed-in browser. Verdict remains PARTIALLY COMPLETE.

## Center card elevation, 2026-11-13

Incident records, the registry review, developer webhook and log records, preflight history, contributor choices, access grants, approval outcomes, key revocation, and company grants use the console radius and shadow. Status strips and pressed stage controls keep the smaller control radius. Intelligence, control, registry, approvals, API keys, access grants, developer console, and company-grant tests passed: 8 files, 108/108. `pnpm exec tsc --noEmit` in `apps/platform` was clean before the preflight assertion; the assertion run was 15/15. These screens were not opened in a signed-in browser. Verdict remains PARTIALLY COMPLETE.

## Shared link actions, 2026-11-13

Capability routes, MCP registration, evidence continuation, context setup, overview drilldowns, compiled policy and schema actions, workspace version links, Twin setup, and activation actions use the shared link button. Personal intake cards use the console radius and shadow. A 1440px light render of `/architecture` shows the title in Fraunces, the notice and panel on the same 24px inset, and the console link in primary `#0176D3` at 14px. Capability, activation, Twin, overview, version, and architecture tests passed: 9 files, 42/42. `pnpm exec tsc --noEmit` in `apps/platform` was clean. Signed-in capability, Twin, and activation screens were not opened. Verdict remains PARTIALLY COMPLETE.

## Console frame, 2026-11-13

Live console centers that capped their body at a second max width now use the same frame as the page title. Affected surfaces: onboarding, readiness, approvals and approval review, account, administration, members, organizations, billing, security, API keys, fleet readiness, governance evidence, and Integration Manager. Configuration Manager, compiled versions, onboarding, MCP Marketplace, the approval header, and organization security use the shared link button. The deployment binding list no longer draws a card inside the Deployment bindings panel. Onboarding, approval, Integration Manager, and governance console tests passed: 4 files, 44/44. `pnpm exec tsc --noEmit` in `apps/platform` was clean. These screens were not opened in a signed-in browser. Verdict remains PARTIALLY COMPLETE.

## Fabric and catalog card shadow, 2026-11-13

Configuration Fabric overview stats, screen links, equivalence, capability parity, provenance, and definition inventory use the same small card shadow as console panels. MCP Marketplace entries, the declared-host list, and the Integrations connection-review link use that shadow. Fabric overview and Integration Manager tests passed: 2 files, 18/18. These screens were not opened in a signed-in browser. Verdict remains PARTIALLY COMPLETE.

## Twin and Integrations center, 2026-11-13

Twin’s objective title uses the display face, and its section label uses the primary tracked style from the published design language. The composer, metric strip, and result card use the same small card shadow as console panels. Integration section titles use the display face. Tool cards and the setup-required group use that card shadow. Home continuity actions use the shared link button. Twin Home, Integration Manager, and continuity console tests passed: 3 files, 29/29. These screens were not opened in a signed-in browser. Verdict remains PARTIALLY COMPLETE.

## Page jump backdrop, 2026-11-13

The page-jump layer was a fixed child of the blurred header. A backdrop filter makes that header the containing block, so the dimmer stayed inside the 64px bar and the page underneath stayed clickable. The layer now portals to `document.body`. The header test checks that the overlay’s parent is `document.body` and that the header does not contain it. Console header tests passed: 1 file, 4/4. A signed-in browser pass of the open list is still open. Verdict remains PARTIALLY COMPLETE.

## Architecture column and card elevation, 2026-11-13

The public architecture page centered its notice and panel in a narrower column, so they did not share the title’s left edge. That column now uses the same inset as the title. A 1440px browser check in light and dark measured the title, notice, and panel at the same left edge (24px). The title computed as Fraunces at 30px. Light text is navy `rgb(3, 45, 96)` on `rgb(243, 246, 249)`. Dark text is `rgb(230, 232, 236)` on `rgb(15, 17, 21)`. Console panels and the overview summary cards use the design-language card shadow. Architecture and board-surface tests passed: 2 files, 16/16. `pnpm exec tsc --noEmit` in `apps/platform` was clean. This page is outside the signed-in console shell. Verdict remains PARTIALLY COMPLETE.

## Design-language header, 2026-11-13

The published design language at the founder’s Figma site uses a Fraunces section title, a primary tracked label, and a 64px blurred header with a theme control and a primary identity mark. Console page titles and the console header now use that treatment. The page jump still opens console pages. Header and module-page tests passed, and `pnpm exec tsc --noEmit` in `apps/platform` was clean. The public architecture page rendered the new title classes. A signed-in console pass is still open.

## Planning-note status color, 2026-11-13

The commercial, pricing, capability, intelligence, and cumulative-plan notes used fixed light fills with dark text. Those fills now use the theme warning, success, info, danger, and primary colors, and the cards use the console radius. The five owned-memory comparison cells still use the light violet fill with dark text. A changed release review uses the warning color. A confirmed connection fact uses the success color. Planning-note, Estate Hub, and Integration Manager tests passed. The owner pages were not opened in a browser.

## Session, sign-out, and catalog cards, 2026-11-13

A failed session renewal offers Try again and Sign in on the shared button. Sign-out in the account menu and on Personal One Access uses the same button. Provider cards and the connection review link use the console card radius. The estate planning strip, harvest tier, and recorded-note block use the theme warning color instead of a fixed light amber fill. Session renewal, Integration Manager, and Estate Hub tests passed. These screens were not opened in a signed-in browser.

## Twin Home actions, 2026-11-13

Ask Twin used a forced navy background and white label. It now uses the shared primary button. Objective starting points use the shared outline button. Selected counts, filters, focus, source notes, and history links use the console primary color instead of a separate blue. Twin Home, workspace Twin, and the Twin page tests passed. Twin Home was not opened in a signed-in browser.

## Connection detail and catalog cards, 2026-11-13

Connection facts, scope grants, consumers, and capability routes sit on a muted inset inside their panels. An existing HubSpot authorization, a personal-account removal, an activation step, and the API key form use the same inset. A company grant is a card, and its revocation confirmation is the inset. Catalog setup and the empty tool state use the console card radius. The catalog links to models, MCP servers, and hosts use the shared link button. Twin context selection uses the muted inset. Integration Manager, personal access, Twin home, API keys, and activation tests passed. These screens were not opened in a signed-in browser.

## Board heading, 2026-11-13

A loaded board surface used the page title again as the evidence-card heading. The card now holds the facts and table only. Related views on those pages use the shared outline button. Access tables used by members, billing, organizations, fleet, account, and approvals sit on a muted inset. Board surface tests passed, including the single-title check. These pages were not opened in a signed-in browser.

## Fabric and Work surfaces, 2026-11-13

Configuration Fabric overview, checks, provenance, and manifest inventory use the console card radius. Equivalence, capability parity, and manifest rows use a muted inset on that card. Version validation issues use the same inset. Saved Work refresh uses the shared outline button. Connection review links use the shared link button. Domain access drops the extra panel padding, and its confirmation sits on a muted inset. Capability, Integration Manager, domain access, version detail, and Twin page tests passed, and platform typecheck passed. These screens were not opened in a signed-in browser.

## Not proven

- No authenticated browser pass of `apps/platform` across desktop widths.
- No live provider connection, revocation, or MCP binding readback.
- `/knowledge`, `/audit`, `/billing`, `/security`, `/usage`, `/organization`, `/workspaces`, and `/automations` still read the older board contract. They share the console page frame. Their catalog pages read a different contract.
- Actions on routes that were not opened in a browser were classified from source only. The registry review, webhook pause and revoke, approval decision, and personal intake inspection are real owner actions. Their authenticated screens were not opened.
