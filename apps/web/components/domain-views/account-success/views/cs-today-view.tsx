"use client";

/**
 * CS Today — restores the operational cards, insights, action queue and
 * priorities from donor 2d99d9858. The current authorized projection supplies
 * every record; review continues through the existing contextual Twin.
 */
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Users,
  AlertTriangle,
  Calendar,
  Heart,
  Zap,
  ThumbsUp,
  Loader2,
  RefreshCw,
  ClipboardList,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useHydrateProjection } from "@/lib/hooks/use-hydrate-projection";
import {
  customerSuccessRows,
  customerSuccessViewHref,
  suppliedNumber,
} from "../csm-projection-data";

type SourceRow = Record<string, unknown>;
type ProjectionData = Record<string, unknown> & {
  workbench?: { twinContext?: { recent_proposals?: unknown[] } };
  twinContext?: { recent_proposals?: unknown[] };
};
interface Account {
  accountId: string;
  accountName: string;
  healthScore?: number;
  accountStatus?: string;
  daysToRenewal?: number;
}
interface Task {
  taskId: string;
  status?: string;
}

const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value : null;
const title = (row: SourceRow): string =>
  text(row.title) ?? text(row.name) ?? text(row.summary) ?? "Untitled projected item";
const detail = (row: SourceRow): string | null =>
  text(row.whyItMatters) ?? text(row.description) ?? text(row.summary);
const receiptStatus = (row: SourceRow): string => {
  const status = text(row.status);
  if (!status) return "Status not supplied";
  const label = status.replace(/[_-]+/g, " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
};

function sourceDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString();
}

function CSInsightCard({ insight, reviewHref }: { insight: SourceRow; reviewHref: string }) {
  const date = sourceDate(insight.createdAt ?? insight.created_at);
  const severity = text(insight.severity);
  return (
    <Card className="border-l-4 border-l-amber-500">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Zap className="size-5 shrink-0 text-amber-600" aria-hidden="true" />
            <CardTitle className="text-sm font-semibold">{title(insight)}</CardTitle>
          </div>
          <Link href={reviewHref} className="shrink-0 text-xs text-primary underline">
            Review in Twin
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {detail(insight) ? (
          <p className="text-sm text-muted-foreground">{detail(insight)}</p>
        ) : null}
        {date || severity ? (
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {date ? (
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3" aria-hidden="true" />
                {date}
              </span>
            ) : null}
            {severity ? (
              <Badge
                variant={
                  severity === "high" || severity === "critical" ? "destructive" : "secondary"
                }
              >
                {severity} priority
              </Badge>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function CSTodayView() {
  const pathname = usePathname();
  const search = useSearchParams();
  const { data, loading } = useHydrateProjection<ProjectionData>("account-success");
  const accounts = customerSuccessRows<Account>(
    data,
    ["account_master", "account_masters", "accounts"],
    "accountId",
    "accountName"
  );
  const tasks = customerSuccessRows<Task>(
    data,
    ["task_item", "task_items", "tasks"],
    "taskId",
    "taskTitle"
  );
  const insights = customerSuccessRows<SourceRow>(
    data,
    ["generated_insight", "generated_insights", "insight", "insights", "signals"],
    "id",
    "title"
  );
  const executions = customerSuccessRows<SourceRow>(
    data,
    ["execution", "executions", "execution_receipt", "execution_receipts"],
    "id",
    "title"
  );
  const proposed =
    data?.workbench?.twinContext?.recent_proposals ?? data?.twinContext?.recent_proposals;
  const proposals: SourceRow[] = Array.isArray(proposed)
    ? proposed.filter((item): item is SourceRow => Boolean(item) && typeof item === "object")
    : [];
  const pendingProposals = proposals.filter(
    (proposal) => proposal.status === "pending" || proposal.status === "awaiting_approval"
  );
  const twinQuery = new URLSearchParams(search.toString());
  twinQuery.set("mode", "twin");
  const reviewHref = `${pathname}?${twinQuery}`;

  const knownHealth = accounts.filter((account) => finite(account.healthScore));
  const knownRenewal = accounts.filter((account) => finite(account.daysToRenewal));
  const knownStatus = accounts.filter((account) => text(account.accountStatus));
  const activeAccounts = knownStatus.filter(
    (account) => account.accountStatus?.toLowerCase() === "active"
  ).length;
  const criticalAccounts = knownHealth.filter((account) => account.healthScore! < 60);
  const atRiskAccounts = accounts.filter(
    (account) =>
      (finite(account.healthScore) && account.healthScore < 60) ||
      account.accountStatus?.toLowerCase() === "at risk"
  );
  const openTasks = tasks.filter((task) =>
    /^(open|in progress|in_progress|pending)$/i.test(task.status ?? "")
  ).length;
  const renewalCount = knownRenewal.filter(
    (account) => account.daysToRenewal! >= 0 && account.daysToRenewal! <= 30
  ).length;
  const upcomingRenewals = knownRenewal.filter(
    (account) => account.daysToRenewal! >= 0 && account.daysToRenewal! <= 14
  );
  const avgHealth = suppliedNumber(data, [
    "averageHealth",
    "avgHealth",
    "average_health",
    "healthScore",
  ]);
  const sentimentRate = suppliedNumber(data, [
    "positiveSentimentRate",
    "sentimentRate",
    "positive_sentiment_rate",
  ]);

  if (loading)
    return (
      <div className="flex min-h-60 items-center justify-center" role="status">
        <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Loading Customer Success Today</span>
      </div>
    );

  const metrics = [
    {
      label: "Active Accounts",
      value: knownStatus.length ? `${activeAccounts}` : "—",
      icon: Users,
    },
    {
      label: "At Risk",
      value: knownHealth.length || knownStatus.length ? `${atRiskAccounts.length}` : "—",
      icon: AlertTriangle,
    },
    { label: "Avg Health Score", value: avgHealth === null ? "—" : `${avgHealth}%`, icon: Heart },
    { label: "Open Tasks", value: tasks.length ? `${openTasks}` : "—", icon: ClipboardList },
    {
      label: "Renewals (30d)",
      value: knownRenewal.length ? `${renewalCount}` : "—",
      icon: RefreshCw,
    },
    {
      label: "Positive Sentiment",
      value: sentimentRate === null ? "—" : `${sentimentRate}%`,
      icon: ThumbsUp,
    },
  ];

  return (
    <div
      className="min-h-full space-y-8 overflow-y-auto p-4 sm:p-6"
      data-testid="cs-today-view"
      data-recovered-from="2d99d9858"
    >
      <section aria-labelledby="cs-today-title">
        <p className="mb-2 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="size-4" aria-hidden="true" />
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <h2 id="cs-today-title" className="text-2xl font-semibold tracking-tight">
          Customer Success Today
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Account health, risk signals and priorities from your authorized customer portfolio.
        </p>
      </section>

      <section aria-labelledby="cs-insights-title">
        <h3 id="cs-insights-title" className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <Zap className="size-5 text-amber-600" aria-hidden="true" />
          Insights for Today
        </h3>
        <div className="space-y-4">
          {insights.length ? (
            insights.map((insight, index) => (
              <CSInsightCard
                key={text(insight.id) ?? index}
                insight={insight}
                reviewHref={reviewHref}
              />
            ))
          ) : (
            <Card>
              <CardContent className="p-5 text-sm text-muted-foreground">
                No insights have been supplied for this projection.
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <section aria-labelledby="cs-actions-title">
        <h3 id="cs-actions-title" className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <ClipboardList className="size-5 text-primary" aria-hidden="true" />
          Action Queue
        </h3>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Pending Review</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingProposals.length ? (
                pendingProposals.map((proposal, index) => (
                  <div
                    className="space-y-2 border-b border-border pb-3 last:border-0"
                    key={text(proposal.id) ?? index}
                  >
                    <p className="text-sm font-medium">{title(proposal)}</p>
                    {detail(proposal) ? (
                      <p className="text-sm text-muted-foreground">{detail(proposal)}</p>
                    ) : null}
                    <Link
                      href={reviewHref}
                      className="inline-flex min-h-9 items-center text-sm text-primary underline"
                    >
                      Review in Twin
                    </Link>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No pending proposals in this projection.
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Execution Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {executions.length ? (
                executions.map((execution, index) => (
                  <div className="space-y-1" key={text(execution.id) ?? index}>
                    <p className="text-sm font-medium">{title(execution)}</p>
                    <p className="text-sm text-muted-foreground">{receiptStatus(execution)}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No execution receipts supplied. A proposal does not confirm execution.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <section aria-labelledby="cs-health-title">
        <h3 id="cs-health-title" className="mb-4 text-lg font-semibold">
          Account Health Overview
        </h3>
        {accounts.length ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {metrics.map((metric) => (
              <Card key={metric.label}>
                <CardContent className="p-4 text-center">
                  <metric.icon className="mx-auto mb-2 size-7 text-primary" aria-hidden="true" />
                  <p className="text-2xl font-semibold">{metric.value}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{metric.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border py-8 text-center text-muted-foreground">
            <Users className="mx-auto mb-3 size-10 opacity-40" aria-hidden="true" />
            <p className="text-sm font-medium">No accounts in this projection</p>
            <p className="mt-1 text-xs">
              Account health appears when authorized account records are available.
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="cs-priorities-title">
        <h3 id="cs-priorities-title" className="mb-4 text-lg font-semibold">
          Priority Actions
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card
            className={`border-l-4 ${criticalAccounts.length ? "border-l-destructive" : "border-l-border"}`}
          >
            <CardContent className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
                <p className="text-sm font-semibold">
                  {criticalAccounts.length
                    ? `${criticalAccounts.length} accounts need immediate attention`
                    : knownHealth.length === accounts.length && accounts.length > 0
                      ? "No critical accounts in this projection"
                      : "Account health coverage incomplete"}
                </p>
              </div>
              <p className="mb-3 text-sm text-muted-foreground">
                {criticalAccounts.length
                  ? `${criticalAccounts
                      .slice(0, 3)
                      .map((account) => account.accountName)
                      .join(", ")} — supplied health scores below 60.`
                  : accounts.length
                    ? `${knownHealth.length} of ${accounts.length} accounts have a supplied health score.`
                    : "No account health has been supplied."}
              </p>
              {criticalAccounts.length ? (
                <Link
                  href={customerSuccessViewHref("at-risk", search)}
                  className="inline-flex min-h-9 items-center text-sm text-primary underline"
                >
                  Review accounts
                </Link>
              ) : null}
            </CardContent>
          </Card>
          <Card
            className={`border-l-4 ${upcomingRenewals.length ? "border-l-amber-500" : "border-l-border"}`}
          >
            <CardContent className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <RefreshCw className="size-5 text-amber-600" aria-hidden="true" />
                <p className="text-sm font-semibold">
                  {upcomingRenewals.length
                    ? `${upcomingRenewals.length} renewals due in the next 14 days`
                    : knownRenewal.length === accounts.length && accounts.length > 0
                      ? "No imminent renewals in this projection"
                      : "Renewal timing unavailable"}
                </p>
              </div>
              <p className="mb-3 text-sm text-muted-foreground">
                {upcomingRenewals.length
                  ? upcomingRenewals
                      .slice(0, 3)
                      .map((account) => account.accountName)
                      .join(", ")
                  : `${knownRenewal.length} of ${accounts.length} accounts have supplied renewal timing.`}
              </p>
              {upcomingRenewals.length ? (
                <Link
                  href={customerSuccessViewHref("success-plans", search)}
                  className="inline-flex min-h-9 items-center text-sm text-primary underline"
                >
                  View renewals
                </Link>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

export default CSTodayView;
