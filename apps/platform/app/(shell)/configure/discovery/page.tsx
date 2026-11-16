import { SessionRecovery } from "@/components/shell/session-recovery";
import { Banner } from "@spineworkspace/design-system/primitives";
import { DiscoveryFindings } from "@/components/configure/discovery-findings";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";

export default async function ConfigureDiscoveryPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage route="/configure/discovery">
      <div className="flex flex-col gap-3">
        <Banner variant="info" title="Gateway discovery">
          The Gateway publishes available navigation and capabilities for this workspace. Schema and relationship proposals require a separate discovery contract and human review.
        </Banner>
        <DiscoveryFindings scope={viewer} />
      </div>
    </ConsolePage>
  );
}
