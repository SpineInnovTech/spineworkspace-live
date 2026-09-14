import {
  bindingAuthorityFromConnection,
  bindingAuthorityFromHostBinding,
} from "./binding-authority";
import type {
  ActorContext,
  CapabilityRouteDescriptor,
  CapabilityTransport,
  Connection,
  ConnectionBinding,
  SemanticCapability,
  ToolCapability,
} from "./contracts";
import type { ConnectionLookup } from "./registry";
import type {
  AuthorizationChecker,
  CapabilitySource,
  CapabilitySourceProvider,
  ResolveCapabilityInput,
  SourceDiscovery,
  SourceDiscoveryResult,
} from "./resolver";

export type MaybePromise<T> = T | Promise<T>;

/**
 * Storage-neutral metadata port. In-memory CapabilityRegistry satisfies this
 * synchronously; durable Neon-backed implementations may satisfy it
 * asynchronously without changing source-provider semantics.
 */
export interface CapabilityMetadataLookup {
  getSemantic(capabilityId: string): MaybePromise<SemanticCapability | undefined>;
  listTools(capabilityId?: string): MaybePromise<readonly ToolCapability[]>;
}

/** Authoritative lookup for federated host bindings. */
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
 * Transitional custody classifier for legacy Connection records. Durable
 * ToolCapability.sourceKind overrides this whenever present.
 */
export type ConnectionSourceClassifier = (
  connection: Connection,
) => Extract<CapabilitySource, "managed" | "iw-native"> | null;

/**
 * Production authorization at the source-resolution boundary.
 *
 * Availability/health is deliberately NOT authorization. Operational connection
 * health is checked by CapabilityFabric after the resolver selects an exact
 * binding. Host authorization state is checked here because host denial is
 * terminal and must never fall through to managed/native execution.
 */
export const BINDING_AUTHORIZATION: AuthorizationChecker = {
  async check(actor: ActorContext, discovery: SourceDiscovery, input: ResolveCapabilityInput) {
    if (
      actor.tenantId !== input.tenantId ||
      actor.workspaceId !== input.workspaceId ||
      discovery.bindingAuthority.tenantId !== input.tenantId ||
      discovery.bindingAuthority.workspaceId !== input.workspaceId
    ) {
      return { authorized: false, reason: "binding_scope_mismatch" };
    }

    if (discovery.bindingAuthority.kind === "host_binding") {
      if (discovery.bindingAuthority.authorizationStatus !== "active") {
        return {
          authorized: false,
          reason: `host_authorization_${discovery.bindingAuthority.authorizationStatus}`,
        };
      }
      if (
        discovery.bindingAuthority.expiresAt &&
        Date.parse(discovery.bindingAuthority.expiresAt) <= Date.now()
      ) {
        return { authorized: false, reason: "host_authorization_expired" };
      }
    }

    const requiredScopes = discovery.toolCapability.scopes;
    const granted = new Set(discovery.bindingAuthority.grantedScopes);
    if (!requiredScopes.every((scope) => granted.has(scope))) {
      return { authorized: false, reason: "insufficient_connection_scopes" };
    }

    if (discovery.source === "host") {
      const allowedRoles = discovery.authorization?.allowedRoles ?? [];
      if (allowedRoles.length > 0 && !actor.roles.some((role) => allowedRoles.includes(role))) {
        return { authorized: false, reason: "host_role_not_allowed" };
      }
    }

    return {
      authorized: true,
      grantedScopes: discovery.bindingAuthority.grantedScopes,
    };
  },
};

/** Host-federated discovery from ConnectionBinding + route metadata. */
export class HostCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source = "host" as const;
  readonly priority = 1;

  constructor(
    private readonly metadata: CapabilityMetadataLookup,
    private readonly bindings: ConnectionBindingLookup,
    private readonly routes: CapabilityRouteLookup,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscoveryResult> {
    const semanticCapability = await this.metadata.getSemantic(input.intent.capabilityId);
    if (!semanticCapability) return { discoveries: [], capabilityFound: false };

    const [bindings, routes, allTools] = await Promise.all([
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
      this.metadata.listTools(input.intent.capabilityId),
    ]);

    const tools = allTools.filter(
      (tool) => tool.enabled && (!tool.sourceKind || tool.sourceKind === "host"),
    );
    const discoveries: SourceDiscovery[] = [];

    for (const binding of bindings) {
      // Operational health determines whether this host route is discoverable.
      // AuthorizationStatus is deliberately preserved so revoked/expired host
      // authority reaches BINDING_AUTHORIZATION and becomes terminal.
      if (!bindingIsDiscoverable(binding, input)) continue;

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
          connectionId: binding.id,
          connectionRef: binding.id,
          scopes: binding.grantedScopes,
          bindingAuthority: bindingAuthorityFromHostBinding(binding),
          authorization: {
            allowedRoles: route.allowedRoles,
            policyRefs: binding.policyRefs,
          },
          transport: route.transport,
          handlerRef: `${route.routeId}:${route.toolOrActionName}`,
        });
      }
    }

    return {
      discoveries: stableDiscoveries(discoveries),
      capabilityFound: true,
    };
  }
}

/** Managed integration-provider discovery (Pipedream/Composio/etc. by composition). */
export class ManagedCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source = "managed" as const;
  readonly priority = 2;

  constructor(
    private readonly metadata: CapabilityMetadataLookup,
    private readonly connections: ConnectionLookup,
    private readonly classify: ConnectionSourceClassifier,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscoveryResult> {
    return discoverOperationalConnections(
      this.source,
      this.metadata,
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
    private readonly metadata: CapabilityMetadataLookup,
    private readonly connections: ConnectionLookup,
    private readonly classify: ConnectionSourceClassifier,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscoveryResult> {
    return discoverOperationalConnections(
      this.source,
      this.metadata,
      this.connections,
      this.classify,
      input,
      "native_oauth",
    );
  }
}

async function discoverOperationalConnections(
  source: Extract<CapabilitySource, "managed" | "iw-native">,
  metadata: CapabilityMetadataLookup,
  connections: ConnectionLookup,
  classify: ConnectionSourceClassifier,
  input: ResolveCapabilityInput,
  defaultTransport: CapabilityTransport,
): Promise<SourceDiscoveryResult> {
  const [semanticCapability, allTools, available] = await Promise.all([
    metadata.getSemantic(input.intent.capabilityId),
    metadata.listTools(input.intent.capabilityId),
    connections.listConnections({
      tenantId: input.tenantId,
      workspaceId: input.workspaceId,
    }),
  ]);
  if (!semanticCapability) return { discoveries: [], capabilityFound: false };

  const tools = allTools.filter((tool) => tool.enabled);
  const discoveries: SourceDiscovery[] = [];

  for (const connection of available) {
    if (input.intent.connectionId && connection.id !== input.intent.connectionId) continue;
    if (input.intent.preferredProvider && connection.provider !== input.intent.preferredProvider) {
      continue;
    }

    const legacySource = classify(connection);

    for (const tool of tools) {
      // Durable tool custody is authoritative. The legacy classifier exists only
      // for static catalogue entries that predate sourceKind persistence.
      const toolSource = tool.sourceKind ?? legacySource;
      if (toolSource !== source) continue;
      if (tool.provider !== connection.provider) continue;
      if (tool.connectionType !== connection.connectionType) continue;

      discoveries.push({
        source,
        provider: connection.provider,
        semanticCapability,
        toolCapability: tool,
        connectionId: connection.id,
        scopes: connection.grantedScopes,
        bindingAuthority: bindingAuthorityFromConnection(connection),
        transport: tool.transport ?? defaultTransport,
        handlerRef: `tool:${tool.id}`,
      });
    }
  }

  return {
    discoveries: stableDiscoveries(discoveries),
    capabilityFound: true,
  };
}

function bindingIsDiscoverable(binding: ConnectionBinding, input: ResolveCapabilityInput): boolean {
  if (binding.tenantId !== input.tenantId || binding.workspaceId !== input.workspaceId) return false;
  if (binding.health !== "healthy") return false;
  if (input.intent.connectionId && binding.id !== input.intent.connectionId) return false;
  if (input.intent.preferredProvider && binding.provider !== input.intent.preferredProvider) {
    return false;
  }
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
