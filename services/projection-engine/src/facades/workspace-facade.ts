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
  /**
   * Assemble the complete Workspace Projection from capabilities
   * 
   * This is where business logic happens:
   * - Fetch data from multiple capabilities
   * - Transform and compose into semantic sections
   * - Apply filtering based on user context
   * - Cache if appropriate
   */
  async buildProjection(context: ProjectionContext): Promise<WorkspaceProjection> {
    // TODO: Implement actual capability calls
    // For now, return mock data with correct shape
    
    return {
      workspace_id: context.workspace_id,
      tenant_id: context.tenant_id,
      user_id: context.user_id,
      timestamp: new Date().toISOString(),
      
      overview: {
        health_score: 87,
        health_status: 'healthy',
        metrics: {
          total_revenue: 2600000,
          active_customers: 12,
          pending_tasks: 3,
          open_items: 8,
          last_updated: new Date().toISOString(),
        },
        kpis: [
          {
            id: 'kpi-revenue',
            title: 'Total Revenue',
            value: '₹26L',
            trend: 'up',
            trend_percent: 12,
          },
          {
            id: 'kpi-customers',
            title: 'Active Customers',
            value: 12,
            trend: 'up',
            trend_percent: 5,
          },
          {
            id: 'kpi-tasks',
            title: 'Pending Tasks',
            value: 3,
            trend: 'down',
            trend_percent: -8,
          },
          {
            id: 'kpi-health',
            title: 'Health Score',
            value: '87%',
            trend: 'up',
            trend_percent: 3,
          },
        ],
      },
      
      execution: {
        tasks: [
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
        ],
        pending_count: 2,
        overdue_count: 0,
        workflows: [
          {
            id: 'wf-1',
            name: 'Sales Pipeline',
            status: 'active',
            progress: 65,
          },
        ],
      },
      
      intelligence: {
        signals: [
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
          {
            id: 'signal-3',
            type: 'opportunity',
            title: 'Upsell potential',
            description: '3 customers eligible for tier upgrade',
            severity: 'medium',
            confidence: 0.78,
            timestamp: new Date(Date.now() - 10800000).toISOString(),
          },
        ],
        insights: [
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
        ],
        recommendations: [
          {
            id: 'rec-1',
            action: 'Schedule QBR with top 3 accounts',
            rationale: 'Proactive engagement reduces churn risk',
            priority: 1,
          },
          {
            id: 'rec-2',
            action: 'Launch expansion campaign',
            rationale: 'Revenue trending above forecast',
            priority: 2,
          },
        ],
      },
      
      collaboration: {
        activity: [
          {
            id: 'activity-1',
            action: 'created',
            entity_type: 'task',
            entity_name: 'Follow up with Acme Corp',
            entity_id: 'task-1',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: 'activity-2',
            action: 'updated',
            entity_type: 'email',
            entity_name: 'Proposal for Widget Co',
            entity_id: 'email-2',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
          },
          {
            id: 'activity-3',
            action: 'completed',
            entity_type: 'task',
            entity_name: 'Review Q3 metrics',
            entity_id: 'task-3',
            timestamp: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
        recent_count: 15,
      },
      
      search: {
        enabled: true,
        placeholder: 'Search tasks, entities, documents...',
        recent_queries: [],
        suggestions_available: true,
      },
    }
  }
  
  /**
   * Transform capabilities into sections based on context
   * This is where filtering, sorting, and role-based customization happen
   */
  private async transformSections(context: ProjectionContext, projection: WorkspaceProjection): Promise<WorkspaceProjection> {
    // Apply user role filtering
    if (context.role === 'viewer') {
      // Hide sensitive data
      projection.overview.metrics.total_revenue = undefined as any
    }
    
    // Apply feature flags
    if (!context.features.includes('ai-insights')) {
      projection.intelligence.recommendations = []
    }
    
    // Apply device optimization
    if (context.device === 'mobile') {
      // Limit data payloads for mobile
      projection.collaboration.activity = projection.collaboration.activity.slice(0, 3)
    }
    
    return projection
  }
}

export default WorkspaceFacade
