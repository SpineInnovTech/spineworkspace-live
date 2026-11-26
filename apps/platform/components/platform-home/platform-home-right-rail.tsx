"use client";

import Link from "next/link";
import {
  Banner,
  Button,
  StatusPill,
  consoleFieldLabelClass,
  type StatusTone,
} from "@spineworkspace/design-system/primitives";
import { useBoardOverview, type BoardSummary } from "@/lib/board-client";
import { useBoardScope } from "@/lib/board-scope-context";
import { useApprovalQueue, type WorkspaceApproval } from "@/lib/govern-client";
import { stateLabel, stateTone } from "@/components/board/board-states";
import { governanceAlerts, quickStart } from "./platform-home-fixture";

function riskTone(risk: string): StatusTone {
  if (risk === "high" || risk === "critical") return "danger";
  if (risk === "medium") return "warning";
  return "neutral";
}

function summaryById(summaries: BoardSummary[] | undefined, id: string): BoardSummary | undefined {
  return summaries?.find((row) => row.id === id);
}

/** Inspector rail for S026 — gateway-backed approvals and overview, fixture alerts labeled. */
export function PlatformHomeRightRail({ className = "" }: { className?: string }) {
  const scopeKey = useBoardScope();
  const { data: overview, error: overviewError, isLoading: overviewLoading } = useBoardOverview(scopeKey);
  const { data: queue, error: queueError, isLoading: queueLoading } = useApprovalQueue(scopeKey);

  const overviewTrusted = Boolean(overview) && !overviewError;
  const queueTrusted = Boolean(queue) && !queueError;

  const workspaceApprovals =
    queueTrusted && queue?.state === "ready"
      ? queue.approvals.filter((row): row is WorkspaceApproval => row.kind === "workspace")
      : [];

  const healthRows = overviewTrusted
    ? [
        summaryById(overview?.summaries, "connections"),
        summaryById(overview?.summaries, "capabilities"),
        summaryById(overview?.summaries, "readiness"),
      ].filter((row): row is BoardSummary => Boolean(row))
    : [];

  const usageSummary = overviewTrusted ? summaryById(overview?.summaries, "usage") : undefined;

  return (
    <aside
      aria-label="Platform inspector"
      className={`border-border bg-card ${className}`}
    >
      <div className="sticky top-0 flex max-h-[calc(100dvh-3rem)] flex-col gap-4 overflow-y-auto p-4">
        <section aria-labelledby="ph-approvals">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id="ph-approvals" className="text-sm font-semibold text-foreground">
              Awaiting your approval
            </h2>
            <Button asChild variant="link" className="h-auto px-0 text-xs">
              <Link href="/govern/approvals">View all</Link>
            </Button>
          </div>
          {queueLoading && !queue ? (
            <p className="text-sm text-muted-foreground">Loading approval queue…</p>
          ) : null}
          {queueError ? (
            <Banner variant="warning" title="Queue refresh failed">
              The approval queue could not be reloaded. Values below may be stale until you refresh the page.
            </Banner>
          ) : null}
          {queueTrusted && queue?.state === "denied" ? (
            <Banner variant="warning" title="Cannot read queue">
              Your session cannot read workspace approvals. Open Govern with an admin profile.
            </Banner>
          ) : null}
          {queueTrusted && (queue?.state === "unbound" || queue?.state === "unavailable") ? (
            <Banner variant="warning" title="Queue unavailable">
              Govern could not be reached. Check Gateway wiring, then refresh.
            </Banner>
          ) : null}
          {queueTrusted && queue?.state === "ready" && workspaceApprovals.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No unexpired plans are waiting for review in this workspace.
            </p>
          ) : null}
          {workspaceApprovals.length > 0 ? (
            <ul className="space-y-3">
              {workspaceApprovals.slice(0, 3).map((item) => (
                <li key={item.planId} className="rounded-lg border border-border bg-background p-3">
                  <StatusPill tone={riskTone(item.risk)} className="mb-2">
                    {item.risk} risk
                  </StatusPill>
                  <p className="text-sm leading-snug text-foreground">{item.capabilityId}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{item.planId}</p>
                  <Button asChild size="sm" variant="outline" className="mt-3 w-full">
                    <Link href={`/govern/approvals/${encodeURIComponent(item.planId)}`} prefetch={false}>
                      Review and decide
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
          {queueTrusted && queue?.state === "ready" && queue.truncated ? (
            <p className="mt-2 text-xs text-muted-foreground">More than three plans are pending.</p>
          ) : null}
        </section>

        <section aria-labelledby="ph-health">
          <h2 id="ph-health" className="mb-2 text-sm font-semibold text-foreground">
            Platform health
          </h2>
          {overviewLoading && !overview ? (
            <p className="text-sm text-muted-foreground">Loading overview…</p>
          ) : null}
          {overviewError ? (
            <Banner variant="warning" title="Overview refresh failed">
              Workspace health could not be reloaded. Summaries below are hidden until a successful read.
            </Banner>
          ) : null}
          {healthRows.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {healthRows.map((row) => (
                <li key={row.id} className="flex flex-col gap-1 border-b border-border pb-2 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">{row.label}</span>
                    <StatusPill tone={stateTone(row.state)}>{stateLabel(row.state)}</StatusPill>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {row.value || "—"}
                  </span>
                  <Button asChild variant="link" className="h-auto self-start px-0 text-xs">
                    <Link href={row.drilldown.href}>{row.drilldown.label}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          ) : overviewError || overviewLoading || overviewTrusted ? null : (
            <Banner title="Overview not loaded">
              Reload the page to verify workspace scope before reading health summaries.
            </Banner>
          )}
          {overviewTrusted ? (
            <div className="mt-3 space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className={consoleFieldLabelClass}>Usage meters</span>
                <span className="font-mono tabular-nums">{usageSummary?.value ?? "—"}</span>
              </div>
              {usageSummary?.detail ? (
                <p className="text-xs text-muted-foreground">{usageSummary.detail}</p>
              ) : null}
            </div>
          ) : null}
        </section>

        <section aria-labelledby="ph-alerts">
          <h2 id="ph-alerts" className="mb-2 text-sm font-semibold text-foreground">
            Governance alerts
            <span className="ml-1 text-xs font-normal text-muted-foreground">(layout samples)</span>
          </h2>
          <ul className="space-y-2 text-sm">
            {governanceAlerts.map((alert) => (
              <li
                key={alert.id}
                className={`rounded-md border px-3 py-2 ${
                  alert.tone === "destructive"
                    ? "border-destructive/30 bg-destructive/5"
                    : "border-warning/30 bg-warning/5"
                }`}
              >
                {alert.title}
              </li>
            ))}
          </ul>
          <Button asChild variant="link" className="mt-2 h-auto px-0 text-sm">
            <Link href="/govern">Open Govern console</Link>
          </Button>
        </section>

        <section
          aria-labelledby="ph-quick"
          className="rounded-lg bg-[var(--iw-navy)] p-4 text-[var(--iw-text-inverse)]"
        >
          <h2 id="ph-quick" className="mb-2 text-sm font-semibold">
            Quick start
          </h2>
          <ul className="space-y-2 text-sm">
            {quickStart.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}