import Link from "next/link";
import { Activity, Bot, Building2, ChevronRight, Cpu, ShieldAlert } from "lucide-react";
import {
  agents,
  capabilities,
  platformMetrics,
  regionHealth,
  tenants,
  workers,
} from "@/lib/admin-data";
import { Bar, Badge, Card, CardHeader, StatusDot, TrendPill } from "@/components/admin/primitives";

export const metadata = {
  title: "Control Board · Overview",
};

export default function AdminOverviewPage() {
  const attentionTenants = tenants.filter(
    (t) => t.status === "past_due" || t.status === "suspended" || t.spineHealth !== "healthy"
  );
  const runningAgents = agents.filter((a) => a.status === "running").length;
  const errorAgents = agents.filter((a) => a.status === "error").length;
  const restrictedCaps = capabilities.filter((c) => c.status !== "enabled").length;

  return (
    <div className="flex flex-col gap-6">
      {/* KPI strip */}
      <section aria-label="Platform metrics">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {platformMetrics.map((m) => (
            <Card key={m.id} className="p-4">
              <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">{m.value}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] text-muted-foreground">{m.sub}</span>
                <TrendPill trend={m.trend} delta={m.delta} />
              </div>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Fleet health by region */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Fleet health by region"
            sub="Spine load and control-plane latency across regions"
            action={
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Activity className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden />
                Live
              </span>
            }
          />
          <ul className="divide-y divide-border">
            {regionHealth.map((r) => (
              <li key={r.region} className="flex items-center gap-4 px-5 py-3.5">
                <StatusDot health={r.status} />
                <div className="w-28 shrink-0">
                  <p className="font-mono text-sm text-foreground">{r.region}</p>
                  <p className="text-[11px] text-muted-foreground">{r.tenants} tenants</p>
                </div>
                <div className="flex-1">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Spine load</span>
                    <span>{r.load}%</span>
                  </div>
                  <Bar value={r.load} tone={r.load > 80 ? "danger" : "primary"} />
                </div>
                <div className="w-16 shrink-0 text-right">
                  <p className="text-sm text-foreground">{r.latencyMs}ms</p>
                  <p className="text-[11px] text-muted-foreground">p50</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* Quick status */}
        <div className="flex flex-col gap-3">
          <StatCard
            icon={<Building2 className="h-4 w-4" />}
            label="Tenants"
            value={`${tenants.filter((t) => t.status === "active").length} active`}
            sub={`${attentionTenants.length} need attention`}
            href="/admin/tenants"
          />
          <StatCard
            icon={<Bot className="h-4 w-4" />}
            label="Agent fleet"
            value={`${runningAgents} running`}
            sub={errorAgents ? `${errorAgents} in error` : "all healthy"}
            tone={errorAgents ? "danger" : "success"}
            href="/admin/agents"
          />
          <StatCard
            icon={<Cpu className="h-4 w-4" />}
            label="Workers"
            value={`${workers.length} nodes`}
            sub={`${workers.filter((w) => w.status !== "healthy").length} degraded`}
            href="/admin/agents"
          />
          <StatCard
            icon={<ShieldAlert className="h-4 w-4" />}
            label="Capabilities"
            value={`${capabilities.length} registered`}
            sub={`${restrictedCaps} restricted or off`}
            href="/admin/capabilities"
          />
        </div>
      </div>

      {/* Tenants needing attention */}
      <Card>
        <CardHeader
          title="Needs attention"
          sub="Tenants with billing, activation, or Spine issues"
          action={
            <Link
              href="/admin/tenants"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
            >
              All tenants
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          }
        />
        <ul className="divide-y divide-border">
          {attentionTenants.map((t) => (
            <li key={t.id} className="flex items-center gap-4 px-5 py-3.5">
              <StatusDot health={t.spineHealth} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{t.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {t.plan} · {t.region} · last active {t.lastActive}
                </p>
              </div>
              <StatusBadge status={t.status} />
              <Link
                href={`/admin/tenants`}
                className="hidden text-xs font-medium text-muted-foreground hover:text-foreground sm:inline"
              >
                Manage
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  tone = "neutral",
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  tone?: "neutral" | "success" | "danger";
  href: string;
}) {
  const subTone =
    tone === "danger"
      ? "text-[var(--destructive)]"
      : tone === "success"
        ? "text-[var(--success)]"
        : "text-muted-foreground";
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-[var(--primary)]/40"
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground group-hover:text-[var(--primary)]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="text-sm font-semibold text-foreground">{value}</p>
        <p className={`text-[11px] ${subTone}`}>{sub}</p>
      </div>
      <ChevronRight
        className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { tone: "success" | "warning" | "danger" | "neutral"; label: string }> =
    {
      active: { tone: "success", label: "Active" },
      trialing: { tone: "neutral", label: "Trialing" },
      past_due: { tone: "warning", label: "Past due" },
      suspended: { tone: "danger", label: "Suspended" },
    };
  const cfg = map[status] ?? { tone: "neutral" as const, label: status };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
