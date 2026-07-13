import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

const plans = [
  {
    name: 'Free',
    description: 'Try it with one user and three tools',
    price: '$0',
    period: '/month',
    highlighted: false,
    features: [
      '1 user',
      'Connect up to 3 tools',
      'Full workspace',
      'Limited AI observations per month',
      'Community support',
    ],
  },
  {
    name: 'Team',
    description: 'For small teams ready to connect everything',
    price: '$29',
    period: '/seat/month',
    highlighted: true,
    features: [
      'Unlimited users',
      'Unlimited tool connections',
      'Full AI — observe, draft, track',
      'Continuity — context preserved across sessions',
      'Standard support',
    ],
  },
  {
    name: 'Business',
    description: 'For growing teams that need governance',
    price: '$59',
    period: '/seat/month',
    highlighted: false,
    features: [
      'Everything in Team',
      'Governance and approval workflows',
      'Admin controls and RBAC',
      'Priority support',
      'Advanced AI — deeper context, better drafts',
    ],
  },
  {
    name: 'Enterprise',
    description: 'For large organizations',
    price: 'Custom',
    period: '',
    highlighted: false,
    features: [
      'Everything in Business',
      'Deployment options (self-hosted, private cloud)',
      'Advanced security and SSO',
      'SLA guarantees',
      'Dedicated support and custom connectors',
    ],
  },
];

export function LandingPricing() {
  return (
    <section className="py-20 bg-background px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Simple pricing. AI included at every tier.
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The buyer never chooses between &quot;with AI&quot; and &quot;without AI.&quot; AI is the product. It is always included.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {plans.map((plan, idx) => (
            <Card
              key={idx}
              className={`p-8 flex flex-col transition-all ${
                plan.highlighted
                  ? 'border-accent border-2 ring-1 ring-accent/20 bg-background-subtle'
                  : 'border-border'
              }`}
            >
              {plan.highlighted && (
                <Badge className="w-fit mb-4 bg-accent text-accent-foreground">Most Popular</Badge>
              )}

              <h3 className="text-2xl font-bold text-foreground mb-2">{plan.name}</h3>
              <p className="text-muted-foreground mb-6 text-sm">{plan.description}</p>

              <div className="mb-8">
                <span className="text-4xl font-bold text-accent">{plan.price}</span>
                <span className="text-muted-foreground ml-2 text-sm">{plan.period}</span>
              </div>

              <Link href="/signup" className="mb-8">
                <Button
                  className="w-full"
                  variant={plan.highlighted ? 'default' : 'outline'}
                >
                  Get Started
                </Button>
              </Link>

              <div className="space-y-3 flex-1">
                {plan.features.map((feature, fidx) => (
                  <div key={fidx} className="flex gap-3 items-start">
                    <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    <span className="text-foreground text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* ROI callout */}
        <div className="bg-background-elevated border border-border rounded-lg p-12 text-center">
          <h3 className="text-2xl font-bold text-foreground mb-4">
            The ROI is math, not hope.
          </h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            If a $100K/year employee saves 45 minutes a day, that is $9,000/year in recovered productivity.
            At $59/seat/month, the ROI is 12.7x. You can verify this in week one.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="text-base">
                Start Free Trial
              </Button>
            </Link>
            <Link href="mailto:sales@integratewise.com">
              <Button size="lg" variant="outline" className="text-base">
                Talk to Sales
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
