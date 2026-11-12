# Solutions repository split and the seven-host platform

Date: 2026-11-12. Status: **Proposed — for founder review.** No code has moved, no
DNS or route has changed, and nothing has been deployed. This is a plan and an
inventory, not a migration.

File-level inventory: [`docs/evidence/2026-11-12/solutions-split-inventory.csv`](../evidence/2026-11-12/solutions-split-inventory.csv)
(1,188 classified paths; method in the appendix).

## 1. Founder decisions recorded in this session

1. The 13 canonical domain solutions leave this repository for a **new SpineInnovTech
   repository** (name not yet chosen — see D1).
2. Scope is **everything solution-specific**, including domain configuration. That
   requires splitting `packages/workbench-config`.
3. This repository becomes **one Spine Intelligence Platform with seven governed entry
   hosts** (`auth`, `onboarding`, `connector`, `platform`, `mcp`, `marketplace`, `admin`)
   over one shared runtime (Gateway, Configuration Fabric, Discovery, Spine Fabric, Twin,
   Governance, Continuity). Seven hosts do not mean seven frontends; several are API or
   protocol endpoints.
4. Plan first. Existing Cloudflare routes, application manifests and service contracts
   are reconciled before any DNS change or application move.

### What this supersedes or changes

| Earlier direction | Effect of this decision |
| --- | --- |
| AGENTS.md founder scope correction 2026-10-27 — complete all 13 domains "using the existing shared codebases" | Solution development moves to the new repository. |
| AGENTS.md release timing correction 2026-10-28 — "Marketing owns every solution door across all 13 domains" | Solution doors move to the new repository; apex Marketing keeps only links to them. |
| [`2026-10-27-marketing-magic-ui-plan.md`](2026-10-27-marketing-magic-ui-plan.md) solution-door scope | Door work continues in the new repository. |
| Continuity item of 2026-10-24 — build subdomain routing for 13 solutions in `apps/web` | **Do not build it here.** |
| [`current-runtime-ownership.md`](../operations/current-runtime-ownership.md), [`vercel-services.md`](../operations/vercel-services.md) | Rewrite at cut-over only, after verified change. |

It is **consistent with** the 2026-11-04 headless-platform decision
([`2026-11-04-platform-publish-readiness-scope.md`](2026-11-04-platform-publish-readiness-scope.md)):
`apps/web` is dismantled, and domain workbenches become independent apps that call the
Gateway through `@spineworkspace/sdk`.

## 2. Target shape

```text
                 ┌────────────── Solutions repo (new) ────────────────┐
 public          │ Solution doors  {13 + aliases}.spineworkspace.com  │
 visitors ─────▶ │ Lovable Workbench  app.spineworkspace.com  (D2)    │
                 │ Solution content: work menus, projection manifests │
                 └──────┬──────────────────────────────┬──────────────┘
                        │ sign-in / onboarding         │ @spineworkspace/sdk
                        ▼ (redirects)                  ▼ (Gateway /api/v1)
 ┌──────────────────────────── This repo: Spine Intelligence Platform ───────────────────┐
 │ auth · onboarding · marketplace · platform · admin · connector · mcp                    │
 │ Gateway · Configuration Fabric · Discovery · Spine Fabric · Twin · Governance · Continuity│
 │ Authority: domain IDs, domain access policy, projection limits, tenant isolation         │
 └──────────────────────────────────────────────────────────────────────────────────────────┘
```

**Boundary rule.** The platform owns identity and authority. The solutions repository
owns content and experience. No change in the solutions repository can widen what a
user can see or do. Hostname, solution manifest and entry slug remain requests, never
grants.

## 3. Inventory summary

Counts are tracked files and newline counts from `git ls-files` at `cdb79ca1`.

| Bucket | Files | Lines | What it is |
| --- | ---: | ---: | --- |
| Move — workbench UI | 639 | 95,217 | `apps/web/components/domain-views/<domain>`, `components/l1/<domain>`, `lib/projection-registry/work/<domain>`, per-domain `components/views`, legacy `*-workbench.tsx` |
| Move — solution manifests | 100 | 5,385 | `packages/workbenches/src/<domain>` (context, KPIs, signals, views, entities, capabilities) and package root |
| Move — projection manifests | 18 | 2,870 | `packages/workbench-config/src/projection-registry/work/<domain>.ts` |
| Move — solution doors | 29 | 6,689 | `apps/marketing` door pages, door/lens content, solution taxonomy, capture manifests, door tests |
| Move — other content and tooling | 7 | 1,358 | `workbook-view-catalog.ts`, domain-view SSOT sync scripts, demo capture |
| **Move total** | **793** | **111,519** | If the Workbench is rebuilt in Lovable (D2), the 639 UI files are reference for the rebuild and are retired rather than moved; 154 files and 16,302 lines then move. |
| Split — `workbench-config` modules | 16 | 5,477 | Mixed authority and content (table 3.2) |
| Edit — apex Marketing | 23 | 5,259 | Proxy, header, home, pricing, get-started, wrangler: replace door logic with outbound links |
| Edit — platform | 6 | 1,952 | One Access host map, Gateway origins, release smoke and route admission, Vercel host rules |
| Stay — platform authority | 34 | 8,542 | Domain resolution, entry hosts, shell, sidebar, profile, pricing tiers, projection-registry runtime |
| Retire with `apps/web` after the Lovable Workbench reaches parity (D2) | 83 | 26,820 | Shared Workbench runtime in `domain-views`/`l1` (registry, adapter, shared views, Spine bridge) |
| Decide — 12 non-13 projections (D4) | 212 | 20,633 | `book-of-records`, `brandstore`, `business-intelligence`, `campaigns`, `it-admin`, `knowledge-management`, `leads`, `procurement`, `student-teacher`, `product`, `orgmemory`, `salesops` |
| Retire | 21 | 4,855 | `packages/domain-shells`: no `package.json` and no importers |

Per-domain size of the moving code (lines): Account Success 25.9k, Business Operations
23.2k, Product & Engineering 8.5k, Marketing 6.2k, Finance 5.1k, Services 5.1k,
Support 5.0k, Personal 5.0k, RevOps 4.5k, Founder & Operations 3.3k, Ops 3.2k, Sales 3.1k,
Technical Account Success 1.7k, Legal 1.2k, Content 1.1k, Human Resources 1.0k.

### 3.1 Moves

- **Doors.** `apps/marketing` serves the 16 solution hosts from the `spineworkspace-marketing`
  Worker. In the Vercel composition the same hosts route to the `marketing` service.
  Door files appear in the CSV under `MOVE-solution-door`.
- **Workbench UI.** Every per-domain directory under `apps/web/components/domain-views`
  and `apps/web/components/l1`, plus the per-domain projection-registry entries.
- **Solution manifests.** `packages/workbenches/src/<domain>` and the per-domain
  projection manifests in `workbench-config`.
- **Tooling.** `scripts/sync-domain-views-ssot.mjs`, `scripts/sync-l1-views-ssot.mjs` and
  related renderer audits move with the code they generate.

### 3.2 Splits in `packages/workbench-config`

| Module | Stays in platform | Moves to solutions |
| --- | --- | --- |
| `domain-access.ts` | Access policy, grants, `effectiveDomainAccess` | — (its ID source changes; see F1) |
| `domain-estate.ts` | Host labels and projection-ID allowlist | Titles and notes |
| `solution-entry-contract.ts` | Entry ID → operational projection map | Entry copy |
| `domain-catalog.ts` | Surface classes and routing | Landing headlines, features and metrics |
| `domain-workbenches.ts` | Common platform hosts, internal surfaces | Per-domain workbench rows |
| `work-packages.ts` | `composeWorkMenu`, relocation runtime | Per-domain work packages |
| `domain-shell-ia.ts` | `SHARED_SHELL_NAV`, shared routes, modes | `DOMAIN_SHELL_WORK_MENUS` |
| `roles.ts` | `PLATFORM_MODULES`, role types | Per-domain role configurations |

Platform-only modules (`domain-resolution`, `entry-hosts`, `hosts`, `vercel-entry`,
`work-profile`, `projection-profile`, `platform-surfaces`, `navigation`, `sidebar-nav`,
`workbench-shell`, `agent-activation-policy`, `template-action-capabilities`,
`product-routes`, `types`, `domain-pricing-contract`, and the projection-registry
runtime) stay.

### 3.3 Stays

- All `services/*` Workers, including Gateway domain-access enforcement
  (`domain-access-enforcement.ts`, `domain-grants.ts`, `twin-domain-context.ts`), Tenants
  domain roles and One Access.
- Spine data: `packages/spine-schema` department schemas and `sql-migrations` (D6).
- `packages/projection-engine`, `contracts`, `sdk`, `gateway-sdk`, `config`, `types`.
- `apps/platform`, `apps/platform-console`, `apps/activation`, `apps/auth`,
  `apps/mcp-servers`, `apps/vercel-gateway`, and apex `apps/marketing` without the doors.

## 4. Coupling to cut before anything moves

**F1 — The access allowlist is derived from the solution list.**
`MANAGED_DOMAIN_CATALOG` is computed from `WORK_PROJECTIONS`.
`domainAccessPolicy()` rejects any grant whose domain is not in that catalog, and Gateway
(`auth.ts`, `domain-access-enforcement.ts`, `twin-domain-context.ts`) and Tenants
(`domain-roles.ts`) rely on it. If the list came from the solutions repository, a content
change could alter authority. **Fix:** a platform-owned, versioned domain-ID list in
`workbench-config` (or `contracts`). Solution content registers against those IDs, and an
unknown ID fails the platform build.

**F2 — Gateway compiles per-domain manifests.**
`projection-registry/registry.ts` imports 25 manifests, and Gateway serves them through
`PROJECTION_REGISTRY`/`HOST_TO_PROJECTION`. Manifests choose which Spine entity each view
reads. **Fix:** manifests arrive as a pinned, versioned solutions package (D3). The
platform validates each manifest against a per-domain entity allowlist and keeps
clamping with `MAX_PROJECTION_CONTEXT_LIMITS`. A manifest that asks for more is rejected,
never served.

**F3 — The domain UI is not separable from `apps/web` today.**
The 639 moving UI files contain about 840 imports into shared `apps/web` code:
`components/ui` 258, `components/projections` 165, shared `components/l1` 124, `hooks` 87,
`components/core` 64, `lib/hooks` 53, `lib/projection-state` 18, `components/l2` 14,
`lib/api-client` 12 and others. Domain directories cannot be lifted alone. **Fix:** do
not port this code. Rebuild the Workbench in Lovable against `@spineworkspace/sdk` (D2,
section 6A), use the existing screens as reference until each domain reaches parity, and
then retire them with `apps/web`.

**F4 — One Access host map has drifted from the doors.**
`services/one-access` `DEPARTMENT_HOST` resolves `founderops` → `founder.…`,
`productengineering` → `engineering.…` and `businessops` → `operations.…`. The doors are
`founderops.…`, `productengineering.…` and `businessops.…`. Settle one mapping before
cut-over.

**F5 — This repository's release gates test the doors.**
CircleCI's "All-domain marketing entry (hard gate)", `scripts/circleci/frontend-smoke-contract.mjs`
(`solutionDoors`), and `scripts/release/frontend-routes.mjs` assert door behaviour. Each
moves to the solutions repository, or becomes a cross-repo smoke test, in the same change
that moves the doors.

**F6 — Doors depend on Marketing chrome and a Marketing proxy.**
`domain-door.tsx` uses `ProductFrame`, `PageHero`, `ui/*`, `marketing-link` and
`solution-interest-form`. That form posts through Marketing's contact proxy to Gateway
`/api/v1/public/contact`. Gateway `PUBLIC_FORM_ORIGINS` already lists the door hosts. The
new repository takes its own copy of the presentational chrome on top of
`@spineworkspace/design-system`, and calls the public contact endpoint directly.

**F7 — Avoid the design-system half-migration.**
`packages/design-system/MIGRATION.md` records an extraction that still runs as a
copy-and-sync dual home. Each moved file has exactly one source of truth at every moment:
it is deleted here in the same release step that makes the new repository serve it.

## 5. Seven-host reconciliation

Current state is what source and configuration declare at `cdb79ca1`. The DNS column
comes from `infra/aws/dns-exports/spineworkspace.com.zone`, last exported 2026-10-21.
None of this is live verification.

| Host | Canonical owner | Declared today | Conflict | Action before any DNS change |
| --- | --- | --- | --- | --- |
| `auth` | `apps/auth` (One Auth) | Custom domain on `spineworkspace-gateway` (OAuth routing). Product login and session exchange live in `apps/web` on Neon Auth (ADR-2026-11-03-01). `apps/auth` is a legacy Descope scaffold marked "do not deploy". | Canonical owner is not deployable as-is. Gateway OAuth paths share the host. | D8: rebuild `apps/auth` on Neon Auth, or keep the host on Gateway with login moved out of `apps/web`. List Gateway's OAuth paths and keep them routed to Gateway. |
| `onboarding` | `apps/activation` + activation services | Custom domain on `spineworkspace-web`, along with `activation.…`. `apps/activation` has no deploy config. | Served by Web, not `apps/activation`. Two hosts for one journey. | Give `apps/activation` a deploy target. Redirect `activation.…` to `onboarding.…`. |
| `connector` | Connector services; UI through Platform Console | Custom domain on `spineworkspace-web`; the root opens `/platform/integration-manager`. `apps/connector` is a legacy development surface. `services/connector` has no route. | A second Integration Manager frontend, which the target forbids. | Serve OAuth callbacks, refresh, binding state and connectivity tests server-side. Redirect browser visits to Platform's integrations page. |
| `platform` | `apps/platform` | `apps/platform/wrangler.jsonc` declares the custom domain on `spineworkspace-platform`. `vercel.json` routes it to `web`. DNS points to Vercel. `current-runtime-ownership.md` says Web. | Three different owners. | Confirm the live owner, then make Worker, Vercel and DNS agree on `apps/platform`. |
| `mcp` | MCP service | Custom domain on `spineworkspace-mcp-connector` (`/mcp`, 29-tool catalog). | `vercel.json` host rule also sends `mcp` to `web`. `vercel-services.md` says MCP must not be attached there. | Remove `mcp` from the Vercel host rule. Keep `mcp-gateway.…` documented as a separate protocol surface. |
| `marketplace` | Marketplace UI on the platform registry | Custom domain on `spineworkspace-web`; `/marketplace` redirects to Web's `/platform/connector-marketplace`. `apps/platform` has its own `integrate/marketplace` and `capabilities/mcp-marketplace`. | Two marketplace UIs. One catalog is not proven. | D10: serve one marketplace from `apps/platform`. Prove both views read the same connector and capability registries. |
| `admin` | Operator-only console | No route, no DNS record, no deploy config. `apps/platform-console` already resolves operator role server-side and denies by default (`OPERATOR_GRANT_MISSING`). | Not deployed. Web's `/admin` is customer organization administration, a different thing with a confusable name. | Deploy `apps/platform-console` on `admin.…`. Keep the operator policy server-side. Rename or clarify Web's customer "Administration". |

**Cross-cutting finding.** The Vercel host rule
`^(app|auth|onboarding|activation|platform|marketplace|connector|mcp|admin)\.spineworkspace\.com$`
sends all of these hosts to the Web service. That conflicts with the canonical owners of
`auth`, `platform`, `mcp` and `admin`. Fix it before attaching any of these domains to
Vercel.

**Hosts outside the seven.** `app.…` (Workbench; D2), `gateway.…` (runtime API),
`pipeline.…`, `mcp-gateway.…`, `activation.…` (to redirect), and the 16 solution hosts
(leaving with the doors).

## 6. Cut-over phases

Each phase lands as one reviewed batch, per the 2026-10-28 batch-delivery rule. Code
merge and publication stay separate approved actions.

**Phase 0 — Freeze and decide (this repo, no behaviour change).**
Record the decision in AGENTS.md and stop solution feature work here. Answer D1–D11.
Create the empty repository with CI, branch protection and the dev → main policy.

**Phase 1 — Contracts and authority (this repo).**
- Add a platform-owned domain-ID list and point `MANAGED_DOMAIN_CATALOG` at it (F1).
- Add solution-content contract types (manifest, work menu, entry copy, door content)
  to `@spineworkspace/contracts`, with a validation function the platform build runs.
- Split the eight mixed `workbench-config` modules along table 3.2, leaving content
  in-place but separated, so phase 3 is a move rather than a rewrite.
- Publish `@spineworkspace/contracts`, `@spineworkspace/sdk` and
  `@spineworkspace/design-system`. This is blocked today on a team npm publish credential
  (2026-11-04 scope note) and needs a registry choice (D7).

Verify: workbench-config, Gateway and Tenants tests; architecture-boundary check; no
diff in served projections.

**Phase 2 — Seven-host reconciliation (this repo; can run alongside phase 1).**
Apply section 5 one host at a time: check the live owner, then align source, Vercel and
DNS. Peel login/session, onboarding, `/platform/*`, marketplace, connector and the
112 `apps/web/app/api` handlers off `apps/web` onto their owners. Gateway `/api/v1` is
the contract, and those handlers are already listed as departing legacy.

Verify: section 7.1 for each host.

**Phase 3 — Solution content to the new repo.**
Extract `packages/workbenches`, the per-domain projection manifests and the split-out
content with history (`git filter-repo` over the listed paths; D11). Publish it as a
pinned solutions-content package. The platform depends on an exact version and
validates it at build time (F2). Then delete the content here.

Verify: Gateway projection tests pass against the package; served manifests are
byte-identical before and after.

**Phase 4 — Doors to the new repo.**
Build a doors app from the `MOVE-solution-door` files on its own Worker or Vercel project.
Test it on preview hosts. Move the 16 custom domains from `spineworkspace-marketing` one
batch at a time, starting with the 15 Coming-soon doors and moving the active Account
Success door last. Apex Marketing keeps the Solutions menu as outbound links (the
`EDIT-apex-keeps-links` rows). The door gates move per F5. Settle the One Access host
map first (F4).

Rollback: reattach the host to `spineworkspace-marketing`; the previous Worker version
is recorded before each move.

**Phase 5 — Lovable Workbench replaces `apps/web` (D2).**
Build the Workbench in Lovable, linked to the solutions repository (section 6A). Run it
on a preview host until each domain reaches parity with the reference screens and passes
section 7.3. Then move `app.spineworkspace.com` to it. Fixed-sidebar doctrine travels
with it: Platform links go to `platform.…` and Administration to its owner.

Rollback: the `spineworkspace-web` Worker version recorded before cut-over. `apps/web`
stays deployable until the Lovable Workbench has served production for an agreed period.

### 6A. Building the Workbench in Lovable

Build **one** Lovable Workbench app that renders all 13 domains from Gateway
projections, not 13 Lovable apps. The fixed sidebar is one shell, and only Work changes
by domain. Thirteen apps would recreate the duplicate-workbench problem in
[FI-13](../yc-w27/01-FUNDAMENTAL-ISSUES-AUDIT.md).

> **Update 2026-11-12 (founder):** the Account Success & TAM project stays as it is.
> The other 11 solution workbenches are built as new Lovable projects through the
> Lovable MCP connector, Sales first as the template. Briefs and status are in
> [`lovable/README.md`](lovable/README.md). The base-project recommendation below is
> superseded by D14.

#### Starting point: the two existing Lovable projects

Both are in the founder's SpineInnovtech Lovable workspace, both are published on
`lovable.app`, and both are TanStack Start apps on Cloudflare Workers (Worker name
`tanstack-start-app`, no routes). Read with the Lovable connector on 2026-11-12; nothing
was changed.

| | **Account Success & TAM** (`7961e42c-…`) | **Business Intelligence** (`fff269a2-…`) |
| --- | --- | --- |
| Last edited | 2026-11-11 | 2026-10-29 |
| Scope | One domain, done in depth: accounts, renewals, Approval Gate (Proposed → Approved → Handed over → In progress → Done → Verified), handover tasks, Digital Memory with private attachments, calendar, meetings, notes, role views (CSM, TAM, Manager, Leadership), integration consent and ingestion. Tested helpers for approval steps, roles and dashboard figures. | Multi-department shell: desk, inbox, tasks, triage, decide, memory, Twin, connectors, and `/$dept` workbenches with gate, execute and Twin tabs. Projection-first doctrine in `mem/`. Most screens still read local mock data. |
| Identity | Supabase Auth (Lovable Cloud) | Supabase Auth (Lovable Cloud) |
| Data | **Its own backend:** Supabase tables for accounts, proposals, tasks, memory, calendar, profiles, roles and per-user integrations, plus storage and server-side AI calls. | Mock fixtures, plus a same-origin pass-through (`/api/gateway/*`) to `gateway.spineworkspace.com` that forwards any path. A Supabase JWT is not a credential Gateway accepts, so these calls cannot authenticate today. |
| Platform seam | `src/lib/spine-contract.ts` (`SpineGateway`) and `docs/spine-gateway-contract.md`: 7 endpoints (`/v1/accounts`, `/v1/proposals` + decision + handover, `/v1/memory`). Its target host is `cs.spineworkspace.com`. Its roadmap says "Make Account Success the template for other workbenches — on hold until the platform is ready". | In-repo projection SDK: `POST /projections/:name`, envelope `{ name, version, generatedAt, payload }`. |
| Extras | Paddle payments, paused. | **Its own MCP server** at `/mcp` with OAuth: `get-business-overview`, `get-department`, `list-signals`. |

`NirmalPrinceJ/Business_Intelligence` on GitHub is an older copy of the second project:
it still says "IntegrateWise" and has no Supabase. Use Lovable, not that repository, as
the source of truth.

What has to change in both before either can be the production Workbench:

- **Identity.** Replace Supabase Auth with sign-in through `auth.spineworkspace.com`
  (Neon Auth, ADR-2026-11-03-01) and the shared session. Two identity providers is the
  split the platform has already ruled out.
- **Data.** Business data lives in the Spine, behind Gateway. The Account Success
  project's Supabase tables are a second backend (the FI-02 failure) and must be retired
  after any real data is migrated. Its `SpineGateway` seam is the right place to switch.
  The nearest Gateway surfaces are Spine entities for accounts, Twin and
  execution-package approvals for proposals and handover, and cognitive memory for
  memory. Each mapping has to be verified, not assumed. Direct `PATCH` of account fields
  such as ARR and health conflicts with governed writes and source-system authority; it
  becomes a proposal or a Workbench-side annotation.
- **One contract (D12).** The two projects expect two different APIs (`SpineGateway`
  REST and a projection SDK), and neither matches Gateway. Extend `@spineworkspace/sdk`
  to cover both, implement it in Gateway on the existing authorized paths, and use only
  that SDK in the Workbench.
- **MCP.** Drop the Business Intelligence project's own MCP server. `mcp.spineworkspace.com`
  is the platform's single MCP endpoint (seven-host decision).
- **Gateway access.** Replace the open pass-through with the SDK's own calls, and let
  Gateway derive the tenant from the verified session, not a forwarded `x-tenant-id`.
- **Departments.** Map the Business Intelligence project's 12 department codes (`cs`,
  `sales`, `marketing`, `revops`, `support`, `eng`, `product`, `finance`, `legal`, `hr`,
  `sc`, `svc`) to the 13 canonical IDs. The platform's domain-ID list stays authoritative
  (F1).
- **Public pages.** Both ship their own home, product, platform, solutions and pricing
  pages. Keep one public site per audience (D13).
- **Hosts.** Map them to `app.spineworkspace.com`, and the solution doors to their hosts.
  `cs.…` is an alias label in the estate, not a separate product host.

**Founder decision (2026-11-12): one Gateway and one sign-in everywhere.** Every app,
including both Lovable projects, uses the common Gateway for all business data and the
common One Auth session for identity. Data in the Lovable projects' Supabase databases
is not migrated. Lovable Cloud may stay attached, but it is never used for sign-in,
tenant or role decisions, or business data.

How the common session works today (source, not live verification):

- One Auth (today Web's `/login` and `/api/auth/session`) signs the user in with Neon
  Auth. It then sets the httpOnly `iw_session` cookie, which holds the Neon Auth JWT, on
  `.spineworkspace.com` (`AUTH_COOKIE_DOMAIN`).
- Every other app reads that cookie **on its server** and calls Gateway with
  `Authorization: Bearer <credential>`. Gateway verifies the JWT and resolves user, tenant,
  workspace and membership. `apps/platform` already works this way
  (`apps/platform/lib/server/session.ts`).
- Consequence: the Lovable Workbench must be served on a `spineworkspace.com` host through
  a Lovable custom domain. `*.lovable.app` previews never receive the cookie, so they
  cannot use the common session.

What the platform must provide, and what the Lovable app must change:

| Item | Current state (2026-11-12) | Needed |
| --- | --- | --- |
| SDK coverage | `@spineworkspace/sdk` 1.2.0 already has `session`, `workspace` (projection, compose, entities, entity360, canvas), `context`, `work`, `twin`, `execution`, `capability`, `connectors`, `knowledge`, `spineNetwork`, `mcp`, `continuity`, and `rules.decisionStep`. The 2026-11-04 freeze gaps for projection and entities are closed. | Map the Account Success app's `SpineGateway` calls (table below). The only missing area is **memory documents**: there is no SDK namespace. Check Gateway's cognitive memory routes before adding one. |
| SDK on npm | **Not published.** `npm view @spineworkspace/sdk` returns 404, and so do `gateway-sdk`, `design-system` and `contracts`. Lovable installs dependencies from npm. | Publish `@spineworkspace/sdk`. This needs a team npm publish credential (D7). It is the first hard blocker. |
| Return after sign-in | One Auth returns only to its own paths or the Platform Console handoff (`/auth/platform`, origin from `PLATFORM_CONSOLE_URL`). | Add a Workbench handoff that mirrors `/auth/platform`: `/auth/workbench?path=…` → verified entry → redirect to `WORKBENCH_APP_URL`. It fails closed when unset. Reserve the host label in `entry-hosts.ts`. |
| Gateway access from the app | Business Intelligence forwards any path with the browser's `Authorization` and `x-tenant-id`. Account Success calls Supabase. | A server route in the Lovable app reads `iw_session` and forwards it as `Bearer` to Gateway, only for SDK paths. It never forwards a tenant header. Tenant choice uses One Auth's signed tenant-selection cookie. No browser-side token and no CORS change. |
| Sign-in UI | Supabase email/password forms in both projects. | Remove them. Sign-in, sign-up and sign-out redirect to One Auth. Use the SDK's `browser-session` bridge for status and renewal. |
| Host | Both projects are published on `lovable.app`. | Custom domain on `spineworkspace.com` (D15). |

`SpineGateway` (Account Success app) → `@spineworkspace/sdk` 1.2.0:

| App call | SDK call | Note |
| --- | --- | --- |
| `listAccounts()` | `workspace.compose("account-success")`, `workspace.entities({ type })`, `workspace.entity360(id)` | Accounts are Spine entities, read through the authorized projection. |
| `updateAccount(id, patch)` | `work.create()` + `twin.propose(workId)` | No direct writes to ARR or health. An edit becomes a governed proposal. |
| `listProposals()` | `twin.propose` results and `execution.state(id)` | Verify the list shape against Gateway. |
| `decideProposal()` | `execution.approve(id)` / `execution.reject(id)` | Approval Gate stays server-side. |
| `createHandoverTask()` | `work.create()` / `twin.handoff()` | Idempotency stays with Gateway. |
| `listMemory()` / `saveMemory()` | — | **Gap.** No SDK memory-document namespace yet. |
| Step labels | `rules.decisionStep` | Already ported to the SDK. |

Guardrails for every Lovable prompt and review:

- All data, writes and AI calls go through `@spineworkspace/sdk` to Gateway. Lovable Cloud
  (Supabase) is never used for sign-in, tenant or role decisions, or business data. A
  second backend is the failure recorded in FI-02.
- No provider credentials, no direct provider calls, and no canonical writes from the app.
- Domain visibility comes from Gateway responses, never from client-side role checks.
- Use `@spineworkspace/design-system` tokens so the Workbench matches Platform and Marketing.
- Lovable output lands in the solutions repository through its GitHub sync, then goes
  through the same CI and review as other code. Nothing reaches production directly from
  Lovable.

**Phase 6 — Clean up.**
Delete moved paths and the `domain-shells` orphan. Update AGENTS.md, the runtime
ownership map, `vercel-services.md`, the release target registry and the continuity
board.

## 7. Acceptance

### 7.1 Per host (all seven)

DNS and routing to the declared owner; TLS; authentication; session exchange across
hosts (`AUTH_COOKIE_DOMAIN=spineworkspace.com`); tenant isolation; separation of
development and production; API connectivity through Gateway; audit records; and a
single recorded deployment owner.

### 7.2 End-to-end chain

`Auth → Onboarding → Marketplace → Connector Activation → Platform Configuration →
Discovery → MCP/Capability Invocation → Governance → Readback`. The `admin` console must
independently show the same tenant, activation, execution and audit state, with operator
authority checked server-side.

### 7.3 Solutions after the split

Each door hands sign-in and sign-up to `auth` with its solution context preserved; a
generic entry must not default silently to Account Success (founder rule, 2026-10-27).
Domain access is still decided only by platform policy: a door or manifest change cannot
grant access. Workbench reads go only through Gateway `/api/v1`.

## 8. Decisions needed

| # | Question | Recommendation |
| --- | --- | --- |
| D1 | Name of the new SpineInnovTech repository | Your choice; for example `spineworkspace-solutions`. |
| D2 | How is the Workbench (`app.spineworkspace.com`) delivered after the split? | **Rebuild it in Lovable as one app in the solutions repository** (raised by the founder in this session, pending confirmation; matches the 11-04 decision). `app` is not one of the seven hosts, and F3 makes porting the existing UI impractical. The alternative, moving `apps/web` wholesale, carries about 840 internal imports and the second-backend issues in FI-02. |
| D3 | How do solution manifests reach Gateway? | Pinned build-time package now; runtime registration through Configuration Fabric later. |
| D4 | Fate of the 12 non-13 projections (212 files, including internal Brand Store and Book of Records) | Internal ones (Brand Store, Org Memory, Book of Records) stay with the platform; customer-facing ones move or retire with you deciding each. |
| D5 | Do the Business Operations, Ops and Personal doors count as solutions? | Doors move with the 13. The Personal workspace surface follows the Workbench app. |
| D6 | Department data schemas and migrations | Stay in the platform. The Spine is the single source of truth. |
| D7 | Package registry for cross-repo packages | One private registry (GitHub Packages) for solutions content and `@spineworkspace/contracts`, which is marked `restricted`; npm for the SDKs already marked public. |
| D8 | `auth` host owner | Rebuild `apps/auth` as the One Auth UI on Neon Auth; Gateway keeps its OAuth paths on that host. |
| D9 | `platform` host owner | `apps/platform`, as you set; retire Web's `/platform/*` after phase 2. |
| D10 | Single marketplace | One marketplace in `apps/platform`, served on `marketplace.…`, reading the same registries as Platform Console. |
| D11 | Keep git history for moved files? | Yes, with `git filter-repo` path extraction. |
| D12 | Which SDK does the Lovable Workbench use? | One: `@spineworkspace/sdk`, extended with `projection.load` (the Business Intelligence envelope) and the `SpineGateway` operations (accounts, proposals, decision, handover, memory). Retire both in-repo contracts. Two SDKs over one Gateway would drift. |
| D13 | Where do the solution doors live: a separate doors app, or the Lovable Workbench's public pages? | One public site per audience. Either rebuild the doors in the Lovable repository and drop its generic marketing pages, or keep a separate doors app. Do not keep both. |
| D14 | Which Lovable projects become the workbenches? | **Decided 2026-11-12:** leave Account Success & TAM untouched (it covers Account Success and Technical Account Success). Build the other 11 as new Lovable projects, Sales first as the template, then copy it after review. Briefs: [`lovable/`](lovable/README.md). |
| D15 | Which host serves each Lovable workbench? | **Decided 2026-11-12:** each solution's own host (`sales.spineworkspace.com` and so on), serving the public solution page and the signed-in workbench. Account Success & TAM keeps `cs.spineworkspace.com`. The hosts move from `apps/marketing` at cut-over (phase 4). |

## Appendix — inventory method

`git ls-files` at `cdb79ca1`, classified by directory name against the 13 canonical IDs,
the three extra doors (Business Operations, Ops, Personal) and their aliases from
`apps/marketing/lib/launch-solutions.ts` and `workbench-config/src/domain-estate.ts`. Mixed
modules were classified by reading their exports. Import counts are static
`from`/`import()` specifiers in the moving UI files. Line counts are newline counts.
Rows marked `REVIEW` or `DECIDE` need a human call. The CSV is evidence, not authority:
re-run the classification at the start of each phase, because the tree will have moved.
