import { ConsolePage } from "@/components/console/module-page";
import { IntegrationManager } from "@/components/integration-manager/integration-manager";
import { getViewer } from "@/lib/server/viewer";

/**
 * Integration Manager — the customer view over verified provider
 * authorizations and governed connection references.
 */
export default async function IntegrationManagerPage() {
  const viewer = await getViewer();
  if (!viewer) return null;

  const scope = JSON.stringify([viewer.environment, viewer.tenantId, viewer.workspaceId, viewer.userId]);
  return (
    <ConsolePage route="/integrate" description="Connect providers and inspect authorization, consumers, and independent connection facts.">
      <IntegrationManager key={scope} scope={scope} canInspectSync={viewer.profile === "admin"} canConnect={viewer.profile !== "guest"} />
    </ConsolePage>
  );
}
