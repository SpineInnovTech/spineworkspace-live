"use client";

import Link from "next/link";
import { ArrowRight, Network } from "lucide-react";
import { Banner, StatusPill, cn, type StatusTone } from "@spineworkspace/design-system/primitives";
import { useBoardOverview, useBoardSurface, type BoardSummary, type BoardSurface } from "@/lib/board-client";
import { useBoardScope } from "@/lib/board-scope-context";
import { useApprovalQueue, type WorkspaceApproval } from "@/lib/govern-client";
import { formatStamp } from "@/components/board/board-states";
import { trustedBoardSummariesForKpis } from "@/components/platform-home/platform-home-metrics";
import { useConsoleEvidence } from "@/components/console/evidence-client";
import type { McpServer } from "@/lib/console-evidence";
import { ModulePanel, SurfaceModulePanel } from "./module-panel";

export interface OverviewKpi {
  id: string;
  label: string;
  /** The read's value, or `—` when it cannot be evidenced. Never a sample. */
  value: string;
  detail: string;
  href: string;
  tone: StatusTone;
}

const UNREADABLE = "Not readable right now";

/**
 * The six headline tiles of the overview. Each comes from one Board read; labels follow the
 * design where the read answers the same question, and name what the read measures where it
 * does not (the Gateway reports no MCP tool count, request count or token usage yet).
 */
export function overviewKpis(summaries: BoardSummary[] | undefined, pipelines: BoardSurface | undefined, pipelinesFailed: boolean): OverviewKpi[] {
  const pick = (id: BoardSummary["id"], label: string, href: string): OverviewKpi => {
    const summary = summaries?.find((row) => row.id === id);
    if (!summary || summary.value === "—" || summary.state === "denied") {
      return { id, label, value: "—", detail: summary?.detail ?? UNREADABLE, href, tone: "neutral" };
    }
    const tone: StatusTone = id === "pending-decisions" && summary.value !== "0" ? "warning" : summary.state === "ready" ? "success" : "neutral";
    return { id, label, value: summary.value, detail: summary.detail, href, tone };
  };
  const flows: OverviewKpi = !pipelines || pipelinesFailed || (pipelines.state !== "ready" && pipelines.state !== "partial" && pipelines.state !== "empty")
    ? { id: "pipelines", label: "Integration flows", value: "—", detail: pipelines?.reason ?? UNREADABLE, href: "/pipelines", tone: "neutral" }
    : { id: "pipelines", label: "Integration flows", value: String(pipelines.rows.length), detail: `${pipelines.rows.length} pipeline(s) reported by the pipeline service.`, href: "/pipelines", tone: pipelines.rows.length ? "success" : "neutral" };
  return [
    pick("connections", "Connected accounts", "/integrate"),
    flows,
    pick("capabilities", "Runtime layers healthy", "/health"),
    pick("context-freshness", "Business context", "/context"),
    pick("usage", "Usage & plan", "/developers/usage"),
    pick("pending-decisions", "Pending approvals", "/govern/approvals"),
  ];
}

function KpiTile({ kpi }: { kpi: OverviewKpi }) {
  const attention = kpi.id === "pending-decisions" && kpi.tone === "warning";
  return (
    <Link href={kpi.href} className={cn(
      "group flex min-w-0 flex-col rounded-lg border bg-card px-4 py-3 shadow-sm transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
      attention ? "border-warning/50 bg-warning-muted/40" : "border-border",
    )}>
      <span className={cn("text-xs font-medium", attention ? "text-warning-muted-foreground" : "text-muted-foreground")}>{kpi.label}</span>
      <span className={cn("mt-1 text-2xl font-semibold tracking-tight", attention ? "text-warning-muted-foreground" : "text-foreground")}>{kpi.value}</span>
      <span className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground" title={kpi.detail}>{kpi.detail}</span>
    </Link>
  );
}

function riskTone(risk: string): StatusTone {
  if (risk === "high" || risk === "critical") return "danger";
  if (risk === "medium") return "warning";
  return "neutral";
}

const GOVERNED_LOOP = ["Proposal", "Approval", "Hermes execution", "Readback"] as const;

function ApprovalsPanel() {
  const scope = useBoardScope();
  const { data: queue, error, isLoading } = useApprovalQueue(scope);
  const approvals = !error && queue?.state === "ready"
    ? queue.approvals.filter((row): row is WorkspaceApproval => row.kind === "workspace")
    : [];
  return (
    <ModulePanel title="Governance: pending approvals" module="Governance" href="/govern/approvals" linkLabel="Review"
      footer={<span>Each plan is frozen before approval, revalidated before execution and read back after it.</span>}>
      {error ? <Banner variant="warning" title="The approval queue could not be read">Refresh to read it again.</Banner>
        : !queue ? (isLoading || !scope ? <p className="text-sm text-muted-foreground">Reading the approval queue…</p> : null)
        : queue.state === "denied" ? <Banner variant="warning" title="Not available to your role">Your session cannot read workspace approvals.</Banner>
        : queue.state !== "ready" ? <Banner variant="warning" title={queue.state === "unbound" ? "Approval queue not connected" : "Approval queue unavailable"}>No approvals are shown until the queue can be read.</Banner>
        : approvals.length === 0 ? <p className="text-sm text-muted-foreground">Nothing is waiting for approval in this workspace.</p>
        : (
          <ul className="space-y-2">
            {approvals.slice(0, 4).map((approval) => (
              <li key={approval.planId} className="rounded-md border border-border px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium" title={approval.capabilityId}>{approval.capabilityId}</span>
                  <StatusPill tone={riskTone(approval.risk)} className="uppercase">{approval.risk}</StatusPill>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="truncate font-mono">plan {approval.planId}</span>
                  <Link href={`/govern/approvals/${encodeURIComponent(approval.planId)}`} className="shrink-0 font-medium text-link hover:underline">Review plan</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      <ol aria-label="Governed action loop" className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
        {GOVERNED_LOOP.map((step, index) => (
          <li key={step} className="flex items-center gap-1.5">
            <span className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">{step}</span>
            {index < GOVERNED_LOOP.length - 1 ? <ArrowRight className="size-3" aria-hidden="true" /> : null}
          </li>
        ))}
      </ol>
    </ModulePanel>
  );
}

function McpPoolPanel() {
  const scope = useBoardScope();
  const read = useConsoleEvidence<McpServer[]>(scope ?? "", "mcp-servers");
  const servers = read.error ? undefined : read.data;
  return (
    <ModulePanel title="Tenant MCP Pool" module="MCP Management" href="/capabilities/mcp-pool" linkLabel="Open pool"
      footer={<span>Organization-isolated. Provider connections stay in Integration Manager.</span>}>
      {read.error ? <Banner variant="warning" title="MCP servers could not be read">{read.error instanceof Error ? read.error.message : "Refresh to read them again."}</Banner>
        : !servers ? <p className="text-sm text-muted-foreground">Reading registered MCP servers…</p>
        : servers.length === 0 ? <p className="text-sm text-muted-foreground">No MCP servers are registered for this organization yet. <Link href="/capabilities/mcp-marketplace" className="font-medium text-link hover:underline">Browse the MCP Marketplace</Link>.</p>
        : (
          <>
            <p className="text-2xl font-semibold tracking-tight">{servers.length}<span className="ml-1.5 text-xs font-normal text-muted-foreground">MCP server(s) registered</span></p>
            <ul className="mt-3 space-y-1.5">
              {servers.slice(0, 5).map((server) => (
                <li key={server.id} className="flex items-center gap-2 text-[13px]">
                  <Network className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate" title={server.url}>{server.name}</span>
                  <StatusPill tone={server.status === "active" || server.status === "healthy" ? "success" : "neutral"}>{server.status}</StatusPill>
                </li>
              ))}
            </ul>
          </>
        )}
    </ModulePanel>
  );
}

/**
 * Control plane overview for one workspace, from the UX Pilot Platform Console (design 14).
 * Every value is a Board or Govern read for the signed-in session's organization and workspace;
 * a read that fails shows its reason instead of a sample.
 */
export function WorkspaceOverview() {
  const scope = useBoardScope();
  const { data: overview, error: overviewError } = useBoardOverview(scope);
  const pipelines = useBoardSurface("pipelines", scope);
  const kpis = overviewKpis(trustedBoardSummariesForKpis(overview?.summaries, overviewError), pipelines.data, Boolean(pipelines.error));

  return (
    <div data-uxpilot-frame="Q7W9y3nqpNOj71D1Lo1B" className="space-y-5 p-4 md:p-6 lg:p-8">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Control plane overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Integrations, MCP tools, AI capabilities and governance for this workspace.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/capabilities/network" className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted">
            <Network className="size-3.5 text-link" aria-hidden="true" />Spine Network MCP
          </Link>
          <span className="inline-flex h-8 items-center rounded-md border border-border bg-card px-3 font-mono text-xs text-muted-foreground">
            {overview && !overviewError ? `as of ${formatStamp(overview.asOf)}` : "reading…"}
          </span>
        </div>
      </header>

      {overviewError ? (
        <Banner variant="warning" title="The overview could not be read">
          {overviewError instanceof Error ? overviewError.message : "Refresh to read it again."} Tiles show a dash until a read succeeds.
        </Banner>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => <KpiTile key={kpi.id} kpi={kpi} />)}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="min-w-0 space-y-5 xl:col-span-2">
          <SurfaceModulePanel surfaceId="connections" title="Connections health" module="Integration Manager" href="/integrate" linkLabel="View all connections"
            columns={["connection", "provider", "authorization", "connected", "executable"]} limit={7}
            empty={<p className="text-sm text-muted-foreground">No systems are connected to this workspace yet. <Link href="/integrate/marketplace" className="font-medium text-link hover:underline">Connect a system</Link>.</p>} />
          <SurfaceModulePanel surfaceId="runs" title="Pipeline runs" module="Integration Console" href="/pipelines/runs" linkLabel="Open pipeline runs" limit={6}
            empty={<p className="text-sm text-muted-foreground">No pipeline runs are recorded for this workspace yet.</p>} />
          <SurfaceModulePanel surfaceId="usage" title="Usage and rate limits" module="API Management" href="/developers/usage" linkLabel="Manage usage" limit={6}
            empty={<p className="text-sm text-muted-foreground">Billing has not reported any metered usage for this workspace yet.</p>} />
        </div>
        <div className="min-w-0 space-y-5">
          <McpPoolPanel />
          <SurfaceModulePanel surfaceId="hosts" title="AI Platform: connected hosts" module="AI Platform" href="/integrate/hosts" linkLabel="Manage" columns={["host", "evidence", "status"]} limit={5}
            empty={<p className="text-sm text-muted-foreground">No AI host has been granted access to this workspace yet. <Link href="/integrate/hosts" className="font-medium text-link hover:underline">Connect a host</Link>.</p>} />
          <ApprovalsPanel />
          <SurfaceModulePanel surfaceId="activation" title="Activation Manager" module="Activation Manager" href="/integrate/activate" linkLabel="Open" columns={["stage", "status"]} limit={6}
            empty={<p className="text-sm text-muted-foreground">No activation run is recorded for this workspace yet.</p>} />
        </div>
      </div>
    </div>
  );
}
