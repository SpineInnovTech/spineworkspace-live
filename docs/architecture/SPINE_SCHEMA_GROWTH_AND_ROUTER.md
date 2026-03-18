# Spine Schema Growth and Router

The spine schema **grows per tenant** over time (connector syncs, new tools, pipeline runs — at least once a week in practice). The **Schema Router** that resolves “which spine applies for this user” must **merge baseline (industry × department) with tenant-grown state** so that when the schema grows, the system picks it up without a code deploy.

**Alignment:** Baseline is set by the **schema selector** (onboarding: industry + departments → `tenant_spine_config`). Growth comes from **connector sync** — the 50-connector catalog and pipeline write to `spine_schema_registry`. See [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md) §5a (schema selector) and §5b (Schema Router).

**Full spec (Spine-centric):** [FULL_DATA_FLOW_SPEC.md](../FULL_DATA_FLOW_SPEC.md) §1 — Schema Picker, Schema Router, growth, code paths.

---

## 0. Where they are (code paths)

| Component                          | Location                                                | Purpose                                                                                        |
| ---------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Schema Picker**                  | Onboarding → workspace.initialize → tenant_spine_config | industry + departments                                                                         |
| **getSpineConfig**                 | `services/workflow/src/index.ts` ~line 880              | entity_types, priority_fields per (industry, department)                                       |
| **DOMAIN_SPINE_CONFIG**            | `services/workflow/src/index.ts` ~line 475              | REVOPS, CUSTOMER_SUCCESS, SALES, etc.                                                          |
| **Schema Router**                  | `services/workflow/src/index.ts`                        | getAllowedEntityTypesForTenant, getTenantGrownSchema, getAllowedEntityTypesForTenantWithGrowth |
| **spine_schema_registry**          | Supabase                                                | tenant_id, entity_type, field_path, occurrence_count, last_seen_at                             |
| **record_spine_field_observation** | Supabase RPC                                            | Called by spine-v2 on every entity write                                                       |
| **initializeAdaptiveSpine**        | `services/workflow/src/index.ts` ~line 900              | Seeds baseline via record_spine_field_observation                                              |

---

## 1. How the schema grows

| Source                        | What grows                                                                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Onboarding**                | `initializeAdaptiveSpine` seeds entity types and priority fields from `getSpineConfig(industry, domain)` via `record_spine_field_observation`.            |
| **Pipeline / Connector sync** | Spine-v2 and loader call `record_spine_field_observation` when entities are written; new fields and entity types are recorded in `spine_schema_registry`. |
| **New connectors**            | When a tenant connects another tool, sync runs and more rows go into `spine_schema_registry` for that `tenant_id`.                                        |
| **depth_matrix_snapshot**     | Updated on workspace initialize; reflects connected connectors and which capabilities are unlocked.                                                       |

So **per-tenant grown state** lives in:

- **`spine_schema_registry`** — `(tenant_id, entity_type, field_path)`: observed fields per tenant (and effectively “new” entity types when new types appear in sync).
- **`tenant_spine_config`** — `domains`, `industry`, `connected_connectors`, `depth_matrix_snapshot`, `updated_at`.

Baseline (static) lives in:

- **Department × industry config** — `getSpineConfig(industry, department)` → `entity_types`, `priority_fields` (in BFF/workflow).

---

## 2. Router rule: baseline ∪ tenant-grown

**Resolved spine for a tenant** = baseline(industry, department) **merged with** tenant-grown state.

- **Allowed entity types** = entity types from `getSpineConfig(industry, d)` for each of the tenant’s departments **∪** entity types that appear in `spine_schema_registry` for that `tenant_id`. So if a new connector or pipeline run introduces a new entity type for that tenant, it is allowed even before it’s in the static config.
- **Expected / priority fields** = baseline `priority_fields` from config **∪** (for readiness/completeness) fields observed in `spine_schema_registry` for that tenant so that “expected” can grow with observed fields and coverage reflects reality.

So:

1. **getAllowedEntityTypesForTenant** (and any consumer that needs “what entity types can this tenant see?”) should merge:
   - baseline entity types from `getSpineConfig(industry, department)` for each of the tenant’s `domains`, and
   - distinct `entity_type` from `spine_schema_registry` where `tenant_id = ?`.
2. **Readiness / completeness** should use:
   - **observed** = `spine_schema_registry` for that tenant (entity_type, field_key or field_path), not a non-existent `spine_observed_fields` table.
   - **expected** = baseline `priority_fields` from `getSpineConfig` (and optionally global `spine_expected_fields` if present), not filtered by `tenant_id` (that table is global in current migrations).

This way, **at least once a week** (or on every sync), when the spine schema grows for a user, the router and readiness already reflect it because they read from `spine_schema_registry` and merge with baseline.

---

## 3. Where this is implemented

| Place                   | Responsibility                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **BFF / workflow**      | `getAllowedEntityTypesForTenant`, `getTenantGrownSchema`, `getAllowedEntityTypesForTenantWithGrowth`: merge baseline (from `tenant_spine_config` + `getSpineConfig(industry, domain)`) + tenant-grown entity types from `spine_schema_registry`. |
| **BFF / workflow**      | `getReadiness`: use `spine_schema_registry` for observed fields; expected from baseline config (and include tenant-grown entity types in buckets).                                                                                               |
| **Pipeline / spine-v2** | Continue calling `record_spine_field_observation` so that new data (from any catalog connector sync) grows `spine_schema_registry`.                                                                                                              |
| **Onboarding**          | Schema selector (industry + departments) writes `tenant_spine_config`; `initializeAdaptiveSpine` seeds baseline via `record_spine_field_observation`.                                                                                            |

---

## 4. Caching and freshness

- Resolved spine (allowed entity types, readiness) can be cached per tenant with a short TTL (e.g. 5–15 minutes) or keyed by `tenant_spine_config.updated_at` and `max(spine_schema_registry.last_seen_at)` so that when the schema grows, cache is invalidated or refreshed.
- Optionally bump `tenant_spine_config.updated_at` when a batch of new observations is written (e.g. after sync), so clients that key off “config changed” can refetch.

---

## 5. References

- **Spine flow:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md)
- **Schema selector and connector catalog:** [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md) §5a (schema selector), §5b (Schema Router alignment with catalog).
- **12×11 and router:** [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md) §7.1, [HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md)
- **Migrations:** `sql-migrations/035_spine_adaptive_registry.sql`, `053_adaptive_spine_tenant_id_text.sql` (`spine_schema_registry`, `record_spine_field_observation`)
