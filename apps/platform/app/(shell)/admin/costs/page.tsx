import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AccessData, AccessTable } from "@/components/access/access-data";
import { getAdministrationViewer, readUsage } from "@/components/access/owner-api";
import { Panel } from "@spineworkspace/design-system/primitives";

export const metadata = { title: "Costs & Usage — SpineWorkspace Platform" };

/** Usage: recorded metric totals for the reported billing window. */
export default async function Page() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;
  const usage = await readUsage(viewer);
  return (
    <ConsolePage
      route="/admin/costs"
      title="Tenant Usage & Metering Detail"
      description="Tenant metering, quota, cost and event provenance for the selected window; unavailable readings are labelled, not zeroed."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-USE-001">
        <Panel
          title="Recorded usage"
          description="Billing returns the default 30-day window. Totals are sums of recorded events, not invoices."
        >
          <AccessData state={usage}>
            {(records) => (
              <AccessTable
                headers={["Metric", "Total", "Events"]}
                empty="Billing returned no usage records for this window."
                rows={records.map((row) => ({
                  id: row.metric,
                  cells: [
                    row.metric.replace(/_/g, " "),
                    row.total.toLocaleString("en-US"),
                    row.count.toLocaleString("en-US"),
                  ],
                }))}
              />
            )}
          </AccessData>
        </Panel>
      </div>
    </ConsolePage>
  );
}
