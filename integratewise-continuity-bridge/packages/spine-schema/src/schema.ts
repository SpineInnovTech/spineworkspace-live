// Drizzle D1 Spine Tables Schema
export const tenants = {
  id: 'id', // TEXT PRIMARY KEY
  name: 'name',
  planTier: 'plan_tier', // TEXT
  createdAt: 'created_at'
};

export const entities = {
  id: 'id',
  tenantId: 'tenant_id',
  entityType: 'entity_type',
  name: 'name',
  source: 'source',
  sourceId: 'source_id',
  data: 'data',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
};

export const org_memory = {
  id: 'id',
  tenantId: 'tenant_id',
  content: 'content',
  relevance: 'relevance',
  createdAt: 'created_at'
};

export const personal_memory = {
  id: 'id',
  tenantId: 'tenant_id',
  userId: 'user_id',
  content: 'content',
  createdAt: 'created_at'
};

export const conversational_memory = {
  id: 'id',
  tenantId: 'tenant_id',
  sessionId: 'session_id',
  chatLog: 'chat_log',
  createdAt: 'created_at'
};

export const connector_registry = {
  id: 'id',
  tenantId: 'tenant_id',
  connectorName: 'connector_name',
  status: 'status',
  credentialsVaultId: 'credentials_vault_id'
};

export const agent_registry = {
  id: 'id',
  tenantId: 'tenant_id',
  agentName: 'agent_name',
  capabilities: 'capabilities',
  isActive: 'is_active'
};

export const agent_communication_log = {
  id: 'id',
  tenantId: 'tenant_id',
  senderId: 'sender_id',
  recipientId: 'recipient_id',
  messagePayload: 'message_payload',
  createdAt: 'created_at'
};

export const event_log = {
  id: 'id',
  tenantId: 'tenant_id',
  eventType: 'event_type',
  payload: 'payload',
  createdAt: 'created_at'
};

export const audit_log = {
  id: 'id',
  tenantId: 'tenant_id',
  actionPerformed: 'action_performed',
  performedBy: 'performed_by',
  createdAt: 'created_at'
};

export const proposals = {
  id: 'id',
  tenantId: 'tenant_id',
  actionType: 'action_type',
  actionParameters: 'action_parameters',
  confidence: 'confidence',
  reasoningSummary: 'reasoning_summary',
  status: 'status',
  createdAt: 'created_at'
};

export const governance_audit_log = {
  id: 'id',
  tenantId: 'tenant_id',
  actionId: 'action_id',
  decision: 'decision',
  userId: 'user_id',
  reason: 'reason',
  createdAt: 'created_at'
};

export const execution_packages = {
  id: 'id',
  tenantId: 'tenant_id',
  proposalId: 'proposal_id',
  status: 'status',
  createdAt: 'created_at'
};
