# Adaptive Spine Expansion and Projection Compilation Algorithm

Status: Canonical specification  
Version: 1.1.0  
Date: 2026-07-26  
Authority: IW Final Canonical Model, the Coda Connector Schema Algorithm, and `27_DECISION_AND_CONFLICT_REGISTER.md`  
Scope: How the stable Core Spine becomes progressively useful and adaptive as role, department, industry, connectors, data coverage, active context and policy change

## Purpose

Define the runtime algorithm that expands, contracts and recompiles the effective Spine available to a tenant and user. This is the missing bridge between a stable Core Spine and an adaptive Workbench.

The Spine does **not** become adaptive by creating a separate physical database schema for every role, industry or connector. It becomes adaptive by continuously calculating:

- which canonical entity types are relevant;
- which canonical and derived fields are available;
- which provider sources can populate them;
- which relationships, signals and metrics are computable;
- which capabilities have valid executable routes;
- which memory and evidence scopes are permitted;
- which templates and interaction modes should render;
- which elements are active, partial, stale, degraded or unavailable.

## Canonical Invariant

> Adaptation expands semantic availability, source coverage, intelligence and projection. It does not fork the Core Spine or perform ad hoc physical schema mutation during connector installation.

Reusable provider-neutral domain extensions may be introduced through governed, versioned platform migrations. A connector installation only binds a provider to already governed canonical contracts and extension definitions.

## Canonical Formula

```text
EFFECTIVE ADAPTIVE SPINE =
  STABLE CORE SPINE
  + DEPARTMENT / DOMAIN OVERLAY
  + INDUSTRY OVERLAY
  + ROLE OVERLAY
  + CONNECTOR CATEGORY COVERAGE
  + DISCOVERED SOURCE MAPPINGS
  + DATA AVAILABILITY AND FRESHNESS
  + ACTIVE CONTEXT
  + TENANT OVERRIDES
  + USER PREFERENCES
  + POLICY AND AUTHORITY FILTERS

PROJECTED USER WORKBENCH = COMPILE(EFFECTIVE ADAPTIVE SPINE)
```

Equivalent frozen formula:

```text
STABLE CORE SPINE + ROLE + DEPARTMENT + INDUSTRY + CONNECTOR CATEGORY
+ ACTIVE CONTEXT + POLICY = PROJECTED USER WORKBENCH
```

## Adaptation Triggers

The algorithm runs incrementally when any of these inputs change:

- onboarding completes or tenant configuration changes;
- a user joins, changes role, changes department or changes workspace;
- the tenant industry or a governed industry overlay changes;
- a connector is installed, re-authorized, upgraded, paused, degraded, revoked or removed;
- provider discovery identifies a new object, field, event, tool or resource;
- a source mapping or source-priority rule changes;
- data hydration makes a field or relationship available for the first time;
- freshness falls outside policy thresholds;
- a signal detector, metric definition, score dimension or capability version changes;
- a permission, policy, delegation or governance posture changes;
- active entity, objective, work item, time window or user preference changes;
- a memory or knowledge item is promoted, superseded or access-restricted;
- reconciliation confirms or contradicts an expected provider outcome.

## Required Inputs

| Input                                                   | Function                                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Tenant and workspace binding                            | Establish isolation, configuration and projection target.                                  |
| User, membership, role and department                   | Determine scope, workflow density, actions and governance posture.                         |
| Industry and domain overlays                            | Add vocabulary, relevant fields, metrics, validation, templates and policy constraints.    |
| Connector manifest and category                         | Classify provider behaviour independently of provider name.                                |
| Discovered objects, fields, events, tools and resources | Describe what the provider can currently supply or execute.                                |
| Canonical mapping registry                              | Bind provider paths to canonical entity, relationship and field contracts.                 |
| Source priority and conflict policy                     | Resolve competing providers without losing provenance.                                     |
| Connection health and freshness                         | Determine whether data and capability routes are active, stale, degraded or unavailable.   |
| Capability registry and route dependencies              | Determine executable actions for the current entity and context.                           |
| Signal, metric and score definitions                    | Determine which intelligence can be computed from available evidence.                      |
| Active context bundle                                   | Focus the projection on the current entity, goal, work item, time window and evidence set. |
| Tenant override, user preference and policy             | Apply local configuration only after platform defaults and availability are resolved.      |

## The Canonical Adaptive Algorithm

### Stage 0 — Detect and Scope the Change

Input: onboarding, identity, connector, mapping, data, policy, context or reconciliation event.  
Output: an affected-set containing tenants, workspaces, users, entity types, entities, fields, detectors, capabilities, projections and indexes.

The compiler must invalidate only the affected dependency graph. A connector-health change must not rebuild unrelated departments or tenants.

### Stage 1 — Bind Identity, Tenant, Workspace and Authority

Resolve:

- tenant and workspace;
- user and membership;
- effective role and department;
- delegated authority and consent;
- classification and visibility policy;
- tenant configuration and entitlement.

Failure at this stage blocks activation. No projection or connector route may be compiled without an explicit authority context.

### Stage 2 — Classify Connector Category

Resolve exactly one primary connector category and zero or more secondary categories.

The category is the type contract. Provider name affects credentials, API shape and provenance; category affects canonical mappings, signal families, score dimensions, capability families and projection hints.

Examples:

- Salesforce and HubSpot → CRM
- Zendesk and Freshdesk → Support
- Gmail and Slack → Communication, with provider-specific channel types
- Stripe and NetSuite → Finance / Billing
- Mixpanel and Amplitude → Product Telemetry
- GitHub and Linear → Project / Engineering
- Google Drive and Notion → Document / Knowledge

### Stage 3 — Discover Provider Schema, Events, Tools and Resources

Integration Manager discovers:

- objects and record types;
- fields, types and constraints;
- event/webhook topics;
- read/write operations;
- MCP tools, resources and prompts;
- pagination, cursor and rate-limit behaviour;
- provider account, region and scope boundaries.

Discovery produces provider metadata only. It does not modify canonical truth.

### Stage 4 — Resolve Semantic and Domain Extension Bundles

This is the current canonical replacement for the historical “Module Activator.”

A bundle can declare:

- canonical entity and relationship types it can populate;
- provider-neutral extension fields already approved by the platform;
- derived-field definitions;
- document and communication classes;
- extraction and normalization rules;
- signal detectors and evidence requirements;
- metric and score dependencies;
- capability families and route requirements;
- projection fields, templates, labels and view hints;
- governance and classification requirements.

Activation is idempotent and versioned. Reinstalling a connector of the same category reuses the bundle and adds a source binding.

### Stage 5 — Register Canonical Mappings and Source Bindings

This is the current canonical replacement for the historical physical “Schema Writer.”

For every discovered provider field or object:

1. match it to an existing canonical entity, relationship or field;
2. bind it to a governed domain extension where one exists;
3. otherwise mark it `unmapped` and route it to mapping review;
4. record transformation, type conversion, unit and enum rules;
5. register source ID, observed time, provider path and source priority;
6. declare read/write direction and conflict policy;
7. version the mapping and emit a mapping change event.

No `ALTER TABLE` is executed as a normal installation side effect.

### Stage 6 — Validate and Activate Flow D Bindings

Write or update platform-control state:

- connector and connection;
- credential reference;
- consent and scopes;
- mapping version;
- webhook and poll subscriptions;
- capability-route availability;
- health and freshness policy;
- schema/contract compatibility state;
- affected projection and index dependencies.

Flow D binds the connector to the tenant. It does not absorb business records.

### Stage 7 — Activate Flow A, B and C Routes

Based on the category bundle and mappings:

- Flow A routes structured records to deterministic normalization;
- Flow B routes messages, documents and attachments to raw preservation, parsing, chunking and evidence linkage;
- Flow C routes AI output and cognitive material to Triage as candidates and proposals;
- Flow D routes installation, health, mapping and policy state to platform-control writers.

Each route declares idempotency, retry, dead-letter, retention and evidence requirements.

### Stage 8 — Hydrate Through Loader Runtime

The Loader Runtime performs bootstrap and continuous hydration:

```text
Provider Input
→ Gateway / TenantGate
→ Loader Runtime
→ Flow Router
→ Deterministic Normalizer or Governed Triage
→ Governed Spine Writer
→ Core Spine
```

Hydration adds records, relationships, evidence, field values and timeline events to the stable Spine. It does not create a role-specific database.

### Stage 9 — Calculate the Availability Graph

For each canonical element, calculate an explicit availability state:

```text
unavailable → discoverable → mapped → hydrating → active
active → stale → degraded → unavailable
active → superseded
```

The availability graph covers:

- entity types;
- entity instances;
- fields and relationships;
- document/evidence classes;
- signal detectors;
- metrics and score dimensions;
- capabilities and execution routes;
- templates and views;
- memory and knowledge scopes.

Availability is a first-class contract, not inferred from `NULL` values.

### Stage 10 — Activate Signals, Metrics and Composite Scores

A signal or metric becomes active only when its data and evidence dependencies are satisfied.

For composite scores:

- inactive dimensions are excluded;
- active dimensions are normalized to 100 per cent of effective weight;
- source coverage and freshness are disclosed;
- no missing dimension is treated as zero unless the metric explicitly defines that behaviour;
- competing providers for one dimension are combined according to the metric definition and source policy, never double-counted accidentally.

Example:

```text
Configured weights:
usage 35 | engagement 25 | support 20 | financial 20

Available dimensions:
engagement + support

Effective weights:
engagement 55.56 | support 44.44
```

### Stage 11 — Register and Resolve Capabilities

Capability Fabric evaluates each provider-neutral capability against:

- entity type and current state;
- required canonical inputs;
- available and healthy connector routes;
- user scopes and delegated authority;
- tenant policy and risk posture;
- approval requirements;
- data freshness and evidence requirements;
- supported synchronization posture.

A capability can be:

- available;
- available with approval;
- read-only;
- degraded with fallback route;
- unavailable because a dependency is missing;
- hidden because policy forbids disclosure.

### Stage 12 — Invalidate Hot State and Projection Dependencies

Invalidate only affected:

- Redis/KV entity and projection keys;
- availability graph caches;
- metric and score caches;
- capability-resolution caches;
- active-context bundles;
- query plans and materialized read models.

Rebuild is lazy or event-driven according to latency requirements. Canonical state remains unaffected.

### Stage 13 — Refresh Retrieval and Semantic Indexes

Queue indexing and re-embedding for affected:

- entity profiles;
- contact and stakeholder profiles;
- documents and conversation chunks;
- signal and proposal evidence;
- knowledge and playbooks;
- task and work-item similarity;
- industry and department retrieval namespaces.

Indexes are derived and versioned. They can be rebuilt from owned records and source references.

### Stage 14 — Compile the Projection

The Projection Engine is the sole compiler. It resolves in this order:

```text
1. Global base
2. Department / domain overlay
3. Industry overlay
4. Role overlay
5. Connector and data availability
6. Tenant override
7. User preference
8. Active context
9. Governance and visibility filter
10. Compiled Workbench contract
```

The result determines:

- navigation and sections;
- entity types and record scope;
- tuples/fields and ordering;
- labels and formats;
- relationships and timeline depth;
- filters, grouping and sort;
- KPIs, signals and score coverage;
- table, kanban, timeline, page, queue, calendar, document or canvas template;
- inline CRUD and capability actions;
- memory and knowledge scope;
- Twin context and evidence bundle;
- approval and governance indicators;
- provenance, freshness and partial-data warnings.

### Stage 15 — Rehydrate Active Context and Twin Context

The active-context bundle is rebuilt from:

- selected entity and related graph slice;
- current objective or work item;
- current projection and visible fields;
- latest timeline, signals and unresolved commitments;
- permitted knowledge and promoted memory;
- available capabilities and governance posture;
- evidence and freshness state.

Twin receives this context only when invoked or when an approved proactive signal must be surfaced. A connector installation does not automatically authorize organizational memory. New learned context follows Triage and promotion policy.

### Stage 16 — Rehydrate the Workbench Incrementally

The Experience receives a versioned projection response and applies an incremental change:

- add newly available columns, sections or actions;
- show hydration progress for partial areas;
- mark stale or degraded sources visibly;
- remove unavailable actions immediately;
- preserve user layout and filters where compatible;
- never treat hidden fields as deleted data;
- show provenance and source coverage for adaptive elements.

### Stage 17 — Contract, Degrade and Reconcile Continuously

When a connector is paused, revoked, unhealthy or removed:

- stop new ingestion from that source;
- disable or reroute dependent capabilities;
- mark source-bound fields stale according to freshness policy;
- keep canonical records, provenance and timeline history;
- deactivate dependent detectors or expose reduced coverage;
- recalculate scores without unavailable dimensions;
- invalidate and recompile affected projections;
- apply retention or legal-deletion policy separately;
- reconcile any in-flight execution before closure.

Connector removal does not drop canonical fields or silently erase historical truth.

## Eligibility Rules

### Entity Eligibility

An entity type appears when:

```text
entity_type_allowed_by_domain
AND role_scope_allows_entity
AND policy_allows_visibility
AND (canonical_records_exist OR template_allows_empty_creation)
```

### Field Eligibility

A field appears when:

```text
field_defined_in_core_or_governed_extension
AND relevant_to_department_industry_role
AND mapped_or_derived_or_user_enterable
AND source_state_satisfies_projection_policy
AND user_is_authorized
```

### Capability Eligibility

A capability appears when:

```text
capability_registered
AND entity_state_is_compatible
AND required_inputs_are_available
AND at_least_one_execution_route_is_healthy
AND user_scopes_and_delegation_are_sufficient
AND governance_policy_allows_disclosure
```

### Signal Eligibility

A signal detector runs when:

```text
detector_registered
AND required_sources_or_fields_are_active
AND evidence_threshold_can_be_satisfied
AND classification_policy_allows_processing
```

### Metric Eligibility

A metric is computable when every mandatory dependency is available. Optional dimensions are excluded and remaining weights are normalized. The projection must disclose effective coverage.

## Multi-Connector Collision and Source Authority

When multiple connectors populate the same canonical field or dimension:

- fields are not duplicated merely because providers differ;
- each observation retains provider, record ID, timestamp and mapping version;
- source priority applies only where tenant policy designates an authoritative source;
- pinned or human-approved values cannot be silently overwritten;
- unresolved conflicts remain visible and generate a conflict record;
- duplicate signals are merged using detector identity, canonical subject, severity and a configurable time window;
- score dimensions follow their declared aggregation rule rather than summing provider values;
- connector removal marks that source inactive but preserves history and competing-source evidence.

## Historical Coda Algorithm to Current Canonical Translation

| Historical stage          | Current canonical stage                           | Decision                                                                                                                    |
| ------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Category Resolver         | Connector Category Classifier                     | Retained. Category remains the type/routing contract.                                                                       |
| Module Activator          | Semantic and Domain Extension Resolver            | Retained with provider-neutral, versioned bundles.                                                                          |
| Schema Writer             | Mapping and Extension Registry Writer             | Physical install-time mutation is superseded. Register mappings, derived fields, dependencies and projection hints instead. |
| Source Registry           | Canonical Source Binding Registry                 | Retained and strengthened with field-level provenance, priority and conflict policy.                                        |
| Pipeline Activator        | Flow Route and Loader Activation                  | Retained; Loader Runtime is the sole outer ingestion/write runtime.                                                         |
| Signal Activator          | Signal, Metric and Evidence Dependency Activation | Retained with explicit dependency and coverage checks.                                                                      |
| Health Score Recalibrator | Composite Metric Coverage Recalculator            | Retained; inactive dimensions are excluded and weights normalized.                                                          |
| Redis Invalidator         | Hot-State and Dependency Cache Invalidator        | Retained as derived-state invalidation.                                                                                     |
| Vector Re-embedder        | Retrieval Index Refresh                           | Retained and provider-neutral.                                                                                              |
| View Updater              | Projection Compiler                               | Retained; Projection Engine is the sole Workbench composer.                                                                 |
| Twin Context Updater      | Active Context and Twin Context Rehydrator        | Retained, but new organizational memory requires Triage/governance.                                                         |

## Deterministic Pseudocode

```text
function adapt(change):
  affected = dependencyGraph.scope(change)
  authority = oneAuth.resolve(change.tenant, change.workspace, change.user)
  assert authority.valid

  connectorClass = classify(change.connectorManifest)
  discovery = integrationManager.discover(change.connection)
  bundles = extensionRegistry.resolve(connectorClass, authority.tenantConfig)
  mappings = mappingRegistry.bind(discovery, bundles, authority.policy)
  flowD = bindingValidator.activate(change.connection, mappings, authority)

  loaderRoutes = flowRouter.compile(flowD, mappings)
  hydration = loaderRuntime.hydrate(loaderRoutes)

  availability = availabilityGraph.recalculate(affected, hydration, freshnessPolicy)
  intelligence = intelligenceRegistry.recalculate(availability)
  capabilities = capabilityFabric.resolve(availability, authority, activeContext)

  cache.invalidate(affected)
  retrievalIndex.refresh(affected)

  projection = projectionEngine.compile(
    base,
    departmentOverlay,
    industryOverlay,
    roleOverlay,
    availability,
    tenantOverride,
    userPreference,
    activeContext,
    governanceFilter
  )

  context = continuityContext.rehydrate(projection, capabilities, intelligence)
  return workbench.rehydrate(projection, context)
```

## Worked Examples

### Example A — Sales, SaaS, CRM Only

A Sales AE in a SaaS tenant connects HubSpot.

The adaptive result includes accounts, contacts, leads and opportunities; CRM stage, value, owner and activity fields; pipeline and stage-stall signals; stage-update and log-activity capabilities; Sales density and terminology; no product-adoption score because telemetry coverage is absent.

### Example B — Add Product Telemetry

The same tenant connects Amplitude.

No new Sales database is created. Product-event mappings and telemetry routes activate; adoption and usage fields become available; usage-drop detectors activate; account profiles re-embed; health or expansion metrics recalculate with disclosed coverage; Sales and CS projections gain relevant usage fields while Finance remains largely unchanged.

### Example C — Same Connectors, Healthcare CS Role

A Customer Success Manager in a healthcare tenant uses CRM and support connectors.

The same canonical account and ticket records are projected with healthcare contract/BAA, compliance and SLA overlays; sensitive fields receive stricter policy; support and renewal signals become primary; capabilities requiring customer communication or contractual change demand approval; the physical Core Spine remains the same.

### Example D — CRM Connection Becomes Degraded

The connection health changes from active to degraded.

CRM-origin fields remain visible with stale/freshness indicators where policy permits; stage-update capabilities are removed or routed to a fallback; pipeline metrics disclose incomplete coverage; no record is deleted; caches and active context are rebuilt; recovery or re-authorization is surfaced in Integration Manager.

## Events Produced

- `AdaptiveSpineChangeDetected`
- `ConnectorCategoryResolved`
- `ProviderSchemaDiscovered`
- `ExtensionBundleResolved`
- `CanonicalMappingVersionActivated`
- `AvailabilityGraphChanged`
- `SignalCoverageChanged`
- `MetricCoverageChanged`
- `CapabilityAvailabilityChanged`
- `ProjectionCompileRequested`
- `ProjectionCompiled`
- `ActiveContextRehydrated`
- `WorkbenchRehydrated`
- `AdaptiveSpineDegraded`

## Observability

Measure:

- category/discovery/mapping duration;
- mapping coverage and unmapped-field count;
- hydration progress and record rejection rate;
- availability graph changes;
- signal and metric coverage;
- effective score weights;
- capability route availability;
- cache invalidation and projection compilation latency;
- retrieval-index freshness;
- stale-source exposure;
- policy-filtered fields/actions;
- rehydration errors and user-visible partial-state duration.

## Acceptance Criteria

- Installing or removing a connector performs no ad hoc physical schema mutation.
- The same inputs and versions produce the same projection manifest and fingerprint.
- Role, department and industry alter relevance, labels, fields, metrics, templates and authority without changing canonical entity identity.
- A connector adds fields/actions/signals only after mappings, source readiness and policy dependencies are satisfied.
- Unmapped provider fields remain quarantined from canonical projections.
- Multiple connectors do not duplicate canonical fields or double-count metric dimensions.
- Composite metrics expose active dimensions, effective weights and freshness.
- A degraded connector removes unsafe capabilities before a user can invoke them.
- Connector removal preserves canonical history, evidence and provenance.
- Projection recompilation is dependency-scoped and does not invalidate unrelated tenants.
- New Twin context is evidence-backed; organizational memory requires Triage and promotion.
- Every adaptive element can be traced to overlay, connector, mapping, source, policy and compiler version.
