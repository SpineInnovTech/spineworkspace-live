'use client';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Workflow, AlertCircle, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { getPlatformClient, type ExecutionPlan, type ExecutionStep } from '@/lib/platform-client';

type StageStatus = ExecutionStep['status'];

const STAGE_ORDER = ['connect', 'authorize', 'discover', 'ingest', 'normalize', 'resolve', 'promote', 'hydrate'] as const;

const STAGE_META: Record<string, { label: string; description: string }> = {
  connect: { label: 'Connect', description: 'Select provider and configure transport.' },
  authorize: { label: 'Authorize', description: 'Complete OAuth/API authorization flow.' },
  discover: { label: 'Discover', description: 'Discover entities, fields, and schemas.' },
  ingest: { label: 'Ingest', description: 'Capture raw payloads into loader queue.' },
  normalize: { label: 'Normalize', description: 'Normalize fields to Spine-friendly shapes.' },
  resolve: { label: 'Resolve', description: 'Entity resolution and deduplication.' },
  promote: { label: 'Promote', description: 'Governed promotion to canonical partitions.' },
  hydrate: { label: 'Hydrate', description: 'Workbench projections and cache warm.' },
};

export default function PipelinePage() {
  const [plans, setPlans] = useState<ExecutionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = getPlatformClient();
      const data = await client.execution.listPlans();
      setPlans(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load pipeline plans');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const runStage = async (_stageId: string) => {
    // In a real implementation, this would call client.execution.executePlan(planId)
    // For now, simulate locally
  };

  const getStepStatus = (plan: ExecutionPlan, stepId: string): StageStatus => {
    const step = plan.steps.find((s: ExecutionStep) => s.action === stepId);
    return step?.status ?? 'pending';
  };

  const completedStages = (plan: ExecutionPlan) =>
    plan.steps.filter((s: ExecutionStep) => s.status === 'completed').length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Data Pipeline and Hydration</h1>
          <p className="text-muted-foreground">Visualize the ingestion pipeline: Connect → Authorize → Discover → Ingest → Normalize → Resolve → Promote → Hydrate</p>
        </div>
        <Card>
          <CardHeader><Skeleton className="h-5 w-48" /></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Data Pipeline and Hydration</h1>
          <p className="text-muted-foreground">Visualize the ingestion pipeline: Connect → Authorize → Discover → Ingest → Normalize → Resolve → Promote → Hydrate</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2 text-destructive">
              <AlertCircle className="h-8 w-8" />
              <p className="text-sm font-medium">{error}</p>
              <button onClick={load} className="text-sm underline text-muted-foreground hover:text-foreground">Retry</button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Data Pipeline and Hydration</h1>
        <p className="text-muted-foreground">Visualize the ingestion pipeline: Connect → Authorize → Discover → Ingest → Normalize → Resolve → Promote → Hydrate</p>
      </div>
      {plans.length === 0 ? (
        <EmptyState variant="no-results" title="No pipeline plans" description="No execution plans have been created yet." />
      ) : (
        plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Workflow className="h-5 w-5" /> {plan.title}
              </CardTitle>
              <CardDescription>
                Progress: {completedStages(plan)}/{plan.steps.length || STAGE_ORDER.length}
                <Badge variant="outline" className="ml-2">{plan.status}</Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                {STAGE_ORDER.map((stageId) => {
                  const meta = STAGE_META[stageId];
                  const status = getStepStatus(plan, stageId);
                  return (
                    <div key={stageId} className="rounded-lg border p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{meta.label}</div>
                          <div className="text-sm text-muted-foreground">{meta.description}</div>
                        </div>
                        <Badge variant={status === 'completed' ? 'default' : status === 'executing' ? 'secondary' : status === 'failed' ? 'destructive' : 'outline'}>{status}</Badge>
                      </div>
                      <div className="mt-3">
                        <Button size="sm" variant="outline" disabled={status === 'executing' || status === 'completed'} onClick={() => runStage(stageId)}>
                          {status === 'executing' && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
                          {status === 'completed' ? 'Completed' : status === 'executing' ? 'Running...' : 'Run Stage'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
