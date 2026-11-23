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
    <ConsolePage route="/admin/billing" title="Billing & Entitlements" description="Review the effective plan and recorded usage returned by Billing.">
      <Panel title="Effective entitlements">
        <AccessData state={entitlements}>
          {(data) => (
            <div className="space-y-5">
              <p className="text-sm leading-6">Effective plan <PlatformBadge variant="primary">{data.plan}</PlatformBadge></p>
              <AccessTable
                headers={["Plan limit", "Value"]}
                empty="Billing reported no numeric limits."
                rows={data.limits.map(([name, value]) => ({ id: name, cells: [name, formatNumber.format(value)] }))}
              />
              <AccessTable
                headers={["Usage meter (last 30 days)", "Recorded quantity"]}
                empty="Billing returned no recorded usage for the last 30 days."
                rows={data.usage.map(([name, value]) => ({ id: name, cells: [name, formatNumber.format(value)] }))}
              />
              <p className="text-sm leading-6 text-muted-foreground">Included features {data.features.join(", ") || "Unreported"}</p>
            </div>
          )}
        </AccessData>
      </Panel>
    </ConsolePage>
  );
}
