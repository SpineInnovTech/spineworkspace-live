import { MarketingShell } from "@/pages/marketing/MarketingShell";
import { IntegrationsContent } from "@/content/integrations";

export const meta = {
  title: "Integrations - IntegrateWise",
  description: "70+ connectors. SaaS, MCP, Webhooks. Connect once. Never re-plumb.",
  canonical: "https://integratewise.ai/integrations",
};

export default function IntegrationsPage() {
  return (
    <MarketingShell meta={meta}>
      <IntegrationsContent />
    </MarketingShell>
  );
}
