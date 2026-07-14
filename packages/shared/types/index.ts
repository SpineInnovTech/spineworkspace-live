/**
 * Core Type Definitions for IntegrateWise
 * Canonical source of truth for all domain types
 */

// Identity
export interface Organization {
  id: string;
  name: string;
  industry: string;
  teamSize: number;
  tenantId: string;
  createdAt: Date;
}

export interface User {
  id: string;
  organizationId: string;
  email: string;
  role: UserRole;
  department: Department;
  permissions: string[];
  createdAt: Date;
}

export type UserRole = "admin" | "manager" | "team-member" | "viewer";
export type Department =
  | "sales"
  | "customer-success"
  | "finance"
  | "operations"
  | "support"
  | "executive"
  | "hr";

// Workspace
export interface Workspace {
  id: string;
  organizationId: string;
  name: string;
  blueprint: WorkspaceBlueprint;
  status: "initializing" | "active" | "paused" | "archived";
  createdAt: Date;
  initializedAt?: Date;
}

export interface WorkspaceBlueprint {
  role: UserRole;
  department: Department;
  industry: string;
  capabilities: string[];
  integrations: Integration[];
}

// Integration
export interface Integration {
  id: string;
  providerId: string;
  name: string;
  status: "connected" | "disconnected" | "error" | "syncing";
  credentials: Record<string, any>;
  lastSyncAt?: Date;
  nextSyncAt?: Date;
}

export interface Connector {
  id: string;
  name: string;
  description: string;
  category: "crm" | "erp" | "hr" | "finance" | "marketing" | "communication" | "storage";
  apiEndpoint: string;
  authType: "oauth2" | "api_key" | "basic" | "jwt";
  capabilities: string[];
}

// Data/Entity
export interface Entity {
  id: string;
  organizationId: string;
  type: string;
  canonicalId: string;
  attributes: Record<string, any>;
  sources: EntitySource[];
  confidence: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EntitySource {
  connectorId: string;
  externalId: string;
  lastSeenAt: Date;
}

export interface Relationship {
  id: string;
  organizationId: string;
  sourceEntityId: string;
  targetEntityId: string;
  type: string;
  strength: number;
  metadata?: Record<string, any>;
}

// Capability
export interface Capability {
  id: string;
  name: string;
  description: string;
  category: string;
  skills: Skill[];
  permissions: string[];
  status: "available" | "enabled" | "disabled";
}

export interface Skill {
  id: string;
  name: string;
  action: string;
  parameters: Record<string, any>;
  returnType: string;
}

// AI Twin
export interface AiTwin {
  id: string;
  organizationId: string;
  userId: string;
  model: string;
  skills: string[];
  autonomyLevel: 1 | 2 | 3 | 4;
  status: "initializing" | "active" | "learning" | "inactive";
  memory: MemoryState;
}

export interface MemoryState {
  operational: Record<string, any>;
  learning: LearningProfile;
  knowledge: KnowledgeIndex;
  historical: HistoricalContext;
}

export interface LearningProfile {
  patterns: Pattern[];
  preferences: Record<string, any>;
  confidence: number;
}

export interface Pattern {
  id: string;
  name: string;
  frequency: number;
  confidence: number;
  discoveredAt: Date;
}

export interface KnowledgeIndex {
  documents: string[];
  embeddings: number[][];
  metadata: Record<string, any>;
}

export interface HistoricalContext {
  events: TimelineEvent[];
  metrics: Metric[];
}

// Timeline/Audit
export interface TimelineEvent {
  id: string;
  organizationId: string;
  entityId: string;
  eventType: string;
  actor: string;
  changes: Record<string, any>;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface Metric {
  id: string;
  organizationId: string;
  name: string;
  value: number;
  dimension: Record<string, string>;
  timestamp: Date;
}

// Workflow/Automation
export interface Workflow {
  id: string;
  organizationId: string;
  name: string;
  trigger: WorkflowTrigger;
  actions: WorkflowAction[];
  status: "draft" | "active" | "paused" | "archived";
  createdAt: Date;
}

export interface WorkflowTrigger {
  type: string;
  conditions: Record<string, any>;
}

export interface WorkflowAction {
  type: string;
  config: Record<string, any>;
}

// Configuration
export interface PlatformConfig {
  organizationId: string;
  features: FeatureFlags;
  policies: GovernancePolicy[];
  roles: RoleConfig[];
  preferences: Record<string, any>;
}

export interface FeatureFlags {
  [key: string]: boolean | string | number;
}

export interface GovernancePolicy {
  id: string;
  name: string;
  rules: Rule[];
  appliesTo: string[];
}

export interface Rule {
  condition: string;
  action: string;
  severity: "info" | "warning" | "error";
}

export interface RoleConfig {
  role: UserRole;
  permissions: string[];
  capabilities: string[];
  limits?: Record<string, number>;
}
