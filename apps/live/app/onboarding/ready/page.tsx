'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Rocket, Zap, Brain, Database } from 'lucide-react';

export default function ReadyPage() {
  const router = useRouter();

  const features = [
    { icon: Database, name: 'Unified Data Platform', desc: 'All systems connected and synchronized' },
    { icon: Brain, name: 'AI-Powered Workspace', desc: 'Your personal twin agent ready to assist' },
    { icon: Zap, name: 'Automation Enabled', desc: 'Workflows and triggers configured' },
    { icon: CheckCircle2, name: 'Full Access', desc: 'All capabilities and features unlocked' },
  ];

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-4">
            <Rocket className="h-12 w-12 text-green-600 dark:text-green-400" />
          </div>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Welcome to Your Workspace</h1>
        <p className="text-lg text-muted-foreground">
          IntegrateWise is now fully initialized and ready for real-time operations
        </p>
      </div>

      <div className="grid gap-3">
        {features.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <Card key={i}>
              <CardContent className="flex items-center gap-4 pt-6">
                <Icon className="h-6 w-6 text-primary flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium">{feature.name}</p>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="bg-muted p-6 rounded-lg space-y-3">
        <h3 className="font-semibold flex items-center gap-2">
          <Zap className="h-5 w-5" />
          What's Next?
        </h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex gap-2">
            <span className="text-primary">→</span>
            <span>Explore your adaptive workspace tailored to your role and department</span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary">→</span>
            <span>Connect with your AI twin for intelligent assistance and automation</span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary">→</span>
            <span>View unified data from all integrated systems</span>
          </li>
          <li className="flex gap-2">
            <span className="text-primary">→</span>
            <span>Set up additional connectors and capabilities</span>
          </li>
        </ul>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          size="lg"
          className="flex-1"
          onClick={() => router.push('/dashboard')}
        >
          Go to Your Workspace
        </Button>
      </div>
    </div>
  );
}
