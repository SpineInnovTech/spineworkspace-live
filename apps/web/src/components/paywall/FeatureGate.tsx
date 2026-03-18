"use client";

import * as React from "react";
import { useTenant } from "@/contexts/tenant-context";
import { featureAccess } from "@/lib/entitlements";
import { UpgradePrompt } from "./UpgradePrompt";
import { FEATURE_DESCRIPTIONS } from "@/config/plan-tiers";
import type { EntitlementTier } from "@/lib/entitlements";

export interface FeatureGateProps {
  featureKey: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  variant?: "inline" | "full" | "banner";
  featureName?: string;
}

export function FeatureGate({
  featureKey,
  children,
  fallback,
  variant = "full",
  featureName,
}: FeatureGateProps) {
  const { plan, featureFlags } = useTenant();

  const access = featureAccess({
    plan,
    featureFlags,
    featureKey,
  });

  const hasAccess = typeof access === "object" && access !== null ? access.hasAccess : access;
  if (hasAccess) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  const displayName =
    featureName ||
    FEATURE_DESCRIPTIONS[featureKey as keyof typeof FEATURE_DESCRIPTIONS] ||
    featureKey;
  return (
    <UpgradePrompt
      featureName={displayName}
      requiredPlan={
        ((typeof access === "object" ? access.requiredPlan : "starter") ||
          "starter") as EntitlementTier
      }
      currentPlan={(plan ?? "free") as EntitlementTier}
      variant={variant}
    />
  );
}

export function useFeatureAccess(featureKey: string) {
  const { plan, featureFlags } = useTenant();
  return React.useMemo(
    () => featureAccess({ plan, featureFlags, featureKey }),
    [plan, featureFlags, featureKey]
  );
}
