/**
 * Scoped Connected Model Route Resolver — pure resolution without side-effects.
 *
 * Implements the Host-Derived Model Fabric resolution sequence:
 * 1. Scope and authority boundary (tenant/workspace isolation).
 * 2. Data classification and privacy gate (e.g. personal data excluded from platform-free).
 * 3. Freshness, expiration, and health gates.
 * 4. Capability floor enforcement (unknown capabilities never satisfy a required floor; INV-03).
 * 5. Host-first precedence for active/assigned host.
 * 6. Tenant-authorized direct inference ranking.
 * 7. Admitted platform-free pool ranking.
 * 8. Explicit terminal states (never returns a synthetic/unconfigured default).
 */

import type {
  ModelRoute,
  ModelRoutingAuthority,
  IntelligenceRequirements,
  ModelRouteResolution,
} from "@spineworkspace/contracts/infrastructure";

const TIER_ORDER: Record<string, number> = {
  free: 0,
  fast: 1,
  balanced: 2,
  frontier: 3,
};

export function resolveConnectedModelRoute(
  authority: ModelRoutingAuthority,
  requirements: IntelligenceRequirements,
  routes: ModelRoute[]
): ModelRouteResolution {
  if (!authority.tenantId) {
    return {
      state: "authorization_denied",
      reason: "Missing tenant authority in request context",
    };
  }

  if (!routes || routes.length === 0) {
    return {
      state: "activation_required",
      capability: requirements.intent,
      reason: `No connected model routes discovered for tenant ${authority.tenantId}. Connect a host or provider to activate.`,
    };
  }

  const now = Date.now();
  const isPersonalScope = requirements.dataClassification === "personal";
  const isRestrictedScope =
    requirements.dataClassification === "restricted" ||
    requirements.dataClassification === "confidential";

  let hadPersonalDataPrivacyRejection = false;
  let hadFloorExclusion = false;

  // Step 1: Filter to candidates within authority and health boundaries
  const eligibleCandidates: ModelRoute[] = [];

  for (const route of routes) {
    // 1. Tenant & workspace boundary
    if (route.source_kind !== "platform_free" && route.source_kind !== "platform_managed") {
      if (!route.tenant_id || route.tenant_id !== authority.tenantId) {
        continue;
      }
      if (
        authority.workspaceId &&
        route.workspace_id &&
        route.workspace_id !== authority.workspaceId
      ) {
        continue;
      }
    }

    // 2. Authorization state
    if (
      route.authorization_state === "denied" ||
      route.authorization_state === "revoked"
    ) {
      continue;
    }

    // 3. Expiry check
    if (route.expires_at) {
      const expiry = new Date(route.expires_at).getTime();
      if (!Number.isNaN(expiry) && expiry <= now) {
        continue;
      }
    }

    // 4. Freshness and staleness check
    if (requirements.maxStalenessMs !== undefined) {
      if (!route.observed_at) {
        continue;
      }
      const observedTime = new Date(route.observed_at).getTime();
      if (Number.isNaN(observedTime) || now - observedTime > requirements.maxStalenessMs) {
        continue;
      }
    }

    // 5. Health status
    if (route.health_status === "unhealthy") {
      continue;
    }

    // 6. Data Privacy Gate
    if (route.source_kind === "platform_free") {
      if (isPersonalScope || isRestrictedScope) {
        hadPersonalDataPrivacyRejection = true;
        continue;
      }
    }

    // 7. Capability Floor Gate
    if (requirements.capabilityFloor) {
      const floor = requirements.capabilityFloor;

      // Required capabilities (unknown never satisfies; INV-03)
      if (floor.requiredCapabilities && floor.requiredCapabilities.length > 0) {
        if (!route.capabilities || !Array.isArray(route.capabilities)) {
          hadFloorExclusion = true;
          continue;
        }
        const hasAllCaps = floor.requiredCapabilities.every((cap: string) =>
          route.capabilities!.includes(cap)
        );
        if (!hasAllCaps) {
          hadFloorExclusion = true;
          continue;
        }
      }

      // Min tier
      if (floor.minTier) {
        const routeTierRank = route.tier_class ? TIER_ORDER[route.tier_class] ?? -1 : -1;
        const requiredTierRank = TIER_ORDER[floor.minTier] ?? 0;
        if (routeTierRank < requiredTierRank) {
          hadFloorExclusion = true;
          continue;
        }
      }

      // Min context window (unknown context window never satisfies floor; INV-03)
      if (floor.minContextWindow !== undefined) {
        if (!route.context_window || route.context_window < floor.minContextWindow) {
          hadFloorExclusion = true;
          continue;
        }
      }

      // Required modalities
      if (floor.requiredModalities && floor.requiredModalities.length > 0) {
        if (!route.modalities || !Array.isArray(route.modalities)) {
          hadFloorExclusion = true;
          continue;
        }
        const hasAllModalities = floor.requiredModalities.every((m: string) =>
          route.modalities!.includes(m)
        );
        if (!hasAllModalities) {
          hadFloorExclusion = true;
          continue;
        }
      }
    }

    eligibleCandidates.push(route);
  }

  // If no candidates survived, determine precise terminal state
  if (eligibleCandidates.length === 0) {
    if (hadPersonalDataPrivacyRejection) {
      return {
        state: "authorization_denied",
        reason:
          "Personal or restricted data cannot be dispatched to shared platform-free pools without an authorized tenant provider connection.",
      };
    }

    if (hadFloorExclusion) {
      return {
        state: "activation_required",
        capability: requirements.intent,
        reason: `Discovered routes cannot satisfy the required capability floor for intent '${requirements.intent}'. An advanced provider connection is required.`,
      };
    }

    return {
      state: "unavailable",
      reason: `No healthy, authorized model route currently available for intent '${requirements.intent}'.`,
    };
  }

  const matchesPreferred = (r: ModelRoute): boolean => {
    if (!requirements.preferredModelId) return false;
    const pref = requirements.preferredModelId.toLowerCase().trim();
    const modelId = r.model_id.toLowerCase().trim();
    const routeId = r.route_id.toLowerCase().trim();
    const providerId = (r.provider_id || "").toLowerCase().trim();
    const qualifiedId = `${providerId}/${modelId}`;
    return (
      modelId === pref ||
      routeId === pref ||
      qualifiedId === pref ||
      modelId.endsWith(`/${pref}`) ||
      pref.endsWith(`/${modelId}`) ||
      routeId.endsWith(`:${pref}`) ||
      pref.endsWith(`:${modelId}`) ||
      modelId.includes(pref)
    );
  };

  // Step 2: Host-first capability rule (Mode A: host_execution)
  if (authority.activeHost) {
    const activeHostNorm = authority.activeHost.toLowerCase().replace(/[^a-z0-9]/g, "");
    const hostCandidates = eligibleCandidates.filter((r) => {
      if (r.source_kind !== "host") return false;
      const hostAdapterNorm = (r.host_adapter || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const providerIdNorm = (r.provider_id || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      return (
        r.host_adapter === authority.activeHost ||
        r.provider_id === authority.activeHost ||
        (hostAdapterNorm && hostAdapterNorm.includes(activeHostNorm)) ||
        (providerIdNorm && providerIdNorm.includes(activeHostNorm)) ||
        (activeHostNorm && hostAdapterNorm && activeHostNorm.includes(hostAdapterNorm))
      );
    });
    if (hostCandidates.length > 0) {
      // Pick best host candidate (prefer preferredModelId, then highest tier)
      hostCandidates.sort((a, b) => {
        const prefA = matchesPreferred(a) ? 1 : 0;
        const prefB = matchesPreferred(b) ? 1 : 0;
        if (prefB !== prefA) return prefB - prefA;
        const tierA = a.tier_class ? TIER_ORDER[a.tier_class] ?? 0 : 0;
        const tierB = b.tier_class ? TIER_ORDER[b.tier_class] ?? 0 : 0;
        return tierB - tierA;
      });
      const selectedHostRoute = hostCandidates[0];
      return {
        state: "resolved_host",
        route: selectedHostRoute,
        handoffRequired: selectedHostRoute.execution_mode === "host_execution",
      };
    }
  }

  // Step 3: Tenant-authorized direct inference (Mode B: direct_inference)
  const tenantProviderCandidates = eligibleCandidates.filter(
    (r) =>
      (r.source_kind === "tenant_provider" || r.source_kind === "platform_managed") &&
      r.execution_mode === "direct_inference"
  );

  if (tenantProviderCandidates.length > 0) {
    // Sort by preferredModelId match, then tier_class desc, then healthy over degraded
    tenantProviderCandidates.sort((a, b) => {
      const prefA = matchesPreferred(a) ? 1 : 0;
      const prefB = matchesPreferred(b) ? 1 : 0;
      if (prefB !== prefA) return prefB - prefA;
      const tierA = a.tier_class ? TIER_ORDER[a.tier_class] ?? 0 : 0;
      const tierB = b.tier_class ? TIER_ORDER[b.tier_class] ?? 0 : 0;
      if (tierB !== tierA) return tierB - tierA;
      const healthA = a.health_status === "healthy" ? 1 : 0;
      const healthB = b.health_status === "healthy" ? 1 : 0;
      return healthB - healthA;
    });

    return {
      state: "resolved_provider",
      route: tenantProviderCandidates[0],
    };
  }

  // Step 4: Admitted platform-free pool (Mode C: platform_free direct_inference)
  const platformFreeCandidates = eligibleCandidates.filter(
    (r) => r.source_kind === "platform_free"
  );

  if (platformFreeCandidates.length > 0) {
    platformFreeCandidates.sort((a, b) => {
      const prefA = matchesPreferred(a) ? 1 : 0;
      const prefB = matchesPreferred(b) ? 1 : 0;
      return prefB - prefA;
    });
    return {
      state: "resolved_platform_free",
      route: platformFreeCandidates[0],
      allowanceRemaining: platformFreeCandidates[0].quota_remaining,
    };
  }

  // Step 5: Fallback to any remaining eligible route (e.g. other_inference)
  eligibleCandidates.sort((a, b) => {
    const prefA = matchesPreferred(a) ? 1 : 0;
    const prefB = matchesPreferred(b) ? 1 : 0;
    return prefB - prefA;
  });
  return {
    state: "resolved_provider",
    route: eligibleCandidates[0],
  };
}
