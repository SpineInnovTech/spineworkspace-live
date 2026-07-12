'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Brain } from 'lucide-react';
import Link from 'next/link';

const MEMORY_LAYERS = [
  { name: 'Operational Memory', description: 'Real-time context and state' },
  { name: 'AI Memory', description: 'Twin learning and patterns' },
  { name: 'Knowledge Index', description: 'Searchable domain knowledge' },
  { name: 'Historical Context', description: 'Timeline and event history' },
];

export default function MemoryInitPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Memory & Continuity Initialization</h1>
        <p className="text-muted-foreground">Setting up the 8-layer learning and memory system...</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium">Memory Layers Initialized</span>
          <span className="text-muted-foreground">4/4</span>
        </div>
        <Progress value={100} />
      </div>

      <div className="grid gap-3">
        {MEMORY_LAYERS.map((layer, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
              <div className="flex items-center gap-3">
                <Brain className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-base">{layer.name}</CardTitle>
                  <CardDescription>{layer.description}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <Badge>Active</Badge>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="bg-muted p-4 rounded-lg">
        <p className="text-sm text-muted-foreground">
          Your adaptive workspace will use these memory layers to learn from your operations, anticipate needs, and provide increasingly
          personalized intelligence.
        </p>
      </div>

      <div className="flex gap-3 justify-end">
        <Link href="/onboarding/spine-init">
          <Button variant="outline">Back</Button>
        </Link>
        <Link href="/onboarding/twin-init">
          <Button>Continue to AI Twin Initialization</Button>
        </Link>
      </div>
    </div>
  );
}
