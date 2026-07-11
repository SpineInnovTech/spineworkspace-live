import { Brain, Zap, Network, Shield, TrendingUp, Clock } from 'lucide-react';
import { Card } from './ui/card';

const features = [
  {
    icon: Brain,
    title: 'AI Twin',
    description: 'Your personal AI that learns your operations, makes decisions in real-time, and continuously improves.',
  },
  {
    icon: Network,
    title: 'Unified Data Layer',
    description: 'Connect any system, normalize data, and create a single source of truth across your organization.',
  },
  {
    icon: Zap,
    title: 'Instant Capabilities',
    description: 'Pre-built and custom capabilities that execute workflows automatically with human oversight.',
  },
  {
    icon: TrendingUp,
    title: 'Real-time Insights',
    description: 'Monitor KPIs, detect patterns, and surface opportunities before your competitors do.',
  },
  {
    icon: Clock,
    title: 'Adaptive Workbench',
    description: 'Every team gets a custom workspace that evolves based on role, department, and current needs.',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Built-in governance, audit trails, approval chains, and role-based access controls.',
  },
];

export function LandingFeatures() {
  return (
    <section className="py-20 bg-background px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Everything You Need to Orchestrate Your Operations
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Six core pillars that work together to transform how your organization operates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <Card key={idx} className="p-8 hover:bg-background-elevated transition-colors">
                <Icon className="w-12 h-12 text-accent mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
