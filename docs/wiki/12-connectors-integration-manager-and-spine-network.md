# 12 — Connectors, Integration Manager, and Spine Network

**Status:** Binding decision Approved; strict runtime migration not yet implemented

## Product surface

Integration Manager is the canonical Workbench module for connector catalog
discovery, authentication, installation, schema validation, synchronisation,
webhooks, capabilities, health, repair, reconnect, pause, and revoke.

The catalog is global and read-only. User and tenant binding begins when an
authenticated user requests a connection.

## Mandatory operational binding

An installed connector is operational only when this server-owned tuple resolves:

```text
(user_id, account_id, tenant_id, provider_key, provider_workspace_id,
 connector_binding_id, spine_connection_id, schema_binding_set)
```

Gateway obtains `user_id` from the Clerk subject, maps the active Clerk
Organisation to internal `account_id` and `tenant_id`, and rejects browser
overrides. The provider credential is an opaque Nango authorisation reference.

## Target records

`connector_bindings` owns operational lifecycle and identity:

- user, account, and tenant;
- catalog connector and provider configuration;
- provider workspace;
- canonical Spine Connection;
- opaque authorisation reference;
- credential provider;
- lifecycle, stale reason, validation times.

`connector_schema_bindings` owns one connection-to-schema mapping per entity:

- connector binding;
- user, account, and tenant;
- Spine Connection;
- schema ID and version;
- entity type and mapping hash;
- lifecycle and stale reason.

The shared database stays public-schema, and each canonical entity still owns
its own table. `tenant_id` scopes the row; `connector_binding_id` and
`spine_connection_id` are the stable grouping keys for connector-bound data.
Role, department, and industry stay in the projection layer, not as separate
tenant schemas.

The approved ADR and implementation plan define these tables. They are not yet
present in the runtime migration directory, so the state is **Approved, not
Implemented**.

## Lifecycle

```text
available → authenticating → authenticated → binding → syncing → operational
```

Exceptional states: `stale`, `error`, `revoked`, `expired`.

## Fail closed

A stale binding is excluded from:

- sync and webhook promotion;
- connected totals;
- schema and Workbench projections;
- capability resolution;
- Twin context;
- Governance and execution.

Automatic repair is allowed only when the account, tenant, user, provider
workspace, Spine, and schema mappings are deterministic and unchanged. Ambiguous
state requires reconnection.

## Spine Network

All connection origins—direct connectors, approved MCP servers, and explicitly
delegated host capabilities—normalise to the same internal contracts:
Connection, Resource, Capability, Authority, Health, Evidence, Execution Path,
and Provenance.

Host capability inheritance is not assumed. It remains Unverified until each host
proves explicit delegation or orchestration.

The **IW-Spine-Network Plugin** may be composed by ChatGPT with other enabled
apps in the same conversation, but that does not create a persistent IW
connection. Persistence requires an explicit delegated-capability binding or a
direct connector. The **IW-Spine-Network MCP** provides the remote 19-tool
surface and launches the standalone browser Workbench.

## Source anchors

- `docs/superpowers/specs/2026-07-27-auth-connector-spine-binding-design.md`
- `docs/superpowers/plans/2026-07-27-auth-connector-spine-binding.md`
- `packages/connectors/`
- `services/gateway/src/integrations.ts`
