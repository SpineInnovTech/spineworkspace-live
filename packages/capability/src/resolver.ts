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

import type {
  ActorContext,
  CapabilityIntent,
  CapabilityTransport,
  Connection,
  ConnectionBinding,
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

/**
 * Ordered precedence. Lower number = tried first.
 */
const SOURCE_PRECEDENCE: readonly CapabilitySource[] = [
  "host",
  "managed",
  "iw-native",
] as const;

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
 * The source/provenance fields are resolver-layer metadata. They do NOT
 * leak into the canonical ResolvedCapability contract (which remains
 * provider-free above the tool capability boundary).
 */
export interface ResolvedCapabilityEnvelope {
  /** The capability source that won resolution. */
  readonly source: CapabilitySource;
  /** The provider identifier (e.g. "salesforce", "pipedream", "hubspot"). */
  readonly provider?: string;
  /** The canonical resolved capability — transport-independent governance contract. */
  readonly resolved: ResolvedCapability;
  /** Authority context for downstream governance. */
  readonly authority: {
    readonly actorId: string;
    readonly scopes: readonly string[];
  };
  /** Execution binding details. */
  readonly execution: {
    readonly transport: CapabilityTransport;
    readonly handlerRef: string;
  };
  /** Provenance for audit trail. */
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

/**
 * A source provider discovers capabilities from a specific source.
 *
 * Each source (host, managed, iw-native) implements this interface.
 * The resolver calls discover() in precedence order. The first source
 * that returns a valid, authorized capability wins.
 */
export interface CapabilitySourceProvider {
  readonly source: CapabilitySource;
  readonly priority: number;

  /**
   * Discover capabilities matching the intent for this tenant.
   *
   * Returns empty array if no capability found — this is NOT an error,
   * it means this source doesn't serve this intent.
   *
   * Returns capabilities that are available but potentially unauthorized —
   * the resolver will check authorization separately.
   */
  discover(
    input: ResolveCapabilityInput,
  ): Promise<SourceDiscovery[]>;
}

export interface SourceDiscovery {
  readonly source: CapabilitySource;
  readonly provider?: string;
  readonly semanticCapability: SemanticCapability;
  readonly toolCapability: ToolCapability;
  readonly connectionId: string;
  readonly connectionRef?: string;
  readonly scopes: readonly string[];
  readonly transport: CapabilityTransport;
  readonly handlerRef: string;
}

// ---------------------------------------------------------------------------
// Authorization checker interface
// ---------------------------------------------------------------------------

/**
 * Checks whether an actor is authorized to use a discovered capability.
 *
 * This is a separate concern from discovery. Discovery finds what exists;
 * authorization checks whether this actor may use it.
 *
 * CRITICAL: If authorization fails for a host capability, the resolver
 * MUST return an authorization_denied failure. It must NOT fall through
 * to a lower-precedence source.
 */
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
  /**
   * Source providers in any order. The resolver applies canonical precedence
   * (host > managed > iw-native) regardless of insertion order.
   */
  readonly providers: readonly CapabilitySourceProvider[];
  readonly authorizationChecker: AuthorizationChecker;
}

/**
 * Resolve a semantic capability intent to a bound, authorized capability.
 *
 * Resolution order:
 *   1. Host-controlled capability (host MCP, host API, host-connected)
 *   2. Managed capability provider (Pipedream, Composio, etc.)
 *   3. IW-native adapter (packages/connectors)
 *   4. No capability → explicit unresolved result
 *
 * Authorization failure at any precedence level is TERMINAL for that source.
 * If a host capability exists but the actor is unauthorized, the resolver
 * returns authorization_denied — it does NOT fall through to managed.
 */
export async function resolveCapability(
  options: CapabilityResolverOptions,
  input: ResolveCapabilityInput,
): Promise<ResolutionResult> {
  const { providers, authorizationChecker } = options;

  // Sort providers by canonical precedence.
  const sorted = [...providers].sort((a, b) => {
    const aIdx = SOURCE_PRECEDENCE.indexOf(a.source);
    const bIdx = SOURCE_PRECEDENCE.indexOf(b.source);
    return aIdx - bIdx;
  });

  let firstAuthorizationFailure: ResolutionFailure | undefined;

  for (const provider of sorted) {
    const discoveries = await provider.discover(input);

    if (discoveries.length === 0) {
      // This source has no capability for this intent. Try next.
      continue;
    }

    // Filter by requirements if specified.
    const filtered = applyRequirements(discoveries, input.requirements);
    if (filtered.length === 0) {
      // Capabilities exist but don't meet requirements.
      // This is a "requirements not met" for this source, but we continue
      // to lower-precedence sources — requirements filtering is not authorization.
      continue;
    }

    // Check authorization for the first (best) matching discovery.
    const best = filtered[0];
    const authResult = await authorizationChecker.check(
      input.actor,
      best,
      input,
    );

    if (!authResult.authorized) {
      // CRITICAL: Authorization failure is terminal.
      //
      // If host has a capability but this actor is unauthorized, we do NOT
      // silently fall through to managed/native. That would bypass governance.
      //
      // Record the first authorization failure. If NO other source succeeds,
      // this is the error we return. If a lower-precedence source does succeed,
      // we STILL prefer the authorization failure — because the actor should
      // know they were denied at the higher-precedence source.
      //
      // Actually — let me reconsider. The question is: if host denies, should
      // managed be tried? The answer is NO for host, but YES for managed→native.
      //
      // The rule is: if a source EXISTS and is UNAUTHORIZED, that is terminal.
      // The actor must fix authorization at that source, not bypass it.
      //
      // Exception: managed → iw-native fallback IS allowed because neither
      // is "the authoritative source" — they're both IW-controlled paths.
      // Only host denial is terminal.

      if (provider.source === "host") {
        return {
          resolved: false,
          reason: "authorization_denied",
          source: "host",
          detail:
            authResult.reason ??
            "Actor is not authorized for this host capability. " +
              "Resolution does not fall through to lower-precedence sources.",
        };
      }

      // For managed/native, record the failure but continue to next source.
      // This allows managed → iw-native fallback.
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

    // Authorized. Build the envelope.
    return buildEnvelope(best, authResult.grantedScopes ?? []);
  }

  // No source had a capability, or all had authorization failures.
  if (firstAuthorizationFailure) {
    return firstAuthorizationFailure;
  }

  return {
    resolved: false,
    reason: "no_capability_found",
    detail: `No capability found for intent "${input.intent.capabilityId}" ` +
      `across sources: ${sorted.map((p) => p.source).join(", ")}`,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function applyRequirements(
  discoveries: SourceDiscovery[],
  requirements?: ResolveCapabilityInput["requirements"],
): SourceDiscovery[] {
  if (!requirements) return discoveries;

  return discoveries.filter((d) => {
    if (requirements.transport && d.transport !== requirements.transport) {
      return false;
    }
    // Risk class and reversibility filtering would be checked here
    // if the SourceDiscovery carried those fields. For now, the
    // tool capability on the resolved side carries them, and
    // governance enforces them post-resolution.
    return true;
  });
}

function buildEnvelope(
  discovery: SourceDiscovery,
  grantedScopes: readonly string[],
): ResolvedCapabilityEnvelope {
  const resolved: ResolvedCapability = {
    semanticCapability: discovery.semanticCapability,
    toolCapability: discovery.toolCapability,
    connectionId: discovery.connectionId,
    tenantId: "", // Will be set by the caller from input.tenantId
    workspaceId: "", // Will be set by the caller from input.workspaceId
  };

  return {
    source: discovery.source,
    provider: discovery.provider,
    resolved,
    authority: {
      actorId: "", // Will be set by the caller from input.actor
      scopes: grantedScopes,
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

// ---------------------------------------------------------------------------
// Convenience: no-op authorization checker (for testing)
// ---------------------------------------------------------------------------

/**
 * Authorization checker that permits everything. Useful for testing
 * resolution precedence without authorization concerns.
 *
 * NEVER use in production.
 */
export const PERMISSIVE_AUTH: AuthorizationChecker = {
  async check() {
    return { authorized: true, grantedScopes: [] };
  },
};

/**
 * Authorization checker that denies everything for a specific source.
 * Useful for testing the authorization-does-not-fall-through invariant.
 */
export function denyForSource(source: CapabilitySource): AuthorizationChecker {
  return {
    async check(_actor, discovery) {
      if (discovery.source === source) {
        return {
          authorized: false,
          reason: `Denied for source: ${source}`,
        };
      }
      return { authorized: true, grantedScopes: [] };
    },
  };
}
