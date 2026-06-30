/**
 * Service Client Abstractions
 * ===========================
 * 
 * Contracts for all capability services.
 * Facades use these interfaces, not concrete implementations.
 * 
 * This allows:
 * - Service development in parallel
 * - Mock implementations for testing
 * - Easy service swapping
 * - Circuit breaker patterns
 */

// ============================================================================
// ADAPTIVE SPINE CLIENT
// ============================================================================

export interface IAdaptiveSpineClient {
  getHealth(workspaceId: string): Promise<WorkspaceHealth>
  getMetrics(workspaceId: string, timeRange: string): Promise<Metrics>
  getEntityCount(workspaceId: string): Promise<EntityCount>
  // Extended — used by Entity360Facade, TwinInterfaceFacade, AccountHealthFacade, BrainstormWorkbenchFacade
  getEntity360(entityId: string): Promise<any>
  getEntities(workspaceId: string, filters?: Record<string, string>): Promise<any[]>
  getMemory(entityId: string, limit: number): Promise<any[]>
  getGoals(workspaceId: string): Promise<any[]>
  getApprovals(workspaceId: string, limit: number): Promise<any[]>
  getTimeline(entityId: string, limit: number): Promise<any[]>
}

export interface WorkspaceHealth {
  health_score: number
  health_status: 'healthy' | 'warning' | 'critical'
  timestamp: string
}

export interface Metrics {
  total_revenue: number
  active_customers: number
  pending_tasks: number
  open_items: number
  completion_rate: number
  avg_response_time: number
}

export interface EntityCount {
  accounts: number
  contacts: number
  tasks: number
  workflows: number
  documents: number
}

// ============================================================================
// WORKSPACE SERVICE CLIENT
// ============================================================================

export interface IWorkspaceServiceClient {
  getTasks(workspaceId: string, userId: string, role: string): Promise<Task[]>
  getWorkflows(workspaceId: string): Promise<Workflow[]>
  getEvents(workspaceId: string, timeRange: string): Promise<CalendarEvent[]>
}

export interface Task {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'in_progress' | 'completed'
  due_date: string
  assigned_to?: string
  progress?: number
}

export interface Workflow {
  id: string
  name: string
  status: 'active' | 'paused' | 'completed'
  progress: number
}

export interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  attendees?: number
}

// ============================================================================
// INTELLIGENCE SERVICE CLIENT
// ============================================================================

export interface IIntelligenceServiceClient {
  getSignals(workspaceId: string, limit: number): Promise<Signal[]>
  getInsights(workspaceId: string, limit: number): Promise<Insight[]>
  getRecommendations(workspaceId: string, limit: number): Promise<Recommendation[]>
  // Extended — used by MorningContextFacade, RenewalForecastFacade, InboxFacade
  getProposals(workspaceId: string, limit: number): Promise<any[]>
  chatCompletion(workspaceId: string, messages: Array<{ role: string; content: string }>, options?: { model?: string; tier?: string }): Promise<any>
}

export interface Signal {
  id: string
  type: 'risk' | 'trend' | 'opportunity' | 'metric'
  title: string
  description: string
  severity: 'low' | 'medium' | 'high'
  confidence: number
  timestamp: string
}

export interface Insight {
  id: string
  category: 'business' | 'operations' | 'people' | 'growth'
  title: string
  summary: string
  data?: Record<string, unknown>
}

export interface Recommendation {
  id: string
  action: string
  rationale: string
  priority: number
  estimated_impact: string
}

// ============================================================================
// AUDIT LOG CLIENT
// ============================================================================

export interface IAuditLogClient {
  getActivity(workspaceId: string, limit: number): Promise<Activity[]>
}

export interface Activity {
  id: string
  action: string
  entity_type: string
  entity_name: string
  entity_id: string
  user_id: string
  timestamp: string
}

// ============================================================================
// CONNECTOR PLATFORM CLIENT
// ============================================================================

export interface IConnectorPlatformClient {
  getEmailMessages(workspaceId: string, limit: number): Promise<EmailMessage[]>
  getRecentFiles(workspaceId: string, limit: number): Promise<Document[]>
}

export interface EmailMessage {
  id: string
  subject: string
  from: string
  timestamp: string
  preview?: string
}

export interface Document {
  id: string
  name: string
  type: string
  updated: string
}

// ============================================================================
// MOCK IMPLEMENTATIONS (FOR TESTING & DEVELOPMENT)
// ============================================================================

export class MockAdaptiveSpineClient implements IAdaptiveSpineClient {
  async getHealth(workspaceId: string): Promise<WorkspaceHealth> {
    return {
      health_score: 87,
      health_status: 'healthy',
      timestamp: new Date().toISOString(),
    }
  }

  async getMetrics(workspaceId: string, timeRange: string): Promise<Metrics> {
    return {
      total_revenue: 2600000,
      active_customers: 12,
      pending_tasks: 3,
      open_items: 8,
      completion_rate: 85,
      avg_response_time: 4.2,
    }
  }

  async getEntityCount(workspaceId: string): Promise<EntityCount> {
    return {
      accounts: 48,
      contacts: 243,
      tasks: 156,
      workflows: 23,
      documents: 512,
    }
  }

  async getEntity360(entityId: string): Promise<any> {
    return { id: entityId, name: 'Acme Corp', entity_type: 'account', health_score: 87 }
  }

  async getEntities(_workspaceId: string, _filters?: Record<string, string>): Promise<any[]> {
    return [
      { id: 'ent-1', name: 'Acme Corp', entity_type: 'account', health_score: 87 },
      { id: 'ent-2', name: 'Widget Co', entity_type: 'account', health_score: 62 },
    ]
  }

  async getMemory(entityId: string, limit: number): Promise<any[]> {
    return [
      { id: 'mem-1', type: 'conversational', content: 'Last QBR discussed expansion', timestamp: new Date().toISOString() },
      { id: 'mem-2', type: 'work', content: 'Renewal due next quarter', timestamp: new Date().toISOString() },
    ].slice(0, limit)
  }

  async getGoals(workspaceId: string): Promise<any[]> {
    return [
      { id: 'goal-1', title: 'Reduce churn to <5%', status: 'on_track', progress: 72 },
      { id: 'goal-2', title: 'Expand to 50 accounts', status: 'at_risk', progress: 48 },
    ]
  }

  async getApprovals(workspaceId: string, limit: number): Promise<any[]> {
    return [
      { id: 'apr-1', action: 'Send renewal proposal', status: 'pending', created_at: new Date().toISOString() },
    ].slice(0, limit)
  }

  async getTimeline(entityId: string, limit: number): Promise<any[]> {
    return [
      { id: 'tl-1', event: 'Contract signed', date: new Date(Date.now() - 86400000 * 30).toISOString() },
      { id: 'tl-2', event: 'QBR completed', date: new Date(Date.now() - 86400000 * 7).toISOString() },
    ].slice(0, limit)
  }
}

export class MockWorkspaceServiceClient implements IWorkspaceServiceClient {
  async getTasks(workspaceId: string, userId: string, role: string): Promise<Task[]> {
    return [
      {
        id: 'task-1',
        title: 'Follow up with Acme Corp',
        priority: 'high',
        status: 'pending',
        due_date: new Date(Date.now() + 86400000).toISOString(),
      },
      {
        id: 'task-2',
        title: 'Review proposal',
        priority: 'medium',
        status: 'pending',
        due_date: new Date(Date.now() + 172800000).toISOString(),
      },
      {
        id: 'task-3',
        title: 'Update CRM records',
        priority: 'low',
        status: 'completed',
        due_date: new Date(Date.now() - 86400000).toISOString(),
      },
    ]
  }

  async getWorkflows(workspaceId: string): Promise<Workflow[]> {
    return [
      { id: 'wf-1', name: 'Sales Pipeline', status: 'active', progress: 65 },
      { id: 'wf-2', name: 'Onboarding Process', status: 'active', progress: 40 },
    ]
  }

  async getEvents(workspaceId: string, timeRange: string): Promise<CalendarEvent[]> {
    return [
      {
        id: 'event-1',
        title: 'Team Standup',
        start: new Date(Date.now() + 3600000).toISOString(),
        end: new Date(Date.now() + 5400000).toISOString(),
        attendees: 8,
      },
    ]
  }
}

export class MockIntelligenceServiceClient implements IIntelligenceServiceClient {
  async getSignals(workspaceId: string, limit: number): Promise<Signal[]> {
    return [
      {
        id: 'signal-1',
        type: 'risk',
        title: 'Pipeline declining',
        description: 'Sales pipeline has declined by 15% this month',
        severity: 'high',
        confidence: 0.92,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'signal-2',
        type: 'trend',
        title: 'Revenue on track',
        description: 'Current monthly revenue tracking 8% above forecast',
        severity: 'medium',
        confidence: 0.85,
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
    ]
  }

  async getInsights(workspaceId: string, limit: number): Promise<Insight[]> {
    return [
      {
        id: 'insight-1',
        category: 'business',
        title: 'Customer satisfaction declining',
        summary: 'Support response times increased 24% YoY',
      },
      {
        id: 'insight-2',
        category: 'operations',
        title: 'Team capacity at 95%',
        summary: 'Consider hiring additional CSM',
      },
    ]
  }

  async getRecommendations(workspaceId: string, limit: number): Promise<Recommendation[]> {
    return [
      {
        id: 'rec-1',
        action: 'Schedule QBR with top 3 accounts',
        rationale: 'Proactive engagement reduces churn risk',
        priority: 1,
        estimated_impact: 'Reduce churn by 5-10%',
      },
      {
        id: 'rec-2',
        action: 'Launch expansion campaign',
        rationale: 'Revenue trending above forecast',
        priority: 2,
        estimated_impact: 'Add $500k MRR',
      },
    ]
  }

  async getProposals(workspaceId: string, limit: number): Promise<any[]> {
    return [
      { id: 'prop-1', title: 'Renew Acme Corp contract', type: 'renewal', status: 'pending_approval', created_at: new Date().toISOString() },
      { id: 'prop-2', title: 'Expand Widget Co to Enterprise tier', type: 'expansion', status: 'draft', created_at: new Date().toISOString() },
    ].slice(0, limit)
  }

  async chatCompletion(workspaceId: string, messages: Array<{ role: string; content: string }>, options?: { model?: string; tier?: string }): Promise<any> {
    const last = messages[messages.length - 1]
    return { choices: [{ message: { role: 'assistant', content: `Mock response to: ${last?.content ?? ''}` } }], model: 'mock' }
  }
}

export class MockAuditLogClient implements IAuditLogClient {
  async getActivity(workspaceId: string, limit: number): Promise<Activity[]> {
    return [
      {
        id: 'activity-1',
        action: 'created',
        entity_type: 'task',
        entity_name: 'Follow up with Acme Corp',
        entity_id: 'task-1',
        user_id: 'user-1',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'activity-2',
        action: 'updated',
        entity_type: 'email',
        entity_name: 'Proposal for Widget Co',
        entity_id: 'email-2',
        user_id: 'user-1',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
    ]
  }
}

export class MockConnectorPlatformClient implements IConnectorPlatformClient {
  async getEmailMessages(workspaceId: string, limit: number): Promise<EmailMessage[]> {
    return [
      {
        id: 'email-1',
        subject: 'Proposal Update - Acme Corp',
        from: 'acme@example.com',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        preview: 'Thank you for the proposal. We have a few questions...',
      },
    ]
  }

  async getRecentFiles(workspaceId: string, limit: number): Promise<Document[]> {
    return [
      {
        id: 'doc-1',
        name: 'Q3 Sales Report',
        type: 'spreadsheet',
        updated: new Date(Date.now() - 86400000).toISOString(),
      },
    ]
  }
}

// ============================================================================
// SERVICE CLIENT FACTORY
// ============================================================================

export class ServiceClientFactory {
  private static spineClient: IAdaptiveSpineClient
  private static workspaceClient: IWorkspaceServiceClient
  private static intelligenceClient: IIntelligenceServiceClient
  private static auditClient: IAuditLogClient
  private static connectorClient: IConnectorPlatformClient

  static initialize(
    spine?: IAdaptiveSpineClient,
    workspace?: IWorkspaceServiceClient,
    intelligence?: IIntelligenceServiceClient,
    audit?: IAuditLogClient,
    connector?: IConnectorPlatformClient,
  ) {
    this.spineClient = spine || new MockAdaptiveSpineClient()
    this.workspaceClient = workspace || new MockWorkspaceServiceClient()
    this.intelligenceClient = intelligence || new MockIntelligenceServiceClient()
    this.auditClient = audit || new MockAuditLogClient()
    this.connectorClient = connector || new MockConnectorPlatformClient()
  }

  static getSpineClient(): IAdaptiveSpineClient {
    if (!this.spineClient) this.initialize()
    return this.spineClient
  }

  static getWorkspaceClient(): IWorkspaceServiceClient {
    if (!this.workspaceClient) this.initialize()
    return this.workspaceClient
  }

  static getIntelligenceClient(): IIntelligenceServiceClient {
    if (!this.intelligenceClient) this.initialize()
    return this.intelligenceClient
  }

  static getAuditClient(): IAuditLogClient {
    if (!this.auditClient) this.initialize()
    return this.auditClient
  }

  static getConnectorClient(): IConnectorPlatformClient {
    if (!this.connectorClient) this.initialize()
    return this.connectorClient
  }

  // ── Real Gateway clients (injected when GATEWAY_URL is configured) ─────────

  private static governanceClient: IGovernanceClient
  private static mcpConnectorClient: IMCPConnectorClient
  private static workflowClient: IWorkflowRealClient

  static initializeGatewayClients(gatewayUrl: string, gatewaySecret?: string) {
    const env: GatewayEnv = { gatewayUrl, gatewaySecret }
    this.governanceClient = new GovernanceClient(env)
    this.mcpConnectorClient = new MCPConnectorClient(env)
    this.workflowClient = new WorkflowRealClient(env)
  }

  static getGovernanceClient(): IGovernanceClient {
    if (!this.governanceClient) this.governanceClient = new MockGovernanceClient()
    return this.governanceClient
  }

  static getMCPConnectorClient(): IMCPConnectorClient {
    if (!this.mcpConnectorClient) this.mcpConnectorClient = new MockMCPConnectorClient()
    return this.mcpConnectorClient
  }

  static getWorkflowRealClient(): IWorkflowRealClient {
    if (!this.workflowClient) this.workflowClient = new MockWorkflowRealClient()
    return this.workflowClient
  }
}

// ============================================================================
// GATEWAY ENV — shared by all real client implementations
// ============================================================================

interface GatewayEnv {
  gatewayUrl: string
  gatewaySecret?: string
}

function makeHeaders(tenantId: string, env: GatewayEnv, extra: Record<string, string> = {}): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'x-tenant-id': tenantId,
    'x-service-key': env.gatewaySecret ?? '',
    'x-source': 'projection-engine',
    ...extra,
  }
}

async function gatewayFetch(env: GatewayEnv, path: string, tenantId: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(`${env.gatewayUrl}${path}`, {
    ...init,
    headers: { ...makeHeaders(tenantId, env), ...(init.headers as Record<string, string> | undefined) },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Gateway ${path} → ${res.status}: ${text}`)
  }
  const json = await res.json() as any
  return json?.data ?? json
}

// ============================================================================
// GOVERNANCE CLIENT
// ============================================================================

export interface IGovernanceClient {
  listProposals(tenantId: string, status?: string): Promise<any[]>
  getProposal(tenantId: string, proposalId: string): Promise<any>
  createProposal(tenantId: string, payload: Record<string, unknown>): Promise<any>
  approveProposal(tenantId: string, proposalId: string, actorId: string): Promise<any>
  rejectProposal(tenantId: string, proposalId: string, actorId: string, reason?: string): Promise<any>
  executeProposal(tenantId: string, proposalId: string): Promise<any>
  listPolicies(tenantId: string): Promise<any[]>
  getPendingApprovals(tenantId: string): Promise<any[]>
  approve(tenantId: string, actionId: string, actorId: string): Promise<any>
  reject(tenantId: string, actionId: string, actorId: string, reason?: string): Promise<any>
  getAuditLog(tenantId: string, filters?: Record<string, string>): Promise<any[]>
  getAuditSummary(tenantId: string): Promise<any>
  checkPolicy(tenantId: string, action: Record<string, unknown>): Promise<{ allowed: boolean; reason?: string }>
}

class GovernanceClient implements IGovernanceClient {
  constructor(private env: GatewayEnv) {}

  async listProposals(tenantId: string, status?: string): Promise<any[]> {
    const qs = status ? `?status=${status}` : ''
    const d = await gatewayFetch(this.env, `/v1/proposals${qs}`, tenantId)
    return Array.isArray(d) ? d : d?.proposals ?? []
  }

  async getProposal(tenantId: string, proposalId: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/proposals/${proposalId}`, tenantId)
  }

  async createProposal(tenantId: string, payload: Record<string, unknown>): Promise<any> {
    return gatewayFetch(this.env, `/v1/proposals`, tenantId, { method: 'POST', body: JSON.stringify(payload) })
  }

  async approveProposal(tenantId: string, proposalId: string, actorId: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/proposals/${proposalId}/approve`, tenantId, {
      method: 'POST', body: JSON.stringify({ actor: actorId }),
      headers: makeHeaders(tenantId, this.env, { 'x-user-id': actorId }),
    })
  }

  async rejectProposal(tenantId: string, proposalId: string, actorId: string, reason?: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/proposals/${proposalId}/reject`, tenantId, {
      method: 'POST', body: JSON.stringify({ actor: actorId, reason }),
      headers: makeHeaders(tenantId, this.env, { 'x-user-id': actorId }),
    })
  }

  async executeProposal(tenantId: string, proposalId: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/proposals/${proposalId}/execute`, tenantId, { method: 'POST', body: JSON.stringify({}) })
  }

  async listPolicies(tenantId: string): Promise<any[]> {
    const d = await gatewayFetch(this.env, `/v1/policies`, tenantId)
    return Array.isArray(d) ? d : d?.policies ?? []
  }

  async getPendingApprovals(tenantId: string): Promise<any[]> {
    const d = await gatewayFetch(this.env, `/v1/pending`, tenantId)
    return Array.isArray(d) ? d : d?.items ?? []
  }

  async approve(tenantId: string, actionId: string, actorId: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/approve`, tenantId, {
      method: 'POST', body: JSON.stringify({ action_id: actionId, actor: actorId }),
      headers: makeHeaders(tenantId, this.env, { 'x-user-id': actorId }),
    })
  }

  async reject(tenantId: string, actionId: string, actorId: string, reason?: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/reject`, tenantId, {
      method: 'POST', body: JSON.stringify({ action_id: actionId, actor: actorId, reason }),
      headers: makeHeaders(tenantId, this.env, { 'x-user-id': actorId }),
    })
  }

  async getAuditLog(tenantId: string, filters: Record<string, string> = {}): Promise<any[]> {
    const qs = new URLSearchParams(filters).toString()
    const d = await gatewayFetch(this.env, `/v1/audit${qs ? `?${qs}` : ''}`, tenantId)
    return Array.isArray(d) ? d : d?.events ?? []
  }

  async getAuditSummary(tenantId: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/audit/summary`, tenantId)
  }

  async checkPolicy(tenantId: string, action: Record<string, unknown>): Promise<{ allowed: boolean; reason?: string }> {
    return gatewayFetch(this.env, `/v1/check`, tenantId, { method: 'POST', body: JSON.stringify(action) })
  }
}

export class MockGovernanceClient implements IGovernanceClient {
  async listProposals(_t: string, status?: string): Promise<any[]> {
    return [
      { id: 'prop-1', title: 'Renew Acme Corp', type: 'renewal', status: status ?? 'pending_approval', created_at: new Date().toISOString() },
      { id: 'prop-2', title: 'Expand Widget Co', type: 'expansion', status: 'draft', created_at: new Date().toISOString() },
    ]
  }
  async getProposal(_t: string, id: string): Promise<any> { return { id, title: 'Mock proposal' } }
  async createProposal(_t: string, p: Record<string, unknown>): Promise<any> { return { id: 'new-prop', ...p } }
  async approveProposal(_t: string, id: string, _a: string): Promise<any> { return { id, status: 'approved' } }
  async rejectProposal(_t: string, id: string, _a: string, _r?: string): Promise<any> { return { id, status: 'rejected' } }
  async executeProposal(_t: string, id: string): Promise<any> { return { id, status: 'executing' } }
  async listPolicies(_t: string): Promise<any[]> {
    return [{ id: 'pol-1', name: 'Renewal Auto-Approve under $10k', status: 'active' }]
  }
  async getPendingApprovals(_t: string): Promise<any[]> {
    return [{ id: 'apr-1', action: 'Send renewal proposal', status: 'pending', created_at: new Date().toISOString() }]
  }
  async approve(_t: string, id: string, _a: string): Promise<any> { return { id, status: 'approved' } }
  async reject(_t: string, id: string, _a: string, _r?: string): Promise<any> { return { id, status: 'rejected' } }
  async getAuditLog(_t: string): Promise<any[]> {
    return [{ id: 'aud-1', event: 'proposal.created', timestamp: new Date().toISOString() }]
  }
  async getAuditSummary(_t: string): Promise<any> { return { total: 12, approved: 8, rejected: 2, pending: 2 } }
  async checkPolicy(_t: string, _a: Record<string, unknown>): Promise<{ allowed: boolean }> { return { allowed: true } }
}

// ============================================================================
// MCP CONNECTOR CLIENT
// ============================================================================

export interface IMCPConnectorClient {
  listSources(tenantId: string): Promise<any[]>
  getSource(tenantId: string, sourceId: string): Promise<any>
  listTools(tenantId: string): Promise<any[]>
  invokeTool(tenantId: string, toolName: string, input: Record<string, unknown>): Promise<any>
  getSchema(tenantId: string): Promise<any>
  getLogs(tenantId: string, filters?: Record<string, string>): Promise<any[]>
}

class MCPConnectorClient implements IMCPConnectorClient {
  constructor(private env: GatewayEnv) {}

  async listSources(tenantId: string): Promise<any[]> {
    const d = await gatewayFetch(this.env, `/v1/knowledge/memories`, tenantId)
    return Array.isArray(d) ? d : d?.sources ?? []
  }

  async getSource(tenantId: string, sourceId: string): Promise<any> {
    return gatewayFetch(this.env, `/v1/knowledge/memories/${sourceId}`, tenantId)
  }

  async listTools(tenantId: string): Promise<any[]> {
    const d = await gatewayFetch(this.env, `/tools`, tenantId)
    return Array.isArray(d) ? d : d?.tools ?? []
  }

  async invokeTool(tenantId: string, toolName: string, input: Record<string, unknown>): Promise<any> {
    return gatewayFetch(this.env, `/invoke`, tenantId, {
      method: 'POST', body: JSON.stringify({ tool: toolName, input }),
    })
  }

  async getSchema(tenantId: string): Promise<any> {
    const tools = await this.listTools(tenantId)
    return { tools, count: tools.length }
  }

  async getLogs(tenantId: string, filters: Record<string, string> = {}): Promise<any[]> {
    const qs = new URLSearchParams(filters).toString()
    const d = await gatewayFetch(this.env, `/api/v1/cognitive/audit${qs ? `?${qs}` : ''}`, tenantId)
    return Array.isArray(d) ? d : d?.events ?? []
  }
}

export class MockMCPConnectorClient implements IMCPConnectorClient {
  async listSources(_t: string): Promise<any[]> {
    return [
      { id: 'src-1', name: 'Coda Docs', type: 'knowledge', status: 'connected' },
      { id: 'src-2', name: 'Slack', type: 'communication', status: 'connected' },
      { id: 'src-3', name: 'CRM', type: 'crm', status: 'disconnected' },
    ]
  }
  async getSource(_t: string, id: string): Promise<any> { return { id, name: 'Mock source', status: 'connected' } }
  async listTools(_t: string): Promise<any[]> {
    return [
      { name: 'read_memory', description: 'Read from knowledge base', schema: {} },
      { name: 'write_memory', description: 'Write to knowledge base', schema: {} },
      { name: 'search_entities', description: 'Search organizational entities', schema: {} },
    ]
  }
  async invokeTool(_t: string, toolName: string, input: Record<string, unknown>): Promise<any> {
    return { tool: toolName, result: 'Mock result', input }
  }
  async getSchema(_t: string): Promise<any> {
    return { tools: await this.listTools(_t), count: 3 }
  }
  async getLogs(_t: string): Promise<any[]> {
    return [
      { id: 'log-1', tool: 'read_memory', status: 'success', timestamp: new Date().toISOString() },
      { id: 'log-2', tool: 'write_memory', status: 'success', timestamp: new Date(Date.now() - 3600000).toISOString() },
    ]
  }
}

// ============================================================================
// WORKFLOW REAL CLIENT
// ============================================================================

export interface IWorkflowRealClient {
  listWorkflows(tenantId: string, domain?: string): Promise<any[]>
  listTemplates(tenantId: string): Promise<any[]>
  triggerWorkflow(tenantId: string, workflowId: string, input: Record<string, unknown>): Promise<any>
  getExecutionLogs(tenantId: string, workflowId?: string): Promise<any[]>
}

class WorkflowRealClient implements IWorkflowRealClient {
  constructor(private env: GatewayEnv) {}

  async listWorkflows(tenantId: string, domain = 'workflows'): Promise<any[]> {
    const d = await gatewayFetch(this.env, `/api/v1/workspace/dashboard?domain=${domain}`, tenantId)
    return d?.workflows ?? d?.items ?? []
  }

  async listTemplates(tenantId: string): Promise<any[]> {
    const d = await gatewayFetch(this.env, `/api/v1/workspace/projection/workflows`, tenantId)
    return Array.isArray(d) ? d : d?.templates ?? []
  }

  async triggerWorkflow(tenantId: string, workflowId: string, input: Record<string, unknown>): Promise<any> {
    return gatewayFetch(this.env, `/api/v1/workspace/entities`, tenantId, {
      method: 'POST', body: JSON.stringify({ type: 'workflow_trigger', workflowId, input }),
    })
  }

  async getExecutionLogs(tenantId: string, workflowId?: string): Promise<any[]> {
    const d = await gatewayFetch(this.env, `/v1/memory/kanban-snapshot`, tenantId, {
      method: 'POST', body: JSON.stringify({ scope: 'workflow', workflowId }),
    })
    return Array.isArray(d) ? d : d?.logs ?? []
  }
}

export class MockWorkflowRealClient implements IWorkflowRealClient {
  async listWorkflows(_t: string): Promise<any[]> {
    return [
      { id: 'wf-1', name: 'Renewal Auto-Process', status: 'active', last_run: new Date(Date.now() - 3600000).toISOString() },
      { id: 'wf-2', name: 'Account Health Check', status: 'active', last_run: new Date(Date.now() - 86400000).toISOString() },
      { id: 'wf-3', name: 'Onboarding Pipeline', status: 'paused', last_run: new Date(Date.now() - 86400000 * 3).toISOString() },
    ]
  }
  async listTemplates(_t: string): Promise<any[]> {
    return [
      { id: 'tpl-1', name: 'CRM Sync', category: 'data', steps: 4 },
      { id: 'tpl-2', name: 'Alert Escalation', category: 'ops', steps: 3 },
    ]
  }
  async triggerWorkflow(_t: string, workflowId: string, input: Record<string, unknown>): Promise<any> {
    return { workflowId, status: 'triggered', runId: `run-${Date.now()}` }
  }
  async getExecutionLogs(_t: string, workflowId?: string): Promise<any[]> {
    return [
      { id: 'run-1', workflowId: workflowId ?? 'wf-1', status: 'completed', duration_ms: 1240, timestamp: new Date().toISOString() },
      { id: 'run-2', workflowId: workflowId ?? 'wf-1', status: 'failed', duration_ms: 320, error: 'Timeout', timestamp: new Date(Date.now() - 3600000).toISOString() },
    ]
  }
}
