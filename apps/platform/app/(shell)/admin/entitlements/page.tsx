import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AccessData } from "@/components/access/access-data";
import { getAdministrationViewer, readEntitlements } from "@/components/access/owner-api";
import { Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";

export const metadata = { title: "Entitlements — SpineWorkspace Platform" };

/** Entitlements: the organization's plan, features and limits as Billing reports them. */
export default async function Page() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;
  const entitlements = await readEntitlements(viewer);
  return (
    <ConsolePage
      route="/admin/entitlements"
      title="Billing, Metering & Quotas"
      description="Plan, measured usage and quota evidence kept separate from invoices. Every value names its window and source."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-ORG-004">
        <Panel
          title="Plan and entitlements"
          description="Billing owns this record; changing a plan is a commercial operation, not a Console action."
        >
          <AccessData state={entitlements}>
            {(record) => (
              <div className="space-y-4">
                <p className="flex items-center gap-3 text-sm leading-6">
                  <PlatformBadge variant="primary">{record.plan}</PlatformBadge>
                  <span className="text-muted-foreground">
                    {record.features.length} features reported
                  </span>
                </p>
                <ul className="flex flex-wrap gap-2">
                  {record.features.map((feature) => (
                    <li key={feature}>
                      <PlatformBadge variant="neutral">{feature}</PlatformBadge>
                    </li>
                  ))}
                </ul>
                <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {record.limits.map(([name, value]) => (
                    <div
                      key={name}
                      className="rounded-lg border border-border bg-card p-3 text-sm leading-6 shadow-sm"
                    >
                      <dt className="text-muted-foreground">{name.replace(/_/g, " ")}</dt>
                      <dd className="font-mono">{value.toLocaleString("en-US")}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </AccessData>
        </Panel>
      </div>
    </ConsolePage>
  );
}
