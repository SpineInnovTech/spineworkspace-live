import { Bot, Boxes, ListTodo, ServerCog } from "lucide-react";
import { AgentFleet } from "@/components/admin/agent-fleet";
import { MetricCard } from "@/components/admin/primitives";
import { agents, workers } from "@/lib/admin-data";

export default function AgentControlPage() {
  const running = agents.filter((agent) => agent.status === "running").length;
  const healthyWorkers = workers.filter((worker) => worker.status === "healthy").length;
  const queued = agents.reduce((sum, agent) => sum + agent.queueDepth, 0);

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
            Runtime control
          </p>
          <h2 className="mt-1 text-balance text-2xl font-semibold tracking-tight text-foreground">
            Agent & worker fleet
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Deploy and govern runtime workloads across every tenant.
          </p>
        </div>
        <p className="font-mono text-[11px] text-muted-foreground">FLEET / GLOBAL</p>
      </header>

      <section
        aria-label="Fleet metrics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Running agents"
          value={`${running} / ${agents.length}`}
          sub="Across visible fleet"
          icon={Bot}
        />
        <MetricCard
          label="Healthy workers"
          value={`${healthyWorkers} / ${workers.length}`}
          sub="Multi-region compute"
          icon={ServerCog}
        />
        <MetricCard
          label="Queue depth"
          value={String(queued)}
          sub="Pending tasks"
          icon={ListTodo}
        />
        <MetricCard
          label="Runtime version"
          value="v2.4.1"
          sub="Current stable release"
          icon={Boxes}
        />
      </section>

      <AgentFleet initialAgents={agents} workers={workers} />
    </main>
  );
}

export const metadata = { title: "Agent Control | SpineWorkspace Admin" };
