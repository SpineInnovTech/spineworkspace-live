// ─── Core Entity Types ────────────────────────────────────────────────────────

export type Signal = {
  id: string;
  type: "overdue" | "deal" | "client_risk" | "approval" | "agent" | "memory";
  title: string;
  description: string;
  urgency: "critical" | "high" | "medium" | "low";
  time: string;
  contextChips: ContextChip;
  module?: string;
  href?: string;
};

export type PriorityItem = {
  id: string;
  title: string;
  whyNow: string;
  due: string;
  assignees: string[];
  urgency: "critical" | "high" | "medium" | "low";
  module: string;
  href: string;
  contextChips: ContextChip;
  twinRecommendation?: string;
  status: "pending" | "in_progress" | "done" | "deferred";
};

export type ContextChip = {
  memories?: number;
  rulesApplied?: number;
  governanceEvents?: number;
  knowledgeArticles?: number;
};

export type GovernanceEvent = {
  id: string;
  timestamp: string;
  action: string;
  agent: "twin" | "triage_bot" | "orchestrator" | "user";
  status: "approved" | "rejected" | "blocked" | "flagged" | "completed";
  ruleApplied?: string;
  entityType?: string;
  entityName?: string;
  detail: string;
};

export type MemoryEntry = {
  id: string;
  type: "episodic" | "semantic" | "procedural" | "conversational";
  source: "personal" | "team" | "twin";
  title: string;
  preview: string;
  createdAt: string;
  entity?: string;
  tags: string[];
};

export type TriageBotInsight = {
  id: string;
  type: "risk" | "opportunity" | "pattern" | "recall" | "suggestion";
  title: string;
  body: string;
  confidence: number;
  createdAt: string;
  linkedEntities?: string[];
  action?: string;
};

export type ConnectorStatus = {
  id: string;
  name: string;
  category: string;
  status: "live" | "syncing" | "error" | "paused";
  lastSync: string;
  recordsLoaded: number;
};

export type WorkModule = {
  id: string;
  label: string;
  href: string;
  icon: string;
  description: string;
};

// ─── Agent Types ─────────────────────────────────────────────────────────────

export type AgentId = "triage_bot" | "twin" | "operator" | "continuity_maintainer";

export type AgentStatus = "active" | "idle" | "waiting_hitl" | "error";

export type AgentDefinition = {
  id: AgentId;
  name: string;
  role: string;
  tagline: string;
  status: AgentStatus;
  lastAction: string;
  lastActionTime: string;
  currentTask?: string;
  outputSurface: "triage_chat" | "twin_workbench" | "ops_command" | "memory_view";
  metrics: {
    label: string;
    value: string;
  }[];
};

export type OperatorAction = {
  id: string;
  title: string;
  tool: string;
  status: "pending_approval" | "executing" | "completed" | "failed" | "blocked";
  playbookRef?: string;
  entity: string;
  initiatedBy: "twin" | "user";
  timestamp: string;
  detail: string;
};

export type ContinuityEntry = {
  id: string;
  type: "session_summary" | "decision" | "context_drift" | "promotion";
  title: string;
  body: string;
  timestamp: string;
  memoryLayer: "conversational" | "personal" | "org";
  promoted?: boolean;
};

// ─── KPI / Metric Types ───────────────────────────────────────────────────────

export type KPI = {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "flat";
  color: "green" | "amber" | "red" | "neutral";
};

export type OrgHealth = {
  score: number;
  label: string;
  color: "green" | "amber" | "red";
};
