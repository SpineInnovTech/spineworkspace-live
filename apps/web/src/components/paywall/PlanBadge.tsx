"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useTenant } from "@/contexts/tenant-context";
import { planLabel } from "@/lib/entitlements";
import type { EntitlementTier } from "@/lib/entitlements";

export interface PlanBadgeProps {
  plan?: EntitlementTier;
  className?: string;
  showCurrent?: boolean;
}

const PLAN_COLORS: Record<EntitlementTier, string> = {
  personal: "bg-slate-100 text-slate-700 hover:bg-slate-100",
  free: "bg-gray-100 text-gray-700 hover:bg-gray-100",
  starter: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  growth: "bg-purple-100 text-purple-700 hover:bg-purple-100",
  enterprise: "bg-amber-100 text-amber-700 hover:bg-amber-100",
};

export function PlanBadge({ plan, className, showCurrent = false }: PlanBadgeProps) {
  const { plan: currentPlan } = useTenant();
  const displayPlan = (plan ?? currentPlan ?? "free") as EntitlementTier;
  const label = planLabel(displayPlan);
  const isCurrent = displayPlan === currentPlan && showCurrent;

  return (
    <Badge variant="secondary" className={cn(PLAN_COLORS[displayPlan], "font-medium", className)}>
      {label}
      {isCurrent && " (Current)"}
    </Badge>
  );
}

export function PlanText({ plan, className }: { plan?: EntitlementTier; className?: string }) {
  const { plan: currentPlan } = useTenant();
  const displayPlan = (plan ?? currentPlan ?? "free") as EntitlementTier;

  const textColors: Record<EntitlementTier, string> = {
    personal: "text-slate-600",
    free: "text-gray-600",
    starter: "text-blue-600",
    growth: "text-purple-600",
    enterprise: "text-amber-600",
  };

  return (
    <span className={cn("font-medium", textColors[displayPlan], className)}>
      {planLabel(displayPlan)}
    </span>
  );
}
