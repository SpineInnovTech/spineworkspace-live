import { Link2, Brain, Shield } from 'lucide-react';
import { Card } from './ui/card';

const pillars = [
  {
    icon: Link2,
    title: 'Connected tools',
    description: 'Connect your tools once. See everything in one place. Update once, syncs everywhere. No more switching between tabs to answer one question.',
    details: [
      'One connection per tool — Salesforce, HubSpot, Slack, Zendesk, Jira, and more',
      'Updates sync back to source tools automatically',
      'No custom integration projects. No engineering required.',
    ],
  },
  {
    icon: Brain,
    title: 'AI that knows your business',
    description: 'AI that watches across all your connected tools. Catches changes you would miss. Remembers what you were working on. Surfaces what matters. Never acts without you.',
    details: [
      'Not a chatbot — a silent partner that already knows your context',
      'Catches risks, patterns, and opportunities across tools',
      'Improves every day through deepening context, not model upgrades',
    ],
  },
  {
    icon: Shield,
    title: 'You are in control',
    description: 'AI proposes. You decide. Nothing is sent, changed, or executed without your approval. The AI does the hard lifting. You make the judgment calls.',
    details: [
      'Every AI action requires human approval',
      'Transparent — you see what the AI observed and why',
      'The AI drafts. You review. You approve. You decide.',
    ],
  },
];

export function LandingFeatures() {
  return (
    <section className="py-20 bg-background px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Stop switching tools. Start getting work done.
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Three things change when your team adopts IntegrateWise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Card key={idx} className="p-8 hover:bg-background-elevated transition-colors">
                <Icon className="w-12 h-12 text-accent mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-3">{pillar.title}</h3>
                <p className="text-muted-foreground leading-relaxed mb-6">{pillar.description}</p>
                <ul className="space-y-2">
                  {pillar.details.map((detail, didx) => (
                    <li key={didx} className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-accent mt-0.5">→</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
