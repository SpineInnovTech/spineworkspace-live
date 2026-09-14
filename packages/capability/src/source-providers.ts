import type {
  CapabilityRouteDescriptor,
  CapabilityTransport,
  Connection,
  ConnectionBinding,
  ToolCapability,
} from "./contracts";
import { CapabilityRegistry, type ConnectionLookup } from "./registry";
import type {
  CapabilitySource,
  CapabilitySourceProvider,
  ResolveCapabilityInput,
  SourceDiscovery,
} from "./resolver";

/**
 * Authoritative lookup for federated host bindings.
 *
 * This is intentionally separate from `ConnectionLookup`: a host
 * `ConnectionBinding` carries discovery/authorization/health lifecycle metadata
 * that `tenant_connections` does not and must not be silently collapsed into.
 */
export interface ConnectionBindingLookup {
  listBindings(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId?: string;
  }): Promise<readonly ConnectionBinding[]>;
}

/** Authoritative lookup for the per-binding routes discovered from a host. */
export interface CapabilityRouteLookup {
  listRoutes(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId: string;
  }): Promise<readonly CapabilityRouteDescriptor[]>;
}

/**
 * Classifies non-secret operational connections by custody/runtime source.
 *
 * Classification belongs to composition/configuration. The source providers do
 * not know that a particular managed implementation is Pipedream, Composio,
 * Paragon, or something else; they only consume the classification.
 */
export type ConnectionSourceClassifier = (
  connection: Connection,
) => Extract<CapabilitySource, "managed" | "iw-native"> | null;

/**
 * Host-federated discovery: ConnectionBinding + CapabilityRouteDescriptor are
 * projected into the resolver's transport-neutral SourceDiscovery shape.
 */
export class HostCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source = "host" as const;
  readonly priority = 1;

  constructor(
    private readonly registry: CapabilityRegistry,
    private readonly bindings: ConnectionBindingLookup,
    private readonly routes: CapabilityRouteLookup,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscovery[]> {
    const semanticCapability = this.registry.getSemantic(input.intent.capabilityId);
    if (!semanticCapability) return [];

    const [bindings, routes] = await Promise.all([
      this.bindings.listBindings({
        tenantId: input.tenantId,
        workspaceId: input.workspaceId,
        capabilityId: input.intent.capabilityId,
      }),
      this.routes.listRoutes({
        tenantId: input.tenantId,
        workspaceId: input.workspaceId,
        capabilityId: input.intent.capabilityId,
      }),
    ]);

    const tools = this.registry
      .listTools(input.intent.capabilityId)
      .filter((tool) => tool.enabled);
    const discoveries: SourceDiscovery[] = [];

    for (const binding of bindings) {
      if (!bindingIsEligible(binding, input)) continue;

      const bindingRoutes = routes.filter(
        (route) =>
          route.capabilityId === input.intent.capabilityId &&
          route.connectionBindingId === binding.id,
      );

      for (const route of bindingRoutes) {
        const tool = selectHostTool(tools, binding, route);
        if (!tool) continue;

        discoveries.push({
          source: this.source,
          provider: binding.provider,
          semanticCapability,
          toolCapability: tool,
          // Host execution is bound to the canonical ConnectionBinding id. The
          // downstream route/adapter decides how that binding reaches the host;
          // no credential or remote endpoint is exposed here.
          connectionId: binding.id,
          connectionRef: binding.id,
          scopes: binding.grantedScopes,
          transport: route.transport,
          handlerRef: `${route.routeId}:${route.toolOrActionName}`,
        });
      }
    }

    return stableDiscoveries(discoveries);
  }
}

/** Managed integration-provider discovery (Pipedream/Composio/etc. by composition). */
export class ManagedCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source = "managed" as const;
  readonly priority = 2;

  constructor(
    private readonly registry: CapabilityRegistry,
    private readonly connections: ConnectionLookup,
    private readonly classify: ConnectionSourceClassifier,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscovery[]> {
    return discoverOperationalConnections(
      this.source,
      this.registry,
      this.connections,
      this.classify,
      input,
      "host_api",
    );
  }
}

/** IW-owned native adapter discovery. */
export class IWNativeCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source = "iw-native" as const;
  readonly priority = 3;

  constructor(
    private readonly registry: CapabilityRegistry,
    private readonly connections: ConnectionLookup,
    private readonly classify: ConnectionSourceClassifier,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscovery[]> {
    return discoverOperationalConnections(
      this.source,
      this.registry,
      this.connections,
      this.classify,
      input,
      "native_oauth",
    );
  }
}

async function discoverOperationalConnections(
  source: Extract<CapabilitySource, "managed" | "iw-native">,
  registry: CapabilityRegistry,
  connections: ConnectionLookup,
  classify: ConnectionSourceClassifier,
  input: ResolveCapabilityInput,
  defaultTransport: CapabilityTransport,
): Promise<SourceDiscovery[]> {
  const semanticCapability = registry.getSemantic(input.intent.capabilityId);
  if (!semanticCapability) return [];

  const available = await connections.listConnections({
    tenantId: input.tenantId,
    workspaceId: input.workspaceId,
  });
  const tools = registry
    .listTools(input.intent.capabilityId)
    .filter((tool) => tool.enabled);
  const discoveries: SourceDiscovery[] = [];

  for (const connection of available) {
    if (connection.status !== "healthy") continue;
    if (classify(connection) !== source) continue;
    if (input.intent.connectionId && connection.id !== input.intent.connectionId) continue;
    if (input.intent.preferredProvider && connection.provider !== input.intent.preferredProvider) {
      continue;
    }

    for (const tool of tools) {
      if (tool.provider !== connection.provider) continue;
      if (tool.connectionType !== connection.connectionType) continue;

      discoveries.push({
        source,
        provider: connection.provider,
        semanticCapability,
        toolCapability: tool,
        connectionId: connection.id,
        scopes: connection.grantedScopes,
        transport: tool.transport ?? defaultTransport,
        handlerRef: `tool:${tool.id}`,
      });
    }
  }

  return stableDiscoveries(discoveries);
}

function bindingIsEligible(binding: ConnectionBinding, input: ResolveCapabilityInput): boolean {
  if (binding.tenantId !== input.tenantId || binding.workspaceId !== input.workspaceId) {
    return false;
  }
  if (binding.authorizationStatus !== "active" || binding.health !== "healthy") return false;
  if (input.intent.connectionId && binding.id !== input.intent.connectionId) return false;
  if (input.intent.preferredProvider && binding.provider !== input.intent.preferredProvider) {
    return false;
  }
  if (binding.expiresAt && Date.parse(binding.expiresAt) <= Date.now()) return false;
  return true;
}

function selectHostTool(
  tools: readonly ToolCapability[],
  binding: ConnectionBinding,
  route: CapabilityRouteDescriptor,
): ToolCapability | undefined {
  return tools.find((tool) => {
    if (binding.provider && tool.provider !== binding.provider) return false;
    if (tool.transport && tool.transport !== route.transport) return false;
    return tool.id === route.toolOrActionName || tool.operation === route.toolOrActionName;
  });
}

function stableDiscoveries(discoveries: SourceDiscovery[]): SourceDiscovery[] {
  return discoveries.sort((a, b) => {
    const tool = a.toolCapability.id.localeCompare(b.toolCapability.id);
    if (tool !== 0) return tool;
    return a.connectionId.localeCompare(b.connectionId);
  });
}
