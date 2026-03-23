const TOOLS = [
  "Salesforce",
  "Slack",
  "WhatsApp",
  "Jira",
  "Stripe",
  "Shopify",
  "HubSpot",
  "GitHub",
  "Zendesk",
  "Google Sheets",
  "MS Teams",
  "QuickBooks",
  "Xero",
];

export function IntegrationsStrip() {
  return (
    <section className="py-12 border-y border-border bg-muted/30">
      <div className="container mx-auto px-4">
        <p className="text-center text-sm font-medium text-muted-foreground mb-6">
          Connects with the tools you already use.
        </p>
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {TOOLS.map((name) => (
            <span
              key={name}
              className="px-4 py-2 rounded-lg bg-background border border-border text-sm font-medium text-foreground"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
