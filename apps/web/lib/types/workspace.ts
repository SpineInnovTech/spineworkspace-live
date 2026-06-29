/**
 * Workspace Dashboard DTO
 *
 * Single response object from sdk.workspace.dashboard()
 * Contains everything needed to render the complete dashboard
 * No frontend should compose multiple requests
 */

export interface WorkspaceMetrics {
  total_revenue?: number;
  active_customers?: number;
  mrr?: number;
  pipeline?: number;
  churn_rate?: number;
}

export interface Task {
  id: string;
  title: string;
  status: "pending" | "completed" | "in-progress";
  priority: "low" | "medium" | "high";
  due_date?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start_time: string;
  end_time?: string;
  event_type: "meeting" | "call" | "break" | "focus";
}

export interface Email {
  id: string;
  sender_name: string;
  subject: string;
  preview: string;
  is_read: boolean;
  is_starred: boolean;
  received_at: string;
}

export interface Document {
  id: string;
  name: string;
  file_type: "document" | "spreadsheet" | "presentation" | "image" | "folder";
}

export interface Activity {
  id: string;
  action: string;
  entity_name: string;
  entity_type: "task" | "email" | "document" | "event" | "file";
  timestamp: string;
}

export interface Insight {
  id: string;
  title: string;
  description?: string;
  type: "risk" | "trend" | "opportunity" | "metric";
}

export interface WorkspaceDashboard {
  // Identifiers
  workspace_id: string;
  user_id: string;

  // Health & Status
  health_score: number;

  // Collections (all needed for dashboard rendering)
  metrics: WorkspaceMetrics;
  tasks: Task[];
  calendar_events: CalendarEvent[];
  emails: Email[];
  documents: Document[];
  activity: Activity[];
  insights: Insight[];

  // Timestamps
  fetched_at: string;
}
