# ADR: Authenticated Connector Marketplace, Binding Model, and Spine Promotion

**Status:** Approved

**Date:** 2026-07-27

## Context

Provide a single Connector Marketplace for all code-backed IntegrateWise connectors, where every installed connection is bound to a verified user, tenant, provider workspace, canonical Spine Connection, and compatible schema set.

The repository currently contains overlapping connection paths:

- The canonical Spine `Connection` already requires `userId` and `tenantId`.
- The legacy `connectors` table is scoped by tenant, user, provider, and provider workspace.
- The newer `tenant_integrations` table is scoped only by tenant and provider.
- Current Nango connection IDs omit both the user and provider workspace.
- The Next.js marketplace mutation accepts browser-provided actor and tenant values and defaults to Customer Zero.
- The marketplace Spine adapter still uses a legacy Supabase and Descope path.
- `tenant_spine_config.connected_connectors` stores provider names but cannot prove the user connection, provider workspace, Spine identity, or schema mapping behind them.
- The normalizer exposes canonical schema IDs while `spine_schema_registry` records tenant-specific field observations; both are required for safe normalization and adaptive growth.

These paths can report a connector as connected without proving that it belongs to the active account and tenant or that it can normalize into the tenant's Spine schema. That prevents safe correlation, projections, capability activation, and Twin grounding.

## Decision

Use a Gateway-owned authenticated binding path with Pipeline promotion.

The target flow is:

```text
Global connector catalog
→ Clerk authentication
→ Gateway user and tenant resolution
→ provisional account/tenant connector binding
→ provider authentication in the credential wall
→ provider workspace resolution
→ canonical schema validation
→ Pipeline initial synchronization and normalization
→ canonical Spine Connection, Connector, and Schema promotion
→ projection invalidation
→ operational marketplace state
```

The global catalog remains a read-only set of connector templates and therefore has no user identity. The mandatory account/tenant binding begins when a user requests authentication or installation.

The Gateway is the only browser control boundary. Browser code cannot provide authoritative user, tenant, Spine, or schema identifiers. Pipeline promotion remains the sole canonical Spine writer.

## Options Considered

### Patch the current Next.js marketplace APIs

Add user and schema fields to the existing Supabase-backed marketplace path.

Rejected because it preserves a browser-adjacent write path, duplicates the Gateway, trusts request-body identity, and conflicts with the frozen identity and storage contracts.

### Authenticated Gateway binding with Pipeline promotion

Keep the global connector catalog, move connection mutations and state behind the authenticated Gateway, validate schema bindings, and promote canonical outcomes through the Pipeline.

Selected because it uses existing platform boundaries and fails closed when identity or schema evidence is incomplete.

### Restore the legacy connector token table

Use the existing user-scoped OAuth token table as the primary marketplace store.

Rejected because it would preserve a second credential and OAuth path alongside Nango instead of establishing one credential wall.

## Binding Model

### Connector binding

Add a strict D1 operational record for the active connection lifecycle:

```text
connector_bindings
  id                         opaque binding ID
  user_id                    Clerk user ID, required
  tenant_id                  resolved tenant ID, required
  connector_id               catalog connector ID, required
  provider_config_key        credential-provider integration ID, required
  provider_workspace_id      provider account/workspace ID, required
  spine_connection_id        canonical Spine Connection ID
  authorization_ref          opaque credential-wall reference
  credential_provider        nango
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

`spine_connection_id` is the canonical `Connection.id` defined by `@integratewise/spine-entities`. It is generated inside the governed platform path and is never reassigned across users or tenants.

### Schema binding

A connector can support multiple entity schemas. Store one row per connection-to-schema mapping:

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

`schema_id` comes from the canonical normalizer schema `$id` or a promoted provider Schema entity. `schema_version` identifies the exact normalization contract. Tenant observations in `spine_schema_registry` extend the adaptive schema but do not replace canonical schema identity.

### Canonical promotion

After authentication and schema validation, the Pipeline promotes:

- a tenant- and user-scoped `Connection`;
- the tenant connector configuration as a `Connector` relationship;
- the applicable `Schema` entities or relationships;
- a `SyncJob` for initial hydration;
- `TimelineEvent` records for lifecycle transitions.

Credentials and raw provider tokens never enter Spine entities, events, projections, or Twin context.

## Identity and Authorization Rules

1. Clerk is the browser identity authority.
2. Gateway validation resolves the authoritative user ID and active tenant ID.
3. Browser-provided actor, tenant, Spine, and schema identifiers are ignored or rejected.
4. The user must have an active membership in the resolved tenant.
5. Provider authentication is created for the composite account/tenant binding, not for the tenant alone.
6. The credential-wall connection ID is opaque and resolves to exactly one connector binding.
7. The public OAuth callback loads that binding and verifies provider, tenant, user ownership, and live credentials before advancing state.
8. Administrators may govern access, but ownership never silently transfers between users or tenants.
9. Membership revocation, user deletion, or tenant mismatch immediately makes the binding stale or revoked.

## Lifecycle and Fail-Closed Behavior

The normal lifecycle is:

```text
available
→ authenticating
→ authenticated
→ binding
→ syncing
→ operational
```

Exceptional states are `stale`, `error`, `revoked`, and `expired`.

A binding becomes stale when any required invariant fails:

- user identity or tenant membership is absent;
- connector or provider workspace identity is absent;
- the Spine Connection is missing, duplicated, or belongs to another scope;
- a compatible schema mapping is unavailable;
- schema version or mapping hash is incompatible;
- the credential reference is missing or invalid;
- stored identity conflicts with authenticated request context.

Stale bindings are excluded from synchronization, capability resolution, Workbench projections, connected-count metrics, and Twin context. They never silently remain connected.

Safe repair is allowed only when every mapping is deterministic and remains within the same account/tenant scope. Ambiguous account, tenant, credential, workspace, Spine, or schema mappings require reconnection.

## Read and Write Paths

### Marketplace reads

The public catalog is derived from `@integratewise/connectors`. Code-backed but unreleased templates remain preview-only.

Authenticated connection state comes from the Gateway as a permission-scoped projection. The page does not query Supabase, Nango, D1, or provider APIs directly.

### Marketplace mutations

Marketplace actions use Gateway integration routes for:

- connect or authenticate;
- refresh binding state;
- repair a deterministic stale binding;
- reconnect an ambiguous stale binding;
- disconnect or revoke.

The legacy `/api/marketplace/activate` connector mutation is removed or reduced to a non-authoritative Gateway compatibility adapter. It cannot default a tenant or accept actor identity from JSON.

### Runtime consumption

Capability resolution joins operational connector bindings, compatible schema bindings, and tenant runtime configuration. A provider name in `tenant_spine_config.connected_connectors` is not sufficient evidence.

Only account/tenant-matching bindings in `operational` state with compatible schema mappings can activate capabilities.

## Marketplace UI

`/marketplace` remains the canonical Integration Manager route. `/marketplace/spine` remains a redirect.

The page provides:

- the complete searchable and filterable code-backed connector catalog;
- category, authentication type, and lifecycle filters;
- account/tenant-scoped connection counts;
- connector cards with provider, authentication method, supported departments/entities, and binding state;
- a connection detail surface showing provider workspace, owning account, tenant, Spine binding, schema validation, health, and last sync without revealing secrets;
- Connect, Repair, Reconnect, and Disconnect actions appropriate to state;
- explicit stale reasons and the failed validation stage;
- progress through Authentication, Spine binding, Schema validation, Initial sync, and Operational readiness.

Authorized administrators can inspect truncated diagnostic identifiers. Internal architecture layer labels and Twin-as-destination UI remain prohibited.

## Migration

1. Migrate a legacy row only when its tenant exists, its user resolves to an active member, its provider exists in the catalog, and its provider workspace is unambiguous.
2. Create canonical Spine Connection IDs through the governed promotion path, never in browser code.
3. Repair schema mappings automatically only when supported entities map uniquely to canonical schemas and the tenant schema version is compatible.
4. Import rows without provable ownership, membership, workspace, Spine, or schema mapping as stale with a precise reason.
5. Never assign a legacy credential or connection to another user.
6. Switch runtime readers to the strict binding tables after migration; keep legacy tables read-only during a bounded compatibility window.

## Consequences

### Positive

- One credential wall and one authoritative connector-binding path.
- Strong account and tenant isolation across authentication, synchronization, and capability execution.
- Provable lineage from provider workspace through schema normalization to canonical Spine state.
- Stale connectors cannot contaminate projections, correlation, or Twin context.
- Marketplace and runtime state use the same evidence.

### Negative

- Existing tenant-only connection rows require conservative migration.
- OAuth callback and Nango identifiers must change without breaking active credentials.
- Schema validation adds coordination between Gateway, connector transport, Pipeline, and runtime capability resolution.
- Strict repair rules will require some users to reconnect previously accepted integrations.

### Follow-up

- Deprecate the legacy Supabase marketplace mutation and Spine adapter.
- Migrate runtime readers from provider-name arrays and tenant-only integration rows.
- Add binding migrations, repair tooling, observability, and release gates.
- Cut over only after account, tenant, schema, and Spine isolation tests pass.

## Verification

### Required Before Merge

- Data tests enforce required identifiers and composite uniqueness.
- Gateway tests derive identity only from verified auth context and reject spoofed or cross-scope requests.
- OAuth callback tests resolve opaque bindings and reject provider or scope mismatch.
- Pipeline tests require the complete binding envelope and validate schema ID, version, and mapping hash.
- Capability tests exclude stale and schema-incompatible bindings.
- UI tests cover all lifecycle states and Connect, Repair, Reconnect, and Disconnect paths.
- Web, Gateway, Pipeline, connector, and capability-resolution typechecks and targeted tests pass.
- The no-Supabase product-path check passes.

### Required Before Production Cutover

- A migration dry run classifies every legacy row as safely migrated or stale with a reason.
- No runtime reader treats provider-name arrays as sufficient connection evidence.
- Browser verification covers catalog, authentication, binding, initial sync, stale repair, and operational states.
- Cross-user, cross-tenant, and schema-mismatch release tests pass in the deployment environment.
- Rollback preserves legacy rows as read-only evidence and never weakens identity validation.
- Operational dashboards report binding lifecycle, stale reasons, migration results, and initial-sync promotion failures.

## Acceptance Criteria

1. Every installed connection has a verified user, tenant, provider workspace, canonical Spine Connection, and compatible schema set.
2. Marketplace and runtime consumers use the same Gateway-owned connection projection.
3. Stale or mismatched bindings cannot synchronize, activate capabilities, populate Workbench projections, or enter Twin context.
4. The legacy Supabase marketplace mutation is no longer authoritative.
5. The UI reports Operational only after a normalized initial-sync outcome is promoted to the Spine.
6. Tests prove account, tenant, schema, and Spine isolation through the complete lifecycle.
