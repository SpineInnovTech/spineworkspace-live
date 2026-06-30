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
  // Extended — used by Entity360Facade, TwinInterfaceFacade, AccountHealthFacade
  getEntity360(entityId: string): Promise<any>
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
}
