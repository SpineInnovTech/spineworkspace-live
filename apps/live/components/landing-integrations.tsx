const integrations = [
  { name: 'Salesforce', category: 'CRM' },
  { name: 'HubSpot', category: 'CRM' },
  { name: 'Zendesk', category: 'Support' },
  { name: 'Slack', category: 'Communication' },
  { name: 'Jira', category: 'Engineering' },
  { name: 'Notion', category: 'Documents' },
  { name: 'Google Workspace', category: 'Productivity' },
  { name: 'Microsoft 365', category: 'Productivity' },
  { name: 'Stripe', category: 'Billing' },
  { name: 'Intercom', category: 'Support' },
  { name: 'Linear', category: 'Engineering' },
  { name: '+ 50 more', category: '' },
];

export function LandingIntegrations() {
  return (
    <section className="py-20 bg-background-elevated px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Connect once. Everything connected.
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your team uses 20, 50, 100 tools. None of them talk to each other. IntegrateWise connects them all. One connection per tool. Everything flows into one workspace.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {integrations.map((integration, idx) => (
            <div
              key={idx}
              className="p-6 rounded-lg bg-background border border-border flex flex-col items-center justify-center text-center hover:border-accent hover:bg-background-subtle transition-all"
            >
              <span className="text-lg font-medium text-foreground">{integration.name}</span>
              {integration.category && (
                <span className="text-xs text-muted-foreground mt-1">{integration.category}</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            Custom integrations supported via REST API and webhooks. Connect any tool your team uses.
          </p>
        </div>
      </div>
    </section>
  );
}
