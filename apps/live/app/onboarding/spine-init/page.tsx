'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Loader2 } from 'lucide-react';
import Link from 'next/link';

const SPINE_STAGES = [
  { id: 'entities', name: 'Entity Creation', description: 'Creating canonical entities from source systems' },
  { id: 'timeline', name: 'Timeline Index', description: 'Building temporal event log' },
  { id: 'relationships', name: 'Relationship Mapping', description: 'Discovering and mapping entity relationships' },
  { id: 'graph', name: 'Graph Index', description: 'Constructing relationship graph' },
  { id: 'search', name: 'Search Index', description: 'Initializing full-text search' },
];

export default function SpineInitPage() {
  const [stages, setStages] = useState(SPINE_STAGES.map((s, i) => ({ ...s, status: i === 0 ? 'running' : 'pending' })));
  const [progress, setProgress] = useState(20);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100;
        return p + Math.random() * 15;
      });

      setStages((prev) => {
        const updated = [...prev];
        const runningIdx = updated.findIndex((s) => s.status === 'running');
        if (runningIdx !== -1 && Math.random() > 0.7) {
          updated[runningIdx].status = 'complete';
          if (runningIdx + 1 < updated.length) {
            updated[runningIdx + 1].status = 'running';
          }
        }
        return updated;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Operational Spine Initialization</h1>
        <p className="text-muted-foreground">Building the canonical data model and operational database...</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium">Overall Progress</span>
          <span className="text-muted-foreground">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} />
      </div>

      <div className="grid gap-3">
        {stages.map((stage) => (
          <Card key={stage.id} className={stage.status === 'running' ? 'border-primary bg-primary/5' : ''}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
              <div className="space-y-1">
                <CardTitle className="text-base flex items-center gap-2">
                  {stage.status === 'complete' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                  {stage.status === 'running' && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
                  {stage.status === 'pending' && <div className="h-5 w-5 rounded-full border-2 border-muted" />}
                  {stage.name}
                </CardTitle>
                <CardDescription>{stage.description}</CardDescription>
              </div>
              <Badge variant={stage.status === 'complete' ? 'default' : stage.status === 'running' ? 'secondary' : 'outline'}>
                {stage.status.charAt(0).toUpperCase() + stage.status.slice(1)}
              </Badge>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="flex gap-3 justify-end">
        <Link href="/onboarding/memory-init">
          <Button disabled={progress < 90}>Continue to Memory Initialization</Button>
        </Link>
      </div>
    </div>
  );
}
