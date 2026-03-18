import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/tenant-context";
import { apiFetch } from "@/lib/api-client";

export interface EntitlementSet {
  maxSeats: number;
  maxConnectors: number;
  maxWorkflows: number;
  aiTokensPerMonth: number;
  features: string[];
  tier: "free" | "starter" | "growth" | "enterprise";
}

export type EntitlementTier = "personal" | "free" | "starter" | "growth" | "enterprise";

const TIER_DEFAULTS: Record<string, EntitlementSet> = {
  free: {
    maxSeats: 1,
    maxConnectors: 2,
    maxWorkflows: 3,
    aiTokensPerMonth: 100,
    features: ["workspace"],
    tier: "free",
  },
  starter: {
    maxSeats: 5,
    maxConnectors: 10,
    maxWorkflows: 10,
    aiTokensPerMonth: 1000,
    features: ["workspace", "connectors", "brainstorm"],
    tier: "starter",
  },
  growth: {
    maxSeats: 25,
    maxConnectors: 50,
    maxWorkflows: 100,
    aiTokensPerMonth: 10000,
    features: ["workspace", "connectors", "brainstorm", "auto_exec"],
    tier: "growth",
  },
  enterprise: {
    maxSeats: -1,
    maxConnectors: -1,
    maxWorkflows: -1,
    aiTokensPerMonth: -1,
    features: ["workspace", "connectors", "brainstorm", "auto_exec", "white_label"],
    tier: "enterprise",
  },
};

let _cachedEntitlements: EntitlementSet | null = null;
let _cacheTimestamp = 0;
const CACHE_TTL = 60_000;

export async function fetchEntitlements(tenantId?: string | null): Promise<EntitlementSet> {
  if (_cachedEntitlements && Date.now() - _cacheTimestamp < CACHE_TTL) {
    return _cachedEntitlements;
  }

  if (!tenantId) return TIER_DEFAULTS.free;

  try {
    const data = await apiFetch<any>(
      `/api/v1/billing/entitlements/${tenantId}`,
      {},
      "Entitlements"
    );

    const ent = data?.entitlements || data;
    const set: EntitlementSet = {
      maxSeats: ent?.limits?.users ?? ent?.remaining?.users ?? 5,
      maxConnectors: ent?.limits?.integrations ?? ent?.remaining?.integrations ?? 10,
      maxWorkflows: ent?.limits?.workflows ?? 10,
      aiTokensPerMonth: ent?.limits?.aiQueriesPerMonth ?? ent?.remaining?.aiQueriesPerMonth ?? 1000,
      features: Array.isArray(ent?.features)
        ? ent.features
        : ["workspace", "connectors", "brainstorm"],
      tier: (ent?.plan || ent?.planName || "starter") as EntitlementSet["tier"],
    };

    _cachedEntitlements = set;
    _cacheTimestamp = Date.now();
    return set;
  } catch {
    return TIER_DEFAULTS.starter;
  }
}

export function getEntitlements(): EntitlementSet {
  if (_cachedEntitlements) return _cachedEntitlements;
  return TIER_DEFAULTS.starter;
}

export function hasEntitlement(feature: string): boolean {
  return getEntitlements().features.includes(feature);
}

export interface FeatureAccessResult {
  hasAccess: boolean;
  reason?: string;
  requiredPlan?: EntitlementTier;
}

export function featureAccess(
  featureOrOptions:
    | string
    | { plan?: EntitlementTier; featureFlags?: Record<string, boolean>; featureKey?: string }
): FeatureAccessResult | boolean {
  if (typeof featureOrOptions === "object") {
    const { plan = "free", featureFlags = {}, featureKey = "" } = featureOrOptions;

    if (featureFlags[featureKey]) {
      return { hasAccess: true };
    }

    const planAccess: Record<string, { requiredPlan: EntitlementTier; plans: EntitlementTier[] }> =
      {
        "worlds.work": { requiredPlan: "starter", plans: ["starter", "growth", "enterprise"] },
        "worlds.accounts": { requiredPlan: "growth", plans: ["growth", "enterprise"] },
        "surfaces.iq_hub": { requiredPlan: "starter", plans: ["starter", "growth", "enterprise"] },
        "ai.auto_execution": { requiredPlan: "growth", plans: ["growth", "enterprise"] },
      };

    const featureConfig = planAccess[featureKey];
    if (!featureConfig) {
      return { hasAccess: true };
    }

    const hasAccess = featureConfig.plans.includes(plan);
    return {
      hasAccess,
      requiredPlan: featureConfig.requiredPlan,
      reason: !hasAccess
        ? `Feature "${featureKey}" requires ${featureConfig.requiredPlan} plan or higher`
        : undefined,
    };
  }

  return hasEntitlement(featureOrOptions as string);
}

export function planLabel(tier: EntitlementTier): string {
  const labels: Record<EntitlementTier, string> = {
    personal: "Personal",
    free: "Free",
    starter: "Starter",
    growth: "Growth",
    enterprise: "Enterprise",
  };
  return labels[tier] || tier;
}

export function useEntitlements() {
  const { tenantId, setPlan } = useTenant();
  const [entitlements, setEntitlements] = useState<EntitlementSet>(getEntitlements());

  useEffect(() => {
    let cancelled = false;
    fetchEntitlements(tenantId).then((ent) => {
      if (cancelled) return;
      setEntitlements(ent);
      if (setPlan && ent.tier) {
        setPlan(ent.tier as any);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [tenantId, setPlan]);

  return entitlements;
}
