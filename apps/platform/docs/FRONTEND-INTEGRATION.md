# Platform Console frontend integration

The Platform Console in `apps/platform` owns management screens. Workbench and
other frontends own their product views. All of them use Gateway identity and
service contracts; a frontend must not copy Platform's connection or
configuration database into its own store.

## Current completion boundary — 2026-11-11

The Platform is not ready for an unrestricted frontend cutover. The current
local audit and completion backlog are in
[`docs/plans/2026-11-10-platform-local-completion.md`](../../../docs/plans/2026-11-10-platform-local-completion.md).
The sections dated below record bounded increments, not certification of the
whole platform or its current live release.

- The Console's API Reference now consumes the Gateway's validated endpoint
  catalogue, shared with Configure. Use `/api/v1/platform` and
  `/api/v1/platform/openapi.json` for the external consumer contract. Published
  operations, tested handlers and authenticated live acceptance are separate.
- Frontends use a verified user session and current Gateway membership. The
  Console's previous process-local API keys are retired: they did not provide
  durable, scoped authority. Existing keys issued by that preview mechanism
  stop authenticating. Durable, scoped key issuance and revocation now use the retained
  owner with independent readback; machine keys do not grant Personal session access.
- A Lovable project editor URL is not a deployed browser origin. Exact client
  origins, trusted session exchange, workspace selection, expiry, sign-out and
  revoked access need verification before the frontend is connected. CORS
  admission alone does not establish user authority.
- Knowledge search now has a scoped Console path and a Gateway adapter to the
  Knowledge owner's search endpoint. Local fixtures verify the handoff and
  current membership; search results remain retrieval context, not canonical
  business records or approved memory.
- The workspace approval queue opens a saved-plan workflow with durable
  approve/reject, governed execution and independent outcome readback. Central
  execution plans bind supported targets to the canonical Work, related entity,
  domain and intake evidence, then recheck current roles and target ownership.
  Unsupported or legacy unattributed plans remain blocked under explicit domain
  policy. Durable refusal receipts preserve consumed claims and require a new plan.
  See [domain approval readiness](DOMAIN-ROLES-READINESS.md).
- HubSpot reconnect reuses the single matching owned broker connection, with
  independent status readback. The retained intent/flow/grant lifecycle governs
  first-time authorization. Provider
  credentials remain in Nango; live provider acceptance has not been replaced
  by fixture tests.

- Personal continuity publishes session-only save/list/read/forget/context operations
  and optional exact-note Twin resume. AI output is not automatically saved. See
  [PERSONAL-CONTINUITY.md](PERSONAL-CONTINUITY.md).
- The existing L1 declarations constrain the retained Integration Management owner.
  Registry snapshot reviews attest inspected state; they do not grant execution
  or approve newly discovered writes. Current bindings and Govern remain required.

## Connection flow

1. One Auth issues the browser's `iw_session` after verifying a Neon Auth
   credential and a live Gateway membership. Gateway `GET
   /api/v1/workbench/actor` returns the tenant and workspace for that session.
2. An authenticated frontend reads the Gateway connector catalog and current
   `/api/v1/integrations` projection through its server. It may read governed
   connection references from `GET /api/v1/marketplace/connections`.
3. To authorize a provider, the frontend's server requests `POST
   /api/v1/workspace/connectors/nango-session` with `connector_id` and the
   verified session bearer. Its browser passes the returned short-lived token
   to Nango Connect UI. Nango's secret key stays in the connector worker.
4. Nango's completion event means the user finished the authorization UI. The
   connector/loader owner must receive and verify the webhook, record the
   provider authorization, and report it through Gateway. MarketplaceInstallation
   separately owns the governed reference and its connected, executable,
   ingestible, and persistent facts. A UI event does not set those facts.

Nango is the primary OAuth and credential manager for this flow. Pipedream can
be evaluated later for provider actions that the governed connector and
capability contracts do not cover. It is not a second credential authority in
the current implementation.

## Configuration flow

The Console's `/configure` links to workspace configuration drafts, compiled
Configuration Fabric artifacts, and observed environment health. The legacy
Board draft/audit implementation uses Postgres, but hosted Platform persistence
is deliberately disabled because its pool is not request-safe in Workers.
Hosted drafts therefore cannot currently be saved. Move this lifecycle behind
its retained backend owner before enabling it; do not add a database credential
to the frontend to bypass the guard. The implemented apply contract currently
supports workspace names only. Workbench or Lovable frontends
must consume the effective, authorized runtime configuration through their
server and Gateway; they must not treat a draft as an active setting.

## Host and session handoff

`apps/platform` now has its own Worker and domain configuration. Verify the
active release and domain ownership before any future routing changes;
the original assumption that `apps/web` still owns the Platform host is stale.
`NEXT_PUBLIC_PLATFORM_ORIGIN` in `apps/web` is the independently
served Console origin; the web app exposes links to `/integrate` and `/configure`
when it is configured. The local example points to port 3002.

One Auth's session cookie is host-only by default. For an owned cross-subdomain
Console deployment, configure `AUTH_COOKIE_DOMAIN=test.spineworkspace.com` in
test, or `AUTH_COOKIE_DOMAIN=spineworkspace.com` in production, on both web and
Platform. Web accepts only these domains and keeps localhost and other preview
hosts host-only. Web also shares its signed `iw_tenant_selection` preference;
Platform verifies its signature and binding to the exact session credential,
then sends the tenant hint to Gateway. Gateway still verifies live membership.
Both apps must use the same `IW_ONBOARDING_SECRET` for this preference. The host
handoff and cookie-scope change must be tested together before traffic moves.

## Acceptance before calling this live

- The Console has its own reachable host and the web host points to that origin.
- One Auth sign-in, Console reload, tenant/workspace identity, and sign-out work
  across both hosts, including a user with more than one membership.
- A real Nango authorization produces an owner-confirmed Gateway projection.
- A governed connection reference becomes usable only after its independent
  capability and persistence checks pass.
- An Account Success or Technical Account Success frontend reads the same
  tenant's connection and effective configuration, completes one authorized
  provider action, reads back its result, and resumes the same account work.

## Submitted Account Success source reviewed

The supplied `account-success.zip` contains one TanStack Start Account Success
app with a Technical Account Management portfolio. It currently signs in with
Supabase Auth, saves accounts and memory in its own Supabase tables, and shows a
static disconnected-services screen. `src/lib/spine-contract.ts` defines a
future `SpineGateway` interface, but no implementation or caller uses it. Its
current session token is not the One Auth credential Gateway verifies. Before
this app can consume the shared Platform safely, it needs a deliberate identity
exchange and a server-side Gateway adapter, then a migration from its separate
account store to authorized Spine projections. This source review is not a
claim that the submitted Lovable deployment is wired or has real provider data.

## 2026-11-09 continuation on PR #794

The current branch has the assembled Integration Manager and the canonical
`/intelligence/twin` page. The historical Increment 01 SHA, evidence file and
standalone verification scripts in the handoff were absent from this checkout.
This increment uses the current implementation and its package suites.

| Journey | Owner path | Evidence |
| --- | --- | --- |
| Workspace admin inspects sync | `/integrate` → Board surface `integration-sync` → authenticated Gateway `GET /api/v1/integrations/sync-status` → edge workspace connection bindings and Connector Sync status | Gateway resolves the current role and workspace. A provider, binding, workspace or observation-time mismatch withholds status evidence. Empty, revoked, unsupported, unverified and unavailable sources remain distinct. The panel reports extraction and delivery, while accepted Spine records require separate verification. |
| Legacy broker authorization | Signed `/nango/webhook` → Loader → broker connection lookup → edge `tenant_connections` → connector and discovery projections | Failed authorization, identity mismatch, missing confirmation and workspace conflicts cannot activate a binding. The same confirmed binding and projection can be replayed after a partial failure without replacing the projection ID or changing the binding revision. Existing admission and queue ownership remain with the workspace and Connector Sync. |
| Personal Twin run inspection | Twin Home and `GET /api/v1/twin` → verified One Access actor → model runtime ledger → Postgres | Tenant, principal and workspace constrain list, cursor and detail queries before results are returned. Runs with tied start times paginate by run ID. Older records without a workspace stay in their original unscoped ledger partition. A temporary response is labelled ephemeral. |

### Verification and remaining work

- The existing Platform, Gateway, model gateway and affected connector suites
  ran against this increment. Platform typecheck and production build and
  Gateway typecheck ran locally.
- A disposable PostgreSQL database exercised migrations 111 and 112, existing
  rows, cross-user, cross-tenant and cross-workspace access, cursor isolation
  and durable readback over a new database connection. The local Chromium
  check used the actual Next.js pages and a test Gateway, including an admin
  session, a member session and empty and unavailable owner responses.
- A representative live test requires a One Access test workspace with an
  already authorized provider binding and an approved source resource. The
  first supported legacy binding to exercise is HubSpot company intake through
  the existing Loader adapter. This choice has no effect on default domains.
- New broker-generated connection IDs need a server-owned mapping to the
  verified tenant, workspace, external account and current grant. The
  legacy route handles the existing tenant-keyed broker ID, and the sync
  projection conservatively withholds ambiguous bindings. Multi-account
  selection, resource-scoped durable sync permission, normalized source
  readback and reconnect versus replacement semantics still need proof.
  [Nango connection lifecycle](https://nango.dev/blog/how-to-trigger-ai-agents-on-salesforce-webhooks/)
- Twin Home can inspect personal runs. Starting Work with selected business
  context requires a resource-authorized Twin session. The legacy cognitive
  chat handler uses a tenant-level entity lookup. The standalone approval,
  provider execution, independent readback and resumable Work journey
  remain open, along with the remaining customer and operator modules.
  The contributor route now enforces customer admin access and reports the
  missing tenant-scoped registry contract in place of simulated fleet and
  execution data.
- Apply `112_intelligence_run_scope.sql` after migration 111 in an approved
  environment before enabling durable scoped reads. The change is additive.
  An earlier application revision can use the previous columns while the
  new column and index remain in place. Production deployment is a separate
  release step.

## HubSpot in personal connection mode

The configured test database returned zero HubSpot rows in
`tenant_connections` and `tenant_integrations`. The HubSpot journey will use
personal connection mode when an approved environment is ready.

- The Integration Manager starts authorization through the verified user's
  tenant, workspace and environment. Gateway uses the existing
  `031_managed_connection_intents.sql` store. Nango receives an opaque
  intent ID and revision as tags. The Console checks Nango independently of
  the popup and withholds confirmation when matching connections are ambiguous.
  [Nango connection list contract](https://nango.dev/docs/reference/backend/http-api/connections/list)
- To enable this path, configure `HUBSPOT_PERSONAL_CONNECTION_ENVIRONMENT` on
  Gateway. Use the same dedicated `HUBSPOT_PERSONAL_NANGO_INTEGRATION_ID` on
  Connector and Loader and provision the matching Gateway and Connector service
  secret through `GATEWAY_CONNECTOR_AUTH_SECRET`. Connector also needs the
  environment's Nango Worker secret, `NANGO_SECRET_KEY`. Loader excludes
  personal broker events from workspace binding registration and revocation.
  Clearing the Gateway environment setting closes the Console route. Broker
  records can then be handled through the dedicated Nango integration.
- A bound Loader fixture passed through all eight normalization stages and a
  separate tenant-scoped canvas read. The test broker and storage were
  simulated. Spine retained the HubSpot company ID, website and industry.
  The edge cache key includes the tenant and provider to separate identical
  source IDs across tenants.
- The initial authorization increment verified ownership with fixtures. The
  fixture journey below adds the company grant, governed execution, readback,
  and resumption. Live OAuth and provider behavior still require acceptance.

### Fixture journey from grant to Work resumption

The Integration Manager can now grant import access to one HubSpot company.
The grant pins the owner, workspace, personal intent revision, HubSpot account,
and company ID. An optional permission lets an authorized user propose a
description update. Provider access is checked again at intake, dispatch and
readback. Imported company fields become workspace context. Revocation stops
future use of the grant.

Use the Console's same-origin `/api/v1/integration-manager/hubspot-company-grants`
endpoint or the verified Gateway route
`/api/v1/managed-connection-intents/hubspot/company-grants`.

| Request | Result |
| --- | --- |
| `POST` with `{ companyId, allowUpdate }` | Records one grant under the signed-in user and confirms the provider account and required scopes. |
| `GET` | Lists the current user's grants in the verified workspace. |
| `POST /{grantId}/intake` with `{}` | Reads the exact company and queues normalized intake. It reports queued until the company materializes. |
| `POST /{grantId}/prepare` with `{ workId, description }` | Requires the imported company and the user's active Work item. Returns the exact plan and Govern decision IDs for review. |
| `POST /{grantId}/approve` with `{ workId, planId, decisionId }` | The signed-in owner needs the approval role. Hermes dispatches through Connector and reconciles a fresh, independent provider read. |
| `GET /{grantId}/resume?workId=…&planId=…` | Reloads the same owned Work and reconciliation receipt. The continuity run ID appears after Pipeline persists the matching run. |
| `POST /{grantId}/revoke` with `{}` | Revokes the grant and its capability binding. |

The cross-service fixture uses SQLite for grant, approval, execution and receipt
authority, the actual normalization and promotion handlers, and a simulated
HubSpot, Nango, and canonical database. It proves that a different user,
workspace, or HubSpot account cannot use the grant. An independent provider read
that disagrees with the approved change produces an incomplete outcome. The
matching case resumes the original Work with its stored receipt and continuity
run. Resuming and repeating approval issue no further provider writes.

Live enablement requires the reviewed additive migration
`033_personal_hubspot_company_grants.sql` in the shared edge database, after
`031` and the connection authorization schema. Confirm the existing
Gateway, Govern, Connector, Loader, Hermes and Pipeline bindings, and verify the
dedicated Nango integration exposes the HubSpot account ID and granted scopes
from OAuth token metadata. Keep the personal connection setting off until
these checks and release approval are in place. An application rollback can
retain the additive grant table.
[HubSpot OAuth token metadata](https://developers.hubspot.com/changelog/additional-details-returned-when-generating-oauth-access-tokens)

### Live test readiness inventory

Read-only Cloudflare checks on November 9, 2026 found these conditions.

| Boundary | Observed state |
| --- | --- |
| Test D1 | The `tenant_connections` prerequisites are present. Personal intent and flow tables from `031` and the company grant table and index from `033` are absent. |
| Production edge D1 | `031` is present. The `tenant_connections.authorization_status` column from `014` and the `033` table and index are absent. Review the legacy authorization defaults before applying `014`. |
| Worker fleet | The production Gateway, Connector, Loader, Govern, Hermes and Pipeline exist. The inventory contained no test or dev variants of these six Workers. |
| Personal OAuth and execution | Deployed Worker configuration did not expose the personal environment or dedicated integration bindings. Connector and Loader had no visible `NANGO_SECRET_KEY` binding. The execution and approval service secrets also require deployment verification. |

The protected Gateway schema preflight now inventories both `031` and
`033`, checks the shared connection prerequisites and validates the exact
grant table and partial unique index. The approved apply step re-reads the
schema to confirm it. Tests apply the migrations to disposable databases,
check repeated apply and reject missing prerequisites and index drift.

The intended Nango integration uses the `hubspot` provider and a dedicated
environment-scoped integration key. Verify the registered redirect URI and
the company read and write scopes in the approved HubSpot OAuth app and in
Nango. The Loader needs broker connection-read access for the granted user
and derives the portal ID and scopes from the raw token metadata. Fixtures
verify that missing portal metadata and missing write permission yield no
grant and no company request. Live broker credentials and consent remain
unverified. [Nango integration and connection API scopes](https://nango.dev/docs/reference/backend/http-api/api-keys) · [HubSpot OAuth metadata](https://developers.hubspot.com/changelog/additional-details-returned-when-generating-oauth-access-tokens)

## Platform Console UI comparison for PR #794

The Continuation Prompt and Continue Build Prompt set the HubSpot-to-Work
sequence. The visual screens, UI plan, UI Completion Addendum, architecture
summaries, Console Plan and both implementation audits supply the product
boundaries and remaining surface requirements. The PR already had the ten
customer areas, a separate Control Board, the Integration Manager and personal
Twin run history. The comparison below tracks the gaps against that baseline.

| Area | Console behavior now | Remaining owner work |
| --- | --- | --- |
| Overview and activation | Readiness uses the Gateway projection for the verified tenant, workspace and principal. Overview keeps unknown exception counts distinct from zero. The Activation Hub starts and resumes Gateway-owned runtime runs with persisted step evidence and independent verification. | Pipeline supplies authoritative account coverage for an attested workspace HubSpot connection. Other sources and domains still need an owner feed. Run cancellation, undo of applied settings, and a unified governed activity feed remain open. The legacy discovery owner reports a tenant-derived workspace, so readiness withholds it when it differs from the verified workspace. |
| Integrate | Workspace-scoped governed references show authorization, capability, sync and persistence separately. Detail exposes the reported owner, scopes, grant lifecycle, consumers and capability routes. Marketplace and Connected Hosts separate provider catalog, configured hosts and owner-reported connections. HubSpot personal grants support company intake, exact plan review and revocation. | Owner-backed host discovery and heartbeat, connection reuse and reconnect, sync scheduling, pause and replay. |
| Configure | A guided editor and JSON view edit the same versioned Board document. The version inspector compares payloads and displays validation, impact, activation and independent observation. Compiled deployment artifacts have a separate read view. | Published schema, mapping, topology and routing projections, an owner that applies arbitrary Board documents, and a compiler and release writer for customer configuration. The Board draft API still needs an atomic expected-base check for concurrent edits. |
| Intelligence | One Twin Home exposes personal run history, an objective form with authorized owned records or user-supplied evidence, and exact Work and receipt readback from a scoped link. | Additional record visibility policies, the One Access domain-role projection and a tenant-scoped contributor registry. |
| Context, Capabilities and Pipelines | Existing Continuity and Reconciliation pages remain available as owner-backed views. The HubSpot Work receipt links the first representative workflow to continuity by run ID. | Scoped entity and graph inspection, knowledge and memory lifecycle, the full Capability Fabric inventory, pipeline and workflow scheduling and a durable run ledger. |
| Govern and Developers | The approvals page reads up to 50 workspace-wide Govern plans without a recorded dispatch. Personal HubSpot approval stays with its grant owner, who can open independent readback from the queue. Existing API reference and key management remain available. | Workspace-wide audit queries, broader decision and execution controls, policy inspection, and scoped traces, developer logs, usage and webhook controls. |
| Customer Admin and One Access | Personal account shows the current session, memberships and host consent. Customer admins can inspect organization, workspaces, members, existing invitations, federation and entitlements. | Invitation acceptance for unaffiliated users, administrative mutations, and linked identity, session and token management contracts. |
| Platform Control | Operators see Gateway readiness probes. The tenant directory shows its missing contract and links to reconciliation. Customer admin access alone grants no operator access. | Operator tenant inventory and provisioning, release and registry lifecycle, incident controls and One Access diagnostics. |

Connection preparation accepts an exact active Work ID entered by its owner.
Gateway authorizes that Work, grant and provider account before preparing the
plan. The Console never infers workspace persistence from the intake queue
response. The fixture proof and its boundary are recorded in the
[UI completion evidence](../../../docs/evidence/2026-11-09/platform-console-ui-completion.md).

The owner routes, local test results, and live activation dependencies are in
the [workspace workflow evidence](../../../docs/evidence/2026-11-09/platform-console-owner-flows.md) and [test D1 hydration evidence](../../../docs/evidence/2026-11-09/activation-hydration-test-d1.md).

## Browser renewal across approved frontend origins

The Console now delegates shared-cookie renewal/logout to Web's canonical
`/auth/session-bridge` using `@spineworkspace/sdk/browser-session`. The explicit
browser entry is separate from the headless SDK. Set Web's exact
`PLATFORM_CONSOLE_URL`; additional same-site frontend origins use server-only
`SESSION_BRIDGE_ALLOWED_ORIGINS`. Platform derives the owner origin from its
existing `ONE_ACCESS_LOGIN_URL` configuration. These settings do not grant
identity or workspace membership.

Fresh issuer credentials stay inside the owner exchange. Gateway independently
verifies current principal, selected tenant and exact workspace before renewal.
Cross-tab logout drains renewal and rejects a stale frontend scope before it
can delete a newer account's session. Expiry recovery refreshes data in place;
explicit reauthentication supports bounded Console return paths preserving the
open Work query/hash. No action is automatically replayed.

This was proved locally against a synthetic issuer/JWKS and Gateway, using the
actual Web and Console code. The receipt and current limits are in
[Browser session readiness](../../../docs/evidence/2026-11-10/browser-session-readiness.md).
A direct `lovable.dev` iframe is cross-site and is not supported by the existing
SameSite=Lax shared-cookie model. Deploy the intended Account Success/TAM
frontend on an approved same-site custom domain or integrate a frontend-owned
BFF through a verified handoff. Browser coordination does not instantly revoke
already-issued JWTs; issuer-side session checks remain separate work.
