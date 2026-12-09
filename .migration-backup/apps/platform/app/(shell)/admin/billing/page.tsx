import { SessionRecovery } from "@/components/shell/session-recovery";
import { Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { AccessData, AccessTable } from "@/components/access/access-data";
import { getAdministrationViewer, readEntitlements } from "@/components/access/owner-api";
import { ConsolePage } from "@/components/console/module-page";

const formatNumber = new Intl.NumberFormat("en");

export default async function BillingPage() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;

  const entitlements = await readEntitlements(viewer);
  return (
    <ConsolePage
      route="/admin/billing"
      title="Billing, Metering & Quotas"
      description="Plan, measured usage and quota evidence kept separate from invoices. Every value names its window and source."
    >
      <div data-uxpilot-frame="PLT-ORG-004">
        <Panel title="Effective entitlements">
          <AccessData state={entitlements}>
            {(data) => (
              <div className="space-y-5">
                <p className="text-sm leading-6">
                  Effective plan <PlatformBadge variant="primary">{data.plan}</PlatformBadge>
                </p>
                <AccessTable
                  headers={["Plan limit", "Value"]}
                  empty="Billing reported no numeric limits."
                  rows={data.limits.map(([name, value]) => ({
                    id: name,
                    cells: [name, formatNumber.format(value)],
                  }))}
                />
                <AccessTable
                  headers={["Usage meter (last 30 days)", "Recorded quantity"]}
                  empty="Billing returned no recorded usage for the last 30 days."
                  rows={data.usage.map(([name, value]) => ({
                    id: name,
                    cells: [name, formatNumber.format(value)],
                  }))}
                />
                <p className="text-sm leading-6 text-muted-foreground">
                  Included features {data.features.join(", ") || "Unreported"}
                </p>
              </div>
            )}
          </AccessData>
        </Panel>
      </div>
    </ConsolePage>
  );
}
