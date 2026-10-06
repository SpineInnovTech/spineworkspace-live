# Universal entry model

> **Authentication gets you in. Membership decides where you belong. Role decides what you see and do.
> Connections enrich context. Work gives you something durable. Continuity lets you resume.**

Customer Zero is just one existing-customer fixture. The entry model is universal: it applies to every authorized
user, every tenant, and every host.

## Entry flow

```
any authorized user authenticates (Descope session · host access key · legacy JWT)
        │
        ▼
One Access resolves: identity · memberships · tenant(s) · workspace(s) · role · connections · activation state
        │
        ├── no membership ──► ONBOARD
        │                      create tenant + primary workspace, assign owner,
        │                      provision the Base Workbench, valid empty projection,
        │                      user can create Work manually before any connector
        │
        └── membership ─────► RESUME
                               last workspace · role · active Work · Business Context · continuity
```

**Key rule: no data is a valid state, not an error.** A correctly authorized member of a new workspace gets
`200` with an explicit state, never `403 forbidden_view` or `404 context not found`. Real authorization denials
stay `403`: a non-member, a foreign tenant claim (e.g. Customer Zero isolation), or a role, department or permission
that does not grant the view.

Connectors **enrich** the Workbench. They do not decide whether it exists.

## Workbench states

| State | Meaning | Phase 1 derivation (`services/gateway/src/universal-entry.ts` `computeWorkbenchState`) |
| --- | --- | --- |
| `new_workspace` | Just created; nothing yet | 0 entities, 0 Work, 0 connections |
| `awaiting_source` | A source is connected but has not produced data yet | ≥1 confirmed connection, 0 entities |
| `unpopulated` | The user works manually; no source data | 0 entities, ≥1 Work, 0 connections |
| `partially_populated` | Some data, no live source (imports or seeds) | ≥1 entity, 0 connections |
| `active` | Data and live sources | ≥1 entity, ≥1 confirmed connection |
| `degraded` | A source is failing | any `tenant_integrations.status` in error/failed/degraded/expired/auth_error |
| `stale` | Data older than its freshness policy | **not built** (Phase 2) |
| `conflicted` | Unresolved identity or field conflicts | **not built** (Phase 2) |
| `inactive` | Tenant or workspace lifecycle paused | **not built** (Phase 2) |

Entities are D1 `spine_entities` rows whose type is not `work`. Work is `spine_entities.entity_type = 'work'`. Connections are
`tenant_integrations` rows with status active/connected.

## Base Workbench

Present for every workspace, even with zero integrations: the **canonical stable shell** — Home · My Work ·
Communications · Personal · Work · Platform · Administration — with Work showing **Base Work** (`All Work`, the
`my-work` view). Defined once in `packages/workbench-config/src/workbench-shell.ts` (`WORKBENCH_SHELL`) and consumed by
the web sidebar and the Gateway (`base-workbench.v2`; v1 was a flat list of 11 modules). See
[Workbench topology](./workbench-topology.md) for the shell, Work packages, domain classes and the One Access rule.

Phase 1 provisioning (`ensureBaseWorkbench`, idempotent, never Customer Zero) runs on onboarding (create) and as a
backfill on the existing-tenant onboarding path. It writes:
- the `tenant_view_registry` **`my-work`** contract (anchors `work`/`task`, roles owner/admin/member, row policy
  `workspace_and_principal`), so Context Assembly works on manually created Work;
- `workspaces.settings.base_workbench = {version, shell_version, groups, modules, provisioned_at}` (a v1 marker is
  upgraded in place, keeping its original `provisioned_at`).

## API surface (Phase 1)

| Endpoint | Purpose |
| --- | --- |
| `GET /api/v1/entry` | Entry decision: `{identity, memberships[], active_tenant, active_workspace, role, connections_count, activation_state, decision: onboard\|resume, workbench_state, base_workbench, continuity, next_actions, requested_domain, requested_domain_class, requested_domain_permitted, allowed_domains}`. Answered **before** the no-tenant rejection, because having no membership is a valid state. `requested_domain` comes from `?domain=` / `x-spine-domain` / the Origin host and is a request only. `allowed_domains` comes from One Access grants alone; internal-company domains never appear for customer tenants (see [Workbench topology §3](./workbench-topology.md#3-domain-resolution--projection-request-pr-c)). |
| `POST /api/v1/onboarding/workspace` | Creates the tenant, workspace, owner and Base Workbench; returns `base_workbench_provisioned` and `workbench_state`. |
| `GET /api/v1/projections/profile` | An authorized view whose context requirement (active entity or Work) is unmet → `status: configured` + `profile.emptyState {state: awaiting_context, requirement, nextActions}`, plus top-level `workbench_state` and `next_actions`. |
| `GET /api/v1/projections/compose/:dept` | Same `workbench_state`, `next_actions` and `empty_state` fields; 200 for empty workspaces. |
| `POST /api/v1/context:fetch` | context-fetch `PROJECTION_NOT_FOUND` / `ENTITY_NOT_ACCESSIBLE` → `200 {state, empty: true, reason, entity: null, …, next_actions}`. These two codes are identical for "missing" and "not yours", so nothing leaks. Every 403 passes through unchanged. |
| `GET /api/v1/work` | My Work (`scope=all` for owner/admin), with `workbench_state` and an empty state. |
| `POST /api/v1/work` | Manual Work `{title, objective?, due_date?, owner_id?, note?}` → `spine_entities` + `entity_spine` (+ `source_links` manual note, + continuity if the user has no live focus). owner/admin only; `owner_id` must be a member of the same tenant. A tenant without a resolved workspace gets 409. That is Customer Zero, whose workspace id is never invented. |
| `GET /api/v1/pipeline/entities` | An empty dashboard returns `workbench_state` and `next_actions`. |

`next_actions` vocabulary: `onboard`, `create_work`, `connect_source`, `import_data`, `invite_team`,
`view_connections`, `reconnect_source`, `select_entity`, `select_work`.

## Personas and UAT matrix (TEST lane, 2026-10-06, gateway-test `37e72d3e`)

Evidence: `docs/evidence/2026-10-06/universal-entry-phase1.{md,json}`; script `scripts/uat/dry-run-demo-tenant.ts`
(`--persona demo|new`).

| Persona | Expected | Code | Live | Status |
| --- | --- | --- | --- | --- |
| **New user, no membership** | entry ⇒ onboard; onboarding creates tenant, workspace, owner and Base Workbench; every Work surface is 200 + explicit state; create the first Work; context on it | Built (this PR) | `fresh+20261006030935@…`: decision=onboard → 201 → new_workspace → profile/compose/context 200 → Work created → My Work → context anchored on Work | **PASS** |
| **New user, already onboarded (empty)** | resume into own empty workspace, no 403/404 | Built | `newuser+20261006024150@…` 13/13 | **PASS** |
| **Existing customer, returning (demo fixture)** | resume: last workspace, role, active entity/Work, Business Context | Built (single workspace) | demo owner 11/11; entry → resume, continuity Northwind | **PASS** |
| **Existing customer: Customer Zero** | same as above for CZ users | CZ workspace id undecided (Gate 4); CZ paths hard-coded | not run (no CZ test user in P3KIm); isolation 403 verified | **NOT TESTED / blocked by Gate 4** |
| **Non-member / foreign claim** | denied without leaking | Built | `No tenant context` 400 (no ids); `x-tenant-id` CZ/demo → 403 | **PASS** |
| **Member role (non-owner)** | sees own Work, cannot write Work | Built (owner/admin write) | not run (no member test user) | **UNIT-TESTED only** |
| **Multi-tenant user** | resume last active tenant + switcher; never infer the tenant from the browser or model | Not built: `tenant_users.id` PK + `email` UNIQUE allow one membership per identity | — | **NOT BUILT** |
| **Invited user** | joins the intended workspace with the invited role; never an accidental personal tenant | Partial: `services/tenants` invitations (token accept), but the TENANTS binding is disabled on test and the invited row id is not bound to the Descope `sub` | — | **NOT BUILT (end to end)** |
| **Host-first user** | host identity → same One Access → same user/workspace/Work; no workspace ⇒ onboard | Host keys map only to Customer Zero (`isHostPrincipal` → CZ) | — | **NOT BUILT (non-CZ)** |
| **Returning after 3 days** | resume the last Work | `active_work_context` TTL 30 days, single row per tenant/user | demo owner resume PASS (context still live) | **PARTIAL** |

Workbench states seen live: `new_workspace`, `unpopulated`, `partially_populated`. `awaiting_source`, `active` and
`degraded` are implemented and unit-tested but not exercised live (no connectors on the test lane).

## Phase 2+ gaps (with file pointers)

1. **Invites:** `services/tenants/src/index.ts` (`POST /v1/tenants/:id/invitations`, `/v1/invitations/accept`) matches by
   token only and leaves `tenant_users.id` ≠ the Descope `sub`. The gateway `TENANTS` binding is commented out for test
   (`services/gateway/wrangler.toml` `[env.test]`). Onboarding (`services/gateway/src/index.ts`
   `/api/v1/onboarding/workspace`, `external-workspace.ts` `provisionExternalWorkspace`) must check for a pending invite
   (by verified email) before creating a personal tenant, and bind the accepted membership to the identity's `sub`.
2. **Multi-tenant switcher:** the `tenant_users` schema (`services/tenants/migrations/0001_init_tenants.sql`: `id` PK,
   `email` UNIQUE) and the profile resolution chain in `services/gateway/src/index.ts` (`fetchProfileByEmail` →
   `findExternalWorkspace` → Descope binding, each `LIMIT 1`) need a membership table keyed by (principal, tenant), a
   persisted "last active tenant" and an explicit, membership-validated tenant selection. Today `x-tenant-id` is only
   checked for equality.
3. **Host-first entry:** `services/gateway/src/index.ts` (`isHostPrincipal` branch) and
   `services/gateway/src/descope-auth.ts` bind host keys to the Descope tenant `iw-customer-zero` only. A host identity
   needs linking to a human principal (or a per-tenant host key) so it resolves through the same One Access. With no
   workspace it should return `decision: onboard` (the entry endpoint already reports `identity.kind = host`).
4. **Continuity:** `active_work_context` (one row per tenant/user, `expires_at`) has no last-workspace or last-route
   history and no cross-session resume contract. `GET /api/v1/entry` exposes `continuity`; the web app
   (`apps/web/lib/projection-route-loader.ts`, `components/providers/department-provider.tsx`) does not call it yet.
5. **Degraded / stale / conflicted / inactive:** `computeWorkbenchState` only derives `degraded` from integration status.
   It needs freshness from `source_links` / context-fetch `freshness_policy_json`, conflict signals (unresolved links in
   `services/context-fetch`), and tenant lifecycle (`tenants.status`, which context-fetch already maps to `TENANT_UNAVAILABLE`).
6. **Web consumption:** `apps/web/lib/projection-runtime-contract.ts` and `projection-route-loader.ts` ignore
   `emptyState`, `workbench_state` and `next_actions` (the fields are additive, so nothing breaks). Base Workbench modules are not yet
   rendered from the entry response. There is no separate test web deployment to verify UI states.
7. **Member write policy:** members get `work:read` only (`AuthorityResolver` role grants in `services/gateway/src/index.ts`),
   so a member cannot create personal Work. This is a product decision.
8. **Hardening noticed live:** the gateway fatal handler returns `stack` in 500 bodies (`services/gateway/src/index.ts`
   default export catch). `AuthorityResolver` auto-provision omits `tenant_users.name`, and Descope-id ≠ D1-id users hit it
   (see #320 ops SQL 0003).
