/**
 * The Capability Fabric runtime.
 *
 * One entry point for the chain the platform is built around:
 *
 *   Intent → Capability → Tool Capability → Connection → Governance → Approval
 *
 * Everything after this (Hermes, provider, reconciliation, promotion) consumes
 * the immutable artefacts produced here.
 */

import type {
  ActorContext,
  CapabilityIntent,
  Connection,
  ExecutionContext,
  ResolvedCapability,
} from "./contracts";
import type { ConnectionLookup } from "./registry";
import { CapabilityRegistry, FabricCapabilityResolver } from "./registry";
import type { EvidenceReference, ExecutionPlan, ExpectedEffectDraft } from "./execution-plan";
import { createExecutionPlan } from "./execution-plan";
import type { GovernanceDecision, PolicySnapshot } from "./governance";
import { evaluate } from "./governance";
import { failed, healthy, isHealthy, structuredError, type RuntimeResult } from "./runtime-result";
import {
  resolveCapability,
  type CapabilityResolverOptions,
  type ResolvedCapabilityEnvelope,
  type ResolutionResult,
} from "./resolver";

export interface PolicySource {
  snapshotFor(tenantId: string, workspaceId: string): Promise<PolicySnapshot>;
}

export interface PreparedAction {
  readonly resolved: ResolvedCapability;
  readonly connection: Connection;
  readonly plan: ExecutionPlan;
  readonly decision: GovernanceDecision;
  /** Source that won resolution: "host" | "managed" | "iw-native". Undefined for legacy path. */
  readonly source?: string;
}

export interface PrepareActionInput {
  readonly intent: CapabilityIntent;
  readonly actor: ActorContext;
  readonly context: ExecutionContext;
  readonly expectedEffects: readonly ExpectedEffectDraft[];
  readonly evidenceContext?: readonly EvidenceReference[];
  readonly idempotencyKey?: string;
  readonly now?: Date;
}

/**
 * A contextual, human-readable description of one capability in the current
 * work context. This is what the Workbench renders — semantic action first,
 * provider backing as provenance, never as the thing the user picks.
 */
export interface CapabilitySurfaceItem {
  readonly capabilityId: string;
  readonly name: string;
  readonly description: string;
  readonly toolCapabilityId?: string;
  readonly providerBacking?: string;
  readonly connectionId?: string;
  readonly connectionHealth?: Connection["status"];
  readonly policyState: "available" | "approval_required" | "blocked" | "unavailable";
  readonly reason?: string;
  readonly riskClass?: string;
  readonly reversibility?: string;
}

export interface CapabilityFabricOptions {
  /** When provided, uses canonical resolveCapability() with source providers. */
  readonly resolverOptions?: CapabilityResolverOptions;
}

export class CapabilityFabric {
  readonly #resolver: FabricCapabilityResolver | null;
  readonly #resolverOptions: CapabilityResolverOptions | null;
  readonly registry: CapabilityRegistry;
  private readonly connections: ConnectionLookup;
  private readonly policies: PolicySource;

  constructor(
    registry: CapabilityRegistry,
    connections: ConnectionLookup,
    policies: PolicySource,
    options?: CapabilityFabricOptions,
  ) {
    this.registry = registry;
    this.connections = connections;
    this.policies = policies;

    if (options?.resolverOptions) {
      // Canonical path: source providers + resolver
      this.#resolver = null;
      this.#resolverOptions = options.resolverOptions;
    } else {
      // Legacy path: FabricCapabilityResolver
      this.#resolver = new FabricCapabilityResolver(registry, connections);
      this.#resolverOptions = null;
    }
  }

  /**
   * Create a CapabilityFabric backed by the canonical resolver with source providers.
   *
   * This is the capability-first path: resolution goes through
   * host → managed → iw-native precedence via `resolveCapability()`.
   */
  static fromSourceProviders(
    registry: CapabilityRegistry,
    connections: ConnectionLookup,
    policies: PolicySource,
    resolverOptions: CapabilityResolverOptions,
  ): CapabilityFabric {
    return new CapabilityFabric(registry, connections, policies, { resolverOptions });
  }

  /**
   * Resolve an intent, freeze a plan and obtain a Governance decision. This
   * never executes and never mutates canonical state.
   */
  async prepareAction(input: PrepareActionInput): Promise<RuntimeResult<PreparedAction>> {
    const { actor, context, intent } = input;

    // --- Resolution: canonical resolver (source providers) or legacy registry ---
    let resolved: ResolvedCapability;
    let source: string | undefined;

    if (this.#resolverOptions) {
      // Canonical path: resolveCapability() with host → managed → iw-native precedence
      const result: ResolutionResult = await resolveCapability(this.#resolverOptions, {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        actor,
        intent,
        context: { correlationId: context.correlationId, origin: context.origin },
      });

      if (!result.resolved) {
        return failed(
          structuredError(
            result.reason === "authorization_denied" ? "forbidden" : "no_connection",
            result.detail ?? `Resolution failed: ${result.reason}`,
          ),
        );
      }

      resolved = result.resolved;
      source = result.source;
    } else {
      // Legacy path: FabricCapabilityResolver
      const resolution = await this.#resolver!.resolve(intent, {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
      });
      if (!isHealthy(resolution)) return resolution as RuntimeResult<PreparedAction>;
      resolved = resolution.data;
    }

    const connection = (
      await this.connections.listConnections({
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
      })
    ).find((candidate) => candidate.id === resolved.connectionId);

    if (!connection) {
      return failed(
        structuredError("connection_unavailable", "Resolved connection is no longer available"),
      );
    }

    // Health gate: connection must be healthy before creating execution plan
    if (connection.status !== "healthy") {
      return failed(
        structuredError("connection_unhealthy", `Connection backing ${intent.capabilityId} is not healthy (status: ${connection.status})`),
      );
    }

    const plan = await createExecutionPlan({
      resolved,
      actor,
      context,
      normalizedInput: intent.input,
      expectedEffects: input.expectedEffects,
      evidenceContext: input.evidenceContext,
      idempotencyKey: input.idempotencyKey,
      createdAt: input.now?.toISOString(),
    });

    const policy = await this.policies.snapshotFor(actor.tenantId, actor.workspaceId);

    const decision = await evaluate({
      actor,
      resolved,
      connection,
      plan,
      policy,
      context,
      now: input.now,
    });

    return healthy<PreparedAction>({ resolved, connection, plan, decision, source });
  }

  /**
   * The contextual tool-capability surface for the current work. Every entry
   * reports its policy state, so the Workbench never has to guess and never
   * embeds provider logic.
   */
  async describeAvailableActions(
    actor: ActorContext,
    options: { capabilityIds?: readonly string[] } = {}
  ): Promise<readonly CapabilitySurfaceItem[]> {
    const connections = await this.connections.listConnections({
      tenantId: actor.tenantId,
      workspaceId: actor.workspaceId,
    });
    const policy = await this.policies.snapshotFor(actor.tenantId, actor.workspaceId);

    const wanted = options.capabilityIds
      ? this.registry.listSemantic().filter((c) => options.capabilityIds?.includes(c.id))
      : this.registry.listSemantic();

    const surface: CapabilitySurfaceItem[] = [];

    for (const semantic of wanted) {
      if (policy.blockedCapabilityIds.includes(semantic.id)) {
        surface.push({
          capabilityId: semantic.id,
          name: semantic.name,
          description: semantic.description,
          policyState: "blocked",
          reason: "capability_blocked_by_policy",
        });
        continue;
      }

      const tools = this.registry.listTools(semantic.id).filter((tool) => tool.enabled);
      const bound = tools
        .map((tool) => ({
          tool,
          connection: connections.find(
            (candidate) =>
              candidate.connectionType === tool.connectionType &&
              candidate.provider === tool.provider
          ),
        }))
        .find((candidate) => candidate.connection !== undefined);

      if (!bound?.connection) {
        surface.push({
          capabilityId: semantic.id,
          name: semantic.name,
          description: semantic.description,
          policyState: "unavailable",
          reason: tools.length === 0 ? "no_tool_capability" : "no_connection",
        });
        continue;
      }

      const { tool, connection } = bound;
      const mutating = tool.riskClass !== "read";
      const healthyConnection = connection.status === "healthy";
      const hasScopes = tool.scopes.every((scope) => connection.grantedScopes.includes(scope));

      let policyState: CapabilitySurfaceItem["policyState"];
      let reason: string | undefined;

      if (!healthyConnection) {
        policyState = "unavailable";
        reason = `connection_${connection.status}`;
      } else if (!hasScopes) {
        policyState = "blocked";
        reason = "insufficient_connection_scopes";
      } else if (mutating) {
        policyState = "approval_required";
        reason = "mutation_requires_approval";
      } else {
        policyState = "available";
      }

      surface.push({
        capabilityId: semantic.id,
        name: semantic.name,
        description: semantic.description,
        toolCapabilityId: tool.id,
        providerBacking: tool.provider,
        connectionId: connection.id,
        connectionHealth: connection.status,
        policyState,
        reason,
        riskClass: tool.riskClass,
        reversibility: tool.reversibility,
      });
    }

    return surface.sort((a, b) => a.capabilityId.localeCompare(b.capabilityId));
  }
}

/** Static policy source. Real deployments read the snapshot from Governance. */
export class StaticPolicySource implements PolicySource {
  constructor(private readonly snapshot: PolicySnapshot) {}
  async snapshotFor(): Promise<PolicySnapshot> {
    return this.snapshot;
  }
}

/** Connection lookup backed by an in-memory list. Used in tests and fixtures. */
export class StaticConnectionLookup implements ConnectionLookup {
  constructor(private readonly connections: readonly Connection[]) {}

  async listConnections(query: {
    tenantId: string;
    workspaceId: string;
    connectionType?: string;
    provider?: string;
  }): Promise<readonly Connection[]> {
    return this.connections.filter(
      (connection) =>
        connection.tenantId === query.tenantId &&
        connection.workspaceId === query.workspaceId &&
        (!query.connectionType || connection.connectionType === query.connectionType) &&
        (!query.provider || connection.provider === query.provider)
    );
  }
}
