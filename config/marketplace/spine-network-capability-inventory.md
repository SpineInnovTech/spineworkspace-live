# Spine Network MCP — Expanded Master Capability Inventory (ROADMAP)

**Provenance:** founder-supplied design document, 2026-10-10. Status:
**proposed coverage model** — the tool names below are candidate public
interfaces, not a claim that every method is implemented. The live endpoint
today serves the 29 tools in `services/mcp-connector/tool-manifest.json`; the
publish manifests list only what the endpoint honors. This document is the
expansion contract — families graduate into the live manifest only when the
governed surface actually exists.

---

You are correct. The previous 114-tool inventory was still incomplete because it was organized mainly around **services and operations**, rather than the complete **business context, authority, relationship, and execution model** of Spine Workspace.

After checking the repository's canonical architecture, I would change how we design the Spine Network MCP catalog.

**Spine Network must expose the governed business graph—not merely individual backend services.**

That includes:

- **Who:** Organizations, tenants, users, identities, roles, teams, memberships, hosts.
- **What:** Accounts, customers, opportunities, projects, goals, KPIs, Work, evidence, decisions.
- **Where:** Workspaces, hosts, connectors, providers, external accounts, execution environments.
- **Why:** Missions, objectives, priorities, business impact, contextual relationships.
- **How:** Capabilities, agents, workflows, automation, approvals, execution, reconciliation.
- **When:** Events, schedules, deadlines, changes, continuity, and operational loops.

The repository already establishes much of this model.

For example, the [Business Context Spine schema](https://github.com/SpineInnovLabs/spineworkspace-live/blob/main/docs/canonical/02-BUSINESS-CONTEXT-SPINE-6.1.md) defines eight logical layers, including identity, business entities, relationships, operational state, KPIs, Work, evidence, and derived context.

The [Unified Authentication Graph](https://github.com/SpineInnovLabs/spineworkspace-live/blob/main/docs/canonical/29-UNIFIED-AUTHENTICATION-GRAPH.md) separately defines identity, entitlements, connections, authentication bindings, and capabilities.

These distinctions must appear in the tool catalog.

# Spine Network MCP — Expanded Master Capability Inventory

**Status:** Proposed complete coverage model. The tool names below are candidate public interfaces, not a claim that every method is implemented.

## A. Identity, tenant, user, and authority bindings

| # | Capability family | Proposed tools |
|---|---|---|
| 1 | **Tenant identity** | `get_tenant_context`, `list_my_tenants`, `get_tenant_profile`, `get_tenant_activation_status` |
| 2 | **Tenant account bindings** | `get_tenant_account_binding`, `list_tenant_accounts`, `get_tenant_account_status` |
| 3 | **Workspace bindings** | `list_my_workspaces`, `get_workspace_binding`, `select_workspace`, `get_workspace_policy` |
| 4 | **User and principal bindings** | `get_my_principal`, `get_user_bindings`, `get_principal_identities`, `get_principal_status` |
| 5 | **Membership and role bindings** | `get_my_memberships`, `get_role_bindings`, `get_department_binding`, `get_effective_permissions` |
| 6 | **Identity authority and federation** | `list_identity_authorities`, `get_identity_authority_status`, `get_federation_binding`, `request_enterprise_sso` |
| 7 | **Authentication bindings** | `list_auth_bindings`, `get_auth_binding_status`, `get_auth_binding_owner`, `get_auth_binding_health` |
| 8 | **Entitlements and consent** | `get_application_entitlements`, `get_permission_grants`, `get_consent_status`, `request_additional_consent` |
| 9 | **Host bindings** | `get_host_bindings`, `get_host_identity`, `get_host_activation_status`, `request_host_connection` |
| 10 | **Connector and provider bindings** | `get_connector_bindings`, `get_connection_routes`, `get_external_account_resolution`, `get_provider_identity`, `get_connector_health` |
| 11 | **Capability bindings** | `get_capability_bindings`, `get_capability_routes`, `get_capability_authority`, `request_capability_activation` |

### Critical design point

These are not interchangeable:

```text
Verified User Principal
       │
       ├── Tenant Membership
       │     └── Workspace + Role + Permissions
       │
       ├── Identity Authority
       │     └── Okta / Auth0 / Entra / Descope
       │
       ├── Application Entitlements
       │
       ├── AuthBindings
       │     └── Credential Relationships
       │
       └── Host / Connector Bindings
             └── Connection Routes
                   └── Available Capabilities
```

The repository's authentication canon explicitly distinguishes these relationships. It also states that a single verified principal can participate in multiple tenant contexts, while credentials and routes have different ownership and cardinality.

**OneAuth establishes identity. Tenant membership and Spine governance establish authority.**

A public MCP caller must never be able to manufacture an identity or select an unauthorized tenant simply by supplying IDs.

---

## B. Business truth, goals, KPIs, and account intelligence

This is the most important missing section.

| # | Capability family | Proposed tools |
|---|---|---|
| 12 | **Organization and strategy** | `get_organization_context`, `get_business_mission`, `get_strategic_objectives`, `get_business_priorities` |
| 13 | **Business Goals** | `get_goals`, `get_goal_details`, `get_goal_hierarchy`, `get_goal_owners`, `get_goal_progress`, `propose_goal_change` |
| 14 | **KPI management** | `get_kpis`, `get_kpi_definition`, `get_kpi_timeseries`, `get_kpi_target`, `get_kpi_variance`, `get_kpi_lineage` |
| 15 | **Goal–KPI–Work relationships** | `get_goal_kpi_work_chain`, `get_goal_dependencies`, `get_kpi_linked_work`, `get_objective_impact` |
| 16 | **Account-based business truth** | `get_account_360`, `get_account_truth`, `get_account_relationships`, `get_account_health`, `get_account_timeline` |
| 17 | **Account source reconciliation** | `get_account_source_records`, `get_account_field_lineage`, `get_account_source_conflicts`, `propose_account_resolution` |
| 18 | **Account intelligence** | `get_account_risks`, `get_account_opportunities`, `get_account_commitments`, `get_account_goal_impact` |
| 19 | **People and stakeholders** | `get_people`, `get_stakeholder_relationships`, `get_entity_owners`, `get_account_contacts` |
| 20 | **Cross-domain entities** | `search_business_entities`, `get_entity_detail`, `get_entity_state`, `get_entity_history`, `get_entity_dependencies` |
| 21 | **Relationships and business graph** | `get_entity_relationships`, `get_dependency_graph`, `get_related_business_objects`, `get_relationship_evidence` |
| 22 | **Truth, provenance, and evidence** | `get_truth_lineage`, `get_source_evidence`, `get_field_provenance`, `get_truth_conflicts`, `get_data_freshness` |
| 23 | **Business signals and changes** | `get_signals`, `get_signal_details`, `get_business_deviations`, `get_change_impact`, `get_impact_summary` |

The existing 29-tool MCP contract already contains several tools in these families. They should be reused rather than duplicated.

### The missing relationship

Your system must understand:

```text
ORGANIZATION MISSION
        │
        ▼
BUSINESS OBJECTIVES
        │
        ▼
BUSINESS GOALS
        │
        ▼
KPIs / METRICS / TARGETS
        │
        ▼
ACCOUNT / CUSTOMER / BUSINESS ENTITIES
        │
        ▼
SIGNALS / RISKS / OPPORTUNITIES
        │
        ▼
WORK / RESPONSIBILITY
        │
        ▼
DECISIONS / ACTIONS
        │
        ▼
VERIFIED BUSINESS OUTCOMES
        │
        ▼
KPI PROGRESS + GOAL IMPACT
```

This is consistent with the repository's existing [Objective Chain Resolver](https://github.com/SpineInnovLabs/spineworkspace-live/blob/main/packages/projection-engine/src/resolvers/objective-chain-resolver.ts).

A tool such as `get_goal_kpi_work_chain` should provide a governed view of persisted relationships. It must not fabricate links when a goal or KPI is missing.

### Account truth also needs careful separation

There are actually three different kinds of *accounts* involved:

| Account type | Meaning |
|---|---|
| Tenant account | Organizational account within Spine Workspace |
| External provider account | A GitHub, Salesforce, Microsoft, or other provider identity/account |
| Business account | A customer or company represented in canonical business context |

These must not be conflated.

For example, Salesforce and HubSpot may represent the same business customer. Spine Fabric should retain their source records, identify the canonical customer, record field provenance and conflicts, and compose one permitted customer view.

That is fundamentally different from deciding which Salesforce OAuth connection belongs to a user.

---

## C. Ingestion, source discovery, normalization, and synchronization

| # | Capability family | Proposed tools |
|---|---|---|
| 24 | **Source discovery** | `discover_source_objects`, `discover_source_schema`, `discover_source_events`, `discover_source_capabilities` |
| 25 | **Ingestion** | `request_ingestion`, `get_ingestion_status`, `get_ingestion_history`, `get_ingestion_receipt` |
| 26 | **Source fetching** | `fetch_source_record`, `fetch_source_related`, `fetch_source_changes`, `request_source_enrichment` |
| 27 | **Schema and mappings** | `get_schema_mappings`, `get_field_mapping`, `get_entity_mapping`, `get_mapping_conflicts`, `propose_mapping_change` |
| 28 | **Normalization** | `get_normalization_status`, `get_normalization_evidence`, `get_unresolved_records` |
| 29 | **Entity resolution** | `get_entity_resolution`, `get_duplicate_candidates`, `propose_entity_merge`, `get_resolution_evidence` |
| 30 | **Source synchronization** | `get_sync_status`, `request_source_refresh`, `get_sync_history`, `get_sync_failures` |
| 31 | **Outbound writeback** | `prepare_source_writeback`, `get_outbound_sync_status`, `get_source_readback`, `get_writeback_evidence` |

The underlying services should continue handling raw ingestion, normalization, canonical writes, and provider calls.

The MCP layer exposes **governed requests and observable outcomes**, not unrestricted pipeline controls.

---

## D. Context Fetcher, Context Assembly, and intelligence

| # | Capability family | Proposed tools |
|---|---|---|
| 32 | **Context fetching** | `request_context_fetch`, `get_context_fetch_status`, `get_context_sources` |
| 33 | **Context Assembly** | `assemble_active_context`, `get_context_bundle`, `get_context_assembly_trace` |
| 34 | **Business-context resolution** | `get_business_context`, `get_context_depth`, `get_context_relevance`, `get_context_gaps` |
| 35 | **Truth–Context linking** | `get_truth_context_lineage`, `get_context_conflicts`, `get_context_evidence` |
| 36 | **Intelligence linking** | `get_intelligence_links`, `get_signal_correlations`, `get_business_impact_links`, `propose_intelligence_link` |
| 37 | **Intelligence assessment** | `get_risk_assessment`, `get_opportunity_assessment`, `get_impact_assessment`, `get_assessment_evidence` |
| 38 | **Knowledge and retrieval** | `search_knowledge`, `get_relevant_knowledge`, `get_knowledge_sources`, `get_knowledge_provenance` |
| 39 | **Memory and promotion** | `search_memory`, `get_permitted_memory`, `propose_memory`, `get_memory_candidates`, `get_memory_lineage` |

This gives Spine Network the ability to answer not just:

> What do we know?

But also:

> Why does this matter to this account, goal, role, and ongoing work—and which evidence supports that conclusion?

---

## E. Role-based projections and Workbench delivery

This deserves its own major capability family.

The [Projection Engine ADR](https://github.com/SpineInnovLabs/spineworkspace-live/blob/main/docs/canonical/adr/ADR-2026-09-04-12-projection-engine-sole-composer.md) defines the projection formula as:

**Role × Department × Industry × Connector Category × Active Context × Policy**

The Projection Engine is the sole composer of the Shared Workbench.

| # | Capability family | Proposed tools |
|---|---|---|
| 40 | **Role-based projections** | `get_role_projection`, `get_role_projection_profile`, `get_role_capabilities` |
| 41 | **Department projections** | `get_department_projection`, `get_department_work_views`, `get_department_kpis` |
| 42 | **Industry projections** | `get_industry_projection`, `get_industry_context`, `get_industry_views` |
| 43 | **Workspace projections** | `list_available_projections`, `get_workspace_projection`, `get_projection_manifest` |
| 44 | **Canvas and views** | `get_canvas_view`, `get_view_data`, `get_view_evidence`, `get_view_capabilities` |
| 45 | **Projection freshness** | `get_projection_status`, `request_projection_refresh`, `get_projection_changes` |
| 46 | **Projection adaptation** | `get_projection_preferences`, `propose_projection_change`, `get_projection_version` |

**One Spine Fabric, many authorized projections.**

A Founder, Customer Success Manager, Finance Leader, and Operations Manager can view the same underlying account differently without creating different versions of business truth.

The MCP tool should request the appropriate projection from the existing Projection Engine—not generate a new role-based view independently.

---

## F. Work, proposals, approvals, workflows, and AI orchestration

| # | Capability family | Proposed tools |
|---|---|---|
| 47 | **Shared Work** | `get_work`, `get_work_detail`, `get_my_work_queue`, `get_work_dependencies`, `get_work_history` |
| 48 | **Work allocation** | `get_work_assignment`, `get_eligible_workers`, `propose_work_allocation`, `get_allocation_rationale` |
| 49 | **Twin** | `ask_twin`, `assign_twin`, `get_prepared_work`, `get_twin_recommendations` |
| 50 | **ADK and specialist agents** | `list_agents`, `get_agent_capabilities`, `delegate_agent_task`, `get_agent_task_status`, `get_agent_result` |
| 51 | **Proposals** | `list_proposals`, `get_proposal`, `prepare_action`, `get_proposal_evidence`, `get_proposal_status` |
| 52 | **Approvals** | `list_pending_approvals`, `get_approval_requirements`, `approve_action`, `reject_action`, `get_approval_history` |
| 53 | **Workflows** | `list_workflows`, `get_workflow_definition`, `request_workflow_run`, `get_workflow_run_status` |
| 54 | **Automations** | `list_automations`, `propose_automation`, `get_automation_status`, `get_automation_history` |
| 55 | **Schedules** | `list_schedules`, `propose_schedule`, `get_schedule_status`, `get_upcoming_runs` |
| 56 | **Operational loops** | `get_loop_state`, `request_loop_step`, `get_loop_history`, `get_next_recommended_work` |
| 57 | **Capability execution** | `get_available_actions`, `get_action_plan`, `get_execution_status`, `get_execution_receipt` |
| 58 | **Reconciliation** | `get_reconciliation_status`, `get_reconciliation_evidence`, `get_execution_divergence`, `get_verified_outcome` |
| 59 | **Continuity and handoffs** | `create_checkpoint`, `list_checkpoints`, `resume_work`, `project_context`, `handoff_work`, `get_handoff_status` |

The same action path must apply whether a person, Twin, workflow, or external agent initiated the work.

```text
WORK / GOAL / BUSINESS SIGNAL
             │
             ▼
       CAPABILITY INTENT
             │
             ▼
      CAPABILITY RESOLVER
             │
             ▼
     CONNECTION BINDING
             │
             ▼
          GOVERNANCE
             │
             ▼
       APPROVAL IF NEEDED
             │
             ▼
           HERMES
             │
             ▼
        SOURCE EXECUTION
             │
             ▼
         SOURCE READBACK
             │
             ▼
        RECONCILIATION
             │
             ▼
       VERIFIED OUTCOME
             │
             ▼
    SPINE FABRIC + CONTINUITY
```

---

## G. Additional enterprise and platform capabilities

There are also important cross-cutting areas that the earlier lists overlooked.

| # | Capability family | Proposed tools |
|---|---|---|
| 60 | **Governance policies** | `get_applicable_policies`, `get_action_risk`, `get_required_authority`, `get_policy_decision` |
| 61 | **Audit and traceability** | `get_audit_trail`, `get_action_trace`, `get_correlation_chain`, `get_change_history` |
| 62 | **Security and access reviews** | `get_access_review_status`, `get_permission_exceptions`, `get_connection_risk` |
| 63 | **Runtime health** | `get_service_health`, `get_pipeline_health`, `get_capability_health`, `get_runtime_status` |
| 64 | **Observability** | `get_execution_metrics`, `get_pipeline_metrics`, `get_error_summary`, `get_operational_alerts` |
| 65 | **Marketplace activation** | `get_marketplace_installation`, `get_installation_status`, `get_available_integrations`, `request_integration_activation` |
| 66 | **Configuration and manifests** | `get_effective_configuration`, `get_manifest_version`, `get_configuration_binding`, `get_configuration_drift` |
| 67 | **Notifications and communications** | `get_notifications`, `get_communication_context`, `prepare_communication`, `get_delivery_status` |
| 68 | **Documents and evidence artifacts** | `search_documents`, `get_document_context`, `get_artifact_metadata`, `get_document_lineage` |
| 69 | **Service limits and usage** | `get_usage_summary`, `get_capability_limits`, `get_entitlement_status` |

These are **69 capability families**, not 69 additional tools.

Several contain operations already included in the original 29. Others represent future extensions or existing internal services that need an authorized public contract.

## The actual Spine Network model

The useful structure is now:

```text
                     SPINE NETWORK
                    ONE MCP / PLUGIN
                           │
                           ▼
                        ONEAUTH
                           │
                           ▼
                  AUTHORITY GRAPH
           Tenant / User / Role / Workspace
           Auth / Host / Connector / Capability
                           │
                           ▼
                 CONNECTED ECOSYSTEM
                           │
                           ▼
                     DATA INGESTION
                           │
                           ▼
                CANONICAL BUSINESS TRUTH
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
        BUSINESS GRAPH              CONTEXT GRAPH
    Mission / Goals / KPIs       Knowledge / Evidence
    Accounts / Relationships     Memory / Continuity
    Work / Signals / Risks       Intelligence / Changes
             │                           │
             └─────────────┬─────────────┘
                           ▼
                    CONTEXT ASSEMBLY
                           │
                           ▼
                    PROJECTION ENGINE
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
         HUMAN WORKBENCH           AI WORKBENCH
              │                         │
              └────────────┬────────────┘
                           ▼
                     SHARED WORK
                           │
                           ▼
                 CAPABILITY RESOLUTION
                           │
                           ▼
                 GOVERNANCE / APPROVAL
                           │
                           ▼
                 HERMES / EXECUTION
                           │
                           ▼
                 SOURCE READBACK / SYNC
                           │
                           ▼
                     RECONCILIATION
                           │
                           ▼
                  VERIFIED BUSINESS IMPACT
                           │
                           ▼
               GOALS / KPIs / WORK UPDATED
                           │
                           └──────► NEXT LOOP
```

## What I would change about the tool-count approach

I would **retire the provisional 114-tool number** as a design target.

The full Spine Workspace model is broader than that fixed inventory, and the correct number depends on how public operations are consolidated.

For example, we do not necessarily need separate `get_sales_account`, `get_finance_account`, and `get_success_account` tools. A single authorized account-truth contract can support multiple role projections.

Likewise, each internal service does not require a dedicated MCP tool.

I recommend managing the catalog using four classifications:

| Classification | Meaning |
|---|---|
| **Existing public tool** | One of the 29 ratified MCP operations |
| **Public extension** | New governed semantic contract required by Spine Network |
| **Internal capability** | Existing backend operation invoked behind a public tool |
| **Dynamic domain capability** | Authorized capability discovered from a tenant, role, connector, host, or industry |

Every candidate should be mapped to its existing code owner, authority requirements, input/output schema, implementation status, and proof requirements before it is ratified.

This allows Spine Network to support potentially hundreds of contextual capabilities **without forcing hundreds of tools into every AI host's visible catalog**.

## Final architectural recommendation

I would define **Spine Network as five interconnected graphs exposed through one governed MCP interface**:

| Graph | What it represents |
|---|---|
| **1. Authority Graph** | Tenant, identity, user, role, workspace, entitlements, and bindings |
| **2. Business Truth Graph** | Organizations, accounts, people, goals, KPIs, entities, relationships, and evidence |
| **3. Context & Intelligence Graph** | Context assembly, memory, signals, intelligence, relevance, and projections |
| **4. Work & Capability Graph** | Work, responsibilities, workflows, automations, schedules, Twin, ADK, and capabilities |
| **5. Execution & Continuity Graph** | Governance, approvals, execution, readback, reconciliation, outcomes, and cross-host continuity |

These are **logical views of the existing Spine Fabric and runtime contracts**, not five new databases or independent sources of truth.

My conclusion is that your concern is valid: simply collecting tools from existing MCP servers will never produce a complete Spine Network.

**The complete catalog must be derived from Spine Workspace's canonical business objects, their relationships, their authority bindings, and the actions permitted across their lifecycles.**

That is the design basis I would use before ratifying any further tool additions.

---

## Consolidated 150-tool catalog (2026-10-10 refinement — supersedes the family grouping above)

**Status:** candidate public contracts, not implemented claims. 29 ratified +
121 proposed = 150 working public catalog. Only the 29 are an enforced MCP
surface today (ADR-2026-09-27-02); registering any of the 121 on
`mcp.spineworkspace.com` requires a new ADR. A host receives an authorized
subset, not all 150. Aliases (`get_context_bundle`, `get_account_truth`,
per-workspace readers) are folded — not extra names.

### Already ratified (29 — live today)

Continuity: `get_my_continuity`, `get_permitted_memory`, `get_context_continuity`
Business context: `get_active_context`, `get_my_focus`, `get_context`,
`get_changes`, `get_relevant_knowledge`, `get_evidence`, `get_business_context`
Business graph: `get_related`, `get_history`, `get_entity_detail`
Work: `get_commitments`, `get_decisions`, `get_work`
Twin: `ask_twin`, `assign_twin`, `get_prepared_work`
Capabilities/Execution: `get_available_actions`, `prepare_action`,
`get_action_plan`
Governance: `approve_action`
Data fabric: `store_in_spine`
Strategy: `get_goals`, `get_kpis`
Signals: `get_signals`, `get_change_impact`, `get_impact_summary`

### Proposed additions (121 — require new ADR to register)

- Identity and authority (20): `get_tenant_context`, `list_my_tenants`,
  `get_tenant_account_binding`, `list_tenant_accounts`, `list_my_workspaces`,
  `get_workspace_binding`, `select_workspace`, `get_my_principal`,
  `get_my_memberships`, `get_role_bindings`, `get_effective_permissions`,
  `list_identity_authorities`, `request_enterprise_sso`, `list_auth_bindings`,
  `get_auth_binding_status`, `request_additional_consent`, `get_host_bindings`,
  `request_host_connection`, `get_connector_bindings`, `get_capability_bindings`
- Strategy, goals, KPIs (8): `get_organization_context`, `get_objective_hierarchy`,
  `get_goal_details`, `get_goal_kpi_work_chain`, `propose_goal_change`,
  `get_kpi_definition`, `get_kpi_timeseries`, `get_kpi_lineage`
- Accounts (10): `get_account_360`, `get_account_relationships`,
  `get_account_health`, `get_account_source_records`, `get_account_field_lineage`,
  `get_account_source_conflicts`, `propose_account_resolution`,
  `get_account_risks`, `get_account_opportunities`, `get_account_goal_impact`
- People (4): `get_people`, `get_team`, `get_account_contacts`,
  `get_stakeholder_relationships`
- Business graph (3): `search_business_entities`, `get_entity_history`,
  `get_entity_relationships`
- Truth and intelligence (9): `get_truth_lineage`, `get_field_provenance`,
  `get_truth_conflicts`, `get_truth_context_lineage`,
  `propose_truth_context_resolution`, `resolve_business_entities`,
  `get_intelligence_links`, `propose_intelligence_link`, `get_risk_assessment`
- Ingestion, source fetch, sync (11): `get_ingestion_sources`,
  `request_ingestion`, `get_ingestion_status`, `get_ingestion_receipt`,
  `fetch_source_record`, `fetch_source_changes`, `request_source_enrichment`,
  `propose_entity_merge`, `get_sync_status`, `request_source_refresh`,
  `prepare_source_writeback`
- Context fetch and assembly (5): `request_context_fetch`,
  `get_context_fetch_status`, `assemble_active_context`,
  `get_context_assembly_trace`, `get_context_gaps`
- Projections and canvas (6): `list_available_projections`, `get_projection`,
  `refresh_projection`, `get_projection_provenance`, `get_canvas_view`,
  `propose_projection_change`
- Work (4): `get_work_detail`, `get_my_work_queue`, `get_work_dependencies`,
  `propose_work_allocation`
- Twin and agents (4): `list_agents`, `delegate_agent_task`,
  `get_agent_task_status`, `delegate_capability`
- Governance (6): `list_proposals`, `get_proposal`, `list_pending_approvals`,
  `reject_action`, `get_applicable_policies`, `get_policy_decision`
- Workflows, schedules, loop (9): `list_workflows`, `request_workflow_run`,
  `get_workflow_run_status`, `propose_automation`, `list_schedules`,
  `propose_schedule`, `get_loop_state`, `request_loop_step`,
  `get_next_recommended_work`
- Execution and reconciliation (7): `get_execution_status`,
  `get_reconciliation_status`, `get_verified_outcome`, `get_source_readback`,
  `get_audit_trail`, `get_correlation_chain`, `resume_work`
- Continuity and memory (6): `create_checkpoint`, `list_checkpoints`,
  `handoff_work`, `accept_handoff`, `search_memory`, `propose_memory`
- Platform operations (9): `get_service_health`, `get_marketplace_installation`,
  `request_integration_activation`, `get_usage_summary`,
  `get_entitlement_status`, `get_notifications`, `prepare_communication`,
  `search_documents`, `get_document_lineage`

Invariants: tenant account / external provider account / business customer
account stay separate resources; the caller cannot supply a tenant id to
become that tenant; a missing goal or KPI returns no fabricated chain;
proposed links are candidates, never overwrites; approval uses the
authenticated principal, not a caller-supplied user id; loops propose the
next step, never execute past governance; writeback always rides
prepare_action/prepare_source_writeback -> Govern -> approval -> Hermes ->
readback -> reconcile. Anything beyond 150 (a Salesforce-specific action, an
industry object, a host plugin) is a dynamic capability returned by
`get_available_actions` / `get_capability_bindings`, not a 151st permanent tool.

