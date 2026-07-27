# Authenticated Connector Marketplace and Spine Binding Design

**Status:** Approved design direction

**Date:** 2026-07-27

**Scope:** Connector Marketplace, authenticated connection lifecycle, account/tenant isolation, schema binding, and Spine promotion

## 1. Objective

Build one Connector Marketplace for every code-backed IntegrateWise connector and make every installed connector connection provably belong to:

- the authenticated Clerk user account;
- that user's resolved tenant membership;
- one provider workspace;
- one canonical Spine `Connection` identity; and
- one or more compatible schema identities and versions.

A global catalog entry is a read-only connector template and therefore has no user identity. The mandatory account/tenant rule begins when a user requests installation or authentication. No installed connection may be treated as connected, synchronized, projected, or operational without the complete binding.

## 2. Repository Findings

The repository currently contains overlapping connection paths:

1. `packages/spine-entities/src/connection.ts` already requires `tenantId` and `userId` for a canonical Spine `Connection`.
2. `services/tenants/migrations/0006_connectors.sql` scopes legacy connector rows by `(tenant_id, user_id, provider, provider_workspace_id)`.
3. `services/tenants/migrations/0009_tenant_integrations.sql` scopes Nango rows only by `(tenant_id, provider_config_key)`.
4. `services/gateway/src/lib/nango-client.ts` builds Nango IDs as `{tenantId}:{provider}`, omitting the user and provider workspace.
5. `apps/web/src/app/api/marketplace/activate/route.ts` accepts `actorId` and `tenantSlug` from the request body, defaults to Customer Zero, and writes through a legacy Supabase adapter.
6. `apps/web/src/lib/spine/spine-store.server.ts` contradicts the current Clerk, Gateway, Neon, and D1 boundaries and still identifies Descope as the credential provider.
7. `tenant_spine_config.connected_connectors` is only an array of provider names. It cannot prove which user connection, provider workspace, canonical Connection, or schema mapping supplies the data.
8. The normalizer exposes canonical schema IDs from JSON Schema `$id` values, while `spine_schema_registry` records tenant-specific observed fields. Both are needed: canonical schema identity for validation and tenant observations for adaptive growth.

The implementation must consolidate these paths instead of adding another marketplace store.

## 3. Considered Approaches

### Approach A: Patch the current Next.js marketplace APIs

Keep `/api/marketplace/*`, add user and schema fields to the Supabase store, and update the UI.

This is rejected because it preserves a browser-adjacent write path, trusts request-body identity, duplicates the Gateway, and violates the frozen storage and identity contract.

### Approach B: Authenticated Gateway binding with Pipeline promotion

Keep the global connector catalog, move all connection state and mutations behind the authenticated Gateway, create a strict account/tenant binding record in D1, validate schema bindings, and let Pipeline promotion create canonical Spine entities and outcomes.

This is selected. It uses existing product boundaries and fails closed when identity or schema evidence is incomplete.

### Approach C: Restore the legacy `connectors` table as the primary path

Use the already user-scoped OAuth token table for marketplace connections.

This is rejected because it would revive a second credential and OAuth path alongside Nango instead of consolidating connection management behind one credential wall.

## 4. Architectural Decision

The target flow is:

```text
Global connector catalog
→ Clerk authentication
→ Gateway user + tenant resolution
→ provisional account/tenant connector binding
→ provider authentication in the credential wall
→ provider workspace resolution
→ canonical schema validation
→ Pipeline initial synchronization and normalization
→ canonical Spine Connection/Connector/Schema promotion
→ projection invalidation
→ operational marketplace state
```

The Gateway is the only browser control boundary. Browser code never supplies authoritative `user_id`, `tenant_id`, `spine_connection_id`, or `schema_id` values. The Pipeline remains the sole canonical Spine writer.

## 5. Binding Model

### 5.1 Connector binding

Add a strict D1 operational table for the active binding lifecycle. The table is bounded runtime state; promoted entities and outcomes remain canonical Spine truth.

```text
connector_bindings
  id                         opaque binding ID
  user_id                    Clerk user ID, required
  tenant_id                  resolved tenant ID, required
  connector_id               catalog connector ID, required
  provider_config_key        credential-provider integration ID, required
  provider_workspace_id      provider account/workspace ID, required
  spine_connection_id        canonical Spine Connection ID, required before sync
  authorization_ref          opaque credential-wall reference, required after auth
  credential_provider        nango, required
  binding_status             lifecycle state
  stale_reason               machine-readable failure reason
  created_at
  updated_at
  last_validated_at
```

The uniqueness boundary is:

```text
(tenant_id, user_id, connector_id, provider_workspace_id)
```

The `spine_connection_id` is the canonical `Connection.id` defined by `@integratewise/spine-entities`. It is not derived from a browser value and is never reassigned across users or tenants.

### 5.2 Schema bindings

A connector can support multiple entity schemas, so a single schema column on the connection is insufficient. Add one row per connection-to-schema mapping:

```text
connector_schema_bindings
  id
  connector_binding_id
  user_id
  tenant_id
  spine_connection_id
  schema_id
  schema_version
  entity_type
  mapping_hash
  binding_status
  stale_reason
  validated_at
```

The uniqueness boundary is:

```text
(connector_binding_id, schema_id, schema_version)
```

`schema_id` comes from the canonical normalizer schema `$id` or a promoted provider Schema entity. `schema_version` records the exact contract used for normalization. Tenant field observations in `spine_schema_registry` may extend the adaptive schema but do not replace the canonical schema identity.

### 5.3 Canonical Spine entities

Once authentication and schema validation pass, the Pipeline promotes:

- one tenant- and user-scoped `Connection`;
- the tenant connector configuration as a `Connector` relationship;
- one or more `Schema` entities or relationships;
- a `SyncJob` for initial hydration;
- `TimelineEvent` records for requested, authenticated, bound, synchronized, stale, repaired, disconnected, and failed transitions.

Credentials and raw provider tokens are excluded from all Spine entities, events, projections, and Twin context.

## 6. Identity and Authorization Rules

1. Clerk is the browser identity authority.
2. Gateway validation resolves the authoritative `user_id` and active `tenant_id`.
3. Any browser-provided user, actor, tenant, Spine, or schema identifier is ignored or rejected.
4. The user must have an active membership in the resolved tenant.
5. Provider authentication is created for the composite binding, not for the tenant alone.
6. The credential-wall connection identifier is opaque and resolves back to exactly one `connector_bindings` row.
7. A public OAuth callback may reference only that opaque ID. It must load the binding and verify provider, tenant, user ownership, and live provider credentials before advancing state.
8. Tenant administrators may govern access to a connection, but ownership never silently transfers to another user or tenant.
9. Membership revocation, user deletion, or tenant mismatch immediately makes the binding stale or revoked and removes it from runtime capabilities.

## 7. Lifecycle and Fail-Closed Behavior

The lifecycle is:

```text
available
→ authenticating
→ authenticated
→ binding
→ syncing
→ operational
```

Exceptional states are `stale`, `error`, `revoked`, and `expired`.

A binding becomes `stale` when any required invariant fails:

- user ID is absent or no longer maps to an active account;
- tenant ID is absent or the user is not a member;
- connector or provider workspace identity is absent;
- Spine Connection ID is absent, duplicated, or belongs to another scope;
- no compatible schema mapping exists;
- schema version or mapping hash is no longer compatible;
- credential reference is absent or fails validation;
- stored identity conflicts with the authenticated request context.

Stale bindings are excluded from synchronization, capability resolution, Workbench projections, connected-count metrics, and Twin context. They never silently remain `connected`.

Safe repair is permitted only when the mapping is deterministic and all identifiers remain in the same user/tenant scope. Ambiguous identity, credentials, workspace, or schema mappings require reconnection.

## 8. Marketplace Read and Write Paths

### Catalog reads

The public catalog remains derived from `@integratewise/connectors`. It may display global connector templates without authentication. Code-backed but unreleased templates remain preview-only.

Authenticated connection state comes from the Gateway as a permission-scoped projection. The page does not query Supabase, Nango, D1, or provider APIs directly.

### Mutations

Marketplace actions call Gateway integration routes:

- connect or authenticate;
- refresh binding state;
- repair a deterministic stale binding;
- reconnect an ambiguous stale binding;
- disconnect or revoke.

The deprecated `/api/marketplace/activate` connector mutation is removed or converted into a non-authoritative compatibility redirect to the Gateway. It cannot default a tenant or accept actor identity from JSON.

### Runtime consumption

Capability resolution must join active connector bindings with schema bindings and tenant runtime configuration. A provider name in `tenant_spine_config.connected_connectors` is insufficient evidence on its own.

Only bindings with `binding_status = operational`, compatible schema rows, and matching authenticated scope are eligible for capability activation.

## 9. Marketplace UI

`/marketplace` remains the canonical Integration Manager marketplace route. `/marketplace/spine` continues to redirect.

The page contains:

- a searchable and filterable connector catalog sourced from the code catalog;
- filters for category, authentication type, and lifecycle state;
- account/tenant-scoped connection counts;
- connector cards with provider, authentication method, supported departments/entities, and binding state;
- a connection detail surface showing provider workspace, owning account, tenant, Spine binding, schema validation, last sync, and health without exposing secrets;
- `Connect`, `Repair`, `Reconnect`, and `Disconnect` actions appropriate to state;
- an explicit stale reason and the failed validation stage;
- progress through Authentication, Spine binding, Schema validation, Initial sync, and Operational readiness.

Raw IDs may be truncated for readability but must remain available to authorized administrators for diagnosis. The UI must not use internal architectural layer labels or present the Twin as a marketplace destination.

## 10. Existing Data Migration

Existing records are handled conservatively:

1. A legacy row is eligible for migration only when its tenant exists, `created_by` or `user_id` resolves to an active tenant member, the provider exists in the code catalog, and the provider workspace is unambiguous.
2. A canonical Spine Connection ID is created through the governed promotion path, never synthesized by the browser.
3. Schema bindings are repaired automatically only when supported entity types map uniquely to canonical normalizer schemas and the tenant schema version is compatible.
4. Rows lacking provable account ownership, tenant membership, provider workspace, or schema mapping are imported as `stale` with a precise reason.
5. No legacy credential or connection is silently assigned to a different user.
6. Runtime readers switch to the strict binding tables only after migration; legacy tables remain read-only during a bounded compatibility window.

## 11. Error Handling and Observability

Each state transition records a correlation ID and an immutable timeline/audit event. Errors use stable reason codes, including:

- `account_binding_missing`;
- `tenant_binding_missing`;
- `membership_mismatch`;
- `provider_workspace_missing`;
- `spine_connection_missing`;
- `spine_scope_mismatch`;
- `schema_binding_missing`;
- `schema_version_incompatible`;
- `credential_reference_invalid`;
- `initial_sync_failed`.

Catalog load failure may degrade to the code catalog. Authenticated connection-state failure must be shown as unavailable and must not be replaced with demo or default-tenant data.

## 12. Verification

### Data and migration tests

- reject missing user, tenant, provider workspace, Spine connection, and schema identifiers;
- enforce composite uniqueness for multiple users in the same tenant;
- preserve separate provider workspaces for one user;
- migrate only rows with provable ownership;
- mark ambiguous rows stale.

### Gateway tests

- derive user and tenant exclusively from verified auth context;
- reject spoofed body and header identities;
- prevent cross-user and cross-tenant reads or mutations;
- verify opaque OAuth callback binding resolution;
- fail closed on missing schema or runtime configuration;
- exclude stale bindings from capability activation.

### Pipeline tests

- require the full binding envelope before normalization;
- validate schema ID, version, and mapping hash;
- promote Connection, Connector, Schema, SyncJob, and TimelineEvent relationships;
- mark the binding operational only after a promoted initial-sync outcome.

### UI tests

- render all catalog templates even when connection state is unavailable;
- display account/tenant-scoped state only for authenticated users;
- show every lifecycle and stale-reason state;
- run Connect, Repair, Reconnect, and Disconnect paths;
- verify responsive and accessible behavior.

### Release checks

- web unit tests and typecheck;
- Gateway, Pipeline, connector, and capability-resolution tests;
- no-Supabase product-path check;
- production build;
- browser verification of catalog, connection, stale repair, and operational states.

## 13. Completion Criteria

The work is complete only when:

1. every installed connection has a verified user, tenant, provider workspace, Spine Connection, and compatible schema binding;
2. the marketplace and runtime use the same Gateway-owned connection projection;
3. stale or mismatched bindings cannot sync or activate capabilities;
4. the legacy Supabase marketplace mutation is no longer authoritative;
5. the first normalized, promoted outcome is required before the UI reports Operational;
6. tests prove user, tenant, schema, and Spine isolation across the complete flow.
