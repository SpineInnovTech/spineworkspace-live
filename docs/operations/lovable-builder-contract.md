# Lovable builder contract (Spine Intelligence Platform)

Date: 2026-11-12 · Decision: [ADR-2026-11-12-04](../canonical/adr/ADR-2026-11-12-04-platform-surfaces-hosts-and-console-wiring.md), Lovable amendment
Lovable project: `801cd4e6-d812-43c6-809c-4a0bbb6bc210` ("Archive To App Bridge")

**Lovable is the builder tool** for platform UI (founder, 2026-11-12). The platform itself is this repository's
services behind the Gateway. Anything built in Lovable is a **client** of the platform: it reads and changes
platform state only through the Gateway contract below. This file is the source for the Lovable project's
knowledge; keep the two in step.

## Rules

1. **No platform truth in Lovable's backend.**
   - Lovable Cloud / Supabase stores no platform state: organizations, memberships, Spine records,
     connections, capabilities, approvals, audit or MCP grants.
   - The existing tables for these (organizations, `organization_members`, Spine record tables,
     `app_user_connections`, KV `spine:` rows) are legacy. Do not extend them.
2. **One identity: One Auth.**
   - Platform screens never sign people in with Lovable or Supabase auth.
   - The caller's identity is the One Auth product session, which the Gateway verifies.
3. **Server-side calls only.**
   - Server functions call `https://gateway.spineworkspace.com`. The browser never does, and nothing holds a
     database credential.
   - Every call sends:
     - `Authorization: Bearer <One Auth session credential>`;
     - `x-tenant-id` and `x-expected-workspace-id`, from the verified session and never from the browser;
     - `x-correlation-id`, which is also returned to the UI.
4. **Every view has the full set of states:**
   - loading, empty, success;
   - unauthorized (401), forbidden (403), stale workspace (409: offer refresh);
   - disconnected (503, timeout or network), and error.
   - A 200 response is not proof of wiring, and a stored credential does not make a connection healthy.
5. **Nothing invented.**
   - No mock data, sample records or simulated metrics in platform screens.
   - No placeholder endpoint is presented as live.
   - A capability the platform does not serve yet is shown as "not available yet".
6. **Replace nothing that works until the replacement is proven.** Build the platform-backed screen beside the
   existing one, then retire the old one after acceptance.
7. **Behaviour reference:** `apps/platform` in this repository is the reference.
   - `lib/server/platform-api.ts` is the access client.
   - `app/api/v1/integration-manager/*` holds the per-route validation and messages.

## Identity prerequisite (current blocker)

- The Integration Manager routes accept only a One Auth **product session**. The Gateway's own OAuth tokens
  are refused there with `product_session_required`.
- The session cookie (`iw_session`, `DS`) is scoped to `spineworkspace.com`. A Lovable app receives it only when
  it is served on a `spineworkspace.com` subdomain.
- Until that host exists and is verified, a Lovable build can show only the unauthorized state against the real
  contract. Not inventing data is the correct behaviour.

## Integration Manager: Gateway contract

Types are in `packages/contracts/src` (`connection-registry.ts`, `organization-installations.ts`,
`managed-connections.ts`, `access-grants.ts`).

| Capability | Call | Response | Notes |
| --- | --- | --- | --- |
| Connections in this workspace | `GET /api/v1/connections` | `{ connections: SpineConnection[], sources: Record<source, "available" \| "unavailable"> }` | `ownershipMode` (`platform_managed` or `host_managed`), `subject`, `broker`, `status`, `verification` (`readback`, `runtime` or `none`). Never display `credentialReference` or `delegationReference`. A source that is `unavailable` is shown as such, never as empty |
| Organization installations | `GET /api/v1/organization-installations` | `{ installations: OrganizationInstallation[] }` | `enabled`, `version`, `lastRun.status` (`never_run`, `running`, `completed`, `yielded`, `failed`), `accountLogin` |
| Bind an installation | `POST /api/v1/organization-installations` with `{ "providerKey": "github" }` | `{ installation }` | Owners and admins only; the Gateway decides (`organization_installation_admin_required`) |
| Pause, resume, sync | `POST /api/v1/organization-installations/{id}/{disable \| enable \| sync}` | `{ installation }` | `installation_disabled` when syncing a paused installation |
| Personal provider accounts | `GET /api/v1/managed-connection-intents/providers`; `GET …/{provider}/status`; `POST …/{provider}/disable` with `{ "version": n }` | `{ accounts }`, `{ state, account? }` | States: `authorized`, `not_connected`, `reauthorization_required`, `disabled`, `unavailable`, `configuration_required` |
| Catalog | `GET /api/v1/connectors/catalog?view=marketplace` | `{ connectors: [...] }` | The one catalog; `marketplace.*` aliases the same route |
| Host clients | `GET /api/v1/access/grants`; `POST /api/v1/access/grants/{id}/revoke` with `{ "requestKey": uuid }` | `access-grants.v1` evidence | Check that `scope` matches tenant, workspace and person |
| Discovery | `GET /api/v1/workspace/discovery` | `workspace-discovery.v1` | Navigation and capabilities, not provider objects |

**Error body:** `{ error, code? }`. Codes to handle:

- `product_session_required`
- `integration_workspace_changed` (refresh)
- `organization_installation_admin_required`
- `installation_unconfigured`
- `installation_flow_required`
- `workspace_installation_conflict`
- `installation_already_bound`
- `installation_disabled`
- `not_found`

## Not served by the platform yet: show as "not available yet"

- Writing configuration mappings.
- Discovered provider objects and schemas (Schema Agent output).
- Capability invocation from the Console; this belongs behind Govern and the Gateway.
- Activation readiness (`/api/v1/activation/readiness` has no owner).
- Per-user provider authorization, which is blocked on frozen Nango.

## Build log

### 2026-11-12: Integration Manager, first slice

- **Plan:** Lovable's plan (`.lovable/plan.md` in the Lovable project) matches this contract. It mounts at
  `/platform/integrate` beside `/console`. IM01 to IM03 read the Gateway; IM04 to IM12 say "not available yet".
  The local-data screens are marked legacy, and nothing is deleted.
- **Partial build:** Lovable commit `3e1737c3`, 2 credits. It added a Gateway client, server functions, a
  state view and the IM01 to IM03 pages. It is **not verified**: type errors remain, tests were not run, and
  the legacy banners and `AGENTS.md` entry are missing.
- **Blocked:** the Lovable workspace is out of credits, so the queue is stopped. The queued build message (the
  identity, cookie and action answers) runs after credits are added and the queue is resumed in the editor.
- **Review of `3e1737c3`.** Send these after the queued message:
  1. Resolve tenant and workspace with `GET /api/v1/workbench/actor` (`actor_id`, `tenant_id`, `workspace_id`),
     not `/api/v1/workspace/discovery`.
     - Fail closed: if the actor is unresolved, map 401, 403, 409 or other to a state and make no further call.
     - Never send a request without `x-tenant-id` and `x-expected-workspace-id`.
  2. Read the Gateway code from `error` or `code` (the Gateway mostly uses `error`). Accept only known codes;
     never show upstream text.
  3. Send no `Cookie` header to the Gateway, only `Authorization: Bearer`.
  4. Try the cookie names `iw_session`, then `DS` (configurable).
  5. Installation `disable`, `enable` and `sync` take no body and no `If-Match`. Re-fetch after each one.
  6. Add tests for: actor states with no second fetch, headers taken only from the actor, no Cookie header
     sent, item actions with no body, and the error-code mapping.
- **Not yet possible from Lovable:** live verification. That needs the published app on
  `twinspace.spineworkspace.com`, a One Auth session, and the integration chain published (platform readiness
  audit, critical path).
