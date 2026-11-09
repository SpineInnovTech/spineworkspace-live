# Platform Console frontend integration

The Platform Console in `apps/platform` owns management screens. Workbench and
other frontends own their product views. All of them use Gateway identity and
service contracts; a frontend must not copy Platform's connection or
configuration database into its own store.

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
Configuration Fabric artifacts, and observed environment health. Board draft
and audit records live in its Postgres store. Workbench or Lovable frontends
must consume the effective, authorized runtime configuration through their
server and Gateway; they must not treat a draft as an active setting.

## Host and session handoff

`apps/web` currently serves `platform.spineworkspace.com` through its
Cloudflare routes. Deploying `apps/platform` at that host requires a coordinated
route handoff. `NEXT_PUBLIC_PLATFORM_ORIGIN` in `apps/web` is the independently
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
