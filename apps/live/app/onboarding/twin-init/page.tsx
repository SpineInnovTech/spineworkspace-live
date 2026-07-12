'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

const TWIN_CONFIG = [
  { name: 'AI Model', value: 'gpt-4-turbo', status: 'configured' },
  { name: 'Skills Registry', value: '47 skills enabled', status: 'ready' },
  { name: 'Approval Policies', value: 'Autonomy Level 3', status: 'configured' },
  { name: 'Memory Profile', value: 'Full context retention', status: 'active' },
];

export default function TwinInitPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Twin Initialization</h1>
        <p className="text-muted-foreground">Configuring your personal AI workspace agent...</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium">Configuration Complete</span>
          <span className="text-muted-foreground">4/4</span>
        </div>
        <Progress value={100} />
      </div>

      <div className="grid gap-3">
        {TWIN_CONFIG.map((item, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle className="text-sm font-medium">{item.name}</CardTitle>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{item.value}</span>
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg">
        <div className="flex gap-3">
          <Sparkles className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm">Your AI Twin is Ready</p>
            <p className="text-sm text-muted-foreground mt-1">
              Your personal workspace agent has been initialized and is ready to assist with tasks, automation, and intelligent suggestions
              across your operational workspace.
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <Link href="/onboarding/memory-init">
          <Button variant="outline">Back</Button>
        </Link>
        <Link href="/onboarding/ready">
          <Button>Finish Onboarding</Button>
        </Link>
      </div>
    </div>
  );
}
