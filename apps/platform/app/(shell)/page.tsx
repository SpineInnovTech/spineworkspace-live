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
import {
  discovery,
  homeAttention,
  myWork,
  activity,
  connectors,
  proposals,
  type AttentionItem,
  type WorkItem,
} from "@/lib/data";
import { CommandRail } from "@/components/home/command-rail";
import { SpineFlow } from "@/components/home/spine-flow";

const kindIcons: Record<AttentionItem["kind"], typeof Radio> = {
  approval: CheckCircle2,
  signal: Radio,
  work: Briefcase,
  message: MessageSquare,
};

const kindColors: Record<AttentionItem["kind"], string> = {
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

export default function HomePage() {
  const pendingApprovals = homeAttention.filter((a) => a.kind === "approval").length;
  const liveSignals = homeAttention.filter((a) => a.freshness === "live").length;
  const connected = connectors.filter((c) => c.state === "connected").length;
  const degraded = connectors.filter((c) => c.state === "degraded").length;
  const awaiting = proposals.filter((p) => p.state === "AWAIT_HUMAN_APPROVAL");
  const approvedToday = activity.filter((a) => a.kind === "approved").length;

  const metrics = [
    {
      label: "Attention items",
      value: homeAttention.length,
      hint: "across surfaces",
      accent: false,
    },
    {
      label: "Pending approvals",
      value: awaiting.length,
      hint: "need your decision",
      accent: true,
    },
    { label: "Live signals", value: liveSignals, hint: "streaming now", accent: false },
    { label: "Connected tools", value: connected, hint: `${degraded} degraded`, accent: false },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      {/* Command-center header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-balance">
            Good morning, {discovery.identity.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {discovery.activation.state === "ready"
              ? "Spine is healthy — AI proposes, you decide."
              : "Activation in progress."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-success">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            {discovery.activation.state}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {discovery.tenant.name}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] tracking-wider text-muted-foreground">
            spn·{discovery.spineNetworkId.slice(-6)}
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
        connected={connected}
        degraded={degraded}
        proposals={awaiting.length}
        approvedToday={approvedToday}
      />

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Attention feed — 3 col */}
        <section className="flex flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Attention
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground">
              {discovery.tenant.name}
            </span>
          </div>
          <ul className="divide-y divide-border">
            {homeAttention.map((item) => {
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
          <ul className="divide-y divide-border">
            {myWork.map((item) => (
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
        </section>
      </div>

      {/* Governance preview */}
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
        <ul className="divide-y divide-border">
          {awaiting.map((p) => (
            <li key={p.id}>
              <Link
                href="/governance"
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">{p.title}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {p.capability} · {p.target} · {p.requestedAt}
                  </p>
                </div>
                <span className="hidden items-center gap-1 font-mono text-[10px] text-muted-foreground sm:flex">
                  <TrendingUp className="size-3" />
                  {Math.round(p.post.confidence * 100)}%
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${riskColors[p.post.risk]}`}
                >
                  {p.post.risk} risk
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Activity stream */}
      <section className="rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Twin activity
          </h2>
          <span className="font-mono text-[10px] text-muted-foreground">silent by default</span>
        </div>
        <ul className="divide-y divide-border">
          {activity.map((item) => (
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
      </section>
    </div>
  );
}
