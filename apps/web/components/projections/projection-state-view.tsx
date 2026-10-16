"use client";

/**
 * Projection State Views — governed empty/error/unauthorized states.
 *
 * These replace silent mock fallback in production.
 * Views render these instead of fabricated business data.
 */

import { AlertCircle, Lock, Inbox, Loader2, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ProjectionState } from "@/lib/projection-state";

interface ProjectionStateViewProps {
  state: ProjectionState;
  message?: string;
  onRetry?: () => void;
}

export function ProjectionStateView({ state, message, onRetry }: ProjectionStateViewProps) {
  const config = STATE_CONFIG[state];

  return (
    <div className="flex items-center justify-center h-full min-h-[400px] p-8">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: config.bgColor }}>
          <config.icon className="w-6 h-6" style={{ color: config.iconColor }} />
        </div>
        <div>
          <h3 className="text-lg font-semibold">{config.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{message ?? config.description}</p>
        </div>
        {config.showRetry && onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Retry
          </Button>
        )}
        {config.showSignIn && (
          <Button asChild>
            <a href="/login">Sign in</a>
          </Button>
        )}
      </Card>
    </div>
  );
}

const STATE_CONFIG: Record<
  ProjectionState,
  {
    icon: typeof AlertCircle;
    title: string;
    description: string;
    bgColor: string;
    iconColor: string;
    showRetry: boolean;
    showSignIn: boolean;
  }
> = {
  loading: {
    icon: Loader2,
    title: "Loading projection",
    description: "Assembling your workspace data from the Business Context Spine.",
    bgColor: "hsl(var(--muted))",
    iconColor: "hsl(var(--muted-foreground))",
    showRetry: false,
    showSignIn: false,
  },
  live: {
    icon: Inbox,
    title: "Live",
    description: "",
    bgColor: "transparent",
    iconColor: "transparent",
    showRetry: false,
    showSignIn: false,
  },
  stale: {
    icon: AlertCircle,
    title: "Data may be outdated",
    description: "The projection data has not refreshed recently. It may not reflect the latest changes.",
    bgColor: "hsl(38 92% 50% / 0.1)",
    iconColor: "hsl(38 92% 50%)",
    showRetry: true,
    showSignIn: false,
  },
  empty: {
    icon: Inbox,
    title: "No data yet",
    description:
      "This view is ready. Records appear when Spine Fabric projects them for this account. A host connection is reused across every domain.",
    bgColor: "hsl(var(--muted))",
    iconColor: "hsl(var(--muted-foreground))",
    showRetry: false,
    showSignIn: false,
  },
  unavailable: {
    icon: WifiOff,
    title: "Projection unavailable",
    description:
      "The projection gateway is not configured. This workspace requires a connected gateway to display live data.",
    bgColor: "hsl(var(--muted))",
    iconColor: "hsl(var(--muted-foreground))",
    showRetry: true,
    showSignIn: false,
  },
  unauthorized: {
    icon: Lock,
    title: "Access restricted",
    description:
      "Your current session does not have permission to access this projection. Contact your workspace administrator.",
    bgColor: "hsl(0 84% 60% / 0.1)",
    iconColor: "hsl(0 84% 60%)",
    showRetry: false,
    showSignIn: true,
  },
  error: {
    icon: AlertCircle,
    title: "Projection error",
    description:
      "Something went wrong while assembling this projection. This may be a temporary issue.",
    bgColor: "hsl(0 84% 60% / 0.1)",
    iconColor: "hsl(0 84% 60%)",
    showRetry: true,
    showSignIn: false,
  },
};