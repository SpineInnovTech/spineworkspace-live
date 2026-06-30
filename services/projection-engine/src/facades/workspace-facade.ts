/**
 * Workspace Projection Facade
 * ===========================
 * 
 * Business assembler for the Workspace projection.
 * Composes capabilities into the WorkspaceProjection DTO.
 * 
 * The Workspace Projection is the operational hub - everything the team needs
 * to see and do in a single, cohesive view.
 * 
 * Composed from:
 *   • Adaptive Spine → Entity360, Health Score, Metrics
 *   • Workspace Service → Tasks, Events, Documents
 *   • Intelligence → Signals, Insights, Recommendations
 *   • Audit Log → Recent Activity, Changes
 *   • Search Index → Search capabilities
 * 
 * Returns: WorkspaceProjection {
 *   overview: { health, metrics, kpis }
 *   execution: { tasks, workflows }
 *   intelligence: { signals, insights }
 *   collaboration: { activity }
 *   search: { index, capabilities }
 * }
 */

import { ProjectionContext } from '../types'
import {
  ServiceClientFactory,
  IAdaptiveSpineClient,
  IWorkspaceServiceClient,
  IIntelligenceServiceClient,
  IAuditLogClient,
  IConnectorPlatformClient,
} from '../service-clients'

export interface WorkspaceProjection {
  workspace_id: string
  tenant_id: string
  user_id: string
  timestamp: string
  
  // Tier 1: Operational (Required)
  overview: OverviewSection
  execution: ExecutionSection
  intelligence: IntelligenceSection
  collaboration: CollaborationSection
  search: SearchSection
  
  // Tier 2: Optional
  calendar?: CalendarSection
  email?: EmailSection
  documents?: DocumentsSection
}

export interface OverviewSection {
  health_score: number
  health_status: 'healthy' | 'warning' | 'critical'
  metrics: {
    total_revenue: number
    active_customers: number
    pending_tasks: number
    open_items: number
    last_updated: string
  }
  kpis: KPICard[]
}

export interface KPICard {
  id: string
  title: string
  value: string | number
  unit?: string
  trend?: 'up' | 'down' | 'flat'
  trend_percent?: number
  icon?: string
  color?: string
}

export interface ExecutionSection {
  tasks: Task[]
  pending_count: number
  overdue_count: number
  workflows: Workflow[]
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

export interface IntelligenceSection {
  signals: Signal[]
  insights: Insight[]
  recommendations: Recommendation[]
}

export interface Signal {
  id: string
  type: 'risk' | 'trend' | 'opportunity' | 'metric'
  title: string
  description?: string
  severity: 'low' | 'medium' | 'high'
  confidence: number
  timestamp: string
}

export interface Insight {
  id: string
  category: string
  title: string
  summary: string
  recommendation?: string
  impact?: string
}

export interface Recommendation {
  id: string
  action: string
  rationale: string
  priority: number
}

export interface CollaborationSection {
  activity: ActivityItem[]
  recent_count: number
}

export interface ActivityItem {
  id: string
  action: string
  entity_type: string
  entity_name: string
  entity_id: string
  actor?: string
  timestamp: string
  metadata?: Record<string, unknown>
}

export interface SearchSection {
  enabled: boolean
  placeholder: string
  recent_queries: string[]
  suggestions_available: boolean
}

export interface CalendarSection {
  events: CalendarEvent[]
  upcoming_count: number
}

export interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  attendees?: number
}

export interface EmailSection {
  messages: EmailMessage[]
  unread_count: number
}

export interface EmailMessage {
  id: string
  subject: string
  from: string
  timestamp: string
  preview?: string
}

export interface DocumentsSection {
  recent: Document[]
  count: number
}

export interface Document {
  id: string
  name: string
  type: string
  updated: string
}

// ============================================================================
// WORKSPACE FACADE
// ============================================================================

export class WorkspaceFacade {
  private spineClient: IAdaptiveSpineClient
  private workspaceClient: IWorkspaceServiceClient
  private intelligenceClient: IIntelligenceServiceClient
  private auditClient: IAuditLogClient
  private connectorClient: IConnectorPlatformClient

  constructor() {
    this.spineClient = ServiceClientFactory.getSpineClient()
    this.workspaceClient = ServiceClientFactory.getWorkspaceClient()
    this.intelligenceClient = ServiceClientFactory.getIntelligenceClient()
    this.auditClient = ServiceClientFactory.getAuditClient()
    this.connectorClient = ServiceClientFactory.getConnectorClient()
  }

  /**
   * Assemble the complete Workspace Projection from capabilities
   * 
   * This is where business logic happens:
   * - Fetch data from multiple capabilities (in parallel)
   * - Transform and compose into semantic sections
   * - Apply filtering based on user context (role, tier, device)
   * - Cache if appropriate
   * 
   * Per Platform Thesis §7: Service topology is hidden from frontend.
   * Frontend doesn't know about Spine, Workspace Service, Intelligence, etc.
   * It only knows about WorkspaceProjection sections.
   */
  async buildProjection(context: ProjectionContext): Promise<WorkspaceProjection> {
    try {
      // Fetch from all capabilities in parallel
      const [healthResult, metricsResult, tasksResult, signalsResult, activityResult] = await Promise.allSettled([
        this.spineClient.getHealth(context.workspace_id),
        this.spineClient.getMetrics(context.workspace_id, 'last_30_days'),
        this.workspaceClient.getTasks(context.workspace_id, context.user_id, context.role),
        this.intelligenceClient.getSignals(context.workspace_id, 10),
        this.auditClient.getActivity(context.workspace_id, 5),
      ])

      // Extract successful results, default to null on failure
      const health = healthResult.status === 'fulfilled' ? healthResult.value : null
      const metrics = metricsResult.status === 'fulfilled' ? metricsResult.value : null
      const tasks = tasksResult.status === 'fulfilled' ? tasksResult.value : []
      const signals = signalsResult.status === 'fulfilled' ? signalsResult.value : []
      const activity = activityResult.status === 'fulfilled' ? activityResult.value : []

      // Apply context-based filtering (Per Platform Thesis §3)
      const filteredTasks = this.filterTasksByContext(tasks, context)
      const filteredSignals = this.filterSignalsByContext(signals, context)
      const filteredActivity = this.filterActivityByContext(activity, context)

      // Fetch workflows separately
      const workflowsResult = await Promise.allSettled([
        this.workspaceClient.getWorkflows(context.workspace_id),
        this.intelligenceClient.getInsights(context.workspace_id, 5),
        this.intelligenceClient.getRecommendations(context.workspace_id, 3),
      ])

      const workflows = workflowsResult[0].status === 'fulfilled' ? workflowsResult[0].value : []
      const insights = workflowsResult[1].status === 'fulfilled' ? workflowsResult[1].value : []
      const recommendations = workflowsResult[2].status === 'fulfilled' ? workflowsResult[2].value : []

      // Compose into semantic sections (Per Platform Thesis §4: Semantic sections, not widgets)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        
        overview: {
          health_score: health?.health_score ?? 50,
          health_status: health?.health_status ?? 'warning',
          metrics: metrics || {
            total_revenue: 0,
            active_customers: 0,
            pending_tasks: 0,
            open_items: 0,
            last_updated: new Date().toISOString(),
          },
          kpis: this.computeKPIs(health, metrics, filteredTasks),
        },
        
        execution: {
          tasks: filteredTasks.slice(0, 10),
          pending_count: filteredTasks.filter(t => t.status === 'pending').length,
          overdue_count: filteredTasks.filter(t => {
            return t.status !== 'completed' && new Date(t.due_date) < new Date()
          }).length,
          workflows: workflows,
        },
        
        intelligence: {
          signals: filteredSignals.slice(0, 5),
          insights: insights,
          recommendations: recommendations,
        },
        
        collaboration: {
          activity: filteredActivity.slice(0, 5),
          recent_count: filteredActivity.length,
        },
        
        search: {
          enabled: true,
          placeholder: 'Search tasks, entities, documents...',
          recent_queries: [],
          suggestions_available: true,
        },
      }
    } catch (error) {
      console.error('[v0] WorkspaceFacade.buildProjection error:', error)
      // Return safe defaults if assembly fails
      return this.getErrorProjection(context, error instanceof Error ? error.message : 'Unknown error')
    }
  }

  /**
   * Filter tasks based on context (role, permissions, tier)
   */
  private filterTasksByContext(tasks: any[], context: ProjectionContext): any[] {
    let filtered = [...tasks]

    // Role-based filtering
    if (context.role === 'viewer') {
      // Viewers can only see read-only task info
      filtered = filtered.map(t => ({ ...t, editable: false }))
    }

    // Tier-based filtering (Pro tier: all tasks, Free tier: top 5)
    if (context.tier === 'free') {
      filtered = filtered.slice(0, 5)
    }

    return filtered
  }

  /**
   * Filter signals based on context (role, tier, device)
   */
  private filterSignalsByContext(signals: any[], context: ProjectionContext): any[] {
    let filtered = [...signals]

    // Tier-based: Free gets basic signals only
    if (context.tier === 'free') {
      filtered = filtered.filter(s => s.severity === 'high').slice(0, 3)
    }

    // Device-based: Mobile gets fewer signals
    if (context.device === 'mobile') {
      filtered = filtered.slice(0, 3)
    }

    return filtered
  }

  /**
   * Filter activity based on context
   */
  private filterActivityByContext(activity: any[], context: ProjectionContext): any[] {
    let filtered = [...activity]

    // Device-based: Mobile gets less activity
    if (context.device === 'mobile') {
      filtered = filtered.slice(0, 3)
    }

    return filtered
  }

  /**
   * Compute KPIs from health and metrics
   */
  private computeKPIs(health: any, metrics: any, tasks: any[]): KPICard[] {
    return [
      {
        id: 'kpi-revenue',
        title: 'Total Revenue',
        value: metrics?.total_revenue ? `₹${(metrics.total_revenue / 100000).toFixed(1)}L` : '—',
        trend: 'up',
        trend_percent: 12,
      },
      {
        id: 'kpi-customers',
        title: 'Active Customers',
        value: metrics?.active_customers ?? 0,
        trend: 'up',
        trend_percent: 5,
      },
      {
        id: 'kpi-tasks',
        title: 'Pending Tasks',
        value: tasks?.filter((t: any) => t.status === 'pending').length ?? 0,
        trend: 'down',
        trend_percent: -8,
      },
      {
        id: 'kpi-health',
        title: 'Health Score',
        value: health?.health_score ? `${health.health_score}%` : '—',
        trend: 'up',
        trend_percent: 3,
      },
    ]
  }

  /**
   * Return safe defaults if projection assembly fails
   */
  private getErrorProjection(context: ProjectionContext, errorMessage: string): WorkspaceProjection {
    return {
      workspace_id: context.workspace_id,
      tenant_id: context.tenant_id,
      user_id: context.user_id,
      timestamp: new Date().toISOString(),
      overview: {
        health_score: 0,
        health_status: 'critical',
        metrics: { total_revenue: 0, active_customers: 0, pending_tasks: 0, open_items: 0, last_updated: new Date().toISOString() },
        kpis: [],
      },
      execution: { tasks: [], pending_count: 0, overdue_count: 0, workflows: [] },
      intelligence: { signals: [{ id: 'error', type: 'risk', title: 'Service unavailable', description: errorMessage, severity: 'high', confidence: 1, timestamp: new Date().toISOString() }], insights: [], recommendations: [] },
      collaboration: { activity: [], recent_count: 0 },
      search: { enabled: false, placeholder: '', recent_queries: [], suggestions_available: false },
    }
  }
}

export default WorkspaceFacade
