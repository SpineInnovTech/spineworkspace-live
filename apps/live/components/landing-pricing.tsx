import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

const plans = [
  {
    name: 'Starter',
    description: 'Perfect for teams just getting started',
    price: '$0',
    period: '/month',
    highlighted: false,
    features: [
      'Up to 5 users',
      '2 system integrations',
      'Basic capabilities',
      'Community support',
      'Core dashboard',
      'Manual workflows',
    ],
  },
  {
    name: 'Professional',
    description: 'For growing operations teams',
    price: '$499',
    period: '/month',
    highlighted: true,
    features: [
      'Up to 50 users',
      'Unlimited integrations',
      'Custom capabilities',
      'Priority support',
      'Advanced analytics',
      'AI automation',
      'Approval workflows',
      'Role-based access',
    ],
  },
  {
    name: 'Enterprise',
    description: 'For large organizations',
    price: 'Custom',
    period: 'pricing',
    highlighted: false,
    features: [
      'Unlimited users',
      'Custom infrastructure',
      'Dedicated support',
      'SLA guarantees',
      'Advanced security',
      'Custom training',
      'API access',
      'On-premises option',
    ],
  },
];

export function LandingPricing() {
  return (
    <section className="py-20 bg-background-elevated px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Start free. Scale as you grow. No surprises.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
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
              <p className="text-muted-foreground mb-6">{plan.description}</p>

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
                    <span className="text-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <div className="bg-background border border-border rounded-lg p-12 text-center">
          <h3 className="text-2xl font-bold text-foreground mb-4">
            Ready to get started?
          </h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Start your free trial today. No credit card required. Get full access to all features.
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
