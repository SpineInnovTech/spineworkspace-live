> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `ce096e7852d3dda5`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# IntegrateWise — Frontend, Backend, Memory and Canonical Schema Map

**Canonical update:** 2026-07-27  
**Status:** Target logical schema and projection ownership model. Physical migrations must be reconciled against the active codebase before deployment.

## 1. Governing mapping rule

A frontend surface does **not** map one-to-one to one physical table.

```text
Frontend surface
→ versioned projection contract
→ Platform/Gateway API
→ Projection Engine
→ one or more canonical tables and derived stores
→ command/capability contract
→ Governance
→ governed writer/execution
→ event, verification and re-projection
```

The frontend never reads or writes the tables below directly. Table names describe backend ownership and migration targets.

## 2. Standard backend envelope

All tenant-owned relational tables use these fields unless a table is explicitly global or append-only:

| Field | Type | Rule |
|---|---|---|
| `id` | UUID/ULID | Primary identifier |
| `tenant_id` | UUID | Required tenant boundary |
| `workspace_id` | UUID nullable | Operational scope; null only for organization/global records |
| `version` | BIGINT | Optimistic concurrency and history linkage |
| `status` | TEXT/ENUM | Explicit lifecycle state |
| `created_at` | TIMESTAMPTZ | Immutable creation time |
| `created_by` | UUID/service identity | Actor attribution |
| `updated_at` | TIMESTAMPTZ | Latest accepted mutation time |
| `updated_by` | UUID/service identity | Actor attribution |
| `trace_id` | TEXT nullable | End-to-end trace linkage |
| `correlation_id` | TEXT nullable | Business request linkage |
| `metadata` | JSONB | Sparse, non-canonical extension metadata only |

Rules:

- canonical fields should be typed columns;
- additive domain/connector attributes may live in versioned `data_jsonb` under a registered schema module;
- secrets are never stored in these tables, only vault references;
- append-only event/audit/version tables do not update rows; corrections create new rows;
- every tenant query is tenant-bound and policy-filtered.

## 3. Identity, tenancy and authorization schema

| Table | Purpose | Key columns | Writer | Main readers |
|---|---|---|---|---|
| `spine_organizations` | Legal/admin tenant boundary | `organization_id`, `name`, `slug`, `plan_id`, `status` | Tenant service | Bootstrap, Admin |
| `spine_workspaces` | Operational context boundary | `workspace_id`, `organization_id`, `name`, `workspace_type`, `config_version` | Tenant service | Bootstrap, Projection |
| `spine_users` | Stable actor profile | `user_id`, `identity_subject`, `display_name`, `email_hash`, `status` | Identity service | Bootstrap, Projection, Audit |
| `spine_memberships` | User-to-org/workspace membership | `membership_id`, `user_id`, `organization_id`, `workspace_id`, `status` | Identity/Admin | Authorization |
| `spine_roles` | Role definitions | `role_id`, `key`, `name`, `scope`, `system_role` | Authorization/Admin | Projection, Governance |
| `spine_permissions` | Atomic permissions | `permission_id`, `resource`, `action`, `conditions_jsonb` | Authorization/Admin | Governance |
| `spine_role_bindings` | Assign roles to actors | `binding_id`, `principal_type`, `principal_id`, `role_id`, `scope_id` | Authorization/Admin | Gateway, Projection, Governance |
| `spine_consent_grants` | Versioned user/provider consent | `grant_id`, `actor_id`, `connection_id`, `scopes_jsonb`, `expires_at`, `revoked_at` | Identity/Integration | Gateway, Governance |
| `spine_api_key_refs` | Non-secret API key metadata | `key_ref_id`, `principal_id`, `vault_ref`, `scope_jsonb`, `last_used_at` | Identity/Admin | Gateway |

## 4. Configuration, activation and entitlement schema

| Table | Purpose | Key columns |
|---|---|---|
| `platform_config_layers` | Platform/environment/org/tenant/workspace/user configuration overlays | `layer_id`, `scope_type`, `scope_id`, `config_key`, `config_jsonb`, `version`, `effective_from` |
| `platform_compiled_configs` | Cached effective configuration | `compiled_config_id`, `workspace_id`, `user_id`, `source_versions_jsonb`, `config_jsonb`, `expires_at` |
| `platform_feature_flags` | Controlled feature rollout | `flag_id`, `key`, `scope`, `rules_jsonb`, `enabled` |
| `platform_entitlements` | Plan and usage authority | `entitlement_id`, `subject_id`, `feature_key`, `limit_value`, `usage_period` |
| `platform_activation_runs` | Workspace Activation lifecycle | `activation_run_id`, `actor_id`, `state`, `requested_domains_jsonb`, `started_at`, `completed_at` |
| `platform_activation_steps` | Step-by-step activation evidence | `step_id`, `activation_run_id`, `step_type`, `state`, `input_ref`, `output_ref`, `error_code` |
| `platform_hydration_plans` | Instant/operational/historical hydration plan | `plan_id`, `activation_run_id`, `priority_jsonb`, `coverage_target_jsonb`, `state` |

## 5. Integration, connector and discovery schema

| Table | Purpose | Key columns |
|---|---|---|
| `spine_connector_catalog` | Global connector catalog | `connector_id`, `key`, `category`, `auth_type`, `supported_entities_jsonb`, `event_types_jsonb`, `status` |
| `spine_connector_versions` | Versioned connector package metadata | `connector_version_id`, `connector_id`, `semantic_version`, `manifest_hash`, `compatibility_jsonb` |
| `spine_connector_installations` | Tenant installation state | `installation_id`, `connector_id`, `workspace_id`, `state`, `config_jsonb`, `installed_by` |
| `integration_connections` | Provider connection relationship | `connection_id`, `connector_id`, `workspace_id`, `external_account_ref`, `credential_vault_ref`, `scope_jsonb`, `health_state` |
| `integration_connection_health` | Append-only health observations | `health_event_id`, `connection_id`, `state`, `latency_ms`, `error_code`, `observed_at` |
| `integration_provider_schemas` | Provider schema snapshots | `provider_schema_id`, `connection_id`, `object_type`, `schema_version`, `schema_jsonb`, `discovered_at` |
| `integration_schema_mappings` | Provider-to-Spine mappings | `mapping_id`, `connector_version_id`, `provider_object`, `spine_entity_type`, `field_map_jsonb`, `transform_version` |
| `integration_sync_cursors` | Delta/backfill cursor state | `cursor_id`, `connection_id`, `object_type`, `cursor_value`, `watermark_at`, `state` |
| `integration_webhook_endpoints` | Webhook registrations | `webhook_id`, `connection_id`, `provider_webhook_ref`, `event_types_jsonb`, `signing_secret_ref`, `state` |
| `discovery_runs` | Discovery execution | `discovery_run_id`, `source_type`, `source_id`, `state`, `started_at`, `completed_at` |
| `discovery_assets` | Discovered connector/MCP/API/domain assets | `asset_id`, `discovery_run_id`, `asset_type`, `external_key`, `schema_hash`, `payload_jsonb`, `verification_state` |
| `discovery_capability_candidates` | Candidate normalized capabilities | `candidate_id`, `asset_id`, `intent_key`, `input_schema_jsonb`, `output_schema_jsonb`, `confidence`, `review_state` |
| `discovery_domain_manifests` | Domain app registration | `manifest_id`, `package_key`, `version`, `base_spine_requirement`, `manifest_jsonb`, `validation_state` |

## 6. Mandatory Base Spine schema

### 6.1 Canonical entities and versions

| Table | Purpose | Key columns and constraints |
|---|---|---|
| `spine_entities` | Current canonical entity envelope | `entity_id`, `entity_type`, `canonical_key`, `name`, `lifecycle_state`, `owner_id`, `schema_module_id`, `data_jsonb`, `source_class`, `confidence`, `version`; unique `(tenant_id, workspace_id, entity_type, canonical_key)` |
| `spine_entity_versions` | Immutable entity snapshots/diffs | `entity_version_id`, `entity_id`, `version`, `payload_jsonb`, `change_type`, `event_id`, `changed_by`, `change_reason`; unique `(entity_id, version)` |
| `spine_external_identities` | Provider IDs resolved to canonical entities | `external_identity_id`, `entity_id`, `connection_id`, `provider_object_type`, `external_id`, `sync_state`; unique `(connection_id, provider_object_type, external_id)` |
| `spine_relationships` | Temporal relationship graph | `relationship_id`, `from_entity_id`, `relationship_type`, `to_entity_id`, `attributes_jsonb`, `valid_from`, `valid_to`, `confidence` |
| `spine_relationship_versions` | Relationship history | `relationship_version_id`, `relationship_id`, `version`, `payload_jsonb`, `event_id` |
| `spine_provenance` | Source and derivation lineage | `provenance_id`, `subject_type`, `subject_id`, `source_type`, `source_id`, `source_field`, `observed_at`, `transform_version`, `evidence_hash` |
| `spine_evidence_links` | Link entities/events/decisions to evidence | `evidence_link_id`, `subject_type`, `subject_id`, `evidence_type`, `evidence_id`, `relation`, `weight` |

### 6.2 Schema and lifecycle registry

| Table | Purpose | Key columns |
|---|---|---|
| `spine_schema_modules` | Base and additive schema modules | `schema_module_id`, `key`, `category`, `base_required`, `expansion_mode`, `owner_package`, `status` |
| `spine_schema_versions` | Immutable schema releases | `schema_version_id`, `schema_module_id`, `semantic_version`, `schema_jsonb`, `migration_ref`, `compatibility_jsonb` |
| `spine_field_definitions` | Typed canonical/additive fields | `field_definition_id`, `schema_version_id`, `entity_type`, `field_key`, `data_type`, `required`, `sensitivity`, `validation_jsonb` |
| `spine_relationship_definitions` | Allowed relationship contracts | `relationship_definition_id`, `schema_version_id`, `from_type`, `relationship_type`, `to_type`, `cardinality`, `validation_jsonb` |
| `spine_lifecycle_definitions` | Lifecycle/state-machine contracts | `lifecycle_definition_id`, `entity_type`, `key`, `version`, `initial_state`, `terminal_states_jsonb` |
| `spine_lifecycle_transitions` | Allowed transitions and guards | `transition_id`, `lifecycle_definition_id`, `from_state`, `to_state`, `guard_policy_id`, `required_capability`, `requires_approval` |
| `spine_schema_version_events` | Audit backbone for schema evolution | `schema_event_id`, `schema_module_id`, `from_version`, `to_version`, `change_class`, `actor_id`, `approved_by`, `migration_ref`, `created_at` |

### 6.3 Work and operational continuity

| Table | Purpose | Key columns |
|---|---|---|
| `spine_work_items` | Tasks, queue items and operational commitments | `work_item_id`, `work_type`, `title`, `description`, `priority`, `state`, `assignee_id`, `due_at`, `entity_id`, `source_type`, `source_id`, `sync_state` |
| `spine_work_dependencies` | Work dependency graph | `dependency_id`, `work_item_id`, `depends_on_work_item_id`, `dependency_type`, `state` |
| `spine_decisions` | Decision records and Twin proposals | `decision_id`, `entity_id`, `decision_type`, `question`, `proposal_jsonb`, `evidence_bundle_id`, `confidence`, `state`, `expires_at` |
| `spine_approvals` | Human/governance approval queue | `approval_id`, `decision_id`, `requested_by`, `approver_scope_jsonb`, `risk_level`, `requested_diff_jsonb`, `state`, `decided_by`, `decided_at` |
| `spine_notifications` | User-facing notifications | `notification_id`, `recipient_id`, `category`, `title`, `body`, `entity_id`, `read_at`, `action_schema_jsonb` |
| `spine_favorites` | User-saved references | `favorite_id`, `user_id`, `subject_type`, `subject_id`, `rank`, `created_at` |
| `spine_timeline_events` | Human-readable continuity timeline | `timeline_event_id`, `entity_id`, `event_id`, `category`, `summary`, `actor_id`, `occurred_at`, `visibility_scope` |
| `spine_calendar_events` | Canonical calendar projection source | `calendar_event_id`, `external_identity_id`, `title`, `starts_at`, `ends_at`, `participants_jsonb`, `entity_links_jsonb` |
| `spine_meetings` | Meeting operational record | `meeting_id`, `calendar_event_id`, `state`, `agenda_jsonb`, `notes_document_id`, `transcript_blob_id`, `action_items_extracted` |
| `spine_calls` | Call record | `call_id`, `external_identity_id`, `participants_jsonb`, `started_at`, `duration_seconds`, `recording_blob_id`, `transcript_document_id` |
| `spine_messages` | Canonical message/thread record | `message_id`, `thread_id`, `channel_type`, `sender_entity_id`, `recipient_refs_jsonb`, `body_ref`, `sent_at`, `external_identity_id` |
| `spine_threads` | Cross-message conversation thread | `thread_id`, `thread_type`, `subject`, `participant_refs_jsonb`, `related_entities_jsonb`, `last_activity_at` |

## 7. Projection, Workbench and auto-tuning schema

| Table | Purpose | Key columns |
|---|---|---|
| `projection_definitions` | Logical projection keys | `projection_id`, `key`, `surface_type`, `owner_domain`, `status` |
| `projection_versions` | Versioned projection contract | `projection_version_id`, `projection_id`, `semantic_version`, `contract_jsonb`, `schema_dependencies_jsonb` |
| `projection_bindings` | Role/department/industry/context routing | `binding_id`, `projection_version_id`, `role_key`, `department_key`, `industry_key`, `context_rule_jsonb`, `priority` |
| `projection_field_rules` | Field selection and transformation | `field_rule_id`, `projection_version_id`, `entity_type`, `source_path`, `output_key`, `visibility_rule_jsonb`, `format_rule_jsonb` |
| `projection_view_rules` | Table/board/page/timeline/canvas definitions | `view_rule_id`, `projection_version_id`, `view_key`, `view_type`, `grouping_jsonb`, `sort_jsonb`, `filter_jsonb` |
| `projection_capability_bindings` | Capabilities exposed in a projection | `binding_id`, `projection_version_id`, `capability_key`, `placement`, `visibility_policy_id` |
| `projection_snapshots` | Rebuildable materialized Workbench payload/cache | `snapshot_id`, `projection_version_id`, `user_id`, `context_hash`, `payload_ref`, `freshness_at`, `coverage_jsonb`, `expires_at` |
| `workbench_tuning_profiles` | Effective tuning parameters | `tuning_profile_id`, `user_id`, `workspace_id`, `base_projection_version`, `settings_jsonb`, `version` |
| `workbench_tuning_events` | Recommendation/apply/rollback history | `tuning_event_id`, `tuning_profile_id`, `change_type`, `before_jsonb`, `after_jsonb`, `reason_jsonb`, `decision_state`, `rollback_of` |

## 8. Capability, governance and execution schema

| Table | Purpose | Key columns |
|---|---|---|
| `spine_capabilities` | Normalized capability registry | `capability_id`, `key`, `name`, `intent_class`, `risk_class`, `input_schema_jsonb`, `output_schema_jsonb`, `idempotency_mode`, `status` |
| `capability_versions` | Versioned capability contract | `capability_version_id`, `capability_id`, `semantic_version`, `contract_hash`, `compatibility_jsonb` |
| `capability_provider_bindings` | Providers that can satisfy a capability | `provider_binding_id`, `capability_version_id`, `provider_type`, `provider_ref`, `adapter_key`, `execution_mode`, `sync_mode`, `priority`, `health_state` |
| `capability_policy_bindings` | Policy and approval requirements | `policy_binding_id`, `capability_version_id`, `policy_id`, `scope_rule_jsonb` |
| `capability_runs` | Top-level execution request | `capability_run_id`, `capability_version_id`, `actor_id`, `approval_token_id`, `input_jsonb`, `state`, `idempotency_key`, `started_at`, `completed_at` |
| `capability_run_steps` | Hermes execution steps | `step_id`, `capability_run_id`, `sequence`, `adapter_key`, `state`, `attempt`, `input_ref`, `output_ref`, `error_code` |
| `capability_outcomes` | Normalized execution result | `outcome_id`, `capability_run_id`, `result_class`, `result_jsonb`, `provider_receipt_ref`, `verification_state`, `observed_at` |
| `governance_policies` | Versioned policy definitions | `policy_id`, `key`, `scope`, `policy_jsonb`, `version`, `status` |
| `governance_decisions` | Policy evaluation result | `governance_decision_id`, `subject_type`, `subject_id`, `policy_version`, `decision`, `reason_jsonb`, `evaluated_at` |
| `governance_tokens` | Scoped execution authorization | `token_id`, `governance_decision_id`, `capability_run_id`, `scope_jsonb`, `expires_at`, `consumed_at` |
| `spine_audit_log` | Immutable authority/execution audit | `audit_id`, `actor_type`, `actor_id`, `action`, `subject_type`, `subject_id`, `decision_id`, `capability_run_id`, `event_hash`, `occurred_at` |

## 9. Event, continuity, sync and reliability schema

| Table | Purpose | Key columns |
|---|---|---|
| `spine_event_types` | Versioned event contracts | `event_type_id`, `key`, `version`, `schema_jsonb`, `retention_class` |
| `spine_events` | Immutable canonical event envelope | `event_id`, `event_type`, `event_version`, `source_jsonb`, `subject_jsonb`, `payload_jsonb`, `occurred_at`, `causation_id`, `correlation_id`, `idempotency_key` |
| `spine_event_topics` | Topic definitions | `topic_id`, `key`, `partition_rule`, `ordering_rule` |
| `spine_event_subscriptions` | Consumers/subscriptions | `subscription_id`, `topic_id`, `consumer_key`, `filter_jsonb`, `delivery_mode`, `state` |
| `spine_event_deliveries` | Delivery attempts | `delivery_id`, `subscription_id`, `event_id`, `attempt`, `state`, `next_attempt_at`, `error_code` |
| `spine_event_consumer_offsets` | Replay/offset state | `offset_id`, `subscription_id`, `partition_key`, `last_sequence`, `updated_at` |
| `spine_event_dead_letters` | Poison messages | `dead_letter_id`, `delivery_id`, `reason`, `payload_ref`, `reprocess_state` |
| `continuity_runs` | Long-running intent lifecycle | `continuity_run_id`, `intent_type`, `actor_id`, `entity_id`, `state`, `closure_condition_jsonb`, `started_at`, `closed_at` |
| `continuity_schedules` | Scheduled continuity work | `schedule_id`, `continuity_run_id`, `schedule_rule`, `timezone`, `next_run_at`, `state` |
| `continuity_watchers` | Conditional watches | `watcher_id`, `continuity_run_id`, `condition_jsonb`, `check_interval`, `last_evaluated_at`, `state` |
| `continuity_retries` | Retry state | `retry_id`, `subject_type`, `subject_id`, `attempt`, `policy_key`, `next_attempt_at`, `state` |
| `sync_runs` | Provider convergence run | `sync_run_id`, `connection_id`, `object_type`, `mode`, `state`, `cursor_start`, `cursor_end`, `started_at`, `completed_at` |
| `sync_mutations` | Pending provider/local mutations | `mutation_id`, `sync_run_id`, `entity_id`, `direction`, `operation`, `payload_ref`, `idempotency_key`, `state` |
| `sync_conflicts` | Explicit divergence record | `conflict_id`, `entity_id`, `provider_value_jsonb`, `spine_value_jsonb`, `policy`, `state`, `resolved_by` |
| `sync_verifications` | Post-execution verification | `verification_id`, `capability_run_id`, `entity_id`, `expected_jsonb`, `observed_jsonb`, `result`, `verified_at` |

## 10. Memory category and schema

Memory is not one generic table. It is separated by authority, scope and promotion rules.

### 10.1 Memory categories

| Category | Meaning | Authority | Typical retention |
|---|---|---|---|
| Operational memory | Current canonical organizational state | Spine canonical writer | Durable |
| Event/episodic memory | Immutable record of what happened | Event runtime | Durable/retention policy |
| Work/continuity memory | Open commitments, schedules, retries and closure | Continuity runtime | Until closure + policy |
| Twin memory | User preferences, stable work patterns and cognitive continuity | Memory service under user/admin policy | Versioned, revocable |
| Session memory | Conversation turns, tool calls and context snapshots | Twin runtime | Retention-controlled |
| Organizational memory | Promoted decisions, doctrine and institutional knowledge | Triage/promotion + human/governance | Durable, versioned |
| Knowledge memory | Documents, chunks, embeddings, citations and graph context | Knowledge service | Rebuildable from sources |
| Audit memory | Authority, approval, execution and accountability | Governance | Append-only/high retention |
| Artifact memory | Files, transcripts, raw payloads and evidence | Object storage | Retention/classification policy |
| Retrieval/cache memory | Hot bundles and derived acceleration state | Projection/runtime | Disposable/rebuildable |

### 10.2 Memory tables

| Table | Purpose | Key columns |
|---|---|---|
| `memory_items` | Common scoped memory envelope | `memory_item_id`, `memory_type`, `scope_type`, `scope_id`, `subject_type`, `subject_id`, `content_ref`, `summary`, `sensitivity`, `status` |
| `memory_versions` | Immutable memory versions | `memory_version_id`, `memory_item_id`, `version`, `content_ref`, `source_jsonb`, `confidence`, `created_by` |
| `memory_relationships` | Memory-to-entity/document/decision links | `memory_relationship_id`, `memory_item_id`, `related_type`, `related_id`, `relation`, `weight` |
| `memory_promotion_queue` | Candidate-to-institutional promotion | `promotion_id`, `source_type`, `source_id`, `target_scope`, `proposal_jsonb`, `evidence_bundle_id`, `state`, `approved_by` |
| `memory_retention_policies` | Retention and deletion policy | `retention_policy_id`, `scope`, `memory_type`, `retention_days`, `legal_hold_rule_jsonb`, `deletion_mode` |
| `twin_profiles` | Twin identity and preference profile | `twin_profile_id`, `user_id`, `workspace_id`, `profile_jsonb`, `model_policy_id`, `version` |
| `twin_memory_items` | Durable Twin/user preferences | `twin_memory_id`, `twin_profile_id`, `memory_key`, `value_ref`, `confidence`, `source`, `confirmed_by_user`, `expires_at` |
| `twin_sessions` | Conversation/runtime session | `session_id`, `twin_profile_id`, `active_context_jsonb`, `started_at`, `ended_at`, `retention_policy_id` |
| `twin_session_events` | Turns, tool calls and proposal lifecycle | `session_event_id`, `session_id`, `event_type`, `content_ref`, `model_ref`, `tool_ref`, `occurred_at` |
| `org_memory_items` | Promoted institutional memory | `org_memory_id`, `workspace_id`, `memory_class`, `title`, `content_ref`, `source_promotion_id`, `effective_from`, `superseded_by` |
| `knowledge_documents` | Source document metadata | `document_id`, `title`, `source_type`, `source_ref`, `blob_id`, `classification`, `version`, `status` |
| `knowledge_chunks` | Rebuildable document chunks | `chunk_id`, `document_id`, `ordinal`, `content_ref`, `token_count`, `citation_anchor`, `hash` |
| `knowledge_index_refs` | Vector/search/graph index pointers | `index_ref_id`, `chunk_id`, `index_type`, `provider_ref`, `embedding_model`, `embedding_version` |
| `spine_blobs` | Blob/object metadata | `blob_id`, `object_key`, `content_type`, `size_bytes`, `hash`, `classification`, `retention_policy_id`, `scan_state` |
| `projection_cache_entries` | Disposable hydrated payload cache | `cache_key`, `projection_version_id`, `context_hash`, `payload_ref`, `freshness_at`, `expires_at` |

## 11. Marketplace and MCP schema

| Table | Purpose | Key columns |
|---|---|---|
| `marketplace_packages` | Common package identity | `package_id`, `package_type`, `key`, `publisher_id`, `visibility`, `status` |
| `marketplace_package_versions` | Immutable published versions | `package_version_id`, `package_id`, `semantic_version`, `manifest_jsonb`, `artifact_hash`, `certification_state` |
| `marketplace_installations` | Tenant package installs | `installation_id`, `package_version_id`, `workspace_id`, `state`, `config_jsonb`, `installed_by` |
| `mcp_servers` | MCP server catalog | `mcp_server_id`, `package_version_id`, `transport`, `endpoint_template`, `auth_type`, `status` |
| `mcp_tools` | MCP tool definitions | `mcp_tool_id`, `mcp_server_id`, `tool_key`, `input_schema_jsonb`, `output_schema_jsonb`, `risk_class` |
| `mcp_resources` | MCP resource definitions | `mcp_resource_id`, `mcp_server_id`, `resource_uri_template`, `mime_type`, `scope_rule_jsonb` |
| `mcp_prompts` | MCP prompt templates | `mcp_prompt_id`, `mcp_server_id`, `prompt_key`, `argument_schema_jsonb`, `version` |
| `mcp_install_bindings` | Tenant MCP authorization/binding | `binding_id`, `mcp_server_id`, `workspace_id`, `connection_id`, `allowed_tools_jsonb`, `policy_id`, `state` |
| `mcp_health_events` | Runtime MCP health | `health_event_id`, `binding_id`, `state`, `latency_ms`, `cost_signal`, `observed_at` |

Internal `iw-mcp-pool` state should use a separate namespace/database or explicit `internal_` tables so customer marketplace installations cannot be confused with engineering tooling.

## 12. Frontend-to-backend surface mappings

The complete row-level mapping is maintained in the workbook. The core pattern is:

| Frontend surface | Projection | Read contract | Commands | Primary backend sources |
|---|---|---|---|---|
| Home | `home.v1` | `GET /v1/workbenches/home` | open, capture, assign, approve | events, work items, approvals, notifications, goals/risks |
| Inbox | `my-work.inbox.v1` | `GET /v1/workbenches/my-work.inbox` | triage, convert-to-task, link, dismiss | messages, notifications, signals, work items |
| Tasks | `my-work.tasks.v1` | `GET /v1/workbenches/my-work.tasks` | create, update, complete, delegate | work items, dependencies, timeline, sync state |
| My Queue | `my-work.queue.v1` | `GET /v1/workbenches/my-work.queue` | claim, reassign, escalate | work items, capability/continuity runs, SLA state |
| Approvals | `my-work.approvals.v1` | `GET /v1/workbenches/my-work.approvals` | approve, reject, request changes | approvals, decisions, evidence, governance decisions |
| Communications | `communications.v1` | `GET /v1/workbenches/communications` | reply, link entity, create task | threads, messages, meetings, calls, entities |
| Personal Knowledge | `personal.knowledge.v1` | `GET /v1/workbenches/personal.knowledge` | create, link, promote, archive | knowledge documents, memory, blobs, favorites |
| Department Workbench | `work.{domain}.v1` | `GET /v1/workbenches/work/{domain}` | domain capability set | entities, relationships, work state, memory, knowledge, capabilities |
| Integration Manager | `platform.integrations.v1` | `GET /v1/workbenches/platform.integrations` | connect, refresh, revoke, discover | connector catalog, installations, connections, health, schemas |
| Capability Manager | `platform.capabilities.v1` | `GET /v1/workbenches/platform.capabilities` | enable, test, bind policy | capabilities, provider bindings, policies, health |
| Memory & Continuity | `platform.memory.v1` | `GET /v1/workbenches/platform.memory` | search, promote, export, retain | memory, sessions, org memory, events, continuity, audit |
| Governance | `platform.governance.v1` | `GET /v1/workbenches/platform.governance` | edit policy, review, audit | policies, decisions, approvals, tokens, audit |
| Observability | `platform.observability.v1` | `GET /v1/workbenches/platform.observability` | inspect, replay, acknowledge | runtime errors, traces, event deliveries, DLQ, health |
| Administration | `admin.v1` | `GET /v1/workbenches/admin` | manage identity, roles, billing, security | organizations, users, roles, bindings, audit, entitlements |

## 13. Frontend command envelope

```typescript
interface PlatformCommand<TInput = unknown> {
  commandId: string;
  commandType: string;
  commandVersion: string;

  tenantId: string;
  workspaceId: string;
  actorId: string;

  projectionKey: string;
  projectionVersion: string;
  activeContext?: {
    entityType?: string;
    entityId?: string;
    viewKey?: string;
  };

  idempotencyKey: string;
  traceId: string;
  correlationId: string;
  causationId?: string;

  expectedVersions?: Record<string, number>;
  input: TInput;
}
```

The response returns accepted/rejected state, proposal or approval requirements, optimistic projection patch if safe, and event/capability/continuity references. The frontend never receives a database transaction handle.

## 14. Storage implementation guidance

Semantic ownership is stable; physical providers are replaceable.

| Semantic store | Typical adapters |
|---|---|
| Relational/Spine | PostgreSQL, D1, compatible SQL adapter |
| Cache/ephemeral | Cloudflare KV, Redis, Upstash |
| Object/blob | R2, S3-compatible object storage |
| Vector/search | Vectorize, pgvector, external search adapter |
| Queue/event | Cloudflare Queues/Workflows, compatible event bus |
| Secrets | platform secret store/vault, provider-managed KMS |
| Telemetry | OpenTelemetry-compatible logs, metrics and traces |

No frontend contract changes when an adapter is replaced.
