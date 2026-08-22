import Link from "next/link";
import {
  CheckCircle2,
  Radio,
  Briefcase,
  MessageSquare,
  Clock,
  User,
  ShieldCheck,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import { resolveActor } from "@/lib/server/session";
import { fetchDiscovery, fetchWorkbench, type SpineActivity } from "@/lib/server/gateway";
import { CommandRail } from "@/components/home/command-rail";
import { SpineFlow } from "@/components/home/spine-flow";

type AttentionKind = "approval" | "signal" | "work" | "message";
type Freshness = "live" | "fresh" | "stale";

interface AttentionItem {
  id: string;
  kind: AttentionKind;
  title: string;
  source: string;
  at: string;
  freshness: Freshness;
}

interface WorkItem {
  id: string;
  title: string;
  status: "in-progress" | "blocked" | "review" | "done";
  owner: string;
  due: string;
}

interface ActivityItem {
  id: string;
  kind: "proposed" | "approved" | "completed";
  action: string;
  target: string;
  time: string;
}

const kindIcons: Record<AttentionKind, typeof Radio> = {
  approval: CheckCircle2,
  signal: Radio,
  work: Briefcase,
  message: MessageSquare,
};

const kindColors: Record<AttentionKind, string> = {
  approval: "text-primary bg-primary/10",
  signal: "text-success bg-success/10",
  work: "text-foreground bg-accent",
  message: "text-muted-foreground bg-secondary",
};

const statusColors: Record<WorkItem["status"], string> = {
  "in-progress": "bg-primary/10 text-primary",
  blocked: "bg-destructive/10 text-destructive",
  review: "bg-success/10 text-success",
  done: "bg-muted text-muted-foreground",
};

const riskColors: Record<"low" | "medium" | "high", string> = {
  low: "text-success bg-success/10",
  medium: "text-primary bg-primary/10",
  high: "text-destructive bg-destructive/10",
};

function activityFreshness(updatedAt: string): Freshness {
  const age = Date.now() - new Date(updatedAt).getTime();
  if (age < 60_000) return "live";
  if (age < 3_600_000) return "fresh";
  return "stale";
}

function relativeTime(iso: string): string {
  const age = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(age / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function mapActivityToAttention(a: SpineActivity): AttentionItem {
  const kindMap: Record<string, AttentionKind> = {
    approval: "approval",
    signal: "signal",
    notification: "message",
  };
  return {
    id: a.id,
    kind: kindMap[a.type] ?? "work",
    title: a.title,
    source: a.source || "Spine",
    at: relativeTime(a.updatedAt || a.createdAt),
    freshness: activityFreshness(a.updatedAt || a.createdAt),
  };
}

function mapActivityToWork(a: SpineActivity): WorkItem {
  const statusMap: Record<string, WorkItem["status"]> = {
    todo: "in-progress",
    in_progress: "in-progress",
    review: "review",
    done: "done",
    cancelled: "done",
  };
  return {
    id: a.id,
    title: a.title,
    status: statusMap[a.status] ?? "in-progress",
    owner: a.assignedTo || "Unassigned",
    due: a.dueAt ? relativeTime(a.dueAt) : "No due date",
  };
}

function mapActivityToStream(a: SpineActivity): ActivityItem {
  const kindMap: Record<string, ActivityItem["kind"]> = {
    done: "completed",
    review: "approved",
  };
  return {
    id: a.id,
    kind: kindMap[a.status] ?? "proposed",
    action: a.title,
    target: a.source || "Spine",
    time: relativeTime(a.updatedAt || a.createdAt),
  };
}

export default async function HomePage() {
  const actor = await resolveActor(new Request("http://localhost"));
  if (!actor) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
        <p className="text-sm text-muted-foreground">Sign in to access the workspace.</p>
      </div>
    );
  }

  const [discoveryResult, workbenchResult] = await Promise.all([
    fetchDiscovery(actor),
    fetchWorkbench(actor),
  ]);

  const spineState = discoveryResult.ok ? discoveryResult.data.state : "pending";
  const workspaceName = discoveryResult.ok
    ? discoveryResult.data.workspace.name
    : "Workspace";
  const spineNetworkId = discoveryResult.ok
    ? discoveryResult.data.workspace.spineNetworkId
    : "—";
  const userName = discoveryResult.ok
    ? discoveryResult.data.principal.displayName
    : actor.userId;
  const connectorCounts = discoveryResult.ok
    ? discoveryResult.data.connectors
    : { connected: 0, degraded: 0, available: 0, syncRunning: 0 };
  const approvalCounts = discoveryResult.ok
    ? discoveryResult.data.approvals
    : { pending: 0, urgent: 0 };

  const activities = workbenchResult.ok ? workbenchResult.data.activities : [];
  const signals = workbenchResult.ok ? workbenchResult.data.signals : [];

  const attention: AttentionItem[] = activities.slice(0, 8).map(mapActivityToAttention);
  const work: WorkItem[] = activities
    .filter((a) => a.status !== "done" && a.status !== "cancelled")
    .slice(0, 6)
    .map(mapActivityToWork);
  const activityStream: ActivityItem[] = activities.slice(0, 6).map(mapActivityToStream);

  const liveSignals = signals.length;

  const metrics = [
    {
      label: "Attention items",
      value: attention.length,
      hint: "across surfaces",
      accent: false,
    },
    {
      label: "Pending approvals",
      value: approvalCounts.pending,
      hint: "need your decision",
      accent: true,
    },
    { label: "Live signals", value: liveSignals, hint: "streaming now", accent: false },
    {
      label: "Connected tools",
      value: connectorCounts.connected,
      hint: `${connectorCounts.degraded} degraded`,
      accent: false,
    },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      {/* Command-center header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-balance">
            Good morning, {userName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {spineState === "ready"
              ? "Spine is healthy — AI proposes, you decide."
              : "Activation in progress."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-success">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            {spineState}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {workspaceName}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] tracking-wider text-muted-foreground">
            spn·{spineNetworkId.slice(-6)}
          </span>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className={`rounded-lg border px-4 py-3 ${
              m.accent ? "border-primary/30 bg-primary/5" : "border-border bg-card"
            }`}
          >
            <p
              className={`font-mono text-[10px] uppercase tracking-widest ${
                m.accent ? "text-primary/70" : "text-muted-foreground"
              }`}
            >
              {m.label}
            </p>
            <p
              className={`mt-1 text-2xl font-semibold tabular-nums ${
                m.accent ? "text-primary" : "text-foreground"
              }`}
            >
              {m.value}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">{m.hint}</p>
          </div>
        ))}
      </div>

      {/* OODA control grammar */}
      <CommandRail />

      {/* Spine flow visualization */}
      <SpineFlow
        connected={connectorCounts.connected}
        degraded={connectorCounts.degraded}
        proposals={approvalCounts.pending}
        approvedToday={0}
      />

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Attention feed — 3 col */}
        <section className="flex flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Attention
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground">
              {workspaceName}
            </span>
          </div>
          {attention.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              No attention items. Spine is quiet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {attention.map((item) => {
                const Icon = kindIcons[item.kind];
                return (
                  <li key={item.id}>
                    <Link
                      href={item.kind === "approval" ? "/governance" : "#"}
                      className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
                    >
                      <div
                        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md ${kindColors[item.kind]}`}
                      >
                        <Icon className="size-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-foreground">{item.title}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {item.source} · {item.at}
                        </p>
                      </div>
                      <span
                        className={`mt-1 size-1.5 shrink-0 rounded-full ${
                          item.freshness === "live"
                            ? "bg-success"
                            : item.freshness === "fresh"
                              ? "bg-primary/60"
                              : "bg-muted-foreground/40"
                        }`}
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* My Work — 2 col */}
        <section className="flex flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              My Work
            </h2>
            <Link href="/my-work" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>
          {work.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              No open work items.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {work.map((item) => (
                <li key={item.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex-1 text-sm leading-snug text-foreground">{item.title}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusColors[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="size-3" />
                      {item.owner}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {item.due}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Governance preview */}
      {approvalCounts.pending > 0 && (
        <section className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              <ShieldCheck className="size-3.5" />
              Awaiting your decision
            </h2>
            <Link
              href="/governance"
              className="flex items-center gap-1 text-xs text-primary hover:underline"
            >
              Governance
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
          <div className="px-4 py-3">
            <p className="text-sm text-foreground">
              {approvalCounts.pending} proposal{approvalCounts.pending === 1 ? "" : "s"} awaiting
              your decision
              {approvalCounts.urgent > 0 && (
                <span className="ml-1.5 text-destructive">
                  ({approvalCounts.urgent} urgent)
                </span>
              )}
            </p>
          </div>
        </section>
      )}

      {/* Activity stream */}
      <section className="rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Twin activity
          </h2>
          <span className="font-mono text-[10px] text-muted-foreground">silent by default</span>
        </div>
        {activityStream.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            No recent activity.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {activityStream.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
                <span
                  className={`size-1.5 shrink-0 rounded-full ${
                    item.kind === "proposed"
                      ? "bg-primary"
                      : item.kind === "approved"
                        ? "bg-success"
                        : "bg-muted-foreground"
                  }`}
                  aria-hidden
                />
                <p className="min-w-0 flex-1 truncate text-sm text-foreground">{item.action}</p>
                <span className="font-mono text-[11px] text-muted-foreground">{item.target}</span>
                <span className="w-8 text-right font-mono text-[11px] text-muted-foreground">
                  {item.time}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
