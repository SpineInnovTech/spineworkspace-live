import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import {
  Button,
  InspectorField,
  InspectorFields,
  Panel,
} from "@spineworkspace/design-system/primitives";
import { AccessData } from "@/components/access/access-data";
import { getAdministrationViewer, readFederation } from "@/components/access/owner-api";
import { ConsolePage } from "@/components/console/module-page";

export default async function SecurityPage() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;

  const federation = await readFederation(viewer);
  return (
    <ConsolePage
      route="/admin/security"
      title="One Auth & Security"
      description="Identity provider configuration, observed security posture and active sessions; consequential changes stay governed."
    >
      <div data-uxpilot-frame="PLT-ORG-003" className="space-y-4">
        <Panel
          title="Single sign-on configuration"
          description="Settings recorded by Tenancy for this organization."
        >
          <AccessData state={federation}>
            {(settings) => (
              <InspectorFields>
                <InspectorField
                  label="Enabled in configuration"
                  value={settings.enabled ? "Yes" : "No"}
                />
                <InspectorField
                  label="Required in configuration"
                  value={settings.enforce === null ? "Unreported" : settings.enforce ? "Yes" : "No"}
                />
                <InspectorField label="Provider" value={settings.provider ?? "Unreported"} />
                <InspectorField label="Domain" value={settings.domain ?? "Unreported"} />
              </InspectorFields>
            )}
          </AccessData>
        </Panel>
        <Panel
          title="Organization audit"
          description="Inspect governance events in the current tenant."
        >
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/govern/audit">Open audit trail</Link>
          </Button>
        </Panel>
      </div>
    </ConsolePage>
  );
}
