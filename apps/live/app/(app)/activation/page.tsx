'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Zap } from 'lucide-react';

type Stage = { id: string; label: string; description: string; status: 'pending' | 'active' | 'completed' | 'failed' };

const INITIAL_STAGES: Stage[] = [
  { id: 'config', label: 'Compile Configuration', description: 'Resolve provider, region, and capability contract.', status: 'completed' },
  { id: 'activate', label: 'Activate Workspace', description: 'Provision tenant runtime bindings.', status: 'active' },
  { id: 'connect', label: 'Connect First Provider', description: 'Open integration marketplace.', status: 'pending' },
  { id: 'hydrate', label: 'Hydrate Data Pipeline', description: 'Run schema discovery and initial ingestion.', status: 'pending' },
  { id: 'ready', label: 'Ready for Workbench', description: 'Launch the User Workbench.', status: 'pending' },
];

export default function ActivationPage() {
  const [stages, setStages] = useState(INITIAL_STAGES);
  const [running, setRunning] = useState(false);

  const progress = Math.round((stages.filter((s) => s.status === 'completed').length / stages.length) * 100);

  const runActivation = async () => {
    setRunning(true);
    for (let i = 0; i < stages.length; i++) {
      setStages((prev) => prev.map((stage, idx) => (idx === i ? { ...stage, status: 'active' } : stage)));
      await new Promise((resolve) => setTimeout(resolve, 700));
      setStages((prev) => prev.map((stage, idx) => (idx === i ? { ...stage, status: 'completed' } : stage)));
    }
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Activation Hub</h1>
        <p className="text-muted-foreground">Guided workspace activation from compiled configuration to first hydrated context.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5" /> Activation Progress</CardTitle>
          <CardDescription>Completion: {stages.filter((s) => s.status === 'completed').length}/{stages.length}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progress} />
          <div className="grid gap-3 md:grid-cols-2">
            {stages.map((stage) => (
              <div key={stage.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{stage.label}</div>
                    <div className="text-sm text-muted-foreground">{stage.description}</div>
                  </div>
                  <Badge variant={stage.status === 'completed' ? 'default' : stage.status === 'active' ? 'secondary' : stage.status === 'failed' ? 'destructive' : 'outline'}>{stage.status}</Badge>
                </div>
              </div>
            ))}
          </div>
          <Button onClick={runActivation} disabled={running || progress === 100}>{running ? 'Activating...' : progress === 100 ? 'Activation Complete' : 'Run Activation'}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
