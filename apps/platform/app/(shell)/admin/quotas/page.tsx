import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AccessData } from "@/components/access/access-data";
import { getAdministrationViewer, readEntitlements } from "@/components/access/owner-api";
import { Panel } from "@spineworkspace/design-system/primitives";

export const metadata = { title: "Quotas — SpineWorkspace Platform" };

/** Quotas: reported limits against reported usage, by metric. Nothing is estimated. */
export default async function Page() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;
  const entitlements = await readEntitlements(viewer);
  return (
    <ConsolePage
      route="/admin/quotas"
      title="Billing, Metering & Quotas"
      description="Plan, measured usage and quota evidence kept separate from invoices. Every value names its window and source."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-ORG-004">
        <Panel
          title="Limits and usage"
          description="One row per metric Billing reports. A metric without a reported limit stays without one."
        >
          <AccessData state={entitlements}>
            {(record) => {
              const usage = new Map(record.usage);
              const metrics = [
                ...new Set([...record.limits.map(([name]) => name), ...usage.keys()]),
              ].sort();
              return (
                <table className="w-full text-left text-sm leading-6">
                  <thead>
                    <tr className="text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Metric</th>
                      <th className="py-2 pr-4 font-medium">Limit</th>
                      <th className="py-2 font-medium">Reported usage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.map((metric) => {
                      const limit = record.limits.find(([name]) => name === metric)?.[1];
                      const used = usage.get(metric);
                      return (
                        <tr key={metric} className="border-t border-border">
                          <td className="py-2 pr-4">{metric.replace(/_/g, " ")}</td>
                          <td className="py-2 pr-4 font-mono">
                            {limit === undefined ? "—" : limit.toLocaleString("en-US")}
                          </td>
                          <td className="py-2 font-mono">
                            {used === undefined ? "—" : used.toLocaleString("en-US")}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              );
            }}
          </AccessData>
        </Panel>
      </div>
    </ConsolePage>
  );
}
