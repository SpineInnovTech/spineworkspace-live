import { IntegrationInventory } from "@/components/integrations/integration-inventory";
import { readIntegrations } from "@/lib/integrations/estate";

export const metadata = {
  title: "Integration inventory — SpineWorkspace Platform",
};

/**
 * Integration inventory. Customer-visible: it describes what the platform can connect, not the platform's own estate,
 * so any authenticated member may read it. Connection state is `not measured` because no contract reports it — the
 * catalog itself records `not_connected` for every entry, and the screen says which call would change that.
 */
/**
 * Auth wiring is deliberately deferred (docs/operations/screen-verification-plan.md). Renders for every request so the
 * screen can be verified without a session; the member gate is added in the auth phase.
 */
export default async function IntegrationInventoryPage() {
  return <IntegrationInventory read={readIntegrations()} />;
}
