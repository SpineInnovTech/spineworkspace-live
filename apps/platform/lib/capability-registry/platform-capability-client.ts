import {
  createPlatformClient,
  type RegisteredCapabilityDescriptor,
  type SpineWorkspace,
} from "@spineworkspace/sdk";
import {
  createInitialBaseTenantSchema,
  type TenantAdaptiveSchemaState,
} from "@spineworkspace/spine-schema";

export interface PlatformComponentBinding {
  component: string;
  wireframeSource: string;
  targetRoute: string;
  capabilityIds: readonly string[];
}

/**
 * Canonical mapping of Figma / Platform-ui-wireframe functional components
 * to Unified MCP Registry capability IDs (Phase 5).
 */
export const PLATFORM_COMPONENT_CAPABILITY_BINDINGS: readonly PlatformComponentBinding[] = Object.freeze([
  {
    component: "PlatformOverview",
    wireframeSource: "Platform-ui-wireframe:PlatformOverview",
    targetRoute: "/",
    capabilityIds: ["integration.list", "mcp.pool.list", "schema.adaptive.get"],
  },
  {
    component: "IntegrationManager",
    wireframeSource: "Platform-ui-wireframe:IntegrationManager",
    targetRoute: "/integrate",
    capabilityIds: ["integration.list", "capability.activate"],
  },
  {
    component: "ConnectorMarketplace",
    wireframeSource: "Platform-ui-wireframe:ConnectorMarketplace",
    targetRoute: "/integrate/marketplace",
    capabilityIds: ["connector.catalog.list", "capability.activate"],
  },
  {
    component: "ManagedConnectors",
    wireframeSource: "Platform-ui-wireframe:ManagedConnectors",
    targetRoute: "/connections",
    capabilityIds: ["integration.list", "host.connections.list"],
  },
  {
    component: "ActivationManager",
    wireframeSource: "Platform-ui-wireframe:ActivationHub",
    targetRoute: "/integrate/activate",
    capabilityIds: ["capability.activate", "schema.adaptive.get", "schema.adaptive.propagate", "integration.list"],
  },
  {
    component: "McpPool",
    wireframeSource: "Platform-ui-wireframe:McpManagementConsole",
    targetRoute: "/capabilities/mcp-pool",
    capabilityIds: ["mcp.pool.list", "capability.activate"],
  },
  {
    component: "ConnectedAiHosts",
    wireframeSource: "Platform-ui-wireframe:UserProjection(connected-hosts)",
    targetRoute: "/integrate/hosts",
    capabilityIds: ["host.connections.list"],
  },
  {
    component: "ApprovalQueue",
    wireframeSource: "Platform-ui-wireframe:ApprovalGate",
    targetRoute: "/govern/approvals",
    capabilityIds: ["governance.approvals.list", "governance.approvals.decide"],
  },
  {
    component: "KnowledgeBase",
    wireframeSource: "Platform-ui-wireframe:SpineFabricConsole",
    targetRoute: "/context/knowledge",
    capabilityIds: ["knowledge.search"],
  },
  {
    component: "MemoryConsole",
    wireframeSource: "Platform-ui-wireframe:MemoryConsole",
    targetRoute: "/context/continuity",
    capabilityIds: ["continuity.context.get"],
  },
  {
    component: "TwinHome",
    wireframeSource: "Platform-ui-wireframe:TwinWorkbench",
    targetRoute: "/twin",
    capabilityIds: ["twin.session.create", "twin.propose"],
  },
]);

export const CONSOLE_RESOURCE_CAPABILITY_MAP = Object.freeze({
  context: { GET: "workspace.discovery.get" },
  ecosystem: { GET: "integration.list" },
  "mcp-servers": { GET: "mcp.pool.list", POST: "capability.activate" },
  "workspace-schema": { GET: "schema.adaptive.get" },
  "route-catalogue": { GET: "mcp.pool.list" },
  "knowledge-search": { GET: "knowledge.search" },
} as const);

export function resolveConsoleResourceCapability(
  resource: string,
  method: "GET" | "POST" = "GET"
): string | null {
  const entry = (CONSOLE_RESOURCE_CAPABILITY_MAP as Record<string, Partial<Record<"GET" | "POST", string>>>)[resource];
  return entry?.[method] ?? null;
}

export function getBindingForPlatformComponent(
  componentName: string
): PlatformComponentBinding | undefined {
  return PLATFORM_COMPONENT_CAPABILITY_BINDINGS.find((b) => b.component === componentName);
}

export function getBindingForPlatformRoute(
  route: string
): PlatformComponentBinding | undefined {
  return PLATFORM_COMPONENT_CAPABILITY_BINDINGS.find((b) => b.targetRoute === route);
}

export function createPlatformCapabilityRuntime(options: {
  baseUrl: string;
  getAccessToken: () => Promise<string | null> | string | null;
}) {
  const client: SpineWorkspace = createPlatformClient({
    baseUrl: options.baseUrl,
    getAccessToken: options.getAccessToken,
  });

  return {
    discoverCapabilities: (
      filter?: Parameters<SpineWorkspace["registry"]["discover"]>[0]
    ): RegisteredCapabilityDescriptor[] => client.registry.discover(filter),

    invokeComponentCapability: async <T = unknown>(
      componentName: string,
      capabilityId: string,
      input: Record<string, unknown> = {}
    ): Promise<T> => {
      const binding = getBindingForPlatformComponent(componentName);
      if (binding && !binding.capabilityIds.includes(capabilityId)) {
        throw new Error(
          `Component "${componentName}" is not bound to capability "${capabilityId}"`
        );
      }
      return client.invoke<T>(capabilityId, input);
    },

    getInitialBaseSpineState: (tenantId: string, workspaceId?: string): TenantAdaptiveSchemaState =>
      createInitialBaseTenantSchema({ tenantId, workspaceId }),
  };
}
