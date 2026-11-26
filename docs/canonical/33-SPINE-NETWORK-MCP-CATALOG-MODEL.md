# 33 — Spine Network MCP capability catalog model

**Class:** CANONICAL DESIGN — public MCP surface planning (not wire inventory)  
**Status:** PROPOSED (founder/architecture direction 2026-10-10)  
**Authority:** Subordinate to [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md), [`02-BUSINESS-CONTEXT-SPINE-6.1.md`](02-BUSINESS-CONTEXT-SPINE-6.1.md), [`29-UNIFIED-AUTHENTICATION-GRAPH.md`](29-UNIFIED-AUTHENTICATION-GRAPH.md), [`adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md`](adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md).  
**Enforced public surface today:** **29 ratified semantic tools** (`scripts/validate/check-architecture-boundaries.mjs` R9). Names in this document are **candidate contracts** until ratified.

## Purpose

Spine Network must expose the **governed business graph** — who, what, where, why, how, and when — not a flat inventory of backend services or operations endpoints.

| Dimension | Catalog must cover |
| --------- | ------------------ |
| **Who** | Organizations, tenants, users, identities, roles, teams, memberships, hosts |
| **What** | Accounts, customers, opportunities, projects, goals, KPIs, Work, evidence, decisions |
| **Where** | Workspaces, hosts, connectors, providers, external accounts, execution environments |
| **Why** | Missions, objectives, priorities, business impact, contextual relationships |
| **How** | Capabilities, agents, workflows, automation, approvals, execution, reconciliation |
| **When** | Events, schedules, deadlines, changes, continuity, operational loops |

**Retired as a design target:** provisional **114-tool** (service-oriented) inventories. The correct public surface size emerges from **consolidated semantic contracts** and **dynamic domain capabilities**, not one tool per internal Worker.

## Five logical graphs (one governed MCP interface)

Spine Network is **five interconnected logical views** of the same Spine Fabric and runtime — not five databases or five truth planes.

| # | Graph | Represents |
| - | ----- | ------------ |
| 1 | **Authority** | Tenant, identity, user, role, workspace, entitlements, auth/host/connector/capability bindings |
| 2 | **Business truth** | Organizations, accounts, people, goals, KPIs, entities, relationships, evidence, signals |
| 3 | **Context & intelligence** | Context assembly, memory, knowledge, signals, relevance, projections |
| 4 | **Work & capability** | Work, allocation, Twin, ADK/agents, workflows, automations, schedules, capability intents |
| 5 | **Execution & continuity** | Governance, approvals, Hermes execution, readback, reconciliation, outcomes, handoffs |

```text
                     SPINE NETWORK (IW Spine Tools MCP)
                           │
                           ▼
                        ONE ACCESS
                           │
                           ▼
                  AUTHORITY GRAPH (§A)
                           │
                           ▼
                 CONNECTED ECOSYSTEM
                           │
                           ▼
              INGESTION / NORMALIZATION (§C)
                           │
                           ▼
                CANONICAL BUSINESS TRUTH (§B)
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
      BUSINESS GRAPH              CONTEXT GRAPH
   (mission→goals→KPIs)         (§D assembly)
             │                           │
             └─────────────┬─────────────┘
                           ▼
                    PROJECTION ENGINE (§E)
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
        HUMAN WORKBENCH           AI WORKBENCH
                           │
                           ▼
                    SHARED WORK (§F)
                           │
                           ▼
              CAPABILITY RESOLUTION → GOVERN → HERMES
                           │
                           ▼
              READBACK → RECONCILE → VERIFIED IMPACT (§F–G)
                           │
                           └──────► NEXT LOOP
```

**IW Continuity Bridge** (separate product interface per ADR-2026-10-08-04) covers relay/handoff surfaces in graph 5; it is not a substitute for the semantic tool catalog in graph 1–4.

## Tool classification (ratification gate)

Every candidate operation is classified before it becomes a host-visible tool:

| Classification | Meaning |
| -------------- | ------- |
| **Existing public tool** | One of the **29** ratified MCP operations (reuse; do not rename without ADR) |
| **Public extension** | New governed semantic contract required by Spine Network |
| **Internal capability** | Backend operation invoked **behind** a public tool (not exposed as its own MCP name) |
| **Dynamic domain capability** | Authorized capability discovered per tenant, role, connector, host, or industry (`CapabilityIntent` → resolver) |

Ratification requires: **code owner**, **authority requirements** (tenant R20, grants, govern class), **input/output schema**, **implementation status**, and **proof** (tests + evidence). See commit convention in `AGENTS.md`.

Hosts should see **tens** of stable semantic tools plus **discovered** capabilities — not hundreds of static tool definitions in every client manifest.

## Critical authority model (§A)

These dimensions are **not interchangeable** (`29-UNIFIED-AUTHENTICATION-GRAPH.md`):

```text
Verified User Principal
       │
       ├── Tenant Membership → Workspace + Role + Permissions
       ├── Identity Authority → Okta / Auth0 / Entra / Descope / …
       ├── Application Entitlements
       ├── AuthBindings → Credential relationships
       └── Host / Connector Bindings
             └── Connection Routes → Available capabilities
```

**One Access establishes identity. Tenant membership and Spine governance establish authority.**  
A public MCP caller must **never** manufacture identity or select an unauthorized tenant by supplying IDs.

## Business truth chain (§B)

Persisted relationships only — tools must not fabricate links when goals or KPIs are missing (`packages/projection-engine/src/resolvers/objective-chain-resolver.ts`):

```text
ORGANIZATION MISSION → OBJECTIVES → GOALS → KPIs / TARGETS
        → ACCOUNT / BUSINESS ENTITIES → SIGNALS / RISKS
        → WORK → DECISIONS / ACTIONS → VERIFIED OUTCOMES
        → KPI PROGRESS + GOAL IMPACT
```

### Three “account” types (never conflate)

| Type | Meaning |
| ---- | ------- |
| **Tenant account** | Organizational account within SpineWorkspace |
| **External provider account** | Provider identity (GitHub, Salesforce, Microsoft, …) |
| **Business account** | Customer/company in canonical business context |

Reconciliation of multiple CRM sources onto one **business customer** is a Spine Fabric problem (`get_account_source_conflicts`, field lineage) — distinct from **which OAuth binding** belongs to a user.

---

## A. Identity, tenant, user, and authority bindings

| # | Capability family | Proposed tools |
| - | ----------------- | -------------- |
| 1 | Tenant identity | `get_tenant_context`, `list_my_tenants`, `get_tenant_profile`, `get_tenant_activation_status` |
| 2 | Tenant account bindings | `get_tenant_account_binding`, `list_tenant_accounts`, `get_tenant_account_status` |
| 3 | Workspace bindings | `list_my_workspaces`, `get_workspace_binding`, `select_workspace`, `get_workspace_policy` |
| 4 | User and principal bindings | `get_my_principal`, `get_user_bindings`, `get_principal_identities`, `get_principal_status` |
| 5 | Membership and role bindings | `get_my_memberships`, `get_role_bindings`, `get_department_binding`, `get_effective_permissions` |
| 6 | Identity authority and federation | `list_identity_authorities`, `get_identity_authority_status`, `get_federation_binding`, `request_enterprise_sso` |
| 7 | Authentication bindings | `list_auth_bindings`, `get_auth_binding_status`, `get_auth_binding_owner`, `get_auth_binding_health` |
| 8 | Entitlements and consent | `get_application_entitlements`, `get_permission_grants`, `get_consent_status`, `request_additional_consent` |
| 9 | Host bindings | `get_host_bindings`, `get_host_identity`, `get_host_activation_status`, `request_host_connection` |
| 10 | Connector and provider bindings | `get_connector_bindings`, `get_connection_routes`, `get_external_account_resolution`, `get_provider_identity`, `get_connector_health` |
| 11 | Capability bindings | `get_capability_bindings`, `get_capability_routes`, `get_capability_authority`, `request_capability_activation` |

## B. Business truth, goals, KPIs, and account intelligence

| # | Capability family | Proposed tools |
| - | ----------------- | -------------- |
| 12 | Organization and strategy | `get_organization_context`, `get_business_mission`, `get_strategic_objectives`, `get_business_priorities` |
| 13 | Business goals | `get_goals`, `get_goal_details`, `get_goal_hierarchy`, `get_goal_owners`, `get_goal_progress`, `propose_goal_change` |
| 14 | KPI management | `get_kpis`, `get_kpi_definition`, `get_kpi_timeseries`, `get_kpi_target`, `get_kpi_variance`, `get_kpi_lineage` |
| 15 | Goal–KPI–Work relationships | `get_goal_kpi_work_chain`, `get_goal_dependencies`, `get_kpi_linked_work`, `get_objective_impact` |
| 16 | Account-based business truth | `get_account_360`, `get_account_truth`, `get_account_relationships`, `get_account_health`, `get_account_timeline` |
| 17 | Account source reconciliation | `get_account_source_records`, `get_account_field_lineage`, `get_account_source_conflicts`, `propose_account_resolution` |
| 18 | Account intelligence | `get_account_risks`, `get_account_opportunities`, `get_account_commitments`, `get_account_goal_impact` |
| 19 | People and stakeholders | `get_people`, `get_stakeholder_relationships`, `get_entity_owners`, `get_account_contacts` |
| 20 | Cross-domain entities | `search_business_entities`, `get_entity_detail`, `get_entity_state`, `get_entity_history`, `get_entity_dependencies` |
| 21 | Relationships and business graph | `get_entity_relationships`, `get_dependency_graph`, `get_related_business_objects`, `get_relationship_evidence` |
| 22 | Truth, provenance, and evidence | `get_truth_lineage`, `get_source_evidence`, `get_field_provenance`, `get_truth_conflicts`, `get_data_freshness` |
| 23 | Business signals and changes | `get_signals`, `get_signal_details`, `get_business_deviations`, `get_change_impact`, `get_impact_summary` |

Several families overlap the **29 ratified tools** (Work, Evidence, Goals, KPIs, Signals, BC-depth reads). **Extend via classification table** — do not duplicate under new names without mapping.

## C. Ingestion, discovery, normalization, synchronization

MCP exposes **governed requests and observable outcomes**, not unrestricted pipeline admin.

| # | Capability family | Proposed tools |
| - | ----------------- | -------------- |
| 24 | Source discovery | `discover_source_objects`, `discover_source_schema`, `discover_source_events`, `discover_source_capabilities` |
| 25 | Ingestion | `request_ingestion`, `get_ingestion_status`, `get_ingestion_history`, `get_ingestion_receipt` |
| 26 | Source fetching | `fetch_source_record`, `fetch_source_related`, `fetch_source_changes`, `request_source_enrichment` |
| 27 | Schema and mappings | `get_schema_mappings`, `get_field_mapping`, `get_entity_mapping`, `get_mapping_conflicts`, `propose_mapping_change` |
| 28 | Normalization | `get_normalization_status`, `get_normalization_evidence`, `get_unresolved_records` |
| 29 | Entity resolution | `get_entity_resolution`, `get_duplicate_candidates`, `propose_entity_merge`, `get_resolution_evidence` |
| 30 | Source synchronization | `get_sync_status`, `request_source_refresh`, `get_sync_history`, `get_sync_failures` |
| 31 | Outbound writeback | `prepare_source_writeback`, `get_outbound_sync_status`, `get_source_readback`, `get_writeback_evidence` |

## D. Context assembly and intelligence

| # | Capability family | Proposed tools |
| - | ----------------- | -------------- |
| 32 | Context fetching | `request_context_fetch`, `get_context_fetch_status`, `get_context_sources` |
| 33 | Context assembly | `assemble_active_context`, `get_context_bundle`, `get_context_assembly_trace` |
| 34 | Business-context resolution | `get_business_context`, `get_context_depth`, `get_context_relevance`, `get_context_gaps` |
| 35 | Truth–context linking | `get_truth_context_lineage`, `get_context_conflicts`, `get_context_evidence` |
| 36 | Intelligence linking | `get_intelligence_links`, `get_signal_correlations`, `get_business_impact_links`, `propose_intelligence_link` |
| 37 | Intelligence assessment | `get_risk_assessment`, `get_opportunity_assessment`, `get_impact_assessment`, `get_assessment_evidence` |
| 38 | Knowledge and retrieval | `search_knowledge`, `get_relevant_knowledge`, `get_knowledge_sources`, `get_knowledge_provenance` |
| 39 | Memory and promotion | `search_memory`, `get_permitted_memory`, `propose_memory`, `get_memory_candidates`, `get_memory_lineage` |

## E. Role-based projections and Workbench delivery

Projection formula ([`adr/ADR-2026-09-04-12-projection-engine-sole-composer.md`](adr/ADR-2026-09-04-12-projection-engine-sole-composer.md)):  
**Role × Department × Industry × Connector category × Active context × Policy**.  
MCP tools **request** projections from the Projection Engine — they do not compose role views independently.

| # | Capability family | Proposed tools |
| - | ----------------- | -------------- |
| 40 | Role-based projections | `get_role_projection`, `get_role_projection_profile`, `get_role_capabilities` |
| 41 | Department projections | `get_department_projection`, `get_department_work_views`, `get_department_kpis` |
| 42 | Industry projections | `get_industry_projection`, `get_industry_context`, `get_industry_views` |
| 43 | Workspace projections | `list_available_projections`, `get_workspace_projection`, `get_projection_manifest` |
| 44 | Canvas and views | `get_canvas_view`, `get_view_data`, `get_view_evidence`, `get_view_capabilities` |
| 45 | Projection freshness | `get_projection_status`, `request_projection_refresh`, `get_projection_changes` |
| 46 | Projection adaptation | `get_projection_preferences`, `propose_projection_change`, `get_projection_version` |

## F. Work, proposals, approvals, workflows, orchestration

Same path for human, Twin, workflow, or external agent initiators:

```text
WORK / SIGNAL → CAPABILITY INTENT → RESOLVER → BINDING → GOVERN → APPROVAL?
  → HERMES → SOURCE → READBACK → RECONCILE → SPINE + CONTINUITY
```

| # | Capability family | Proposed tools |
| - | ----------------- | -------------- |
| 47 | Shared Work | `get_work`, `get_work_detail`, `get_my_work_queue`, `get_work_dependencies`, `get_work_history` |
| 48 | Work allocation | `get_work_assignment`, `get_eligible_workers`, `propose_work_allocation`, `get_allocation_rationale` |
| 49 | Twin | `ask_twin`, `assign_twin`, `get_prepared_work`, `get_twin_recommendations` |
| 50 | ADK and specialist agents | `list_agents`, `get_agent_capabilities`, `delegate_agent_task`, `get_agent_task_status`, `get_agent_result` |
| 51 | Proposals | `list_proposals`, `get_proposal`, `prepare_action`, `get_proposal_evidence`, `get_proposal_status` |
| 52 | Approvals | `list_pending_approvals`, `get_approval_requirements`, `approve_action`, `reject_action`, `get_approval_history` |
| 53 | Workflows | `list_workflows`, `get_workflow_definition`, `request_workflow_run`, `get_workflow_run_status` |
| 54 | Automations | `list_automations`, `propose_automation`, `get_automation_status`, `get_automation_history` |
| 55 | Schedules | `list_schedules`, `propose_schedule`, `get_schedule_status`, `get_upcoming_runs` |
| 56 | Operational loops | `get_loop_state`, `request_loop_step`, `get_loop_history`, `get_next_recommended_work` |
| 57 | Capability execution | `get_available_actions`, `get_action_plan`, `get_execution_status`, `get_execution_receipt` |
| 58 | Reconciliation | `get_reconciliation_status`, `get_reconciliation_evidence`, `get_execution_divergence`, `get_verified_outcome` |
| 59 | Continuity and handoffs | `create_checkpoint`, `list_checkpoints`, `resume_work`, `project_context`, `handoff_work`, `get_handoff_status` |

## G. Enterprise and platform cross-cutting

| # | Capability family | Proposed tools |
| - | ----------------- | -------------- |
| 60 | Governance policies | `get_applicable_policies`, `get_action_risk`, `get_required_authority`, `get_policy_decision` |
| 61 | Audit and traceability | `get_audit_trail`, `get_action_trace`, `get_correlation_chain`, `get_change_history` |
| 62 | Security and access reviews | `get_access_review_status`, `get_permission_exceptions`, `get_connection_risk` |
| 63 | Runtime health | `get_service_health`, `get_pipeline_health`, `get_capability_health`, `get_runtime_status` |
| 64 | Observability | `get_execution_metrics`, `get_pipeline_metrics`, `get_error_summary`, `get_operational_alerts` |
| 65 | Marketplace activation | `get_marketplace_installation`, `get_installation_status`, `get_available_integrations`, `request_integration_activation` |
| 66 | Configuration and manifests | `get_effective_configuration`, `get_manifest_version`, `get_configuration_binding`, `get_configuration_drift` |
| 67 | Notifications and communications | `get_notifications`, `get_communication_context`, `prepare_communication`, `get_delivery_status` |
| 68 | Documents and evidence artifacts | `search_documents`, `get_document_context`, `get_artifact_metadata`, `get_document_lineage` |
| 69 | Service limits and usage | `get_usage_summary`, `get_capability_limits`, `get_entitlement_status` |

**69 rows = capability families**, not 69 additional ratified tools.

## Implementation notes

- **Consolidation:** Prefer one authorized `get_account_truth` (or `get_account_360`) with projection parameters over per-department duplicate tool names.
- **Writes:** `propose_*` and `request_*` tools route through governance; canonical promotion remains Pipeline-only (ADR-2026-10-08-04 invariants).
- **Registry:** Semantic capabilities remain in `packages/capability` + `config/capabilities/capability-registry.json`; MCP tool names are the **host-stable façade** over those intents.
- **Evidence artifact (future):** `docs/evidence/YYYY-MM-DD/spine-network-catalog-ratification-matrix.md` — family → owner → ratification class → proof.

## Related documents

| Document | Role |
| -------- | ---- |
| [`02-BUSINESS-CONTEXT-SPINE-6.1.md`](02-BUSINESS-CONTEXT-SPINE-6.1.md) | Eight logical spine layers |
| [`29-UNIFIED-AUTHENTICATION-GRAPH.md`](29-UNIFIED-AUTHENTICATION-GRAPH.md) | Authority dimensions |
| [`28-PROVIDER-EXTERNAL-ACCOUNT-RESOLUTION.md`](28-PROVIDER-EXTERNAL-ACCOUNT-RESOLUTION.md) | Provider vs business account |
| [`09-CAPABILITY-FABRIC-AND-ADK.md`](09-CAPABILITY-FABRIC-AND-ADK.md) | Resolver and ADK |
| [`docs/canon/HOST_DISTRIBUTION_MODEL.md`](../canon/HOST_DISTRIBUTION_MODEL.md) | Marketplace entry |
| `config/capabilities/mcp-global.json` | MCP registry (L1) |
