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

export type CapabilitySource = "host" | "managed" | "iw-native";

const SOURCE_PRECEDENCE: readonly CapabilitySource[] = ["host", "managed", "iw-native"] as const;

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
    readonly maxRiskClass?: "read" | "low" | "medium" | "high" | "critical";
    readonly maxReversibility?: "reversible" | "compensatable" | "irreversible";
    readonly transport?: CapabilityTransport;
  };
}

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

export type ResolutionFailureReason =
  | "no_capability_found"
  | "no_connection"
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

export interface SourceDiscoveryResult {
  readonly discoveries: readonly SourceDiscovery[];
  readonly capabilityFound: boolean;
}

export interface CapabilitySourceProvider {
  readonly source: CapabilitySource;
  readonly priority: number;
  discover(input: ResolveCapabilityInput): Promise<SourceDiscoveryResult>;
}

/** Constraints discovered from the source but evaluated by authorization. */
export interface SourceAuthorizationConstraints {
  readonly allowedRoles?: readonly string[];
  readonly policyRefs?: readonly string[];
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
  readonly authorization?: SourceAuthorizationConstraints;
  readonly transport: CapabilityTransport;
  readonly handlerRef: string;
}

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

export interface CapabilityResolverOptions {
  readonly providers: readonly CapabilitySourceProvider[];
  readonly authorizationChecker: AuthorizationChecker;
}

export async function resolveCapability(
  options: CapabilityResolverOptions,
  input: ResolveCapabilityInput,
): Promise<ResolutionResult> {
  const sorted = [...options.providers].sort(
    (a, b) => SOURCE_PRECEDENCE.indexOf(a.source) - SOURCE_PRECEDENCE.indexOf(b.source),
  );

  let firstAuthorizationFailure: ResolutionFailure | undefined;
  let capabilityFoundInAnySource = false;

  for (const provider of sorted) {
    const result = await provider.discover(input);
    capabilityFoundInAnySource = capabilityFoundInAnySource || result.capabilityFound;
    const discoveries: SourceDiscovery[] = [...result.discoveries];
    if (discoveries.length === 0) continue;

    const filtered = applyRequirements(discoveries, input.requirements);
    if (filtered.length === 0) continue;

    const best = filtered[0];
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

    const authResult = await options.authorizationChecker.check(input.actor, best, input);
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
    reason: capabilityFoundInAnySource ? "no_connection" : "no_capability_found",
    detail: capabilityFoundInAnySource
      ? `Capability "${input.intent.capabilityId}" exists but no usable connection found across sources: ${sorted.map((provider) => provider.source).join(", ")}`
      : `No capability found for intent "${input.intent.capabilityId}" across sources: ${sorted.map((provider) => provider.source).join(", ")}`,
  };
}

function applyRequirements(
  discoveries: SourceDiscovery[],
  requirements?: ResolveCapabilityInput["requirements"],
): SourceDiscovery[] {
  if (!requirements) return discoveries;
  return discoveries.filter(
    (discovery) => !requirements.transport || discovery.transport === requirements.transport,
  );
}

function buildEnvelope(
  discovery: SourceDiscovery,
  grantedScopes: readonly string[],
  input: ResolveCapabilityInput,
): ResolvedCapabilityEnvelope {
  return {
    source: discovery.source,
    provider: discovery.provider,
    resolved: {
      semanticCapability: discovery.semanticCapability,
      toolCapability: discovery.toolCapability,
      connectionId: discovery.connectionId,
      tenantId: input.tenantId,
      workspaceId: input.workspaceId,
    },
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

/** Tests only; production composition must use an enforcing checker. */
export const PERMISSIVE_AUTH: AuthorizationChecker = {
  async check() {
    return { authorized: true, grantedScopes: [] };
  },
};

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
