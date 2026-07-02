export interface Proposal {
  id: string;
  tenantId: string;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'executing' | 'completed' | 'failed' | 'superseded';
  governanceLevel: 'auto' | 'manual' | 'restricted';
  originatingEntityId: string;
  originatingEntityType: string;
  actionType: 'notify' | 'create_task' | 'update_entity' | 'escalate' | 'trigger_workflow' | 'custom';
  actionParameters: Record<string, any>;
  confidence: number;
  reasoningSummary: string;
  createdAt: string;
  updatedAt: string;
}

export interface GovernanceEvent {
  id: string;
  tenantId: string;
  actionId: string;
  decision: 'allowed' | 'denied' | 'approved' | 'rejected' | 'auto_approved';
  reason: string;
  decidedBy: string;
  decidedAt: string;
  correlationId: string;
}

export type MemoryScope = 'Personal' | 'Work' | 'Organization' | 'AI';
export type MemoryTier = 'active' | 'staging' | 'archived';
