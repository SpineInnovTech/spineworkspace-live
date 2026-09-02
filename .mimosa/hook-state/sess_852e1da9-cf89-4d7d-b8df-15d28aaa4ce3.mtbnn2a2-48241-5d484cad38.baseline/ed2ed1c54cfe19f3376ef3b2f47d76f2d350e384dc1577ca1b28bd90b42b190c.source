/**
 * Capability registry and resolution.
 *
 * Capability Law: user intent resolves to semantic capabilities; provider
 * execution logic never lives in the Workbench. Resolution is the only place a
 * provider is chosen, and it chooses through a tenant-owned Connection — never
 * directly by provider name.
 */

import type {
  CapabilityIntent,
  Connection,
  ResolvedCapability,
  SemanticCapability,
  ToolCapability,
} from "./contracts";
import { failed, healthy, structuredError, type RuntimeResult } from "./runtime-result";

export interface ConnectionLookup {
  /** Connections the tenant/workspace actually owns, in preference order. */
  listConnections(query: {
    tenantId: string;
    workspaceId: string;
    connectionType?: string;
    provider?: string;
  }): Promise<readonly Connection[]>;
}

export class CapabilityRegistry {
  readonly #semantic = new Map<string, SemanticCapability>();
  readonly #tools = new Map<string, ToolCapability>();
  readonly #toolsByCapability = new Map<string, ToolCapability[]>();

  constructor(semantic: readonly SemanticCapability[] = [], tools: readonly ToolCapability[] = []) {
    for (const capability of semantic) this.registerSemantic(capability);
    for (const tool of tools) this.registerTool(tool);
  }

  registerSemantic(capability: SemanticCapability): void {
    if (this.#semantic.has(capability.id)) {
      throw new Error(`Duplicate semantic capability: ${capability.id}`);
    }
    this.#semantic.set(capability.id, capability);
  }

  registerTool(tool: ToolCapability): void {
    if (!this.#semantic.has(tool.capabilityId)) {
      throw new Error(
        `Tool capability ${tool.id} binds unknown semantic capability ${tool.capabilityId}`
      );
    }
    if (this.#tools.has(tool.id)) {
      throw new Error(`Duplicate tool capability: ${tool.id}`);
    }
    this.#tools.set(tool.id, tool);
    const bucket = this.#toolsByCapability.get(tool.capabilityId) ?? [];
    bucket.push(tool);
    this.#toolsByCapability.set(tool.capabilityId, bucket);
  }

  getSemantic(capabilityId: string): SemanticCapability | undefined {
    return this.#semantic.get(capabilityId);
  }

  getTool(toolCapabilityId: string): ToolCapability | undefined {
    return this.#tools.get(toolCapabilityId);
  }

  listSemantic(): readonly SemanticCapability[] {
    return [...this.#semantic.values()];
  }

  listTools(capabilityId?: string): readonly ToolCapability[] {
    if (capabilityId) return [...(this.#toolsByCapability.get(capabilityId) ?? [])];
    return [...this.#tools.values()];
  }
}

export type CapabilityResolutionFailure =
  | "unknown_capability"
  | "no_tool_capability"
  | "tool_capability_disabled"
  | "no_connection"
  | "connection_unhealthy"
  | "insufficient_scopes";

export interface CapabilityResolver {
  resolve(
    intent: CapabilityIntent,
    scope: { tenantId: string; workspaceId: string }
  ): Promise<RuntimeResult<ResolvedCapability>>;
}

/**
 * The canonical resolver. Deterministic: given the same registry, connections
 * and intent it always yields the same binding.
 */
export class FabricCapabilityResolver implements CapabilityResolver {
  constructor(
    private readonly registry: CapabilityRegistry,
    private readonly connections: ConnectionLookup
  ) {}

  async resolve(
    intent: CapabilityIntent,
    scope: { tenantId: string; workspaceId: string }
  ): Promise<RuntimeResult<ResolvedCapability>> {
    const semanticCapability = this.registry.getSemantic(intent.capabilityId);
    if (!semanticCapability) {
      return resolutionFailure("unknown_capability", `Unknown capability ${intent.capabilityId}`);
    }

    const candidates = this.registry
      .listTools(intent.capabilityId)
      .filter((tool) =>
        intent.preferredProvider ? tool.provider === intent.preferredProvider : true
      );

    if (candidates.length === 0) {
      return resolutionFailure(
        "no_tool_capability",
        `No tool capability binds ${intent.capabilityId}`
      );
    }

    const enabled = candidates.filter((tool) => tool.enabled);
    if (enabled.length === 0) {
      return resolutionFailure(
        "tool_capability_disabled",
        `All tool capabilities for ${intent.capabilityId} are disabled`
      );
    }

    const available = await this.connections.listConnections({
      tenantId: scope.tenantId,
      workspaceId: scope.workspaceId,
    });

    let sawConnectionType = false;
    let sawUnhealthy = false;
    let sawScopeGap = false;

    // Stable order: lowest risk first, then highest version, then tool id.
    for (const tool of [...enabled].sort(compareToolPreference)) {
      for (const connection of available) {
        if (connection.connectionType !== tool.connectionType) continue;
        if (connection.provider !== tool.provider) continue;
        if (intent.connectionId && connection.id !== intent.connectionId) continue;
        sawConnectionType = true;

        if (connection.status !== "healthy") {
          sawUnhealthy = true;
          continue;
        }
        if (!hasAllScopes(connection.grantedScopes, tool.scopes)) {
          sawScopeGap = true;
          continue;
        }

        return healthy<ResolvedCapability>({
          semanticCapability,
          toolCapability: tool,
          connectionId: connection.id,
          tenantId: scope.tenantId,
          workspaceId: scope.workspaceId,
        });
      }
    }

    if (sawScopeGap) {
      return resolutionFailure(
        "insufficient_scopes",
        `No connection grants the scopes required by ${intent.capabilityId}`
      );
    }
    if (sawUnhealthy) {
      return resolutionFailure(
        "connection_unhealthy",
        `The tenant connection backing ${intent.capabilityId} is not healthy`
      );
    }
    if (sawConnectionType) {
      return resolutionFailure("no_connection", `No usable connection for ${intent.capabilityId}`);
    }
    return resolutionFailure(
      "no_connection",
      `The tenant owns no connection that can serve ${intent.capabilityId}`
    );
  }
}

const RISK_ORDER: Record<string, number> = {
  read: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function compareToolPreference(a: ToolCapability, b: ToolCapability): number {
  const risk = (RISK_ORDER[a.riskClass] ?? 9) - (RISK_ORDER[b.riskClass] ?? 9);
  if (risk !== 0) return risk;
  const version = numericVersion(b.version) - numericVersion(a.version);
  if (version !== 0) return version;
  return a.id.localeCompare(b.id);
}

function numericVersion(version: string): number {
  const parsed = Number.parseInt(version.replace(/^v/i, ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function hasAllScopes(granted: readonly string[], required: readonly string[]): boolean {
  const set = new Set(granted);
  return required.every((scope) => set.has(scope));
}

function resolutionFailure(
  code: CapabilityResolutionFailure,
  message: string
): RuntimeResult<ResolvedCapability> {
  return failed(structuredError(code, message, { retryable: false }));
}
