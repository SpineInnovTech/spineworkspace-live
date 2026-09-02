/**
 * Projection Layers: L1 (Workbench) and L2 (Twin Memory + Knowledge)
 *
 * L1: Renders operational domain to user interface (Workbench Projection)
 * L2: Stores twins, patterns, knowledge, and learned context (Twin Memory Layer)
 */

import { z } from "zod";

// ============================================================================
// L1 PROJECTION LAYER — Renders Operational Domain to Workbench UI
// ============================================================================

export type WorkbenchType =
  | "sales"
  | "cs"
  | "finance"
  | "support"
  | "marketing"
  | "engineering"
  | "operations"
  | "legal"
  | "hr"
  | "projects"
  | "product"
  | "data";

/**
 * Projection: mapping from operational domain to UI workbench
 * Each workbench is a lens on the unified data, tailored for a specific role
 */
export interface L1Projection {
  workbench: WorkbenchType;
  user_role: string;
  domain: string; // Which operational domain this projects to
  layout: "dashboard" | "kanban" | "timeline" | "list" | "grid";
  metrics: MetricProjection[];
  widgets: WidgetProjection[];
  quick_actions: QuickActionProjection[];
  filters: FilterProjection[];
  permissions: PermissionSet;
}

export interface MetricProjection {
  id: string;
  title: string;
  value: number | string;
  trend: "up" | "down" | "stable";
  trend_percent: number;
  format: "number" | "percent" | "currency" | "duration";
  target?: number;
  comparison_period?: string;
}

export interface WidgetProjection {
  id: string;
  type: "chart" | "table" | "card" | "custom";
  title: string;
  data_source: string;
  refresh_interval?: number;
  height?: "small" | "medium" | "large";
}

export interface QuickActionProjection {
  id: string;
  label: string;
  icon: string;
  action: string;
  requires_permission?: string;
  context?: Record<string, any>;
}

export interface FilterProjection {
  id: string;
  type: "select" | "date_range" | "search" | "multi_select";
  label: string;
  values?: Array<{ label: string; value: string }>;
}

export interface PermissionSet {
  view: string[];
  edit: string[];
  delete: string[];
  approve: string[];
}

/**
 * Workbench context: current user's view into the system
 */
export interface WorkbenchContext {
  workbench: WorkbenchType;
  user_id: string;
  org_id: string;
  active_filters: Record<string, any>;
  time_range: TimeRange;
  preferences: UserPreferences;
}

export interface TimeRange {
  start: Date;
  end: Date;
  label: "today" | "week" | "month" | "quarter" | "year" | "custom";
}

export interface UserPreferences {
  theme: "light" | "dark";
  metrics_visible: string[];
  layout_preference: string;
  default_filters: Record<string, any>;
}

// ============================================================================
// L2 LAYER — Twin Memory, Knowledge, and Learned Context
// ============================================================================

/**
 * Twin: learned pattern or insight about operational behavior
 * Examples:
 * - "Sales reps close deals 40% faster when they schedule 3+ meetings"
 * - "Accounts with <5 daily active users churn 60% within 90 days"
 * - "High-engagement leads require average 2.3 touches before moving to negotiation"
 */
export interface Twin {
  id: string;
  type: "correlation" | "pattern" | "anomaly" | "recommendation" | "prediction";
  source_domain: string;
  source_connector: string;
  discovered_at: Date;
  confidence: number; // 0-1: how confident is this pattern?
  frequency: number; // How often observed?
  entities_affected: string[]; // lead, opportunity, contact, etc.
  merge_fields_involved: string[];
  rule: TwinRule;
  metadata: Record<string, any>;
  tags: string[];
}

export interface TwinRule {
  condition: string; // e.g., "engagement_score > 70 AND response_time < 4h"
  outcome: string; // e.g., "deal_velocity_increase"
  impact: {
    metric: string;
    direction: "positive" | "negative";
    magnitude: number; // % change or absolute
  };
  applicable_to: string[]; // workbenches this applies to
}

/**
 * Knowledge: learned facts, best practices, and institutional memory
 */
export interface KnowledgeDocument {
  id: string;
  type: "playbook" | "best_practice" | "template" | "research" | "decision_log";
  title: string;
  domain: string;
  workbench: WorkbenchType;
  content: string;
  created_at: Date;
  updated_at: Date;
  created_by: string;
  tags: string[];
  twins_associated: string[]; // Links to Twin IDs
  approval_status: "draft" | "pending" | "approved" | "archived";
  version: number;
}

/**
 * Twin Memory: persistent store of learned patterns, twins, and knowledge
 */
export interface TwinMemory {
  org_id: string;
  created_at: Date;
  last_updated: Date;
  twins: Twin[];
  knowledge: KnowledgeDocument[];
  insights: Insight[];
  correlations: Correlation[];
  rules: MemoryRule[];
}

/**
 * Insight: actionable conclusion from twin analysis
 */
export interface Insight {
  id: string;
  twin_id: string;
  title: string;
  description: string;
  recommendation: string;
  affected_workbenches: WorkbenchType[];
  priority: "low" | "medium" | "high" | "critical";
  generated_at: Date;
  relevant_records: Array<{ entity_type: string; entity_id: string }>;
}

/**
 * Correlation: relationship between two patterns or twins
 */
export interface Correlation {
  id: string;
  twin_a: string;
  twin_b: string;
  correlation_strength: number; // 0-1
  direction: "positive" | "negative" | "neutral";
  discovered_at: Date;
  explanation: string;
}

/**
 * Memory Rule: actionable rule derived from twins
 * Can trigger automation, alerts, or recommendations
 */
export interface MemoryRule {
  id: string;
  name: string;
  condition: string;
  action: "alert" | "recommend" | "automate" | "flag";
  target_workbenches: WorkbenchType[];
  enabled: boolean;
  created_at: Date;
  accuracy_score: number;
}

// ============================================================================
// TWIN WORKBENCH — Surface for Viewing Twins and Patterns
// ============================================================================

/**
 * Twin Workbench: dedicated interface for exploring learned patterns
 * Shows: what we've learned, confidence levels, impact analysis, related records
 */
export interface TwinWorkbench {
  workbench: "twins";
  user_role: string;
  layout: "dashboard" | "kanban" | "timeline" | "list" | "grid";
  metrics: MetricProjection[];
  widgets: WidgetProjection[];
  quick_actions: QuickActionProjection[];
  twins_view: TwinViewMode;
  selected_twin?: Twin;
  related_insights: Insight[];
  impact_analysis: ImpactAnalysis;
  permissions: PermissionSet;
}

export type TwinViewMode = "discovery" | "correlation_map" | "timeline" | "impact" | "approval";

export interface ImpactAnalysis {
  affected_entities: number;
  estimated_revenue_impact: number;
  confidence_level: number;
  time_to_impact: string;
  recommended_actions: string[];
}

/**
 * Twin Pattern Timeline: shows how patterns evolve over time
 */
export interface TwinTimeline {
  pattern_id: string;
  events: TwinEvent[];
  trend: "strengthening" | "weakening" | "stable";
  velocity: number; // How fast is this pattern changing?
}

export interface TwinEvent {
  timestamp: Date;
  event_type: "discovered" | "validated" | "invalidated" | "refined";
  confidence: number;
  supporting_records: number;
}

// ============================================================================
// ZYGOTIC SCHEMAS — Runtime Validation
// ============================================================================

const TwinRuleSchema = z.object({
  condition: z.string(),
  outcome: z.string(),
  impact: z.object({
    metric: z.string(),
    direction: z.enum(["positive", "negative"]),
    magnitude: z.number(),
  }),
  applicable_to: z.array(z.string()),
});

export const TwinSchema = z.object({
  id: z.string(),
  type: z.enum(["correlation", "pattern", "anomaly", "recommendation", "prediction"]),
  source_domain: z.string(),
  source_connector: z.string(),
  discovered_at: z.date(),
  confidence: z.number().min(0).max(1),
  frequency: z.number(),
  entities_affected: z.array(z.string()),
  merge_fields_involved: z.array(z.string()),
  rule: TwinRuleSchema,
  metadata: z.record(z.any()).optional(),
  tags: z.array(z.string()),
});

export const KnowledgeDocumentSchema = z.object({
  id: z.string(),
  type: z.enum(["playbook", "best_practice", "template", "research", "decision_log"]),
  title: z.string(),
  domain: z.string(),
  workbench: z.string(),
  content: z.string(),
  created_at: z.date(),
  updated_at: z.date(),
  created_by: z.string(),
  tags: z.array(z.string()),
  twins_associated: z.array(z.string()),
  approval_status: z.enum(["draft", "pending", "approved", "archived"]),
  version: z.number(),
});

export const TwinMemorySchema = z.object({
  org_id: z.string(),
  created_at: z.date(),
  last_updated: z.date(),
  twins: z.array(TwinSchema),
  knowledge: z.array(KnowledgeDocumentSchema),
  insights: z.array(z.record(z.any())),
  correlations: z.array(z.record(z.any())),
  rules: z.array(z.record(z.any())),
});
