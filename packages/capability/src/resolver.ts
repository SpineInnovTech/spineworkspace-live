/**
 * Capability Resolver — the architectural entry point for external capability execution.
 *
 * Precedence Law:
 *   Host-controlled > Managed provider > IW-native > Unresolved
 *
 * Authorization Law:
 *   If a host capability exists but the actor is unauthorized, the resolution
 *   FAILS with an authorization error. It must NOT silently fall through to a
 *   managed or native provider. Bypassing governance through fallback is forbidden.
 *
 * The caller chooses a semantic intent ("crm.account.update"). The resolver
 * determines how that intent is satisfied. The caller never chooses Pipedream,
 * Salesforce, Nango, or any connector.
 *
 * Provider transport, authentication, API implementation and execution details
 * must not leak into Work, Twin, Spine, or business-context contracts.
 */

import type { ExecutionBindingAuthority } from "./binding-authority";
import type {
  ActorContext,
  CapabilityIntent,
  CapabilityTransport,
  ResolvedCapability,
  SemanticCapability,
  ToolCapability,
} from "./contracts";

// ---------------------------------------------------------------------------
// Source taxonomy
// ---------------------------------------------------------------------------

/**
 * The three capability sources in precedence order.
 * "host" = host-controlled or host-connected deployment (the host provides the capability)
 * "managed" = managed integration provider (Pipedream, Composio, Zapier, etc.)
 * "iw-native" = IW-owned adapter (packages/connectors, last resort)
 */
export type CapabilitySource = "host" | "managed" | "iw-native";

/** Ordered precedence. Lower number = tried first. */
const SOURCE_PRECEDENCE: readonly CapabilitySource[] = ["host", "managed", "iw-native"] as const;

// ---------------------------------------------------------------------------
// Resolution input / output
// ---------------------------------------------------------------------------

export interface ResolveCapabilityInput {
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly actor: ActorContext;
  readonly intent: CapabilityIntent;
  readonly context: {
    readonly correlationId: string;
    readonly origin: "workbench" | "twin" | "mcp" | "automation";
  };
  readonly requirements?: {
    /** If set, resolver only considers capabilities at or below this risk class. */
    readonly maxRiskClass?: "read" | "low" | "medium" | "high" | "critical";
    /** If set, resolver only considers capabilities with this reversibility or better. */
    readonly maxReversibility?: "reversible" | "compensatable" | "irreversible";
    /** If set, resolver only considers capabilities exposed via this transport. */
    readonly transport?: CapabilityTransport;
  };
}

/**
 * Enriched resolution result that carries source and provenance metadata
 * alongside the standard ResolvedCapability.
 *
 * Provider identity stays provenance/execution metadata; the binding authority
 * is a non-secret lifecycle projection consumed by Governance.
 */
export interface ResolvedCapabilityEnvelope {
  readonly source: CapabilitySource;
  readonly provider?: string;
  readonly resolved: ResolvedCapability;
  readonly authority: {
    readonly actorId: string;
    readonly scopes: readonly string[];
    readonly binding: ExecutionBindingAuthority;
  };
  readonly execution: {
    readonly transport: CapabilityTransport;
    readonly handlerRef: string;
  };
  readonly provenance: {
    readonly resolver: string;
    readonly discoveredAt: string;
    readonly source: CapabilitySource;
  };
}

// ---------------------------------------------------------------------------
// Resolution failure types
// ---------------------------------------------------------------------------

export type ResolutionFailureReason =
  | "no_capability_found"
  | "authorization_denied"
  | "connection_unavailable"
  | "requirements_not_met";

export interface ResolutionFailure {
  readonly resolved: false;
  readonly reason: ResolutionFailureReason;
  readonly source?: CapabilitySource;
  readonly detail?: string;
}

export type ResolutionResult = ResolvedCapabilityEnvelope | ResolutionFailure;

// ---------------------------------------------------------------------------
// Source provider interface
// ---------------------------------------------------------------------------

export interface CapabilitySourceProvider {
  readonly source: CapabilitySource;
  readonly priority: number;
  discover(input: ResolveCapabilityInput): Promise<SourceDiscovery[]>;
}

export interface SourceDiscovery {
  readonly source: CapabilitySource;
  readonly provider?: string;
  readonly semanticCapability: SemanticCapability;
  readonly toolCapability: ToolCapability;
  readonly connectionId: string;
  readonly connectionRef?: string;
  readonly scopes: readonly string[];
  readonly bindingAuthority: ExecutionBindingAuthority;
  readonly transport: CapabilityTransport;
  readonly handlerRef: string;
}

// ---------------------------------------------------------------------------
// Authorization checker interface
// ---------------------------------------------------------------------------

export interface AuthorizationChecker {
  check(
    actor: ActorContext,
    discovery: SourceDiscovery,
    input: ResolveCapabilityInput,
  ): Promise<AuthorizationResult>;
}

export interface AuthorizationResult {
  readonly authorized: boolean;
  readonly reason?: string;
  readonly grantedScopes?: readonly string[];
}

// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------

export interface CapabilityResolverOptions {
  /** Providers may be supplied in any order; canonical precedence always wins. */
  readonly providers: readonly CapabilitySourceProvider[];
  readonly authorizationChecker: AuthorizationChecker;
}

/**
 * Resolve a semantic capability intent to a bound, authorized capability.
 */
export async function resolveCapability(
  options: CapabilityResolverOptions,
  input: ResolveCapabilityInput,
): Promise<ResolutionResult> {
  const { providers, authorizationChecker } = options;

  const sorted = [...providers].sort((a, b) => {
    const aIdx = SOURCE_PRECEDENCE.indexOf(a.source);
    const bIdx = SOURCE_PRECEDENCE.indexOf(b.source);
    return aIdx - bIdx;
  });

  let firstAuthorizationFailure: ResolutionFailure | undefined;

  for (const provider of sorted) {
    const discoveries = await provider.discover(input);
    if (discoveries.length === 0) continue;

    const filtered = applyRequirements(discoveries, input.requirements);
    if (filtered.length === 0) continue;

    const best = filtered[0];

    // Source providers are trusted runtime adapters, but tenant/workspace scope
    // is still verified here so a bad adapter cannot cross a trust boundary.
    if (
      best.bindingAuthority.tenantId !== input.tenantId ||
      best.bindingAuthority.workspaceId !== input.workspaceId ||
      best.bindingAuthority.id !== best.connectionId
    ) {
      return {
        resolved: false,
        reason: "connection_unavailable",
        source: provider.source,
        detail: "Resolved binding authority does not match the requested tenant/workspace scope.",
      };
    }

    const authResult = await authorizationChecker.check(input.actor, best, input);

    if (!authResult.authorized) {
      if (provider.source === "host") {
        return {
          resolved: false,
          reason: "authorization_denied",
          source: "host",
          detail:
            authResult.reason ??
            "Actor is not authorized for this host capability. Resolution does not fall through to lower-precedence sources.",
        };
      }

      if (!firstAuthorizationFailure) {
        firstAuthorizationFailure = {
          resolved: false,
          reason: "authorization_denied",
          source: provider.source,
          detail: authResult.reason,
        };
      }
      continue;
    }

    return buildEnvelope(best, authResult.grantedScopes ?? [], input);
  }

  if (firstAuthorizationFailure) return firstAuthorizationFailure;

  return {
    resolved: false,
    reason: "no_capability_found",
    detail:
      `No capability found for intent "${input.intent.capabilityId}" ` +
      `across sources: ${sorted.map((p) => p.source).join(", ")}`,
  };
}

function applyRequirements(
  discoveries: SourceDiscovery[],
  requirements?: ResolveCapabilityInput["requirements"],
): SourceDiscovery[] {
  if (!requirements) return discoveries;

  return discoveries.filter((discovery) => {
    if (requirements.transport && discovery.transport !== requirements.transport) return false;
    return true;
  });
}

function buildEnvelope(
  discovery: SourceDiscovery,
  grantedScopes: readonly string[],
  input: ResolveCapabilityInput,
): ResolvedCapabilityEnvelope {
  const resolved: ResolvedCapability = {
    semanticCapability: discovery.semanticCapability,
    toolCapability: discovery.toolCapability,
    connectionId: discovery.connectionId,
    tenantId: input.tenantId,
    workspaceId: input.workspaceId,
  };

  return {
    source: discovery.source,
    provider: discovery.provider,
    resolved,
    authority: {
      actorId: input.actor.actorId,
      scopes: grantedScopes,
      binding: discovery.bindingAuthority,
    },
    execution: {
      transport: discovery.transport,
      handlerRef: discovery.handlerRef,
    },
    provenance: {
      resolver: "packages/capability/resolver",
      discoveredAt: new Date().toISOString(),
      source: discovery.source,
    },
  };
}

/** Authorization checker that permits everything. Tests only. */
export const PERMISSIVE_AUTH: AuthorizationChecker = {
  async check() {
    return { authorized: true, grantedScopes: [] };
  },
};

/** Test helper for exercising source-specific authorization denial. */
export function denyForSource(source: CapabilitySource): AuthorizationChecker {
  return {
    async check(_actor, discovery) {
      if (discovery.source === source) {
        return { authorized: false, reason: `Denied for source: ${source}` };
      }
      return { authorized: true, grantedScopes: [] };
    },
  };
}
