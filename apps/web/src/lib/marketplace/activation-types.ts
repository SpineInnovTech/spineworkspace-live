/**
 * Enterprise Activation Hub — Types and Configuration
 * Outcome-led discovery modes: Solution Packs, Departments & Functions, Applications
 * Continuity Rail: Connect → Discover → Map → Memory → Entity360 → Twin → Sync → Active
 *
 * Customer Zero V0: AI continuity first (ChatGPT, Claude, Perplexity), then business systems
 */

export type ActivationMode = "packs" | "departments" | "applications";
export type ConnectorClass = "ai_surface" | "knowledge" | "engineering" | "runtime" | "crm" | "communication" | "automation";
export type AISurfaceType = "chatgpt" | "claude" | "perplexity" | "gemini" | "copilot";
export type ActivationStage =
  | "ready"
  | "connecting"
  | "discovering"
  | "mapping_review"
  | "activation_ready"
  | "activating"
  | "activated";

export interface ActivationConnector {
  id: string;
  name: string;
  icon: string;
  domain: string;
  connectorClass: ConnectorClass;
  status: "connected" | "available" | "error" | "syncing";
  stage: ActivationStage;
  lastSync: string | null;
  entitiesSynced: number;

  // Continuity Rail Telemetry
  mappingConfidence: number; // 0-100
  schemaVersion: string;
  schemaDrift: boolean;
  syncHealth: "healthy" | "warning" | "error";
  memoryEntities: number;
  entity360Coverage: number; // 0-100
  twinReady: boolean;
  continuityScore: number; // 0-100
}

// AI Surface specific discovery model
export interface AISurfaceDiscovery {
  connector: AISurfaceType;
  conversations: number;
  threads: number;
  projects: number;
  artifacts: number;
  sources: number;
  decisions: number;
  topics: string[];
  unresolvedWork: string[];
  contextTransitions: Array<{ date: string; summary: string }>;
}

export interface AIContextEntity {
  type: "conversation" | "work" | "decision" | "artifact" | "research" | "source" | "topic" | "question" | "action";
  id: string;
  title: string;
  source: AISurfaceType;
  createdAt: string;
  updatedAt: string;
  summary?: string;
  relatedEntities?: string[];
}

export interface SolutionPack {
  id: string;
  name: string;
  department: string;
  tagline: string;
  outcome: string; // e.g., "Never lose customer context"
  icon: string;
  featured: boolean;
  primaryEntity: string;
  requiredConnectors: string[];
  optionalConnectors: string[];
  discoveredEntities: string[];
  mappingExceptions: string[];
  readinessScore: number; // 0-100
  activationStatus: "ready" | "in_progress" | "active";
  unlockedCapabilities: string[];
}

export interface DepartmentActivation {
  code: string;
  name: string;
  tagline: string;
  icon: string;
  packs: SolutionPack[];
  readiness: number; // 0-100
  activeConnectors: number;
  totalConnectors: number;
}

export interface ContinuityRailStage {
  stage: ActivationStage;
  label: string;
  description: string;
  icon: string;
  status: "pending" | "in_progress" | "complete" | "error";
  evidence?: string[];
}

export const SOLUTION_PACKS: Record<string, SolutionPack> = {
  cs_continuity: {
    id: "cs_continuity",
    name: "Customer Success Continuity",
    department: "cs",
    tagline: "Never lose customer context",
    outcome:
      "Unify account context from Salesforce, engagement from Slack, support from Zendesk, and product adoption from your usage API—then surface signals, proposals, and capabilities to CSMs in one operational view.",
    icon: "Users",
    featured: true,
    primaryEntity: "Accounts",
    requiredConnectors: ["salesforce"],
    optionalConnectors: ["slack", "zendesk", "hubspot", "hubspot_api"],
    discoveredEntities: ["Accounts", "Contacts", "Activities", "Support Tickets"],
    mappingExceptions: [],
    readinessScore: 85,
    activationStatus: "active",
    unlockedCapabilities: [
      "Account Health Monitoring",
      "Renewal Prediction",
      "Engagement Intelligence",
      "Churn Risk Detection",
      "Expansion Recommendations",
    ],
  },
  sales_pipeline: {
    id: "sales_pipeline",
    name: "Sales Pipeline Continuity",
    department: "sales",
    tagline: "Intelligent deal acceleration",
    outcome:
      "Connect Salesforce deals with Slack discussions, email records, and proposal tools—surface bottlenecks, engagement gaps, and next-best-action recommendations.",
    icon: "Briefcase",
    featured: false,
    primaryEntity: "Deals",
    requiredConnectors: ["salesforce"],
    optionalConnectors: ["slack", "hubspot", "outreach"],
    discoveredEntities: ["Deals", "Opportunities", "Activities", "Email Threads"],
    mappingExceptions: [],
    readinessScore: 78,
    activationStatus: "in_progress",
    unlockedCapabilities: [
      "Deal Health Scoring",
      "Activity Intelligence",
      "Stalled Deal Detection",
      "Win/Loss Analysis",
    ],
  },
  ops_reporting: {
    id: "ops_reporting",
    name: "Operations Intelligence",
    department: "revops",
    tagline: "Automated revenue reporting",
    outcome:
      "Normalize revenue data from Salesforce, billing from Stripe, and finance from QuickBooks—unified view of ARR, NRR, GRR, pipeline, and forecast with zero manual entry.",
    icon: "BarChart3",
    featured: false,
    primaryEntity: "Pipeline slices",
    requiredConnectors: ["salesforce", "stripe"],
    optionalConnectors: ["quickbooks", "xero"],
    discoveredEntities: ["Revenue", "Forecasts", "Billing", "Contracts"],
    mappingExceptions: [],
    readinessScore: 92,
    activationStatus: "active",
    unlockedCapabilities: [
      "Forecast Automation",
      "Revenue Recognition",
      "Billing Reconciliation",
      "Comp Plan Modeling",
    ],
  },
};

export const DEPARTMENTS: Record<string, DepartmentActivation> = {
  cs: {
    code: "cs",
    name: "Customer Success",
    tagline: "Retention, expansion, and renewal",
    icon: "Users",
    packs: [SOLUTION_PACKS.cs_continuity],
    readiness: 85,
    activeConnectors: 3,
    totalConnectors: 5,
  },
  sales: {
    code: "sales",
    name: "Sales",
    tagline: "Pipeline, deals, and forecast",
    icon: "Briefcase",
    packs: [SOLUTION_PACKS.sales_pipeline],
    readiness: 78,
    activeConnectors: 2,
    totalConnectors: 4,
  },
  revops: {
    code: "revops",
    name: "Revenue Operations",
    tagline: "ARR, NRR/GRR and forecast hygiene",
    icon: "BarChart3",
    packs: [SOLUTION_PACKS.ops_reporting],
    readiness: 92,
    activeConnectors: 2,
    totalConnectors: 4,
  },
};

export const CONTINUITY_RAIL: Record<ActivationStage, ContinuityRailStage> = {
  ready: {
    stage: "ready",
    label: "Ready",
    description: "Connector available to authenticate",
    icon: "Plug",
    status: "pending",
  },
  connecting: {
    stage: "connecting",
    label: "Connect",
    description: "Authenticating with the source system",
    icon: "LinkIcon",
    status: "in_progress",
  },
  discovering: {
    stage: "discovering",
    label: "Discover",
    description: "Exploring schema and available entities",
    icon: "Search",
    status: "in_progress",
  },
  mapping_review: {
    stage: "mapping_review",
    label: "Map",
    description: "Reviewing and resolving entity mappings",
    icon: "Database",
    status: "pending",
  },
  activation_ready: {
    stage: "activation_ready",
    label: "Ready to Activate",
    description: "All mappings complete; ready to sync",
    icon: "Check",
    status: "complete",
  },
  activating: {
    stage: "activating",
    label: "Sync",
    description: "Continuous synchronization with source system",
    icon: "RefreshCw",
    status: "in_progress",
  },
  activated: {
    stage: "activated",
    label: "Active",
    description: "Fully synced and continuity operational",
    icon: "Activity",
    status: "complete",
  },
};
