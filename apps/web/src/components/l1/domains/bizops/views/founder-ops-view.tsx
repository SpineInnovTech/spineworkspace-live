/**
 * Founder Ops View — Founder's daily cockpit
 */
import React from "react";
import { useWorkspaceEntitiesBatch } from "@/hooks/use-workspace-entities";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { DollarSign, TrendingUp, Users, Briefcase, CheckCircle2, Zap } from "lucide-react";

export function FounderOpsView() {
  const { data: projection } = useHydrateProjection("bizops");
  const { data: batch } = useWorkspaceEntitiesBatch([
    "account",
    "opportunity",
    "ops_metric",
    "generated_insight",
    "task",
  ]);
  const accounts = batch.account ?? [];
  const opportunities = batch.opportunity ?? [];
  const metrics = batch.ops_metric ?? [];
  const insights = batch.generated_insight ?? [];
  const tasks = batch.task ?? [];

  const mrr = accounts.reduce((s: number, a: any) => s + (a.mrr || a.arr / 12 || 0), 0);
  const pipeline = opportunities.reduce((s: number, o: any) => s + (o.amount || o.value || 0), 0);
  const openDeals = opportunities.filter((o: any) => o.status !== "closed" && o.status !== "won");
  const openTasks = tasks.filter((t: any) => t.status !== "completed" && t.status !== "done");
  const overdueTasks = openTasks.filter(
    (t: any) => t.due_date && new Date(t.due_date) < new Date()
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-xl font-semibold">Founder's Cockpit</h2>
        <p className="text-sm text-muted-foreground">Everything that matters, at a glance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <MiniKPI
          label="MRR"
          value={`$${(mrr / 1000).toFixed(0)}K`}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <MiniKPI
          label="Pipeline"
          value={`$${(pipeline / 1000).toFixed(0)}K`}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <MiniKPI label="Clients" value={accounts.length} icon={<Users className="h-4 w-4" />} />
        <MiniKPI
          label="Open Deals"
          value={openDeals.length}
          icon={<Briefcase className="h-4 w-4" />}
        />
        <MiniKPI
          label="Tasks"
          value={`${openTasks.length}${overdueTasks.length ? ` (${overdueTasks.length} overdue)` : ""}`}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <MiniKPI
          label="AI Signals"
          value={insights.length}
          icon={<Zap className="h-4 w-4" />}
          color="text-purple-500"
        />
      </div>

      {insights.length > 0 && (
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-purple-500" /> What needs your attention
          </h3>
          <div className="space-y-2">
            {insights.slice(0, 5).map((i: any, idx: number) => (
              <div
                key={idx}
                className="p-3 border rounded-lg text-sm bg-purple-50 dark:bg-purple-900/10"
              >
                {i.title || i.content || i.summary || "Signal"}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">Active Deals</h3>
          {openDeals
            .sort((a: any, b: any) => (b.amount || 0) - (a.amount || 0))
            .slice(0, 8)
            .map((d: any) => (
              <div
                key={d.id}
                className="flex justify-between py-1.5 border-b last:border-0 text-sm"
              >
                <span>{d.name || d.title || "Deal"}</span>
                <span className="text-muted-foreground">
                  ${((d.amount || 0) / 1000).toFixed(0)}K
                </span>
              </div>
            ))}
          {openDeals.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No open deals</p>
          )}
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">Client Health</h3>
          {accounts
            .sort((a: any, b: any) => (a.health_score || 0) - (b.health_score || 0))
            .slice(0, 8)
            .map((a: any) => (
              <div
                key={a.id}
                className="flex justify-between py-1.5 border-b last:border-0 text-sm"
              >
                <span>{a.name || a.company || "Account"}</span>
                <span
                  className={`font-medium ${(a.health_score || 50) >= 70 ? "text-green-600" : "text-orange-500"}`}
                >
                  {a.health_score || "—"}
                </span>
              </div>
            ))}
          {accounts.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No accounts</p>
          )}
        </div>
      </div>
    </div>
  );
}

function MiniKPI({
  label,
  value,
  icon,
  color = "text-muted-foreground",
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
}) {
  return (
    <div className="p-3 border rounded-lg bg-card">
      <div className="flex items-center gap-1.5 mb-1">
        <span className={color}>{icon}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}

export default FounderOpsView;
