import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { IntegrationManager } from "@/components/integration-manager/integration-manager";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Connector Marketplace — SpineWorkspace Platform" };

export default async function MarketplacePage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/integrate/marketplace"
      title="Connector Marketplace"
      description="Find tools for your workspace and review their connection options."
    >
      <IntegrationManager
        key={scope}
        scope={scope}
        canInspectSync={viewer.profile === "admin"}
        canConnect={viewer.profile !== "guest"}
      />
    </ConsolePage>
  );
}
