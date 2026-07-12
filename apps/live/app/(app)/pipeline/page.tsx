'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Workflow } from 'lucide-react';

type StageId = 'connect' | 'authorize' | 'discover' | 'ingest' | 'normalize' | 'resolve' | 'promote' | 'hydrate';

interface Stage { id: StageId; label: string; description: string; }

const STAGES: Stage[] = [
  { id: 'connect', label: 'Connect', description: 'Select provider and configure transport.' },
  { id: 'authorize', label: 'Authorize', description: 'Complete OAuth/API authorization flow.' },
  { id: 'discover', label: 'Discover', description: 'Discover entities, fields, and schemas.' },
  { id: 'ingest', label: 'Ingest', description: 'Capture raw payloads into loader queue.' },
  { id: 'normalize', label: 'Normalize', description: 'Normalize fields to Spine-friendly shapes.' },
  { id: 'resolve', label: 'Resolve', description: 'Entity resolution and deduplication.' },
  { id: 'promote', label: 'Promote', description: 'Governed promotion to canonical partitions.' },
  { id: 'hydrate', label: 'Hydrate', description: 'Workbench projections and cache warm.' },
];

export default function PipelinePage() {
  const [stageState, setStageState] = useState<Record<StageId, 'idle' | 'running' | 'completed' | 'failed'>>({
    connect: 'idle', authorize: 'idle', discover: 'idle', ingest: 'idle', normalize: 'idle', resolve: 'idle', promote: 'idle', hydrate: 'idle',
  });

  const runStage = async (stage: StageId) => {
    setStageState((prev) => ({ ...prev, [stage]: 'running' }));
    await new Promise((resolve) => setTimeout(resolve, 650));
    setStageState((prev) => ({ ...prev, [stage]: 'completed' }));
  };

  const resetPipeline = () => setStageState({ connect: 'idle', authorize: 'idle', discover: 'idle', ingest: 'idle', normalize: 'idle', resolve: 'idle', promote: 'idle', hydrate: 'idle' });

  const completedStages = Object.values(stageState).filter((state) => state === 'completed').length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Data Pipeline and Hydration</h1>
        <p className="text-muted-foreground">Visualize the ingestion pipeline: Connect → Authorize → Discover → Ingest → Normalize → Resolve → Promote → Hydrate</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Workflow className="h-5 w-5" /> Pipeline Status</CardTitle>
          <CardDescription>Progress: {completedStages}/{STAGES.length}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {STAGES.map((stage) => (
              <div key={stage.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{stage.label}</div>
                    <div className="text-sm text-muted-foreground">{stage.description}</div>
                  </div>
                  <Badge variant={stageState[stage.id] === 'completed' ? 'default' : stageState[stage.id] === 'running' ? 'secondary' : stageState[stage.id] === 'failed' ? 'destructive' : 'outline'}>{stageState[stage.id]}</Badge>
                </div>
                <div className="mt-3">
                  <Button size="sm" variant="outline" disabled={stageState[stage.id] === 'running' || stageState[stage.id] === 'completed'} onClick={() => runStage(stage.id)}>{stageState[stage.id] === 'completed' ? 'Completed' : stageState[stage.id] === 'running' ? 'Running...' : 'Run Stage'}</Button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={resetPipeline}>Reset Pipeline</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
