"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { OverviewCenter } from "@/components/board/overview-board";
import { PLATFORM_HOME_IDS } from "./platform-home-content";
import { greetingForHour } from "./platform-home-greeting";
import { PlatformHomeKpiStrip } from "./platform-home-kpi-strip";
import { PlatformHomeRightRail } from "./platform-home-right-rail";

export type PlatformHomeScreenProps = {
  tenantLabel: string;
  environment: "development" | "production";
  userLabel: string;
  roleLabel: string;
  /** When true, show the Gateway-backed overview cards beneath the KPIs. */
  showLiveOverview?: boolean;
};

/**
 * S026 Platform Home for the Spine Intelligence Platform console. Every value comes from the
 * Gateway-backed Board overview or the approval queue; a value that cannot be read shows a dash.
 */
export function PlatformHomeScreen({
  tenantLabel,
  environment,
  userLabel,
  roleLabel,
  showLiveOverview = true,
}: PlatformHomeScreenProps) {
  /** Stable on server; time-of-day updates after mount to avoid hydration mismatch. */
  const [greeting, setGreeting] = useState("Hello");
  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
  }, []);

  return (
    <div data-uxpilot-frame="PLT-HOME-001" className="flex min-h-full flex-col xl:flex-row">
      <div className="min-w-0 flex-1 space-y-5 p-4 md:p-6 lg:p-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs text-muted-foreground">
              platform.spineworkspace.com › home · {PLATFORM_HOME_IDS.screen} ·{" "}
              {PLATFORM_HOME_IDS.page}
            </p>
            <h1 className="text-pretty text-2xl font-semibold tracking-tight text-foreground md:text-[26px]">
              Overview
            </h1>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground">
              Workspace health, governed activity, and what needs your attention.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>
                {greeting}, {userLabel}
              </span>
              <span aria-hidden>·</span>
              <span className="font-medium text-foreground">{tenantLabel}</span>
              <PlatformBadge tone={environment === "production" ? "primary" : "info"}>
                {environment === "production" ? "PROD" : "DEV"}
              </PlatformBadge>
              <span>{roleLabel}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href="/capabilities/mcp-marketplace">Add MCP server</Link>
            </Button>
            <Button asChild size="sm" variant="default">
              <Link href="/integrate">Connect system</Link>
            </Button>
          </div>
        </header>

        <PlatformHomeKpiStrip className="lg:grid-cols-2 xl:grid-cols-5" />

        {showLiveOverview ? (
          <section aria-label="Live workspace overview" className="space-y-3 border-t border-border pt-6">
            <h2 className="text-sm font-semibold text-foreground">Live workspace signals</h2>
            <p className="text-sm text-muted-foreground">
              Gateway-backed summaries for this tenant. Unreadable fields show a dash, not zero.
            </p>
            <OverviewCenter />
          </section>
        ) : null}
      </div>

      <PlatformHomeRightRail className="w-full shrink-0 border-t border-border xl:w-[min(100%,20rem)] xl:border-l xl:border-t-0" />
    </div>
  );
}
