import { Badge } from './ui/badge';

const integrations = [
  { name: 'Salesforce', icon: '⚡' },
  { name: 'HubSpot', icon: '🎯' },
  { name: 'SAP', icon: '📊' },
  { name: 'NetSuite', icon: '💰' },
  { name: 'QuickBooks', icon: '📑' },
  { name: 'Slack', icon: '💬' },
  { name: 'Google Workspace', icon: '📧' },
  { name: 'Microsoft 365', icon: '☁️' },
  { name: 'Jira', icon: '🎫' },
  { name: 'Zendesk', icon: '🆘' },
  { name: '+ 50 more', icon: '🔌' },
];

export function LandingIntegrations() {
  return (
    <section className="py-20 bg-background-elevated px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Connect Everything
          </h2>
          <p className="text-xl text-muted-foreground">
            IntegrateWise works with 60+ pre-built connectors and supports custom integrations via API.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {integrations.map((integration, idx) => (
            <div 
              key={idx} 
              className="p-6 rounded-lg bg-background border border-border flex flex-col items-center justify-center text-center hover:border-accent hover:bg-background-subtle transition-all"
            >
              <div className="text-3xl mb-2">{integration.icon}</div>
              <span className="text-sm font-medium text-foreground">{integration.name}</span>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-muted-foreground mb-4">Custom integrations also supported via REST API and webhooks</p>
          <Badge variant="outline" className="inline-block">Ready to connect in minutes</Badge>
        </div>
      </div>
    </section>
  );
}
