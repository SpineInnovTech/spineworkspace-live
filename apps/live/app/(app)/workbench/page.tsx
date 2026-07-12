"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  GitCompareArrows,
  ListChecks,
  Plug,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageShell } from "@/components/patterns/page-header";
import { WorkbenchItemCard } from "@/components/patterns/workbench-item-card";
import { StatusBadge } from "@/components/patterns/status-badge";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import { Sparkline } from "@/components/patterns/sparkline";
import { DonutStat } from "@/components/patterns/donut-stat";
import { TwinActionBar } from "@/components/patterns/twin-action-bar";
import { CapabilityBadges } from "@/components/patterns/capability-badges";
import { oodaStageMeta } from "@/lib/status-tone";
import { seedWorkbenchItems } from "@/lib/data/seed/workbench";
import { seedConnectors } from "@/lib/data/seed/connectors";
import { seedTwinInsights } from "@/lib/data/seed/twin";
import { seedWorkspace, seedProfile } from "@/lib/data/seed/workspace";
import { workbenchPriorityMeta, workbenchStateMeta } from "@/lib/status-tone";
import { formatRelativeTime } from "@/lib/format";
import { categoryLabels, roleCategoryFocus, roleLabels } from "@/lib/role-composition";
import type { WorkbenchItemState } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "My Overview" },
  { id: "tasks", label: "My Tasks" },
  { id: "signals", label: "My Alerts" },
  { id: "activity", label: "My Activity" },
] as const;

const stateFilters: { id: WorkbenchItemState | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In progress" },
  { id: "waiting", label: "Waiting" },
  { id: "done", label: "Done" },
];

const shortcuts = [
  { icon: Plug, label: "Connections", href: "/integrations" },
  { icon: Waypoints, label: "Pipeline", href: "/pipeline" },
  { icon: GitCompareArrows, label: "Continuity Bridge", href: "/bridge" },
  { icon: ShieldCheck, label: "Approvals", href: "/governance" },
  { icon: Sparkles, label: "AI Twin", href: "/twin" },
  { icon: FileText, label: "Reports", href: "/settings" },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function WorkbenchPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("overview");
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState<WorkbenchItemState | "all">("all");
  const [selectedId, setSelectedId] = useState(seedWorkbenchItems[0]?.id);

  const tabScoped = useMemo(() => {
    if (tab === "tasks") return seedWorkbenchItems.filter((i) => i.entityType === "task");
    if (tab === "signals") return seedWorkbenchItems.filter((i) => i.entityType === "signal");
    if (tab === "activity") return [...seedWorkbenchItems].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    return seedWorkbenchItems;
  }, [tab]);

  const filtered = useMemo(() => {
    return tabScoped.filter((item) => {
      const matchesState = stateFilter === "all" || item.state === stateFilter;
      const matchesQuery = item.title.toLowerCase().includes(query.toLowerCase()) || item.summary.toLowerCase().includes(query.toLowerCase());
      return matchesState && matchesQuery;
    });
  }, [tabScoped, query, stateFilter]);

  const selected = seedWorkbenchItems.find((i) => i.id === selectedId) ?? filtered[0];
  const relatedInsight = selected ? seedTwinInsights.find((i) => i.relatedWorkbenchItemId === selected.id) : undefined;
  const selectedConnector = selected?.sourceConnectorId ? seedConnectors.find((c) => c.id === selected.sourceConnectorId) : undefined;

  const urgentCount = seedWorkbenchItems.filter((i) => i.priority === "urgent").length;
  const openCount = seedWorkbenchItems.filter((i) => i.state === "open" || i.state === "in_progress").length;
  const doneCount = seedWorkbenchItems.filter((i) => i.state === "done").length;
  const waitingCount = seedWorkbenchItems.filter((i) => i.state === "waiting").length;

  const healthSegments = [
    { label: "Healthy", value: doneCount + 2, color: "#10b981" },
    { label: "At risk", value: openCount, color: "#f59e0b" },
    { label: "Critical", value: urgentCount, color: "#ef4444" },
  ];
  const continuityScore = 86;

  const role = seedProfile.primaryRole;
  const focusCategories = role ? roleCategoryFocus[role] : [];
  const categoryGroups = useMemo(() => {
    return focusCategories.map((category) => ({
      category,
      label: categoryLabels[category],
      items: seedWorkbenchItems.filter((item) => {
        const connector = item.sourceConnectorId ? seedConnectors.find((c) => c.id === item.sourceConnectorId) : undefined;
        return connector?.category === category;
      }),
    }));
  }, [focusCategories]);

  return (
    <PageShell>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {greeting()}, {seedWorkspace.name === "Acme Inc." ? "Alex" : "there"} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">Here&apos;s what&apos;s happening across your workspace today.</p>
        </div>
        <Button variant="outline" size="sm">Customize</Button>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
              tab === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Urgent items" value={urgentCount} icon={AlertTriangle} data={[4, 5, 3, 6, 5, 6, urgentCount]} positive={false} />
        <StatCard label="Open & in progress" value={openCount} icon={ListChecks} data={[3, 4, 5, 4, 5, 6, openCount]} />
        <StatCard label="Waiting" value={waitingCount} icon={Clock} data={[2, 3, 2, 3, 2, 1, waitingCount]} />
        <StatCard label="Completed" value={doneCount} icon={CheckCircle2} data={[1, 1, 2, 2, 3, 3, doneCount]} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-foreground">Account health distribution</h2>
          <div className="mt-4">
            <DonutStat segments={healthSegments} centerLabel="Continuity" centerValue={`${continuityScore}%`} />
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-foreground">Workbench shortcuts</h2>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {shortcuts.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="flex flex-col items-center gap-2 rounded-xl border border-border p-3 text-center transition-colors hover:border-primary/30 hover:bg-accent/30"
              >
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="size-4.5" />
                </div>
                <span className="text-xs font-medium text-foreground">{s.label}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {role && (
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Composed for your role</h2>
              <p className="text-xs text-muted-foreground">
                {roleLabels[role]} pulls fields and data from {focusCategories.length} tool categories into this one view.
              </p>
            </div>
            <StatusBadge label={roleLabels[role]} tone="brand" withDot={false} />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categoryGroups.map(({ category, label, items }) => (
              <div key={category} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">{label}</span>
                  <span className="text-xs text-muted-foreground">{items.length}</span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {items.slice(0, 3).map((item) => {
                    const itemConnector = item.sourceConnectorId ? seedConnectors.find((c) => c.id === item.sourceConnectorId) : undefined;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className="flex w-full items-center gap-1.5 truncate text-left text-xs text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {itemConnector && <ConnectorIcon token={itemConnector.logoToken} size="sm" />}
                        <span className="truncate">{item.title}</span>
                      </button>
                    );
                  })}
                  {items.length === 0 && <p className="text-xs text-muted-foreground/70">Nothing here yet</p>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input placeholder="Search workbench…" value={query} onChange={(e) => setQuery(e.target.value)} className="sm:max-w-xs" />
            <div className="flex flex-wrap gap-1.5">
              {stateFilters.map((f) => (
                <Button
                  key={f.id}
                  size="sm"
                  variant={stateFilter === f.id ? "default" : "outline"}
                  className="rounded-full"
                  onClick={() => setStateFilter(f.id)}
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filtered.map((item) => (
              <WorkbenchItemCard
                key={item.id}
                item={item}
                connectorLogoToken={seedConnectors.find((c) => c.id === item.sourceConnectorId)?.logoToken}
                selected={item.id === selected?.id}
                onSelect={setSelectedId}
              />
            ))}
            {filtered.length === 0 && (
              <p className="py-12 text-center text-sm text-muted-foreground">No items match your filters.</p>
            )}
          </div>
        </div>

        {/* Detail panel */}
        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          {selected ? (
            <Card className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  {selectedConnector && <ConnectorIcon token={selectedConnector.logoToken} size="sm" />}
                  <h2 className="font-semibold text-foreground">{selected.title}</h2>
                </div>
                <StatusBadge label={workbenchPriorityMeta[selected.priority].label} tone={workbenchPriorityMeta[selected.priority].tone} withDot={false} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{selected.summary}</p>

              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="size-3.5" />
                Updated {formatRelativeTime(selected.updatedAt)}
                <span>·</span>
                <StatusBadge label={workbenchStateMeta[selected.state].label} tone={workbenchStateMeta[selected.state].tone} />
              </div>

              {selectedConnector && (
                <div className="mt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {selectedConnector.name} capabilities
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">What this tool is authorized to read into the Spine.</p>
                  <CapabilityBadges capabilities={selectedConnector.capabilities} className="mt-2" />
                </div>
              )}

              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Memory context</h3>
                <ul className="mt-2 space-y-1.5">
                  {selected.memoryContext.map((ctx, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                      {ctx}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <span key={tag} className={cn("rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground")}>#{tag}</span>
                ))}
              </div>

              {relatedInsight && (
                <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Sparkles className="size-3.5" />
                      Twin — {oodaStageMeta[relatedInsight.oodaStage].label}
                    </div>
                    <StatusBadge
                      label={oodaStageMeta[relatedInsight.oodaStage].label}
                      tone={oodaStageMeta[relatedInsight.oodaStage].tone}
                      withDot={false}
                    />
                  </div>
                  <p className="mt-1.5 text-sm text-foreground">{relatedInsight.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Read directly from Spine — no context needed from you.
                  </p>
                </div>
              )}

              <TwinActionBar entityLabel={selected.title} hasPendingApproval={Boolean(relatedInsight)} className="mt-5" />
            </Card>
          ) : (
            <Card className="p-8 text-center text-sm text-muted-foreground">Select an item to see details</Card>
          )}
        </div>
      </div>
    </PageShell>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  data,
  positive = true,
}: {
  label: string;
  value: number;
  icon: typeof AlertTriangle;
  data: number[];
  positive?: boolean;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Icon className="size-4 text-primary" />
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className="text-2xl font-semibold text-foreground">{value}</span>
        <Sparkline data={data} positive={positive} />
      </div>
    </Card>
  );
}
