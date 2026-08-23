-- =============================================================================
-- 081_neon_workbench_spine_v1_seed.sql
-- Customer Zero demo tenant for the canonical Neon Spine v1 implementation.
-- Re-runnable: natural keys are stable and every insert is idempotent.
-- Real vector values are deliberately not fabricated. Embedding jobs are queued
-- for the configured model, and only the intelligence pipeline may mark vectors
-- ready after it has generated them.
-- =============================================================================

INSERT INTO platform.tenants (id, canonical_id, name, slug, settings)
VALUES (
  'iw-customer-zero', 'org_integratewise', 'IntegrateWise Customer Zero', 'integratewise',
  '{"environment":"demo","source_of_truth":"spine-v1"}'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, slug = EXCLUDED.slug, settings = EXCLUDED.settings, updated_at = now();

INSERT INTO platform.tenant_config (
  tenant_id, role, department, industry, organization_type, active_domains, depth_matrix, capability_policy, onboarding_state
) VALUES (
  'iw-customer-zero', 'founder', 'BIZOPS', 'saas', 'b2b_saas',
  ARRAY['BIZOPS', 'CUSTOMER_SUCCESS', 'SALES', 'FINANCE', 'ENGINEERING'],
  '{"activation":"demo-ready","connectors":{"salesforce":"ready","gmail":"ready","notion":"ready","stripe":"ready"}}'::jsonb,
  '{"default":"approval_required","read_only":["knowledge.search","entity.read"]}'::jsonb,
  'active'
)
ON CONFLICT (tenant_id) DO UPDATE SET
  role = EXCLUDED.role, department = EXCLUDED.department, industry = EXCLUDED.industry,
  active_domains = EXCLUDED.active_domains, depth_matrix = EXCLUDED.depth_matrix,
  capability_policy = EXCLUDED.capability_policy, onboarding_state = EXCLUDED.onboarding_state,
  updated_at = now();

INSERT INTO platform.connector_connections (
  tenant_id, provider, connection_ref, status, scopes, supported_capabilities, health, metadata, last_synced_at
) VALUES
  ('iw-customer-zero', 'salesforce', 'demo-salesforce', 'healthy', ARRAY['crm.read', 'crm.write'], ARRAY['entity.read', 'account.update'], '{"freshness_minutes":8}'::jsonb, '{"mode":"demo"}'::jsonb, now() - interval '8 minutes'),
  ('iw-customer-zero', 'gmail', 'demo-gmail', 'healthy', ARRAY['mail.read', 'mail.send'], ARRAY['email.read', 'email.send'], '{"freshness_minutes":30}'::jsonb, '{"mode":"demo"}'::jsonb, now() - interval '30 minutes'),
  ('iw-customer-zero', 'notion', 'demo-notion', 'healthy', ARRAY['content.read'], ARRAY['knowledge.read'], '{"freshness_minutes":60}'::jsonb, '{"mode":"demo"}'::jsonb, now() - interval '60 minutes'),
  ('iw-customer-zero', 'stripe', 'demo-stripe', 'healthy', ARRAY['billing.read'], ARRAY['invoice.read'], '{"freshness_minutes":15}'::jsonb, '{"mode":"demo"}'::jsonb, now() - interval '15 minutes')
ON CONFLICT (tenant_id, provider, connection_ref) DO UPDATE SET
  status = EXCLUDED.status, scopes = EXCLUDED.scopes, supported_capabilities = EXCLUDED.supported_capabilities,
  health = EXCLUDED.health, metadata = EXCLUDED.metadata, last_synced_at = EXCLUDED.last_synced_at, updated_at = now();

INSERT INTO platform.capabilities (tenant_id, capability_key, provider, operation, governance_mode, input_schema, output_schema)
VALUES
  ('iw-customer-zero', 'entity.read', 'spine', 'read', 'read_only', '{}'::jsonb, '{"type":"object"}'::jsonb),
  ('iw-customer-zero', 'knowledge.search', 'knowledge', 'search', 'read_only', '{"query":"string"}'::jsonb, '{"results":"array"}'::jsonb),
  ('iw-customer-zero', 'tasks.update', 'spine', 'update_activity', 'approval_required', '{"activity_id":"uuid","patch":"object"}'::jsonb, '{"activity":"object"}'::jsonb),
  ('iw-customer-zero', 'salesforce.account.update', 'salesforce', 'update', 'approval_required', '{"account":"object"}'::jsonb, '{"record":"object"}'::jsonb),
  ('iw-customer-zero', 'gmail.message.send', 'gmail', 'send', 'approval_required', '{"message":"object"}'::jsonb, '{"message_id":"string"}'::jsonb)
ON CONFLICT (tenant_id, capability_key, version) DO UPDATE SET
  governance_mode = EXCLUDED.governance_mode, input_schema = EXCLUDED.input_schema,
  output_schema = EXCLUDED.output_schema, updated_at = now();

-- Current canonical entities. spine.write_entity appends a new immutable version
-- when this seed is run after a content change.
SELECT spine.write_entity('iw-customer-zero', 'org_integratewise', 'Organization', 'IntegrateWise', 'active', 'BIZOPS', 'saas',
  '{"visibility":"tenant"}'::jsonb,
  '{"summary":"Customer Zero organization running the IntegrateWise workbench.","arr":2400000,"health_score":84}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'wsp_customer_zero', 'Workspace', 'Customer Zero Workbench', 'active', 'BIZOPS', 'saas',
  '{"visibility":"tenant"}'::jsonb,
  '{"summary":"Cross-functional operating surface for the IntegrateWise team."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'usr_nirmal', 'Person', 'Nirmal', 'active', 'BIZOPS', 'saas',
  '{"visibility":"tenant"}'::jsonb,
  '{"email":"nirmal@integratewise.ai","role":"Founder","department":"Leadership"}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'team_platform', 'Team', 'Platform Team', 'active', 'ENGINEERING', 'saas',
  '{}'::jsonb, '{"summary":"Owns activation, integrations and the governed capability fabric."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'proc_activation', 'Process', 'Customer activation', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"Connect, normalize, store, compose, approve and sync work."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'prj_neon_spine', 'Project', 'Neon Spine v1 activation', 'active', 'ENGINEERING', 'saas',
  '{}'::jsonb, '{"summary":"Bring the canonical Postgres Spine, Workbench and Knowledge path online.","progress":65}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'obj_operational_workbench', 'Objective', 'Run daily work from one operational Workbench', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"Replace isolated dashboard views with governed interactive work."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'out_activation_ready', 'Outcome', 'Customer Zero activation readiness', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"Canonical data, context and actions are available to the workbench.","score":0.72}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":0.9}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'ast_q3_renewal_playbook', 'Asset', 'Q3 renewal playbook', 'active', 'CUSTOMER_SUCCESS', 'saas',
  '{}'::jsonb, '{"summary":"Evidence-backed renewal playbook and recovery guidance."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'knw_activation_doctrine', 'Knowledge', 'Activation and workbench doctrine', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"Spine is truth; continuity and knowledge inform work; a Twin never executes without approval."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'dec_neon_spine', 'Decision', 'Use Neon Spine database as canonical Postgres store', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"Legacy tables remain isolated; all new canonical state is written into contract-aligned schemas."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'pol_twin_approval', 'Policy', 'Twin approval gate', 'active', 'GOVERNANCE', 'saas',
  '{}'::jsonb, '{"summary":"The Twin may prepare and recommend; it cannot perform source-system writes without approval."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'cap_tasks_update', 'Capability', 'Update task', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"Updates canonical work and queues governed source synchronization when necessary."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'sig_renewal_risk', 'Signal', 'Renewal risk requires attention', 'active', 'CUSTOMER_SUCCESS', 'saas',
  '{}'::jsonb, '{"summary":"A high-value renewal requires a recovery plan before the next executive review.","severity":"high","score":0.84}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":0.84}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'mem_activation_context', 'Memory', 'Activation context', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"The founder prioritizes one operational workbench over a static dashboard."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":0.96}'::jsonb, 'system', 'seed');
SELECT spine.write_entity('iw-customer-zero', 'conv_founder_activation', 'Conversation', 'Founder activation conversation', 'active', 'BIZOPS', 'saas',
  '{}'::jsonb, '{"summary":"Design conversation covering user work, source-system synchronization, context and memory."}'::jsonb,
  '{}'::jsonb, '{"source":"demo_seed","confidence":1}'::jsonb, 'system', 'seed');

INSERT INTO spine.relationships (
  tenant_id, source_canonical_id, source_type, target_canonical_id, target_type, relationship_type, confidence, metadata, created_by
)
SELECT 'iw-customer-zero', v.source_id, v.source_type, v.target_id, v.target_type, v.relationship_type, v.confidence, v.metadata, 'seed'
FROM (VALUES
  ('org_integratewise', 'Organization', 'wsp_customer_zero', 'Workspace', 'owns', 1.000::numeric, '{}'::jsonb),
  ('usr_nirmal', 'Person', 'team_platform', 'Team', 'belongs_to', 1.000::numeric, '{}'::jsonb),
  ('team_platform', 'Team', 'prj_neon_spine', 'Project', 'owns', 1.000::numeric, '{}'::jsonb),
  ('prj_neon_spine', 'Project', 'obj_operational_workbench', 'Objective', 'advances', 1.000::numeric, '{}'::jsonb),
  ('obj_operational_workbench', 'Objective', 'out_activation_ready', 'Outcome', 'measured_by', 0.900::numeric, '{}'::jsonb),
  ('ast_q3_renewal_playbook', 'Asset', 'knw_activation_doctrine', 'Knowledge', 'informs', 0.900::numeric, '{}'::jsonb),
  ('dec_neon_spine', 'Decision', 'pol_twin_approval', 'Policy', 'governed_by', 1.000::numeric, '{}'::jsonb),
  ('cap_tasks_update', 'Capability', 'pol_twin_approval', 'Policy', 'constrained_by', 1.000::numeric, '{}'::jsonb),
  ('sig_renewal_risk', 'Signal', 'ast_q3_renewal_playbook', 'Asset', 'informs', 0.840::numeric, '{}'::jsonb),
  ('mem_activation_context', 'Memory', 'conv_founder_activation', 'Conversation', 'derived_from', 0.960::numeric, '{}'::jsonb)
) AS v(source_id, source_type, target_id, target_type, relationship_type, confidence, metadata)
WHERE NOT EXISTS (
  SELECT 1 FROM spine.relationships r
  WHERE r.tenant_id = 'iw-customer-zero' AND r.source_canonical_id = v.source_id
    AND r.target_canonical_id = v.target_id AND r.relationship_type = v.relationship_type AND r.valid_until IS NULL
);

INSERT INTO spine.evidence (
  tenant_id, canonical_id, evidence_type, title, excerpt, source_provider, source_reference, storage_provider, storage_key, mime_type, metadata
) VALUES
  ('iw-customer-zero', 'sig_renewal_risk', 'email', 'Renewal recovery request', 'Customer requests a recovery plan before the executive review.', 'gmail', 'demo-thread-renewal', NULL, NULL, 'message/rfc822', '{"freshness_minutes":30}'::jsonb),
  ('iw-customer-zero', 'knw_activation_doctrine', 'document', 'Activation and workbench doctrine', 'The workbench is one interactive surface; the Spine is truth and the Twin requires approval to act.', 'notion', 'demo-activation-doctrine', 'r2', 'knowledge/demo/activation-doctrine.md', 'text/markdown', '{"freshness_minutes":60}'::jsonb),
  ('iw-customer-zero', 'out_activation_ready', 'invoice', 'Customer Zero platform invoice', 'A linked invoice demonstrates that financial evidence can appear in the Workbench without duplicating billing truth.', 'stripe', 'in_demo_customer_zero', 'r2', 'billing/demo/invoice.pdf', 'application/pdf', '{"freshness_minutes":15}'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO spine.activities (
  id, tenant_id, activity_type, title, description, status, priority, due_at, assigned_to, related_canonical_id, source_provider, source_reference, sync_state, metadata
) VALUES
  ('10000000-0000-4000-8000-000000000001', 'iw-customer-zero', 'task', 'Review renewal recovery plan', 'Prepare the evidence-backed recovery plan before the executive review.', 'todo', 'critical', now() + interval '1 day', 'usr_nirmal', 'sig_renewal_risk', 'integratewise', NULL, 'local_only', '{"category":"renewal","effort":"45 min","impact":"Protect $240K renewal"}'::jsonb),
  ('10000000-0000-4000-8000-000000000002', 'iw-customer-zero', 'task', 'Connect the Customer Zero projection', 'Verify the Workbench reads canonical Neon state through the Gateway.', 'in_progress', 'high', now() + interval '2 days', 'usr_nirmal', 'prj_neon_spine', 'integratewise', NULL, 'local_only', '{"category":"technical","effort":"2 hrs","impact":"Live operating surface"}'::jsonb),
  ('10000000-0000-4000-8000-000000000003', 'iw-customer-zero', 'task', 'Approve Salesforce account update', 'Review the prepared source-system change before it can be synchronized.', 'review', 'high', now() + interval '3 days', 'usr_nirmal', 'cap_tasks_update', 'salesforce', '001-demo', 'pending_sync', '{"category":"approval","effort":"10 min","impact":"Keep CRM current"}'::jsonb),
  ('10000000-0000-4000-8000-000000000004', 'iw-customer-zero', 'task', 'Publish activation doctrine', 'Promote approved activation guidance to the shared knowledge surface.', 'done', 'medium', now() - interval '1 day', 'usr_nirmal', 'knw_activation_doctrine', 'notion', 'demo-activation-doctrine', 'synced', '{"category":"knowledge","effort":"30 min","impact":"Shared operating context"}'::jsonb)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title, description = EXCLUDED.description, status = EXCLUDED.status,
  priority = EXCLUDED.priority, due_at = EXCLUDED.due_at, metadata = EXCLUDED.metadata,
  updated_at = now();

INSERT INTO platform.governance_requests (
  id, tenant_id, capability_key, subject_kind, subject_id, requested_by, request_payload, decision
) VALUES (
  '20000000-0000-4000-8000-000000000001', 'iw-customer-zero', 'salesforce.account.update', 'activity',
  '10000000-0000-4000-8000-000000000003', 'usr_nirmal',
  '{"summary":"Update the source CRM account once the recovery plan is approved."}'::jsonb, 'pending'
)
ON CONFLICT (id) DO UPDATE SET request_payload = EXCLUDED.request_payload;

INSERT INTO knowledge.embedding_models (model_key, dimensions, provider, purpose)
VALUES
  ('text-embedding-3-small', 1536, 'openai-compatible', 'semantic_retrieval'),
  ('bge-base-en-v1.5', 1536, 'cloudflare-workers-ai', 'semantic_retrieval')
ON CONFLICT (model_key) DO UPDATE SET dimensions = EXCLUDED.dimensions, provider = EXCLUDED.provider, purpose = EXCLUDED.purpose;

INSERT INTO knowledge.documents (
  id, tenant_id, canonical_id, evidence_id, title, document_type, source_provider, source_reference, storage_provider, storage_key, mime_type, content_text, content_hash, metadata
)
SELECT
  v.id::uuid, 'iw-customer-zero', v.canonical_id, e.id, v.title, v.document_type, v.source_provider, v.source_reference,
  v.storage_provider, v.storage_key, v.mime_type, v.content_text, v.content_hash, v.metadata
FROM (VALUES
  ('30000000-0000-4000-8000-000000000001', 'knw_activation_doctrine', 'Activation and workbench doctrine', 'knowledge', 'notion', 'demo-activation-doctrine', 'r2', 'knowledge/demo/activation-doctrine.md', 'text/markdown', 'The workbench is one interactive operating surface. The Spine holds operational truth. Continuity and knowledge supply bounded context, and the Twin never acts without a user approval.', 'sha256:activation-doctrine-v1', '{"visibility":"tenant"}'::jsonb),
  ('30000000-0000-4000-8000-000000000002', 'ast_q3_renewal_playbook', 'Q3 renewal playbook', 'playbook', 'notion', 'demo-renewal-playbook', 'r2', 'knowledge/demo/q3-renewal-playbook.md', 'text/markdown', 'When customer health declines, assemble evidence from support, email and CRM. Prepare a recovery recommendation, but require approval before writing to any connected system.', 'sha256:renewal-playbook-v1', '{"visibility":"customer_success"}'::jsonb),
  ('30000000-0000-4000-8000-000000000003', 'out_activation_ready', 'Customer Zero invoice evidence', 'invoice', 'stripe', 'in_demo_customer_zero', 'r2', 'billing/demo/invoice.pdf', 'application/pdf', 'Demo invoice showing how billing evidence is attached to the customer work context while billing remains the source of record.', 'sha256:invoice-evidence-v1', '{"visibility":"finance"}'::jsonb)
) AS v(id, canonical_id, title, document_type, source_provider, source_reference, storage_provider, storage_key, mime_type, content_text, content_hash, metadata)
LEFT JOIN spine.evidence e ON e.tenant_id = 'iw-customer-zero' AND e.source_reference = v.source_reference
ON CONFLICT (tenant_id, source_provider, source_reference) DO UPDATE SET
  title = EXCLUDED.title, content_text = EXCLUDED.content_text, content_hash = EXCLUDED.content_hash,
  metadata = EXCLUDED.metadata, updated_at = now();

INSERT INTO knowledge.document_chunks (id, tenant_id, document_id, chunk_index, chunk_type, content, content_hash, token_count, metadata)
VALUES
  ('40000000-0000-4000-8000-000000000001', 'iw-customer-zero', '30000000-0000-4000-8000-000000000001', 0, 'paragraph', 'The workbench is one interactive operating surface. The Spine holds operational truth.', 'sha256:activation-chunk-0', 14, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000002', 'iw-customer-zero', '30000000-0000-4000-8000-000000000001', 1, 'paragraph', 'Continuity and knowledge supply bounded context, and the Twin never acts without a user approval.', 'sha256:activation-chunk-1', 15, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000003', 'iw-customer-zero', '30000000-0000-4000-8000-000000000002', 0, 'paragraph', 'When customer health declines, assemble evidence from support, email and CRM.', 'sha256:renewal-chunk-0', 12, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000004', 'iw-customer-zero', '30000000-0000-4000-8000-000000000002', 1, 'paragraph', 'Prepare a recovery recommendation, but require approval before writing to any connected system.', 'sha256:renewal-chunk-1', 14, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000005', 'iw-customer-zero', '30000000-0000-4000-8000-000000000003', 0, 'paragraph', 'Billing evidence is attached to customer work context while billing remains the source of record.', 'sha256:invoice-chunk-0', 15, '{}'::jsonb)
ON CONFLICT (document_id, chunk_index) DO UPDATE SET
  content = EXCLUDED.content, content_hash = EXCLUDED.content_hash, token_count = EXCLUDED.token_count, metadata = EXCLUDED.metadata;

INSERT INTO continuity.sessions (id, tenant_id, actor_id, conversation_canonical_id, current_context)
VALUES ('50000000-0000-4000-8000-000000000001', 'iw-customer-zero', 'usr_nirmal', 'conv_founder_activation', '{"workbench":"founder","focused_entity":"prj_neon_spine"}'::jsonb)
ON CONFLICT (id) DO UPDATE SET current_context = EXCLUDED.current_context, updated_at = now();

INSERT INTO continuity.messages (id, tenant_id, session_id, role, content, metadata)
VALUES
  ('51000000-0000-4000-8000-000000000001', 'iw-customer-zero', '50000000-0000-4000-8000-000000000001', 'user', 'Build an operational Workbench that does not require people to re-enter context.', '{}'::jsonb),
  ('51000000-0000-4000-8000-000000000002', 'iw-customer-zero', '50000000-0000-4000-8000-000000000001', 'twin', 'Context is grounded in the current Spine projection; any source-system write remains governed.', '{"grounded":true,"authority":"read_only"}'::jsonb)
ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content, metadata = EXCLUDED.metadata;

INSERT INTO continuity.memories (
  id, tenant_id, canonical_id, memory_type, scope, lifecycle, content, confidence, relevance, related_canonical_ids, metadata, created_by
) VALUES
  ('60000000-0000-4000-8000-000000000001', 'iw-customer-zero', 'mem_activation_context', 'preference', 'organization', 'promoted', 'The product must be one interactive Workbench, not a static dashboard or a collection of technical shells.', 0.960, 0.980, ARRAY['wsp_customer_zero', 'obj_operational_workbench'], '{"source":"founder_direction"}'::jsonb, 'usr_nirmal'),
  ('60000000-0000-4000-8000-000000000002', 'iw-customer-zero', 'mem_source_write_gate', 'decision', 'organization', 'promoted', 'Connected-system writes must be prepared through capabilities and await governance approval before execution.', 1.000, 0.950, ARRAY['pol_twin_approval', 'cap_tasks_update'], '{"source":"architecture_lock"}'::jsonb, 'usr_nirmal'),
  ('60000000-0000-4000-8000-000000000003', 'iw-customer-zero', 'mem_renewal_attention', 'risk', 'team', 'triaged', 'A renewal recovery plan is due before the next executive review.', 0.840, 0.900, ARRAY['sig_renewal_risk', 'ast_q3_renewal_playbook'], '{"source":"demo_evidence"}'::jsonb, 'system')
ON CONFLICT (tenant_id, canonical_id) DO UPDATE SET
  lifecycle = EXCLUDED.lifecycle, content = EXCLUDED.content, confidence = EXCLUDED.confidence,
  relevance = EXCLUDED.relevance, related_canonical_ids = EXCLUDED.related_canonical_ids,
  metadata = EXCLUDED.metadata, updated_at = now();

INSERT INTO product.workbench_definitions (
  tenant_id, workbench_key, role, department, industry, modules, entity_types, capability_keys, kpi_definitions, field_visibility, status
) VALUES
  ('iw-customer-zero', 'founder', 'founder', 'BIZOPS', 'saas',
   '["home","inbox","tasks","approvals","activity-feed","email","calendar","knowledge","continuity","integrations","activation","governance","network-graphs"]'::jsonb,
   ARRAY['Organization','Workspace','Project','Objective','Outcome','Decision','Signal','Knowledge','Memory'],
   ARRAY['entity.read','knowledge.search','tasks.update','salesforce.account.update','gmail.message.send'],
   '[{"key":"active_work","label":"Open work","source":"spine.activities"},{"key":"pending_approvals","label":"Pending approvals","source":"platform.governance_requests"},{"key":"signals","label":"Active signals","source":"spine.entities"}]'::jsonb,
   '{"role":"founder","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'customer-success', 'customer-success', 'CUSTOMER_SUCCESS', 'saas',
   '["home","inbox","tasks","accounts","meetings","email","calendar","knowledge","governance"]'::jsonb,
   ARRAY['Organization','Person','Outcome','Signal','Knowledge','Conversation'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"renewal_risk","label":"Renewal risk","source":"spine.entities"}]'::jsonb,
   '{"role":"customer-success","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'sales', 'sales', 'SALES', 'saas',
   '["home","inbox","tasks","accounts","contacts","pipeline","email","calendar","knowledge"]'::jsonb,
   ARRAY['Organization','Person','Project','Outcome','Signal','Conversation'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"open_work","label":"Open work","source":"spine.activities"}]'::jsonb,
   '{"role":"sales","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'support', 'support', 'SUPPORT', 'saas',
   '["home","accounts","contacts","tasks","calendar","knowledge-space","analytics","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Organization','Person','Signal','Knowledge','Conversation'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"open_work","label":"Open work","source":"spine.activities"}]'::jsonb,
   '{"role":"support","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'project-management', 'project-management', 'PROJECT_MANAGEMENT', 'saas',
   '["home","projects","tasks","docs","meetings","calendar","knowledge-space","analytics","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Project','Work','Outcome','Decision','Knowledge','Conversation'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"open_work","label":"Open work","source":"spine.activities"}]'::jsonb,
   '{"role":"project-management","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'marketing', 'marketing', 'MARKETING', 'saas',
   '["home","analytics","contacts","docs","calendar","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Organization','Person','Outcome','Signal','Knowledge'],
   ARRAY['entity.read','knowledge.search'],
   '[{"key":"active_signals","label":"Active signals","source":"spine.entities"}]'::jsonb,
   '{"role":"marketing","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'business-operations', 'business-operations', 'BIZOPS', 'saas',
   '["home","projects","accounts","contacts","meetings","docs","tasks","calendar","notes","knowledge-space","team","pipeline","risks","expansion","analytics","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Organization','Workspace','Project','Objective','Outcome','Decision','Signal','Knowledge','Memory'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"open_work","label":"Open work","source":"spine.activities"},{"key":"pending_approvals","label":"Pending approvals","source":"platform.governance_requests"}]'::jsonb,
   '{"role":"business-operations","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'technology', 'technology', 'TECHNOLOGY', 'saas',
   '["home","projects","tasks","docs","knowledge-space","analytics","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Project','Work','Decision','Signal','Knowledge'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"open_work","label":"Open work","source":"spine.activities"}]'::jsonb,
   '{"role":"technology","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'human-resources', 'human-resources', 'HUMAN_RESOURCES', 'saas',
   '["home","team","tasks","docs","meetings","analytics","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Organization','Person','Work','Knowledge','Memory'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"open_work","label":"Open work","source":"spine.activities"}]'::jsonb,
   '{"role":"human-resources","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'finance', 'finance', 'FINANCE', 'saas',
   '["home","accounts","docs","analytics","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Organization','Outcome','Decision','Signal','Knowledge'],
   ARRAY['entity.read','knowledge.search'],
   '[{"key":"pending_approvals","label":"Pending approvals","source":"platform.governance_requests"}]'::jsonb,
   '{"role":"finance","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'legal', 'legal', 'LEGAL', 'saas',
   '["home","docs","tasks","analytics","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Organization','Decision','Knowledge','Memory'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"pending_approvals","label":"Pending approvals","source":"platform.governance_requests"}]'::jsonb,
   '{"role":"legal","show_provenance":true,"show_freshness":true}'::jsonb, 'active'),
  ('iw-customer-zero', 'personal', 'personal', 'PERSONAL', 'saas',
   '["tasks","calendar","notes","knowledge-space","integrations","configuration","activation","governance","continuity","network-graphs"]'::jsonb,
   ARRAY['Work','Knowledge','Memory','Conversation'],
   ARRAY['entity.read','knowledge.search','tasks.update'],
   '[{"key":"open_work","label":"Open work","source":"spine.activities"}]'::jsonb,
   '{"role":"personal","show_provenance":true,"show_freshness":true}'::jsonb, 'active')
ON CONFLICT (tenant_id, workbench_key) DO UPDATE SET
  modules = EXCLUDED.modules, entity_types = EXCLUDED.entity_types, capability_keys = EXCLUDED.capability_keys,
  kpi_definitions = EXCLUDED.kpi_definitions, field_visibility = EXCLUDED.field_visibility,
  status = EXCLUDED.status, updated_at = now();

-- The queue expresses a real embedding workload without inventing meaningless
-- vectors. The Intelligence pipeline owns writing the vector and moving status
-- to ready once a configured provider returns a real 1536-dimensional result.
INSERT INTO knowledge.embedding_jobs (tenant_id, resource_kind, resource_id, canonical_id, model_key, content_hash)
SELECT 'iw-customer-zero', 'chunk', c.id::text, d.canonical_id, 'text-embedding-3-small', c.content_hash
FROM knowledge.document_chunks c
JOIN knowledge.documents d ON d.id = c.document_id
WHERE c.tenant_id = 'iw-customer-zero'
ON CONFLICT (tenant_id, resource_kind, resource_id, model_key, content_hash) DO NOTHING;

INSERT INTO knowledge.embedding_jobs (tenant_id, resource_kind, resource_id, canonical_id, model_key, content_hash)
SELECT 'iw-customer-zero', 'memory', m.id::text, m.canonical_id, 'text-embedding-3-small', md5(m.content)
FROM continuity.memories m
WHERE m.tenant_id = 'iw-customer-zero'
ON CONFLICT (tenant_id, resource_kind, resource_id, model_key, content_hash) DO NOTHING;
