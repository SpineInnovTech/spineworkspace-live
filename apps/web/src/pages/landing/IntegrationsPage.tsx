import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";

const TOOLS = [
  "Salesforce", "Slack", "WhatsApp", "Jira", "Stripe", "Shopify",
  "HubSpot", "GitHub", "Zendesk", "Google Sheets", "MS Teams", "QuickBooks", "Xero",
];

export function IntegrationsPage() {
  return (
    <div className="py-20">
      <div className="container mx-auto px-4 text-center max-w-2xl">
        <h1 className="text-4xl font-bold text-foreground mb-6">Integrations</h1>
        <p className="text-muted-foreground mb-10">
          Connects with the tools you already use. 200+ sources supported.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {TOOLS.map((t) => (
            <span key={t} className="px-4 py-2 rounded-lg bg-muted text-foreground font-medium">
              {t}
            </span>
          ))}
        </div>
        <Button asChild><a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a Demo</a></Button>
      </div>
    </div>
  );
}
