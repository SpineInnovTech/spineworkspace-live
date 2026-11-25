"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Banner,
  Button,
  KPI,
  KPIGrid,
  Panel,
  PlatformBadge,
  Progress,
  StatusPill,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  cn,
} from "@spineworkspace/design-system/primitives";
import { OverviewCenter } from "@/components/board/overview-board";
import {
  PLATFORM_HOME_IDS,
  activationProgress,
  activationSteps,
  connectedSystems,
  executionBars,
  flowLatencyNote,
  governedFlow,
  summaryMetrics,
  twinActivity,
  type HealthTone,
} from "./platform-home-fixture";
import { greetingForHour } from "./platform-home-greeting";
import { PlatformHomeRightRail } from "./platform-home-right-rail";

const TIME_RANGES = ["24h", "14d", "30d"] as const;

function healthTone(health: HealthTone): "success" | "warning" | "info" {
  if (health === "healthy") return "success";
  if (health === "degraded") return "warning";
  return "info";
}

function healthLabel(health: HealthTone): string {
  if (health === "healthy") return "Healthy";
  if (health === "degraded") return "Degraded";
  return "Syncing";
}

export type PlatformHomeScreenProps = {
  tenantLabel: string;
  environment: "development" | "production";
  userLabel: string;
  roleLabel: string;
  /** When true, show live overview cards beneath fixture metrics. */
  showLiveOverview?: boolean;
};

/**
 * S026 Platform Home — layout reference for the Spine Intelligence Platform console.
 * Fixture metrics are labeled; gateway-backed summaries appear when enabled.
 */
export function PlatformHomeScreen({
  tenantLabel,
  environment,
  userLabel,
  roleLabel,
  showLiveOverview = true,
}: PlatformHomeScreenProps) {
  const [range, setRange] = useState<(typeof TIME_RANGES)[number]>("24h");
  /** Stable on server; time-of-day updates after mount to avoid hydration mismatch. */
  const [greeting, setGreeting] = useState("Hello");
  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
  }, []);

  return (
    <div className="flex min-h-full flex-col xl:flex-row">
      <div className="min-w-0 flex-1 space-y-5 p-4 md:p-6 lg:p-8">
        <Banner variant="policy" title="Design fixture">
          Illustrative layout samples for {tenantLabel}. Numbers are labeled fixtures — not live
          telemetry. Screen {PLATFORM_HOME_IDS.screen} · page {PLATFORM_HOME_IDS.page}.
        </Banner>

        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs text-muted-foreground">
              platform.spineworkspace.com › home · {PLATFORM_HOME_IDS.screen} ·{" "}
              {PLATFORM_HOME_IDS.page}
            </p>
            <h1 className="text-pretty text-2xl font-semibold tracking-tight text-foreground md:text-[26px]">
              {greeting}, {userLabel}
            </h1>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground">
              Context you own. AI you rent. Approval in between.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{tenantLabel}</span>
              <PlatformBadge tone={environment === "production" ? "primary" : "info"}>
                {environment === "production" ? "PROD" : "DEV"}
              </PlatformBadge>
              <span>{roleLabel}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {TIME_RANGES.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={range === value ? "default" : "outline"}
                aria-pressed={range === value}
                onClick={() => setRange(value)}
              >
                Last {value}
              </Button>
            ))}
            <Button asChild size="sm" variant="outline">
              <Link href="/capabilities/mcp-marketplace">Add MCP server</Link>
            </Button>
            <Button asChild size="sm" variant="default">
              <Link href="/integrate">Connect system</Link>
            </Button>
          </div>
        </header>

        <Panel title={`Activation · ${activationProgress.completed} of ${activationProgress.total} complete`}>
          <div className="space-y-4 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Progress value={activationProgress.percent} className="h-2 max-w-md flex-1" aria-label="Activation progress" />
              <StatusPill tone="warning">{activationProgress.percent}%</StatusPill>
              <Button asChild size="sm" variant="link" className="h-auto px-0">
                <Link href="/readiness">Open activation hub</Link>
              </Button>
            </div>
            <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {activationSteps.map((step) => (
                <li
                  key={step.id}
                  className={cn(
                    "rounded-lg border border-border bg-background px-3 py-2 text-sm",
                    step.state === "active" && "border-primary/40 bg-primary/5",
                    step.state === "done" && "border-success/30 bg-success/5",
                  )}
                >
                  <p className="text-xs text-muted-foreground">{step.label}</p>
                  <p className="font-medium text-foreground">
                    {step.state === "done" ? "Done" : step.state === "active" ? "In progress" : "Pending"}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </Panel>

        <KPIGrid className="lg:grid-cols-2 xl:grid-cols-5">
          {summaryMetrics.map((metric) => (
            <KPI
              key={metric.id}
              label={metric.label}
              value={metric.value}
              delta={metric.delta}
              tone={metric.tone}
              hint={metric.hint}
            />
          ))}
        </KPIGrid>

        <Panel title="Governed execution flow">
          <div className="space-y-3 p-4">
            <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {governedFlow.map((node) => (
                <li key={node.step} className="rounded-lg border border-border bg-background px-3 py-2">
                  <p className="font-mono text-[11px] text-muted-foreground">{node.step}</p>
                  <p className="text-sm font-semibold text-foreground">{node.title}</p>
                  <p className="text-xs text-muted-foreground">{node.detail}</p>
                </li>
              ))}
            </ol>
            <FlowLatencyBar />
            <p className="text-xs text-muted-foreground">{flowLatencyNote}</p>
          </div>
        </Panel>

        <Panel title="Executions and approvals (fixture)">
          <div className="space-y-4 p-4">
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-sm bg-primary" aria-hidden /> Policy auto-approved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-sm bg-warning" aria-hidden /> Human approved
              </span>
            </div>
            <div
              className="flex h-36 items-end gap-2"
              role="img"
              aria-label="Seven day execution volume, fixture data"
            >
              {executionBars.map((bar) => (
                <div key={bar.day} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                  <div className="flex w-full flex-col justify-end gap-0.5" style={{ height: "6rem" }}>
                    <div
                      className="w-full rounded-t bg-warning/80"
                      style={{ height: `${bar.human}%` }}
                      title={`Human approved ${bar.human}%`}
                    />
                    <div
                      className="w-full rounded-t bg-primary"
                      style={{ height: `${bar.policy}%` }}
                      title={`Policy approved ${bar.policy}%`}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="Connected systems">
          <div className="overflow-x-auto p-0">
            <CoreTable>
              <CoreTableHeader>
                <CoreTableRow>
                  <CoreTableHead>System</CoreTableHead>
                  <CoreTableHead>MCP server</CoreTableHead>
                  <CoreTableHead>Capabilities</CoreTableHead>
                  <CoreTableHead>Last sync</CoreTableHead>
                  <CoreTableHead>Health</CoreTableHead>
                </CoreTableRow>
              </CoreTableHeader>
              <CoreTableBody>
                {connectedSystems.map((row) => (
                  <CoreTableRow key={row.name}>
                    <CoreTableCell className="font-medium">{row.name}</CoreTableCell>
                    <CoreTableCell className="font-mono text-xs text-muted-foreground">
                      {row.mcp}
                    </CoreTableCell>
                    <CoreTableCell>{row.tools} tools</CoreTableCell>
                    <CoreTableCell className="text-muted-foreground">{row.sync}</CoreTableCell>
                    <CoreTableCell>
                      <StatusPill tone={healthTone(row.health)}>{healthLabel(row.health)}</StatusPill>
                    </CoreTableCell>
                  </CoreTableRow>
                ))}
              </CoreTableBody>
            </CoreTable>
          </div>
        </Panel>

        <Panel title="Twin and knowledge activity">
          <div className="space-y-4 p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              {twinActivity.stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border border-border bg-background px-3 py-2">
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-lg font-semibold tabular-nums text-foreground">{stat.value}</p>
                </div>
              ))}
            </div>
            <ul className="space-y-2 border-t border-border pt-3 text-sm leading-6 text-muted-foreground">
              {twinActivity.events.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </Panel>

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

function FlowLatencyBar() {
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-muted motion-reduce:opacity-90"
      aria-hidden
    >
      <div
        className="h-full w-full bg-gradient-to-r from-primary via-info via-50% to-success opacity-40"
      />
    </div>
  );
}