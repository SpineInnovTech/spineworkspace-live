/**
 * Platform Microfrontend Types
 * Platform Control Board - projects from Spine/Platform via Discovery Engine
 */

import type React from "react";
import type { ConnectorAvailability } from "@spineworkspace/contracts";

// Host-based Connector Projection (from Discovery Engine)
export interface ProjectedConnector {
  // From host discovery
  connectorId: string;
  hostId: string;
  hostLabel: string;
  hostCapabilities: string[];

  // Connector metadata (projected)
  name: string;
  domain: string;
  category: string;
  authType: "oauth" | "api_key";
  description?: string;
  logoUrl?: string;
  availability: ConnectorAvailability;
  connectionStatus: "connected" | "degraded" | "disconnected" | "pending";
  lastSyncedAt?: string;
  syncStatus: "idle" | "syncing" | "success" | "error" | "never";

  // MCP tools exposed via this connector
  mcpTools: string[];

  // Capabilities this connector provides
  capabilities: string[];

  // Config schema (from host)
  configSchema?: {
    fields: ConfigField[];
    requiredFields: string[];
  };
}

export interface ConfigField {
  key: string;
  label: string;
  type: "text" | "password" | "select" | "multiselect" | "url" | "textarea" | "boolean";
  placeholder?: string;
  options?: { value: string; label: string }[];
  required: boolean;
  helpText?: string;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
  };
}

// Discovery Engine Response (what Platform receives from host)
export interface DiscoveryEngineResponse {
  contractVersion: string;
  traceId: string;
  generatedAt: string;
  state: "ready" | "partial" | "degraded" | "pending";

  principal: {
    userId: string;
    displayName: string;
    email?: string;
    roles: string[];
    permissions: string[];
  };

  workspace: {
    tenantId: string;
    workspaceId: string;
    spineNetworkId: string;
    name: string;
    environment: "development" | "customer-zero" | "production";
  };

  // Host-connected connectors (THE SOURCE OF TRUTH)
  connectors: {
    available: number;
    connected: number;
    degraded: number;
    syncRunning: number;
    projected: ProjectedConnector[]; // From host via discovery
  };

  // Capabilities (from Spine + ADK)
  capabilities: CapabilityDescriptor[];

  // Spine Network
  spineNetwork: {
    nodes: SpineNetworkNode[];
    edges: SpineNetworkEdge[];
  };

  // Agent Communications (from Orchestrator)
  agentCommunications: AgentCommunicationEvent[];

  // Tool Data Share (from ADK)
  toolDataShares: ToolDataShareEvent[];

  // Approvals
  approvals: {
    pending: number;
    urgent: number;
  };

  // Continuity
  continuity: {
    freshness: string;
    lastHydratedAt?: string;
    contextAvailable: boolean;
  };

  // Activation
  activation: {
    complete: boolean;
    blockers: { code: string; message: string }[];
  };

  // Health
  health: {
    gateway: "healthy" | "degraded" | "unavailable";
    spine: "healthy" | "degraded" | "unavailable";
    integrations: "healthy" | "degraded" | "unavailable";
  };

  // Marketplace summary (connectors + MCP packages + plugins)
  marketplaceSummary?: {
    total: number;
    installed: number;
    active: number;
    degraded: number;
    byType: {
      connector: number;
      mcp_package: number;
      plugin: number;
    };
  };

  // Grouped marketplace items for Platform surfaces
  marketplaceByKind?: {
    connectors: MarketplaceItem[];
    mcps: MarketplaceItem[];
    plugins: MarketplaceItem[];
    packs: MarketplaceItem[];
  };
}

export interface MarketplaceItem {
  id: string;
  tenantId: string;
  workspaceId?: string;
  itemType: "connector" | "mcp_package" | "plugin";
  sourceId: string;
  state: "available" | "installed" | "active" | "degraded" | "uninstalled";
  kind: "connector" | "mcp" | "plugin" | "pack";
  status: "draft" | "published" | "archived";
  origin: "iw_direct" | "host_delegated" | "host_composed";
  metadata: {
    name?: string;
    description?: string;
    category?: string;
    domain?: string;
    authType?: "oauth" | "api_key" | "managed" | "none";
    logoUrl?: string;
    mcpTools?: string[];
    capabilities?: string[];
    permissions?: string[];
    manifestUrl?: string;
    version?: string;
    [key: string]: unknown;
  };
  installedAt?: string;
  uninstalledAt?: string;
  publishedAt?: string;
  archivedAt?: string;
  updatedAt: string;
  createdAt: string;
}

export interface CapabilityDescriptor {
  id: string;
  name: string;
  description: string;
  mode: "read" | "propose" | "execute";
  availability:
    | "available"
    | "requires-approval"
    | "missing-connection"
    | "not-authorized"
    | "unavailable";
  requiredPermissions: string[];
  requiredConnections: string[];
  governance?: { approvalRequired: boolean; policyId?: string };
  inputSchema?: Record<string, unknown>;
}

export interface SpineNetworkNode {
  id: string;
  type:
    | "tenant"
    | "workspace"
    | "context"
    | "knowledge"
    | "memory"
    | "agent"
    | "tool"
    | "connector"
    | "policy";
  label: string;
  metadata: Record<string, unknown>;
  position?: { x: number; y: number };
  status: "active" | "inactive" | "degraded" | "pending";
  tenantId: string;
  domain?: string;
}

export interface SpineNetworkEdge {
  id: string;
  source: string;
  target: string;
  type: "contains" | "references" | "executes" | "provides" | "governs" | "syncs";
  label?: string;
  metadata: Record<string, unknown>;
  status: "active" | "inactive" | "degraded";
}

export interface AgentCommunicationEvent {
  id: string;
  timestamp: string;
  fromAgent: string;
  toAgent: string;
  messageType: "request" | "response" | "notification" | "handoff" | "escalation";
  payload: Record<string, unknown>;
  status: "sent" | "delivered" | "processed" | "failed";
  traceId: string;
}

export interface ToolDataShareEvent {
  id: string;
  timestamp: string;
  toolId: string;
  toolName: string;
  dataType: string;
  operation: "read" | "write" | "transform" | "aggregate";
  source: string;
  target: string;
  volume: number;
  latencyMs: number;
  status: "success" | "partial" | "failed";
}

// Platform Navigation
export interface PlatformNavigationSection {
  id: string;
  label: string;
  icon?: React.ReactNode;
  items: PlatformNavigationItem[];
  access: "read" | "operate" | "admin";
}

export interface PlatformNavigationItem {
  id: string;
  label: string;
  route: string;
  moduleId: string;
  projectionId?: string;
  visibility: "visible" | "hidden" | "disabled";
  access: "read" | "operate" | "admin";
  badge?: { value: number; severity?: "info" | "warning" | "critical" };
  reasonDisabled?: string;
}

// Platform Modules (all features)
export type PlatformModuleId =
  // Home
  | "my-work"
  | "inbox"
  | "tasks"
  | "my-queue"
  | "approvals"
  | "notifications"
  | "recent-work"
  | "favorites"
  // Communications
  | "activity-feed"
  | "email"
  | "calendar"
  | "meetings"
  | "chat"
  | "calls"
  | "documents-shared"
  // Personal
  | "notes"
  | "knowledge-base"
  | "brainstorming"
  | "personal-activity"
  // Work (Role×Department×Industry)
  | "work-view"
  // Platform
  | "integration-manager"
  | "connector-marketplace"
  | "activation-hub"
  | "capability-manager"
  | "mcp-pool"
  | "ai-models"
  | "knowledge-memory"
  | "automation"
  | "pipelines"
  | "capability-exposer"
  | "governance"
  | "observability"
  | "administration"
  // Administration sub-modules
  | "organizations"
  | "users"
  | "roles"
  | "permissions"
  | "audit"
  | "billing"
  | "deployments"
  | "api-keys"
  | "security";

export interface PlatformModule {
  id: PlatformModuleId;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: "home" | "communications" | "personal" | "work" | "platform" | "administration";
  requiredAccess: "read" | "operate" | "admin";
  component: React.ComponentType<PlatformModuleProps>;
  projectionId?: string;
  dependencies?: string[];
}

export interface PlatformModuleProps {
  // Injected from Platform Provider
  discovery: DiscoveryEngineResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export interface DepartmentWorkbenchConfig {
  department: string;
  industry: string;
  role: string;
  modules: PlatformModuleId[];
  projections: string[];
  capabilities: string[];
  connectors: string[];
}

// Capability Matrix
export interface CapabilityMatrixEntry {
  capabilityId: string;
  capabilityName: string;
  category: string;
  departments: string[];
  modes: ("read" | "propose" | "execute")[];
  connectors: string[];
  approvalRequired: boolean;
  policyId?: string;
  availability: "available" | "degraded" | "unavailable";
  governance: "open" | "restricted" | "admin-only";
}

// Tool Capability
export interface ToolCapabilityEntry {
  toolId: string;
  toolName: string;
  connectorId: string;
  connectorName: string;
  operations: string[];
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
  mcpExposed: boolean;
  availability: "available" | "degraded" | "unavailable";
  lastUsed?: string;
  usageCount: number;
}

// Visuals
export interface AgentCommunicationVisual {
  nodes: {
    id: string;
    label: string;
    type: "twin" | "triage" | "collaboration-log" | "schema-gen" | "schema-orch" | "auto-tuner";
    status: "idle" | "processing" | "waiting" | "error";
    position: { x: number; y: number };
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    label: string;
    type: "request" | "response" | "handoff" | "escalation";
    animated: boolean;
  }[];
  timeline: AgentCommunicationEvent[];
}

export interface ToolDataShareVisual {
  nodes: {
    id: string;
    label: string;
    type: "tool" | "connector" | "agent" | "spine" | "context";
    status: "active" | "idle" | "error";
    position: { x: number; y: number };
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    label: string;
    dataType: string;
    volume: number;
    latencyMs: number;
    animated: boolean;
  }[];
  events: ToolDataShareEvent[];
}

// Platform State
export interface PlatformState {
  discovery: DiscoveryEngineResponse | null;
  loading: boolean;
  error: string | null;
  currentModule: PlatformModuleId | null;
  navigation: PlatformNavigationSection[];
  tenantId: string;
  workspaceId: string;
  userRoles: string[];
  userPermissions: string[];
}
