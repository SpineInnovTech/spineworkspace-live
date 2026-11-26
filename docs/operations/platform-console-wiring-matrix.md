# Platform Console wiring matrix (phase 1: discover actual runtime ownership)

Date: 2026-11-12 · Candidate: `dev` @ `00074375` + PR #802 @ `7f1aa509` · Trace: SPINE-UI, SPINE-ECO, SPINE-AUTH, SPINE-OPS
Decision context: [ADR-2026-11-12-04](../canonical/adr/ADR-2026-11-12-04-platform-surfaces-hosts-and-console-wiring.md)

This matrix traces what the Console shows to where that data actually comes from:
UI → Console route handler (BFF) → Gateway → owning service → storage. A page that renders is not
counted as wired. Evidence levels follow the [platform readiness audit](platform-readiness-audit.md):
**S** source, **L** proven locally, **D** deployed and read back, **V** verified live. **Nothing in this
matrix is at D or V.**

## Method

1. Every Console route handler under `apps/platform/app/api/v1` (41) was traced to its upstream, and every
   Board surface in `apps/platform/lib/server/board/surfaces.ts` to its Gateway path.
2. **Gateway probe, signed.** The Gateway worker (`services/gateway/src/index.ts`) was run in-process under its
   own test harness (`gateway.test.ts`: signed token, `createMockEnv`), with every downstream binding replaced by
   a recorder. Each upstream path the Console uses was called, and the response status and forwarded binding
   were recorded. The probe file was temporary and is not committed.
   - The unsigned probe proves nothing: the Gateway answers 401 to every `/api/v1` path before routing,
     including an invented one.
   - With a signed token, an invented path answers `503 domain_authority_unavailable`. A Console path that
     answers the same way, and has no handler in any service, is **disconnected**.
3. Static search for each path's handler across `services/*/src`.
4. **Not done:** calls to production (this environment's network refuses `*.spineworkspace.com`), real
   Neon/D1 data, and browser rendering.

Classes: **Connected (L)**: Console route → Gateway handler → owning service, with local tests.
**Static**: data bundled at build time, not tenant runtime state. **Disconnected**: no runtime handler.
**Blocked**: the path exists but its broker or binding is unavailable. **Retired**: answers 410 by design.

## Baseline (this candidate, local)

| Check | Result |
| --- | --- |
| `apps/platform` typecheck | clean (after building `@spineworkspace/sdk`; the unbuilt package is an environment condition, not a defect) |
| `apps/platform` tests | 93/93 files, 757 tests |
| `apps/platform-console` typecheck and tests | clean; 9/9 files, 89 tests |
| `pnpm run check:architecture` | all rules pass, including R25 |
| `pnpm run report:repository-boundary` | 259 ledger entries |

## Integration Manager: the 14 required capabilities

| # | Capability | Console surface → route | Gateway → owner → storage | State |
| --- | --- | --- | --- | --- |
| 1 | List available integrations from the connector registry | `/integrate`, `/integrate/marketplace` → Board `marketplace` | `GET /api/v1/connectors/catalog?view=marketplace` (`index.ts`) → D1 catalog | Connected (L). Probe: 503 "availability could not be checked" without a bound availability source |
| 2 | Show the tenant's existing bindings | `/connections` → `integration-manager/connection-registry`; Board `connections` | `GET /api/v1/connections` (`connection-registry.ts`) → D1 031/017/036/039/041; `/api/v1/marketplace/connections` → `MARKETPLACE_INSTALLATION` | Connected (L). Registry requires a verified product session (probe: 401 `product_session_required`); marketplace read forwards (probe: forwarded) |
| 3 | Discover permitted provider capabilities | `/configure/discovery` → `workspace/discovery` | `GET /api/v1/workspace/discovery` (`developer-console.ts`) → BFF, Knowledge, Spine `connector_registry` | Connected (L). Probe: 200 with fan-out to all three. Returns navigation and capabilities, not provider objects |
| 4 | Initiate authorization | Organization: `organization-installations` (POST bind). Per-user: `nango-session`, `hubspot-authorization` | `/api/v1/organization-installations` → D1 041 → Vercel Connect (`apps/vercel-connect`); `/api/v1/managed-connection-intents/…` → Nango | Organization path Connected (L), unpublished. Per-user path **Blocked**: Nango is frozen (ADR-2026-11-12-01); per-user Vercel Connect runs only in `apps/web` |
| 5 | Persist activation and configuration state | `organization-installations`; `/integrate/activate` → `activation/[...]` | D1 041 (versioned, leased); `/api/v1/activation/runs` (`activation-run.ts`) | Connected (L) |
| 6 | Test connectivity with authorized operations | Installation `sync` action | `/api/v1/organization-installations/{id}/sync` → `/internal/connect/jobs/*` | Partial. A sync run is the only test; there is no separate connectivity probe. The registry reports how each status is known, so a stored credential is not shown as healthy |
| 7 | Display discovered objects and schemas | `/configure/schemas`, `/configure/mappings` | Workspace schema record: Console `workspace-schema` → `GET /api/v1/onboarding/schema` → schema-ai current version. Catalogues: `CANONICAL_OBJECT_INVENTORY` and `PROVIDER_OBJECT_CLASS_MAP` | **Partial.** The current validated workspace schema record is Connected (L) through the existing schema owner, including a labeled local fixture when schema-ai is absent. The object and provider catalogues on these pages stay **Static** package metadata. They are not objects discovered in the tenant's sources. `SchemaManager` in `services/integration-management-mcp` stays out of the Console because it keeps schemas in process memory. Mapping writes remain row 8 |
| 8 | Create or update configuration mappings | none | none | **Disconnected.** No mutation route exists in the Console or the Gateway for mappings. **Blocked on backend:** the same durable owner as row 7, plus a versioned mapping revision |
| 9 | Validate and compile effective configuration | `/configuration` (workspace versions); `/configure/versions` → `fabric/effective-config` | Workspace versions through the Board; compiled view from bundled `lib/generated/effective-config.json` | Partial. Workspace versions are runtime-backed. The compiled view is **Static**: the artifact of the deployment lane, not a tenant compile |
| 10 | Read governed business context | `/context/*` → Board `knowledge`, `memories`, `continuity` | `/api/v1/knowledge/documents`, `/api/v1/cognitive/memories`, `/api/v1/continuity` | Connected (L). Continuity is 200. The Knowledge board reads `GET /api/v1/knowledge/documents` (one labeled document on loopback). The Memory board reads `GET /api/v1/cognitive/memories` (one labeled approved note; not a promotion). Knowledge search is a separate proven read. The bare path `GET /api/v1/knowledge` has no list owner |
| 11 | Invoke an authorized capability | none in the Console | Capability prepare, approve, execute and receipt routes live in `apps/web` (ADR-2026-11-12-03, finding 2) | **Disconnected from the Console.** The Gateway already has a governed Capability Fabric: `POST /api/v1/workbench/capabilities/resolve`, `…/{id}/invoke` (creates a plan), `GET /api/v1/workbench/capability-plans`, `…/{planId}/approve` and `…/cancel`, and `GET /api/v1/workbench/action-audit/{id}`. However, capabilities resolve only against the person's **active Workbench context** (`getActiveContext`). **Blocked on a backend decision:** invoking from the Console, an API or MCP without the Workbench needs the fabric to accept an explicit, verified entity context |
| 12 | Show approval requirements and execution results | `/govern/approvals` → `govern/approvals/[planId]/[action]`; `governance-console/[view]` | `/api/v1/govern/approvals/…`, `/api/v1/governance-console/…` → Govern | Connected (L). Production: Govern lacks `PIPELINE`/`SPINE` bindings and schema 001–003 (PL-08) |
| 13 | Verify provider readback and reconciliation | Customer: installation last-run status. Operator: `/control/reconciliation` | `/api/v1/control-reconciliation` → Pipeline, grant-checked | Partial. No customer-facing readback of a provider write |
| 14 | Surface errors, audit events and traces | `/audit` (Board `audit`), `/govern/traces`, `/govern/executions` | Board audit; `/api/v1/governance-console/{traces,executions}` | Connected (L) for governance; no correlated trace across integration, pipeline and execution (PL-13) |

**Result: 7 connected locally, 3 partial, 1 blocked, 2 disconnected, 1 static.** No row is live. The first
vertical slice cannot be proven end to end until rows 4 (per-user), 7, 8 and 11 have a runtime path, and
the integration chain is published (readiness audit, critical path 1–5).

**Connection State Resolver (2026-11-25, contract only).** `packages/contracts/src/connection-state.ts`
derives ten presentation lifecycle states and eight independent readiness dimensions (connection, discovery,
authorization, execution, ingestion, persistence, continuity, verification) from row 2's registry record and
observed runtime evidence. The five persisted registry states are unchanged. It is presentation only, never an
authorization authority, and it reports missing evidence as `unverified` or `unknown` instead of filling it in.
No row changes state: no Console surface consumes it yet (next slice), row 6 still has no probe, and the
first-sync and consent-expiry facts it accepts are not produced by any owner yet.

## Disconnected Console reads (found by the probe)

| Console surface | Path called | What the Gateway does | Consequence |
| --- | --- | --- | --- |
| Board `hosts` (`/hosts`, `/integrate/hosts`) | was `GET /api/v1/connectors/hosts` | No handler. Fell through to the `CONNECTOR` binding, and no service defines the path | **Fixed (L):** the surface now reads `GET /api/v1/access/grants`, the One Auth consent ledger in Tenants. It validates the evidence against tenant, workspace and person (`parseAccessGrants`) and shows each host client as active, revoked, denied, expired or superseded |
| Board activation readiness (`surfaces.ts`) | was `GET /api/v1/activation/readiness` | No handler in any service. The response was identical to an invented path | **Fixed (L):** readiness is now the latest activation run's step record from its owner: `GET /api/v1/activation/runs?limit=1`, then `/api/v1/activation/runs/{id}`. Each step (discovery, consent, configuration, binding, hydration, projection, verification) shows its own status and failure. The panel is ready only when the run is `ready` and every step succeeded; no run shows as empty |

Both reads now come from existing owners; no new backend was added. The Board reader now also sends
`x-expected-workspace-id` and `x-correlation-id`, which the access grants owner requires.

## Every Console route handler

| Group | Console routes | Upstream | State |
| --- | --- | --- | --- |
| Integration Manager | `integration-manager/{connection-registry, organization-installations, providers, nango-session, hubspot-authorization, hubspot-adoption, hubspot-company-grants}` | Gateway (see table above) | Connected (L); Nango-brokered paths frozen |
| Activation | `activation/[...]`, `personal-activation/[...]` | `/api/v1/activation/*` | Connected (L) |
| Board | `board/[...segments]` (dispatcher for every Board surface) | Gateway paths in `surfaces.ts`, through one `callGateway` | Connected (L); hosts reads `access/grants`; usage reads `GET /api/v1/billing/usage/{tenantId}` (one labeled zero meter; not a live charge); activation readiness fixed per table above |
| Discovery and catalogue | `workspace/discovery`, `console/[resource]` (discovery, onboarding schema, platform endpoints, connected ecosystem, MCP servers, knowledge search) | Gateway | Connected (L); `onboarding/schema` 503 without its schema service |
| Configuration Fabric | `fabric/effective-config` | bundled artifact | Static |
| Access and roles | `access-grants/[...]`, `domain-roles/[...]`, `keys`, `keys/[keyId]` | `/api/v1/access/*`, `/api/v1/keys` → Tenants (assertion) | Connected (L). Production: assertion pair not bound (PL-02) |
| Governance | `govern/approvals/[planId]`, `govern/approvals/[planId]/[action]`, `governance-console/[view]` | Gateway → Govern | Connected (L) |
| Intelligence and Twin | `intelligence-console/[...]`, `workspace-twin/[...]` | `/api/v1/intelligence-console`, `/api/v1/cognitive/twin/*` | Connected (L). Production: Intelligence 0005 absent (PL-07) |
| Context and continuity | `context-graph`, `continuity-console`, `personal-continuity/[...]` | Gateway | Connected (L) |
| Pipeline | `pipeline-console/[...]` | Gateway → Pipeline | Connected (L) |
| MCP | `mcp-inventory/[...]`, `connectors/mcp-pool` | Gateway; the pool manifest is built in the Console from `@spineworkspace/connectors` | Inventory connected (L); pool manifest static |
| Developer | `developers/[...]` | Gateway | Connected (L) |
| Operator (Control Board) | `control-console/[view]`, `control-reconciliation`, `control-registries/[...]` | Gateway → Tenants / Pipeline | Connected (L); grant-enforced (below) |
| Session | `auth/session` | Reads the shared session after the Gateway verifies identity and membership (`resolveActor`) | Connected (L). Sign-in itself happens only at `app.spineworkspace.com/login` (`ONE_ACCESS_LOGIN_URL`; ADR-2026-11-12-03, M2) |
| Profiles | `profiles/[profile]` | local deployment profile | Static |
| Retired | `connections`, `connections/[provider]`, `connections/provider-connect`, `twin`, `twin/[...]`, `twin/context-records`, `twin/runs/[runId]` | none | Retired (410) |

**Access contract.** All forwarding routes resolve the actor from the verified session, check the Board
scope header (a stale workspace answers 409), and send `Authorization`, `x-tenant-id` and
`x-expected-workspace-id` from the server. Board reads add `x-trace-id`.

**Phase 2, step 1 (done, local):** the seven Integration Manager routes now use one server client,
`apps/platform/lib/server/platform-api.ts`.

- **Steps.** It provides the origin check, verified scope, Gateway connection, the Gateway call and replies.
  Each route keeps its own order, messages and response validation.
- **Correlation ID.** One `x-correlation-id` per request is sent to the Gateway (which already reads it)
  and returned on the response.
- **Error codes.** Every error body is `{ error, code }`, with a stable code.
- **Header changes.** None of these routes calls the Gateway directly any more. The only other wire
  changes are that one more header is sent and that error bodies carry the code.
- **Tests.** The client has 20 tests. The full Console suite passes: 94 files, 777 tests.

**Phase 2, step 2 (done, local):**

- Eight more routes now use the client through `openCodeStyleCall`. Their clients read `error` as a code,
  so the codes are unchanged:
  - context graph, continuity, operator reconciliation;
  - intelligence, governance, pipeline;
  - control console, control registries.
- The Board reader now sends `x-correlation-id` and `x-expected-workspace-id`.
- `console/[resource]` uses the shared client and returns the same machine code in both `error` and `code`, plus one correlation ID.
- Workspace discovery calls the shared client, sends the verified workspace, and requires the board-scope header. The discovery hook sends that header. The approval queue sends one correlation ID.

**Still open for phase 2:**

- Move the remaining routes onto the same client:
  - MCP inventory, developers. Access grants and domain roles now send one correlation ID on the Gateway call and the response; they keep their own fetch so a caller abort stays attached.
  - personal continuity, personal activation, activation, workspace Twin.
- Approval review and action now send one correlation ID, matching the queue. They are not yet on `callPlatform`.
- Move the server modules onto it: `api-key-management`, `console/approval-review`, `console/approvals`,
  `console/governance`, `console/intelligence`, `twin-context`, `board/configuration-owner`.
- All of these already forward to the Gateway with verified scope. What remains is correlation IDs and one
  error shape.
- Pagination and filtering.
- Invalidating client caches after a mutation.
- Execution and reconciliation status.

## Platform Board and Control Board

| | `apps/platform` | `apps/platform-console` |
| --- | --- | --- |
| Role | Customer Platform Board, plus an operator group at `/control/*` (access, fleet, incidents, reconciliation, registries, releases, tenants) | Operator Control Board: 29 pages (estate, tenancy, runtime, registries, data, delivery, commercial…) |
| Host | `platform.spineworkspace.com` (deployed 10 Nov) | none; no deployment configuration |
| Data access | Console route handlers → Gateway only | **Direct PostgreSQL** with `SPINE_DATABASE_URL` and `DATABASE_URL` (`src/lib/estate/pool.ts`, `spine-db.ts`, `identity.ts`) |
| Operator authority | UI: `admin` in an allow-listed owner tenant (`viewer.ts`). Data: the Gateway forwards to Tenants, which requires an active, unexpired `platform_operators` grant (`operator` or `observer`) separate from membership (`tenants/src/control-console.ts`); reconciliation and registry reviews check the same grant | Operator role read from `neon_auth."user".role` |

Findings:

1. **Operator data is enforced server-side** in `apps/platform`: a customer owner or admin without a
   `platform_operators` grant is refused by Tenants, whatever the navigation shows.
2. **Two operator authorities exist.** `apps/platform-console` decides operator status from the identity
   database's user role; the platform decides from the Tenants grant. The founder confirmed on
   2026-11-12 that the Tenants grant is the only operator authority (ADR-2026-11-12-04); the role check
   goes when `apps/platform-console` is rewired.
3. **`apps/platform-console` breaks the access rule** (ADR-2026-11-12-04, decision 4): it reads the canonical
   and identity databases directly with connection strings. Before it can serve `admin.spineworkspace.com`,
   its reads must move behind operator APIs on the Gateway.

## Seven hosts: target ownership against today

| Host | Target owner (founder, 2026-11-12) | Today (production host map, 12 Nov) | Gap before any DNS change |
| --- | --- | --- | --- |
| `auth` | `apps/auth`: One Auth UI | `services/gateway`: OAuth issuer and API | `apps/auth` is a legacy scaffold its README forbids deploying. Sign-in, sign-up, invitation and session code is in `apps/web` (13 pages, 7 handlers, 36 `lib/auth` files). The issuer's OAuth endpoints already live on this host and must keep working |
| `onboarding` | `apps/activation` + activation services | `apps/web` | `apps/activation` is legacy and undeployed (16 files); the working journey is in `apps/web` |
| `connector` | Connector services; no duplicate UI | `apps/web` | Callbacks run through the Gateway → Tenants; Vercel Connect egress is `apps/vercel-connect` |
| `platform` | `apps/platform` | `apps/platform` | Aligned. PR #802 panels unpublished |
| `mcp` | Spine Network MCP | `services/mcp-connector` | Aligned. `apps/mcp-servers` serves `mcp-gateway` separately; decision pending |
| `marketplace` | Marketplace UI on the platform registry | `apps/web` | The Console already reads the Gateway catalog at `/integrate/marketplace`; a second catalog must not be built |
| `admin` | Operator-only console | no DNS record | `apps/platform-console` has no deployment, reads databases directly and has its own operator authority |

## Next slices (in order)

1. **One platform access client** (phase 2). It exists, and the Integration Manager routes use it (see
   *Access contract* above). Next, move the remaining forwarding routes and the Board reader onto it, then
   add mutation invalidation and execution status.
2. **Integration Manager rows 7, 8 and 11**: route Schema Agent output and mapping writes through the Gateway,
   and put capability invocation behind Govern and the Gateway (ADR-2026-11-12-03, step 3). The Console then
   calls them; it does not implement them.
3. **Owner decisions for the two disconnected reads** (`connectors/hosts`, `activation/readiness`).
4. **Control Board:** move `apps/platform-console` reads behind Gateway operator APIs and the Tenants grant;
   then decide its host.
5. **Publish and verify live**, in the readiness audit's critical path order. Only then can any row reach D or V.

## Boundary

Read-only, local analysis plus an in-process Gateway probe. No route, host, binding or deployment was
changed, and nothing was called in production.
