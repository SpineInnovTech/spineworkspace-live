/**
 * WorkspaceDashboard DTO
 * 
 * Single contract for the frontend dashboard.
 * The backend Projection Builder orchestrates all data into this shape.
 * Frontend never calls individual services - only consumes this DTO.
 */

export interface WorkspaceMetrics {
  total_revenue?: number
  active_customers?: number
  pending_tasks?: number
  sync_status?: string
}

export interface DashboardTask {
  id: string
  title: string
  status: 'pending' | 'in_progress' | 'completed'
  priority: 'high' | 'medium' | 'low'
  due_date?: string
  assigned_to?: string
  created_at: string
}

export interface DashboardActivity {
  id: string
  type: string
  entity_type: string
  entity_id: string
  entity_name: string
  action: string
  user_id: string
  user_name?: string
  timestamp: string
  metadata?: Record<string, any>
}

export interface DashboardInsight {
  id: string
  type: 'risk' | 'trend' | 'opportunity' | 'metric'
  title: string
  description?: string
  severity: 'high' | 'medium' | 'low'
  confidence: number
}

export interface DashboardSearch {
  query: string
  recent_queries: string[]
  suggestions: string[]
}

export interface DashboardCalendarEvent {
  id: string
  title: string
  start_date: string
  end_date?: string
  location?: string
  attendees?: string[]
}

export interface DashboardEmail {
  id: string
  from: string
  subject: string
  preview: string
  timestamp: string
  unread: boolean
}

export interface DashboardDocument {
  id: string
  name: string
  type: string
  size: number
  updated_at: string
  owner?: string
}

/**
 * WorkspaceDashboard
 * 
 * This is THE ONLY object the frontend needs.
 * Everything else is implementation detail on the backend.
 * 
 * Tier 1 (Must work): metrics, tasks, activity, insights, search
 * Tier 2 (Nice to have): calendar, email, documents
 * Tier 3 (Can wait): webhooks, integrations, notifications
 */
export interface WorkspaceDashboard {
  // Tier 1: Core operational data
  health_score: number
  metrics: WorkspaceMetrics
  tasks: DashboardTask[]
  activity: DashboardActivity[]
  insights: DashboardInsight[]
  search: DashboardSearch

  // Tier 2: Optional data
  calendar?: DashboardCalendarEvent[]
  email?: DashboardEmail[]
  documents?: DashboardDocument[]

  // Metadata
  last_updated: string
  next_sync: string
}
