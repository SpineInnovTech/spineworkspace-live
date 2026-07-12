import { Card } from './ui/card';
import { CheckCircle2 } from 'lucide-react';

const benefits = [
  {
    metric: '85%',
    label: 'Time Saved on Operational Tasks',
    description: 'Automation handles routine work so your team focuses on strategy.',
  },
  {
    metric: '3x',
    label: 'Faster Decision Making',
    description: 'Real-time insights and AI recommendations accelerate business decisions.',
  },
  {
    metric: '$2.4M',
    label: 'Average Annual Savings',
    description: 'Typical customer ROI from increased efficiency and automation.',
  },
  {
    metric: '60 days',
    label: 'Time to Full Value',
    description: 'Most teams see measurable impact within 2 months of launch.',
  },
];

const useCases = [
  'Sales teams close deals faster with AI recommendations',
  'Support teams resolve tickets with guided workflows',
  'Finance teams automate invoice processing and reconciliation',
  'HR teams streamline onboarding and policy enforcement',
  'Operations teams optimize resource allocation in real-time',
  'Executives get accurate forecasting and early warnings',
];

export function LandingBenefits() {
  return (
    <section className="py-20 bg-background px-4">
      <div className="max-w-6xl mx-auto space-y-20">
        {/* Metrics Grid */}
        <div>
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Proven Results from Day One
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join hundreds of organizations already transforming their operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, idx) => (
              <Card key={idx} className="p-8 text-center">
                <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                  {benefit.metric}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{benefit.label}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Use Cases */}
        <div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-12 text-center">
            Works Across Every Department
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {useCases.map((useCase, idx) => (
              <div key={idx} className="flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-1" />
                <span className="text-lg text-foreground">{useCase}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
