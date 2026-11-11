import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { InspectorField, InspectorFields, Panel } from "@spineworkspace/design-system";
import { AccessData } from "@/components/access/access-data";
import { getAdministrationViewer, readFederation } from "@/components/access/owner-api";
import { ConsolePage } from "@/components/console/module-page";

export default async function SecurityPage() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;

  const federation = await readFederation(viewer);
  return (
    <ConsolePage route="/admin/security" description="Review federation settings and organization audit evidence.">
      <div className="max-w-3xl space-y-4">
        <Panel title="Single sign-on configuration" description="Settings recorded by Tenancy for this organization.">
          <AccessData state={federation}>
            {(settings) => (
              <InspectorFields>
                <InspectorField label="Enabled in configuration" value={settings.enabled ? "Yes" : "No"} />
                <InspectorField label="Required in configuration" value={settings.enforce === null ? "Unreported" : settings.enforce ? "Yes" : "No"} />
                <InspectorField label="Provider" value={settings.provider ?? "Unreported"} />
                <InspectorField label="Domain" value={settings.domain ?? "Unreported"} />
              </InspectorFields>
            )}
          </AccessData>
        </Panel>
        <Panel title="Organization audit" description="Inspect governance events in the current tenant.">
          <Link href="/govern/audit" className="text-sm font-medium text-primary underline underline-offset-4">Open audit trail</Link>
        </Panel>
      </div>
    </ConsolePage>
  );
}
