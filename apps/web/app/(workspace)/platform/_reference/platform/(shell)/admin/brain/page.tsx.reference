import { BrainCircuit, Database, Gauge, Network, RefreshCw } from "lucide-react";
import { Badge, Bar, Card, CardHeader, MetricCard, StatusDot } from "@/components/admin/primitives";
import { brainMetrics, brainModels, indexingJobs } from "@/lib/admin-data";

const icons = [Database, Network, Gauge, BrainCircuit];

export default function BrainControlPage() {
  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
            Knowledge control plane
          </p>
          <h2 className="mt-1 text-balance text-2xl font-semibold tracking-tight text-foreground">
            Platform Brain
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Monitor tenant-isolated memory, indexing, retrieval, and model routing.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
        >
          <RefreshCw className="h-4 w-4" aria-hidden /> Reindex failed
        </button>
      </header>

      <section
        aria-label="Brain metrics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {brainMetrics.map((metric, index) => (
          <MetricCard
            key={metric.id}
            label={metric.label}
            value={metric.value}
            sub={metric.sub}
            icon={icons[index]}
          />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-2">
          <CardHeader title="Model routing" sub="Share of routed inference traffic" />
          <ul className="divide-y divide-border">
            {brainModels.map((model) => (
              <li key={model.id} className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <StatusDot health={model.status} />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm text-foreground">{model.name}</p>
                    <p className="text-[11px] text-muted-foreground">{model.role}</p>
                  </div>
                  <span className="font-mono text-sm text-foreground">{model.routedPct}%</span>
                </div>
                <div className="mt-3">
                  <Bar
                    value={model.routedPct}
                    tone={model.status === "degraded" ? "danger" : "primary"}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader title="Indexing pipeline" sub="Current ingestion into tenant-scoped memory" />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-y border-border bg-muted/40 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Tenant / source</th>
                  <th className="px-3 py-2.5 font-medium">Progress</th>
                  <th className="px-5 py-2.5 text-right font-medium">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {indexingJobs.map((job) => (
                  <tr key={job.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-foreground">{job.tenant}</p>
                      <p className="text-[11px] text-muted-foreground">{job.source}</p>
                    </td>
                    <td className="w-48 px-3 py-3.5">
                      <div className="flex items-center gap-3">
                        <Bar
                          value={job.progress}
                          tone={job.status === "failed" ? "danger" : "primary"}
                        />
                        <span className="w-9 font-mono text-[11px] text-muted-foreground">
                          {job.progress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Badge
                        tone={
                          job.status === "complete"
                            ? "success"
                            : job.status === "failed"
                              ? "danger"
                              : job.status === "indexing"
                                ? "info"
                                : "neutral"
                        }
                      >
                        {job.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </main>
  );
}

export const metadata = { title: "Platform Brain | SpineWorkspace Admin" };
