# Tenant Spine: Fortress, Operational Cache and Flow Model

**Status:** current derived implementation contract  
**Date:** 2026-07-28  
**Authority:** `ARCHITECTURE_LOCK.md` → `IMPLEMENTATION_CONTRACT_v1.1.md` → `CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md`  
**Implementation:** `migrations/035_canonical_spine_schema_fortress.sql` → `037_pure_entity_spine_tables.sql` → `038_tenant_lifecycle_entity_tables.sql` → `039_tenant_network_scope_and_promotion_flow.sql` → `040_scope_global_events_provenance_and_evidence.sql` → `041_app_category_entity_domain_classification.sql` → `042_real_tenant_rls_and_runtime_scope.sql`

## 1. Resolved model

IntegrateWise stores one tenant-level entity model. It does **not** create a
database schema, table family, or cache partition for a department.

```text
Tenant
→ Tenant Account
→ Spine Network
→ canonical entities, relationships, events and evidence
→ RBAC-scoped Workbench projections
```

Role, department, industry, team, work objective and active context determine
the projection a user receives. They never determine where canonical truth is
physically stored.

This preserves cross-functional work. A single account, person, task, document,
risk, decision or outcome can be projected in the relevant user views without
copying its truth into a Sales, Finance, Customer Success, Engineering or any
other department database.

The supplied Spine references are applied as follows:

- Account Intelligence's field-rich tables become typed, tenant-scoped entities
  and relationships; they are not a separate customer-success database.
- The Workbench IA's tables, views and pages remain three different primitives:
  entities hold truth; views are RBAC lenses; pages/canvases hold narrative and
  may propose governed changes.
- The Mental Model's evidence chain, connector schema expansion and contextual
  Twin are retained, subject to the frozen Gateway, Pipeline and Governance
  boundaries.
- The Company Wiki's company, initiative, work-item, decision and knowledge
  lifecycles are modeled as tenant lifecycle events with evidence and exit
  criteria, not merely user activity logs.

## 2. Two stores, one source of truth

| Store | Technology and owner | Contains | Does not contain |
| --- | --- | --- | --- |
| **Canonical Spine / Fortress** | Neon Postgres, written only by Pipeline promotion / Governed Spine Writers | governed entity state, typed relationships, version history, lifecycle events, evidence links, approvals, audit, promotion records and canonical change outbox | short-lived UI state, a browser-owned source of truth, raw provider credentials, or unreviewed AI memory as truth |
| **Operational Spine** | D1 and KV, managed by Pipeline and Projection Engine | bounded entity/projection cache, active context, idempotency, sync receipts, connector health, candidate staging and expiry-bound runtime activity | independent truth, permanent durable memory, authority decisions, or a direct path into canonical tables |

The operational store is a cache and staging boundary. It is rebuildable from
Fortress and R2 evidence. If an operational record matters after its expiry, it
must be promoted through the governed path; it must not be retained merely
because it happened to exist in a cache.

```text
Fortress commit
→ canonical change outbox
→ Pipeline / Projection Engine
→ D1/KV operational cache and invalidation
→ Workbench projection

Operational candidate or connector intake
→ evidence + promotion queue
→ policy and required approval
→ Governed Spine Writer
→ Fortress commit
```

## 3. Tenant scope and stable identifiers

Every tenant-owned entity, relation, event, evidence link, promotion, cache
entry and log uses this scope envelope.

| Scope concern | Physical field | Meaning |
| --- | --- | --- |
| Isolation boundary | `tenant_id` | The tenant that owns the record and policy context. Always required. |
| Tenant operating account | `tenant_account_id` | References `spine_tenant_accounts.account_id`. This is the tenant's root account identifier. |
| Tenant Spine Network | `spine_network_id` | References the tenant-account-specific `spine_networks` record. It groups the entity graph, connector bindings, events and projections for that operating network. |
| Workspace context | `workspace_id` | Optional active working scope within the tenant; never replaces `tenant_id`. |
| Entity identity | `<entity>_id` and `canonical_id` | Stable row identity and deduplication/merge identity. |
| Connector install binding | `connector_binding_id` | The authenticated user/tenant/provider-workspace installation binding. |
| Connector connection | `spine_connection_id` | The canonical connection for one provider connection. It is lineage for imported data, not the tenant network root. |
| Traceability | `trace_id`, `correlation_id`, `source_flow` | The end-to-end route through a Flow A-D operation. |

Every entity additionally carries a provider-neutral classification address:

```text
app_category → business_domain → lifecycle_stage
```

`app_category` classifies the entity source, `business_domain` is the RBAC
classification, and `lifecycle_stage` is the cross-domain routing key. The
full registry is [APP_CATEGORY_ENTITY_DOMAIN_CLASSIFICATION.md](APP_CATEGORY_ENTITY_DOMAIN_CLASSIFICATION.md).

The distinction matters:

```text
spine_network_id     = the tenant's IntegrateWise Spine Network
spine_connection_id  = one connector/provider connection inside that network
```

`spine_connection_id` remains correct for connector-specific lineage. It cannot
substitute for `spine_network_id`, because a tenant network has many connector
connections and also includes user-created, imported and governed entities.

`tenant_account_id` is deliberately used on tenant-scoped tables rather than a
generic `account_id`: `spine_accounts.account_id` already identifies a business
account/customer entity. The two are different concepts and must not collide.

## 4. Entity-first lifecycle model

Every durable lifecycle object gets a typed canonical entity table. Generic
`spine_entities` remains the compatibility graph/identity layer while typed
tables become the canonical materialized home for their entity families.

| Lifecycle family | Canonical typed tables | Typical lifecycle events |
| --- | --- | --- |
| Tenant identity and authority | `spine_organizations`, `spine_workspaces`, `spine_users`, `spine_memberships`, `spine_roles`, `spine_permissions`, `spine_tenant_accounts`, `spine_networks` | tenant created, membership granted, role changed, policy changed |
| People and organizational operating model | `spine_persons`, `spine_teams`, `spine_processes`, `spine_objectives`, `spine_projects`, `spine_outcomes` | person identified, team formed, objective set, project advanced, outcome verified |
| Work and coordination | `spine_tasks`, `spine_work_items`, `spine_workflows`, `spine_approvals`, `spine_decisions`, `spine_timeline_events` | work created, assigned, blocked, proposed, approved, completed |
| Communications and evidence | `spine_messages`, `spine_calendar_events`, `spine_meetings`, `spine_calls`, `spine_documents`, `spine_conversations`, `spine_activities`, `spine_evidence_links`, `spine_provenance` | message ingested, meeting completed, document linked, evidence attached |
| Continuity and knowledge | `memory_items`, `memory_promotion_queue`, `org_memory_items`, `knowledge_documents`, `knowledge_chunks`, `spine_signals` | observation triaged, memory proposed, promoted, superseded, signal resolved |
| Customer and commercial lifecycle | `spine_accounts`, `spine_leads`, `spine_opportunities`, `spine_contracts`, `spine_subscriptions`, `spine_invoices`, `spine_renewals`, `spine_orders`, `spine_campaigns`, `spine_vendors` | lead qualified, opportunity advanced, contract signed, invoice paid, renewal decided |
| Product, delivery and operations | `spine_products`, `spine_features`, `spine_releases`, `spine_sprints`, `spine_tickets`, `spine_incidents`, `spine_budgets`, `spine_expenses`, `spine_assets` | requirement proposed, feature built, release verified, incident resolved, expense approved |
| Integration and platform control | `spine_connector_catalog`, `integration_connections`, `spine_connector_installations`, `integration_provider_schemas`, `integration_schema_mappings`, `spine_schema_version_events` | connector authorized, binding validated, schema discovered, sync completed, scope revoked |

The Account Intelligence reference maps cleanly into this tenant model:

| Reference entity | Tenant canonical representation |
| --- | --- |
| Account Master | `spine_accounts` |
| People Team | `spine_persons` + tenant-scoped relationships to `spine_accounts` |
| Business Context | typed business-context entity associated to an account through `spine_relationships` |
| Strategic Objectives | `spine_objectives` |
| Capabilities and API Portfolio | `spine_assets` / capability registry plus typed relationships |
| Value Streams and Initiatives | `spine_processes` and `spine_projects` |
| Health Metrics and Signals | `spine_signals`, timeline events and entity-specific measurement records |
| Risk Register | typed risk entity linked to affected entities and mitigation work |
| Engagement Log | `spine_activities`, linked messages, meetings and calls |
| Success Plan and Task Manager | `spine_projects` / plans plus `spine_tasks` and `spine_work_items` |

The typed entity expansion is additive. A future table is added because it owns
a stable business entity and lifecycle—not because a user interface introduces
a new tab.

## 5. Flow A-D: one routing model, four kinds of material

All flows carry the same scope envelope. Flow classification decides handling
and promotion policy; it never creates a departmental partition.

| Flow | Material | Operational handling | Canonical promotion | Canonical output |
| --- | --- | --- | --- | --- |
| **A — structured operational data** | Provider records, tuples, state changes, metrics and lifecycle updates | Connector intake, idempotency, schema validation and a bounded normalized candidate | Deterministic normalization creates a candidate. The promotion queue and policy decide whether it can be system-promoted or requires review. | Typed entity/version/relationship/event rows with external identity, provenance and connector lineage. |
| **B — documents and communications** | Emails, messages, meetings, calls, transcripts, documents, attachments and raw provider artifacts | Preserve raw evidence in R2; cache only retrieval metadata and extracted candidate links in D1/KV | Triage and policy promote only validated entity links, extracted actions, decisions, signals or knowledge. | Evidence record, source link, permitted structured entity changes and searchable knowledge references. |
| **C — AI and cognitive context** | Twin sessions, plans, reasoning outputs, agent tool results, brainstorming and memory candidates | Store bounded session/context and proposal staging. No Flow C component writes canonical business truth. | Always through Triage → promotion record → the required human approval → Governed Spine Writer. | Approved memory, knowledge, decision, task, signal or other explicitly typed entity with cited evidence. |
| **D — platform binding and control** | Authenticated identity, tenant/account/network resolution, RBAC, consent, connector bindings, schema compatibility, policy, entitlement and runtime configuration | Verify and cache only short-lived resolved context; record operational health and idempotency state | Governed platform write for binding/control records. Flow D validates the authority envelope for A/B/C; it does not partition business truth. | Connector and schema binding records, consent, policy/audit and resolved scope for every other flow. |

### Flow event record

Every material event is represented in `spine_flow_events` with:

```text
tenant_id + tenant_account_id + spine_network_id
+ flow (A | B | C | D)
+ phase (received | normalized | triaged | queued | approved | promoted |
         projected | reconciled | rejected | expired)
+ subject entity/event + connector/binding lineage + trace/correlation IDs
```

This is the requested operational record for system, connector, agent and
human activity. It is broader than a user action log and supports a complete
trace from external source to Workbench projection and back to a verified
outcome.

## 6. Promotion and sync rules

### Operational to Fortress

1. A connector, user action, page/canvas proposal, or agent produces an
   operational candidate.
2. The candidate includes the scope envelope, evidence references, affected
   entity IDs, source flow, trace/correlation IDs and proposed operation.
3. It is recorded in `spine_promotion_queue`; raw content remains in R2 or its
   bounded operational reference, never copied blindly into a truth table.
4. The policy determines the appropriate route:
   - deterministic, low-risk Flow A data may be promoted by the governed
     system route once schema and provenance are valid;
   - Flow B derived meaning, Flow C cognitive material, material record merges,
     decisions, memory and consequential changes require the applicable human
     approval;
   - a rejected or expired candidate never becomes canonical.
5. Only the Governed Spine Writer commits canonical entities, versions,
   relationships, evidence links and audit records atomically.

No browser, page/canvas, Twin, connector runtime, MCP tool or operational D1
worker writes a Fortress entity table directly.

### Fortress to operational

1. A canonical commit creates `spine_canonical_change_outbox` record and a
   `spine_flow_events` entry.
2. Pipeline and the Projection Engine consume the outbox, invalidate affected
   D1/KV keys and build fresh, RBAC-safe cache entries.
3. A cache receipt records the canonical entity version applied.
4. The Workbench requests the projected shape through Gateway; it never reads
   Fortress or a connector/provider model directly.

An operational cache miss is a partial-evidence/read-rebuild condition. It is
never permission to substitute seed data or to fabricate a new truth record.

## 7. Evidence, audit and lifecycle accountability

| Need | Canonical record |
| --- | --- |
| What happened and where in the route | `spine_flow_events`, `spine_timeline_events` |
| What durable entity changed | typed entity row + `spine_entity_versions` |
| Why it changed | `spine_provenance`, `spine_evidence_links`, source/evidence reference |
| Who/system made or requested it | `actor_type`, `actor_id`, connector and binding lineage in the flow event |
| Who authorized it | `spine_decisions`, `spine_approvals`, `spine_audit_log` |
| How an operational candidate became truth | `spine_promotion_queue` linked to decision/approval and target entity |
| How truth became a current view | `spine_canonical_change_outbox` plus operational sync receipt/cache version |

The required line of evidence is therefore:

```text
source artifact or user/system action
→ Flow A/B/C/D event
→ candidate and evidence
→ promotion decision / approval where required
→ canonical entity version
→ outbox
→ operational projection cache
→ RBAC-safe Workbench view
```

## 8. Projection and RBAC

The Workbench receives a projection, never a raw table or a department schema.
The Projection Engine applies:

1. resolved tenant, tenant account and Spine Network;
2. authenticated user membership and permissions;
3. workspace, object, relationship and context scope;
4. entity visibility, field visibility and capability policy;
5. role/department/industry only as view-composition inputs.

This makes cross-projections safe: the same canonical account can appear as a
renewal risk, an invoice context, a project dependency, a support incident
relationship or an executive outcome only when the reader's RBAC policy allows
it.

## 9. Implementation and enforcement sequence

`039_tenant_network_scope_and_promotion_flow.sql` establishes the root account
and network tables, the universal entity scope map, promotion queue, canonical
outbox and all-flow log. It also adds `tenant_account_id` and
`spine_network_id` to existing tenant-scoped rows without rewriting legacy
data. `040_scope_global_events_provenance_and_evidence.sql` applies the same
envelope to the generic event, provenance and evidence logs that predate the
tenant-scoped model.

`041_app_category_entity_domain_classification.sql` adds the versioned
classification registries and entity classification record. It gives the
Projection Engine a domain filter and lifecycle routing key without turning
department into storage.

The companion D1 migration creates only rebuildable cache/staging/receipt
tables. It carries the same scope envelope but cannot become a source of
truth.

The safe cutover is:

1. create and backfill tenant account/network records;
2. attach scope rows to existing canonical entities and active connector
   bindings;
3. make Gateway/Pipeline require the complete scope envelope on new writes;
4. backfill/repair legacy rows conservatively;
5. add validated `NOT NULL`/foreign-key enforcement only after the migration
   report has no unresolved active records;
6. switch operational cache readers and writers to the new scoped cache tables;
7. prove isolation with cross-tenant, cross-account, cross-network,
   cross-connector and RBAC projection tests.

No department migration is part of this sequence.
