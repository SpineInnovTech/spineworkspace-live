import { Activity, KeyRound, ShieldCheck, TriangleAlert } from "lucide-react";
import { Badge, Bar, Card, CardHeader, MetricCard } from "@/components/admin/primitives";
import { capabilities } from "@/lib/admin-data";

export default function CapabilityManagerPage() {
  const enabled = capabilities.filter((capability) => capability.status === "enabled").length;
  const restricted = capabilities.filter((capability) => capability.status === "restricted").length;
  const calls = capabilities.reduce((sum, capability) => sum + capability.callsToday, 0);

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
            Governed execution
          </p>
          <h2 className="mt-1 text-balance text-2xl font-semibold tracking-tight text-foreground">
            Capability Manager
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Control which platform verbs agents and applications may invoke across tenants.
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Register capability
        </button>
      </header>

      <section
        aria-label="Capability metrics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Registered"
          value={String(capabilities.length)}
          sub="Platform capability contracts"
          icon={KeyRound}
        />
        <MetricCard
          label="Enabled"
          value={String(enabled)}
          sub="Generally available"
          icon={ShieldCheck}
        />
        <MetricCard
          label="Restricted"
          value={String(restricted)}
          sub="Human-gated high risk"
          icon={TriangleAlert}
        />
        <MetricCard
          label="Calls today"
          value={calls.toLocaleString()}
          sub="Governed executions"
          icon={Activity}
        />
      </section>

      <Card>
        <CardHeader
          title="Capability registry"
          sub="Global defaults; tenant policies may further restrict access"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-y border-border bg-muted/40 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-2.5 font-medium">Capability</th>
                <th className="px-3 py-2.5 font-medium">Risk</th>
                <th className="px-3 py-2.5 font-medium">Approval</th>
                <th className="px-3 py-2.5 font-medium">Tenant coverage</th>
                <th className="px-3 py-2.5 text-right font-medium">Calls today</th>
                <th className="px-5 py-2.5 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {capabilities.map((capability) => {
                const coverage = Math.round(
                  (capability.enabledTenants / capability.totalTenants) * 100
                );
                return (
                  <tr key={capability.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <p className="font-mono text-sm text-foreground">{capability.key}</p>
                      <p className="text-[11px] text-muted-foreground">{capability.category}</p>
                    </td>
                    <td className="px-3 py-4">
                      <Badge
                        tone={
                          capability.risk === "high"
                            ? "danger"
                            : capability.risk === "medium"
                              ? "warning"
                              : "success"
                        }
                      >
                        {capability.risk}
                      </Badge>
                    </td>
                    <td className="px-3 py-4 text-sm capitalize text-muted-foreground">
                      {capability.approval}
                    </td>
                    <td className="w-52 px-3 py-4">
                      <div className="flex items-center gap-3">
                        <Bar
                          value={coverage}
                          tone={capability.status === "disabled" ? "danger" : "primary"}
                        />
                        <span className="w-14 text-right font-mono text-[11px] text-muted-foreground">
                          {capability.enabledTenants}/{capability.totalTenants}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-right font-mono text-sm text-foreground">
                      {capability.callsToday.toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Badge
                        tone={
                          capability.status === "enabled"
                            ? "success"
                            : capability.status === "restricted"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {capability.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}

export const metadata = { title: "Capability Manager | SpineWorkspace Admin" };
