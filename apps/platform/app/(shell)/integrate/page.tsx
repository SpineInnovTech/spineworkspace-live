import { ConsolePage } from "@/components/console/module-page";
import { IntegrationManager } from "@/components/integration-manager/integration-manager";

/**
 * Integration Manager — the customer view over verified provider
 * authorizations and governed connection references.
 */
export default function IntegrationManagerPage() {
  return (
    <ConsolePage route="/integrate" description="Connect providers and inspect authorization, consumers, and independent connection facts.">
      <IntegrationManager />
    </ConsolePage>
  );
}
