# Pure Platform completion: Platform Console, Agentic Home and Admin

Date: 2026-12-02. Status: plan, approved by the founder; work on branch `claude/pure-platform` from `main`.
No deploys, DNS or production configuration changes without the founder's approval.

**Amended 2026-12-04 — read these first; they override the text below where they conflict:**

- **Identity:** Clerk is the canonical One Auth authority (ADR-2026-12-02-04, founder ruling 2026-12-02). It
  supersedes founder decision 1 of ADR-2026-12-02-02 ("One Auth stays on Neon Auth"). Neon Auth is a transitional
  compatibility path; Gateway verification and One Access authorization do not move. Step 11 is amended accordingly.
- **Console:** decision 1 below is now carried by ADR-2026-12-03-01 (PROPOSED): `apps/platform` is the canonical
  Console, the served Lovable console is reconciled into it per surface, and `apps/platform` stays frozen as a release
  target until that ADR is accepted. Step 7 follows that reconciliation (`docs/operations/console-reconciliation.md`),
  not a fresh port of every UX Pilot screen.
- **Source:** Bitbucket `iworg/spineworkspace-live` is the canonical remote and Bitbucket Pipelines the release
  authority. The newest work is on `feat/verification-attestations`, mirrored to GitHub.

## Boundary

| Repository | Role | This plan |
| --- | --- | --- |
| `SpineInnovTech/spineworkspace-live` | The Pure Platform: `apps/platform`, `apps/agentic-home`, `apps/admin` | All work happens here |
| `NirmalPrinceJ/account-success` (cs.spineworkspace.com) | External Account Success domain workbench, `editable: false` | Untouched (YC demo) |
| `SpineInnovTech/human-workbench` | Independent Human Workbench, consumes the SDK and Gateway contracts | Untouched; receives redirects |
| `NirmalPrinceJ/archive-to-app-bridge-85` (Lovable) | Live Console frontend today | Stops deploying to `spineworkspace-platform` (step 8) |

## Decisions (founder, 2026-12-02)

1. `apps/platform` owns `platform.spineworkspace.com`. The Lovable app stops deploying to the
   `spineworkspace-platform` Worker and remains a design reference until it is retired.
2. The Console is role-scoped: ADR-2026-12-02-01 supersedes decision 3 of ADR-2026-11-20-01. Members read;
   owners and admins change; people, money, credentials and compiled configuration stay admin-only reads.
3. Work starts from `main` (GitHub `dev` is 4 commits behind `main`).

## Decisions (founder, 2026-12-04): `apps/web` leaves; Workbenches are domain repositories

1. **The Gateway is released** once the canonical Bitbucket pipeline is green. The release goes through the release
   authority (ADR-2026-12-03-01 decision 5); it does not wait for the `apps/web` exit below.
2. **`apps/web` moves to `SpineInnovTech/human-workbench`.** It is preserved there as `legacy/web/`, source to port
   from (human-workbench PR #2). The live Workbenches are the domain repositories, each the Control Center for one
   domain, bound to the Platform only through its API, MCP and connector interfaces:
   - Account Success: `SpineInnovTech/account-success`;
   - Business Operations: `SpineInnovTech/start-bloom-now`;
   - both through `@spineworkspace/workbench-platform-adapter`.
3. **The exit is phased, in ADR-2026-11-12-03's order**, because `apps/web` still implements platform
   responsibilities. Its 113 API routes include the governed approval and execution path that the public MCP's
   `approve_action` hands off to (`/api/capability/*`), One Auth sign-in and onboarding, and connector and webhook
   intake. Deleting it first would strand their source.

| Phase | Work | Exit criterion |
| --- | --- | --- |
| W0 | Bitbucket: `apps/web`'s gate runs in its own step, "Web authority (until apps/web leaves)", beside the platform gates | Pipeline green on the candidate |
| W1 | Capability prepare, approve, execute and verify-receipt, and the authority store, move behind Govern and the Gateway; the MCP approval hand-off is repointed | M3 for capability |
| W2 | Onboarding and auth move to the Gateway on Clerk: One Auth is a Gateway capability, not an app (ADR-2026-12-04-01) | M2, plus the ADR's W2 acceptance criteria |
| W3 | Connector, webhook and integration handlers move to the Gateway or Integration Manager | M3 complete |
| W4 | Cut `apps/web`'s hosts over to external Workbenches that pass authenticated acceptance, then delete `apps/web`, its `web` Workers Builds bindings and the web-authority step | M1, M4–M6, and the acceptance path in ADR-2026-12-04-01 decision 4 |

**Amended 2026-12-04 (ADR-2026-12-04-01).**
- `apps/one-auth` and `apps/workbench` are removed now. Neither was ever live: no `spineworkspace-one-auth` Worker
  exists, `auth.spineworkspace.com` is served by the Gateway, and `spineworkspace-workbench` has no hostname.
- The monorepo keeps six applications: `marketing`, `platform`, `admin`, `agentic-home`, `spine-fabric` and `docs`.

## Current state (audited on `main` at `5a457962`)

- **`apps/platform`**: 117 page routes. 66 are Console pages; 33 are redirect aliases or legacy Board
  duplicates; 10 are domain workbench pages (Customer Success, Technical Operations) running on fixtures; 4 are
  retired Human Workbench routes that already redirect; `/screens` is an internal design registry. Route
  inventory: `docs/plans/2026-12-02-pure-platform-route-inventory.md`.
- **Sidebar coverage** against the agreed Console navigation: missing Context Bundles & Projections, Files &
  Media, Help Center; partial Plugins/Skills & Accelerators, Memory Planes & Triage, Settings.
- **Sign-in**: own `/login` (ADR-2026-11-20-01); `lib/server/session.ts` admits only the `admin` profile; Gateway
  roles map to two profiles (`owner`/`admin` -> `admin`, everything else -> `member`).
- **`apps/agentic-home`**: one placeholder page, no sign-in, no route, no deployer.
- **`apps/admin`**: 38 pages (operator surfaces, 14 groups plus Monitor), no deployer in the repository.
- **React**: apps on 19.x but not one version (`platform` and `web` pin 19.2.0; `admin` and `agentic-home`
  `^19.2.6`; `marketing` `^19`; `docs` 18); four shared packages accept only React 18 as a peer;
  `knowledge-bank-ui` ships React 18 as a dependency; the root pnpm override forces `@types/react` 18.
- **Deploy**: `apps/platform` and the Lovable app both target the `spineworkspace-platform` Worker; the
  Lovable app is live.

## Original steps (2, 5–9 replaced by the re-baseline above)

| # | Step | Work | Depends on |
| --- | --- | --- | --- |
| 1 | Role-scoped Console sign-in, zero onboarding | ADR-2026-12-02-01: members get sessions; one central change rule (owner/admin plus recent sign-in, 403 `change_authority_required`); `requireConsoleAdmin()` on Organization Admin, Billing/Usage, API keys, webhooks and configuration-fabric pages; sign-in copy. The Console runs no workspace onboarding (One Auth does). | — |
| 2 | Route completion | Build Context Bundles & Projections, Files & Media and Help Center; complete Plugins/Skills & Accelerators, Memory Planes & Triage and Settings; one sidebar matching the agreed navigation. | 3 |
| 3 | Move out domain and duplicate routes | Customer Success and Technical Operations routes redirect to the Workbench (`workbenchOrigin()` + `/workspace/work/account-success` and `/workspace/work/technical-account-success`); legacy Board duplicates become redirects to their canonical pages; `/screens` moves to `apps/admin`. | 1 |
| 4 | Shared design system and React alignment | One React 19.2.x version for every app; shared packages peer `>=18` or `^19`; `knowledge-bank-ui` React as a peer; `@types/react` override to 19; full install and typecheck. | — |
| 5 | Runtime contract and Context Bundle wiring | Console pages read through the platform runtime contract and Gateway; Context Bundle explorer reads `projection_profile` and bundle reads. | 2 |
| 6 | Governed approval, execution, readback and audit | Console approvals, Hermes executions and Fortress audit use the Gateway `workspace_approval_*` operations end to end, with the shared decision card for admins. | 1, 5 |
| 7 | Agentic Home UI | `apps/agentic-home` sign-in through One Auth, then Chats, Agents & Live Runs, Models & Routing, Prompts & Tools, Playground & Evaluations, Conversations over the existing Twin and agent APIs. | 4 |
| 8 | Deployment ownership and architecture checks | Lovable app off the `spineworkspace-platform` Worker (change in its repository, by pull request); Wrangler configs and deployment-ownership entries for `apps/agentic-home` and `apps/admin`; architecture boundary checks for the three apps. Founder approval before any deploy or DNS change. | 2, 7 |
| 9 | Verification | Typecheck, tests and builds for the three apps; boundary and governed-URL checks; route inventory shows no domain routes left in the Console. | all |

Order of work on this branch: 1 -> 3 -> 4 -> 2 -> 5 -> 6 -> 7 -> 8 -> 9, one reviewed commit per step. Subagents
(DeepSeek V4.1 Flash through opencode) implement from written briefs; every change is reviewed and tested here
before it is committed.

## Re-baselined steps (ADR-2026-12-02-02, accepted 2026-12-02)

Spine Fabric is its own application and domain packages compose the product. Steps 1, 3 and 4 stand; the rest of the
original step list below is replaced by this order. Authentication is not wired into new applications until step 11
(founder decision 3): until then they render signed-out or unavailable states and read no customer data. Every screen
is a port of its UX Pilot design of record.

| # | Step | Work |
| --- | --- | --- |
| 1 | Role-scoped Console | Done. |
| 3 | Domain and duplicate routes out of the Console | Done. |
| 4 | React alignment | One React 19 catalog for every app and package. |
| 5 | Shared application shell | `packages/app-shell`: one topbar, application and domain switcher (Console, Spine Fabric, Agentic Home, Admin, Docs), organization context and status bar, from the UX Pilot shell note. |
| 6 | Spine Fabric application | Scaffold `apps/spine-fabric`; move the context modules out of the Console with redirects (as in step 3); port the Spine Fabric Store screens and the 2026-12-02 additions (Memory Stores, Event Store, Data Lineage, Data Quality, Storage Policies, Usage & Health). |
| 7 | Console pages | Port the Console's UX Pilot screens (Overview, Activity & Readiness, marketplaces, hosts, Integration, Activation and Configuration Managers, routes, Capability Fabric, Organization). |
| 8 | Shared governance | Approval queue, decision card and audit trail as shared components over the Gateway's governance operations, shown in every customer application for its scope. |
| 9 | Agentic Home | Twin, agents, models, conversations from its UX Pilot screens. |
| 10 | Domain packages | Extend `DomainProductManifest` with applications, marketing, commercial and skills; publish the Account Success package through `spine-marketplace`; Marketing reads published packages. |
| 11 | One Auth | `apps/web` becomes `apps/one-auth` on Clerk (ADR-2026-12-02-04; Neon Auth stays a transitional compatibility path until an approved migration); entitlement-aware routing; authentication wired into every application through `packages/session`. |
| 12 | Deployment ownership | Workers, hosts and ownership entries for `apps/spine-fabric`, `apps/one-auth`, `apps/agentic-home`, `apps/admin`; the Lovable app off the Console Worker. Founder approval before any deploy or DNS change. |
| 13 | Account Success proof | Marketing → One Auth → entitlement → the four applications, with the frozen Account Success Workbench linked read-only; then Business Operations. |

## Progress

| Step | State | Notes |
| --- | --- | --- |
| 1 | Done (`1e804798`) | Role-scoped sessions, central change rule, admin-only reads. |
| 3 | Done | Domain routes redirect to the Workbench through `redirectToWorkbench`; duplicates redirect through `next.config.mjs`; `/` is the canonical Overview; the screen catalog is Admin `/monitor/screens`. |
| 4 | Done | One React 19 catalog; lockfile pruned of React 18 types; Platform build passes. |
| 5 | Done | `@spineworkspace/app-shell` with the `workspace` appearance; Agentic Home is the first consumer. Spine Fabric and the Console adopt it in steps 6 and 7. |
| — | Done | ADR-2026-12-02-03: six experience packages as boundaries, D01–D13 domain identity; product packages publish privately under `@integratewise` once release builds exist. |
| 6a | Done | `apps/spine-fabric` on the shared shell, 28 module routes matching the registry, signed-out state. Next: 6b ports the UX Pilot screens; 6c redirects the Console's context pages once Spine Fabric is deployed. |
| 6b | Done (`PLT-SFS-001`) | Fabric Home is the Store Overview from UX Pilot `PLT-SFS-001`: twelve store cards, consumption, freshness, processing health, data quality and the inspector. Backends follow ADR-2026-09-15-01 (conversational memory on D1, cache on KV) instead of the design's retired CouchDB and Redis; no figure, share or status renders without a verified session. Next: the remaining 14 `PLT-SFS-*` screens in `config/screens/fab.yaml`. |
| 8a | Done | The approval queue is shared. One parser, `parseApprovalQueue`, lives in `@spineworkspace/contracts` (`approval-workflow.ts`), and `ApprovalQueuePanel` moved out of the Console's `/govern/approvals` page into `@spineworkspace/governance-ui`. The Console's reader and page now use both. The host passes the result, its link component and its review and Workbench destinations; the package reads no session. A member gets an explanation instead of a 404. The Gateway still serves the queue to owners and admins only, so members see no rows yet (see below). Next, 8b: the decision card and audit trail, and SDK methods for `/api/v1/govern/approvals*` (the SDK's `GovernanceClient` calls `/api/v1/governance/*`, which the Gateway does not serve). |

Found during step 3, for later steps:
- ~~`app/(shell)/govern/approvals/page.tsx` still returns 404 to members.~~ Since 8a, members see an explanation instead. **Open conflict, for the founder:** ADR-2026-12-02-01 decision 6 lets members read the queue, but the Gateway (`GET /api/v1/govern/approvals`) refuses anyone other than an owner or admin with 403 `workspace_approval_read_forbidden`. Widening that is a Gateway authorization change and needs an explicit decision. The plan detail page (`/govern/approvals/[planId]`) still returns 404 to members; that changes with the 8b decision card.
- `components/shell/console-sidebar.tsx` reads `NEXT_PUBLIC_WORKBENCH_URL`, which no environment sets, so the sidebar's Workbench link never shows. Step 5 passes the server-validated Workbench origin instead.

## Page contracts: the build-prompt pack, reconciled

`docs/build-prompts/` holds the founder's component build specifications (edition 2026-11-05) and the 42-page
Platform manifest (`platform-page-manifest.json`, PL01–PL42, 219 operations). Use them for **what each page must
do**: actions, owners, failure contract and acceptance evidence. Later decisions supersede three of their
allocations (`docs/build-prompts/SUPERSEDED.md`):

- **Repository and stack.** One canonical monorepo (ADR-2026-11-25-01) built and deployed on Cloudflare
  (2026-12-02), not separate repositories on Vercel.
- **Agents and models.** PL17 (AI Models & Model Routing) and PL18 (Agents & Delegation) belong to
  `apps/agentic-home` (ADR-2026-11-26-05); the Console links to them.
- **Names.** The pack's "Platform" is `apps/platform` (the Platform Console); the pack's "Platform Console"
  (internal operations) is `apps/admin`.

Navigation follows the latest agreed Console sidebar (2026-12-02); URLs keep the routes `apps/platform` already
serves, so existing links and the One Auth hand-off keep working. Each sidebar item carries the PL contracts it
must satisfy:

| Sidebar item | PL contracts | Route today |
| --- | --- | --- |
| Overview | PL01 | `/` |
| Activity & Readiness | PL02 | `/activity`, `/readiness` |
| Connector Marketplace | PL12 | `/integrate/marketplace` |
| MCP Marketplace | PL13 | `/capabilities/mcp-marketplace` |
| Plugins, Skills & Accelerators | PL19 | `/capabilities/assets` (partial) |
| Connected AI Hosts | PL10 | `/integrate/hosts` |
| Integration Manager | PL09, PL11 | `/integrate` |
| Activation Manager | PL14 | `/integrate/activate` |
| Configuration Manager | PL08 | `/configure` |
| Integration Routes & Mapping | PL24 | `/configure/routes`, `/configure/mappings` |
| Capability Fabric & MCP Pool | PL15, PL16 | `/capabilities`, `/capabilities/mcp-pool` |
| Memory & Knowledge | PL26, PL27 | `/memory`, `/context/knowledge` |
| Memory Planes & Triage | PL27 (review) | partial |
| Book of Records & Spine Fabric | PL22, PL23, PL25 | `/context`, `/context/graph` |
| Context Bundles & Projections | PL22 (coverage) | missing |
| Files & Media | — (new; no PL contract) | missing |
| Continuity & Checkpoints | PL28 | `/context/continuity` |
| Pipelines & Event Backbone | PL29, PL30, PL31 | `/pipelines` |
| Approvals & Execution | PL33 | `/govern/approvals` |
| Governance Policies | PL32 | `/govern/policies` |
| Hermes Executions & Readback | PL31 (execution runs) | `/govern/executions` |
| Fortress Audit & Traces | PL34 | `/govern/audit`, `/govern/traces` |
| Observability & Health | PL35, PL20 | `/govern/observability`, `/health` |
| API Playground, API Keys, Webhooks, Request Logs | PL40, PL41 | `/developers/*` |
| Organization & Workspaces | PL03, PL04 | `/admin/organizations` |
| Members & One Access | PL05, PL06 | `/admin/members`, `/roles` |
| One Auth & Security | PL07 | `/admin/security` |
| Billing & Metering | PL36, PL37 | `/admin/billing`, `/usage` |
| Settings, Help Center | PL42 | partial / missing |

**Spine Fabric Store module.** The design freeze adds a Spine Fabric Store module to `apps/platform`
(`PLT-SFS-001` to `PLT-SFS-023`: store overview, JSONB collections and records, entity and relationship stores,
adaptive schema registry and evolution review, projection store, object storage and buckets, vector indexes,
semantic search, storage policies, usage and health). It sits under Context & Memory, beside Book of Records &
Spine Fabric, and serves PL22, PL23 and PL25.

**Design reference.** `docs/design/master-design-freeze/` holds the frozen UX Pilot screens for every page above
(51 screens across Platform, Admin, Agentic Home, Marketing and Docs). Contracts decide behaviour; designs decide
presentation.

Not yet placed: PL21 Adaptive Tuning (`/adaptation` exists), PL38 Data Lifecycle, Export & Retention, and PL39
Goals, Objectives & Metric Definitions. Step 2 proposes their place before building them.

## Risks

- **Wider Console audience.** Members now read Console data. Gateway reads must stay role-scoped; step 1 keeps
  people, money, credentials and compiled configuration admin-only, and step 9 re-checks every page's reads.
- **Two Console frontends during the switch.** Until step 8 lands, a deploy of either replaces the other on
  `platform.spineworkspace.com`. Nothing on this branch is deployed before step 8.
- **Repo-wide React change** (step 4) can break builds outside the Pure Platform; it gets its own commit and a
  full typecheck.
