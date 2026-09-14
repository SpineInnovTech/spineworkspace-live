/**
 * Production CapabilitySourceProviders.
 *
 * These wrap the existing registry + connection lookup infrastructure
 * into the canonical source-provider interface that the resolver consumes.
 *
 * Precedence Law (enforced by resolver, not by these providers):
 *   Host-controlled > Managed > IW-native
 *
 * Each provider discovers the SAME capability intent through different
 * connection filters. The resolver picks the winning source.
 */

import type {
  CapabilityIntent,
  CapabilityTransport,
  Connection,
  SemanticCapability,
  ToolCapability,
} from "./contracts";
import type {
  AuthorizationChecker,
  CapabilitySource,
  CapabilitySourceProvider,
  ResolveCapabilityInput,
  SourceDiscovery,
} from "./resolver";
import type { CapabilityRegistry, ConnectionLookup } from "./registry";

function hasAllScopes(granted: readonly string[], required: readonly string[]): boolean {
  const set = new Set(granted);
  return required.every((scope) => set.has(scope));
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

interface ConnectionMatch {
  connection: Connection;
  tool: ToolCapability;
  semantic: SemanticCapability;
}

/**
 * Find matching (tool, connection) pairs for an intent, filtered by a predicate
 * on the connection.
 */
async function discoverMatches(
  registry: CapabilityRegistry,
  connections: ConnectionLookup,
  input: ResolveCapabilityInput,
  connectionFilter: (conn: Connection, tool: ToolCapability) => boolean,
): Promise<ConnectionMatch[]> {
  const semantic = registry.getSemantic(input.intent.capabilityId);
  if (!semantic) return [];

  const tools = registry.listTools(input.intent.capabilityId)
    .filter((t) => t.enabled);

  if (tools.length === 0) return [];

  const available = await connections.listConnections({
    tenantId: input.tenantId,
    workspaceId: input.workspaceId,
  });

  const matches: ConnectionMatch[] = [];

  for (const tool of tools) {
    for (const conn of available) {
      if (!connectionFilter(conn, tool)) continue;
      if (conn.status === "revoked") continue;
      // Note: unhealthy connections are returned as discoveries.
      // The fabric checks connection health and reports the specific error.
      if (!hasAllScopes(conn.grantedScopes, tool.scopes)) continue;

      matches.push({ connection: conn, tool, semantic });
    }
  }

  return matches;
}

function toSourceDiscovery(
  match: ConnectionMatch,
  source: CapabilitySource,
  transport: CapabilityTransport,
): SourceDiscovery {
  return {
    source,
    provider: match.tool.provider,
    semanticCapability: match.semantic,
    toolCapability: match.tool,
    connectionId: match.connection.id,
    scopes: match.connection.grantedScopes,
    transport,
    handlerRef: `${source}:${match.tool.provider}:${match.tool.id}`,
  };
}

// ---------------------------------------------------------------------------
// Host — host-controlled or host-connected connections
// ---------------------------------------------------------------------------

const HOST_CONNECTION_TYPES = new Set(["host_managed", "host_connected"]);

/**
 * Discovers capabilities backed by host-controlled or host-connected connections.
 *
 * These are connections where the host platform owns the OAuth flow,
 * credential storage, and token lifecycle. IntegrateWise does NOT own
 * the underlying provider credential.
 */
export class HostCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source: CapabilitySource = "host";
  readonly priority = 1;

  constructor(
    private readonly registry: CapabilityRegistry,
    private readonly connections: ConnectionLookup,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscovery[]> {
    const matches = await discoverMatches(
      this.registry,
      this.connections,
      input,
      (conn, _tool) => HOST_CONNECTION_TYPES.has(conn.connectionType),
    );

    return matches.map((m) => toSourceDiscovery(m, "host", "host_api"));
  }
}

// ---------------------------------------------------------------------------
// Managed — Pipedream, Composio, or equivalent managed providers
// ---------------------------------------------------------------------------

const MANAGED_PROVIDERS = new Set(["pipedream", "composio", "zapier"]);

/**
 * Discovers capabilities backed by managed integration providers.
 *
 * These are connections where a third-party managed provider owns the
 * integration runtime. IntegrateWise dispatches through the provider's API.
 */
export class ManagedCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source: CapabilitySource = "managed";
  readonly priority = 2;

  constructor(
    private readonly registry: CapabilityRegistry,
    private readonly connections: ConnectionLookup,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscovery[]> {
    const matches = await discoverMatches(
      this.registry,
      this.connections,
      input,
      (conn, _tool) => MANAGED_PROVIDERS.has(conn.provider.toLowerCase()),
    );

    return matches.map((m) => toSourceDiscovery(m, "managed", "mcp"));
  }
}

// ---------------------------------------------------------------------------
// IW-native — IntegrateWise-owned adapter connections
// ---------------------------------------------------------------------------

/**
 * Discovers capabilities backed by IW-native adapter connections.
 *
 * These are connections where IntegrateWise owns the OAuth flow,
 * credential storage, and token lifecycle. This is the exceptional
 * path — used only when the required capability cannot be supplied
 * through host-controlled or managed provider paths.
 */
export class IWNativeCapabilitySourceProvider implements CapabilitySourceProvider {
  readonly source: CapabilitySource = "iw-native";
  readonly priority = 3;

  constructor(
    private readonly registry: CapabilityRegistry,
    private readonly connections: ConnectionLookup,
  ) {}

  async discover(input: ResolveCapabilityInput): Promise<SourceDiscovery[]> {
    const matches = await discoverMatches(
      this.registry,
      this.connections,
      input,
      (conn, _tool) =>
        !HOST_CONNECTION_TYPES.has(conn.connectionType) &&
        !MANAGED_PROVIDERS.has(conn.provider.toLowerCase()),
    );

    return matches.map((m) => toSourceDiscovery(m, "iw-native", "native_oauth"));
  }
}

// ---------------------------------------------------------------------------
// Authorization checkers
// ---------------------------------------------------------------------------

/**
 * Authorization checker that validates connection scopes against tool requirements.
 *
 * This is the standard production authorization checker. It checks that the
 * connection grants the scopes required by the tool capability.
 */
export class ScopeBasedAuthorizationChecker implements AuthorizationChecker {
  async check(
    _actor: { readonly actorId: string; readonly roles: readonly string[]; readonly permissions: readonly string[] },
    discovery: SourceDiscovery,
    _input: ResolveCapabilityInput,
  ): Promise<{ authorized: boolean; reason?: string; grantedScopes?: readonly string[] }> {
    const required = discovery.toolCapability.scopes;
    const granted = discovery.scopes;

    if (!hasAllScopes(granted, required)) {
      return {
        authorized: false,
        reason: `Connection does not grant required scopes: ${required.filter((s) => !granted.includes(s)).join(", ")}`,
      };
    }

    return { authorized: true, grantedScopes: granted };
  }
}
