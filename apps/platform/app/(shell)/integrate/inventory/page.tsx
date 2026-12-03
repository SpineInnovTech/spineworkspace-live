import { ConsolePage } from "@/components/console/module-page";
import { IntegrationInventory } from "@/components/integrations/integration-inventory";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { readIntegrations } from "@/lib/integrations/estate";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Integration inventory — SpineWorkspace Platform",
};

/**
 * Integration inventory. Customer-visible: it describes what the platform can connect, not the platform's own estate,
 * so any authenticated member may read it. Connection state is `not measured` because no contract reports it — the
 * catalog itself records `not_connected` for every entry, and the screen says which call would change that.
 */
export default async function IntegrationInventoryPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage route="/integrate/inventory">
      <IntegrationInventory read={readIntegrations()} />
    </ConsolePage>
  );
}
