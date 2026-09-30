/**
 * Platform Provider — Platform Control Board context
 * Wraps the entire Platform MFE with discovery-driven state
 */

"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import type { PlatformState, DiscoveryEngineResponse, PlatformModuleId } from "../types";

interface PlatformContextValue extends PlatformState {
  // Actions
  refreshDiscovery: () => Promise<void>;
  setCurrentModule: (moduleId: PlatformModuleId | null) => void;
  // Agents
  agentStatus: {
    twin: "idle" | "processing" | "waiting" | "error";
    triage: "idle" | "processing" | "waiting" | "error";
    schemaGen: "idle" | "processing" | "waiting" | "error";
    schemaOrch: "idle" | "processing" | "waiting" | "error";
    autoTuner: "idle" | "processing" | "waiting" | "error";
    collaborationLog: "idle" | "processing" | "waiting" | "error";
  };
  // Spine Fabric
  spineFabric: {
    cache: { status: "healthy" | "degraded" | "unavailable"; lastSync: string; records: number };
    canonical: {
      status: "healthy" | "degraded" | "unavailable";
      lastSync: string;
      entities: number;
    };
    kv: { status: "healthy" | "degraded" | "unavailable" };
    r2: { status: "healthy" | "degraded" | "unavailable"; blobs: number };
    redis: { status: "healthy" | "degraded" | "unavailable" };
    aiSearch: { status: "healthy" | "degraded" | "unavailable"; indexSize: number };
    omniRouter: { status: "healthy" | "degraded" | "unavailable" };
  };
  // Queues
  queues: {
    memory: { pending: number; processing: number; failed: number };
    approval: { pending: number; urgent: number; overdue: number };
    promotion: { pending: number; processing: number; failed: number };
  };
  // OODA
  ooda: {
    observe: { active: number; completed: number };
    orient: { active: number; completed: number };
    decide: { active: number; completed: number };
    act: { active: number; completed: number };
  };
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

// Mock discovery data
const MOCK_DISCOVERY: DiscoveryEngineResponse = {
  contractVersion: "1.0.0",
  traceId: "trace_mock",
  generatedAt: new Date().toISOString(),
  state: "ready",
  principal: {
    userId: "usr_cz_001",
    displayName: "Customer Zero Admin",
    email: "admin@spineworkspace.com",
    roles: ["admin", "operator"],
    permissions: ["*"],
  },
  workspace: {
    tenantId: "tenant_cz_001",
    workspaceId: "ws_cz_001",
    spineNetworkId: "sn_cz_001",
    name: "Customer Zero",
    environment: "customer-zero",
  },
  connectors: {
    available: 7,
    connected: 5,
    degraded: 0,
    syncRunning: 2,
    projected: [
      {
        connectorId: "slack",
        hostId: "spineworkspace-web",
        hostLabel: "SpineWorkspace Web",
        hostCapabilities: ["workbench", "context", "agents"],
        name: "Slack",
        domain: "Communication",
        category: "Communication",
        authType: "oauth",
        description: "Team messaging and collaboration",
        availability: "healthy",
        connectionStatus: "connected",
        lastSyncedAt: new Date().toISOString(),
        syncStatus: "success",
        mcpTools: ["slack.post_message", "slack.search", "slack.list_channels"],
        capabilities: ["communication.send_message", "communication.search_messages"],
      },
      {
        connectorId: "salesforce",
        hostId: "spineworkspace-web",
        hostLabel: "SpineWorkspace Web",
        hostCapabilities: ["workbench", "context"],
        name: "Salesforce",
        domain: "CRM",
        category: "CRM",
        authType: "oauth",
        description: "Customer relationship management",
        availability: "healthy",
        connectionStatus: "connected",
        syncStatus: "syncing",
        mcpTools: ["salesforce.query", "salesforce.create", "salesforce.update"],
        capabilities: ["crm.read_contacts", "crm.update_opportunity", "crm.create_task"],
      },
      {
        connectorId: "github",
        hostId: "spineworkspace-web",
        hostLabel: "SpineWorkspace Web",
        hostCapabilities: ["workbench", "context", "agents"],
        name: "GitHub",
        domain: "Dev Tools",
        category: "Dev Tools",
        authType: "oauth",
        description: "Code hosting and collaboration",
        availability: "healthy",
        connectionStatus: "connected",
        syncStatus: "success",
        mcpTools: ["github.create_issue", "github.search", "github.create_pr"],
        capabilities: ["engineering.create_issue", "engineering.review_pr"],
      },
      {
        connectorId: "gmail",
        hostId: "spineworkspace-web",
        hostLabel: "SpineWorkspace Web",
        hostCapabilities: ["workbench", "context"],
        name: "Gmail",
        domain: "Communication",
        category: "Communication",
        authType: "oauth",
        description: "Email communication",
        availability: "healthy",
        connectionStatus: "connected",
        syncStatus: "success",
        mcpTools: ["gmail.send", "gmail.search", "gmail.read"],
        capabilities: ["communication.send_email", "communication.search_emails"],
      },
      {
        connectorId: "stripe",
        hostId: "spineworkspace-web",
        hostLabel: "SpineWorkspace Web",
        hostCapabilities: ["workbench", "context"],
        name: "Stripe",
        domain: "Finance",
        category: "Finance",
        authType: "oauth",
        description: "Payment processing",
        availability: "healthy",
        connectionStatus: "connected",
        syncStatus: "success",
        mcpTools: ["stripe.list_payments", "stripe.create_invoice"],
        capabilities: ["finance.list_payments", "finance.create_invoice"],
      },
    ],
  },
  capabilities: [
    {
      id: "cap_001",
      name: "Send Email",
      description: "Send an email through connected Gmail",
      mode: "execute",
      availability: "available",
      requiredPermissions: ["communication.send_email"],
      requiredConnections: ["gmail"],
      governance: { approvalRequired: false },
    },
    {
      id: "cap_002",
      name: "Create CRM Task",
      description: "Create a task in Salesforce",
      mode: "execute",
      availability: "available",
      requiredPermissions: ["crm.create_task"],
      requiredConnections: ["salesforce"],
      governance: { approvalRequired: true },
    },
    {
      id: "cap_003",
      name: "Create GitHub Issue",
      description: "Create an issue in GitHub",
      mode: "execute",
      availability: "available",
      requiredPermissions: ["engineering.create_issue"],
      requiredConnections: ["github"],
      governance: { approvalRequired: false },
    },
  ],
  spineNetwork: {
    nodes: [
      {
        id: "n_tenant",
        type: "tenant",
        label: "Customer Zero",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_ws",
        type: "workspace",
        label: "Default Workspace",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_ctx",
        type: "context",
        label: "Business Context",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_know",
        type: "knowledge",
        label: "Knowledge Base",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_mem",
        type: "memory",
        label: "Organizational Memory",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_agent_twin",
        type: "agent",
        label: "Twin",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_agent_triage",
        type: "agent",
        label: "Triage",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_tool_slack",
        type: "tool",
        label: "Slack",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_tool_sf",
        type: "tool",
        label: "Salesforce",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
      {
        id: "n_tool_gh",
        type: "tool",
        label: "GitHub",
        metadata: {},
        status: "active",
        tenantId: "tenant_cz_001",
      },
    ],
    edges: [
      {
        id: "e1",
        source: "n_tenant",
        target: "n_ws",
        type: "contains",
        label: "owns",
        metadata: {},
        status: "active",
      },
      {
        id: "e2",
        source: "n_ws",
        target: "n_ctx",
        type: "references",
        label: "context",
        metadata: {},
        status: "active",
      },
      {
        id: "e3",
        source: "n_ws",
        target: "n_know",
        type: "references",
        label: "knowledge",
        metadata: {},
        status: "active",
      },
      {
        id: "e4",
        source: "n_ws",
        target: "n_mem",
        type: "references",
        label: "memory",
        metadata: {},
        status: "active",
      },
      {
        id: "e5",
        source: "n_agent_twin",
        target: "n_ctx",
        type: "references",
        label: "reads",
        metadata: {},
        status: "active",
      },
      {
        id: "e6",
        source: "n_agent_triage",
        target: "n_ws",
        type: "provides",
        label: "routes",
        metadata: {},
        status: "active",
      },
      {
        id: "e7",
        source: "n_tool_slack",
        target: "n_ws",
        type: "syncs",
        label: "syncs",
        metadata: {},
        status: "active",
      },
      {
        id: "e8",
        source: "n_tool_sf",
        target: "n_ws",
        type: "syncs",
        label: "syncs",
        metadata: {},
        status: "active",
      },
      {
        id: "e9",
        source: "n_tool_gh",
        target: "n_ws",
        type: "syncs",
        label: "syncs",
        metadata: {},
        status: "active",
      },
    ],
  },
  agentCommunications: [],
  toolDataShares: [],
  approvals: { pending: 3, urgent: 1 },
  continuity: {
    freshness: "2m ago",
    lastHydratedAt: new Date().toISOString(),
    contextAvailable: true,
  },
  activation: { complete: true, blockers: [] },
  health: { gateway: "healthy", spine: "healthy", integrations: "healthy" },
  marketplaceSummary: {
    total: 5,
    installed: 5,
    active: 5,
    degraded: 0,
    byType: { connector: 3, mcp_package: 1, plugin: 1 },
  },
  marketplaceByKind: {
    connectors: [],
    mcps: [],
    plugins: [],
    packs: [],
  },
};

interface PlatformProviderProps {
  children: ReactNode;
  bootstrapUrl?: string;
}

export function PlatformProvider({
  children,
  bootstrapUrl = "/api/v1/workspace/bootstrap",
}: PlatformProviderProps) {
  const [discovery, setDiscovery] = useState<DiscoveryEngineResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentModule, setCurrentModule] = useState<PlatformModuleId | null>(null);

  // Agent status
  const [agentStatus] = useState({
    twin: "idle" as const,
    triage: "idle" as const,
    schemaGen: "idle" as const,
    schemaOrch: "idle" as const,
    autoTuner: "idle" as const,
    collaborationLog: "idle" as const,
  });

  const refreshDiscovery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Try the real bootstrap endpoint first. If it fails (e.g. local dev or
      // host has not wired it), fall back to the mock discovery so the UI still
      // renders.
      const res = await fetch(bootstrapUrl, {
        headers: { Accept: "application/json" },
        credentials: "include",
      });
      if (res.ok) {
        const data = (await res.json()) as DiscoveryEngineResponse;
        setDiscovery(data);
      } else {
        console.warn(
          `[PlatformProvider] bootstrap endpoint returned ${res.status}; falling back to mock discovery`
        );
        setDiscovery(MOCK_DISCOVERY);
      }
    } catch (e) {
      console.warn("[PlatformProvider] bootstrap fetch failed; falling back to mock discovery:", e);
      setDiscovery(MOCK_DISCOVERY);
    } finally {
      setLoading(false);
    }
  }, [bootstrapUrl]);

  useEffect(() => {
    refreshDiscovery();
  }, [refreshDiscovery]);

  const value: PlatformContextValue = {
    discovery,
    loading,
    error,
    currentModule,
    navigation: [],
    tenantId: discovery?.workspace.tenantId ?? "",
    workspaceId: discovery?.workspace.workspaceId ?? "",
    userRoles: discovery?.principal.roles ?? [],
    userPermissions: discovery?.principal.permissions ?? [],
    refreshDiscovery,
    setCurrentModule,
    agentStatus,
    spineFabric: {
      cache: { status: "healthy", lastSync: new Date().toISOString(), records: 1247 },
      canonical: { status: "healthy", lastSync: new Date().toISOString(), entities: 89 },
      kv: { status: "healthy" },
      r2: { status: "healthy", blobs: 234 },
      redis: { status: "healthy" },
      aiSearch: { status: "healthy", indexSize: 12400 },
      omniRouter: { status: "healthy" },
    },
    queues: {
      memory: { pending: 5, processing: 2, failed: 0 },
      approval: { pending: 3, urgent: 1, overdue: 0 },
      promotion: { pending: 8, processing: 3, failed: 1 },
    },
    ooda: {
      observe: { active: 12, completed: 847 },
      orient: { active: 8, completed: 623 },
      decide: { active: 4, completed: 412 },
      act: { active: 2, completed: 398 },
    },
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return context;
}
